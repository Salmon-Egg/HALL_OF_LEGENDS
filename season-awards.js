/* V5.60 시즌 어워드 · 역대 기록 · 명예의 전당
   기획서: 시즌 어워드·명예의 전당 기획서 (2026-12-05 승인)
   - 시즌이 끝나면(finishSeason) 리그 어워드(시즌 MVP·올-프로·파이널 MVP·신인상·감독상)와
     구단 어워드(구단 MVP·최다 POG·성장상)를 한 번 계산해 state.holRecords에 보관.
   - 선수 시즌 성적은 completeStove에서 0으로 초기화되므로 시즌 종료 시점에 통산 기록으로 옮긴다.
   - 우리 팀에서 레전드 점수 20점(우리 팀에서 은퇴하면 15점) 이상인 선수가 로스터를 떠나면 명예의 전당 헌액.
   - 커리어 요약은 별도 localStorage 키(hol-career-archive-v1)에 남아 새 커리어를 시작해도 유지.
   - 기록실: "역대 기록", "명예의 전당" 탭. */
(function(){
"use strict";
const ARCHIVE_KEY="hol-career-archive-v1";
const HOF_POINTS=20,HOF_POINTS_RETIRED=15,LEGEND_POINTS=40;
const POINTS={season:1,league:3,msi:4,worlds:6,mvp:5,finals:3,allPro:[3,2,1],rookie:2};
const LANE_KO={TOP:"탑",JUG:"정글",MID:"미드",ADC:"원딜",SUP:"서폿"};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const P=()=>(typeof POS!=="undefined"&&POS)||["TOP","JUG","MID","ADC","SUP"];
const keyOf=p=>typeof holCareerKey==="function"?holCareerKey(p):String(p?.n||"").trim().toLowerCase();
const num=v=>Number(v)||0;
const r2=v=>Math.round(v*100)/100;
function hash(text){let h=2166136261;for(const ch of String(text))h=Math.imul(h^ch.codePointAt(0),16777619);return h>>>0}

/* ---------- 저장 구조 ---------- */
function rec(){
 if(typeof state==="undefined"||!state)return null;
 const r=state.holRecords??={};
 r.id??=Date.now().toString(36)+"-"+Math.floor(Math.random()*1e6).toString(36);
 r.stats??={};r.legend??={};r.seasons??=[];r.hof??=[];r.retired??={};r.rookieWon??={};
 return r;
}

/* ---------- 시즌 결과 읽기 ---------- */
function leagueTeams(){try{return [state.club,...getOpponents()]}catch(e){return [state.club]}}
function sums(){return (state.summaries||[]).filter(Boolean)}
function regularPlace(team){
 const regs=sums().filter(s=>s.kind==="regular"&&(s.ph===0||s.ph===2)&&Array.isArray(s.order));
 const places=regs.map(s=>s.order.indexOf(team)+1).filter(x=>x>0);
 return places.length?places.reduce((a,b)=>a+b,0)/places.length:5.5;
}
function domesticFinals(){return sums().filter(s=>s.kind==="playoff"&&(s.ph===10||s.ph===12||/플레이오프/.test(s.name||""))&&s.order?.[0])}
function champions(){
 const dom=domesticFinals(),intl=ph=>sums().find(s=>s.ph===ph&&s.order?.[0]);
 return {league:dom.map(s=>({team:s.order[0],name:s.name,ph:s.ph})),msi:intl(1)?.order[0]||null,worlds:intl(3)?.order[0]||null};
}
function teamAdj(team,ch){
 const place=regularPlace(team);
 // 순위·우승 보정은 작게: 우승팀 선수가 자동으로 MVP를 가져가지 않게 한다.
 let v=.3*(1-(place-1)/9)-.15;
 v+=ch.league.filter(x=>x.team===team).length*.04;
 if(ch.msi===team)v+=.04;
 if(ch.worlds===team)v+=.06;
 return v;
}
// 우리와 붙은 경기에서 기록된 상대 선수 평점(세트 단위)
function oppRowsFor(team){
 const out={};
 for(const r of state.results||[]){
  if(!r||r.opponent!==team)continue;
  const sets=Array.isArray(r.sets)&&r.sets.length?r.sets:[r];
  for(const s of sets)for(const row of s.opponentRows||[]){
   const n=row?.p?.n;if(!n||!Number.isFinite(Number(row.rating)))continue;
   (out[n]??=[]).push(Number(row.rating));
  }
 }
 return out;
}
function aiAge(card,season){
 const key=keyOf(card),born=num(card.birthYear)||(typeof HOL_BIRTH_YEARS!=="undefined"?num(HOL_BIRTH_YEARS[key]):0);
 if(born)return season-born;
 try{return holCardAge(card).age+(season-holCardYear(card))}catch(e){return 24}
}
function ourAge(p){
 const age=num(p.career?.age)||24;
 return state.careerSystems?.settledYear===state.season?age-1:age;
}

/* ---------- 선수 시즌 점수 ---------- */
function candidates(){
 const season=num(state.season)||2027,ch=champions(),seed=state.careerSystems?.seed||0;
 const roster=state.roster||[],ourKeys=new Set(roster.map(keyOf));
 const maxGames=Math.max(1,...roster.map(p=>num(p.stats?.games)));
 const list=[];
 for(const p of roster){
  const g=num(p.stats?.games);if(!g)continue;
  const avg=num(p.stats.rating)/g,mvpRate=num(p.stats.mvp)/g;
  // 실제 평점과 카드 기준 추정치를 반씩: 우리 팀이 압도적일 때 평점이 부풀어 MVP를 독식하지 않게.
  const est=6.9+(num(p.r)-88)*.11,blend=avg*.5+est*.5;
  list.push({key:keyOf(p),n:p.n,pos:p.pos,team:state.club,ours:true,r:num(p.r),age:ourAge(p),rating:avg,mvp:num(p.stats.mvp),games:g,
   eligible:g>=maxGames*.6,score:blend+.6*mvpRate+teamAdj(state.club,ch)});
 }
 for(const team of leagueTeams()){
  if(team===state.club)continue;
  let found=null;try{found=holAiTeamRoster(team,season)}catch(e){}
  if(!found)continue;
  const rows=oppRowsFor(team),adj=teamAdj(team,ch);
  P().forEach((pos,i)=>{
   const name=found.names?.[i];if(!name||/미정|공석/.test(name))return;
   let card=null;try{card=holAiCard(pos,name,season)}catch(e){}
   const ovr=num(card?.r)||(typeof HOL_UNKNOWN_CARD_OVR!=="undefined"?num(HOL_UNKNOWN_CARD_OVR[found.league]):0)||80;
   const key=keyOf({n:name});if(ourKeys.has(key))return;
   const noise=((hash(seed+"|"+season+"|"+key)%1000)/1000-.5)*.9;
   let est=6.9+(ovr-88)*.11+noise;
   const seen=rows[name]||[];
   if(seen.length){const w=Math.min(.5,seen.length*.1);est=est*(1-w)+seen.reduce((a,b)=>a+b,0)/seen.length*w}
   const mvpRate=Math.max(0,ovr-90)*.04;
   list.push({key,n:name,pos,team,ours:false,r:ovr,age:card?aiAge(card,season):24,rating:est,mvp:null,games:null,eligible:true,score:est+.6*mvpRate+adj});
  });
 }
 return list;
}

/* ---------- 어워드 계산 ---------- */
function computeAwards(){
 const R=rec(),season=num(state.season),ch=champions(),list=candidates();
 const pool=list.filter(x=>x.eligible).sort((a,b)=>b.score-a.score||regularPlace(a.team)-regularPlace(b.team));
 const pick=x=>x?{key:x.key,n:x.n,pos:x.pos,team:x.team,ours:x.ours,rating:r2(x.rating),mvp:x.mvp,score:r2(x.score)}:null;
 const mvp=pick(pool[0]);
 const allPro=[[],[],[]];
 for(const pos of P()){const byPos=pool.filter(x=>x.pos===pos);for(let t=0;t<3;t++)allPro[t].push(pick(byPos[t]))}
 // 파이널 MVP: 마지막 국내 플레이오프 우승팀
 let finals=null;const lastFinal=domesticFinals().slice(-1)[0];
 if(lastFinal){
  const champ=lastFinal.order[0];
  if(champ===state.club){
   const phase=lastFinal.ph===10||/스프링/.test(lastFinal.name||"")?0:2;
   const match=[...(state.results||[])].reverse().find(r=>r&&r.win&&num(r.phase)===phase);
   const row=(match?.playerRows||[]).slice().sort((a,b)=>num(b.rating)-num(a.rating))[0];
   const p=row&&(state.roster||[]).find(x=>x.n===row.p?.n);
   const fallback=pool.filter(x=>x.ours)[0];
   finals=p?{key:keyOf(p),n:p.n,pos:p.pos,team:state.club,ours:true,rating:r2(num(row.rating))}:pick(fallback);
  }else finals=pick(pool.filter(x=>x.team===champ)[0]);
  if(finals)finals.event=lastFinal.name;
 }
 const rookie=pick(pool.filter(x=>x.age<=21&&!R.rookieWon[x.key])[0]);
 // 감독상: 전력 순위보다 정규시즌 순위가 가장 많이 오른 팀
 let coach=null;
 try{
  const teams=leagueTeams(),power=teams.map(t=>({t,v:num(teamRating(t))})).sort((a,b)=>b.v-a.v).map(x=>x.t);
  const best=teams.map(t=>({team:t,from:power.indexOf(t)+1,to:regularPlace(t)})).map(x=>({...x,gain:x.from-x.to})).sort((a,b)=>b.gain-a.gain||a.to-b.to)[0];
  if(best&&best.gain>=1)coach={team:best.team,from:best.from,to:r2(best.to),ours:best.team===state.club};
 }catch(e){}
 const ours=list.filter(x=>x.ours).sort((a,b)=>b.score-a.score);
 const pog=(state.roster||[]).slice().sort((a,b)=>num(b.stats?.mvp)-num(a.stats?.mvp))[0];
 return {season,league:state.league,mvp,allPro,finals,rookie,coach,
  club:{mvp:pick(ours[0]),pog:pog&&num(pog.stats?.mvp)>0?{key:keyOf(pog),n:pog.n,pos:pog.pos,mvp:num(pog.stats.mvp)}:null},
  champions:ch,revealed:false};
}
function growthAward(){
 const changes=state.careerSystems?.settledYear===state.season?state.careerSystems.changes||[]:[];
 const best=changes.map(c=>({...c,delta:num(c.current)-num(c.previous)})).sort((a,b)=>b.delta-a.delta)[0];
 return best&&best.delta>=1?{n:best.name,pos:best.pos,from:best.previous,to:best.current,delta:r2(best.delta)}:null;
}

/* ---------- 레전드 점수 · 통산 기록 ---------- */
function addPoints(key,season,label,pts){
 const L=rec().legend,e=L[key]??={pts:0,items:[]};
 e.pts+=pts;e.items.push({s:season,label,pts});
}
function bankSeason(aw){
 const R=rec(),season=aw.season,ch=aw.champions,roster=state.roster||[];
 const maxGames=Math.max(1,...roster.map(p=>num(p.stats?.games)));
 const titles=[...ch.league.filter(x=>x.team===state.club).map(x=>x.name),...(ch.msi===state.club?["MSI"]:[]),...(ch.worlds===state.club?["월즈"]:[])];
 const lines=[];
 for(const p of roster){
  const key=keyOf(p),s=p.stats||{},g=num(s.games);
  const t=R.stats[key]??={n:p.n,pos:p.pos,games:0,w:0,l:0,k:0,d:0,a:0,rating:0,mvp:0,titles:0,peak:0,seasons:0,first:season,last:season};
  t.n=p.n;t.pos=p.pos;t.last=season;t.peak=Math.max(num(t.peak),num(p.r));
  if(g){for(const f of ["games","w","l","k","d","a","rating","mvp"])t[f]=r2(num(t[f])+num(s[f]));t.seasons++;t.titles+=titles.length}
  lines.push({key,n:p.n,pos:p.pos,r:num(p.r),games:g,w:num(s.w),l:num(s.l),k:num(s.k),d:num(s.d),a:num(s.a),rating:r2(num(s.rating)),mvp:num(s.mvp)});
  if(!g)continue;
  if(g>=maxGames*.6)addPoints(key,season,"시즌 주전",POINTS.season);
  for(const x of ch.league)if(x.team===state.club)addPoints(key,season,x.name+" 우승",POINTS.league);
  if(ch.msi===state.club)addPoints(key,season,"MSI 우승",POINTS.msi);
  if(ch.worlds===state.club)addPoints(key,season,"월즈 우승",POINTS.worlds);
  if(aw.mvp?.key===key)addPoints(key,season,"시즌 MVP",POINTS.mvp);
  if(aw.finals?.key===key&&aw.finals.ours)addPoints(key,season,"파이널 MVP",POINTS.finals);
  aw.allPro.forEach((team,i)=>{if(team.some(x=>x?.key===key))addPoints(key,season,`올-프로 ${i+1}st`.replace("2st","2nd").replace("3st","3rd"),POINTS.allPro[i])});
  if(aw.rookie?.key===key)addPoints(key,season,"신인상",POINTS.rookie);
 }
 if(aw.rookie)R.rookieWon[aw.rookie.key]=season;
 R.seasons=R.seasons.filter(x=>x.season!==season);
 R.seasons.push({season,league:state.league,club:state.club,w:num(state.record?.w),l:num(state.record?.l),
  spring:sums().find(s=>s.kind==="regular"&&s.ph===0)?.place||null,summer:sums().find(s=>s.kind==="regular"&&s.ph===2)?.place||null,
  titles,places:sums().filter(s=>s.kind!=="regular").map(s=>({name:s.name,place:s.place})),awards:aw,roster:lines});
 // 오래된 시즌은 올-프로 2·3팀만 지워 용량을 줄인다.
 if(R.seasons.length>20)R.seasons.slice(0,-20).forEach(x=>{if(x.awards?.allPro)x.awards.allPro=x.awards.allPro.slice(0,1)});
 R.banked=season;
}
function finalizeSeason(){
 const R=rec();if(!R||!state.finished&&num(state.phase)<4)return;
 const season=num(state.season);
 if(R.banked===season&&R.current?.season===season){if(!R.current.growth)R.current.growth=growthAward();return}
 const aw=computeAwards();aw.growth=growthAward();
 R.current=aw;
 bankSeason(aw);
 writeArchive();
 try{save()}catch(e){}
}

/* ---------- 커리어 보관소 (새 커리어에도 남음) ---------- */
function readArchive(){try{const v=JSON.parse(localStorage.getItem(ARCHIVE_KEY)||"[]");return Array.isArray(v)?v:[]}catch(e){return []}}
function writeArchive(){
 const R=rec();if(!R)return;
 const seasons=R.seasons,list=readArchive().filter(x=>x.id!==R.id);
 const titles=seasons.flatMap(s=>s.titles.map(t=>`${s.season} ${t}`));
 list.unshift({id:R.id,club:state.club,mgr:state.managerName||"",league:state.league,start:seasons[0]?.season||state.season,last:state.season,
  seasons:seasons.length,w:seasons.reduce((a,s)=>a+s.w,0),l:seasons.reduce((a,s)=>a+s.l,0),titles,hof:R.hof.map(h=>h.n),updated:Date.now()});
 try{localStorage.setItem(ARCHIVE_KEY,JSON.stringify(list.slice(0,20)))}catch(e){}
}

/* ---------- 은퇴 · 명예의 전당 ---------- */
function retireCheck(){
 const R=rec();if(!R||!Array.isArray(state.roster))return [];
 const out=[];
 state.roster=state.roster.filter(p=>{
  const age=num(p.career?.age),key=keyOf(p);
  if(!age||R.retired[key])return true;
  if(age>=35||(age>=33&&num(p.r)<80)){R.retired[key]=state.season;out.push(p);return false}
  return true;
 });
 for(const p of out)induct(p,"은퇴");
 return out;
}
function induct(p,reason){
 const R=rec(),key=keyOf(p);if(!R||R.hof.some(h=>h.key===key))return null;
 const pts=num(R.legend[key]?.pts),need=reason==="은퇴"?HOF_POINTS_RETIRED:HOF_POINTS;
 if(pts<need)return null;
 const t=R.stats[key]||{};
 const champs={};
 for(const g of state.champLog||[])for(const u of g.u||[])if(u&&u[2]===p.n)champs[u[1]]=(champs[u[1]]||0)+1;
 let partner=null;
 for(const [pair,n] of Object.entries(state.careerSystems?.pairs||{})){const [a,b]=pair.split("|");if(a===key||b===key){const other=a===key?b:a;if(!partner||n>partner.n)partner={name:other,n}}}
 const partnerName=partner&&(R.stats[partner.name]?.n||partner.name);
 const entry={key,n:p.n,pos:p.pos,card:num(p.season)||null,first:t.first||state.season,last:t.last||state.season,
  games:num(t.games),w:num(t.w),l:num(t.l),k:num(t.k),d:num(t.d),a:num(t.a),rating:num(t.rating),mvp:num(t.mvp),peak:num(t.peak)||num(p.r),
  points:pts,legend:pts>=LEGEND_POINTS,honors:honorSummary(R.legend[key]?.items||[]),
  champs:Object.entries(champs).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([n,c])=>`${n} ${c}`),
  partner:partner?`${partnerName} (${partner.n}시즌)`:null,reason,inducted:state.season};
 R.hof.push(entry);
 return entry;
}
// "2028 서머 플레이오프 우승"처럼 길게 나열하지 않고 종류별 횟수로 묶는다.
function honorSummary(items){
 const kinds=[["리그 우승",/플레이오프 우승/],["MSI 우승",/^MSI/],["월즈 우승",/^월즈/],["시즌 MVP",/시즌 MVP/],["파이널 MVP",/파이널 MVP/],["올-프로",/올-프로/],["신인상",/신인상/]];
 return kinds.map(([label,re])=>{const hit=items.filter(i=>re.test(i.label));if(!hit.length)return null;const years=[...new Set(hit.map(i=>i.s))];return `${label} ${hit.length}회`+(hit.length<=2?` (${years.join(", ")})`:"")}).filter(Boolean);
}
function inductLeavers(prevKeys){
 const R=rec();if(!R)return [];
 const now=new Set((state.roster||[]).map(keyOf)),out=[];
 for(const line of R.seasons.slice(-1)[0]?.roster||[]){
  if(!prevKeys.has(line.key)||now.has(line.key))continue;
  const e=induct({n:line.n,pos:line.pos,season:null},R.retired[line.key]?"은퇴":"이적");
  if(e)out.push(e);
 }
 return out;
}

/* ---------- 시즌 보고서: 시상식 ---------- */
function personCard(label,x,extra,cls=""){
 if(!x)return `<article class="hol-aw-card ${cls} is-empty"><small>${label}</small><b>수상자 없음</b></article>`;
 return `<article class="hol-aw-card ${cls} ${x.ours?"is-ours":""}"><small>${label}</small><b>${esc(x.n)}</b><span>${esc(LANE_KO[x.pos]||x.pos||"")} · ${esc(x.team||state.club)}</span>${extra?`<em>${extra}</em>`:""}</article>`;
}
function awardsMarkup(aw){
 if(!aw)return "";
 const main=[
  personCard("시즌 MVP",aw.mvp,aw.mvp?`평점 ${aw.mvp.rating.toFixed(2)}${aw.mvp.ours?` · POG ${aw.mvp.mvp}회`:""}`:"","is-mvp"),
  personCard("파이널 MVP",aw.finals,aw.finals?esc(aw.finals.event||""):""),
  personCard("신인상",aw.rookie,aw.rookie?`평점 ${aw.rookie.rating.toFixed(2)}`:""),
  aw.coach?`<article class="hol-aw-card ${aw.coach.ours?"is-ours":""}"><small>감독상</small><b>${esc(aw.coach.team)}</b><span>${aw.coach.ours?(state.managerName?`우리 구단 · ${esc(state.managerName)} 감독`:"우리 구단 감독"):"구단"}</span><em>전력 ${aw.coach.from}위 → 정규 ${Math.round(aw.coach.to*10)/10}위</em></article>`:`<article class="hol-aw-card is-empty"><small>감독상</small><b>수상자 없음</b></article>`
 ];
 const allPro=aw.allPro.map((team,i)=>`<div class="hol-aw-team"><b>올-프로 ${["1st","2nd","3rd"][i]}</b><ol>${team.map((x,j)=>`<li class="${x?.ours?"is-ours":""}"><small>${LANE_KO[P()[j]]}</small><span>${x?esc(x.n):"—"}</span><em>${x?esc(x.team):""}</em></li>`).join("")}</ol></div>`).join("");
 const c=aw.club||{},g=aw.growth;
 const club=[
  c.mvp?`<li><small>구단 MVP</small><b>${esc(c.mvp.n)}</b><em>평점 ${c.mvp.rating.toFixed(2)}</em></li>`:"",
  c.pog?`<li><small>최다 POG</small><b>${esc(c.pog.n)}</b><em>${c.pog.mvp}회</em></li>`:"",
  g?`<li><small>성장상</small><b>${esc(g.n)}</b><em>OVR ${g.from} → ${g.to} (+${g.delta})</em></li>`:""
 ].join("");
 return `<section class="hol-aw ${aw.revealed?"":"is-reveal"}" id="holSeasonAwards">
  <header><h3>${aw.season} 시즌 어워드 <small>${esc(aw.league||"")}</small></h3>${aw.revealed?"":`<button type="button" class="hol-aw-skip">모두 보기</button>`}</header>
  <div class="hol-aw-main">${main.join("")}</div>
  <div class="hol-aw-allpro">${allPro}</div>
  ${club?`<ul class="hol-aw-club">${club}</ul>`:""}
  <p class="tiny hol-aw-note">우리 팀은 실제 경기 기록, 다른 팀 선수는 카드 OVR·팀 성적·우리와 맞붙은 경기 기록으로 시즌 점수를 매깁니다. 기록실 "역대 기록"에 남습니다.</p>
 </section>`;
}
function renderReportAwards(){
 const R=rec(),aw=R?.current,report=document.querySelector("#reportContent .season-report");
 if(!report||!aw||aw.season!==num(state.season))return;
 report.querySelector("#holSeasonAwards")?.remove();
 const anchor=[...report.querySelectorAll(".subhead")].find(el=>/베스트 플레이어/.test(el.textContent));
 const html=awardsMarkup(aw);
 if(anchor){anchor.insertAdjacentHTML("beforebegin",html);anchor.textContent="우리 팀 선수 평점"}
 else (report.querySelector(".report-season-stats")||report.querySelector(".result-score"))?.insertAdjacentHTML("afterend",html);
 const sec=report.querySelector("#holSeasonAwards");
 sec?.querySelector(".hol-aw-skip")?.addEventListener("click",()=>{sec.classList.remove("is-reveal");sec.querySelector(".hol-aw-skip")?.remove()});
 if(!aw.revealed){
  aw.revealed=true;try{save()}catch(e){}
  if(aw.mvp?.ours)setTimeout(()=>{try{toast(`🏆 ${aw.mvp.n} 선수가 ${aw.season} 시즌 MVP를 수상했습니다!`)}catch(e){}},1600);
 }
}
function renderGrowthLine(){
 const g=rec()?.current?.growth,sec=document.getElementById("careerDevelopment");
 if(!g||!sec||sec.querySelector(".hol-aw-growth"))return;
 sec.querySelector("h3")?.insertAdjacentHTML("afterend",`<div class="record-row hol-aw-growth"><span>🌱 성장상 · <strong>${esc(g.n)}</strong></span><span>OVR ${g.from} → ${g.to} (+${g.delta})</span></div>`);
}

/* ---------- 기록실 탭 ---------- */
function kda(t){return ((num(t.k)+num(t.a))/Math.max(1,num(t.d))).toFixed(2)}
function avg(t){return num(t.games)?(num(t.rating)/num(t.games)).toFixed(2):"—"}
function wr(t){const n=num(t.w)+num(t.l);return n?Math.round(num(t.w)/n*100)+"%":"—"}
const view={sort:"games",tab:null};
function careerRows(){
 const R=rec(),map={};
 for(const [k,t] of Object.entries(R.stats))map[k]={...t,key:k};
 // 진행 중인 시즌 기록도 합쳐서 보여준다(시즌 종료 시 통산에 저장).
 if(R.banked!==num(state.season))for(const p of state.roster||[]){
  const k=keyOf(p),s=p.stats||{};if(!num(s.games))continue;
  const t=map[k]??={n:p.n,pos:p.pos,key:k,games:0,w:0,l:0,k:0,d:0,a:0,rating:0,mvp:0,titles:0,peak:num(p.r),seasons:0};
  for(const f of ["games","w","l","k","d","a","rating","mvp"])t[f]=num(t[f])+num(s[f]);
  t.live=true;
 }
 return Object.values(map);
}
function bests(){
 const R=rec(),lines=R.seasons.flatMap(s=>s.roster.map(x=>({...x,season:s.season})));
 const ok=lines.filter(x=>x.games>=10);
 const top=(arr,f)=>arr.slice().sort((a,b)=>f(b)-f(a))[0];
 const pog=top(ok,x=>x.mvp),rate=top(ok,x=>x.rating/x.games),k=top(ok,x=>(x.k+x.a)/Math.max(1,x.d));
 const team=top(R.seasons.filter(s=>s.w+s.l),s=>s.w/(s.w+s.l));
 const row=(label,v,sub)=>`<li><small>${label}</small><b>${v}</b><em>${sub}</em></li>`;
 return [pog&&pog.mvp?row("한 시즌 최다 POG",`${esc(pog.n)} ${pog.mvp}회`,`${pog.season} 시즌`):"",
  rate?row("한 시즌 최고 평점",`${esc(rate.n)} ${(rate.rating/rate.games).toFixed(2)}`,`${rate.season} 시즌`):"",
  k?row("한 시즌 최고 KDA",`${esc(k.n)} ${((k.k+k.a)/Math.max(1,k.d)).toFixed(2)}`,`${k.season} 시즌`):"",
  team?row("최고 승률 시즌",`${Math.round(team.w/(team.w+team.l)*100)}%`,`${team.season} 시즌 · ${team.w}승 ${team.l}패`):""].join("");
}
function historyMarkup(){
 const R=rec(),seasons=R.seasons.slice().reverse();
 const sorters={games:t=>num(t.games),rating:t=>num(t.games)?num(t.rating)/num(t.games):0,mvp:t=>num(t.mvp),titles:t=>num(t.titles),kda:t=>(num(t.k)+num(t.a))/Math.max(1,num(t.d))};
 const rows=careerRows().sort((a,b)=>sorters[view.sort](b)-sorters[view.sort](a)||num(b.games)-num(a.games));
 const th=(k,label,cls="")=>`<th scope="col" class="${cls}"><button type="button" data-hr-sort="${k}" aria-pressed="${view.sort===k}">${label}</button></th>`;
 const best=bests();
 return `<div class="hol-hr">
  <section class="hol-hr-box"><header><b>시즌 연대기</b><small>최신순</small></header>${seasons.length?`<div class="hol-hr-scroll"><table class="hol-hr-table"><thead><tr><th>시즌</th><th>성적</th><th>정규 순위<small>스프링 · 서머</small></th><th>우승</th><th>시즌 MVP</th></tr></thead><tbody>${seasons.map(s=>`<tr><td><b>${s.season}</b><small>${esc(s.league||"")}</small></td><td class="hol-nw">${s.w}승 ${s.l}패</td><td class="hol-nw">${s.spring?s.spring+"위":"—"} · ${s.summer?s.summer+"위":"—"}</td><td>${s.titles.length?s.titles.map(t=>esc(String(t).replace(" 플레이오프",""))).join(" · "):"—"}</td><td class="${s.awards?.mvp?.ours?"is-ours":""}">${s.awards?.mvp?`${esc(s.awards.mvp.n)}<small>${esc(s.awards.mvp.team)}</small>`:"—"}</td></tr>`).join("")}</tbody></table></div>`:`<p class="hol-hr-empty">첫 시즌을 마치면 시즌별 성적과 어워드가 여기에 쌓입니다.</p>`}</section>
  ${best?`<section class="hol-hr-box"><header><b>한 시즌 최고 기록</b><small>10경기 이상</small></header><ul class="hol-hr-bests">${best}</ul></section>`:""}
  <section class="hol-hr-box"><header><b>선수 통산 기록</b><small>우리 팀에서 뛴 기록만</small></header>${rows.length?`<div class="hol-hr-scroll"><table class="hol-hr-table hol-hr-players"><thead><tr><th>선수</th>${th("games","경기")}<th class="hol-hide-m">승률</th>${th("kda","KDA","hol-hide-m")}${th("rating","평점")}${th("mvp","POG")}${th("titles","우승","hol-hide-m")}</tr></thead><tbody>${rows.map(t=>`<tr><td><b>${esc(t.n)}</b><small>${esc(LANE_KO[t.pos]||t.pos)} · ${num(t.seasons)+(t.live?1:0)}시즌${t.live?" (진행 중 포함)":""}</small></td><td>${num(t.games)}</td><td class="hol-hide-m">${wr(t)}</td><td class="hol-hide-m">${kda(t)}</td><td>${avg(t)}</td><td>${num(t.mvp)}</td><td class="hol-hide-m">${num(t.titles)}</td></tr>`).join("")}</tbody></table></div>`:`<p class="hol-hr-empty">경기를 치르면 선수 기록이 쌓입니다.</p>`}</section>
 </div>`;
}
function hofMarkup(){
 const R=rec(),hof=R.hof.slice().sort((a,b)=>b.points-a.points);
 const live=(state.roster||[]).map(p=>({p,pts:num(R.legend[keyOf(p)]?.pts)})).sort((a,b)=>b.pts-a.pts);
 const archive=readArchive();
 const card=h=>`<article class="hol-hof-card ${h.legend?"is-legend":""}"><header><span>${esc(LANE_KO[h.pos]||h.pos)}</span>${h.legend?`<em>영구결번</em>`:""}</header><b>${esc(h.n)}</b><small>${h.first===h.last?h.first:`${h.first}~${h.last}`} · ${esc(h.reason)} 후 ${h.inducted} 헌액</small>
  <dl><div><dt>경기</dt><dd>${h.games}</dd></div><div><dt>평점</dt><dd>${h.games?(h.rating/h.games).toFixed(2):"—"}</dd></div><div><dt>POG</dt><dd>${h.mvp}</dd></div><div><dt>최고 OVR</dt><dd>${Math.round(h.peak*10)/10}</dd></div><div><dt>레전드 점수</dt><dd>${h.points}</dd></div></dl>
  ${h.honors.length?`<p class="hol-hof-honors">${h.honors.map(esc).join(" · ")}</p>`:""}
  ${h.champs.length?`<p class="hol-hof-sub">대표 챔피언 · ${h.champs.map(esc).join(", ")}</p>`:""}
  ${h.partner?`<p class="hol-hof-sub">가장 오래 함께한 동료 · ${esc(h.partner)}</p>`:""}</article>`;
 return `<div class="hol-hof">
  <section class="hol-hr-box"><header><b>명예의 전당</b><small>${hof.length}명 헌액</small></header>${hof.length?`<div class="hol-hof-grid">${hof.map(card).join("")}</div>`:`<p class="hol-hr-empty">아직 헌액된 선수가 없습니다. 레전드 점수 ${HOF_POINTS}점 이상인 선수가 팀을 떠나면(우리 팀에서 은퇴하면 ${HOF_POINTS_RETIRED}점) 헌액됩니다. ${LEGEND_POINTS}점 이상은 영구결번.</p>`}</section>
  <section class="hol-hr-box"><header><b>헌액 후보</b><small>현재 로스터 · 레전드 점수</small></header><ul class="hol-hof-cands">${live.map(({p,pts})=>`<li><span><b>${esc(p.n)}</b><small>${esc(LANE_KO[p.pos]||p.pos)} · ${num(p.career?.age)||"—"}세</small></span><span class="hol-hof-bar"><i style="width:${Math.min(100,pts/LEGEND_POINTS*100)}%"></i><s style="left:${HOF_POINTS/LEGEND_POINTS*100}%"></s></span><em>${pts}점${pts>=HOF_POINTS?" · 헌액 기준 달성":` · ${HOF_POINTS-pts}점 남음`}</em></li>`).join("")}</ul>
   <p class="tiny hol-hr-note">시즌 주전 1 · 리그 우승 3 · MSI 4 · 월즈 6 · 시즌 MVP 5 · 파이널 MVP 3 · 올-프로 3/2/1 · 신인상 2. 우리 팀에서 뛴 기간만 쌓입니다.</p></section>
  <section class="hol-hr-box"><header><b>감독 커리어 보관소</b><small>새 커리어를 시작해도 남음 · 최근 20개</small></header>${archive.length?`<ul class="hol-hof-archive">${archive.map(a=>`<li class="${a.id===R.id?"is-current":""}"><b>${esc(a.club)}${a.mgr?` <small>· ${esc(a.mgr)} 감독</small>`:""}${a.id===R.id?" <small>(현재)</small>":""}</b><span>${a.start}~${a.last} · ${a.seasons}시즌 · ${a.w}승 ${a.l}패</span><em>${a.titles.length?`우승 ${a.titles.length}회`:"우승 없음"}${a.hof.length?` · 전당 ${a.hof.length}명`:""}</em></li>`).join("")}</ul>`:`<p class="hol-hr-empty">시즌을 마치면 커리어 요약이 저장됩니다.</p>`}</section>
 </div>`;
}
function setupTabs(){
 const body=document.getElementById("dockBody"),tabs=body?.querySelector(".hol-tcs-tabs");
 if(!body||!tabs||!rec()||tabs.querySelector("[data-hr-tab]"))return;
 const panel=document.createElement("div");panel.className="hol-hr-panel";panel.hidden=true;body.append(panel);
 tabs.insertAdjacentHTML("beforeend",`<button type="button" role="tab" data-hr-tab="history" aria-selected="false">역대 기록</button><button type="button" role="tab" data-hr-tab="hof" aria-selected="false">명예의 전당</button>`);
 const others=()=>[...body.children].filter(el=>el!==tabs&&el!==panel);
 const render=()=>{panel.innerHTML=view.tab==="hof"?hofMarkup():historyMarkup();panel.querySelectorAll("[data-hr-sort]").forEach(b=>b.onclick=()=>{view.sort=b.dataset.hrSort;render()})};
 const open=tab=>{
  view.tab=tab;
  tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.hrTab===tab)));
  others().forEach(el=>{if(el.dataset.hrHidden==null){el.dataset.hrHidden=el.hidden?"1":"0"}el.hidden=true});
  panel.hidden=false;render();body.scrollTop=0;
 };
 tabs.querySelectorAll("[data-hr-tab]").forEach(b=>b.addEventListener("click",()=>open(b.dataset.hrTab)));
 // 다른 탭을 누르면 이 패널을 닫고 그 탭이 원래 하던 대로 보이게 둔다.
 tabs.querySelectorAll("button:not([data-hr-tab])").forEach(b=>b.addEventListener("click",()=>{view.tab=null;panel.hidden=true;others().forEach(el=>delete el.dataset.hrHidden);tabs.querySelectorAll("[data-hr-tab]").forEach(x=>x.setAttribute("aria-selected","false"))},true));
 if(view.tab)open(view.tab);
}

/* ---------- 연결 ---------- */
// 업적 "명예의 전당"(월즈 6회)은 새 기능과 이름이 겹쳐 "왕중왕"으로 바꾼다(id는 그대로).
try{const a=ACHIEVEMENTS.find(x=>x.id==="hall_of_fame");if(a)a.name="왕중왕"}catch(e){}

if(typeof finishSeason==="function"){
 const base=finishSeason;
 finishSeason=function(...args){
  const ret=base.apply(this,args);
  try{if(state&&(state.finished||num(state.phase)>=4)){finalizeSeason();renderReportAwards();renderGrowthLine()}}catch(e){console.warn("시즌 어워드 오류",e)}
  return ret;
 };
}
if(typeof renderStove==="function"){
 const base=renderStove;
 renderStove=function(...args){
  // 지난 시즌 기록이 은퇴 처리 전에 저장돼 있어야 헌액 점수가 맞는다.
  try{if(state&&rec()&&rec().banked!==num(state.season)&&(state.finished||num(state.phase)>=4))finalizeSeason()}catch(e){console.warn(e)}
  const ret=base.apply(this,args);
  document.getElementById("holRetireNotice")?.remove();
  try{
   const gone=retireCheck();
   if(gone.length){
    if(typeof holPersistVacancies==="function")holPersistVacancies();
    try{save()}catch(e){}
    try{renderContractChoices();renderStoveRosterAfterChange();updateVacancyUI();if(typeof holRenderMarket==="function")holRenderMarket()}catch(e){}
    const inducted=gone.filter(p=>rec().hof.some(h=>h.key===keyOf(p)));
    const host=document.getElementById("stoveVacancies");
    host?.insertAdjacentHTML("beforebegin",`<div class="hol-aw-retire" id="holRetireNotice"><b>은퇴 발표</b><p>${gone.map(p=>`${esc(p.n)}(${num(p.career?.age)}세)`).join(" · ")} 선수가 은퇴합니다.${inducted.length?` ${inducted.map(p=>esc(p.n)).join(" · ")} 선수는 명예의 전당에 헌액됩니다.`:""}</p></div>`);
    toast(`${gone.map(p=>p.n).join(", ")} 선수 은퇴${inducted.length?" · 명예의 전당 헌액":""}`);
   }
  }catch(e){console.warn("은퇴 처리 오류",e)}
  return ret;
 };
}
if(typeof completeStove==="function"){
 const base=completeStove;
 completeStove=function(...args){
  const before=num(state?.season),prev=new Set((rec()?.seasons.slice(-1)[0]?.roster||[]).map(x=>x.key));
  const ret=base.apply(this,args);
  try{
   if(state&&num(state.season)!==before){
    const gone=inductLeavers(prev);
    if(gone.length){writeArchive();save();setTimeout(()=>toast(`🏛 ${gone.map(h=>h.n).join(", ")} 선수가 명예의 전당에 헌액됐습니다.`),400)}
   }
  }catch(e){console.warn("명예의 전당 처리 오류",e)}
  return ret;
 };
}
// 은퇴한 선수는 영입 시장에 나오지 않는다.
if(typeof holMarketCandidates==="function"){
 const base=holMarketCandidates;
 holMarketCandidates=function(...args){const R=rec(),list=base.apply(this,args);return R?list.filter(p=>!R.retired[keyOf(p)]):list};
}
if(typeof holShowCareerChanges==="function"){
 const base=holShowCareerChanges;
 holShowCareerChanges=function(...args){const ret=base.apply(this,args);try{renderGrowthLine()}catch(e){}return ret};
}
if(typeof openDock==="function"){
 const base=openDock;
 openDock=function(tab){
  const ret=base.apply(this,arguments);
  try{if(tab==="records")setupTabs()}catch(e){console.warn("역대 기록 표시 오류",e)}
  return ret;
 };
}
// 이미 열려 있는 시즌 보고서(새로고침 직후)에도 표시
try{if(state&&document.querySelector("#reportContent .season-report"))renderReportAwards()}catch(e){}
window.holSeasonAwards={computeAwards,candidates,finalizeSeason,rec,readArchive};
})();
