/* 코치 시스템 (기획서 https://claude.ai/artifact/XuB7YcfANb7N12nKxAV9vs, 2026-12-05 승인)
   - 내 팀 감독 = 플레이어. 코칭스태프는 수석코치 1 + 코치 2, 커리어 시작 때 빈자리(코치 시장에서 직접 영입).
   - AI 팀은 실제 감독(없으면 가상 감독)이 감독. 팀 수치 = 감독 70% + 코치 중 높은 값 30%.
   - 내 팀 수치 = 수석코치 50% + 코치 2명이 전문 분야(2개)에서 25%씩, 빈 슬롯은 EMPTY.
   - 경기 보정(점수)은 game.js simulateMatchSteps 의 base 에 더한다. 코치 몫은 ±EDGE_MAX 로 묶는다(승률 약 ±3%p, 1점 ≈ 3.9%p 실측).
   - 스크림 준비도(hol-calendar.js)는 별도로 최대 SCRIM_MAX 점. */
(function(){
"use strict";
const C={
 EDGE_MAX:.8, SCRIM_MAX:.5, PCT_PER_POINT:3.9, EMPTY:55, BASE:75,
 W_DRAFT:.25, W_TAC:.2, W_ANA:.1, SET_ADJ:.2,
 TIER_BASE:{5:86,4:82,3:78,2:74,1:70},
 MGR_REP_START:50
};
window.HOL_COACH_C=C;
const POOL_DATA_V=2; // 코치 데이터가 늘면 올린다(옛 세이브 시장에 새 무소속 코치 추가)
const STATS=["draft","tactics","dev","mental","analysis","rep"];
const LABEL={draft:"밴픽",tactics:"전술",dev:"육성",mental:"멘탈",analysis:"분석",rep:"명성"};
const TRAITS={
 "밴픽 장인":"밴픽 +4","메타 선도":"밴픽·분석 +2","운영의 신":"전술 +4",
 "육성 전문가":"21세 이하 선수 성장 추가","카리스마":"연패·부진 때 사기 하락을 더 많이 막음",
 "분위기 메이커":"멘탈 +5","세트 간 조정":"세트를 내준 뒤 다음 세트 보정 1.6배",
 "국제전 경험":"MSI·월즈에서 모든 능력치 +3","레전드 출신":"명성 +8",
 "리빌딩 장인":"육성 +3","엄격함":"부진 때 사기 하락을 조금 더 막음","신예 코치":"시즌마다 능력치가 1~3 오름"
};
const STYLES={draft:"밴픽형",tactics:"운영형",dev:"육성형",mental:"분위기형"};
const NAME_POOL=["Arden","Blaze","Corvo","Dawn","Ember","Flint","Gale","Haze","Iris","Jinn","Kade","Lumen","Moss","Nox","Orin","Pike","Quill","Rook","Sable","Tide","Umbra","Vale","Wren","Yuki","Zeal","Hwan","Seol","Daon","Haru","Jian"];
const esc=v=>typeof fmSafeText==="function"?fmSafeText(v):String(v??"");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=v=>{let h=2166136261;for(const ch of String(v))h=Math.imul(h^ch.codePointAt(0),16777619);return h>>>0};
const r1=v=>Math.round((Number(v)||0)*10)/10;
const has=()=>{try{return typeof state!=="undefined"&&state&&Array.isArray(state.roster)}catch(e){return false}};
const season=()=>Number(state?.season)||2027;
const inStove=()=>!!(state.stoveActive||state.finished||state.phase>=4);

/* ---------- 코치 만들기 ---------- */
function secondSpec(id,spec){const pool=["draft","tactics","dev","mental","analysis"].filter(s=>s!==spec);return pool[hash(id+"|s2")%pool.length]}
function salaryOf(role,tier){return r1(role==="hc"?1+tier*.6:.4+tier*.25)}
function make({id,ign,real,team,role,tier,spec,traits,stats,fictional,origin,note}){
 const h=hash(id),base=C.TIER_BASE[tier]||74,adj=role==="c"?-3:0,s={};
 STATS.forEach((k,i)=>{s[k]=base+adj+((h>>>(i*3))%9)-4});
 s[spec]+=6;s[secondSpec(id,spec)]+=3;
 if(Array.isArray(stats))STATS.forEach((k,i)=>{if(Number.isFinite(stats[i]))s[k]=stats[i]});
 (traits||[]).forEach(t=>{if(t==="레전드 출신"&&!stats)s.rep+=8});
 STATS.forEach(k=>s[k]=clamp(Math.round(s[k]),40,99));
 return {id,ign,real:real||"",team:team||null,role,tier,spec,spec2:secondSpec(id,spec),traits:[...(traits||[])],stats:s,salary:salaryOf(role,tier),fictional:!!fictional,origin:origin||"",note:note||""};
}
const DB=new Map();
(window.HOL_COACH_ROWS||[]).forEach(([id,ign,real,team,role,tier,spec,traits,stats,note])=>DB.set(id,make({id,ign,real,team,role,tier,spec,traits,stats,note})));
function historicFor(team,year){const row=(window.HOL_HISTORIC_COACHES||{})[`${team}|${year}`];if(!row)return null;const [id,ign,real,tier,spec,traits]=row;const known=DB.get(id);return make({id,ign,real,team:null,role:"hc",tier,spec,traits,stats:known&&Number(year)>=2026?STATS.map(k=>known.stats[k]):null,origin:`${year} ${team} 감독`,note:known?.note})}
function generated(seed,rating,role,extra={}){
 const h=hash(seed),tier=clamp(rating>=90?4:rating>=86?3:rating>=82?2:1,1,4)-(role==="c"?1:0)||1;
 const spec=["draft","tactics","dev","mental","analysis"][h%5];
 const ign=NAME_POOL[h%NAME_POOL.length]+(h%7===0?"":"");
 const traits=extra.traits||((h>>>8)%4===0?[Object.keys(TRAITS)[(h>>>12)%Object.keys(TRAITS).length]]:[]);
 return make({id:"gen-"+h.toString(36),ign,real:"",team:extra.team||null,role,tier:Math.max(1,tier),spec,traits,fictional:true,origin:extra.origin||"가상 코치"});
}

/* ---------- 저장 상태 ---------- */
function S(){
 if(!has())return null;
 const s=state.coachSys=state.coachSys||{};
 s.staff=s.staff||{head:null,c1:null,c2:null};
 if(!Number.isFinite(s.mgrRep))s.mgrRep=C.MGR_REP_START;
 s.style=s.style||"tactics";
 s.pool=Array.isArray(s.pool)?s.pool:null;
 s.aiHead=s.aiHead||{};      // AI 팀 감독 교체 {팀: 코치 객체}
 s.news=Array.isArray(s.news)?s.news:[];
 s.delegate=s.delegate||{scrim:false};
 const pk=`${state.club}|${state.rosterYear??""}`;
 // 직접 영입한 코치가 없을 때만(빈자리·자동 배정뿐) 커리어가 바뀌면 시장·자동 코치를 다시 만든다.
 const onlyAuto=["head","c1","c2"].every(k=>!s.staff[k]||s.staff[k].auto);
 if(!s.pool||(s.poolKey!==pk&&onlyAuto)){s.pool=buildPool();s.poolKey=pk;s.poolDataV=POOL_DATA_V;if(s.autoKey&&s.autoKey!==pk){s.staff={head:null,c1:null,c2:null};s.autoKey=null}}
 if(s.poolDataV!==POOL_DATA_V){s.poolDataV=POOL_DATA_V;mergeNewFreeAgents(s)}
 // 사용자 요청(2026-12-05): 커리어 시작 때는 가상 코치를 아무나 배정하고, 코치 영입은 첫 시즌이 끝난 스토브리그부터.
 if(!s.autoKey&&!inStove()){
  const h=hash(`auto|${pk}`);
  const used=new Set(["head","c1","c2"].map(k=>s.staff[k]?.ign).filter(Boolean));
  ["head","c1","c2"].forEach((k,i)=>{if(s.staff[k])return;let c,n=0;do{c=generated(`auto|${pk}|${k}|${n}`,80+((h>>>(i*4))%6),k==="head"?"hc":"c",{origin:"구단 기존 코치",traits:[]})}while(used.has(c.ign)&&++n<20);used.add(c.ign);s.staff[k]={...c,stats:{...c.stats},until:season(),since:season(),auto:true}});
  s.autoKey=pk;
 }
 return s;
}
function hiredIds(){const s=state.coachSys?.staff||{};return new Set(["head","c1","c2"].map(k=>s[k]?.id).filter(Boolean))}
function aiTeams(){try{return [...new Set([...(state.opponentTeams||[]),...(typeof GLOBAL_OPPONENTS!=="undefined"?GLOBAL_OPPONENTS:[])])].filter(t=>t!==state.club)}catch(e){return []}}
function employedByAi(c){if(!c.team)return false;return c.team!==state.club&&aiTeams().includes(c.team)}
// 2026-12-12: 실제 코치 30명 추가. 이미 만든 세이브의 시장에도 새 무소속 실존 코치를 한 번 넣는다.
function mergeNewFreeAgents(s){
 const taken=new Set([...(s.pool||[]).map(c=>c.id),...["head","c1","c2"].map(k=>s.staff[k]?.id).filter(Boolean),...Object.values(s.aiHead||{}).map(c=>c?.id).filter(Boolean)]);
 for(const c of DB.values())if(!c.team&&!taken.has(c.id))s.pool.push({...c,origin:"계약 없음"});
 // 경력 한 줄이 없던 옛 카드에도 붙여 준다
 s.pool.forEach(c=>{if(!c.note&&DB.get(c.id)?.note)c.note=DB.get(c.id).note});
}
function buildPool(){
 const out=new Map(),add=c=>{if(c&&!out.has(c.id))out.set(c.id,c)};
 const year=Number(state.rosterYear),team=state.archiveTeamName||state.club;
 const hist=Number.isFinite(year)?historicFor(team,year):null;
 if(hist)add(hist);
 for(const c of DB.values()){
  if(c.team===state.club||(c.team&&c.team===team&&!aiTeams().includes(c.team)))add({...c,origin:"원래 우리 팀 코치진"});
 }
 for(const c of DB.values())if(!c.team)add({...c,origin:c.origin||"계약 없음"});
 for(let i=0;i<6;i++)add(generated(`pool|${season()}|${state.club}|${i}`,[78,80,82,84,86,88][i],i%2?"c":"hc",{traits:i<3?["신예 코치"]:undefined,origin:i<3?"신예":"무소속"}));
 return [...out.values()];
}
function refreshPool(){
 const s=S();if(!s)return;const keep=s.pool.filter(c=>!hiredIds().has(c.id));
 const ids=new Set(keep.map(c=>c.id));
 for(let i=0;i<4;i++){const g=generated(`pool|${season()}|${state.club}|r${i}`,[79,82,85,87][i],i%2?"c":"hc",{traits:i<2?["신예 코치"]:undefined,origin:i<2?"신예":"무소속"});if(!ids.has(g.id)){keep.push(g);ids.add(g.id)}}
 const gen=keep.filter(c=>c.fictional),dropGen=new Set(gen.slice(0,Math.max(0,gen.length-8)).map(c=>c.id));
 s.pool=keep.filter(c=>!dropGen.has(c.id));
}

/* ---------- 팀 수치 ---------- */
function traitBonus(c,intl){
 const b={};STATS.forEach(k=>b[k]=0);if(!c)return b;
 const t=new Set(c.traits||[]);
 if(t.has("밴픽 장인"))b.draft+=4;
 if(t.has("메타 선도")){b.draft+=2;b.analysis+=2}
 if(t.has("운영의 신"))b.tactics+=4;
 if(t.has("분위기 메이커"))b.mental+=5;
 if(t.has("리빌딩 장인"))b.dev+=3;
 if(intl&&t.has("국제전 경험"))STATS.forEach(k=>b[k]+=3);
 return b;
}
function val(c,k,intl,styleKey){if(!c)return C.EMPTY;const tb=traitBonus(c,intl)[k]||0,st=styleKey&&(c.spec===styleKey&&k===styleKey)?3:0;return Number(c.stats[k])+tb+st}
function isIntl(){return state?.phase===1||state?.phase===3}
function myValues(intl=isIntl()){
 const s=S();if(!s)return null;const {head,c1,c2}=s.staff,style=s.style,out={};
 for(const k of STATS){
  const hv=val(head,k,intl,style);let sum=hv*.5;
  // 코치 몫 25%씩: 전문 분야면 그 코치 값, 아니면 수석코치 값, 빈자리면 EMPTY.
  for(const c of [c1,c2])sum+=(!c?C.EMPTY:(c.spec===k||c.spec2===k)?val(c,k,intl,style):hv)*.25;
  out[k]=r1(sum);
 }
 out.rep=r1(s.mgrRep*.6+(head?val(head,"rep",intl):C.EMPTY)*.4);
 return out;
}
function aiStaff(team){
 const s=state?.coachSys;let head=s?.aiHead?.[team]||null;
 const list=[...DB.values()].filter(c=>c.team===team);
 if(!head)head=list.find(c=>c.role==="hc")||null;
 if(!head){let rt=85;try{rt=Number(teamRating(team))||85}catch(e){}head=generated("ai|"+team,rt,"hc",{team,origin:"가상 감독"})}
 const coaches=list.filter(c=>c.role==="c");
 return {head,coaches};
}
function aiValues(team,intl=isIntl()){
 const {head,coaches}=aiStaff(team),out={};
 for(const k of STATS){const best=coaches.length?Math.max(...coaches.map(c=>val(c,k,intl))):val(head,k,intl);out[k]=r1(val(head,k,intl)*.7+best*.3)}
 return out;
}

/* ---------- 경기 보정 ---------- */
let seriesCtx=null;
function lostPrevSet(m){
 try{if(typeof holLiveSession!=="undefined"&&holLiveSession&&!holLiveSession.done&&holLiveSession.m?.opponent===m?.opponent){const r=holLiveSession.results||[];if(r.length)return !r.at(-1).win}}catch(e){}
 if(seriesCtx&&seriesCtx.opp===m?.opponent&&seriesCtx.results.length)return !seriesCtx.results.at(-1);
 return false;
}
function talkBase(m){try{return typeof window.holTalkMatchEdge==="function"?window.holTalkMatchEdge(m):0}catch(e){return 0}}
function breakdown(m){
 const s=S();if(!s||!m)return null;
 const intl=isIntl(),my=myValues(intl),op=aiValues(m.opponent,intl);
 const d={my,op,opp:aiStaff(m.opponent).head};
 d.draft=(my.draft-op.draft)/25*C.W_DRAFT;
 d.tactics=(my.tactics-op.tactics)/25*C.W_TAC;
 d.analysis=(my.analysis-op.analysis)/25*C.W_ANA;
 const setMul=[s.staff.head,s.staff.c1,s.staff.c2].some(c=>c?.traits?.includes("세트 간 조정"))?1.6:1;
 d.set=lostPrevSet(m)?C.SET_ADJ*clamp((my.analysis-60)/30,0,1.2)*setMul:0;
 const talk=talkBase(m);let relief=clamp((my.mental-60)/100,0,.35);
 const tr=new Set([s.staff.head,s.staff.c1,s.staff.c2].flatMap(c=>c?.traits||[]));
 if(tr.has("카리스마"))relief*=1.5;else if(tr.has("엄격함"))relief*=1.2;
 d.mental=talk<0?-talk*relief:0;
 d.coach=clamp(d.draft+d.tactics+d.analysis+d.set+d.mental,-C.EDGE_MAX,C.EDGE_MAX);
 d.scrim=clamp(Number(s.prep?.value)||0,0,C.SCRIM_MAX);
 d.total=r1(d.coach*100)/100+d.scrim;
 return d;
}
// 영입 후보 OVR 스카우팅(game.js 이적 시장·포지션 후보, transfer-market.js 영입 협상): 팀 분석 수치가 낮을수록 범위로만 보인다.
// 85↑ 정확한 값, 75↑ ±1, 65↑ ±2, 그 아래 ±3(범위 안에서 실제 값 위치는 선수마다 고정). 우리 팀에 있었던 선수는 정확히 안다.
window.holScoutOvr=function(p){
 const r=Math.round(Number(p?.r)||0);
 try{
  const s=S();if(!s)return `OVR ${r}`;
  if(p.career||p.academy)return `OVR ${r}`;
  const q=Number(myValues(false).analysis)||C.EMPTY,spread=q>=85?0:q>=75?1:q>=65?2:3;
  if(!spread)return `OVR ${r}`;
  const k=hash(`scout|${p.n}|${p.season||""}|${state.season}`)%(spread*2+1);
  let lo=r-k,hi=lo+spread*2;const cap=Math.max(r,99);if(hi>cap){lo-=hi-cap;hi=cap}
  return `<span class="hcs-scout" title="코치 분석 ${Math.round(q)} · 분석이 높을수록 정확해요">OVR ${lo}~${hi}</span>`;
 }catch(e){return `OVR ${r}`}
};
// 코치 전용 라커룸 대사: 라커룸 화면(.ht-lead)이 뜨면 수석코치(없으면 코치) 한마디를 선수들 앞에 붙인다. 전문 분야·승패·특성별.
const COACH_LINES={
 draft:{w:["밴픽 설계가 그대로 먹혔어. {opp} 상대로 준비한 게 다 나왔다.","픽 순서 싸움에서 이겼어. 다음 상대 밴픽 데이터도 벌써 정리해 뒀어."],l:["밴픽에서 한 수 밀렸어. {opp} 대응 조합은 내가 다시 짜 올게.","상대가 우리 노림수를 읽었어. 내일 밴픽 연습부터 다시 하자."]},
 tactics:{w:["운영 콜이 깔끔했어. 오브젝트 타이밍 이대로 가자.","시야 장악부터 한타까지 계획대로였다. 수고했어."],l:["운영 판단이 한 박자 늦었어. 다음 스크림은 오브젝트 운영 위주로 간다.","한타 각은 좋았는데 사이드 운영에서 무너졌어. 같이 다시 보자."]},
 dev:{w:["다들 라인전 디테일이 늘었어. 연습한 게 보이더라.","오늘 같은 플레이가 쌓이면 더 올라간다. 이 감 잊지 말자."],l:["개인 기량 문제는 아니야. 라인전 디테일만 같이 다듬자.","실수 하나하나 내가 정리해 줄게. 내일 개인 피드백 하자."]},
 mental:{w:["다들 표정 좋네. 들뜨지 말고 오늘은 푹 쉬어.","이긴 날일수록 차분하게. 다음 경기까지 컨디션 관리하자."],l:["고개 숙이지 마. 한 경기로 시즌이 끝나는 거 아니야.","진 건 진 거고, 오늘 밤은 잊어. 내일부터 다시 하자."]},
 analysis:{w:["준비한 상대 습관이 그대로 나왔어. 분석 맞았다.","{opp} 정글 동선 예측이 딱 맞았지? 다음 상대도 영상 다 뽑아 놨어."],l:["{opp}가 우리 예상과 다르게 나왔어. 영상 다시 돌려 보고 정리할게.","상대가 준비를 많이 해 왔네. 분석 자료 보강해서 다시 오겠다."]}
};
const TRAIT_LINES={"레전드 출신":"나도 선수 때 이런 경기 많이 겪어 봤어.","국제전 경험":"큰 무대 가면 이런 경기가 더 많아. 좋은 경험이야.","신예 코치":"저도 아직 배우는 중이지만, 오늘 경기 정리해서 드릴게요."};
function coachLockerLine(){
 const s=S(),c=s?.staff?.head||s?.staff?.c1||s?.staff?.c2;if(!c)return null;
 const r=(state.results||[]).at(-1);if(!r)return null;
 const pool=COACH_LINES[c.spec]||COACH_LINES.tactics,list=r.win?pool.w:pool.l;
 let t=list[hash(`${c.id}|${state.results.length}`)%list.length].replace(/\{opp\}/g,r.opponent||"상대");
 const tr=(c.traits||[]).find(x=>TRAIT_LINES[x]);if(tr&&hash(`${c.id}|tr|${state.results.length}`)%3===0)t=TRAIT_LINES[tr]+" "+t;
 return {who:`${c===s.staff.head?"수석코치":"코치"} ${c.ign}`,text:t};
}
function injectCoachLocker(){
 const card=document.querySelector(".ht-overlay .ht-card"),lead=card?.querySelector(".ht-lead");if(!lead||card.querySelector(".hcs-locker"))return;
 const l=coachLockerLine();if(!l)return;
 lead.insertAdjacentHTML("afterend",`<div class="ht-bubble hcs-locker"><small>${esc(l.who)}</small><p>${esc(l.text)}</p></div>`);
}
new MutationObserver(()=>{if(document.querySelector(".ht-overlay .ht-lead")&&!document.querySelector(".ht-overlay .hcs-locker")){try{injectCoachLocker()}catch(e){}}}).observe(document.body,{childList:true,subtree:true});
// 추천 밴 정확도(game.js V5.44 추천 밴): 팀 밴픽 수치 55(빈자리)→흔들림 큼·3개, 75→보통·4개, 90↑→거의 정확·4개.
window.holCoachBanQuality=function(){
 try{const s=S();if(!s)return null;const q=Number(myValues(false).draft)||C.EMPTY;
  const noise=Math.max(0,Math.round((92-q)/37*7*10)/10);
  const head=s.staff.head;const level=q>=85?"높음":q>=72?"보통":"낮음";
  return {q,noise,max:q>=70?4:3,level,text:`추천 정확도 ${level}(코치 밴픽 ${Math.round(q)}${head?` · ${head.ign}`:""})`};
 }catch(e){return null}
};
window.holCoachMatchEdge=function(m){try{const d=breakdown(m);return d?d.total:0}catch(e){console.warn("코치 보정 오류",e);return 0}};
// 다전제 세트 결과 추적
if(typeof simulateMatch==="function"){
 const baseSim=simulateMatch;
 simulateMatch=function(m){
  if(m?.playoff||(m?.bo||1)>1){const prev=seriesCtx;seriesCtx={opp:m.opponent,results:[]};try{return baseSim.apply(this,arguments)}finally{seriesCtx=prev}}
  return baseSim.apply(this,arguments);
 };
}
if(typeof simulateMatchSteps==="function"){
 const baseSteps=simulateMatchSteps;
 simulateMatchSteps=function*(m,live){const r=yield* baseSteps(m,live);try{if(seriesCtx&&r)seriesCtx.results.push(!!r.win)}catch(e){}return r};
}

/* ---------- 성장·연봉·재정·시즌 정산 ---------- */
if(typeof holGrowPlayer==="function"){
 const baseGrow=holGrowPlayer;
 holGrowPlayer=function(player,performance,games,training,focus){
  try{
   if(Number(training)>0&&has()&&state.roster.some(p=>p===player||p.n===player.n)){
    const my=myValues(false),mul=clamp(1+(my.dev-C.BASE)/50,.7,1.4);
    let t=Number(training)*mul;
    const age=Number(player.career?.age)+1;
    const tr=new Set(["head","c1","c2"].flatMap(k=>state.coachSys?.staff?.[k]?.traits||[]));
    if(tr.has("육성 전문가")&&age<=21)t+=.3;
    return baseGrow.call(this,player,performance,games,t,focus);
   }
  }catch(e){console.warn("코치 육성 보정 오류",e)}
  return baseGrow.apply(this,arguments);
 };
}
if(typeof holDemandSalary==="function"){
 const baseDemand=holDemandSalary;
 holDemandSalary=function(){
  const v=baseDemand.apply(this,arguments);
  try{const my=myValues(false);const disc=clamp((my.rep-70)/30,0,1)*.05;return disc>0?Math.max(.5,r1(v*(1-disc))):v}catch(e){return v}
 };
}
function staffPayroll(){const s=state.coachSys?.staff||{};return r1(["head","c1","c2"].reduce((v,k)=>v+(Number(s[k]?.salary)||0),0))}
const ANALYST=1.5;
function syncOperatingCost(){
 try{const item=(typeof HOL_OPERATING_COSTS!=="undefined"?HOL_OPERATING_COSTS:[]).find(x=>/코칭스태프/.test(x.label));if(item){item.amount=r1(ANALYST+staffPayroll());item.label="코칭스태프·분석관 인건비"}}catch(e){}
}
if(typeof holSeasonOutlook==="function"){
 const baseOutlook=holSeasonOutlook;
 holSeasonOutlook=function(){const o=baseOutlook.apply(this,arguments);try{const extra=r1(ANALYST+staffPayroll()-5);if(extra){o.fixed=r1(o.fixed+extra);o.spend=r1(o.spend+extra);o.available=r1(o.available-extra)}}catch(e){}return o};
}
if(typeof holSettleCareerSeason==="function"){
 const baseSettle=holSettleCareerSeason;
 holSettleCareerSeason=function(){
  const s=S();const before=holCareerState?.().settledYear;
  syncOperatingCost();
  const ret=baseSettle.apply(this,arguments);
  try{
   if(s&&holCareerState().settledYear===state.season&&before!==state.season&&s.settled!==state.season){
    s.settled=state.season;
    const p=holCareerState().lastPlacements||{},w=Number(state.record?.w)||0,l=Number(state.record?.l)||0;
    let d=((w/Math.max(1,w+l))-.5)*20+(p.worlds===1?12:p.worlds<=4?5:0)+(p.msi===1?6:0)+(p.leagueTitles||0)*5;
    s.mgrRep=clamp(Math.round(s.mgrRep+d),20,99);
    s.lastRepDelta=Math.round(d);
    for(const k of ["head","c1","c2"]){const c=s.staff[k];if(c?.traits?.includes("신예 코치")){const h=hash(c.id+"|grow|"+state.season);STATS.forEach((x,i)=>{if(x!=="rep")c.stats[x]=Math.min(95,c.stats[x]+1+((h>>>(i*2))%3))})}}
    save();
   }
  }catch(e){console.warn("코치 시즌 정산 오류",e)}
  return ret;
 };
}

/* ---------- 영입·해고·재계약 ---------- */
function remaining(c){return Math.max(0,(Number(c.until)||season())-season()+(inStove()?0:1))}
function acceptCheck(c,bonus){
 const s=S(),need=Number(c.stats.rep)-s.mgrRep;
 if(need<=20)return {ok:true};
 if(bonus&&need<=30)return {ok:true};
 return {ok:false,msg:`${c.ign} 코치가 거절했어요. 감독 명성이 ${Math.max(0,Number(c.stats.rep)-(bonus?30:20))} 이상이어야 해요${bonus?"":" (연봉을 30% 더 얹으면 조금 낮아도 돼요)"}.`};
}
const marketOpen=()=>inStove();
const LOCK_MSG="코치 영입·해고는 시즌이 끝난 뒤 스토브리그에서 할 수 있어요.";
// 방출한 코치는 그 스토브리그(=같은 시즌 값) 동안 다시 영입할 수 없다.
function firedNow(c){const b=state.coachSys?.firedBan;return !!(c&&b&&b[c.id]===season())}
function hire(id,slot,bonus){
 const s=S();if(!s)return;if(!marketOpen()){toast(LOCK_MSG);return}const c=s.pool.find(x=>x.id===id);if(!c)return;
 if(firedNow(c)){toast(`${c.ign} 코치는 이번 스토브리그에 내보낸 코치라 다시 영입할 수 없어요.`);return}
 if(s.staff[slot]){toast("먼저 그 자리의 코치를 내보내야 해요.");return}
 const chk=acceptCheck(c,bonus);if(!chk.ok){toast(chk.msg);return}
 const years=c.fictional&&c.traits.includes("신예 코치")?1:2;
 const hired={...c,stats:{...c.stats},salary:r1(c.salary*(bonus?1.3:1)),until:season()+years-(inStove()?0:1),since:season()};
 s.staff[slot]=hired;s.pool=s.pool.filter(x=>x.id!==id);
 s.news.unshift({season:season(),text:`${hired.ign} ${slot==="head"?"수석코치":"코치"} 영입 (${years}시즌, 연 ${hired.salary}억)`});
 syncOperatingCost();save();toast(`${hired.ign} 코치를 영입했어요.`);render();
}
async function fire(slot){
 const s=S(),c=s?.staff?.[slot];if(!c)return;if(!marketOpen()){toast(LOCK_MSG);return}
 const pen=r1(c.salary*remaining(c)*.5);
 const ok=typeof holConfirm==="function"?await holConfirm(`${c.ign} 코치와 계약을 끝낼까요? 위약금 ${pen}억(남은 연봉의 50%)이 나가요. 내보낸 코치는 이번 스토브리그에 다시 영입할 수 없어요.`):confirm("계약 해지?");
 if(!ok)return;
 if(pen>0&&typeof holCareerTransaction==="function")holCareerTransaction("expense",pen,`${c.ign} 코치 계약 해지 위약금`,"operating");
 s.staff[slot]=null;s.pool.unshift({...c,team:null,origin:"계약 해지"});
 s.firedBan={...(s.firedBan||{}),[c.id]:season()};
 s.news.unshift({season:season(),text:`${c.ign} 코치와 결별 (위약금 ${pen}억)`});
 syncOperatingCost();save();render();
}
function renew(slot){
 const s=S(),c=s?.staff?.[slot];if(!c)return;
 c.salary=r1(c.salary*1.1);c.until=season()+2;save();toast(`${c.ign} 코치와 2시즌 재계약했어요 (연 ${c.salary}억).`);render();
}
function expiring(c){return c&&inStove()&&Number(c.until)<=season()}
if(typeof completeStove==="function"){
 const baseComplete=completeStove;
 completeStove=function(){
  try{const s=S();if(s){for(const k of ["head","c1","c2"]){const c=s.staff[k];if(expiring(c)){s.staff[k]=null;s.pool.unshift({...c,origin:"계약 만료"});s.news.unshift({season:season(),text:`${c.ign} 코치 계약 만료로 팀을 떠남`})}}refreshPool();syncOperatingCost()}}catch(e){console.warn(e)}
  return baseComplete.apply(this,arguments);
 };
}
// 스토브리그 시작 때 AI 팀 감독 이동 0~2건
if(typeof renderStove==="function"){
 const baseStove=renderStove;
 renderStove=function(){
  try{
   const s=S();
   if(s&&s.aiMovesSeason!==season()){
    s.aiMovesSeason=season();
    const h=hash(`aimv|${season()}|${state.club}`),n=h%3;
    const teams=aiTeams().filter(t=>(typeof OPPONENTS!=="undefined")&&Object.values(OPPONENTS).some(l=>l.includes(t)));
    for(let i=0;i<n&&teams.length;i++){
     const fa=s.pool.filter(c=>!c.fictional&&c.role==="hc"&&!hiredIds().has(c.id));if(!fa.length)break;
     const team=teams[(h>>>(i*5))%teams.length],inc=fa[(h>>>(i*7))%fa.length],old=aiStaff(team).head;
     s.aiHead[team]={...inc,team};s.pool=s.pool.filter(c=>c.id!==inc.id);
     if(old&&!old.fictional)s.pool.push({...old,team:null,origin:`${team} 결별`});
     s.news.unshift({season:season(),text:`${team}, ${inc.ign} 감독 선임${old?` (${old.ign} 결별)`:""}`});
    }
    refreshPool();save();
   }
  }catch(e){console.warn("AI 감독 이동 오류",e)}
  return baseStove.apply(this,arguments);
 };
}

/* ---------- 코칭스태프 탭 ---------- */
const SLOT={head:"수석코치",c1:"코치 A",c2:"코치 B"};
function bars(c){return `<div class="hcs-bars">${STATS.map(k=>{const v=Number(c.stats[k])||0;return `<div class="hcs-bar${c.spec===k||c.spec2===k?" spec":""}"><span>${LABEL[k]}</span><i><b style="width:${clamp((v-40)/59*100,4,100)}%"></b></i><em>${v}</em></div>`}).join("")}</div>`}
function traitsHtml(c){return (c.traits||[]).length?`<div class="hcs-traits">${c.traits.map(t=>`<span title="${esc(TRAITS[t]||"")}">${esc(t)}<small>${esc(TRAITS[t]||"")}</small></span>`).join("")}</div>`:""}
function nameHtml(c){return `<div class="hcs-name"><b>${esc(c.ign)}</b>${c.real&&c.real!==c.ign?`<small>${esc(c.real)}</small>`:""}${c.fictional?'<em class="hcs-tag">가상</em>':'<em class="hcs-tag est" title="실존 인물의 능력치는 경력·성적으로 매긴 게임용 추정치예요">게임용 추정치</em>'}</div>`}
function slotCard(k,c){
 if(!c)return `<article class="hcs-card empty"><header><span class="hcs-slot">${SLOT[k]}</span></header><p>비어 있어요. ${marketOpen()?"아래 코치 시장에서 영입하세요.":"스토브리그에서 영입할 수 있어요."}</p><small>빈자리는 해당 능력치를 ${C.EMPTY}으로 계산해요.</small></article>`;
 const exp=expiring(c);
 return `<article class="hcs-card${exp?" expiring":""}"><header><span class="hcs-slot">${SLOT[k]}</span>${nameHtml(c)}</header>
  <div class="hcs-meta"><span>전문 ${LABEL[c.spec]}·${LABEL[c.spec2]}</span><span>연 ${c.salary}억</span><span>${exp?"계약 만료":`~${c.until} 시즌`}</span></div>
  ${bars(c)}${traitsHtml(c)}
  ${marketOpen()?`<div class="hcs-actions">${exp?`<button type="button" data-hcs-renew="${k}">재계약 (연봉 +10%)</button>`:""}<button type="button" class="ghost" data-hcs-fire="${k}">내보내기</button></div>`:""}</article>`;
}
function edgeLine(){
 let m=null;try{if(state.phase<4)m=makeMatch()}catch(e){}
 if(!m)return "";
 const d=breakdown(m);if(!d)return "";
 const pct=v=>{const p=Math.round(v*C.PCT_PER_POINT*10)/10;return (p>0?"+":"")+p+"%p"};
 return `<div class="hcs-next"><div><small>다음 상대 ${esc(m.opponent)} 감독</small><b>${esc(d.opp.ign)}</b>${d.opp.fictional?'<em class="hcs-tag">가상</em>':""}</div>
  <ul><li><span>밴픽</span><b>${pct(d.draft)}</b></li><li><span>전술</span><b>${pct(d.tactics)}</b></li><li><span>분석</span><b>${pct(d.analysis)}</b></li><li><span>스크림 준비</span><b>${pct(d.scrim)}</b></li></ul>
  <p>코치 보정 합계 <b>${pct(d.coach)}</b> (최대 ±3%p)</p></div>`;
}
let marketSort="rep";
function marketHtml(){
 const s=S(),list=s.pool.slice().sort((a,b)=>(firedNow(a)-firedNow(b))||((Number(b.stats[marketSort])||0)-(Number(a.stats[marketSort])||0)));
 const empty=Object.keys(SLOT).filter(k=>!s.staff[k]);
 return `<section class="hcs-market"><div class="hcs-market-head"><h3>코치 시장</h3><div class="hcs-sort" role="group" aria-label="정렬">${STATS.map(k=>`<button type="button" data-hcs-sort="${k}" aria-pressed="${marketSort===k}">${LABEL[k]}</button>`).join("")}</div></div>
  ${!marketOpen()?'<p class="hcs-locked"><b>🔒 시장은 스토브리그에 열려요</b><span>시즌 중에는 후보만 볼 수 있어요. 시즌이 끝나면 영입·해고·재계약을 할 수 있어요.</span></p>':empty.length?"":'<p class="tiny">빈자리가 없어요. 영입하려면 먼저 한 명을 내보내세요.</p>'}
  <div class="hcs-market-list">${list.map(c=>{const chk=acceptCheck(c,false),ban=firedNow(c);if(ban)return `<article class="hcs-card market fired"><header>${nameHtml(c)}<span class="hcs-origin">최근 방출</span></header>
   <div class="hcs-meta"><span>${c.role==="hc"?"감독 경력":"코치"}</span><span>전문 ${LABEL[c.spec]}·${LABEL[c.spec2]}</span><span>연 ${c.salary}억</span></div>${bars(c)}
   <p class="hcs-fired-note">이번 스토브리그에 내보낸 코치예요. 다음 스토브리그부터 다시 영입할 수 있어요.</p></article>`;return `<article class="hcs-card market"><header>${nameHtml(c)}<span class="hcs-origin">${esc(c.origin||"")}</span></header>
   <div class="hcs-meta"><span>${c.role==="hc"?"감독 경력":"코치"}</span><span>전문 ${LABEL[c.spec]}·${LABEL[c.spec2]}</span><span>연 ${c.salary}억</span></div>${c.note?`<p class="hcs-career">${esc(c.note)}</p>`:""}${bars(c)}${traitsHtml(c)}
   <div class="hcs-actions">${!marketOpen()?"":empty.map(k=>`<button type="button" data-hcs-hire="${esc(c.id)}" data-slot="${k}">${SLOT[k]}로 영입</button>`).join("")}${marketOpen()&&!chk.ok&&empty.length?`<button type="button" class="ghost" data-hcs-hire="${esc(c.id)}" data-slot="${empty[0]}" data-bonus="1">연봉 30% 더 제시</button>`:""}</div>
   ${!chk.ok?`<small class="hcs-warn">명성 ${c.stats.rep} · 감독 명성이 모자라 거절할 수 있어요</small>`:""}</article>`}).join("")}</div></section>`;
}
function render(){
 try{mountStoveCoach()}catch(e){}
 const body=$("dockBody");if(!body||!document.querySelector(".hcs-root"))return;
 renderInto(body);
}
function renderInto(body){
 const s=S();if(!s){body.innerHTML="<p>커리어를 먼저 시작하세요.</p>";return}
 const my=myValues(false);
 body.innerHTML=`<div class="hcs-root">
  <section class="hcs-top">
   <div class="hcs-mgr"><small>감독</small><b>${esc(state.managerName||"나 (플레이어)")}</b>${window.holAskManagerName?`<button type="button" class="ghost hcs-rename" data-hcs-rename>이름 변경</button>`:""}
    <div class="hcs-mgr-rep"><span>감독 명성</span><strong>${s.mgrRep}</strong>${s.lastRepDelta?`<em>${s.lastRepDelta>0?"+":""}${s.lastRepDelta} 지난 시즌</em>`:""}</div>
    <label class="hcs-style">감독 스타일<select id="hcsStyle">${Object.entries(STYLES).map(([k,v])=>`<option value="${k}"${s.style===k?" selected":""}>${v}</option>`).join("")}</select></label>
    <small class="hcs-help">스타일과 같은 분야가 전문인 코치는 그 능력치 +3. 감독 명성은 시즌 성적으로 오르내리고, 높을수록 이름난 코치가 와요.</small>
    <label class="hcs-toggle"><input type="checkbox" id="hcsDelegate"${s.delegate.scrim?" checked":""}${s.staff.head?"":" disabled"}><span>스크림을 수석코치에게 위임${s.staff.head?"":" (수석코치 필요)"}</span></label>
   </div>
   <div class="hcs-team"><small>팀 코칭 수치</small><div class="hcs-team-grid">${STATS.map(k=>`<div><span>${LABEL[k]}</span><b>${Math.round(my[k])}</b></div>`).join("")}</div>${edgeLine()}</div>
  </section>
  <section class="hcs-slots">${Object.keys(SLOT).map(k=>slotCard(k,s.staff[k])).join("")}</section>
  <p class="hcs-cost">코칭스태프 인건비 <b>${r1(ANALYST+staffPayroll())}억 / 시즌</b> (분석관 ${ANALYST}억 포함, 시즌 정산 때 지출)</p>
  ${marketHtml()}
  ${s.news.length?`<section class="hcs-news"><h3>코치 소식</h3><ul>${s.news.slice(0,8).map(n=>`<li><small>${n.season}</small>${esc(n.text)}</li>`).join("")}</ul></section>`:""}
 </div>`;
 body.querySelectorAll("[data-hcs-hire]").forEach(b=>b.onclick=()=>hire(b.dataset.hcsHire,b.dataset.slot,!!b.dataset.bonus));
 body.querySelectorAll("[data-hcs-fire]").forEach(b=>b.onclick=()=>fire(b.dataset.hcsFire));
 body.querySelectorAll("[data-hcs-renew]").forEach(b=>b.onclick=()=>renew(b.dataset.hcsRenew));
 body.querySelectorAll("[data-hcs-sort]").forEach(b=>b.onclick=()=>{marketSort=b.dataset.hcsSort;render()});
 const rn=body.querySelector("[data-hcs-rename]");if(rn)rn.onclick=()=>window.holAskManagerName(state.managerName||"",v=>{state.managerName=v;try{localStorage.setItem("hol-manager-name",v)}catch(e){}save();render();toast(`감독명을 ${v}(으)로 바꿨어요.`)},{rename:true});
 const st=body.querySelector("#hcsStyle");if(st)st.onchange=()=>{s.style=st.value;save();render()};
 const dl=body.querySelector("#hcsDelegate");if(dl)dl.onchange=()=>{s.delegate.scrim=dl.checked;save();toast(dl.checked?"스크림을 수석코치에게 맡겼어요.":"스크림을 직접 정해요.")};
}
if(typeof openDock==="function"){
 const baseDock=openDock;
 openDock=function(tab){
  if(tab!=="staff")return baseDock.apply(this,arguments);
  if(!has())return;try{applyTeamTheme()}catch(e){}
  $("dockTitle").textContent="코칭스태프";
  try{renderInto($("dockBody"))}catch(e){console.error("코칭스태프 탭 오류",e);$("dockBody").innerHTML="<p>코칭스태프를 불러오지 못했어요.</p>"}
  $("dockOverlay").classList.remove("hidden");
 };
}
// 홈: 코칭스태프가 비어 있으면 알림 한 줄
if(typeof renderDashboard==="function"){
 const baseDash=renderDashboard;
 renderDashboard=function(){
  const r=baseDash.apply(this,arguments);
  try{
   const s=S(),panel=document.querySelector(".dashboard-next-match-panel");
   let el=document.getElementById("hcsHomeNote");
   const missing=s&&marketOpen()?Object.keys(SLOT).filter(k=>!s.staff[k]).length:0;
   try{mountStoveCoach()}catch(e){}
   if(panel&&s&&missing&&!state.stoveActive){if(!el){el=document.createElement("button");el.id="hcsHomeNote";el.type="button";el.className="hcs-home-note";el.onclick=()=>document.querySelector('#dock [data-tab="staff"]')?.click();panel.insertBefore(el,panel.querySelector("#nextMatch"))}el.innerHTML=`<b>코칭스태프 ${missing}자리가 비어 있어요</b><span>영입하러 가기 →</span>`}
   else el?.remove();
  }catch(e){}
  return r;
 };
}

/* ---------- 스토브리그 화면의 코칭스태프 칸 ---------- */
// 스토브리그(홈 스토브 모드) 상단 '준비 현황' 아래에 코치 3자리를 보여 주고, 만료·빈자리를 처리하지 않고 다음 시즌으로 넘어가려 하면 한 번 묻는다.
function stovePending(){
 const s=state?.coachSys;if(!s||!marketOpen())return [];
 return Object.keys(SLOT).map(k=>({k,c:s.staff[k]})).filter(x=>!x.c||expiring(x.c));
}
function stoveCoachHtml(){
 const s=S();if(!s)return "";
 const pend=stovePending(),poolN=(s.pool||[]).length;
 const row=k=>{const c=s.staff[k];
  if(!c)return `<li class="hcs-sc-row empty"><span class="hcs-sc-slot">${SLOT[k]}</span><div class="hcs-sc-who"><b>빈자리</b><small>해당 능력치 ${C.EMPTY}으로 계산</small></div><em class="hcs-sc-state warn">영입 필요</em><div class="hcs-sc-act"><button type="button" data-hcs-sc-open="market">영입</button></div></li>`;
  const exp=expiring(c),avg=Math.round(STATS.filter(x=>x!=="rep").reduce((v,x)=>v+(Number(c.stats[x])||0),0)/Math.max(1,STATS.filter(x=>x!=="rep").length));
  return `<li class="hcs-sc-row${exp?" expiring":""}"><span class="hcs-sc-slot">${SLOT[k]}</span><div class="hcs-sc-who"><b>${esc(c.ign)}</b><small>전문 ${LABEL[c.spec]}·${LABEL[c.spec2]} · 평균 ${avg} · 연 ${c.salary}억</small></div>
   <em class="hcs-sc-state${exp?" warn":""}">${exp?"계약 만료":`~${c.until} 시즌`}</em>
   <div class="hcs-sc-act">${exp?`<button type="button" data-hcs-sc-renew="${k}">재계약 ${r1(c.salary*1.1)}억</button><button type="button" class="ghost" data-hcs-sc-open>교체</button>`:`<button type="button" class="ghost" data-hcs-sc-open>교체</button>`}</div></li>`};
 return `<div class="hcs-sc-head"><b>코칭스태프 재정비</b><span class="pill${pend.length?" hcs-sc-alert":""}">${pend.length?`처리 필요 ${pend.length}`:"정리 완료"}</span></div>
  ${pend.length?`<p class="hcs-sc-note">${pend.some(x=>x.c)?"계약이 끝난 코치는 재계약하지 않으면 다음 시즌 시작 때 팀을 떠나요. ":""}코치 영입·재계약은 스토브리그에서만 할 수 있어요.</p>`:""}
  <ul class="hcs-sc-list">${Object.keys(SLOT).map(row).join("")}</ul>
  <button type="button" class="ghost hcs-sc-market" data-hcs-sc-open="market">코치 시장 보기 <small>후보 ${poolN}명</small> →</button>`;
}
function mountStoveCoach(){
 const lineup=document.getElementById("stoveDashboardLineup");
 let el=document.getElementById("hcsStoveCoach");
 if(!lineup||!state?.stoveActive||!has()||!marketOpen()){el?.remove();return}
 if(!el){el=document.createElement("div");el.id="hcsStoveCoach";el.className="hcs-stove-coach"}
 if(el.previousElementSibling!==lineup)lineup.insertAdjacentElement("afterend",el);
 el.innerHTML=stoveCoachHtml();
 el.classList.toggle("has-pending",stovePending().length>0);
}
function openStaff(to){try{openDock("staff")}catch(e){document.querySelector('#dock [data-tab="staff"]')?.click()}
 if(to==="market")requestAnimationFrame(()=>document.querySelector("#dockBody .hcs-market")?.scrollIntoView({block:"start",behavior:"smooth"}));}
document.addEventListener("click",e=>{
 const t=e.target?.closest?.("#hcsStoveCoach [data-hcs-sc-renew],#hcsStoveCoach [data-hcs-sc-open]");if(!t)return;
 e.preventDefault();
 if(t.dataset.hcsScRenew){renew(t.dataset.hcsScRenew);mountStoveCoach()}else openStaff(t.dataset.hcsScOpen);
});
if(typeof holUpdateStoveLineup==="function"){
 const baseLineup=holUpdateStoveLineup;
 holUpdateStoveLineup=function(){const r=baseLineup.apply(this,arguments);try{mountStoveCoach()}catch(e){console.warn("스토브 코치 칸 오류",e)}return r};
}
// 다음 시즌 시작 전에 처리 안 한 코치 자리가 있으면 한 번 확인
let stoveAsking=false;
document.addEventListener("click",async e=>{
 const btn=e.target?.closest?.("#finishStove");if(!btn||stoveAsking)return;
 const s=state?.coachSys,pend=stovePending();
 if(!s||!pend.length||s.stoveAck===season())return;
 if((typeof stoveVacancyQueue!=="undefined"&&stoveVacancyQueue.length)||(state.roster||[]).length!==5)return; // 선수 빈자리 안내가 먼저
 e.preventDefault();e.stopImmediatePropagation();
 const leave=pend.filter(x=>x.c).map(x=>`${SLOT[x.k]} ${x.c.ign}`),empty=pend.filter(x=>!x.c).map(x=>SLOT[x.k]);
 const msg=[leave.length?`${leave.join(", ")} 코치의 계약이 끝나 다음 시즌 시작과 함께 팀을 떠나요.`:"",empty.length?`${empty.join(", ")} 자리가 비어 있어요.`:"","코치는 스토브리그에서만 영입·재계약할 수 있어서, 지금 넘어가면 다음 시즌 내내 빈자리로 뛰어요(빈자리 능력치 "+C.EMPTY+"). 그대로 시작할까요?"].filter(Boolean).join("\n");
 stoveAsking=true;
 const p=holConfirm(msg);
 const box=[...document.querySelectorAll(".hol-dialog")].pop();
 if(box){box.classList.add("hcs-stove-confirm");const h=box.querySelector("h2");if(h)h.textContent="코칭스태프 확인";const c=box.querySelector(".hol-dialog-cancel"),o=box.querySelector(".hol-dialog-ok");if(c)c.textContent="코치 정리하기";if(o)o.textContent="그대로 시작"}
 const ok=await p;stoveAsking=false;
 if(ok){s.stoveAck=season();save();btn.click()}else openStaff();
},true);
window.HolCoach={S,myValues,aiValues,aiStaff,breakdown,LABEL,hash,clamp,r1,season,DB,render};
})();
