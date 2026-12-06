/* 스크림 연습경기(2026-12-06 사용자 요청)
   - 일정 탭에서 잡아 둔 스크림은 3판 2선승/5판 3선승 연습경기: 공식 경기와 똑같이 밴픽 → 경기 → 결과.
   - 결과는 순위·전적·선수 기록·라커룸에 들어가지 않는다(applyMatchResult를 가로챔 → 이 파일은 맨 마지막에 로드).
   - 대신 경기 준비 전술(교전 방식·운영 방향)에 맞는 팀 운영 숙련도, 세트마다 고른 챔피언 숙련도, 밴픽 데이터,
     다음 경기 스크림 준비도가 오른다(HolIdentity.onScrimMatch).
   - '경기결과 바로보기'는 자동 밴픽 + 시뮬레이션으로 같은 보상을 준다(HolScrim.quick). */
(function(){
"use strict";
const CAL=()=>window.HolCalendar;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let ctx=null;
function matchOf(pl,k){
 const bo=pl.bo===5?5:3;
 return {phase:state.phase,round:state.round,opponent:pl.partner,label:`스크림 · ${CAL().BO_TXT[bo]}`,bo,scrim:true,scrimDay:k};
}
function start(k){
 if(typeof matchBusy!=="undefined"&&matchBusy)return false;
 const pl=CAL().planOf(k);if(!pl)return false;
 const m=matchOf(pl,k);ctx={k,m,pl};
 document.getElementById("dockOverlay")?.classList.add("hidden");
 try{holOpenDraft(m)}catch(e){ctx=null;console.error("스크림 밴픽 열기 실패",e);return false}
 return true;
}
function prepGain(r,pl){
 let power=85;try{power=Number(teamPower())||85}catch(e){}
 let pr=82;try{pr=Number(teamRating(pl.partner))||82}catch(e){}
 const sets=Array.isArray(r.sets)&&r.sets.length?r.sets.length:1;
 const g=(.08+(r.win?.04:0)+clamp((pr-power)/40,-.03,.05))*(1+(sets-2)*.12);
 return Math.round(g*1000)/1000;
}
function finish(k,pl,r){
 const tac={...(state.tactics||{})};
 let g=null;try{g=window.HolIdentity?.onScrimMatch(r,tac)}catch(e){console.warn("스크림 숙련도 반영 실패",e)}
 const gain=prepGain(r,pl);CAL().addPrep(gain);
 const entry={day:k,partner:pl.partner,bo:pl.bo,kind:"match",win:!!r.win,score:r.score||"",gain,by:"me",season:Number(state.season)||2027,
  tac:window.HolIdentity?.tacticLabel?.(tac)||"",gtxt:window.HolIdentity?.scrimMatchGainText?.(g)||"",id:g?{ops:g.ops,draft:g.draft}:null};
 CAL().record(entry);
 return entry;
}
function quick(k){
 const pl=CAL().planOf(k);if(!pl)return null;
 const m=matchOf(pl,k);let r=null;
 try{state.currentDraft=holQuickAutoDraft(m)||null;r=simulateMatch(m)}
 catch(e){console.warn("스크림 자동 진행 실패",e)}
 finally{state.currentDraft=null}
 if(!r){delete CAL().CAL().plan[k];return null}
 return finish(k,pl,r);
}
// 밴픽 화면에서 닫으면(1세트 전) 스크림 시작을 취소한다. 계획은 남는다.
document.addEventListener("click",e=>{if(ctx&&e.target?.closest?.("#closeMatch")){const d=typeof activeDraft!=="undefined"?activeDraft:null;if(!d||d.match===ctx.m)ctx=null}},true);

if(typeof applyMatchResult==="function"){
 const base=applyMatchResult;
 applyMatchResult=function(r){
  if(ctx&&r&&(!r.opponent||r.opponent===ctx.m.opponent)){
   const c=ctx;ctx=null;
   try{matchBusy=false}catch(e){}
   state.currentDraft=null;
   let e=null;try{e=finish(c.k,c.pl,r)}catch(err){console.error("스크림 결과 반영 실패",err)}
   try{save()}catch(err){}
   if(e)setTimeout(()=>{try{toast(CAL().scrimText(e))}catch(err){}},120);
   try{renderDashboard()}catch(err){}
   try{CAL().paint()}catch(err){}
   return;
  }
  return base.apply(this,arguments);
 };
}
// 결과 화면: 스크림임을 표시하고 계속 버튼 문구를 바꾼다.
if(typeof showMatchResult==="function"){
 const base=showMatchResult;
 showMatchResult=function(m,r){
  const ret=base.apply(this,arguments);
  if(m?.scrim){try{const b=document.getElementById("resultContinue");if(b)b.textContent="스크림 마치기 →";document.getElementById("matchModal")?.classList.add("hol-is-scrim")}catch(e){}}
  else document.getElementById("matchModal")?.classList.remove("hol-is-scrim");
  return ret;
 };
}

/* 홈 '다음 경기' 카드: 공식 경기 전에 잡아 둔 스크림이 있으면 그걸 다음 일정으로 보여 준다. */
function homeCard(){
 try{
  if(typeof state==="undefined"||!state||state.phase>=4)return;
  const box=document.getElementById("nextMatch"),btn=document.getElementById("playMatch");if(!box||!btn)return;
  const H=CAL(),i=H.info();const ps=H.pendingScrim(i);
  box.classList.toggle("hol-next-scrim",!!ps);
  if(!ps){if(btn.dataset.scrim){delete btn.dataset.scrim;btn.textContent="경기 진행하기 →"}return}
  const esc=v=>typeof fmSafeText==="function"?fmSafeText(v):String(v??"");
  const today=H.key(i.today)===ps.k;
  box.innerHTML=`<div class="match-card hol-scrim-card"><div class="team-side">${teamBadgeMarkup(state.club)}<b>${esc(state.club)}</b><small>${esc(state.league)}</small></div><div class="versus">VS</div><div class="team-side">${teamBadgeMarkup(ps.partner)}<b>${esc(ps.partner)}</b><small>스크림 · ${H.BO_TXT[ps.bo]}</small></div></div>
   <div class="hol-scrim-next"><span class="hol-scrim-tag">SCRIM</span><b>${today?"오늘":H.fmt(ps.date)} 연습경기</b><small>공식 경기 ${H.fmt(i.next.date)} vs ${esc(i.next.opp||"미정")}</small></div>`;
  btn.textContent=today?"스크림 진행하기 →":`스크림까지 진행 (${ps.date.getMonth()+1}.${ps.date.getDate()}) →`;btn.dataset.scrim="1";
 }catch(e){console.warn("홈 스크림 카드 오류",e)}
}
if(typeof renderDashboard==="function"){const base=renderDashboard;renderDashboard=function(){const r=base.apply(this,arguments);homeCard();return r}}
window.HolScrim={start,quick,active:()=>ctx,homeCard};
})();
