/* V5.52 라커룸 토크 · 경기 후 인터뷰
   - 경기(다전제는 시리즈) 결과 화면에서 "계속"을 누르면 라커룸 → 기자 인터뷰 순서로 열린다.
   - 감독이 직접 문장을 입력하면 HolTalk.engine 이 톤·선수·키워드를 뽑아 효과를 계산한다.
     나중에 AI 해석으로 바꿀 때는 HolTalk.engine.analyze / lockerEffects / interviewEffects 만 교체하면 된다.
   - 효과는 작다: 팀 분위기·선수 폼이 다음 경기 전력 점수에 최대 ±2점(밴픽 보정 상한 +10×0.2=2점과 같은 수준).
   - 빠른 경기·시즌 자동 진행·다전제 중간 세트에서는 열리지 않는다. */
(function(){
const D=window.HOL_TALK_DATA;if(!D)return;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const POSK={TOP:"탑",JUG:"정글",MID:"미드",ADC:"원딜",SUP:"서포터"};
const MORALE_MAX=10,FORM_MAX=3;
// game.js 의 state 는 let 전역이라 window.state 로는 안 보인다.
const hasState=()=>{try{return typeof state!=="undefined"&&state?state:null}catch(e){return null}};

/* ---------- 저장 상태 ---------- */
function S(){
 if(!hasState())return null;
 const s=state.lockerTalk=state.lockerTalk&&typeof state.lockerTalk==="object"?state.lockerTalk:{};
 if(!Number.isFinite(s.morale))s.morale=0;
 if(!s.form||typeof s.form!=="object")s.form={};
 if(!Number.isFinite(s.fans))s.fans=50;
 if(!Number.isFinite(s.rep))s.rep=50;
 if(!Array.isArray(s.log))s.log=[];
 if(!Array.isArray(s.recentQ))s.recentQ=[];
 if(!Array.isArray(s.recentL))s.recentL=[];
 return s;
}

/* ---------- 1. 해석 엔진 (교체 가능) ---------- */
const engine={
 analyze(text,c){
  const raw=String(text||"").trim(),t=raw.toLowerCase();
  const out={text:raw,tone:"neutral",scores:{},players:[],team:false,keywords:[],teams:[],intensity:1,empty:!raw};
  if(!raw)return out;
  // 톤 점수
  for(const tone in D.TONE_WORDS){
   let v=0;
   for(const [w,wt] of D.TONE_WORDS[tone]){
    let i=t.indexOf(w);
    while(i>=0){
     // "잘 못했다"처럼 앞에 '잘'이 붙은 '못'은 질책, "실망 안 해"처럼 바로 뒤 부정은 반대로 약하게
     const after=t.slice(i+w.length,i+w.length+3);
     const negated=/^\s?(안 |않|못 )/.test(after)&&!/(안|않|못)/.test(w);
     v+=negated?-wt*.5:wt;
     i=t.indexOf(w,i+w.length);
    }
   }
   if(tone==="criticize"&&/잘\s?못/.test(t))v+=2;
   if(tone==="praise"&&/잘\s?못/.test(t))v-=2;
   out.scores[tone]=v;
  }
  // 물음표·느낌표·강조어로 세기
  const bang=(raw.match(/!/g)||[]).length,strong=(t.match(/정말|진짜|너무|완전|엄청|매우|제일|ㄹㅇ|레알/g)||[]).length;
  out.intensity=clamp(1+bang*.08+strong*.1,1,1.4);
  if(/\?$/.test(raw)&&out.scores.criticize>0)out.scores.criticize+=.5;
  const best=Object.entries(out.scores).sort((a,b)=>b[1]-a[1])[0];
  if(best&&best[1]>=1)out.tone=best[0];
  // 선수(영문 이름, 한글 별칭, 포지션, 챔피언 이름)
  const roster=c?.roster||[];
  roster.forEach((p,i)=>{
   const key=String(p.n||"").toLowerCase();if(!key)return;
   const en=new RegExp("(^|[^a-z0-9])"+key.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"($|[^a-z0-9])");
   const al=(D.ALIASES[key]||[]).filter(a=>a.length>=2);
   const pw=D.POS_WORDS[p.pos||["TOP","JUG","MID","ADC","SUP"][i]]||[];
   const champ=c?.draftOurs?.[i],cn=[champ?.name,champ?.nameKo].filter(x=>x&&x.length>=2).map(x=>String(x).toLowerCase());
   const posHit=pw.some(w=>{const j=t.indexOf(w);if(j<0)return false;const nx=t.slice(j+w.length,j+w.length+3);return !/^\s?(캠프|차이|싸움|주도권)/.test(nx)});
   if(en.test(t)||al.some(a=>t.includes(a))||posHit||cn.some(x=>t.includes(x)))out.players.push(p.n);
  });
  out.team=D.TEAM_WORDS.some(w=>t.includes(w));
  out.keywords=D.KEYWORDS.filter(k=>k.words.some(w=>t.includes(w))).map(k=>k.key);
  // 상대 팀 언급
  const teams=c?.teams||[];
  for(const name of teams){
   const low=String(name).toLowerCase(),al=D.TEAM_ALIASES[name]||[];
   if((low.length>=2&&t.includes(low))||al.some(a=>a.length>=2&&t.includes(a)))out.teams.push(name);
  }
  return out;
 },
 // 라커룸: 팀 분위기와 선수 폼
 lockerEffects(a,c){
  const e={morale:0,form:{},fans:0,rep:0,opp:null},k=a.intensity,R=Math.random;
  const add=(n,v)=>{e.form[n]=(e.form[n]||0)+v};
  const tg=a.players,kw=a.keywords.length>0;
  const isBest=n=>n===c.mvp,isWorst=n=>n===c.worst;
  switch(a.tone){
   case "praise":
    e.morale+=c.win?2:1;tg.forEach(n=>add(n,isWorst(n)&&!c.win?.5:1.5));
    if(!c.win&&c.sweep)e.morale-=.5;break;
   case "encourage":
    e.morale+=c.win?1:2;tg.forEach(n=>add(n,1));break;
   case "criticize":
    if(c.win){e.morale-=1.5;tg.forEach(n=>add(n,isBest(n)?-1.5:.5));if(!tg.length&&R()<.5)e.morale+=.5}
    else{e.morale-=tg.length?.5:1;tg.forEach(n=>add(n,isBest(n)?-1.5:isWorst(n)?1:-.5));if(!tg.length)c.roster.forEach(p=>add(p.n,R()<.6?.5:-.5))}
    if(kw)e.morale+=.5;break;
   case "provoke":
    e.morale+=c.win?1.5:1.5;if(c.win&&R()<.35)c.roster.forEach(p=>add(p.n,-.5));tg.forEach(n=>add(n,1));break;
   case "humble":
    e.morale+=c.win?1:.5;tg.forEach(n=>add(n,.5));break;
   case "calm":
    e.morale+=c.win?.5:1;c.roster.forEach(p=>add(p.n,.3));if(kw)e.morale+=.5;break;
   default:
    e.morale+=0;
  }
  if(kw&&(a.tone==="praise"||a.tone==="encourage"))e.morale+=.5;
  e.morale=Math.round(e.morale*k*2)/2;
  for(const n in e.form)e.form[n]=Math.round(e.form[n]*k*2)/2;
  return e;
 },
 // 인터뷰: 팬 반응·스폰서 평판·다음 상대 동기부여(+선수들도 기사를 본다)
 interviewEffects(a,c){
  const e={morale:0,form:{},fans:0,rep:0,opp:null};
  const add=(n,v)=>{e.form[n]=(e.form[n]||0)+v};
  switch(a.tone){
   case "praise":e.fans+=2;e.rep+=1;e.morale+=.5;a.players.forEach(n=>add(n,1));break;
   case "encourage":e.fans+=1;e.morale+=1;break;
   case "criticize":e.rep-=1;e.morale-=1.5;e.fans+=c.win?-1:1;a.players.forEach(n=>add(n,-1));break;
   case "provoke":{
    e.fans+=c.win?3:-2;e.rep-=2;e.morale+=1;
    const team=a.teams.find(x=>x!==c.club)||c.next||c.opp;
    if(team)e.opp={team,v:.6};break;
   }
   case "humble":e.rep+=c.win?2:1;e.fans+=c.win?1:0;break;
   case "calm":e.rep+=1;break;
  }
  if(a.keywords.includes("fans"))e.fans+=1;
  return e;
 }
};

/* ---------- 효과 적용 / 경기 반영 ---------- */
function applyEffects(e){
 const s=S();if(!s)return;
 s.morale=clamp(Math.round((s.morale+e.morale)*10)/10,-MORALE_MAX,MORALE_MAX);
 for(const n in e.form){s.form[n]=clamp(Math.round(((s.form[n]||0)+e.form[n])*10)/10,-FORM_MAX,FORM_MAX);if(!s.form[n])delete s.form[n]}
 s.fans=clamp(Math.round(s.fans+e.fans),0,100);
 s.rep=clamp(Math.round(s.rep+e.rep),0,100);
 if(e.opp)s.opp={team:e.opp.team,v:e.opp.v,left:3};
}
// 다음 경기 전력 점수 보정(점). game.js simulateMatchSteps 의 base 에 더해진다.
window.holTalkMatchEdge=function(m){
 try{
  const s=state?.lockerTalk;if(!s)return 0;
  const roster=state.roster||[];
  const form=roster.reduce((v,p)=>v+(Number(s.form?.[p.n])||0),0)/Math.max(1,roster.length);
  let v=(Number(s.morale)||0)*.12+form*.4;
  if(s.opp&&m&&s.opp.team===m.opponent)v-=Number(s.opp.v)||0;
  return clamp(v,-2,2);
 }catch(e){return 0}
};
// 경기가 끝날 때마다 효과가 서서히 사라진다.
function decay(r){
 const s=S();if(!s)return;
 s.morale=Math.round(s.morale*.7*10)/10;if(Math.abs(s.morale)<.3)s.morale=0;
 for(const n in s.form){s.form[n]=Math.round(s.form[n]*.5*10)/10;if(Math.abs(s.form[n])<.3)delete s.form[n]}
 if(s.opp){if(r?.opponent===s.opp.team||--s.opp.left<=0)s.opp=null}
}

/* ---------- 경기 정보 ---------- */
function context(m,r){
 const rows=r.playerRows||[],enemy=r.opponentRows||[],roster=(state.roster||[]).map((p,i)=>({...p,pos:p.pos||POS[i]}));
 const byRating=rows.filter(x=>x?.p).slice().sort((a,b)=>(b.rating||0)-(a.rating||0));
 const best=byRating[0],worst=byRating.at(-1);
 const sets=Array.isArray(r.sets)&&r.sets.length?r.sets:[{win:r.win,duration:r.duration}];
 const wins=sets.filter(x=>x.win).length,losses=sets.length-wins;
 const series=sets.length>1||(r.bo||m?.bo||1)>1;
 const kills=rows.reduce((v,x)=>v+(x.k||0),0),ekills=enemy.reduce((v,x)=>v+(x.k||0),0);
 const draft=r.draft||{},bi=best?rows.indexOf(best):-1;
 const ourChamp=i=>draft.ours?.[i]?.name||draft.ours?.[i]?.nameKo||draft.ours?.[i]?.id||"";
 const results=state.results||[];let streak=0,prev=0;
 for(let i=results.length-1;i>=0;i--){const w=!!results[i].win;if(!streak)streak=w?1:-1;else if((streak>0)===w)streak+=w?1:-1;else break}
 { const before=results.slice(0,-1);for(let i=before.length-1;i>=0;i--){const w=!!before[i].win;if(!prev)prev=w?1:-1;else if((prev>0)===w)prev+=w?1:-1;else break} }
 let rank=null,next=null;
 try{if((state.phase===0||state.phase===2)&&state.phase===(m?.phase??r.phase??state.phase)&&state.round<=9&&Array.isArray(state.leagueTable)&&state.leagueTable.length&&!m?.playoff){rank=state.leagueTable.slice().sort(compareLeagueTeams).findIndex(x=>x.n===state.club)+1||null}}catch(e){}
 try{if((state.phase===0||state.phase===2)&&state.round<9&&!state.finished&&typeof currentLeagueFixture==="function"){const f=currentLeagueFixture();next=f?.find(x=>x!==state.club)||null}}catch(e){}
 let upset=0;try{upset=(rateOf(r.opponent||m?.opponent)||0)-(teamPower()||0)}catch(e){}
 const label=String(m?.label||r.label||"");
 const lanes=(r.laneReport||[]).filter(x=>x&&Number.isFinite(x.matchup));
 const laneW=lanes.slice().sort((a,b)=>(b.matchup+b.skillGap/10)-(a.matchup+a.skillGap/10))[0],laneL=lanes.slice().sort((a,b)=>(a.matchup+a.skillGap/10)-(b.matchup+b.skillGap/10))[0];
 const eBest=enemy.filter(x=>x?.p).slice().sort((a,b)=>(b.rating||0)-(a.rating||0))[0],ei=eBest?enemy.indexOf(eBest):-1;
 const teams=[...new Set([...(state.leagueTable||[]).map(x=>x.n),r.opponent,m?.opponent,next].filter(Boolean))];
 const c={
  club:state.club,opp:r.opponent||m?.opponent||"상대 팀",win:!!r.win,score:String(r.score||`${wins}-${losses}`).replace(/\s/g,""),
  series,sweep:series&&(wins===0||losses===0),close:series&&Math.abs(wins-losses)===1&&sets.length>=3,
  comeback:series&&r.win&&sets[0]&&!sets[0].win,reverse:series&&!r.win&&sets[0]&&sets[0].win,
  kills,ekills,killDiff:kills-ekills,avgDur:Math.round((Number(r.duration)||0)/Math.max(1,sets.length))||0,
  mvp:best?.p?.n||null,mvpChamp:bi>=0&&!series?ourChamp(bi):"",mvpKda:best&&!series?`${best.k||0}/${best.d||0}/${best.a||0}`:"",
  worst:worst?.p?.n||null,worstDeaths:worst?.d||0,
  laneWin:laneW&&laneW.matchup+laneW.skillGap/10>=1.5?POSK[laneW.lane]:"",laneLose:laneL&&laneL.matchup+laneL.skillGap/10<=-1.5?POSK[laneL.lane]:"",
  draftChamps:(draft.ours||[]).length===5?draft.ours.slice(0,3).map((x,i)=>ourChamp(i)).filter(Boolean).join("·"):"",
  enemyStar:!r.win&&eBest&&ei>=0&&draft.theirs?.[ei]?`${eBest.p.n}의 ${draft.theirs[ei].name||draft.theirs[ei].id}`:"",
  side:draft.side==="red"?"레드":draft.side==="blue"?"블루":"",
  streak,prevStreak:prev,streakN:Math.abs(streak),rank,next,upset:Math.round(upset),
  record:`${state.record?.w||0}승 ${state.record?.l||0}패`,
  playoff:!!m?.playoff,intl:[m?.phase,r.phase].some(x=>x===1||x===3)||/MSI|월즈|WORLDS/i.test(label),
  stage:(typeof PHASES!=="undefined"&&PHASES[m?.phase??r.phase]?.name)||"대회",
  final:/결승|FINAL/i.test(label)&&!/준결승|결승 진출/.test(label),
  roster,draftOurs:draft.ours||[],teams
 };
 return c;
}
function fill(tpl,c,extra={}){
 const v={opp:c.opp,score:c.score,mvp:c.mvp||"에이스",club:c.club,kills:c.kills,ekills:c.ekills,dur:c.avgDur,mvpChamp:c.mvpChamp,mvpKda:c.mvpKda,worst:c.worst,worstDeaths:c.worstDeaths,laneWin:c.laneWin,laneLose:c.laneLose,draftChamps:c.draftChamps,enemyStar:c.enemyStar,side:c.side,streakN:c.streakN,rank:c.rank,next:c.next,record:c.record,stage:c.stage,kwHint:c.kwHint||"교전",...extra};
 // 자리표시자 바로 뒤 조사(을/를, 이/가, 은/는, 와/과)는 들어간 단어의 받침에 맞춘다.
 const PAIR={을:["을","를"],를:["을","를"],이:["이","가"],가:["이","가"],은:["은","는"],는:["은","는"],와:["과","와"],과:["과","와"]};
 return tpl.replace(/\{(\w+)\}(을|를|이|가|은|는|와|과)?(?![가-힣])/g,(_,k,j)=>{const w=String(v[k]??"");return j?w+particle(w,PAIR[j][0],PAIR[j][1]):w})
  .replace(/\{(\w+)\}/g,(_,k)=>String(v[k]??""));
}
const needs=(line,vals)=>!(/\{kw\}/.test(line)&&!vals.kw)&&!(/\{p\}/.test(line)&&!vals.p);
// 받침 있으면 a(을/이/은/과), 없으면 b. 영문·숫자는 읽는 소리 기준으로 대략 판단.
function particle(word,a,b){
 const w=String(word||"").replace(/[)\s]+$/,""),ch=w.slice(-1),code=ch.charCodeAt(0)-0xac00;
 if(code>=0&&code<=11171)return code%28?a:b;
 if(/[0-9]/.test(ch))return "013678".includes(ch)?a:b;
 if(/[A-Z]/.test(ch)&&(w.length===1||/[^a-z][A-Z]$|[A-Z]{2}$|\.[A-Z]$/.test(w)))return "LMNR".includes(ch)?a:b;
 return /(ng|[lmnkptbdgc])$/i.test(w)?a:b;
}
const josa=t=>t;

/* ---------- 반응 문장 고르기 ---------- */
function chooseLines(bank,c,a,count,recent){
 const res=c.win?"win":"loss",pool=[...(bank[res]||[]),...(bank.any||[])];
 const kw=a.keywords.length?D.KEYWORDS.find(k=>k.key===a.keywords[0]).label:"";
 const vals={kw,p:a.players[0]||c.mvp||""};
 let list=pool.filter(l=>needs(l,vals));
 const fresh=list.filter(l=>!recent.includes(l));if(fresh.length>=count)list=fresh;
 const out=[];while(out.length<count&&list.length){const i=Math.floor(Math.random()*list.length);out.push(list.splice(i,1)[0])}
 out.forEach(l=>{recent.push(l)});while(recent.length>60)recent.shift();
 return out.map(l=>josa(fill(l,c,vals)));
}
function lockerReactions(a,c){
 const s=S(),bank=D.LOCKER[a.tone]||D.LOCKER.neutral;
 const speakers=[];
 a.players.forEach(n=>{if(!speakers.includes(n))speakers.push(n)});
 const others=c.roster.map(p=>p.n).filter(n=>!speakers.includes(n));
 while(speakers.length<2&&others.length)speakers.push(others.splice(Math.floor(Math.random()*others.length),1)[0]);
 const lines=chooseLines(bank,c,a,2,s.recentL);
 const out=speakers.slice(0,2).map((n,i)=>({who:n,text:lines[i]||"네."}));
 const t=out[0];
 if(t&&a.players.includes(t.who)){
  if(a.tone==="praise"&&!c.win&&t.who===c.worst&&t.who!==c.mvp)t.text=pick(D.LOCKER_SPECIAL.praiseWorst);
  else if(a.tone==="criticize"&&t.who===c.mvp)t.text=pick(D.LOCKER_SPECIAL.criticizeBest);
  else if(a.tone==="criticize"&&t.who===c.worst&&!c.win)t.text=pick(D.LOCKER_SPECIAL.criticizeWorst);
 }
 return out;
}
function pressReactions(a,c){
 const s=S(),bank=D.PRESS[a.tone]||D.PRESS.neutral;
 const res=c.win?"win":"loss",pool=[...(bank[res]||[]),...(bank.any||[])];
 const kw=a.keywords.length?D.KEYWORDS.find(k=>k.key===a.keywords[0]).label:"",vals={kw,p:a.players[0]||c.mvp||""};
 const ok=pool.filter(l=>needs(l,vals)&&!s.recentL.includes(l));
 const bySrc=src=>ok.filter(l=>l.startsWith(src+"::"));
 const first=pick(bySrc("기자").concat(bySrc("커뮤니티")))||pick(ok),second=pick(bySrc("팬").filter(l=>l!==first))||pick(ok.filter(l=>l!==first));
 return [first,second].filter(Boolean).map(l=>{s.recentL.push(l);const [src,txt]=l.split("::");return {src,text:josa(fill(txt,c,vals))}});
}

// 기사 제목 1개 + 커뮤니티 글 2개. 기자·팬 반응 문장은 기사 요약과 베스트 댓글로 붙인다.
function shortQuote(text){
 const t=String(text||"").replace(/\s+/g," ").replace(/["“”]/g,"").trim().split(/(?<=[.!?。])\s/)[0];
 if(t.length<=24)return t.replace(/[.。]$/,"");
 const cut=t.slice(0,24),sp=cut.lastIndexOf(" ");return (sp>12?cut.slice(0,sp):cut)+"…";
}
function mediaReactions(a,c,reactions){
 const s=S(),res=c.win?"win":"loss";
 const kw=a.keywords.length?D.KEYWORDS.find(k=>k.key===a.keywords[0]).label:"";
 const vals={kw,p:a.players[0]||"",quote:shortQuote(a.text)};
 const from=(bank,n)=>{
  const b=bank[a.tone]||bank.neutral,pool=[...(b[res]||[]),...(b.any||[])].filter(l=>needs(l,vals));
  let list=pool.filter(l=>!s.recentL.includes(l));if(list.length<n)list=pool.slice();
  const out=[];while(out.length<n&&list.length){out.push(list.splice(Math.floor(Math.random()*list.length),1)[0])}
  out.forEach(l=>s.recentL.push(l));while(s.recentL.length>80)s.recentL.shift();
  return out.map(l=>fill(l,c,vals));
 };
 const heat={provoke:2.2,criticize:1.8,praise:1.1,encourage:1,humble:1,calm:.9,neutral:.6}[a.tone]||1;
 const fansMul=clamp((Number(s.fans)||50)/50,.5,1.8);
 const n=(lo,hi)=>Math.round((lo+Math.random()*(hi-lo))*heat*fansMul);
 const lede=reactions.find(x=>x.src!=="팬"),best=reactions.find(x=>x.src==="팬");
 const [title]=from(D.HEADLINES,1),posts=from(D.POSTS,2);
 const sites=D.COMMUNITIES.slice().sort(()=>Math.random()-.5);
 return {
  news:{outlet:pick(D.NEWS_OUTLETS),title:title||`${c.club} 감독 인터뷰`,lede:lede?.text||"",views:n(800,6000)},
  posts:posts.map((t,i)=>({site:sites[i%sites.length],title:t,comments:n(8,180),likes:n(5,240),best:i===0?best?.text||"":""}))
 };
}
function mediaMarkup(md){
 const num=v=>v>=1000?(Math.round(v/100)/10)+"천":String(v);
 return `<div class="ht-media"><div class="ht-news"><div class="ht-news-top"><b>${esc(md.news.outlet)}</b><small>방금 전 · 조회 ${num(md.news.views)}</small></div><h3>${esc(md.news.title)}</h3>${md.news.lede?`<p>${esc(md.news.lede)}</p>`:""}</div><ul class="ht-posts">${md.posts.map(x=>`<li><span class="ht-site">${esc(x.site)}</span><div><b>${esc(x.title)} <em>[${x.comments}]</em></b><small>추천 ${num(x.likes)}${x.best?` · 베스트 댓글: ${esc(x.best)}`:""}</small></div></li>`).join("")}</ul></div>`;
}

/* ---------- 기자 질문 ---------- */
function chooseQuestions(c,n=2){
 const s=S(),recent=s.recentQ;
 const ok=D.Q.filter(q=>{try{return q[2](c)}catch(e){return false}});
 const chosen=[],usedCat=new Set();
 for(let k=0;k<n;k++){
  let pool=ok.filter(q=>!usedCat.has(q[1])&&!chosen.includes(q));
  const fresh=pool.filter(q=>!recent.includes(q[0]));if(fresh.length)pool=fresh;
  if(!pool.length)break;
  // 결과 일반 질문보다 이 경기만의 상황(스코어 양상·연승·선수·밴픽)을 먼저 묻는다
  const w=pool.map(q=>(D.Q_PRIORITY[q[1]]||1)*(k===0&&["result","score","stage","streak"].includes(q[1])?1.6:1)*(k===1&&["player","draft","next","opp","time"].includes(q[1])?1.5:1));
  let x=Math.random()*w.reduce((a,b)=>a+b,0),q=pool[0];
  for(let i=0;i<pool.length;i++){x-=w[i];if(x<=0){q=pool[i];break}}
  chosen.push(q);usedCat.add(q[1]);recent.push(q[0]);
 }
 while(recent.length>45)recent.shift();
 return chosen.map(q=>({id:q[0],cat:q[1],qp:questionPlayer(q[0],c),text:josa(fill(q[3](c),c)),outlet:pick(D.NEWS_OUTLETS||D.OUTLETS)}));
}
// 질문이 다룬 선수(추천 답변에 넣음)
function questionPlayer(id,c){
 const byLane=label=>{const pos=Object.keys(POSK).find(k=>POSK[k]===label);return c.roster.find(p=>p.pos===pos)?.n||""};
 if(/^mv/.test(id))return c.mvp||"";
 if(/^wo/.test(id))return c.worst||"";
 if(id==="pl1")return byLane(c.laneWin);
 if(id==="pl2")return byLane(c.laneLose);
 return "";
}

/* ---------- 화면 ---------- */
let current=null;
function tagsMarkup(a){
 const tone=D.TONES[a.tone]||D.TONES.neutral;
 const tags=[`<span class="ht-tag tone-${a.tone}">${tone.icon} ${tone.label}</span>`];
 a.players.forEach(n=>tags.push(`<span class="ht-tag">🎯 ${esc(n)}</span>`));
 if(a.team&&!a.players.length)tags.push('<span class="ht-tag">👥 팀 전체</span>');
 a.keywords.forEach(k=>tags.push(`<span class="ht-tag">#${esc(D.KEYWORDS.find(x=>x.key===k).label)}</span>`));
 a.teams.filter(t=>t!==state.club).forEach(t=>tags.push(`<span class="ht-tag">🆚 ${esc(t)}</span>`));
 return `<div class="ht-tags" aria-label="해석 결과">${tags.join("")}</div>`;
}
function effectMarkup(e){
 const out=[],sg=v=>(v>0?"+":"")+(Math.round(v*10)/10);
 if(e.morale)out.push(`<span class="${e.morale>0?"up":"down"}">팀 분위기 ${sg(e.morale)}</span>`);
 for(const n in e.form)if(e.form[n])out.push(`<span class="${e.form[n]>0?"up":"down"}">${esc(n)} 폼 ${sg(e.form[n])}</span>`);
 if(e.fans)out.push(`<span class="${e.fans>0?"up":"down"}">팬 반응 ${sg(e.fans)}</span>`);
 if(e.rep)out.push(`<span class="${e.rep>0?"up":"down"}">스폰서 평판 ${sg(e.rep)}</span>`);
 if(e.opp)out.push(`<span class="down">${esc(e.opp.team)} 동기부여 ↑ (다음 맞대결 상대 강화)</span>`);
 return `<div class="ht-effects">${out.length?out.join(""):'<span class="flat">특별한 변화 없음</span>'}</div>`;
}
// 추천 답변: 질문 분류·톤·승패에 맞는 문장 중 무작위. 자리표시자가 비면 그 문장은 건너뛴다.
function quickMarkup(kind,c,q){
 const kw=c.win?(c.laneLose?"라인전":c.killDiff<0?"교전":"운영"):(c.killDiff<-8?"한타":c.avgDur>=37?"후반 운영":"초반");
 c.kwHint=kw;
 const extra={qp:q?.qp||""},res=c.win?"w":"l";
 const usable=t=>!/\{(\w+)\}/.test(t.replace(/\{(\w+)\}/g,(m,k)=>{const v=k in extra?extra[k]:fill(m,c);return v&&v!=="undefined"&&v!=="null"?"":m}));
 const tones=kind==="locker"?["praise","encourage","criticize","provoke","humble","calm"]:["praise","humble","calm","encourage","provoke","criticize"];
 const choose=t=>{
  let pool=[];
  if(kind==="locker")pool=D.QL?.[t]?.[res]||[];
  else{const b=D.QQ?.[q?.cat]?.[t];pool=b?[...b[res],...b.a]:[];if(!pool.filter(usable).length){const r=D.QQ?.result?.[t];pool=r?[...r[res],...r.a]:[]}}
  pool=pool.filter(usable);
  if(!pool.length){const old=(kind==="locker"?D.QUICK_LOCKER:D.QUICK_INTERVIEW)[t];return old?fill(old[0](c),c):""}
  return fill(pick(pool),c,extra);
 };
 return `<div class="ht-quick" role="group" aria-label="추천 답변">${tones.map(t=>{const txt=choose(t);if(!txt)return "";return `<button type="button" class="ht-chip" data-fill="${esc(txt)}"><b>${D.TONES[t].icon} ${D.TONES[t].label}</b><span>${esc(txt)}</span></button>`}).join("")}</div>`;
}
function playerChips(c){
 return `<div class="ht-players" aria-label="선수 이름 넣기">${c.roster.map(p=>`<button type="button" class="ht-pchip" data-name="${esc(p.n)}"><small>${POSK[p.pos]||""}</small>${esc(p.n)}</button>`).join("")}<button type="button" class="ht-pchip" data-name="다들"><small>팀</small>다들</button></div>`;
}
function headMarkup(c,step){
 return `<header class="ht-head"><div><div class="ht-kicker">${step==="locker"?"LOCKER ROOM":"POST-MATCH INTERVIEW"}</div><h2>${step==="locker"?"라커룸 토크":"기자 인터뷰"}</h2></div><div class="ht-result ${c.win?"win":"loss"}"><b>${c.win?"승리":"패배"}</b><span>${esc(c.score)}</span><small>vs ${esc(c.opp)}</small></div></header>`;
}
function inputMarkup(placeholder,btn){
 return `<div class="ht-input"><textarea id="htText" maxlength="140" rows="2" placeholder="${esc(placeholder)}"></textarea><div class="ht-input-row"><small id="htCount">0/140</small><button type="button" id="htSend">${btn}</button></div></div>`;
}
function bindInput(onSend){
 const ta=document.getElementById("htText"),cnt=document.getElementById("htCount"),send=document.getElementById("htSend");
 const upd=()=>{cnt.textContent=`${ta.value.length}/140`;send.disabled=!ta.value.trim()};upd();
 ta.addEventListener("input",upd);
 ta.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(ta.value.trim())onSend(ta.value)}});
 send.onclick=()=>{if(ta.value.trim())onSend(ta.value)};
 current.root.querySelectorAll(".ht-chip").forEach(b=>b.onclick=()=>{ta.value=b.dataset.fill;upd();ta.focus()});
 current.root.querySelectorAll(".ht-pchip").forEach(b=>b.onclick=()=>{const n=b.dataset.name,pos=ta.selectionStart??ta.value.length,before=ta.value.slice(0,pos),after=ta.value.slice(pos);const pre=before&&!/\s$/.test(before)?" ":"";ta.value=(before+pre+n+" "+after).slice(0,140);upd();ta.focus()});
 setTimeout(()=>{if(window.matchMedia("(min-width:761px)").matches)ta.focus()},60);
}
function render(html){current.box.innerHTML=html;current.box.scrollTop=0}
function close(){
 if(!current)return;const root=current.root;current=null;root.classList.add("closing");setTimeout(()=>root.remove(),160);
 document.body.classList.remove("ht-open");
 try{save()}catch(e){}
 try{if(document.getElementById("dashboard")&&!document.getElementById("dashboard").classList.contains("hidden"))renderDashboard()}catch(e){}
}
function footer(extra=""){
 const s=S();
 return `<footer class="ht-foot"><label class="ht-auto"><input type="checkbox" id="htAuto" ${s.auto?"checked":""}> 경기 후 자동으로 건너뛰기</label>${extra}</footer>`;
}
function bindFooter(){const a=document.getElementById("htAuto");if(a)a.onchange=()=>{S().auto=a.checked;try{save()}catch(e){}}}

function showLocker(){
 const c=current.c,ph=c.win?`예: ${c.mvp||"Faker"} 오늘 한타 최고였다!`:`예: 괜찮아, 다음 경기에서 갚아주자`;
 render(`${headMarkup(c,"locker")}<p class="ht-lead">경기를 마친 선수들이 감독의 말을 기다립니다. 하고 싶은 말을 직접 써 보세요.</p>${inputMarkup(ph,"말하기")}${playerChips(c)}${quickMarkup("locker",c)}${footer('<button type="button" class="ht-ghost" id="htSkip">건너뛰기</button>')}`);
 bindInput(text=>{
  const a=engine.analyze(text,c),e=engine.lockerEffects(a,c);applyEffects(e);
  const reactions=lockerReactions(a,c);
  current.entry.locker={text:a.text,tone:a.tone,react:reactions.map(x=>`${x.who}: ${x.text}`)};
  render(`${headMarkup(c,"locker")}<div class="ht-bubble coach"><small>감독</small><p>${esc(a.text)}</p></div>${tagsMarkup(a)}<div class="ht-reacts">${reactions.map(x=>`<div class="ht-bubble player"><small>${esc(x.who)}</small><p>${esc(x.text)}</p></div>`).join("")}</div>${effectMarkup(e)}${footer('<button type="button" class="ht-ghost" id="htSkip">인터뷰 생략</button><button type="button" id="htNext">기자 인터뷰 →</button>')}`);
  document.getElementById("htNext").onclick=()=>showInterview(0);
  document.getElementById("htSkip").onclick=finish;bindFooter();
 });
 document.getElementById("htSkip").onclick=()=>showInterview(0);bindFooter();
}
function showInterview(i){
 const c=current.c;
 if(!current.questions)current.questions=chooseQuestions(c,2);
 const q=current.questions[i];if(!q){finish();return}
 const done=current.entry.qa.map(x=>`<div class="ht-qa-done"><b>Q.</b> ${esc(x.q)}<br><b>A.</b> ${esc(x.a)}</div>`).join("");
 render(`${headMarkup(c,"interview")}${done}<div class="ht-bubble press"><small>${esc(q.outlet)} 기자 · 질문 ${i+1}/${current.questions.length}</small><p>${esc(q.text)}</p></div>${inputMarkup("답변을 직접 입력하세요","답변하기")}${playerChips(c)}${quickMarkup("interview",c,q)}${footer('<button type="button" class="ht-ghost" id="htSkip">인터뷰 마치기</button>')}`);
 bindInput(text=>{
  const a=engine.analyze(text,c),e=engine.interviewEffects(a,c);applyEffects(e);
  const reactions=pressReactions(a,c),md=mediaReactions(a,c,reactions);
  current.entry.qa.push({q:q.text,a:a.text,tone:a.tone,react:[`${md.news.outlet}: ${md.news.title}`,...md.posts.map(x=>`${x.site}: ${x.title} [${x.comments}]`)]});
  const last=i+1>=current.questions.length;
  render(`${headMarkup(c,"interview")}<div class="ht-bubble press"><small>${esc(q.outlet)} 기자</small><p>${esc(q.text)}</p></div><div class="ht-bubble coach"><small>감독</small><p>${esc(a.text)}</p></div>${tagsMarkup(a)}${mediaMarkup(md)}${effectMarkup(e)}${footer(last?'<button type="button" id="htNext">인터뷰 마치기</button>':'<button type="button" class="ht-ghost" id="htSkip">여기서 마치기</button><button type="button" id="htNext">다음 질문 →</button>')}`);
  document.getElementById("htNext").onclick=()=>last?finish():showInterview(i+1);
  const sk=document.getElementById("htSkip");if(sk)sk.onclick=finish;bindFooter();
 });
 document.getElementById("htSkip").onclick=finish;bindFooter();
}
function finish(){
 const s=S();if(current&&(current.entry.locker||current.entry.qa.length)){s.log.unshift(current.entry);s.log.length=Math.min(s.log.length,40)}
 close();
}
function open(m,r){
 if(!hasState()||current)return;
 const s=S();if(s.auto)return;
 const c=context(m,r);
 const entry={season:state.season,stage:c.stage,label:String(m?.label||""),opp:c.opp,score:c.score,win:c.win,locker:null,qa:[]};
 const root=document.createElement("div");root.className="ht-overlay";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");root.setAttribute("aria-label","라커룸 토크와 인터뷰");
 root.innerHTML=`<div class="ht-card"></div>`;document.body.append(root);document.body.classList.add("ht-open");
 current={root,box:root.querySelector(".ht-card"),c,entry,questions:null};
 root.addEventListener("keydown",e=>{if(e.key==="Escape")finish()});
 showLocker();
}

/* ---------- 경기 흐름 연결 ---------- */
let pending=null,quickClick=false;
document.addEventListener("click",e=>{if(e.target.closest?.("#quickMatch"))quickClick=true},true);
if(typeof showMatchResult==="function"){
 const base=showMatchResult;
 showMatchResult=function(m,r){pending=quickClick?null:{m,r};quickClick=false;return base.apply(this,arguments)};
}
if(typeof applyMatchResult==="function"){
 const base=applyMatchResult;
 applyMatchResult=function(r){
  const ret=base.apply(this,arguments);
  try{decay(r)}catch(e){}
  if(pending&&pending.r===r&&!(typeof quickMode!=="undefined"&&quickMode)){const p=pending;pending=null;setTimeout(()=>{try{open(p.m,p.r)}catch(e){console.error("라커룸 열기 실패",e)}},80)}
  return ret;
 };
}
// 스폰서 평판: 50 기준으로 계약금 ±2억 이내
if(typeof holSponsorOffers==="function"){
 const base=holSponsorOffers;
 holSponsorOffers=function(){const offers=base.apply(this,arguments);try{const rep=Number(state?.lockerTalk?.rep);if(Number.isFinite(rep)){const b=clamp(Math.round((rep-50)/12),-2,2);if(b)offers.forEach(o=>{o.base=Math.max(1,o.base+b)})}}catch(e){}return offers};
}

/* ---------- 홈: 팀 분위기 ---------- */
function moodLabel(v){return v>=6?["최상","great"]:v>=2.5?["좋음","good"]:v>-2.5?["보통","normal"]:v>-6?["가라앉음","low"]:["최악","bad"]}
function homeMarkup(){
 const s=S();if(!s)return "";
 const [label,cls]=moodLabel(s.morale),pct=Math.round((s.morale+MORALE_MAX)/(MORALE_MAX*2)*100);
 const forms=(state.roster||[]).filter(p=>Math.abs(s.form[p.n]||0)>=.5).map(p=>{const v=s.form[p.n];return `<span class="${v>0?"up":"down"}">${esc(p.n)} ${v>0?"▲":"▼"}</span>`}).join("");
 const opp=s.opp?`<span class="down">${esc(s.opp.team)} 동기부여 ↑</span>`:"";
 const last=s.log[0];
 return `<div class="ht-home-row"><span class="ht-home-label">팀 분위기</span><b class="ht-mood ${cls}">${label}</b><i class="ht-bar"><em style="width:${pct}%"></em></i></div><div class="ht-home-stats"><span>팬 반응 <b>${s.fans}</b></span><span>스폰서 평판 <b>${s.rep}</b></span></div>${forms||opp?`<div class="ht-home-forms">${forms}${opp}</div>`:""}${last?.locker?`<p class="ht-home-quote">“${esc(last.locker.text)}”</p>`:""}`;
}
function mountHome(){
 try{
  if(!hasState()||!state.roster?.length)return;
  const panel=document.querySelector("#dashboard .dashboard-next-match-panel");if(!panel)return;
  let box=document.getElementById("htHome");
  if(!box){box=document.createElement("div");box.id="htHome";box.className="ht-home";const after=document.getElementById("nextMatch");(after?.parentElement===panel?after:panel.firstElementChild).after(box)}
  box.innerHTML=homeMarkup();
 }catch(e){console.warn("팀 분위기 표시 실패",e)}
}
if(typeof renderDashboard==="function"){
 const base=renderDashboard;
 renderDashboard=function(){const ret=base.apply(this,arguments);mountHome();return ret};
}

/* ---------- 기록실: 인터뷰 기록 ---------- */
function logMarkup(){
 const s=S();if(!s)return "";
 const items=s.log.slice(0,15).map(x=>`<details class="ht-log"><summary><span class="${x.win?"win":"loss"}">${x.win?"승":"패"}</span><b>${esc(x.opp)}</b><small>${esc(x.score)} · ${esc(x.season)} ${esc(x.label||x.stage)}</small></summary>${x.locker?`<div class="ht-log-block"><em>라커룸</em><p>“${esc(x.locker.text)}”</p>${(x.locker.react||[]).map(l=>`<p class="r">${esc(l)}</p>`).join("")}</div>`:""}${(x.qa||[]).map(q=>`<div class="ht-log-block"><em>인터뷰</em><p><b>Q.</b> ${esc(q.q)}</p><p><b>A.</b> ${esc(q.a)}</p>${(q.react||[]).map(l=>`<p class="r">${esc(l)}</p>`).join("")}</div>`).join("")}</details>`).join("");
 return `<section class="ht-records"><div class="subhead">라커룸·인터뷰 기록</div>${items||'<p class="tiny">아직 기록이 없습니다. 경기 결과 화면에서 계속을 누르면 라커룸 토크와 인터뷰가 열립니다.</p>'}</section>`;
}
if(typeof openDock==="function"){
 const base=openDock;
 openDock=function(tab){const ret=base.apply(this,arguments);if(tab==="records"){try{const body=document.getElementById("dockBody");if(body&&!body.querySelector(".ht-records"))body.insertAdjacentHTML("beforeend",logMarkup())}catch(e){console.warn(e)}}return ret};
}

window.HolTalk={engine,open,context,chooseQuestions,applyEffects,decay,state:S};
})();
