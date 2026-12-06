/* 하루 단위 일정 진행 + 스크림 (2026-12-05 사용자 요청)
   - "일정 진행"(데스크톱: 우측 상단 버튼·스페이스바 / 모바일: 좌측 하단 버튼)을 누르면 날짜가 하루씩 넘어가다
     주요 일정(경기일, 직접 잡은 스크림)에서 멈춘다. 경기일에 한 번 더 누르면 경기 시작.
   - 경기 없는 날 스크림: 일정 탭에서 날짜별로 상대·연습 내용을 정한다. 다음 경기까지 최대 3회.
   - 감독 옵션 "스크림을 수석코치에게 위임": 경기 전 3일 동안 수석코치가 알아서 스크림을 잡고, 멈추지 않고 지나간다.
   - 2026-12-06: 직접 잡는 스크림은 3판 2선승/5판 3선승 연습경기(밴픽+경기). 진행은 scrim-match.js(window.HolScrim).
     잡아 둔 날에 멈추고, 버튼(일정 진행·홈 '다음 경기')을 누르면 연습경기가 열린다.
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
 for(const k of Object.keys(c.plan))if(parse(k)<today)delete c.plan[k];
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
 // 위임 스크림도 3판 2선승으로 치른 것으로 기록(세트마다 같은 확률)
 const pg=1/(1+Math.exp(-(power-pr)/6));let sw=0,sl=0;while(sw<2&&sl<2){if(Math.random()<pg)sw++;else sl++}
 const win=sw>sl;
 const stat=FL(focus)?.[1]||"tactics";
 const quality=clamp(.7+(Number(my[stat])-55)/40*.6,.6,1.3);
 const gain=Math.round((.08+(win?.04:0)+clamp((pr-power)/40,-.03,.05))*quality*1000)/1000;
 const p=prep(),C=window.HOL_COACH_C||{SCRIM_MAX:.4};
 p.value=Math.min(C.SCRIM_MAX,Math.round(((Number(p.value)||0)+gain)*1000)/1000);
 const entry={day:dayKey,partner,focus,win,gain,by,season:Y(),bo:3,score:`${sw}-${sl}`};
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
 if(c.plan[k])return {stop:true,pending:k};
 if(delegated()&&i.next&&i.daysLeft<=3&&scrimsBefore(i.next)<MAX_SCRIMS){const d=delegatePick(i.next);if(d.partner){const e=runScrim(k,d.partner,d.focus,"coach");return {stop:false,scrim:e}}}
 return null;
}
const BO_TXT={3:"3판 2선승",5:"5판 3선승"};
function planOf(k){const pl=CAL().plan[k];if(!pl)return null;return {partner:pl.partner,bo:pl.bo===5?5:3}}
// 오늘부터 다음 경기 전까지 잡아 둔 첫 스크림
function pendingScrim(i){i=i||info();if(!i?.next||i.matchDay)return null;const t=i.today,n=i.next.date;const ks=Object.keys(CAL().plan).filter(k=>{const d=parse(k);return d>=parse(key(t))&&d<n}).sort((a,b)=>parse(a)-parse(b));return ks[0]?{k:ks[0],date:parse(ks[0]),...planOf(ks[0])}:null}
function addPrep(gain){const p=prep(),C=window.HOL_COACH_C||{SCRIM_MAX:.4};p.value=Math.min(C.SCRIM_MAX,Math.round(((Number(p.value)||0)+gain)*1000)/1000);return p.value}
function record(entry){const c=CAL();c.log.unshift(entry);c.log=c.log.slice(0,30);delete c.plan[entry.day]}
// 잡아 둔 스크림 날까지 날짜를 넘긴다(그 사이 위임 스크림은 처리).
function advanceTo(k){let i=info(),g=0;while(i&&i.next&&!i.matchDay&&key(i.today)!==k&&g++<120){processDay(i,true);i=step()}return i}
function startScrim(k){if(window.HolScrim){window.HolScrim.start(k);return true}return false}
function step(){const c=CAL(),i=info();if(!i||!i.next||i.matchDay)return i;c.day=key(addDays(i.today,1));return info()}

/* ---------- 진행 ---------- */
let ticking=null;
function scrimText(e){if(e.kind==="match")return `연습경기 vs ${e.partner} · ${BO_TXT[e.bo]||""} ${e.score||""} ${e.win?"승":"패"} · 준비도 +${Math.round(e.gain*((window.HOL_COACH_C||{}).PCT_PER_POINT||3.9)*10)/10}%p${e.gtxt?` · ${e.gtxt}`:""}`;const g=window.HolIdentity?.scrimGainText(e);return `${FL(e.focus)?.[0]||"스크림"} vs ${e.partner} · ${e.score?`${e.score} ${e.win?"승":"패"}`:(e.win?"우세":"열세")} · 준비도 +${Math.round(e.gain*((window.HOL_COACH_C||{}).PCT_PER_POINT||3.9)*10)/10}%p${g?` · ${g}`:""}${e.by==="coach"?" (수석코치)":""}`}
function cont(){
 if(!has()||ticking)return;
 if(state.phase>=4){$("playMatch")?.click();return}
 const i=info();if(!i)return;
 if(!i.next){$("playMatch")?.click();return}
 if(i.matchDay){$("playMatch")?.click();return}
 // 오늘 잡아 둔 스크림이 있으면 연습경기를 연다
 if(CAL().plan[key(i.today)]){startScrim(key(i.today));return}
 const first=processDay(i);if(first?.scrim&&!first.stop)toast(scrimText(first.scrim));
 const ms=i.daysLeft>14?45:140;
 ticking=setInterval(()=>{
  const n=step();
  if(!n||!n.next){stop();return}
  if(n.matchDay){stop();toast(`${fmt(n.today)} 경기일 · vs ${n.next.opp||"상대 미정"}`);return}
  const r=processDay(n);
  if(r?.scrim&&!r.stop)toast(`${fmt(n.today)} ${scrimText(r.scrim)}`);
  if(r?.pending){stop();const pl=planOf(r.pending);toast(`${fmt(n.today)} 스크림 vs ${pl.partner} (${BO_TXT[pl.bo]}) · 버튼을 누르면 시작`);return}
  paint();
 },ms);
 paint();
}
function stop(){clearInterval(ticking);ticking=null;try{save()}catch(e){}paint()}
// 경기 버튼을 바로 눌러도 남은 날의 스크림(계획·위임)을 처리하고 경기일로 맞춘다.
// quick=true(경기결과 바로보기)면 잡아 둔 스크림도 자동 시뮬레이션으로 치른다.
function catchUp(quick){
 if(!has()||state.phase>=4)return;
 let i=info(),guard=0;
 while(i&&i.next&&!i.matchDay&&guard++<120){
  const k=key(i.today);
  if(CAL().plan[k]){if(quick&&window.HolScrim)window.HolScrim.quick(k);else delete CAL().plan[k]}
  processDay(i,true);i=step();
 }
}
// 홈 '경기 진행하기'를 눌렀는데 그 전에 잡아 둔 스크림이 있으면 스크림부터 연다.
document.addEventListener("click",e=>{
 const t=e.target?.closest?.("#playMatch,#quickMatch");if(!t||ticking||!has()||state.phase>=4)return;
 try{
  if(t.id==="playMatch"){const ps=pendingScrim();if(ps&&window.HolScrim){e.preventDefault();e.stopImmediatePropagation();advanceTo(ps.k);startScrim(ps.k);save();paint();return}catchUp(false)}
  else catchUp(true);
 }catch(err){console.warn(err)}
},true);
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
 const plan=planOf(key(i.today));
 if(plan&&!ticking)return {main:"스크림 시작",sub:`오늘 vs ${plan.partner} · ${BO_TXT[plan.bo]}`};
 return {main:ticking?"진행 중…":"일정 진행",sub:`경기 D-${i.daysLeft} · vs ${i.next.opp||"미정"}`};
}
function paint(){
 if(!has()){document.getElementById("holContinue")?.classList.add("hidden");return}
 const b=ensureButton(),i=info(),l=label(i);
 b.classList.toggle("hidden",!visible()||state.phase>=4&&!document.getElementById("dashboard"));
 b.classList.toggle("is-match",!!i?.matchDay||!!(i&&!ticking&&CAL().plan[key(i.today)]));b.classList.toggle("is-ticking",!!ticking);
 const html=`<span class="hcal-date">${i?fmt(i.today):""}</span><b>${l.main}<i aria-hidden="true">▶</i></b>${l.sub?`<small>${esc(l.sub)}</small>`:""}`;
 if(b.dataset.html!==html){b.innerHTML=html;b.dataset.html=html}
 b.setAttribute("aria-label",`${l.main}${i?", "+fmt(i.today):""}`);
 b.title="일정 진행 (스페이스바)";
 const panel=document.querySelector(".hcal-panel");if(panel)fillPanel(panel);
 // 홈 카드(다음 경기·최근/다음 일정)는 날짜·스크림 계획·진행 상태가 바뀔 때만 다시 그린다.
 // body class 변화(스크롤 시 quick-action-active 토글 등)마다 다시 그리면 로고 img가 새로 생겨 초성으로 깜빡였다.
 let sig="";try{const box=document.getElementById("nextMatch");sig=[i?key(i.today):"",ticking?1:0,state.phase,(state.results||[]).length,JSON.stringify(CAL().plan||{})].join("|");if(box&&box.firstElementChild!==lastHomeNode)sig+="|dom"}catch(e){}
 if(sig&&sig===lastHomeSig)return;
 lastHomeSig=sig;
 try{window.HolScrim?.homeCard()}catch(e){}
 lastHomeNode=document.getElementById("nextMatch")?.firstElementChild||null;
}
let lastHomeSig="",lastHomeNode=null;
document.addEventListener("keydown",e=>{
 if(e.code!=="Space"&&e.key!==" ")return;
 const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName)&&t.id!=="holContinue"))return;
 if(!visible())return;
 e.preventDefault();cont();
});

/* ---------- 일정 탭: 스크림 계획 ---------- */
/* 스크림 잡기: 날짜 칩 → 상대 로고 그리드 → 3판 2선승/5판 3선승 → 잡기 */
const ui={day:null,partner:null,bo:3};
const badge=t=>typeof teamBadgeMarkup==="function"?teamBadgeMarkup(t):"";
const shortName=t=>(typeof TEAM_BADGE_CODES!=="undefined"&&TEAM_BADGE_CODES[t])||String(t||"").replace(/[^A-Za-z0-9]/g,"").slice(0,4).toUpperCase()||String(t||"").slice(0,3);
function plannerHtml(i,days,list,used){
 const c=CAL(),ks=days.map(key);
 if(!ui.day||!ks.includes(ui.day))ui.day=ks.find(k=>!c.plan[k])||ks[0];
 if(!ui.partner||!list.some(x=>x.t===ui.partner))ui.partner=list[0]?.t||null;
 const pl=planOf(ui.day),d=parse(ui.day),isToday=ui.day===key(i.today);
 const chips=days.map(x=>{const k=key(x),p=planOf(k);return `<button type="button" class="hcal-dchip${k===ui.day?" sel":""}${p?" planned":""}" data-hcal-day="${k}" aria-pressed="${k===ui.day}"><b>${x.getMonth()+1}.${x.getDate()}</b><small>${WD[x.getDay()]}</small>${p?`<span class="hcal-dchip-team">${badge(p.partner)}</span>`:"<em>비어 있음</em>"}</button>`}).join("");
 const body=pl?`<div class="hcal-planned"><div class="hcal-planned-vs">${badge(state.club)}<span>vs</span>${badge(pl.partner)}</div><div class="hcal-planned-txt"><b>${esc(pl.partner)}</b><small>${fmt(d)} · ${BO_TXT[pl.bo]} 연습경기</small></div><div class="hcal-planned-act">${isToday?`<button type="button" data-hcal-start="${ui.day}">지금 시작 ▶</button>`:""}<button type="button" class="ghost" data-hcal-cancel="${ui.day}">취소</button></div></div>`
 :`<div class="hcal-teams" role="radiogroup" aria-label="스크림 상대">${list.map(x=>`<button type="button" class="hcal-team${x.t===ui.partner?" sel":""}" role="radio" aria-checked="${x.t===ui.partner}" data-hcal-team="${esc(x.t)}" title="${esc(x.t)}">${badge(x.t)}<b>${esc(shortName(x.t))}</b><small>${Math.round(x.r)}</small></button>`).join("")}</div>
  <div class="hcal-plan-row"><div class="hcal-bo" role="radiogroup" aria-label="스크림 형식">${[3,5].map(n=>`<button type="button" role="radio" aria-checked="${ui.bo===n}" class="${ui.bo===n?"sel":""}" data-hcal-bo="${n}">${BO_TXT[n]}</button>`).join("")}</div>
  <button type="button" class="hcal-plan-btn" data-hcal-plan="${ui.day}" ${used>=MAX_SCRIMS||!ui.partner?"disabled":""}>${d.getMonth()+1}.${d.getDate()} ${esc(ui.partner||"")} 스크림 잡기</button></div>`;
 const tac=window.HolIdentity?.tacticLabel?window.HolIdentity.tacticLabel(state.tactics):"";
 return `<div class="hcal-days"><div class="hcal-days-head">경기 없는 날 스크림 <small>${used}/${MAX_SCRIMS}회 · 잡아 둔 날에서 멈추고 밴픽부터 연습경기를 해요</small></div>
  <div class="hcal-dchips">${chips}</div>${body}
  <small class="hcal-plan-help">연습경기를 하면 경기 준비 전술(${esc(tac)})에 맞는 팀 숙련도와 그 경기에서 고른 챔피언 숙련도가 올라요.</small></div>`;
}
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
  ${days.length&&!del?plannerHtml(i,days,list,used):""}
  ${c.log.length?`<div class="hcal-log"><div class="hcal-days-head">최근 스크림</div>${c.log.filter(e=>e.season===Y()).slice(0,6).map(e=>`<div class="hcal-log-row ${e.win?"win":"loss"}"><small>${parse(e.day).getMonth()+1}.${parse(e.day).getDate()}</small>${badge(e.partner)}<em class="hcal-res">${e.score?esc(e.score)+" ":""}${e.win?"승":"패"}</em><span>${esc(scrimText(e))}</span></div>`).join("")}</div>`:""}`;
 panel.querySelector("[data-hcal-go]").onclick=()=>{$("dockOverlay")?.classList.add("hidden");cont()};
 const dl=panel.querySelector("[data-hcal-del]");if(dl)dl.onchange=()=>{const s=H().S();s.delegate.scrim=dl.checked;save();paint()};
 panel.querySelectorAll("[data-hcal-day]").forEach(b=>b.onclick=()=>{ui.day=b.dataset.hcalDay;paint()});
 panel.querySelectorAll("[data-hcal-team]").forEach(b=>b.onclick=()=>{ui.partner=b.dataset.hcalTeam;paint()});
 panel.querySelectorAll("[data-hcal-bo]").forEach(b=>b.onclick=()=>{ui.bo=Number(b.dataset.hcalBo);paint()});
 panel.querySelectorAll("[data-hcal-plan]").forEach(b=>b.onclick=()=>{const k=b.dataset.hcalPlan;if(!ui.partner)return;c.plan[k]={partner:ui.partner,bo:ui.bo===5?5:3};const nx=days.map(key).find(x=>!c.plan[x]&&x>k);ui.day=nx||k;save();paint();toast(`${fmt(parse(k))} 스크림 vs ${c.plan[k].partner} 잡음`)});
 panel.querySelectorAll("[data-hcal-cancel]").forEach(b=>b.onclick=()=>{delete c.plan[b.dataset.hcalCancel];save();paint()});
 panel.querySelectorAll("[data-hcal-start]").forEach(b=>b.onclick=()=>{const k=b.dataset.hcalStart;$("dockOverlay")?.classList.add("hidden");advanceTo(k);startScrim(k);save();paint()});
 markCalendar(i);
}
function markCalendar(i){
 const root=document.querySelector(".hol-sched");if(!root)return;const c=CAL();root.dataset.hcalMarked="1";
 root.querySelectorAll(".hcal-chip,.hcal-sel-scrim,.hcal-month-row").forEach(el=>el.remove());root.querySelectorAll(".hcal-today").forEach(el=>el.classList.remove("hcal-today"));
 const t=root.querySelector(`.hol-cal-cell[data-sched-day="${key(i.today)}"]`);t?.classList.add("hcal-today");
 const mark=(k,html,cls)=>{const cell=root.querySelector(`.hol-cal-cell[data-sched-day="${k}"]`);if(!cell)return;cell.disabled=false;cell.classList.add("has","hcal-has-scrim");cell.insertAdjacentHTML("beforeend",`<span class="hcal-chip ${cls}">${html}</span>`)};
 for(const k of Object.keys(c.plan)){const pl=planOf(k);mark(k,`<b>${esc(shortName(pl.partner))}</b><i>스크림</i>`,"plan")}
 const logs=c.log.filter(x=>x.season===Y());
 for(const e of logs){if(c.plan[e.day])continue;mark(e.day,`<b>${esc(shortName(e.partner))}</b><i>${e.score?esc(e.score)+" ":""}${e.win?"승":"패"}</i>`,`done ${e.win?"win":"loss"}${e.by==="coach"?" coach":""}`)}
 const lg=root.querySelector(".hol-cal-legend");if(lg&&!lg.querySelector(".hcal-lg"))lg.insertAdjacentHTML("beforeend",'<span class="hcal-lg">스크림</span>');
 // 'n월 일정' 목록에도 스크림(직접·위임)을 날짜 순서로 끼워 넣는다.
 const vm=window.holSchedView?.m,boxes=root.querySelectorAll(".hol-sched-side .hol-sched-box"),mbox=boxes[1];
 if(mbox&&Number.isInteger(vm)){
  const items=[...Object.keys(c.plan).map(k=>({k,pl:planOf(k)})),...logs.filter(e=>!c.plan[e.day]).map(e=>({k:e.day,e}))].filter(x=>parse(x.k).getMonth()===vm).sort((a,b)=>parse(a.k)-parse(b.k));
  for(const x of items){
   const d=parse(x.k),p=x.pl,e=x.e,partner=p?p.partner:e.partner;
   const res=p?'<span class="hcal-mr">스크림 예정</span>':`<span class="hcal-mr ${e.win?"win":"loss"}">${e.score?esc(e.score)+" ":""}${e.win?"승":"패"}</span>`;
   const sub=p?`스크림 · ${BO_TXT[p.bo]} 연습경기`:e.kind==="match"?`스크림 · ${BO_TXT[e.bo]||""} 연습경기`:`${e.by==="coach"?"위임 스크림":"스크림"} · ${FL(e.focus)?.[0]||"연습"}`;
   const html=`<div class="hcal-month-row hcal-sel-scrim-row" data-hcal-row="${x.k}"><span class="hcal-md"><b>${d.getMonth()+1}.${d.getDate()}</b><small>${WD[d.getDay()]}</small></span><span class="hcal-mm"><small>${esc(sub)}</small><span>${badge(partner)}vs ${esc(partner)}</span></span>${res}</div>`;
   const after=[...mbox.querySelectorAll("[data-sched-day],[data-hcal-row]")].find(r=>parse(r.dataset.schedDay||r.dataset.hcalRow)>d);
   mbox.querySelector(".hol-sched-empty")?.remove();
   if(after)after.insertAdjacentHTML("beforebegin",html);else mbox.insertAdjacentHTML("beforeend",html);
  }
 }
 // 선택한 날이 스크림 날이면 '선택한 날' 칸에 스크림 내용도 보여 준다.
 const sel=window.holSchedSel,box=root.querySelector(".hol-sched-side .hol-sched-box");
 if(sel&&box){
  const pl=planOf(sel),done=logs.filter(e=>e.day===sel);
  const rows=[...(pl?[`<div class="hcal-sel-scrim"><span>${badge(pl.partner)}<b>스크림 vs ${esc(pl.partner)}</b></span><small>${BO_TXT[pl.bo]} 연습경기 · 예정</small></div>`]:[]),...done.map(e=>`<div class="hcal-sel-scrim"><span>${badge(e.partner)}<b>스크림 vs ${esc(e.partner)}</b></span><small>${esc(scrimText(e))}</small></div>`)];
  if(rows.length){box.querySelector(".hol-sched-empty")?.remove();box.insertAdjacentHTML("beforeend",rows.join(""))}
 }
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
window.HolCalendar={info,cont,paint,runScrim,catchUp,planOf,pendingScrim,addPrep,record,advanceTo,prep,partners,scrimText,fmt,parse,key,BO_TXT,CAL,badge,shortName};
})();
