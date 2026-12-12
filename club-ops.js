/* 구단 시설 투자 + 팬·굿즈 수익 (2026-12-12)
   - 시설(훈련장·분석실·숙소)은 0~3단계. 업그레이드 비용은 보유 자금에서 바로 빠지고, 단계별 유지비는 시즌 정산 때 지출.
     한 시설은 한 시즌에 한 단계만 올릴 수 있다(공사 기간).
     · 훈련장: 시즌 정산 성장 훈련 효과 HOL_TRAINING_GAIN(.5)에 단계당 +.06 (3단계 .68, 젊은 선수일수록 체감).
     · 분석실: 스크림으로 오르는 팀 색깔(밴픽 데이터·운영 숙련도) 성장 단계당 +10%.
     · 숙소: 경기 컨디션 보정 단계당 +.08점(3단계 .24점 ≈ +0.9%p). 최상 드래프트 승률 약 70%를 크게 흔들지 않게 작게 잡음.
   - 팬(만 명): 시작값은 구단 명성·전력으로 정하고, 시즌 정산 때 승률·우승·구단 명성으로 증감.
     팀 색깔이 뚜렷하면(최고 운영 숙련도 65↑) +10%, 감독 명성 70↑이면 +5% (늘어날 때만).
     굿즈 매출 = 팬×0.14 + 승수×0.2(최대 6)억. 팬이 많으면 구단 명성(스폰서 슬롯 조건)에 −2~+4.
   저장: state.clubOps{fac:{training,analysis,dorm}, built:{key:시즌}, fans, fanLog[]} */
(function(){
"use strict";
const FAC=[
 {key:"training",name:"훈련장",icon:"🏋",effect:"선수 성장",desc:lv=>lv?`시즌 성장 훈련 효과 +${Math.round(lv*.06/.5*100)}%`:"기본 훈련 효과"},
 {key:"analysis",name:"분석실",icon:"📊",effect:"스크림 효율",desc:lv=>lv?`스크림 팀 색깔 성장 +${lv*10}%`:"기본 스크림 효율"},
 {key:"dorm",name:"숙소",icon:"🛏",effect:"컨디션",desc:lv=>lv?`경기 컨디션 +${Math.round(lv*.08*3.9*10)/10}%p`:"기본 컨디션"}
];
const COST=[0,6,12,20];        // 해당 단계로 올리는 비용(억)
const UPKEEP=[0,1,2,3.5];      // 단계별 시즌 유지비(억)
const MAX=3;
const C={TRAIN_PER:.06,SCRIM_PER:.1,EDGE_PER:.08,MERCH_PER_FAN:.14,MERCH_WIN:.2,MERCH_WIN_MAX:6,FAN_MIN:10,FAN_MAX:300};
const r1=v=>Math.round(v*10)/10;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const has=()=>typeof state!=="undefined"&&state&&Array.isArray(state.roster);

let baseTeamRep=null; // 팬 보정 전 구단 명성(순환 방지)
function startFans(){
 let rep=50;try{rep=baseTeamRep?baseTeamRep():50}catch(e){}
 let power=82;try{power=Number(teamPower())||82}catch(e){}
 return Math.round(clamp(40+rep+Math.max(0,power-82)*3,C.FAN_MIN,C.FAN_MAX));
}
function O(){
 if(!has())return null;
 let o=state.clubOps;
 if(!o||typeof o!=="object")o=state.clubOps={fac:{},built:{},fans:null,fanLog:[]};
 o.fac??={};o.built??={};o.fanLog??=[];
 for(const f of FAC)o.fac[f.key]=clamp(Number(o.fac[f.key])||0,0,MAX);
 if(o.fans==null||!Number.isFinite(Number(o.fans)))o.fans=startFans();
 return o;
}
const lv=key=>{const o=O();return o?o.fac[key]||0:0};
function upkeep(){const o=O();if(!o)return 0;return r1(FAC.reduce((s,f)=>s+UPKEEP[o.fac[f.key]||0],0))}

/* ── 효과 ── */
// 숙소: 경기 컨디션 보정(game.js simulateMatchSteps base에 facilityEdge로 더함)
window.holFacilityMatchEdge=function(){try{return lv("dorm")*C.EDGE_PER}catch(e){return 0}};

// 내 선수인지(AI 선수 성장도 같은 holGrowPlayer를 씀)
function mine(p){try{const k=holCareerKey(p);return state.roster.some(x=>holCareerKey(x)===k)}catch(e){return false}}
// 훈련장: 시즌 정산 때 내 선수 성장(training>0으로 호출되는 경우만)
if(typeof holGrowPlayer==="function"){
 const base=holGrowPlayer;
 holGrowPlayer=function(player,performance,games,training,focus){
  if(Number(training)>0&&has()&&mine(player)){const L=lv("training");if(L)training=Number(training)+L*C.TRAIN_PER}
  return base.call(this,player,performance,games,training,focus);
 };
}

// 분석실: 스크림 팀 색깔 성장(밴픽 데이터·운영 숙련도) 배율
function boostScrim(fn,outKey){
 return function(){
  const t=state?.teamIdentity,L=lv("analysis");
  if(!t||!L)return fn.apply(this,arguments);
  const d0=Number(t.draft)||0,o0={...(t.ops||{})};
  const out=fn.apply(this,arguments);
  try{
   const m=1+L*C.SCRIM_PER,t2=state.teamIdentity;
   const up=(b,a)=>a>b?Math.min(100,b+(a-b)*m):a;
   t2.draft=up(d0,Number(t2.draft)||0);
   for(const k in t2.ops)t2.ops[k]=up(Number(o0[k])||0,Number(t2.ops[k])||0);
   const o=outKey==="entry"?arguments[0]?.id:out;
   if(o&&typeof o==="object"){
    if(o.draft>0)o.draft=r1(o.draft*m);
    const ops=o.ops&&typeof o.ops==="object"?o.ops:o;
    for(const k of ["teamfight","late","snowball"])if(ops[k]>0)ops[k]=r1(ops[k]*m);
   }
  }catch(e){console.warn("분석실 보정 실패",e)}
  return out;
 };
}
if(window.HolIdentity){
 if(typeof HolIdentity.onScrim==="function")HolIdentity.onScrim=boostScrim(HolIdentity.onScrim,"entry");
 if(typeof HolIdentity.onScrimMatch==="function")HolIdentity.onScrimMatch=boostScrim(HolIdentity.onScrimMatch,"out");
}

/* ── 팬 ── */
function fanEdge(fans){return clamp(Math.round((fans-100)/25),-2,4)}
if(typeof holTeamReputation==="function"){
 baseTeamRep=holTeamReputation;
 holTeamReputation=function(){
  const v=baseTeamRep.apply(this,arguments);
  try{const o=O();if(!o)return v;return clamp(v+fanEdge(o.fans),0,100)}catch(e){return v}
 };
}
function identityStrong(){
 try{const ops=state?.teamIdentity?.ops;if(!ops)return false;return Math.max(...Object.values(ops).map(Number))>=65}catch(e){return false}
}
function managerRep(){try{return typeof holManagerReputation==="function"?holManagerReputation():50}catch(e){return 50}}
// 이번 시즌 기록으로 팬 증감 계산(정산 전에도 미리보기로 씀)
function fanForecast(placements){
 const o=O();if(!o)return null;
 const w=Number(state.record?.w)||0,l=Number(state.record?.l)||0,g=w+l;
 const rate=g?w/g:.5;
 const p=placements||{};
 const parts=[];
 const add=(label,v)=>{if(v)parts.push({label,v:r1(v)})};
 add("승률",(rate-.5)*40*Math.min(1,g/12));
 if(p.leagueTitles)add("리그 우승",p.leagueTitles*12);
 if(p.msi===1)add("MSI 우승",10);
 if(p.worlds===1)add("월즈 우승",25);else if(p.worlds<=8)add("월즈 8강",6);
 let rep=50;try{rep=baseTeamRep?baseTeamRep():50}catch(e){}
 add("구단 명성",(rep-40)*.15); // 성적 기록이 없는 구단 명성 기본값 40을 기준으로
 let delta=parts.reduce((s,x)=>s+x.v,0);
 if(delta>0){
  if(identityStrong()){const b=delta*.1;delta+=b;parts.push({label:"팀 색깔",v:r1(b)})}
  if(managerRep()>=70){const b=delta*.05;delta+=b;parts.push({label:"감독 명성",v:r1(b)})}
 }
 const next=clamp(Math.round((o.fans+delta)*10)/10,C.FAN_MIN,C.FAN_MAX);
 return {before:o.fans,after:r1(next),delta:r1(next-o.fans),parts};
}
function merchOf(fans,wins){return r1(fans*C.MERCH_PER_FAN+Math.min(C.MERCH_WIN_MAX,(Number(wins)||0)*C.MERCH_WIN))}

// 시즌 정산(career-systems.js holSettleCareerSeason에서 호출): 굿즈 매출 금액을 돌려주고 팬 수를 갱신.
window.holClubMerchSettle=function(wins,placements){
 const o=O();if(!o)return 12+Math.min(12,(Number(wins)||0)*.4);
 const amount=merchOf(o.fans,wins);
 if(o.settled!==state.season){
  const f=fanForecast(placements);
  o.fanLog.unshift({season:state.season,before:f.before,after:f.after,delta:f.delta,merch:amount});
  o.fanLog=o.fanLog.slice(0,8);
  o.fans=f.after;o.settled=state.season;
 }
 return amount;
};
// 시즌 정산: 시설 유지비 지출
window.holFacilityUpkeepSettle=function(){
 const o=O();if(!o)return;
 for(const f of FAC){const L=o.fac[f.key];if(L&&typeof holCareerTransaction==="function")holCareerTransaction("expense",UPKEEP[L],f.name+" 유지비 ("+L+"단계)","facility")}
};
// 자금 계획: 고정 운영비에 시설 유지비 포함
if(typeof holSeasonOutlook==="function"){
 const base=holSeasonOutlook;
 holSeasonOutlook=function(){
  const out=base.apply(this,arguments);
  try{const u=upkeep();if(u&&out){out.fixed=r1(out.fixed+u);out.spend=r1(out.spend+u);out.available=r1(out.available-u);out.facility=u}}catch(e){}
  return out;
 };
}

/* ── 업그레이드 ── */
function canBuild(key){
 const o=O(),L=o.fac[key];
 if(L>=MAX)return {ok:false,why:"최고 단계"};
 if(o.built[key]===state.season)return {ok:false,why:"이번 시즌 공사 완료"};
 const cost=COST[L+1],cash=Number(state.cash)||0;
 if(cash<cost)return {ok:false,why:"자금 부족 ("+r1(cost-cash)+"억)"};
 return {ok:true,cost};
}
async function build(key){
 const f=FAC.find(x=>x.key===key),o=O(),c=canBuild(key);if(!f||!c.ok)return;
 const L=o.fac[key]+1;
 const msg=`${f.name}을 ${L}단계로 올릴까요?\n공사비 ${COST[L]}억 (지금 지출) · 시즌 유지비 ${UPKEEP[L]}억\n효과: ${f.desc(L)}`;
 const ok=typeof holConfirm==="function"?await holConfirm(msg):confirm(msg);
 if(!ok)return;
 if(!canBuild(key).ok)return;
 holCareerTransaction("expense",COST[L],f.name+" "+L+"단계 공사","facility");
 o.fac[key]=L;o.built[key]=state.season;
 try{save()}catch(e){}
 try{typeof toast==="function"&&toast(`${f.name} ${L}단계 완공 · ${f.desc(L)}`)}catch(e){}
 if(typeof openDock==="function")openDock("finance");
}

/* ── 재정 탭 UI ── */
const pips=L=>Array.from({length:MAX},(_,i)=>`<i class="${i<L?"is-on":""}"></i>`).join("");
function facilityHtml(){
 const o=O(),u=upkeep();
 const cards=FAC.map(f=>{
  const L=o.fac[f.key],c=canBuild(f.key),nextL=L+1;
  const btn=L>=MAX?`<span class="hco-max">최고 단계</span>`:
   `<button type="button" class="subtle" data-fac="${f.key}" ${c.ok?"":"disabled"}>${nextL}단계 · ${COST[nextL]}억</button>${c.ok?"":`<small class="hco-why">${c.why}</small>`}`;
  return `<div class="hco-fac${L?" is-built":""}"><div class="hco-fac-top"><span class="hco-ic" aria-hidden="true">${f.icon}</span><b>${f.name}</b><em>${f.effect}</em><span class="hco-pips" aria-label="${L}단계">${pips(L)}</span></div>
   <p>${f.desc(L)}${L<MAX?`<span class="hco-next">다음: ${f.desc(nextL)} · 유지비 ${UPKEEP[nextL]}억</span>`:""}</p><div class="hco-act">${btn}</div></div>`;
 }).join("");
 return `<section class="hol-finance-panel hco-panel"><h3>구단 시설</h3><p class="tiny hco-sub">시설 유지비 <b>${u}억</b>/시즌 · 한 시설은 시즌마다 한 단계씩 올릴 수 있어요. 효과는 작지만 시즌마다 쌓입니다.</p><div class="hco-facs">${cards}</div></section>`;
}
function fansHtml(){
 const o=O();let pl={};try{pl=holSeasonPlacements()}catch(e){}
 const settled=o.settled===state.season,f=settled?null:fanForecast(pl);
 const wins=Number(state.record?.w)||0,merch=merchOf(o.fans,wins);
 const edge=fanEdge(o.fans),last=o.fanLog[0];
 const tier=o.fans>=200?"메가 팬덤":o.fans>=140?"인기 구단":o.fans>=90?"탄탄한 팬층":o.fans>=50?"성장 중":"소규모 팬층";
 const sign=v=>(v>0?"+":"")+v;
 return `<section class="hol-finance-panel hco-panel hco-fans"><h3>팬 · 굿즈</h3>
  <div class="hco-fan-kpis"><div><small>팬 수</small><b>${r1(o.fans)}만 명</b><span>${tier}</span></div>
  <div><small>${settled?"이번 시즌 굿즈 매출":"예상 굿즈 매출"}</small><b class="fin-income">+${settled&&last?last.merch:merch}억</b><span>팬×${C.MERCH_PER_FAN} + 승수 보너스</span></div>
  <div><small>구단 명성 보정</small><b>${sign(edge)}</b><span>스폰서 슬롯 조건에 반영</span></div></div>
  ${f?`<p class="tiny hco-forecast">이번 시즌 예상 팬 변화 <b class="${f.delta>=0?"fin-income":"fin-expense"}">${sign(f.delta)}만</b>${f.parts.length?" · "+f.parts.map(x=>`${x.label} ${sign(x.v)}`).join(" · "):""}</p>`:""}
  ${last?`<p class="tiny">지난 정산(${last.season}): ${sign(last.delta)}만 명 · 굿즈 ${last.merch}억</p>`:""}
  <p class="tiny">승리·우승·구단 명성으로 팬이 늘고, 팀 색깔이 뚜렷하거나 감독 명성이 높으면 더 빨리 늘어요. 굿즈 매출은 시즌 정산 때 들어옵니다.</p></section>`;
}
if(typeof holRenderCareerFinance==="function"){
 const base=holRenderCareerFinance;
 holRenderCareerFinance=function(body){
  const out=base.apply(this,arguments);
  try{
   if(!O()||!body)return out;
   const html=fansHtml()+facilityHtml();
   const sp=body.querySelector(".hol-sp-panel");
   if(sp)sp.insertAdjacentHTML("afterend",html);else body.insertAdjacentHTML("afterbegin",html);
   body.querySelectorAll("[data-fac]").forEach(b=>b.onclick=()=>build(b.dataset.fac));
  }catch(e){console.warn("시설·팬 패널 오류",e)}
  return out;
 };
}

window.HolClubOps={FAC,COST,UPKEEP,C,O,lv,upkeep,fanForecast,merchOf,canBuild,build};
})();
