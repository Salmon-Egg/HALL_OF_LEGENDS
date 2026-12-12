/* V5.73 시즌 메타 패치(챔피언 버프·너프)
   - 새 시즌이 시작될 때(completeStove) 지난 시즌 게임 안 기록(state.champLog: 우리 경기 세트마다 양 팀 픽·밴·승패)으로
     밴률·승률이 너무 높은 챔피언은 너프, 승률이 낮거나 메타 챔피언인데 거의 안 쓰인 챔피언은 버프한다.
   - 단계는 -2~+2. 다음 패치 때 절반으로 되돌아가고(2→1, 1→0) 새 집계를 더한다. 한 번에 너프 5개·버프 5개까지.
   - 영향(작게): 경기력 단계당 0.25점(약 2%p, 양 팀 차이 ±0.8점 상한 약 ±4.5%p), 메타 점수 단계당 4, 자동 밴픽·추천 픽 가중치.
   - 첫 시즌(2027)은 패치가 없어 기존 밴픽 보정(HOL_DRAFT_CALIB)·승률이 그대로다.
   - 저장: state.metaPatch={season,levels:{id:단계},notes:[...],from,sets,history:[...]} */
(function(){
"use strict";
const MAX_LV=2,MAX_NERF=5,MAX_BUFF=5,MIN_SETS=10;
const EDGE_PER_LV=.25,EDGE_CAP=.8,META_PER_LV=4;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const champList=()=>(typeof DRAFT_CHAMPIONS!=="undefined"&&Array.isArray(DRAFT_CHAMPIONS))?DRAFT_CHAMPIONS:[];
const keyOf=id=>{try{return typeof normalizeChampionId==="function"?normalizeChampionId(id):id}catch(e){return id}};
function champById(id){const k=keyOf(id);return champList().find(c=>c.id===id||keyOf(c.id)===k)||null}
function champImg(id){const c=champById(id);if(c?.img)return c.img;const v=typeof DRAFT_PATCH!=="undefined"?DRAFT_PATCH:"15.1.1";return `https://ddragon.leagueoflegends.com/cdn/${v}/img/champion/${id}.png`}
const pct=x=>Math.round(x*100);
const hasState=()=>typeof state!=="undefined"&&!!state;

/* 밴 기록은 team-champ-stats.js가 세트마다 b:[챔피언 id]로 남긴다(V5.73부터). */

/* ---------- 집계 → 패치 ---------- */
function proGames(id){
 try{const k=typeof holProKey==="function"?holProKey(id):id,R=HOL_PRO_DRAFT_2026?.role||{};return Object.values(R).reduce((s,m)=>s+(Number(m?.[k])||0),0)}catch(e){return 0}
}
function seasonStats(season){
 const log=hasState()&&Array.isArray(state.champLog)?state.champLog:[];
 const games=log.filter(g=>g&&g.s===season);
 const map=new Map(),get=id=>{let s=map.get(id);if(!s){s={id,g:0,w:0,b:0};map.set(id,s)}return s};
 let bansSeen=0;
 games.forEach(g=>{
  (g.u||[]).forEach(x=>{if(x){const s=get(x[0]);s.g++;s.w+=g.w?1:0;s.name=s.name||x[1]}});
  (g.t||[]).forEach(x=>{if(x){const s=get(x[0]);s.g++;s.w+=g.w?0:1;s.name=s.name||x[1]}});
  if(Array.isArray(g.b)){bansSeen++;g.b.forEach(id=>{get(id).b++})}
 });
 const N=games.length;
 return {N,bansSeen,list:[...map.values()].map(s=>({...s,name:s.name||champById(s.id)?.name||s.id,pick:N?s.g/N:0,ban:bansSeen?s.b/bansSeen:0,wr:s.g?s.w/s.g:.5,adj:(s.w+4)/(s.g+8)}))};
}
function buildPatch(prev,fromSeason,toSeason){
 const st=seasonStats(fromSeason),levels={};
 // 지난 패치는 절반으로 되돌린다(2→1, 1→0).
 Object.entries(prev?.levels||{}).forEach(([id,lv])=>{const v=Math.trunc(lv/2);if(v)levels[id]=v});
 const notes=[];
 if(st.N<MIN_SETS)return {season:toSeason,from:fromSeason,sets:st.N,levels,notes,thin:true};
 const byId=new Map(st.list.map(s=>[s.id,s]));
 // 너프: 밴률·픽률(존재감)이 높고 이기는 챔피언, 또는 밴률이 아주 높은 챔피언.
 const nerf=st.list.map(s=>{
  const pres=s.pick+s.ban;
  let score=0,lv=0;
  if(s.ban>=.35&&s.adj>=.48){score=s.ban*2+(s.adj-.5)*4;lv=(s.ban>=.55&&s.adj>=.52)?2:1}
  if(pres>=.45&&s.adj>=.53&&s.g>=6){const sc=pres+(s.adj-.5)*6;if(sc>score){score=sc;lv=Math.max(lv,(pres>=.65&&s.adj>=.56)?2:1)}}
  if(s.g>=8&&s.adj>=.6){const sc=(s.adj-.5)*8;if(sc>score){score=sc;lv=Math.max(lv,s.adj>=.66?2:1)}}
  return {s,score,lv};
 }).filter(x=>x.lv>0).sort((a,b)=>b.score-a.score).slice(0,MAX_NERF);
 // 버프: 여러 판 썼는데 승률이 낮은 챔피언, 또는 실제 프로 메타 챔피언인데 게임에서 거의 안 나온 챔피언.
 const nerfIds=new Set(nerf.map(x=>x.s.id));
 const lowWr=st.list.filter(s=>!nerfIds.has(s.id)&&s.g>=4&&s.adj<=.45&&s.ban<.3).map(s=>({s,score:(.5-s.adj)*8+s.pick,lv:(s.adj<=.38&&s.g>=8)?2:1,why:"lowwr"}));
 const unused=champList().filter(c=>!nerfIds.has(c.id)&&proGames(c.id)>=60).map(c=>{
  const s=byId.get(c.id)||{id:c.id,name:c.name,g:0,w:0,b:0,pick:0,ban:0,wr:.5,adj:.5};
  return {s,pres:s.pick+s.ban,pro:proGames(c.id)};
 }).filter(x=>x.pres<.04).map(x=>({s:x.s,score:.3+Math.log1p(x.pro)/12,lv:1,why:"unused"}));
 const buff=[...lowWr,...unused].sort((a,b)=>b.score-a.score).filter((x,i,a)=>a.findIndex(y=>y.s.id===x.s.id)===i).slice(0,MAX_BUFF);
 const apply=(x,sign,kind)=>{
  const id=x.s.id,from=levels[id]||0,to=Math.max(-MAX_LV,Math.min(MAX_LV,from+sign*x.lv));
  if(to===from)return;
  if(to)levels[id]=to;else delete levels[id];
  const s=x.s,parts=[];
  if(s.ban>=.15)parts.push(`밴률 ${pct(s.ban)}%`);
  if(s.g)parts.push(`${s.g}경기 승률 ${pct(s.wr)}%`);else parts.push("거의 안 쓰임");
  if(kind==="buff"&&x.why==="unused"&&s.g)parts.push("픽률 낮음");
  notes.push({id,name:champById(id)?.name||s.name||id,kind,from,to,reason:parts.join(" · ")});
 };
 nerf.forEach(x=>apply(x,-1,"nerf"));
 buff.forEach(x=>apply(x,1,"buff"));
 // 절반 되돌림으로 0이 된 챔피언도 노트에 남긴다.
 Object.entries(prev?.levels||{}).forEach(([id,lv])=>{if(!levels[id]&&!notes.some(n=>n.id===id))notes.push({id,name:champById(id)?.name||id,kind:"revert",from:lv,to:0,reason:"지난 패치 효과 원상 복구"})});
 return {season:toSeason,from:fromSeason,sets:st.N,levels,notes};
}
function patchOf(){return hasState()&&state.metaPatch&&state.metaPatch.season===Number(state.season)?state.metaPatch:null}
function levelOf(id){
 const p=patchOf();if(!p||!id)return 0;
 const lv=p.levels[id];if(lv)return lv;
 const k=keyOf(id);for(const x in p.levels)if(keyOf(x)===k)return p.levels[x];return 0;
}
function ensurePatch(){
 if(!hasState())return null;
 const season=Number(state.season)||2027;
 const cur=state.metaPatch;
 if(cur&&cur.season===season)return cur;
 // 지난 시즌 기록이 있으면 그걸로 패치(이전 패치는 cur). 기록이 없으면 빈 패치.
 const next=buildPatch(cur&&cur.season<season?cur:null,season-1,season);
 const history=Array.isArray(cur?.history)?cur.history.slice(-9):[];
 if(cur&&cur.season<season)history.push({season:cur.season,from:cur.from,sets:cur.sets,notes:cur.notes||[],thin:cur.thin});
 next.history=history;
 state.metaPatch=next;
 return next;
}
const champId=c=>c&&typeof c==="object"?c.id:c;
// 팀 하나의 패치 합계(경기력 점수).
function teamEdge(picks){return (picks||[]).reduce((v,c)=>v+levelOf(champId(c)),0)*EDGE_PER_LV}
function draftEdge(draft){
 if(!draft||!patchOf())return 0;
 return Math.max(-EDGE_CAP,Math.min(EDGE_CAP,teamEdge(draft.ours)-teamEdge(draft.theirs)));
}

/* ---------- 게임 로직 연결 ---------- */
window.holMetaPatchLevel=id=>levelOf(champId(id));
window.holMetaPatchEdge=draftEdge;
// 자동 밴픽·추천 픽: 버프 챔피언은 조금 더, 너프 챔피언은 조금 덜 고른다(소프트맥스 T=7 기준 단계당 약 1.5배).
window.holMetaPatchPickBias=c=>levelOf(champId(c))*3;
// 밴: 너프된 챔피언은 덜, 버프된 챔피언은 조금 더 밴한다.
window.holMetaPatchBanBias=c=>levelOf(champId(c))*2.5;
if(typeof championMetaScore==="function"){
 const base=championMetaScore;
 championMetaScore=function(champ,role){
  const v=base.apply(this,arguments);
  const lv=levelOf(champ?.id||champ);
  return lv&&v>-60?v+lv*META_PER_LV:v;
 };
}

/* ---------- 새 시즌 시작: 패치 노트 ---------- */
function noteRow(n){
 const cls=n.kind==="nerf"?"nerf":n.kind==="buff"?"buff":"revert";
 const label=n.kind==="nerf"?"너프":n.kind==="buff"?"버프":"복구";
 const lvTxt=lv=>lv>0?`+${lv}`:String(lv);
 return `<li class="hol-mp-row ${cls}"><span class="hol-mp-ic"><img loading="lazy" src="${esc(champImg(n.id))}" alt="" onerror="this.style.visibility='hidden'"></span><span class="hol-mp-nm"><b>${esc(n.name)}</b><small>${esc(n.reason||"")}</small></span><span class="hol-mp-tag">${label}<small>${lvTxt(n.from)} → ${lvTxt(n.to)}</small></span></li>`;
}
function patchBody(p){
 if(!p)return `<p class="hol-mp-empty">패치 정보가 없습니다.</p>`;
 const nerfs=p.notes.filter(n=>n.kind==="nerf"),buffs=p.notes.filter(n=>n.kind==="buff"),rev=p.notes.filter(n=>n.kind==="revert");
 const active=Object.entries(p.levels||{}).sort((a,b)=>a[1]-b[1]);
 const sec=(title,list,cls)=>list.length?`<section class="hol-mp-sec ${cls}"><h4>${title} <span>${list.length}</span></h4><ol>${list.map(noteRow).join("")}</ol></section>`:"";
 const intro=p.thin?`${p.from}시즌 기록이 ${p.sets}세트뿐이라 이번 시즌은 새 조정 없이 지난 패치만 절반으로 되돌렸습니다.`:`${p.from}시즌 우리 경기 ${p.sets}세트(양 팀 픽·밴·승패)를 바탕으로 밴률·승률이 높은 챔피언은 너프, 승률이 낮거나 거의 안 쓰인 챔피언은 버프했습니다.`;
 return `<p class="hol-mp-intro">${esc(intro)}</p>
 ${sec("너프",nerfs,"nerf")}${sec("버프",buffs,"buff")}${sec("원상 복구",rev,"revert")}
 ${!p.notes.length?`<p class="hol-mp-empty">이번 시즌은 바뀐 챔피언이 없습니다.</p>`:""}
 ${active.length?`<p class="hol-mp-active"><b>적용 중</b> ${active.map(([id,lv])=>`<span class="${lv<0?"nerf":"buff"}">${esc(champById(id)?.name||id)} ${lv>0?"+"+lv:lv}</span>`).join("")}</p>`:""}
 <p class="hol-mp-foot">단계당 경기력 약 ±2%p(양 팀 차이 최대 약 ±4.5%p). 다음 시즌엔 절반으로 돌아갑니다.</p>`;
}
function showPatchModal(p){
 document.querySelector(".hol-mp-modal")?.remove();
 const el=document.createElement("div");el.className="hol-mp-modal";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",`${p.season} 시즌 메타 패치`);
 el.innerHTML=`<div class="hol-mp-card"><header><div><small>${esc(p.season)} 시즌 시작</small><h3>챔피언 메타 패치 노트</h3></div><button type="button" class="hol-mp-x" aria-label="닫기">×</button></header><div class="hol-mp-body">${patchBody(p)}</div><footer><button type="button" class="hol-mp-ok">확인</button></footer></div>`;
 const close=()=>el.remove();
 el.addEventListener("click",e=>{if(e.target===el||e.target.closest(".hol-mp-x,.hol-mp-ok"))close()});
 document.body.appendChild(el);
 el.querySelector(".hol-mp-ok")?.focus();
}
window.holShowMetaPatch=()=>{const p=ensurePatch();if(p)showPatchModal(p)};
if(typeof completeStove==="function"){
 const base=completeStove;
 completeStove=function(){
  const before=hasState()?Number(state.season):0;
  const out=base.apply(this,arguments);
  try{
   if(hasState()&&Number(state.season)>before){
    const p=ensurePatch();if(typeof save==="function")save();
    if(p&&p.notes.length)setTimeout(()=>showPatchModal(p),350);
   }
  }catch(e){console.warn("메타 패치 오류",e)}
  return out;
 };
}

/* ---------- 기록실: "메타 패치" 탭 ---------- */
function historyMarkup(p){
 const h=(p?.history||[]).filter(x=>x.notes?.length).slice().reverse();
 if(!h.length)return "";
 return `<details class="hol-mp-hist"><summary>지난 패치</summary>${h.map(x=>`<div class="hol-mp-hist-item"><b>${esc(x.season)} 시즌</b><ol>${x.notes.map(noteRow).join("")}</ol></div>`).join("")}</details>`;
}
function setupRecords(){
 const body=document.getElementById("dockBody"),tabs=body?.querySelector(".hol-tcs-tabs");
 if(!tabs||tabs.querySelector("[data-mp-tab]"))return;
 const btn=document.createElement("button");btn.type="button";btn.setAttribute("role","tab");btn.dataset.mpTab="1";btn.textContent="메타 패치";btn.setAttribute("aria-selected","false");
 tabs.appendChild(btn);
 const panel=document.createElement("div");panel.className="hol-mp-panel";panel.hidden=true;body.appendChild(panel);
 const others=()=>[body.querySelector(".hol-tcs-base"),body.querySelector(".hol-tcs-panel")].filter(Boolean);
 btn.onclick=()=>{
  const p=ensurePatch();
  tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-selected",String(b===btn)));
  others().forEach(x=>x.hidden=true);
  panel.hidden=false;
  panel.innerHTML=`<div class="hol-mp-inline"><h3>${esc(p?.season||state.season)} 시즌 챔피언 메타 패치</h3>${p&&(p.notes.length||p.sets||Object.keys(p.levels).length)?patchBody(p):`<p class="hol-mp-empty">첫 시즌은 패치가 없습니다. 이번 시즌 경기 기록(양 팀 픽·밴·승패)을 모아 다음 시즌 시작 때 버프·너프가 나옵니다.</p>`}${historyMarkup(p)}</div>`;
  body.scrollTop=0;
 };
 tabs.querySelectorAll("button:not([data-mp-tab])").forEach(b=>b.addEventListener("click",()=>{panel.hidden=true;btn.setAttribute("aria-selected","false")}));
}
if(typeof openDock==="function"){
 const base=openDock;
 openDock=function(tab){
  const ret=base.apply(this,arguments);
  if(tab==="records")try{ensurePatch();setupRecords()}catch(e){console.warn("메타 패치 탭 오류",e)}
  return ret;
 };
}

/* ---------- 밴픽 카드 표시 ---------- */
if(typeof draftCard==="function"){
 const baseCard=draftCard;
 draftCard=function(c){
  const html=baseCard.apply(this,arguments);
  const lv=levelOf(c?.id);if(!lv)return html;
  const txt=lv>0?`버프 +${lv}`:`너프 ${lv}`;
  return html.replace(/title="([^"]*)"/,`title="$1 · 이번 시즌 ${txt}"`).replace(/<\/button>$/,`<span class="hol-mp-badge ${lv>0?"buff":"nerf"}" aria-label="${txt}">${lv>0?"▲":"▼"}${Math.abs(lv)>1?Math.abs(lv):""}</span></button>`);
 };
}


/* ---------- 스킵(자동 진행) 경기: 가벼운 자동 밴픽 ----------
   시즌·대회 스킵(quickMode)은 원래 밴픽 없이 계산해서 챔피언 기록이 안 쌓였다(그래서 패치도 안 바뀜).
   정식 자동 밴픽(holQuickAutoDraft)은 한 세트 약 0.35초라 스킵이 너무 느려지므로,
   실제 프로 픽·밴 분포(HOL_PRO_DRAFT_2026) × 선수 선호 × 이번 시즌 패치 단계로 빠르게 뽑는다(세트당 수 ms).
   뽑은 조합은 finalizeDraft로 평가해 그대로 경기 계산에 쓰므로 승패도 챔피언 영향을 받는다. */
let liteCache=null;
function litePools(){
 const sig=(hasState()?state.season+"|"+state.league:"")+"|"+JSON.stringify(patchOf()?.levels||{});
 if(liteCache&&liteCache.sig===sig)return liteCache;
 const P=(typeof POS!=="undefined"&&POS)||["TOP","JUG","MID","ADC","SUP"],D=HOL_PRO_DRAFT_2026,list=champList();
 const key=c=>typeof holProKey==="function"?holProKey(c.id):c.id;
 const roles={};
 P.forEach(R=>{roles[R]=list.map(c=>{const n=Number(D.role?.[R]?.[key(c)])||0;return n>=3?{c,w:(n+2)*Math.exp(levelOf(c.id)*.4)}:null}).filter(Boolean)});
 const bans=list.map(c=>{const n=Number(D.ban?.[key(c)])||0;return n>=20?{c,w:n*Math.exp(levelOf(c.id)*.35)}:null}).filter(Boolean);
 liteCache={sig,roles,bans,P};return liteCache;
}
function wpick(arr,used){
 const xs=arr.filter(x=>!used.has(x.c.id));let t=xs.reduce((a,x)=>a+x.w,0);if(!xs.length)return null;
 let r=Math.random()*t;for(const x of xs){r-=x.w;if(r<=0)return x.c}return xs[xs.length-1].c;
}
function liteDraft(m){
 if(typeof HOL_PRO_DRAFT_2026==="undefined"||typeof finalizeDraft!=="function"||champList().length<40)return null;
 const L=litePools(),used=new Set(),side=Math.random()<.5?"blue":"red",enemy=side==="blue"?"red":"blue";
 const d={match:m,lite:true,actions:[],index:0,bans:{blue:[],red:[]},picks:{blue:[],red:[]},used:[],champions:champList(),side,autoAssign:true};
 for(let i=0;i<10;i++){const c=wpick(L.bans,used);if(!c)break;used.add(c.id);d.bans[i%2?"red":"blue"].push(c)}
 const ourNames=(state.roster||[]).map(p=>p.n),theirNames=(typeof opponentRosterForDraft==="function"?opponentRosterForDraft(d):[])||[];
 const team=(names)=>L.P.map((R,i)=>{
  const pool=L.roles[R].map(x=>{let pref=0;try{pref=names[i]?proChampionPreference(names[i],x.c,R):0}catch(e){}return {c:x.c,w:x.w*Math.exp(Math.max(-3,Math.min(30,pref))/9)}});
  const c=wpick(pool,used);if(c)used.add(c.id);return c;
 });
 const ours=team(ourNames),theirs=team(theirNames);
 if(ours.some(x=>!x)||theirs.some(x=>!x))return null;
 d.picks[side]=ours;d.picks[enemy]=theirs;d.used=[...used];
 let temp=null;const prev=typeof activeDraft!=="undefined"?activeDraft:null;
 try{
  if(!document.getElementById("draftMain")){temp=document.createElement("div");temp.id="draftMain";temp.hidden=true;document.body.appendChild(temp)}
  try{activeDraft=d}catch(e){}
  finalizeDraft(d,ours,theirs);
  // 스킵 경기 승패가 예전(밴픽 없음)과 크게 달라지지 않게 밴픽 보정은 절반만 쓴다.
  if(d.result){d.result.lite=true;d.result.bonus=(Number(d.result.bonus)||0)*.5}
  return d.result||null;
 }catch(e){console.warn("스킵 경기 밴픽 생성 실패",e);return null}
 finally{try{activeDraft=prev}catch(e){}temp?.remove()}
}
if(typeof simulateMatchSteps==="function"){
 const baseSteps=simulateMatchSteps;
 simulateMatchSteps=function*(m,live){
  // 스킵 중이고 밴픽이 없으면(또는 앞 세트의 가벼운 밴픽이면) 이 세트용 가벼운 밴픽을 새로 만든다.
  try{if(typeof quickMode!=="undefined"&&quickMode&&hasState()&&(!state.currentDraft||state.currentDraft.lite)){ensurePatch();state.currentDraft=liteDraft(m)||null}}catch(e){}
  return yield* baseSteps.apply(this,arguments);
 };
}

window.HolMetaPatch={ensurePatch,buildPatch,seasonStats,levelOf,draftEdge,showPatchModal,liteDraft};
})();
