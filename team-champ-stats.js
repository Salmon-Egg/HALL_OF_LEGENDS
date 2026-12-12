/* V5.52 팀 챔피언 통계
   - 경기(세트)마다 우리 팀·상대 팀 챔피언과 승패를 state.champLog에 쌓는다. 시즌이 바뀌어도 유지.
   - 기록실: "팀 챔피언 통계" 탭 (많이 한 챔·승률 높은 챔·승률 낮은 챔, N승 N패, 시즌·라인 필터)
   - 경기 준비: 우리 팀 TOP3 + 다음 상대가 자주 쓰는 챔
   - 밴픽: 챔피언에 마우스 올리기/길게 누르기·선택 시 "우리 팀 7전 5승" */
(function(){
"use strict";
const LOG_MAX=1500;
const LANE_KO={TOP:"탑",JUG:"정글",MID:"미드",ADC:"원딜",SUP:"서폿"};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const POSL=()=>(typeof POS!=="undefined"&&POS)||["TOP","JUG","MID","ADC","SUP"];
const champList=()=>(typeof DRAFT_CHAMPIONS!=="undefined"&&Array.isArray(DRAFT_CHAMPIONS))?DRAFT_CHAMPIONS:[];
function champById(id){return champList().find(c=>c.id===id)||null}
function champByName(n){if(!n||n==="—")return null;return champList().find(c=>c.name===n||c.nameKo===n||c.nameEn===n||c.id===n)||null}
function champImg(id){const c=champById(id);if(c?.img)return c.img;const v=typeof DRAFT_PATCH!=="undefined"?DRAFT_PATCH:"15.1.1";return `https://ddragon.leagueoflegends.com/cdn/${v}/img/champion/${id}.png`}
function champName(id,fallback){return champById(id)?.name||fallback||id}

/* ---------- 기록 ---------- */
function pickList(draftSide,rows){
 return POSL().map((pos,i)=>{
  const c=draftSide?.[i],row=rows?.[i];
  const ch=c?.id?c:champByName(row?.champion);
  if(!ch?.id)return null;
  return [ch.id,ch.name||champName(ch.id),row?.p?.n||""];
 });
}
function entriesFrom(r,season,phase){
 if(!r)return [];
 const sets=Array.isArray(r.sets)&&r.sets.length?r.sets:[r];
 const opp=r.opponent||"";
 return sets.map(x=>{
  const u=pickList(x.draft?.ours,x.playerRows),t=pickList(x.draft?.theirs,x.opponentRows);
  if(!u.some(Boolean))return null;
  const bans=x.draft?.bans,b=bans?[...(bans.blue||[]),...(bans.red||[])].map(c=>c?.id).filter(Boolean):null;
  return b?{s:season,ph:phase,o:opp,w:x.win?1:0,u,t,b}:{s:season,ph:phase,o:opp,w:x.win?1:0,u,t};
 }).filter(Boolean);
}
function ensureLog(){
 if(typeof state==="undefined"||!state)return [];
 if(!Array.isArray(state.champLog)){
  // 기존 세이브: 이번 시즌 경기 기록에서 한 번만 복원
  const log=[];
  (state.results||[]).forEach(r=>{try{log.push(...entriesFrom(r,state.season,r.phase))}catch(e){}});
  state.champLog=log;
 }
 return state.champLog;
}
function record(r){
 const log=ensureLog(),add=entriesFrom(r,state.season,state.phase);
 if(!add.length)return;
 log.push(...add);
 if(log.length>LOG_MAX)log.splice(0,log.length-LOG_MAX);
}
if(typeof applyMatchResult==="function"){
 const base=applyMatchResult;
 applyMatchResult=function(r){
  // 시즌·단계가 바뀌기 전에 기록한다. base가 save()를 부르므로 그 전에 넣는다.
  try{record(r)}catch(e){console.warn("챔피언 통계 기록 실패",e)}
  return base.apply(this,arguments);
 };
}

/* ---------- 집계 ---------- */
function aggregate({season="all",lane="all",side="u",opponent=null}={}){
 const map=new Map(),P=POSL();
 for(const g of ensureLog()){
  if(season!=="all"&&g.s!==season)continue;
  if(opponent&&g.o!==opponent)continue;
  const list=g[side]||[],win=side==="u"?g.w:1-g.w;
  list.forEach((x,i)=>{
   if(!x)return;const pos=P[i];if(lane!=="all"&&pos!==lane)return;
   const [id,name,player]=x;
   let s=map.get(id);if(!s){s={id,name,g:0,w:0,lanes:{},players:{}};map.set(id,s)}
   s.g++;s.w+=win;s.lanes[pos]=(s.lanes[pos]||0)+1;if(player)s.players[player]=(s.players[player]||0)+1;
  });
 }
 return [...map.values()].map(s=>({...s,l:s.g-s.w,wr:s.g?s.w/s.g:0,lane:Object.entries(s.lanes).sort((a,b)=>b[1]-a[1])[0]?.[0]||"",player:Object.entries(s.players).sort((a,b)=>b[1]-a[1])[0]?.[0]||""}));
}
const byGames=(a,b)=>b.g-a.g||b.wr-a.wr||a.name.localeCompare(b.name,"ko");
const pct=x=>Math.round(x*100);
function minGamesFor(list){const total=list.reduce((s,x)=>s+x.g,0);return total>=60?3:2}
function topLists(list){
 const min=minGamesFor(list),q=list.filter(x=>x.g>=min);
 return {
  most:list.slice().sort(byGames).slice(0,5),
  high:q.filter(x=>x.wr>=.5).sort((a,b)=>b.wr-a.wr||b.g-a.g).slice(0,5),
  low:q.filter(x=>x.wr<.5).sort((a,b)=>a.wr-b.wr||b.g-a.g).slice(0,5),
  min
 };
}
function teamChampRecord(id){
 const s=aggregate().find(x=>x.id===id);return s?{g:s.g,w:s.w,l:s.l,wr:s.wr}:null;
}
window.holTeamChampRecord=teamChampRecord;

/* ---------- 마크업 ---------- */
function icon(id,name){return `<img src="${esc(champImg(id))}" alt="" loading="lazy" decoding="async" onerror="typeof ddImgFix==='function'&&ddImgFix(this)">`}
function wrClass(wr,g){return g<2?"":wr>=.6?"good":wr<=.4?"bad":""}
function miniRow(s,mode){
 return `<li><span class="hol-tcs-ic">${icon(s.id,s.name)}</span><span class="hol-tcs-nm"><b>${esc(s.name)}</b><small>${esc(LANE_KO[s.lane]||"")}${s.player?" · "+esc(s.player):""}</small></span><span class="hol-tcs-rec"><b>${mode==="most"?s.g+"경기":pct(s.wr)+"%"}</b><small>${s.w}승 ${s.l}패</small></span></li>`;
}
function listCard(title,sub,items,mode,empty){
 return `<section class="hol-tcs-card hol-tcs-${mode}"><header><b>${title}</b><small>${sub}</small></header>${items.length?`<ol>${items.map(s=>miniRow(s,mode)).join("")}</ol>`:`<p class="hol-tcs-empty">${empty}</p>`}</section>`;
}
const view={season:"all",lane:"all",sort:"games",tab:"base"};
function seasonsInLog(){return [...new Set(ensureLog().map(g=>g.s).filter(Boolean))].sort((a,b)=>b-a)}
function panelMarkup(){
 const seasons=seasonsInLog();
 if(view.season!=="all"&&!seasons.includes(view.season))view.season="all";
 const list=aggregate({season:view.season,lane:view.lane}),t=topLists(list);
 const games=ensureLog().filter(g=>view.season==="all"||g.s===view.season),gw=games.reduce((s,g)=>s+g.w,0);
 const sorted=list.slice().sort(view.sort==="wr"?((a,b)=>b.wr-a.wr||b.g-a.g):view.sort==="wrlow"?((a,b)=>a.wr-b.wr||b.g-a.g):byGames);
 const chip=(k,v,label,cur)=>`<button type="button" data-tcs-${k}="${v}" aria-pressed="${cur===v}">${label}</button>`;
 const P=POSL();
 return `<div class="hol-tcs">
  <div class="hol-tcs-filters">
   <div class="hol-tcs-chips" role="group" aria-label="시즌">${chip("season","all","전체 시즌",view.season)}${seasons.map(s=>chip("season",String(s),`${s} 시즌`,String(view.season))).join("")}</div>
   <div class="hol-tcs-chips" role="group" aria-label="라인">${chip("lane","all","전체 라인",view.lane)}${P.map(p=>chip("lane",p,LANE_KO[p]||p,view.lane)).join("")}</div>
  </div>
  <div class="hol-tcs-summary"><span><b>${games.length}</b>세트</span><span><b>${gw}</b>승</span><span><b>${games.length-gw}</b>패</span><span><b>${list.length}</b>종 챔피언</span></div>
  ${games.length?`<div class="hol-tcs-cards">
   ${listCard("많이 한 챔피언","경기 수 기준",t.most,"most","기록이 없습니다.")}
   ${listCard("승률 높은 챔피언",`${t.min}경기 이상`,t.high,"high",`${t.min}경기 이상 쓴 챔피언이 아직 없습니다.`)}
   ${listCard("승률 낮은 챔피언",`${t.min}경기 이상`,t.low,"low",`아직 승률 50% 미만 챔피언이 없습니다.`)}
  </div>
  <section class="hol-tcs-table">
   <header><b>전체 챔피언 기록</b><div class="hol-tcs-sort" role="group" aria-label="정렬">${chip("sort","games","경기순",view.sort)}${chip("sort","wr","승률 높은순",view.sort)}${chip("sort","wrlow","승률 낮은순",view.sort)}</div></header>
   <table><thead><tr><th scope="col">챔피언</th><th scope="col">라인</th><th scope="col">경기</th><th scope="col">승패</th><th scope="col">승률</th></tr></thead><tbody>
   ${sorted.map(s=>`<tr><td><span class="hol-tcs-ic">${icon(s.id,s.name)}</span><span class="hol-tcs-nm"><b>${esc(s.name)}</b><small>${esc(s.player)}</small></span></td><td>${esc(LANE_KO[s.lane]||"")}</td><td>${s.g}</td><td class="hol-tcs-wl">${s.w}승 ${s.l}패</td><td><span class="hol-tcs-wr ${wrClass(s.wr,s.g)}"><i style="width:${pct(s.wr)}%"></i><b>${pct(s.wr)}%</b></span></td></tr>`).join("")}
   </tbody></table>
  </section>`:`<p class="hol-tcs-empty big">아직 기록된 경기가 없습니다. 경기를 치르면 세트마다 우리 팀이 고른 챔피언과 승패가 쌓입니다.</p>`}
  <p class="tiny hol-tcs-note">다전제는 세트마다 따로 집계합니다. 기록은 시즌이 바뀌어도 남습니다.</p>
 </div>`;
}
function bindPanel(root){
 root.querySelectorAll("[data-tcs-season]").forEach(b=>b.onclick=()=>{const v=b.dataset.tcsSeason;view.season=v==="all"?"all":Number(v);renderPanel(root)});
 root.querySelectorAll("[data-tcs-lane]").forEach(b=>b.onclick=()=>{view.lane=b.dataset.tcsLane;renderPanel(root)});
 root.querySelectorAll("[data-tcs-sort]").forEach(b=>b.onclick=()=>{view.sort=b.dataset.tcsSort;renderPanel(root)});
}
function renderPanel(root){root.innerHTML=panelMarkup();bindPanel(root)}

/* ---------- 기록실 탭 ---------- */
function setupRecords(){
 const body=document.getElementById("dockBody");if(!body||body.querySelector(".hol-tcs-tabs"))return;
 const base=document.createElement("div");base.className="hol-tcs-base";
 while(body.firstChild)base.appendChild(body.firstChild);
 const tabs=document.createElement("div");tabs.className="hol-tcs-tabs";tabs.setAttribute("role","tablist");
 tabs.innerHTML=`<button type="button" role="tab" data-tcs-tab="base">팀 기록</button><button type="button" role="tab" data-tcs-tab="champ">팀 챔피언 통계</button>`;
 const panel=document.createElement("div");panel.className="hol-tcs-panel";
 body.append(tabs,base,panel);
 const sel=tab=>{view.tab=tab;tabs.querySelectorAll("[data-tcs-tab]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tcsTab===tab)));base.hidden=tab!=="base";panel.hidden=tab!=="champ";if(tab==="champ")renderPanel(panel)};
 tabs.querySelectorAll("[data-tcs-tab]").forEach(b=>b.onclick=()=>{sel(b.dataset.tcsTab);body.scrollTop=0});
 sel(view.tab);
}

/* ---------- 경기 준비 카드 ---------- */
function nextOpponent(){
 if(!state||state.phase>=4||typeof makeMatch!=="function")return null;
 const ph=state.phase,rd=state.round;
 try{return makeMatch()?.opponent||null}catch(e){return null}finally{state.phase=ph;state.round=rd}
}
function champByKey(v){const k=String(v||"").toLowerCase().replace(/[^a-z0-9]/g,"");return champList().find(c=>[c.id,c.nameEn].some(x=>String(x||"").toLowerCase().replace(/[^a-z0-9]/g,"")===k))||champByName(v)}
function opponentFallback(opp){
 // 맞대결 기록이 없으면 상대 선수들의 실제 대표 챔피언(시그니처 카드·숙련도)으로 대신한다.
 if(typeof opponentRosterForDraft!=="function")return [];
 const names=opponentRosterForDraft({match:{opponent:opp}})||[],out=[],season=Number(state?.season)||2027;
 names.forEach((n,i)=>{
  let best=null;
  try{const card=typeof fmSignatureCard==="function"?fmSignatureCard(n,season):null;const row=(card?.rows||[]).slice().sort((a,b)=>(Number(b[1])||0)-(Number(a[1])||0))[0];const c=row&&champByKey(row[0]);if(c)best={id:c.id,games:Number(row[1])||0,wr:Number.isFinite(Number(row[3]))?Number(row[3])/100:(Number(row[2])||0)/Math.max(1,Number(row[1])||1)}}catch(e){}
  if(!best&&typeof PLAYER_CHAMPION_MASTERY!=="undefined"){const m=PLAYER_CHAMPION_MASTERY[n];const e=m&&Object.entries(m).sort((a,b)=>(b[1].games||0)-(a[1].games||0))[0];const c=e&&(champById(e[0])||champByKey(e[0]));if(c)best={id:c.id,games:e[1].games||0,wr:(e[1].wr||0)/100}}
  if(best)out.push({...best,name:champName(best.id),player:n,lane:POSL()[i]});
 });
 return out.sort((a,b)=>b.games-a.games).slice(0,3);
}
function prepMarkup(){
 const ours=aggregate().sort(byGames).slice(0,3),opp=nextOpponent();
 const theirs=opp?aggregate({side:"t",opponent:opp}).sort(byGames).slice(0,3):[];
 const fb=opp&&!theirs.length?opponentFallback(opp):[];
 const row=(s,label)=>`<li><span class="hol-tcs-ic">${icon(s.id,s.name)}</span><span class="hol-tcs-nm"><b>${esc(s.name)}</b><small>${esc(LANE_KO[s.lane]||"")}${s.player?" · "+esc(s.player):""}</small></span><span class="hol-tcs-rec">${label}</span></li>`;
 const oursHtml=ours.length?`<ol>${ours.map(s=>row(s,`<b>${s.g}전 ${s.w}승</b><small>${pct(s.wr)}%</small>`)).join("")}</ol>`:`<p class="hol-tcs-empty">경기를 치르면 표시됩니다.</p>`;
 const theirsHtml=!opp?`<p class="hol-tcs-empty">예정된 경기가 없습니다.</p>`:theirs.length?`<ol>${theirs.map(s=>row(s,`<b>${s.g}회</b><small>우리 상대로 ${s.w}승 ${s.l}패</small>`)).join("")}</ol>`:fb.length?`<ol>${fb.map(s=>row(s,`<b>${s.games}경기</b><small>실제 승률 ${pct(s.wr)}%</small>`)).join("")}</ol><p class="hol-tcs-hint">맞대결 기록이 없어 선수 대표 챔피언으로 표시</p>`:`<p class="hol-tcs-empty">맞대결 기록이 없습니다.</p>`;
 return `<section class="hol-prep-box hol-tcs-prep"><div class="hol-prep-box-head"><b>챔피언 스카우팅</b><button type="button" class="hol-tcs-more" data-tcs-open-records>전체 통계</button></div>
  <div class="hol-tcs-prep-grid"><div><div class="hol-prep-label">우리 팀 많이 한 챔피언</div>${oursHtml}</div><div><div class="hol-prep-label">${opp?esc(opp)+" 자주 쓰는 챔피언":"다음 상대"}</div>${theirsHtml}</div></div></section>`;
}
function setupPrepare(){
 const body=document.getElementById("dockBody"),grid=body?.querySelector(".hol-prep-grid");if(!grid||body.querySelector(".hol-tcs-prep"))return;
 grid.insertAdjacentHTML("beforebegin",prepMarkup());
 body.querySelector("[data-tcs-open-records]")?.addEventListener("click",()=>{view.tab="champ";openDock("records")});
}

if(typeof openDock==="function"){
 const base=openDock;
 openDock=function(tab){
  const ret=base.apply(this,arguments);
  try{if(tab==="records")setupRecords();else if(tab==="prepare")setupPrepare()}catch(e){console.warn("챔피언 통계 표시 오류",e)}
  return ret;
 };
}

/* ---------- 밴픽 ---------- */
if(typeof draftCard==="function"){
 const baseCard=draftCard;
 draftCard=function(c){
  const html=baseCard.apply(this,arguments);
  let s=null;try{s=teamChampRecord(c.id)}catch(e){}
  if(!s)return html;
  const txt=`우리 팀 ${s.g}전 ${s.w}승`;
  return html.replace(/title="([^"]*)"/,`title="$1 · ${txt}"`).replace(/<\/button>$/,`<span class="hol-tcs-tag ${wrClass(s.wr,s.g)}" aria-hidden="true">${s.g}전 ${s.w}승</span></button>`);
 };
}
if(typeof renderDraft0==="function"){
 const baseRender=renderDraft0;
 renderDraft0=function(){
  const out=baseRender.apply(this,arguments);
  try{const d=activeDraft,fb=document.getElementById("draftFeedback");if(d?.pending&&fb){const s=teamChampRecord(d.pending);fb.textContent+=s?` · 우리 팀 ${s.g}전 ${s.w}승 ${s.l}패 (${pct(s.wr)}%)`:" · 우리 팀 기록 없음"}}catch(e){}
  return out;
 };
}
// 터치: 길게 누르면 기록 표시
let pressT=null;
document.addEventListener("touchstart",e=>{
 const card=e.target.closest?.("#champGrid .champ-card");if(!card)return;
 clearTimeout(pressT);pressT=setTimeout(()=>{card.classList.add("hol-tcs-peek");setTimeout(()=>card.classList.remove("hol-tcs-peek"),1800)},380);
},{passive:true});
["touchend","touchmove","touchcancel"].forEach(t=>document.addEventListener(t,()=>clearTimeout(pressT),{passive:true}));

window.HolChampStats={aggregate,ensureLog,record,entriesFrom};
})();
