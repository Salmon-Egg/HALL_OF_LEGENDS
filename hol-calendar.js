/* 하루 단위 일정 진행 + 스크림 (2026-12-05 사용자 요청)
   - "일정 진행"(데스크톱: 우측 상단 버튼·스페이스바 / 모바일: 좌측 하단 버튼)을 누르면 날짜가 하루씩 넘어가다
     주요 일정(경기일, 직접 잡은 스크림)에서 멈춘다. 경기일에 한 번 더 누르면 경기 시작.
   - 경기 없는 날 스크림: 일정 탭에서 날짜별로 상대·연습 내용을 정한다. 다음 경기까지 최대 3회.
   - 감독 옵션 "스크림을 수석코치에게 위임": 경기 전 3일 동안 수석코치가 알아서 스크림을 잡고, 멈추지 않고 지나간다.
   - 스크림 준비도는 다음 경기에만 쓰이고(최대 HOL_COACH_C.SCRIM_MAX 점 ≈ +2%p) 경기가 끝나면 0으로. */
(function(){
"use strict";
const H=()=>window.HolCoach;
const esc=v=>typeof fmSafeText==="function"?fmSafeText(v):String(v??"");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const WD=["일","월","화","수","목","금","토"];
const FOCUS={draft:["밴픽 연습","draft"],champ:["챔피언 연습","dev"],teamfight:["한타 연습","tactics"],late:["후반 운영 연습","tactics"],snowball:["스노우볼 연습","tactics"]};
// 옛 저장의 연습 이름(표시용)
const FOCUS_OLD={lane:["라인전 연습","dev"],macro:["운영·한타 연습","tactics"]};
const FL=f=>FOCUS[f]||FOCUS_OLD[f];
const MAX_SCRIMS=3;
const has=()=>{try{return typeof state!=="undefined"&&state&&Array.isArray(state.roster)}catch(e){return false}};
const Y=()=>Number(state?.season)||2027;
const key=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const parse=k=>{const [y,m,d]=String(k).split("-").map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const fmt=d=>`${d.getMonth()+1}월 ${d.getDate()}일 (${WD[d.getDay()]})`;
const dayDiff=(a,b)=>Math.round((parse(key(b))-parse(key(a)))/864e5);

function CAL(){const c=state.calendar=state.calendar||{};c.plan=c.plan||{};c.log=Array.isArray(c.log)?c.log:[];return c}
function events(){try{return typeof holScheduleEvents==="function"?holScheduleEvents():[]}catch(e){return []}}
function info(){
 if(!has())return null;
 const ev=events(),next=state.phase<4?(ev.find(e=>e.status==="next")||null):null;
 const done=ev.filter(e=>e.status==="done");
 const lower=done.length?addDays(done.at(-1).date,1):new Date(Y(),0,10);
 const c=CAL();
 let today=c.day?parse(c.day):lower;
 if(c.season!==Y())today=lower;
 if(today<lower)today=lower;
 if(next&&today>next.date)today=new Date(next.date);
 c.day=key(today);c.season=Y();
 return {ev,next,today,matchDay:!!(next&&key(today)===key(next.date)),daysLeft:next?dayDiff(today,next.date):null};
}
function prep(){const s=H()?.S();if(!s)return {value:0};s.prep=s.prep||{value:0};return s.prep}

/* ---------- 스크림 ---------- */
function partners(nextOpp){
 const league=(typeof OPPONENTS!=="undefined"&&OPPONENTS[state.league])||[];
 const rate=t=>{try{return Number(teamRating(t))||80}catch(e){return 80}};
 const local=league.filter(t=>t!==state.club&&t!==nextOpp);
 const foreign=(typeof GLOBAL_OPPONENTS!=="undefined"?GLOBAL_OPPONENTS:[]).filter(t=>!league.includes(t)&&t!==state.club&&t!==nextOpp).sort((a,b)=>rate(b)-rate(a)).slice(0,6);
 return [...local,...foreign].map(t=>({t,r:rate(t)}));
}
function runScrim(dayKey,partner,focus,by){
 const H_=H(),my=H_.myValues(false);
 let power=85;try{power=Number(teamPower())||85}catch(e){}
 let pr=82;try{pr=Number(teamRating(partner))||82}catch(e){}
 const win=Math.random()<1/(1+Math.exp(-(power-pr)/4));
 const stat=FL(focus)?.[1]||"tactics";
 const quality=clamp(.7+(Number(my[stat])-55)/40*.6,.6,1.3);
 const gain=Math.round((.08+(win?.04:0)+clamp((pr-power)/40,-.03,.05))*quality*1000)/1000;
 const p=prep(),C=window.HOL_COACH_C||{SCRIM_MAX:.4};
 p.value=Math.min(C.SCRIM_MAX,Math.round(((Number(p.value)||0)+gain)*1000)/1000);
 const entry={day:dayKey,partner,focus,win,gain,by,season:Y()};
 try{window.HolIdentity?.onScrim(entry,quality)}catch(e){console.warn("팀 숙련도 스크림 실패",e)}
 const c=CAL();c.log.unshift(entry);c.log=c.log.slice(0,30);delete c.plan[dayKey];
 return entry;
}
function scrimsBefore(next){const c=CAL();if(!next)return 0;const from=addDays(next.date,-7);return c.log.filter(x=>x.season===Y()&&parse(x.day)>=from&&parse(x.day)<next.date).length}
function delegatePick(next){
 const s=H().S(),head=s.staff.head;const list=partners(next?.opp);
 let power=85;try{power=Number(teamPower())||85}catch(e){}
 const good=list.filter(x=>x.r>=power-6).sort((a,b)=>b.r-a.r).slice(0,3);
 const pick=good.length?good[(CAL().log.length)%good.length]:list[0];
 const focus=window.HolIdentity?window.HolIdentity.coachFocus(head,scrimsBefore(next)):(head?.spec==="draft"||head?.spec==="analysis"?"draft":head?.spec==="dev"?"champ":"teamfight");
 return {partner:pick?.t,focus};
}
function delegated(){const s=H()?.S();return !!(s&&s.delegate?.scrim&&s.staff?.head)}
// 그 날 할 일 처리. 반환: 멈춰야 하면 결과 객체
function processDay(i,silent){
 const c=CAL(),k=key(i.today);
 if(i.matchDay)return null;
 if(c.plan[k]){const pl=c.plan[k];const e=runScrim(k,pl.partner,pl.focus,"me");return {stop:true,scrim:e}}
 if(delegated()&&i.next&&i.daysLeft<=3&&scrimsBefore(i.next)<MAX_SCRIMS){const d=delegatePick(i.next);if(d.partner){const e=runScrim(k,d.partner,d.focus,"coach");return {stop:false,scrim:e}}}
 return null;
}
function step(){const c=CAL(),i=info();if(!i||!i.next||i.matchDay)return i;c.day=key(addDays(i.today,1));return info()}

/* ---------- 진행 ---------- */
let ticking=null;
function scrimText(e){const g=window.HolIdentity?.scrimGainText(e);return `${FL(e.focus)?.[0]||"스크림"} vs ${e.partner} · ${e.win?"우세":"열세"} · 준비도 +${Math.round(e.gain*((window.HOL_COACH_C||{}).PCT_PER_POINT||3.9)*10)/10}%p${g?` · ${g}`:""}${e.by==="coach"?" (수석코치)":""}`}
function cont(){
 if(!has()||ticking)return;
 if(state.phase>=4){$("playMatch")?.click();return}
 const i=info();if(!i)return;
 if(!i.next){$("playMatch")?.click();return}
 if(i.matchDay){$("playMatch")?.click();return}
 // 오늘 할 일이 남아 있으면(스크림 계획) 먼저 처리
 const first=processDay(i);if(first?.stop){toast(scrimText(first.scrim));save();paint();return}
 const ms=i.daysLeft>14?45:140;
 ticking=setInterval(()=>{
  const n=step();
  if(!n||!n.next){stop();return}
  if(n.matchDay){stop();toast(`${fmt(n.today)} 경기일 · vs ${n.next.opp||"상대 미정"}`);return}
  const r=processDay(n);
  if(r?.scrim&&!r.stop)toast(`${fmt(n.today)} ${scrimText(r.scrim)}`);
  if(r?.stop){stop();toast(`${fmt(n.today)} ${scrimText(r.scrim)}`);return}
  paint();
 },ms);
 paint();
}
function stop(){clearInterval(ticking);ticking=null;try{save()}catch(e){}paint()}
// 경기 버튼을 바로 눌러도 남은 날의 스크림(계획·위임)을 처리하고 경기일로 맞춘다.
function catchUp(){
 if(!has()||state.phase>=4)return;
 let i=info(),guard=0;
 while(i&&i.next&&!i.matchDay&&guard++<120){processDay(i,true);i=step()}
}
["playMatch","quickMatch"].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("click",()=>{try{if(!ticking)catchUp()}catch(e){console.warn(e)}},true)});
// 경기가 끝나면 스크림 준비도는 사라진다.
if(typeof applyMatchResult==="function"){
 const base=applyMatchResult;
 applyMatchResult=function(){const r=base.apply(this,arguments);try{const p=prep();p.value=0;save();paint()}catch(e){}return r};
}

/* ---------- 버튼 ---------- */
function ensureButton(){
 let b=document.getElementById("holContinue");
 if(!b){b=document.createElement("button");b.id="holContinue";b.type="button";b.className="hcal-continue";b.onclick=cont;document.body.appendChild(b)}
 return b;
}
function visible(){
 const dash=document.getElementById("dashboard");
 const over=["matchOverlay","dockOverlay"].some(id=>{const el=document.getElementById(id);return el&&!el.classList.contains("hidden")});
 // 스토브리그(홈에 스토브 화면이 붙어 있을 때)에는 숨긴다: 이미 시즌 결산이 끝났고 "다음 시즌 시작" 버튼이 따로 있다.
 const stove=document.getElementById("stoveHomeMount");const inStoveView=!!(stove&&!stove.classList.contains("hidden")&&stove.children.length);
 return has()&&dash&&!dash.classList.contains("hidden")&&!over&&!inStoveView&&!document.body.classList.contains("hol-more-open");
}
function label(i){
 if(state.phase>=4)return {main:"시즌 결산",sub:"스토브리그로"};
 if(!i?.next)return {main:"일정 진행",sub:""};
 if(i.matchDay)return {main:"경기 시작",sub:`오늘 vs ${i.next.opp||"미정"}`};
 const plan=CAL().plan[key(i.today)];
 return {main:ticking?"진행 중…":"일정 진행",sub:plan?`오늘 스크림 vs ${plan.partner}`:`경기 D-${i.daysLeft} · vs ${i.next.opp||"미정"}`};
}
function paint(){
 if(!has()){document.getElementById("holContinue")?.classList.add("hidden");return}
 const b=ensureButton(),i=info(),l=label(i);
 b.classList.toggle("hidden",!visible()||state.phase>=4&&!document.getElementById("dashboard"));
 b.classList.toggle("is-match",!!i?.matchDay);b.classList.toggle("is-ticking",!!ticking);
 b.innerHTML=`<span class="hcal-date">${i?fmt(i.today):""}</span><b>${l.main}<i aria-hidden="true">▶</i></b>${l.sub?`<small>${esc(l.sub)}</small>`:""}`;
 b.setAttribute("aria-label",`${l.main}${i?", "+fmt(i.today):""}`);
 b.title="일정 진행 (스페이스바)";
 const panel=document.querySelector(".hcal-panel");if(panel)fillPanel(panel);
}
document.addEventListener("keydown",e=>{
 if(e.code!=="Space"&&e.key!==" ")return;
 const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName)&&t.id!=="holContinue"))return;
 if(!visible())return;
 e.preventDefault();cont();
});

/* ---------- 일정 탭: 스크림 계획 ---------- */
function fillPanel(panel){
 const i=info();if(!i){panel.innerHTML="";return}
 const c=CAL(),p=prep(),C=window.HOL_COACH_C||{SCRIM_MAX:.4};
 const days=[];if(i.next&&!i.matchDay){for(let d=new Date(i.today);d<i.next.date&&days.length<7;d=addDays(d,1))days.push(new Date(d))}
 const used=scrimsBefore(i.next)+Object.keys(c.plan).filter(k=>days.some(d=>key(d)===k)).length;
 const list=i.next?partners(i.next.opp):[];
 const del=delegated();
 const PP=(window.HOL_COACH_C||{}).PCT_PER_POINT||3.9;const pct=Math.round(p.value*PP*10)/10;
 panel.innerHTML=`<div class="hcal-head"><div><small>오늘</small><b>${fmt(i.today)}</b><span>${i.next?(i.matchDay?`경기일 · vs ${esc(i.next.opp||"미정")}`:`다음 경기 D-${i.daysLeft} · vs ${esc(i.next.opp||"미정")}`):"남은 경기 없음"}</span></div>
  <button type="button" class="hcal-go" data-hcal-go>${i.matchDay?"경기 시작 ▶":"일정 진행 ▶"}</button></div>
  <div class="hcal-prep"><span>스크림 준비도</span><i><b style="width:${clamp(p.value/C.SCRIM_MAX*100,0,100)}%"></b></i><em>+${pct}%p</em><small>다음 경기에만 적용 · 최대 +${Math.round(C.SCRIM_MAX*PP*10)/10}%p</small></div>
  ${window.HolIdentity?window.HolIdentity.cardHtml(false):""}
  <label class="hcal-del"><input type="checkbox" data-hcal-del ${del?"checked":""} ${H().S()?.staff?.head?"":"disabled"}><span>스크림을 수석코치에게 위임${H().S()?.staff?.head?" (경기 전 3일, 멈추지 않고 진행)":" — 코칭스태프 탭에서 수석코치를 먼저 영입하세요"}</span></label>
  ${days.length&&!del?`<div class="hcal-days"><div class="hcal-days-head">경기 없는 날 스크림 <small>${used}/${MAX_SCRIMS}회 · 잡아 둔 날에서 진행이 멈춰요</small></div>${days.map(d=>{const k=key(d),pl=c.plan[k];return `<div class="hcal-day${pl?" planned":""}"><span class="hcal-day-date"><b>${d.getMonth()+1}.${d.getDate()}</b><small>${WD[d.getDay()]}</small></span>${pl?`<span class="hcal-day-plan">${esc(FL(pl.focus)?.[0]||"스크림")} vs ${esc(pl.partner)}</span><button type="button" class="ghost" data-hcal-cancel="${k}">취소</button>`:`<select data-hcal-partner="${k}" aria-label="${d.getMonth()+1}월 ${d.getDate()}일 스크림 상대">${list.map(x=>`<option value="${esc(x.t)}">${esc(x.t)} (${Math.round(x.r)})</option>`).join("")}</select><select data-hcal-focus="${k}" aria-label="연습 내용">${Object.entries(FOCUS).map(([f,v])=>`<option value="${f}">${v[0]}</option>`).join("")}</select><button type="button" data-hcal-plan="${k}" ${used>=MAX_SCRIMS?"disabled":""}>잡기</button>`}</div>`}).join("")}</div>`:""}
  ${c.log.length?`<div class="hcal-log"><div class="hcal-days-head">최근 스크림</div>${c.log.slice(0,4).map(e=>`<div><small>${parse(e.day).getMonth()+1}.${parse(e.day).getDate()}</small><span>${esc(scrimText(e))}</span></div>`).join("")}</div>`:""}`;
 panel.querySelector("[data-hcal-go]").onclick=()=>{$("dockOverlay")?.classList.add("hidden");cont()};
 const dl=panel.querySelector("[data-hcal-del]");if(dl)dl.onchange=()=>{const s=H().S();s.delegate.scrim=dl.checked;save();paint()};
 panel.querySelectorAll("[data-hcal-plan]").forEach(b=>b.onclick=()=>{const k=b.dataset.hcalPlan;c.plan[k]={partner:panel.querySelector(`[data-hcal-partner="${k}"]`).value,focus:panel.querySelector(`[data-hcal-focus="${k}"]`).value};save();paint()});
 panel.querySelectorAll("[data-hcal-cancel]").forEach(b=>b.onclick=()=>{delete c.plan[b.dataset.hcalCancel];save();paint()});
 markCalendar(i);
}
function markCalendar(i){
 const root=document.querySelector(".hol-sched");if(!root)return;const c=CAL();root.dataset.hcalMarked="1";
 root.querySelectorAll(".hcal-chip,.hcal-today").forEach(el=>el.classList.contains("hcal-chip")?el.remove():el.classList.remove("hcal-today"));
 const t=root.querySelector(`.hol-cal-cell[data-sched-day="${key(i.today)}"]`);t?.classList.add("hcal-today");
 for(const k of Object.keys(c.plan)){const cell=root.querySelector(`.hol-cal-cell[data-sched-day="${k}"]`);if(cell)cell.insertAdjacentHTML("beforeend",'<span class="hcal-chip">스크림</span>')}
 for(const e of c.log.filter(x=>x.season===Y())){const cell=root.querySelector(`.hol-cal-cell[data-sched-day="${e.day}"]`);if(cell&&!cell.querySelector(".hcal-chip"))cell.insertAdjacentHTML("beforeend",`<span class="hcal-chip done">${e.win?"스크림 ○":"스크림 ✕"}</span>`)}
}
function injectSchedule(){
 const body=document.getElementById("dockBody"),sched=body?.querySelector(".hol-sched");if(!sched)return;
 let panel=body.querySelector(".hcal-panel");
 if(!panel){panel=document.createElement("section");panel.className="hcal-panel";sched.parentNode.insertBefore(panel,sched)}
 fillPanel(panel);
}
if(typeof openDock==="function"){
 const base=openDock;
 openDock=function(tab){const r=base.apply(this,arguments);if(tab==="schedule"){try{injectSchedule()}catch(e){console.warn("스크림 패널 오류",e)}}paint();return r};
}
// 일정 탭 달력이 다시 그려질 때(월 이동 등) 표시를 다시 단다.
function watch(){
 const body=document.getElementById("dockBody");if(!body)return;
 new MutationObserver(()=>{if(body.querySelector(".hol-sched")&&!body.querySelector(".hcal-panel"))injectSchedule();else if(body.querySelector(".hol-sched:not([data-hcal-marked])")){try{const i=info();if(i)markCalendar(i)}catch(e){}}}).observe(body,{childList:true,subtree:true});
 for(const id of ["dashboard","dockOverlay","matchOverlay","stoveHomeMount"]){const el=document.getElementById(id);if(el)new MutationObserver(paint).observe(el,{attributes:true,attributeFilter:["class"]})}
 new MutationObserver(paint).observe(document.body,{attributes:true,attributeFilter:["class"]});
}
if(typeof renderDashboard==="function"){const base=renderDashboard;renderDashboard=function(){const r=base.apply(this,arguments);try{paint()}catch(e){}return r}}
function init(){watch();paint()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
window.HolCalendar={info,cont,paint,runScrim,catchUp};
})();
