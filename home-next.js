/* 홈 '다음 경기' 카드 정리 (2026-12-06 사용자 요청, FM 모바일 홈 참고)
   - 경기 없는 날: '경기 진행하기' 버튼을 숨기고 진행은 '일정 진행'(우측 상단/모바일 좌측 하단) 하나로.
     다음 경기 카드는 날짜·D-day·상대 로고·대회·상대 성적·맞대결·감독·최근 전적을 보여 주는 정보 카드.
   - 경기 당일(일정 진행이 경기일에서 멈춤): 카드가 '오늘 경기'로 바뀌고 '경기 진행하기'·'경기결과 바로보기'가 나온다.
   - 스크림 당일: scrim-match.js 카드 + '스크림 진행하기'. 앞으로 잡힌 스크림만 있으면 버튼은 숨김.
   - 최근 3경기·다음 경기 일정은 글자가 잘리지 않게 날짜·로고·팀 이름 한 줄씩 목록으로. */
(function(){
"use strict";
const esc=v=>typeof fmSafeText==="function"?fmSafeText(v):String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const WD=["일","월","화","수","목","금","토"];
const md=d=>`${d.getMonth()+1}.${d.getDate()}`;
const badge=t=>typeof teamBadgeMarkup==="function"?teamBadgeMarkup(t):"";
const has=()=>{try{return typeof state!=="undefined"&&state&&Array.isArray(state.roster)}catch(e){return false}};
const Cal=()=>window.HolCalendar;
function events(){try{return typeof holScheduleEvents==="function"?holScheduleEvents():[]}catch(e){return []}}

function oppFacts(opp){
 const out=[];
 // 상대 시즌 성적(정규시즌 순위표에 있으면)
 try{
  const t=Array.isArray(state.leagueTable)?state.leagueTable:[];
  const sorted=[...t].sort((a,b)=>b.w-a.w||a.l-b.l),row=sorted.find(x=>x.n===opp);
  if(row)out.push(["상대 성적",`${sorted.indexOf(row)+1}위 · ${row.w}승 ${row.l}패`]);
 }catch(e){}
 const h2h=(state.results||[]).filter(r=>r&&r.opponent===opp);
 out.push(["맞대결",h2h.length?`${h2h.filter(r=>r.win).length}승 ${h2h.filter(r=>!r.win).length}패`:"첫 대결"]);
 try{const head=window.HolCoach?.aiStaff?.(opp)?.head;if(head?.ign)out.push(["감독",head.ign])}catch(e){}
 try{const H=window.HolIdentity;if(H?.aiIdentity&&H?.idOf){const a=H.aiIdentity(opp);const id=H.idOf(a.ops,a.draft);if(id?.name)out.push(["팀 색깔",id.name])}}catch(e){}
 return out;
}
function formChips(){
 const rows=(state.results||[]).slice(-5);
 if(!rows.length)return `<span class="hn-form-empty">아직 경기 없음</span>`;
 return rows.map(r=>`<i class="${r.win?"w":"l"}" title="vs ${esc(r.opponent)} ${esc(r.score||"")}">${r.win?"승":"패"}</i>`).join("");
}
function cardHtml(i,m,today){
 const opp=m.opponent,date=i.next.date;
 const facts=oppFacts(opp).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
 return `<div class="hn-card${today?" is-today":""}">
  <div class="hn-head"><span class="hn-when">${today?"오늘 경기":`${date.getMonth()+1}월 ${date.getDate()}일 (${WD[date.getDay()]})`}</span><span class="hn-dday">${today?"MATCH DAY":`D-${i.daysLeft}`}</span></div>
  <div class="hn-body">
   <div class="hn-crest">${badge(opp)}</div>
   <div class="hn-info">
    <b class="hn-opp">${esc(opp)}</b>
    <small class="hn-label">${esc(m.label||"리그 경기")} · BO${m.bo||1}</small>
   </div>
  </div>
  <dl class="hn-facts">${facts}</dl>
  <div class="hn-form"><span>우리 최근 전적</span><div>${formChips()}</div></div>
  ${today?"":`<p class="hn-hint"><b>일정 진행</b>으로 경기일까지 넘기면 여기서 경기를 시작해요.</p>`}
 </div>`;
}

function refresh(){
 try{
  if(!has())return;
  const panel=document.querySelector(".dashboard-next-match-panel"),box=document.getElementById("nextMatch"),btn=document.getElementById("playMatch");
  if(!panel||!box||!btn)return;
  const C=Cal();
  if(state.phase>=4||!C){panel.dataset.homeMode="end";btn.classList.remove("hidden");return}
  const i=C.info();
  if(!i||!i.next){panel.dataset.homeMode="match";btn.classList.remove("hidden");return}
  const ps=C.pendingScrim(i),scrimToday=!!(ps&&C.key(i.today)===ps.k);
  let mode=i.matchDay?"match":scrimToday?"scrim":"wait";
  panel.dataset.homeMode=mode;
  // display:none이 아니라 hidden 클래스로 숨겨야 하단 빠른 버튼(quickActionDock)도 같이 사라진다.
  btn.classList.toggle("hidden",mode==="wait");
  panel.classList.toggle("hn-has-scrim",!!ps);
  // 앞으로 잡힌 스크림이 있으면 scrim-match.js 카드를 그대로 쓰고, 아니면 정보 카드.
  if(!ps){
   let m=null;try{m=makeMatch()}catch(e){}
   if(m?.opponent)box.innerHTML=cardHtml(i,m,i.matchDay);
   if(!btn.dataset.scrim)btn.textContent="경기 진행하기 →";
  }else if(!scrimToday&&!box.querySelector(".hn-hint")){
   box.insertAdjacentHTML("beforeend",`<p class="hn-hint">스크림 날까지 <b>일정 진행</b>으로 날짜를 넘기세요.</p>`);
  }
 }catch(e){console.warn("홈 다음 경기 카드 오류",e)}
}

/* ---------- 최근 3경기 · 다음 경기 일정 ---------- */
function overview(){
 try{
  if(!has())return;
  const recent=document.getElementById("recentMatchCards"),upcoming=document.getElementById("upcomingMatchCards");
  const ev=events();if(!ev.length)return;
  const row=(e,right,cls)=>`<article class="hn-row ${cls||""}"><span class="hn-row-date">${md(e.date)}<small>${WD[e.date.getDay()]}</small></span><span class="hn-row-crest">${badge(e.opp)}</span><span class="hn-row-main"><b>${esc(e.opp)}</b><small>${esc(String(e.label||"").replace(" 정규시즌 "," ").replace("플레이오프","PO"))}${e.bo>1?` · BO${e.bo}`:""}</small></span>${right}</article>`;
  if(recent){
   const done=ev.filter(e=>e.status==="done"&&e.opp).slice(-3).reverse();
   if(done.length)recent.innerHTML=`<div class="hn-list">${done.map(e=>row(e,`<span class="hn-row-res ${e.win?"w":"l"}"><b>${esc(e.score||"—")}</b><small>${e.win?"WIN":"LOSS"}</small></span>`,e.win?"is-win":"is-loss")).join("")}</div>`;
  }
  if(upcoming&&state.phase<4){
   const next=ev.filter(e=>(e.status==="next"||e.status==="upcoming")&&e.opp).slice(0,3);
   let today=null;try{today=Cal()?.info()?.today||null}catch(e){}
   if(next.length)upcoming.innerHTML=`<div class="hn-list">${next.map((e,k)=>{const d=today?Math.round((Cal().parse(Cal().key(e.date))-Cal().parse(Cal().key(today)))/864e5):null;return row(e,`<span class="hn-row-res is-next"><b>${d===0?"오늘":d!=null&&d>0?`D-${d}`:""}</b><small>${k===0?"NEXT":"예정"}</small></span>`,k===0?"is-next":"")}).join("")}</div>`;
  }
 }catch(e){console.warn("홈 경기 목록 오류",e)}
}

if(typeof renderDashboard==="function"){const base=renderDashboard;renderDashboard=function(){const r=base.apply(this,arguments);overview();refresh();return r}}
// 일정 진행으로 날짜가 바뀌면 hol-calendar.js paint() → HolScrim.homeCard()가 불린다. 그 뒤에 카드를 다시 맞춘다.
if(window.HolScrim){const base=window.HolScrim.homeCard;window.HolScrim.homeCard=function(){const r=base?.apply(this,arguments);refresh();overview();return r}}
window.HolHomeNext={refresh,overview};
})();

/* 팀 로고 깜빡임 방지 (2026-12-06): 로고는 onload 때 .has-logo가 붙어야 보이므로(그 전엔 초성),
   카드를 다시 그릴 때마다 캐시된 로고도 잠깐 초성으로 번쩍였다. 한 번 뜬 로고는 기억해 두고
   다시 그릴 때 처음부터 has-logo + 성공했던 주소로 내보낸다. teamBadgeMarkup 최종 재정의 뒤(이 파일)에서 감싼다. */
(function(){
"use strict";
if(typeof teamBadgeMarkup!=="function")return;
const ok=new Map();
const keyOf=img=>img.getAttribute("data-logo-sources")||img.getAttribute("src")||"";
document.addEventListener("load",e=>{const img=e.target;if(img&&img.tagName==="IMG"&&img.classList.contains("crest-logo")&&img.naturalWidth>0){const k=keyOf(img);if(k)ok.set(k,{src:img.getAttribute("src"),i:img.getAttribute("data-logo-index")})}},true);
const tpl=document.createElement("template");
const base=teamBadgeMarkup;
teamBadgeMarkup=function(){
 const html=base.apply(this,arguments);
 if(!ok.size||typeof html!=="string"||html.indexOf("crest-logo")<0)return html;
 try{
  tpl.innerHTML=html;const crest=tpl.content.querySelector(".team-crest"),img=crest&&crest.querySelector("img.crest-logo");
  const hit=img&&ok.get(keyOf(img));if(!hit)return html;
  img.setAttribute("src",hit.src);if(hit.i!=null)img.setAttribute("data-logo-index",hit.i);img.setAttribute("decoding","sync");
  crest.classList.add("has-logo");
  return tpl.innerHTML;
 }catch(e){return html}
};
})();
