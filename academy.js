/* 2군·아카데미 유망주 (2026-12-05 사용자 요청)
   - 커리어 시작 때 유망주 3명. 스토브리그가 열릴 때마다 성장(육성 코치 능력치 반영)하고 나이를 먹으며, 새 유망주 최대 2명 입단(최대 6명).
   - 22살이 되도록 콜업되지 않으면 아카데미를 떠난다.
   - 콜업은 스토브리그에서만: 같은 포지션 주전과 바꾸고, 밀려난 주전은 방출(남은 연봉 50% 위약금, 계약 만료 선수는 0).
   - 콜업 선수는 연봉 1억·2시즌 계약, 성장 한도(potential)는 아카데미에서 보던 값 그대로.
   - 표시: 선수단 탭 아래, 스토브리그 화면 "다음 시즌 시작" 위. */
(function(){
"use strict";
const esc=v=>typeof fmSafeText==="function"?fmSafeText(v):String(v??"");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const has=()=>{try{return typeof state!=="undefined"&&state&&Array.isArray(state.roster)&&state.roster.length>0}catch(e){return false}};
const Y=()=>Number(state?.season)||2027;
const inStove=()=>!!(state.stoveActive||state.finished||state.phase>=4);
const POSL=()=>typeof POS!=="undefined"?POS:["TOP","JUG","MID","ADC","SUP"];
const LANE={TOP:"탑",JUG:"정글",MID:"미드",ADC:"원딜",SUP:"서포터"};
const A={START:3,INTAKE:2,MAX:6,LEAVE_AGE:22,SALARY:1,TERM:2};
window.HOL_ACADEMY_C=A;
const NICKS=["Lumi","Haze","Kairo","Nox","Sora","Vento","Rin","Pyro","Aster","Juno","Kite","Mako","Noel","Orca","Pixel","Quill","Rook","Sable","Taro","Umbra","Vale","Wisp","Yuki","Zeal","Arc","Blitz","Cove","Dusk","Echo","Flint","Gale","Hiro","Ivy","Jett","Koi","Lynx","Mint","Nova","Onyx","Pike","Rune","Sky","Tide","Volt","Wren","Yeon","Zion","Bloom"];
const realNames=()=>{const s=new Set();try{for(const pos of POSL())for(const p of (PLAYERS[pos]||[]))s.add(String(p.n).toLowerCase())}catch(e){}return s};
function rnd(seed){let h=2166136261;for(const ch of String(seed)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return ((h>>>0)%10000)/10000}}

function AC(){
 const a=state.academy=state.academy||{};
 a.players=Array.isArray(a.players)?a.players:[];a.news=Array.isArray(a.news)?a.news:[];
 if(!a.started){a.started=true;a.lastIntake=Y();const real=realAcademy();if(real.length)a.players.push(...real);else for(let i=0;i<A.START;i++)a.players.push(makeProspect(i));}
 return a;
}
// 실제 2군 명단(academy-data.js, window.HOL_ACADEMY_REAL["팀"]=[[닉네임,포지션,출생연도?],...]) — 시작할 때만 사용, 이후 입단은 가상.
const clubKey=()=>String(state?.archiveTeamName||state?.club||"").replace(/\s*\(\d{4}\)\s*$/,"");
function realAcademy(){
 const rows=(window.HOL_ACADEMY_REAL||{})[clubKey()];if(!Array.isArray(rows)||!rows.length)return [];
 // 옛날 카드 팀은 그 시절 2군을 모르므로 2027(최신) 팀에만 쓴다.
 if(Number(state?.rosterYear)&&Number(state.rosterYear)<2026)return [];
 const used=new Set(state.roster.map(p=>String(p.n).toLowerCase()));
 return rows.filter(r=>r&&r[0]&&!used.has(String(r[0]).toLowerCase())).slice(0,A.MAX).map(([n,pos,by],i)=>{
  // 실제 나이 그대로. 22살 이상은 첫 스토브리그가 마지막 콜업 기회(콜업 안 하면 떠남).
  const R=rnd(`acadreal|${n}|${pos}`),age=by?Math.max(16,Y()-by):17+Math.floor(R()*3);
  const r=clamp(Math.round(65+Math.min(age-17,6)*1.5+R()*5),64,77);
  const potential=age>=22?clamp(Math.round(r+4+R()*6),r+3,90):clamp(Math.round(82+R()*8+R()*6),82,96);
  return {id:"acadr-"+String(n).toLowerCase().replace(/[^a-z0-9]/g,""),n,pos,r,potential,birthYear:Y()-age,joined:Y(),last:0,real:true};
 });
}
function makeProspect(i){
 const a=state.academy,R=rnd(`acad|${state.club}|${Y()}|${i}|${a.players.length}|${(a.news||[]).length}`);
 const taken=new Set([...realNames(),...a.players.map(p=>p.n.toLowerCase()),...state.roster.map(p=>String(p.n).toLowerCase())]);
 let n="";for(let k=0;k<40&&(!n||taken.has(n.toLowerCase()));k++)n=NICKS[Math.floor(R()*NICKS.length)]+(k>8?String(k):"");
 // 유망주가 적은 포지션부터 채운다
 const cnt=pp=>a.players.filter(x=>x.pos===pp).length,min=Math.min(...POSL().map(cnt)),cand=POSL().filter(pp=>cnt(pp)===min);
 const pos=cand[Math.floor(R()*cand.length)],age=17+Math.floor(R()*3);
 const r=64+Math.floor(R()*9);                                   // 64~72
 const potential=clamp(Math.round(80+R()*10+R()*8),80,97);         // 80~97, 평균 약 89
 return {id:"acad-"+Math.floor(R()*1e9).toString(36),n,pos,r,potential,birthYear:Y()-age,joined:Y(),last:0};
}
const ageOf=p=>Y()-p.birthYear;
function devMult(){try{const v=window.HolCoach?.myValues(false)?.dev;return clamp(.8+((Number(v)||55)-55)/40*.4,.7,1.25)}catch(e){return .8}}
// 잠재력은 정확한 숫자 대신 등급으로(분석 코치가 좋을수록 범위가 좁다)
function potLabel(p){
 let ana=55;try{ana=Number(window.HolCoach?.myValues(false)?.analysis)||55}catch(e){}
 const spread=ana>=80?1:ana>=68?2:3,lo=p.potential-spread,hi=p.potential+spread;
 const g=v=>v>=94?"S":v>=90?"A":v>=86?"B":v>=82?"C":"D";
 return g(lo)===g(hi)?g(lo):`${g(lo)}~${g(hi)}`;
}

/* ---------- 시즌마다: 성장·졸업·입단 ---------- */
function seasonTick(){
 const a=AC();if(a.tick===Y())return;a.tick=Y();
 const m=devMult(),R=rnd(`acadgrow|${state.club}|${Y()}`);
 for(const p of a.players){
  const room=Math.max(0,p.potential-p.r);
  const g=room>0?clamp(Math.round((room*.15+R()*2)*m),1,6):0;
  p.r=Math.min(p.potential,p.r+g);p.last=g;
 }
 const leave=a.players.filter(p=>ageOf(p)+1>=A.LEAVE_AGE);
 for(const p of leave)a.news.unshift({season:Y(),text:`${p.n} 선수(${LANE[p.pos]}, OVR ${p.r})가 콜업되지 못하고 아카데미를 떠났어요.`});
 a.players=a.players.filter(p=>!leave.includes(p));
 const n=Math.min(A.INTAKE,A.MAX-a.players.length);
 for(let i=0;i<n;i++){const p=makeProspect(i+10);p.joined=Y()+1;a.players.push(p);a.news.unshift({season:Y(),text:`유망주 ${p.n}(${LANE[p.pos]}, ${ageOf(p)}세) 아카데미 입단`})}
 a.news=a.news.slice(0,12);
 try{save()}catch(e){}
}

/* ---------- 콜업 ---------- */
async function callUp(id){
 if(!inStove()){toast("콜업은 스토브리그에서만 할 수 있어요.");return}
 const a=AC(),p=a.players.find(x=>x.id===id);if(!p)return;
 const idx=state.roster.findIndex(x=>x.pos===p.pos),out=idx>=0?state.roster[idx]:null;
 let pen=0;try{if(out)pen=Number(window.HolNegotiation?.releasePenalty?.(out))||0}catch(e){}
 const msg=`1군 콜업: ${p.n} 선수 (${LANE[p.pos]}, OVR ${p.r})`+(out?`\n주전 ${out.n} 선수 (OVR ${out.r}) 방출${pen>0?` · 위약금 ${pen}억`:""}`:"")+`\n진행할까요?`;
 const ok=typeof holConfirm==="function"?await holConfirm(msg):confirm(msg);if(!ok)return;
 if(out){
  if(pen>0&&typeof holCareerTransaction==="function")holCareerTransaction("expense",pen,out.n+" 계약 해지 위약금","transfer");
  state.roster.splice(idx,1);
  (state.transferHistory=Array.isArray(state.transferHistory)?state.transferHistory:[]).push({season:Y(),player:out.n,pos:out.pos,from:state.club,to:"FA",type:"released",penalty:pen});
 }
 const pl={n:p.n,pos:p.pos,r:p.r,season:Y(),team:state.club,currentTeam:state.club,seasonTeam:`${state.club} 아카데미`,birthYear:p.birthYear,academy:true,prospect:true,id:p.id,
  salary:A.SALARY,contractUntil:Y()+A.TERM,contractSeasons:0,contractRenewedThrough:0,stats:{games:0,w:0,l:0,k:0,d:0,a:0,mvp:0,rating:0}};
 state.roster.push(pl);
 try{holInitCareerRoster()}catch(e){console.warn(e)}
 if(pl.career){pl.career.potential=Math.max(pl.r,p.potential);pl.career.prospect=true;pl.career.age=ageOf(p)+1;try{holCareerState().players[holCareerKey(pl)].career=pl.career}catch(e){}}
 pl.salary=A.SALARY;
 try{normalizeRosterOrder()}catch(e){}
 a.players=a.players.filter(x=>x.id!==id);
 a.news.unshift({season:Y(),text:`${p.n} 1군 콜업 (${LANE[p.pos]}, OVR ${p.r})${out?` · ${out.n} 방출`:""}`});
 state.transferHistory.push({season:Y(),player:p.n,pos:p.pos,from:"아카데미",to:state.club,type:"signed",fee:0,salary:A.SALARY,term:A.TERM,ovr:p.r});
 try{save()}catch(e){}
 toast(`${p.n} 선수를 1군으로 콜업했어요.`);
 refresh();
}
async function release(id){
 const a=AC(),p=a.players.find(x=>x.id===id);if(!p)return;
 const ok=typeof holConfirm==="function"?await holConfirm(`아카데미에서 ${p.n} 선수를 내보낼까요?`):confirm("내보낼까요?");if(!ok)return;
 a.players=a.players.filter(x=>x.id!==id);a.news.unshift({season:Y(),text:`${p.n} 아카데미 방출`});try{save()}catch(e){}refresh();
}

/* ---------- 화면 ---------- */
function markup(where){
 if(!has())return "";
 const a=AC(),open=inStove();
 const sorted=a.players.slice().sort((x,y)=>POSL().indexOf(x.pos)-POSL().indexOf(y.pos)||y.r-x.r);
 const starter=pos=>state.roster.find(x=>x.pos===pos);
 return `<section class="acad-box" data-acad="${where}">
  <header><div><small>2군 · ACADEMY</small><h3>아카데미 유망주</h3></div><span class="acad-count">${a.players.length}/${A.MAX}명</span></header>
  <p class="acad-help">${open?"스토브리그예요. 유망주를 1군으로 콜업하면 같은 포지션 주전과 바뀌어요.":"콜업은 시즌이 끝난 스토브리그에서 할 수 있어요."} 스토브리그마다 성장하고(육성 코치가 좋을수록 빨라요), 22살까지 콜업되지 않으면 떠나요(이미 22살 이상이면 이번 스토브리그가 마지막 기회).</p>
  ${sorted.length?`<div class="acad-list">${sorted.map(p=>{const s=starter(p.pos);return `<article class="acad-card">
   <div class="acad-top"><span class="acad-pos">${LANE[p.pos]||p.pos}</span><b>${esc(p.n)}</b>${p.real?'<span class="acad-real" title="실제 2군 소속 선수 · 능력치는 게임용 추정치">실제 2군</span>':""}<em>${ageOf(p)}세</em></div>
   <div class="acad-nums"><div><small>OVR</small><b>${p.r}</b>${p.last?`<i>+${p.last}</i>`:""}</div><div><small>잠재력</small><b>${potLabel(p)}</b></div><div><small>주전 ${LANE[p.pos]}</small><b>${s?esc(s.n):"—"}</b>${s?`<i class="dim">${s.r}</i>`:""}</div></div>
   ${open?`<div class="acad-actions"><button type="button" data-acad-up="${esc(p.id)}">1군 콜업</button><button type="button" class="ghost" data-acad-rel="${esc(p.id)}">내보내기</button></div>`:""}
  </article>`}).join("")}</div>`:`<p class="acad-empty">유망주가 없어요. 다음 스토브리그에 새 유망주가 들어와요.</p>`}
  ${a.news.length?`<ul class="acad-news">${a.news.slice(0,4).map(n=>`<li><small>${n.season}</small>${esc(n.text)}</li>`).join("")}</ul>`:""}
 </section>`;
}
// 스토브 화면은 내용을 옮겨 다시 붙이므로(onclick 사라짐) 문서 단위로 클릭을 받는다.
function bind(){}
document.addEventListener("click",e=>{
 const up=e.target?.closest?.("[data-acad-up]"),rel=e.target?.closest?.("[data-acad-rel]");
 if(up){e.preventDefault();callUp(up.dataset.acadUp)}else if(rel){e.preventDefault();release(rel.dataset.acadRel)}
});
function mountRoster(){
 const body=document.getElementById("dockBody");if(!body||document.getElementById("dockTitle")?.textContent!=="선수단")return;
 body.querySelector('[data-acad="roster"]')?.remove();
 body.insertAdjacentHTML("beforeend",markup("roster"));bind(body.querySelector('[data-acad="roster"]'));
}
function mountStove(){
 const st=document.getElementById("stove"),fin=document.getElementById("finishStove");if(!st||!fin||!has())return;
 st.querySelector('[data-acad="stove"]')?.remove();
 fin.insertAdjacentHTML("beforebegin",markup("stove"));bind(st.querySelector('[data-acad="stove"]'));
}
function refresh(){
 try{mountRoster()}catch(e){}
 if(document.querySelector('[data-acad="stove"]')||document.getElementById("finishStove")?.offsetParent){
  try{mountStove()}catch(e){}
  try{if(typeof renderStoveRosterAfterChange==="function")renderStoveRosterAfterChange()}catch(e){}
  try{if(typeof renderContractChoices==="function")renderContractChoices()}catch(e){}
  try{if(typeof updateVacancyUI==="function")updateVacancyUI()}catch(e){}
 }
}
// 스토브리그 화면이 열릴 때마다(룰렛·재계약 화면 다시 그리기 포함) 아카데미 칸을 단다.
function watchStove(){const st=document.getElementById("stove");if(!st)return;new MutationObserver(()=>{if(!st.classList.contains("hidden")&&!st.querySelector('[data-acad="stove"]')){try{if(has()){seasonTick();mountStove()}}catch(e){}}}).observe(st,{attributes:true,attributeFilter:["class"],childList:true,subtree:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watchStove);else watchStove();
if(typeof openDock==="function"){const base=openDock;openDock=function(tab){const r=base.apply(this,arguments);if(tab==="roster"){try{mountRoster()}catch(e){console.warn("아카데미 표시 오류",e)}}return r}}
if(typeof renderStove==="function"){const base=renderStove;renderStove=function(){try{if(has())seasonTick()}catch(e){console.warn("아카데미 성장 오류",e)}const r=base.apply(this,arguments);try{mountStove()}catch(e){console.warn(e)}return r}}
// 커리어 시작 때 유망주 3명
if(typeof renderDashboard==="function"){const base=renderDashboard;renderDashboard=function(){const r=base.apply(this,arguments);try{if(has())AC()}catch(e){}return r}}
window.HolAcademy={AC,seasonTick,callUp,release,markup,potLabel};
})();
