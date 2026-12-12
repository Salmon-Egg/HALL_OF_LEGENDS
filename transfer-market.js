/* 이적시장·재계약 협상 (기획서 2026-12-05 승인본)
   1) 계약 기간(contractUntil)·만료 알림·이적 기록 탭·중도 방출 위약금
   2) 협상 패널: 선수 성향 4종, 만족도, 역제안·인내심, 우승 보너스 (재계약·영입 공통, 모바일은 아래에서 올라오는 시트)
   3) AI 구단 경쟁 입찰, 이탈 선수의 AI 로스터 실제 반영(state.aiRosterOverrides), 오프시즌 AI 간 이동
   요구 연봉은 career-systems.js holDemandSalary(지난 시즌 활약 반영)를 그대로 쓴다. */
(function(){
"use strict";
const TM={
 ACCEPT:70, COUNTER:45, PATIENCE:3,
 LOYAL_PER:3, LOYAL_MAX:12,
 APPEAL:[-10,0,5,10],                      // 성적 LEVEL 1~4 팀 매력 (야망 성향 배수)
 BID_RATE:{A:.25,"A+":.45,S:.65,"S+":.65}, // 경쟁 입찰 발생률
 AI_MOVES:2, AI_MOVES_MIN:0,               // 오프시즌 AI 간 맞교환 트레이드 건수 범위(2026-12-12: 일방 이적 위주로 바꾸고 트레이드는 가끔만)
 RELEASE_PENALTY:.5,                       // 계약 기간 중 방출 위약금(남은 연봉 비율)
 MIDSEASON:1.05,                           // 시즌 중 조기 재계약 요구 연봉 가산
 BONUS:[0,.15,.3], BONUS_SAT:[0,4,8],      // 우승 보너스(연봉 대비)와 만족도 가산
 OFFER_MIN:.8, OFFER_MAX:1.3, STEP:.5
};
window.HOL_TM=TM;
const esc=v=>typeof fmSafeText==="function"?fmSafeText(v):String(v??"");
const has=()=>typeof state!=="undefined"&&state&&Array.isArray(state.roster);
const round1=v=>Math.round((Number(v)||0)*10)/10;
const roundStep=v=>Math.max(TM.STEP,Math.round(v/TM.STEP)*TM.STEP);
const key=p=>holCareerKey(p);
const inStove=()=>!!(state.stoveActive||state.finished||state.phase>=4);
const TIER_RANK={"유망주":0,"C":1,"B":2,"A":3,"A+":4,"S":5,"S+":6};
const TYPE_LABEL={renewed:"재계약",signed:"영입",released:"방출",expired:"계약 만료",poached:"경쟁 구단 이적",rival_signed:"경쟁 구단 영입",ai_move:"트레이드",ai_released:"방출",ai_expired:"계약 만료",ai_retired:"은퇴",ai_signed:"FA 계약",ai_transfer:"이적료 영입",ai_promoted:"2군 콜업",sold:"이적(판매)"};
function hist(entry){
 state.transferHistory=Array.isArray(state.transferHistory)?state.transferHistory:[];
 state.transferHistory.push({season:Number(state.season)||0,...entry});
}
function seeded(text){const f=holSponsorSeed(String(holCareerState().seed)+"|"+text);return f}

/* ---------- 1. 계약 기간 ---------- */
// 옛 저장(2시즌마다 갱신)은 contractSeasons로 마지막 시즌을 계산한다.
function contractUntil(p){
 if(Number.isFinite(Number(p.contractUntil))&&p.contractUntil!==null)return Number(p.contractUntil);
 const cs=Number(p.contractSeasons)||0,crt=Number(p.contractRenewedThrough)||0,rem=2-(cs-crt);
 const season=Number(state.season)||2027;
 p.contractUntil=inStove()?season+Math.max(0,rem):season+Math.max(0,rem-1);
 return p.contractUntil;
}
// 아직 받아야 할 연봉 시즌 수(스토브리그면 다음 시즌부터, 시즌 중이면 이번 시즌 포함).
function remainingSeasons(p){const s=Number(state.season)||0;return Math.max(0,contractUntil(p)-s+(inStove()?0:1))}
const isDue=p=>inStove()&&contractUntil(p)<=Number(state.season);
const isExpiringSoon=p=>inStove()?contractUntil(p)===Number(state.season)+1:contractUntil(p)===Number(state.season);
function ensureContracts(){if(has())state.roster.forEach(contractUntil)}
function releasePenalty(p){return isDue(p)?0:round1((Number(p.salary)||0)*remainingSeasons(p)*TM.RELEASE_PENALTY)}

/* ---------- 2. 성향·요구 조건·만족도 ---------- */
function traits(p){
 // 실제 성향(player-persona.js)이 있으면 그것을, 없으면 세이브별 해시
 try{if(window.HolPersona){const x=HolPersona.get(p);return {ambition:x.ambition,loyalty:x.loyalty,money:x.money,playtime:x.playtime}}}catch(e){}
 const h=holCareerHash(holCareerState().seed+"|trait|"+key(p));
 const t=i=>1+((h>>>(i*7))%5);
 return {ambition:t(0),loyalty:t(1),money:t(2),playtime:t(3)};
}
function personaInfo(p){try{return window.HolPersona?HolPersona.renewFactor(p):null}catch(e){return null}}
function age(p){try{return Number(p.career?.age)||holCardAge(p).age}catch(e){return 24}}
function termPref(p){const a=age(p);return a<=22?1:a>=28?3:2}
function teamLevel(){try{return holPerformanceTier()}catch(e){return 2}}
function rivalAppeal(team){
 const r=Number(typeof teamRating==="function"?teamRating(team):85)||85;
 return r>=90?10:r>=87?5:r>=83?0:-10;
}
// 협상 상태: 오프시즌(또는 시즌)마다 새로 만든다.
function negoBook(){
 const tag=(inStove()?"stove-":"season-")+state.season;
 if(!state.stoveNegotiations||state.stoveNegotiations._tag!==tag)state.stoveNegotiations={_tag:tag};
 return state.stoveNegotiations;
}
function negoKey(p,mode){return mode+"|"+key(p)}
function rivalsFor(p,mode){
 if(!inStove())return [];
 const tier=holPlayerTier(p),rate=TM.BID_RATE[tier]||0;
 if(mode==="renew"&&TIER_RANK[tier]<TIER_RANK.A)return [];
 if(mode==="sign"&&TIER_RANK[tier]<TIER_RANK["A+"])return [];
 const rnd=seeded("bid|"+state.season+"|"+mode+"|"+key(p));
 if(rnd()>=rate)return [];
 const posIdx=POS.indexOf(p.pos),own=Number(p.r)||0,season=Number(state.season)||2027;
 const teams=[];
 for(const [league,book] of Object.entries(ROSTERS_BY_LEAGUE_2027))for(const [team,names] of Object.entries(book)){
  if(team===state.club||!Array.isArray(names))continue;
  if(names.some(n=>holCareerKey({n})===key(p)))continue;
  const card=holAiCard(p.pos,names[posIdx],season),ovr=Number(card?.r)||80;
  if(ovr<own)teams.push({team,league,ovr});
 }
 if(!teams.length)return [];
 teams.sort((a,b)=>a.ovr-b.ovr||a.team.localeCompare(b.team));
 const same=teams.filter(t=>t.league===state.league),other=teams.filter(t=>t.league!==state.league);
 const picks=[same[0]||other[0]];
 if(rnd()<.5){const second=(same[0]?other[0]:other[1])||same[1];if(second&&second!==picks[0])picks.push(second)}
 return picks.filter(Boolean).map(t=>({team:t.team,league:t.league,ratio:Math.round((.95+rnd()*.3)*100)/100}));
}
function nego(p,mode){
 const book=negoBook(),k=negoKey(p,mode);
 if(!book[k]){
  const base=mode==="renew"?holRenewalSalary(p):holDemandSalary(p);
  const demand=roundStep(base*(mode==="renew"&&!inStove()?TM.MIDSEASON:1));
  const loyal=mode==="renew"&&traits(p).loyalty>=5;
  book[k]={demand,original:demand,patience:TM.PATIENCE+(loyal?1:0),broken:false,done:false,rivals:rivalsFor(p,mode),last:null};
 }
 return book[k];
}
function satisfaction(p,mode,n,offer){
 const tr=traits(p),pref=termPref(p);
 let demand=n.demand;if(offer.term===3&&age(p)>=28)demand*=.95;
 const ratio=offer.salary/Math.max(.5,demand),money=.6+(tr.money-1)*.2;
 let s=74+(ratio<1?(ratio-1)*100*money:Math.min(10,(ratio-1)*100*.5));
 const diff=Math.abs(offer.term-pref);s+=diff===0?3:diff===1?-3:-8;
 s+=TM.BONUS_SAT[offer.bonus||0]*(tr.ambition>=4?1.25:1);
 s+=TM.APPEAL[teamLevel()-1]*(tr.ambition/3);
 if(mode==="renew"){s+=(tr.loyalty-3)*2+Math.min(TM.LOYAL_MAX,TM.LOYAL_PER*(Number(p.contractSeasons)||0));if(personaInfo(p)?.home)s+=tr.loyalty>=4?5:2}
 else s+=(tr.playtime-3);  // 주전 보장(영입은 항상 주전 자리) 선호
 return Math.max(0,Math.min(100,Math.round(s)));
}
function rivalSatisfaction(p,r){
 const tr=traits(p),money=.6+(tr.money-1)*.2;
 return Math.max(0,Math.min(100,Math.round(75+(r.ratio-1)*100*money*.8+rivalAppeal(r.team)*(tr.ambition/3)-(tr.loyalty-3)*4)));
}
function bestRival(p,n){
 return (n.rivals||[]).map(r=>({...r,sat:rivalSatisfaction(p,r)})).sort((a,b)=>b.sat-a.sat)[0]||null;
}

/* ---------- 3. AI 로스터 반영 ---------- */
const BASE_ROSTERS=JSON.parse(JSON.stringify(ROSTERS_BY_LEAGUE_2027));
function applyAiRosters(){
 for(const [league,book] of Object.entries(BASE_ROSTERS))for(const [team,names] of Object.entries(book))ROSTERS_BY_LEAGUE_2027[league][team]=names.slice();
 const ov=has()?state.aiRosterOverrides:null;
 if(ov)for(const [team,slots] of Object.entries(ov))for(const [league,book] of Object.entries(ROSTERS_BY_LEAGUE_2027)){
  if(!book[team])continue;
  for(const [pos,name] of Object.entries(slots)){const i=POS.indexOf(pos);if(i>=0)book[team][i]=name}
 }
 try{holTeamRatingCache.clear()}catch(e){}
}
function teamLeague(team){return Object.keys(ROSTERS_BY_LEAGUE_2027).find(l=>ROSTERS_BY_LEAGUE_2027[l][team])}
function moveToAiTeam(p,team){
 const league=teamLeague(team);if(!league)return null;
 const i=POS.indexOf(p.pos),prev=ROSTERS_BY_LEAGUE_2027[league][team][i];
 state.aiRosterOverrides=state.aiRosterOverrides||{};
 (state.aiRosterOverrides[team]=state.aiRosterOverrides[team]||{})[p.pos]=p.n;
 // 내 구단에서 키운 선수는 커리어 능력치를 그대로 들고 간다.
 // 커리어 데이터가 있는 선수(내 구단 출신)만 커리어 능력치를 들고 간다. 시장 카드는 로스터 덮어쓰기만(나이·성장은 ai-career.js).
 const career=holCareerState();
 if(p.career||career.players[key(p)]?.career){career.players[key(p)]={...(career.players[key(p)]||{}),...p,aiTeam:team};delete career.players[key(p)].stats}
 applyAiRosters();
 if(prev&&prev!==p.n&&!/미정|공석/.test(prev))hist({player:prev,pos:p.pos,from:team,to:"FA",type:"ai_released"});
 return prev;
}
// AI 팀이 데려간 내 선수는 커리어 능력치(OVR)로 계산한다.
if(typeof holAiCard==="function"){
 const baseCard=holAiCard;
 holAiCard=function(pos,n,season){
  const card=baseCard.apply(this,arguments);
  try{const c=has()&&state.careerSystems?.players?.[holCareerKey({n})];if(c?.aiTeam&&c.pos===pos)return {...(card||{}),...c}}catch(e){}
  return card;
 };
}
// 오프시즌 AI 간 이동: 스토브리그가 열릴 때 한 번. 같은 포지션 선수끼리 맞바꿔(리그 간 포함) 팀 수와 전체 전력은 그대로 둔다.
// OVR 차 4 이하만 허용하고, 주요 선수(OVR 86 이상) 위주로 뽑아 이적 뉴스가 눈에 띄게 한다.
function simulateAiMoves(){
 const rnd=seeded("aimove|"+state.season),count=TM.AI_MOVES_MIN+Math.floor(rnd()*(TM.AI_MOVES-TM.AI_MOVES_MIN+1)),season=Number(state.season)||2027;
 const teams=[];
 for(const [league,book] of Object.entries(ROSTERS_BY_LEAGUE_2027))for(const [team,names] of Object.entries(book))if(team!==state.club&&Array.isArray(names))teams.push({team,league,names});
 const used=new Set(),fee=c=>{try{return holCareerPrice(c).fee}catch(e){return 0}};
 let done=0,guard=0;
 while(done<count&&guard++<400&&teams.length>1){
  const a=teams[Math.floor(rnd()*teams.length)],i=Math.floor(rnd()*5),pos=POS[i],na=a.names[i];
  if(!na||/미정|공석/.test(na)||used.has(na)||window.HolAiCareer?.movedNow?.(na))continue;
  const ra=Number(holAiCard(pos,na,season)?.r)||80;if(ra<86)continue;
  // 오래 뛴 프랜차이즈 선수·원클럽맨은 트레이드 대상에서 뺀다(ai-career.js).
  if(window.HolAiCareer?.tradeBlocked?.(na,pos,a.team))continue;
  const cross=rnd()<.3,pool=teams.filter(t=>t!==a&&(cross?t.league!==a.league:t.league===a.league));
  const b=pool[Math.floor(rnd()*pool.length)];if(!b)continue;
  const nb=b.names[i];if(!nb||/미정|공석/.test(nb)||used.has(nb)||window.HolAiCareer?.movedNow?.(nb))continue;
  if(window.HolAiCareer?.tradeBlocked?.(nb,pos,b.team))continue;
  const rb=Number(holAiCard(pos,nb,season)?.r)||80;
  if(Math.abs(ra-rb)>4)continue;
  state.aiRosterOverrides=state.aiRosterOverrides||{};
  (state.aiRosterOverrides[a.team]=state.aiRosterOverrides[a.team]||{})[pos]=nb;
  (state.aiRosterOverrides[b.team]=state.aiRosterOverrides[b.team]||{})[pos]=na;
  a.names[i]=nb;b.names[i]=na;used.add(na);used.add(nb);
  const ca=holAiCard(pos,na,season)||{r:ra,pos},cb=holAiCard(pos,nb,season)||{r:rb,pos};
  hist({player:na,pos,from:a.team,to:b.team,type:"ai_move",ovr:ra,fee:fee(ca),trade:nb});
  hist({player:nb,pos,from:b.team,to:a.team,type:"ai_move",ovr:rb,fee:fee(cb),trade:na});
  done++;
 }
 state.aiMovesSeason=state.season;
 applyAiRosters();
}

/* ---------- 결과 처리 ---------- */
function rosterIndex(p){return state.roster.findIndex(x=>key(x)===key(p))}
function leaveRoster(p,to,type){
 const i=rosterIndex(p);if(i<0)return;
 state.roster.splice(i,1);
 if(typeof stoveVacancyQueue!=="undefined"&&inStove())stoveVacancyQueue.push(p.pos);
 normalizeRosterOrder();
 hist({player:p.n,pos:p.pos,from:state.club,to,type,salary:p.salary,ovr:p.r});
 if(type==="poached"){state.poachedPlayers=Array.isArray(state.poachedPlayers)?state.poachedPlayers:[];state.poachedPlayers.push({season:state.season,n:p.n,pos:p.pos,team:to})}
}
function finishRenew(p,offer){
 const until=inStove()?Number(state.season)+offer.term:contractUntil(p)+offer.term;
 if(inStove())p.salary=offer.salary;else p.pendingSalary=offer.salary; // 시즌 중 재계약은 다음 시즌부터 새 연봉
 p.contractUntil=until;p.winBonus=offer.bonus||0;
 p.contractRenewedThrough=Number(p.contractSeasons)||0;p.contractRenewals=(p.contractRenewals||0)+1;
 hist({player:p.n,pos:p.pos,from:state.club,to:state.club,type:"renewed",salary:offer.salary,term:offer.term});
}
function finishSign(p,offer,replaceIndex){
 const fee=holCareerCandidateFee(p);
 if(fee&&!holCanAffordCandidate(p))return "영입 예산이 부족합니다.";
 let vacancyIndex=-1,out=null;
 if(replaceIndex!=null&&replaceIndex>=0){out=state.roster[replaceIndex];if(!out||out.pos!==p.pos)return "교체 대상을 찾을 수 없습니다."}
 else if(state.roster.length>=5){const r=state.roster.findIndex(x=>x.pos===p.pos);if(r<0)return "해당 포지션 교체 대상을 찾을 수 없습니다.";out=state.roster[r];replaceIndex=r}
 else{const need=stoveVacancyQueue[0]||POS.find(pos=>!state.roster.some(x=>x.pos===pos));if(need&&p.pos!==need)return `현재 빈 ${need} 포지션 선수부터 영입하세요.`;vacancyIndex=stoveVacancyQueue.indexOf(p.pos)}
 if(out){const pen=releasePenalty(out);if(pen>0)holCareerTransaction("expense",pen,out.n+" 계약 해지 위약금","transfer");hist({player:out.n,pos:out.pos,from:state.club,to:"FA",type:"released",penalty:pen});state.roster.splice(replaceIndex,1)}
 holCareerTransaction("expense",fee,p.n+" 선수 이적료","transfer");
 const signed=holMakeCareerSigning(p);
 signed.salary=offer.salary;signed.contractUntil=Number(state.season)+offer.term;signed.winBonus=offer.bonus||0;
 state.roster.push(signed);
 if(vacancyIndex>=0)stoveVacancyQueue.splice(vacancyIndex,1);
 normalizeRosterOrder();
 hist({player:p.n,pos:p.pos,from:p.team||p.currentTeam||"FA",to:state.club,type:"signed",fee,salary:offer.salary,term:offer.term,ovr:p.r});
 return null;
}
function lose(p,mode,n,rival){
 n.broken=true;
 if(mode==="renew"){
  if(rival){leaveRoster(p,rival.team,"poached");moveToAiTeam(p,rival.team);return `${p.n} 선수가 ${rival.team}와 계약했습니다.`}
  if(inStove()){leaveRoster(p,"FA","expired");return `${p.n} 선수와 협상이 결렬돼 FA로 떠났습니다.`}
  return `${p.n} 선수와 협상이 결렬됐습니다. 이번 시즌이 끝나면 계약이 만료됩니다.`;
 }
 if(rival){moveToAiTeam(p,rival.team);hist({player:p.n,pos:p.pos,from:p.team||p.currentTeam||"FA",to:rival.team,type:"rival_signed",ovr:p.r});return `${p.n} 선수는 ${rival.team}을 선택했습니다.`}
 return `${p.n} 선수와 협상이 결렬됐습니다.`;
}
function afterChange(){
 save();
 try{renderContractChoices()}catch(e){}
 if(inStove()){try{renderStoveRosterAfterChange();updateVacancyUI();holRenderMarket();syncStoveProgressAction()}catch(e){}}
 else{try{renderDashboard()}catch(e){}}
}

/* ---------- 협상 패널 ---------- */
let panelCtx=null;
const LINES={
 accept:["좋습니다, 함께하죠.","이 조건이면 사인할게요.","만족합니다. 잘 부탁드립니다."],
 counter:["조금만 더 생각해 주시면 좋겠어요.","중간에서 만나죠.","그 금액은 조금 아쉽네요."],
 low:["이건 좀 실망스럽네요.","저를 이 정도로 보시는 건가요?","진지하게 다시 제안해 주세요."],
 rival:["솔직히 다른 구단 제안이 더 좋아요.","다른 팀에서도 연락이 왔어요. 조금 더 신경 써 주세요."],
 broken:["여기까지인 것 같네요.","더 이상 이야기할 게 없네요."],
 open:["조건 이야기해 보죠.","제 요구는 이렇습니다.","어떤 제안을 준비하셨나요?"]
};
const pick=(arr,salt)=>arr[holCareerHash(salt+"|"+(panelCtx?.n.patience||0))%arr.length];
function personaLine(p){
 const pi=personaInfo(p);if(!pi)return "";
 const pct=Math.round((pi.factor-1)*100),note=HolPersona.get(p).note;
 if(!note&&!pct&&!pi.home)return "";
 const tag=pct<0?`연봉 양보 ${pct}%`:pct>0?`연봉 욕심 +${pct}%`:"";
 return `<p class="tm-persona ${pct<0?"is-loyal":pct>0?"is-money":""}">${pi.home?"💙 친정팀 · ":""}${esc(note||(pct<0?"팀에 남고 싶어 함":"조건을 꼼꼼히 따짐"))}${tag?` <b>${tag}</b>`:""}</p>`;
}
function personaChip(p){
 const pi=personaInfo(p);if(!pi)return "";const pct=Math.round((pi.factor-1)*100);
 return pct<0?`<em class="tm-pchip is-loyal" title="충성 성향 연봉 양보">${pi.home?"💙 ":""}충성 ${pct}%</em>`:pct>0?`<em class="tm-pchip is-money" title="연봉 욕심">돈 +${pct}%</em>`:"";
}
function stars(v){return "★".repeat(v)+"☆".repeat(5-v)}
function panelMarkup(){
 const {p,mode,n,offer,fee}=panelCtx,tr=traits(p),sat=satisfaction(p,mode,n,offer),riv=bestRival(p,n),pref=termPref(p);
 const f=holFormSummary(p);
 const lo=roundStep(n.original*TM.OFFER_MIN),hi=roundStep(n.original*TM.OFFER_MAX);
 const roster=state.roster.map(x=>key(x)===key(p)?{...x,salary:offer.salary}:x);
 if(mode==="sign"){const i=panelCtx.replaceIndex>=0?panelCtx.replaceIndex:roster.findIndex(x=>x.pos===p.pos);if(i>=0&&roster.length>=5)roster.splice(i,1);roster.push({...p,salary:offer.salary})}
 const avail=round1(holSeasonOutlook(roster).available-(mode==="sign"?fee:0));
 const bonusAmt=b=>round1(offer.salary*TM.BONUS[b]);
 const closed=n.broken||n.done;
 return `<div class="tm-backdrop" id="tmBackdrop"><section class="tm-panel" role="dialog" aria-modal="true" aria-label="${esc(p.n)} 계약 협상">
 <header class="tm-head"><div><small>${mode==="renew"?(inStove()?"재계약 협상":"조기 재계약 협상 · 요구 +5%"):"영입 협상"}</small><b>${esc(p.pos)} · ${esc(p.n)}</b><span>${age(p)}세 · ${mode==="sign"&&typeof holScoutOvr==="function"?holScoutOvr(p):`OVR ${Number(p.r).toFixed?Number(p.r).toFixed(1).replace(/\.0$/,""):p.r}`} · ${esc(holPlayerTier(p))}급${mode==="sign"?` · ${esc(p.team||p.currentTeam||"FA")}`:` · 계약 ~${contractUntil(p)}`}</span></div><button type="button" class="tm-close" data-tm-close aria-label="닫기">✕</button></header>
 <div class="tm-traits">${[["야망",tr.ambition],["충성",tr.loyalty],["돈",tr.money],["출전",tr.playtime]].map(([l,v])=>`<span title="${l} ${v}/5"><em>${l}</em><i>${stars(v)}</i></span>`).join("")}</div>
 ${mode==="renew"?personaLine(p):""}
 ${riv?`<p class="tm-rival">🔥 <b>${esc(riv.team)}</b> 관심 · 제안 규모 약 ${roundStep(n.original*riv.ratio*.92)}~${roundStep(n.original*riv.ratio*1.08)}억</p>`:""}
 <p class="tm-demand">요구 조건 <b>연봉 ${n.demand}억 · ${pref}시즌</b>${f.known&&f.pct?` ${holFormChip(f)}`:""}${mode==="sign"&&fee?` · 이적료 ${fee}억(즉시 지불)`:""}</p>
 ${f.text?`<p class="tm-form">${esc(f.text)}</p>`:""}
 <div class="tm-field"><label>연봉</label><div class="tm-salary"><button type="button" data-tm-step="-1" ${offer.salary<=lo||closed?"disabled":""}>−</button><output>${offer.salary.toFixed(1)}억</output><button type="button" data-tm-step="1" ${offer.salary>=hi||closed?"disabled":""}>+</button><input type="range" min="${lo}" max="${hi}" step="${TM.STEP}" value="${offer.salary}" data-tm-range ${closed?"disabled":""} aria-label="제안 연봉"></div></div>
 <div class="tm-field"><label>계약 기간</label><div class="tm-seg">${[1,2,3].map(t=>`<button type="button" data-tm-term="${t}" aria-pressed="${offer.term===t}" ${closed?"disabled":""}>${t}시즌${t===pref?" ★":""}</button>`).join("")}</div></div>
 <div class="tm-field"><label>우승 보너스</label><div class="tm-seg">${["없음","소","대"].map((l,b)=>`<button type="button" data-tm-bonus="${b}" aria-pressed="${(offer.bonus||0)===b}" ${closed?"disabled":""}>${l}${b?` ${bonusAmt(b)}억`:""}</button>`).join("")}</div></div>
 <div class="tm-meter"><div class="tm-meter-top"><span>만족도 <b>${sat}</b></span><span class="tm-patience" aria-label="인내심 ${n.patience}">${Array.from({length:Math.max(TM.PATIENCE,n.patience)},(_,i)=>`<i class="${i<n.patience?"on":""}"></i>`).join("")}</span></div><div class="tm-bar"><i style="width:${sat}%" class="${sat>=TM.ACCEPT?"ok":sat>=TM.COUNTER?"mid":"low"}"></i><b style="left:${TM.ACCEPT}%"></b></div></div>
 <p class="tm-say">“${esc(n.last||pick(LINES.open,key(p)))}”</p>
 <p class="tm-avail ${avail<0?"is-negative":""}">계약 후 가용 금액 <b>${holMoneyText(avail)}</b>${offer.bonus?` · 우승 시 보너스 ${bonusAmt(offer.bonus)}억 별도`:""}</p>
 <div class="tm-actions">${closed?`<button type="button" data-tm-close>닫기</button>`:`<button type="button" class="ghost" data-tm-asis>요구 조건 그대로 수락</button><button type="button" data-tm-offer>제안하기</button>`}</div>
 </section></div>`;
}
function renderPanel(){
 document.getElementById("tmBackdrop")?.remove();
 if(!panelCtx)return;
 document.body.insertAdjacentHTML("beforeend",panelMarkup());
 const root=document.getElementById("tmBackdrop");
 document.body.classList.add("tm-open");
 const {offer,n}=panelCtx,lo=roundStep(n.original*TM.OFFER_MIN),hi=roundStep(n.original*TM.OFFER_MAX);
 root.addEventListener("click",e=>{if(e.target===root)closePanel()});
 root.querySelectorAll("[data-tm-close]").forEach(b=>b.onclick=closePanel);
 root.querySelectorAll("[data-tm-step]").forEach(b=>b.onclick=()=>{offer.salary=Math.max(lo,Math.min(hi,round1(offer.salary+Number(b.dataset.tmStep)*TM.STEP)));renderPanel()});
 const range=root.querySelector("[data-tm-range]");if(range){range.oninput=()=>{const o=root.querySelector(".tm-salary output");if(o)o.textContent=Number(range.value).toFixed(1)+"억"};range.onchange=()=>{offer.salary=Number(range.value);renderPanel()}}
 root.querySelectorAll("[data-tm-term]").forEach(b=>b.onclick=()=>{offer.term=Number(b.dataset.tmTerm);renderPanel()});
 root.querySelectorAll("[data-tm-bonus]").forEach(b=>b.onclick=()=>{offer.bonus=Number(b.dataset.tmBonus);renderPanel()});
 root.querySelector("[data-tm-offer]")?.addEventListener("click",()=>propose(false));
 root.querySelector("[data-tm-asis]")?.addEventListener("click",()=>propose(true));
}
function closePanel(){panelCtx=null;document.getElementById("tmBackdrop")?.remove();document.body.classList.remove("tm-open")}
function openNegotiation(p,mode,replaceIndex){
 if(!has()||!p)return;
 ensureContracts();
 const n=nego(p,mode);
 if(n.done){toast(`${p.n} 선수와는 이미 계약했습니다.`);return}
 if(n.broken){toast(`${p.n} 선수는 이번 ${inStove()?"오프시즌":"시즌"}에 다시 협상하지 않습니다.`);return}
 panelCtx={p,mode,n,replaceIndex:replaceIndex??-1,fee:mode==="sign"?holCareerCandidateFee(p):0,offer:{salary:n.demand,term:termPref(p),bonus:0}};
 renderPanel();
}
function propose(asIs){
 const ctx=panelCtx;if(!ctx)return;
 const {p,mode,n}=ctx;
 if(asIs){ctx.offer={salary:n.demand,term:termPref(p),bonus:0}}
 const offer=ctx.offer,sat=satisfaction(p,mode,n,offer),riv=bestRival(p,n);
 let ok=false;
 if(asIs)ok=!riv||(sat+((Math.random()*2-1)*12)>=riv.sat-4);   // 경쟁 입찰이 없으면 100%, 있으면 약 70% 성사
 else ok=sat>=TM.ACCEPT&&(!riv||sat>=riv.sat);
 if(ok){
  if(mode==="sign"){const err=finishSign(p,offer,ctx.replaceIndex);if(err){toast(err);return}}
  else{const live=state.roster[rosterIndex(p)];if(!live){closePanel();return}finishRenew(live,offer)}
  n.done=true;n.last=pick(LINES.accept,key(p));
  closePanel();afterChange();
  toast(mode==="sign"?`${p.n} 영입 완료 · 연봉 ${offer.salary}억 · ${offer.term}시즌${ctx.fee?` · 이적료 ${ctx.fee}억`:""}`:`${p.n} 선수와 재계약 · 연봉 ${offer.salary}억 · ${offer.term}시즌`);
  return;
 }
 if(asIs&&riv){const msg=lose(p,mode,n,riv);n.last=pick(LINES.rival,key(p));closePanel();afterChange();toast(msg);return}
 if(riv&&sat>=TM.ACCEPT){n.patience--;n.last=pick(LINES.rival,key(p))}
 else if(sat>=TM.COUNTER){n.demand=roundStep(Math.max(offer.salary,(offer.salary+n.demand)/2));n.last=pick(LINES.counter,key(p))+` (${n.demand}억이면 생각해 볼게요)`}
 else{n.patience--;n.last=pick(LINES.low,key(p))}
 if(n.patience<=0){const msg=lose(p,mode,n,riv);n.last=pick(LINES.broken,key(p));save();renderPanel();afterChange();toast(msg);return}
 save();renderPanel();
}
window.HolNegotiation={open:openNegotiation,satisfaction,traits,nego,contractUntil,applyAiRosters,releasePenalty};

/* ---------- 재계약 목록(스토브리그) ---------- */
renderContractChoices=function(){
 holEnsureEconomy();ensureContracts();
 const root=$("stoveContracts");if(!root)return;
 const rows=state.roster.map((p,i)=>{
  const due=isDue(p),until=contractUntil(p),f=holFormSummary(p),n=due?nego(p,"renew"):null,riv=n?bestRival(p,n):null,pen=releasePenalty(p);
  const status=n?.broken?`<em class="tm-tag is-bad">협상 결렬</em>`:due?`<em class="tm-tag is-due">계약 만료</em>`:isExpiringSoon(p)?`<em class="tm-tag is-soon">${until}시즌 후 만료</em>`:`<em class="tm-tag">~${until}</em>`;
  return `<div class="contract-row tm-contract"><div><b>${esc(p.pos)} · ${esc(p.n)} ${status}</b><small>OVR ${p.r} · ${age(p)}세 · 연봉 ${Number(p.salary||0).toFixed(1)}억${due?` → 요구 <b>${holRenewalSalary(p)}억</b> ${holFormChip(f)}${personaChip(p)}`:""}</small>${due&&f.text?`<small class="hol-form-line">${esc(f.text)}</small>`:""}${riv?`<small class="tm-rival-line">🔥 ${esc(riv.team)} 관심</small>`:""}</div><div class="contract-actions">${due&&!n.broken?`<button type="button" data-tm-renew="${i}">재계약 협상</button><button type="button" class="ghost" data-tm-release="${i}">FA 방출</button>`:due?"":`<button type="button" class="ghost" data-tm-release="${i}">방출${pen?` · 위약금 ${pen}억`:""}</button>`}</div></div>`;
 }).join("");
 const dueCount=state.roster.filter(isDue).length;
 root.innerHTML=`<p class="tiny tm-contract-note">${dueCount?`재계약 대상 ${dueCount}명. 재계약하지 않은 선수는 다음 시즌 시작 때 계약이 끝나 팀을 떠나요.`:"이번 스토브리그 재계약 대상 선수가 없습니다."} 계약 기간 중 방출하면 남은 연봉의 ${Math.round(TM.RELEASE_PENALTY*100)}%를 위약금으로 내요.</p>${rows}`;
 root.querySelectorAll("[data-tm-renew]").forEach(b=>b.onclick=()=>openNegotiation(state.roster[Number(b.dataset.tmRenew)],"renew"));
 root.querySelectorAll("[data-tm-release]").forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.tmRelease),p=state.roster[i];if(!p)return;
  const pen=releasePenalty(p);
  if(pen>0)holCareerTransaction("expense",pen,p.n+" 계약 해지 위약금","transfer");
  leaveRoster(p,"FA",isDue(p)?"expired":"released");
  if(pen>0)state.transferHistory[state.transferHistory.length-1].penalty=pen;
  afterChange();toast(pen?`${p.n} 방출 · 위약금 ${pen}억`:`${p.n} 선수가 FA로 이동했습니다.`);
 });
};

/* ---------- 이적 뉴스(트랜스퍼마켓) ---------- */
const NEWS_TYPES=["ai_move","ai_expired","poached","rival_signed","signed","expired","released","ai_retired","ai_released","ai_signed","ai_transfer","ai_promoted","sold"];
let newsAll=false;
function newsItems(){
 const season=Number(state.season);
 const all=(state.transferHistory||[]).filter(x=>Number(x.season)===season&&NEWS_TYPES.includes(x.type));
 // AI 팀이 방출한 선수를 같은 오프시즌에 다른 팀이 FA로 데려가면 한 장으로 합친다(원래 팀 → 새 팀).
 const resigned=new Map(all.filter(x=>x.type==="ai_signed"&&x.from==="FA").map(x=>[x.player,x]));
 // 계약 만료로 나간 선수도 같은 방식(원래 팀 → 새 팀, "FA 계약").
 return all.filter(x=>!(/^ai_(released|expired)$/.test(x.type)&&resigned.has(x.player)))
  .map(x=>{if(x.type==="ai_signed"){const rel=all.find(y=>/^ai_(released|expired)$/.test(y.type)&&y.player===x.player);if(rel)return {...x,from:rel.from,viaRelease:rel.type==="ai_released",viaExpire:rel.type==="ai_expired"}}return x})
  .map(x=>({...x,ovr:Number(x.ovr)||Number(holAiCard(x.pos,x.player,season)?.r)||0}))
  .sort((a,b)=>b.ovr-a.ovr)
  // 트레이드는 두 줄 중 OVR 높은 선수 쪽 한 장만 보여준다(상대 선수는 태그에 표시).
  .filter((x,i,arr)=>x.type!=="ai_move"||!arr.slice(0,i).some(y=>y.type==="ai_move"&&y.player===x.trade&&y.trade===x.player));
}
function rumorItems(){
 if(!inStove())return [];
 const out=[];
 state.roster.filter(isDue).forEach(p=>{const n=nego(p,"renew");if(n.broken||n.done)return;const r=bestRival(p,n);if(r)out.push({player:p.n,pos:p.pos,team:r.team})});
 return out;
}
function crest(team){try{return team&&!["FA","은퇴","2군"].includes(team)?teamBadgeMarkup(team):`<span class="tm-fa">${esc(team||"FA")}</span>`}catch(e){return ""}}
function newsMarkup(){
 const items=newsItems(),rumors=rumorItems();
 if(!items.length&&!rumors.length)return "";
 const shown=newsAll?items:items.slice(0,6);
 const tag=x=>x.type==="ai_move"?`트레이드${x.trade?` ↔ ${esc(x.trade)}`:""}`:x.viaRelease?"방출 → FA 계약":esc(TYPE_LABEL[x.type]||"");
 const money=x=>x.fee?`${x.type==="ai_move"?"몸값":"이적료"} ${x.fee}억`:x.salary?`연봉 ${x.salary}억`:x.type==="ai_retired"&&x.age?`${x.age}세${x.seasons>=3?` · 팀 ${x.seasons}시즌`:""}`:x.type==="ai_promoted"&&x.age?`${x.age}세 신인`:"";
 return `<section class="tm-news" aria-label="이적 뉴스"><div class="tm-news-head"><div><b>TRANSFER NEWS</b><small>${esc(state.season)} 오프시즌 주요 이적 · OVR 높은 순</small>${(()=>{const c=t=>items.filter(x=>x.type===t).length,parts=[["ai_transfer","이적료 영입"],["ai_signed","FA 계약"],["ai_move","트레이드"]].filter(([t])=>c(t)).map(([t,l])=>`${l} ${c(t)}`);return parts.length?`<small class="tm-news-sum">${parts.join(" · ")}</small>`:""})()}</div><span>${items.length}건</span></div>
 ${rumors.length?`<div class="tm-rumors">${rumors.map(r=>`<p>🔥 <b>${esc(r.team)}</b>, 우리 팀 ${esc(r.pos)} <b>${esc(r.player)}</b> 영입 관심 <small>계약 만료 · 재계약 협상으로 지킬 수 있어요</small></p>`).join("")}</div>`:""}
 ${items.length?`<div class="tm-news-list">${shown.map(x=>`<article class="tm-news-card ${x.from===state.club||x.to===state.club?"is-ours":""}"><div class="tm-news-player"><em>${esc(x.pos)}</em><b>${esc(x.player)}</b>${x.ovr?`<small>OVR ${Math.round(x.ovr*10)/10}</small>`:""}</div><div class="tm-news-move"><span class="tm-news-team">${crest(x.from)}<i>${esc(x.from||"FA")}</i></span><span class="tm-news-arrow">→</span><span class="tm-news-team">${crest(x.to)}<i>${esc(x.to||"FA")}</i></span></div><div class="tm-news-meta"><em class="tm-tag tm-t-${esc(x.type)}">${tag(x)}</em>${money(x)?`<small>${money(x)}</small>`:""}</div></article>`).join("")}</div>`:""}
 ${items.length>6?`<button type="button" class="tm-news-more" data-tm-news-more>${newsAll?"접기":`전체 ${items.length}건 보기`}</button>`:""}</section>`;
}
function mountNews(){
 const root=$("stoveCandidate");if(!root||!has()||!inStove())return;
 root.querySelector(".tm-news")?.remove();
 const html=newsMarkup();if(!html)return;
 root.insertAdjacentHTML("afterbegin",html);
 root.querySelector("[data-tm-news-more]")?.addEventListener("click",()=>{newsAll=!newsAll;mountNews()});
}
if(typeof renderStove==="function"){
 const base=renderStove;
 renderStove=function(){
  try{if(has()&&state.aiMovesSeason!==state.season){applyAiRostersOnce();simulateAiMoves();save()}}catch(e){console.warn("AI 이적 오류",e)}
  return base.apply(this,arguments);
 };
}

/* ---------- 영입 버튼 → 협상 패널 ---------- */
function marketList(){return holMarketCandidates().filter(p=>holAllowedTier(p))}
if(typeof holRenderMarket==="function"){
 const base=holRenderMarket;
 holRenderMarket=function(){
  const ret=base.apply(this,arguments);
  try{
   const list=marketList(),book=negoBook();
   document.querySelectorAll("[data-hol-sign]").forEach(btn=>{
    const p=list[Number(btn.dataset.holSign)];if(!p)return;
    const n=book[negoKey(p,"sign")];
    if(n?.broken){btn.disabled=true;btn.textContent="협상 결렬"}
    btn.onclick=e=>{e.preventDefault();e.stopPropagation();if(!holCanAffordCandidate(p)){toast("영입 예산이 부족합니다.");return}openNegotiation(p,"sign")};
   });
  }catch(e){console.warn("협상 연결 실패",e)}
  try{mountNews()}catch(e){console.warn("이적 뉴스 오류",e)}
  return ret;
 };
}
if(typeof holRenderPositionCandidates==="function"){
 const base=holRenderPositionCandidates;
 holRenderPositionCandidates=function(oldIndex){
  const ret=base.apply(this,arguments);
  try{
   const old=state.roster[oldIndex];
   const cands=holMarketCandidates().filter(p=>p.pos===old?.pos&&holAllowedTier(p));
   document.querySelectorAll("[data-hol-replace]").forEach(btn=>{
    const [name,pos,season,team]=btn.dataset.holReplace.split("|");
    const p=cands.find(x=>esc(x.n)===name&&esc(x.pos)===pos&&esc(x.season||"")===season&&esc(x.team||x.currentTeam||"FA")===team);if(!p)return;
    btn.onclick=e=>{e.preventDefault();e.stopPropagation();if(!holCanAffordCandidate(p)){toast("영입 예산이 부족합니다.");return}openNegotiation(p,"sign",oldIndex)};
   });
  }catch(e){console.warn("협상 연결 실패",e)}
  return ret;
 };
}
// 다른 경로(아카데미 콜업 등)로 들어온 선수도 계약 기간을 갖게 한다.
if(typeof holMakeCareerSigning==="function"){
 const base=holMakeCareerSigning;
 holMakeCareerSigning=function(p){const out=base.apply(this,arguments);out.contractUntil=Number(state.season)+(inStove()?2:1);return out};
}

/* ---------- 시즌 정산: 우승 보너스, 시즌 중 재계약 연봉 적용 ---------- */
if(typeof holSettleCareerSeason==="function"){
 const base=holSettleCareerSeason;
 holSettleCareerSeason=function(){
  const before=state?.careerSystems?.settledYear;
  const ret=base.apply(this,arguments);
  try{
   if(has()&&state.careerSystems?.settledYear===state.season&&before!==state.season){
    const pl=holSeasonPlacements(),won=(Number(pl.leagueTitles)||0)>0||pl.msi===1||pl.worlds===1;
    state.roster.forEach(p=>{
     if(won&&p.winBonus>0){const amt=round1((Number(p.salary)||0)*TM.BONUS[p.winBonus]);holCareerTransaction("expense",amt,`${p.n} 우승 보너스`,"salary")}
     if(Number.isFinite(Number(p.pendingSalary))){p.salary=Number(p.pendingSalary);delete p.pendingSalary}
    });
    save();
   }
  }catch(e){console.warn("우승 보너스 정산 오류",e)}
  return ret;
 };
}

/* ---------- 다음 시즌 시작: 만료 처리, 경쟁 구단 이적, AI 이동 ---------- */
if(typeof completeStove==="function"){
 const base=completeStove;
 completeStove=function(){
  if(!has())return base.apply(this,arguments);
  ensureContracts();
  const expired=state.roster.filter(isDue);
  if(expired.length){
   const lines=[];
   expired.forEach(p=>{
    const n=nego(p,"renew"),riv=bestRival(p,n);
    if(riv){leaveRoster(p,riv.team,"poached");moveToAiTeam(p,riv.team);lines.push(`${p.n} → ${riv.team}`)}
    else{leaveRoster(p,"FA","expired");lines.push(`${p.n} → FA`)}
   });
   save();afterChange();
   const box=$("stoveCandidate");
   if(box)box.insertAdjacentHTML("afterbegin",`<div class="stove-result tm-expired"><span class="eyebrow">CONTRACT EXPIRED</span><h2>계약 만료 선수가 팀을 떠났습니다</h2><p>${lines.map(esc).join(" · ")}</p><p class="tiny">빈 포지션을 영입 시장에서 채운 뒤 다음 시즌을 시작하세요.</p></div>`);
   toast(`계약 만료 선수 ${expired.length}명이 팀을 떠났습니다.`);
   return;
  }
  // 예전 "2시즌마다 갱신" 자동 방출이 contractUntil과 겹치지 않게 한다.
  state.roster.forEach(p=>p.contractRenewedThrough=Number(p.contractSeasons)||0);
  const season=Number(state.season)||0;
  const ret=base.apply(this,arguments);
  if((Number(state.season)||0)>season){
   delete state.stoveNegotiations;applyAiRosters();save();
   try{renderDashboard()}catch(e){}
  }
  return ret;
 };
}

/* ---------- 홈: 계약 만료 임박 ---------- */
function homeMarkup(){
 if(inStove())return "";
 const soon=state.roster.filter(isExpiringSoon);
 if(!soon.length)return "";
 return `<details class="tm-home" ${soon.length<=2?"open":""}><summary class="tm-home-head"><b>계약 만료 임박 ${soon.length}명</b><small>이번 시즌이 끝나면 계약 만료 · 시즌 중 재계약은 요구 연봉 +5%</small></summary>${soon.map(p=>{const n=negoBook()[negoKey(p,"renew")];return `<div class="tm-home-row"><span><b>${esc(p.pos)} · ${esc(p.n)}</b><small>연봉 ${Number(p.salary||0).toFixed(1)}억${p.pendingSalary?` → 다음 시즌 ${p.pendingSalary}억`:""}</small></span>${p.pendingSalary||n?.done?`<em class="tm-tag">재계약 완료</em>`:n?.broken?`<em class="tm-tag is-bad">결렬</em>`:`<button type="button" data-tm-home-renew="${esc(p.n)}">재계약 협상</button>`}</div>`}).join("")}</details>`;
}
function mountHome(){
 try{
  if(!has()||!state.roster.length)return;
  ensureContracts();
  const panel=document.querySelector("#dashboard .dashboard-next-match-panel");if(!panel)return;
  let box=document.getElementById("tmHome");
  const html=homeMarkup();
  if(!html){box?.remove();return}
  if(!box){box=document.createElement("div");box.id="tmHome";const after=document.getElementById("nextMatch");(after?.parentElement===panel?after:panel.firstElementChild).after(box)}
  const wasOpen=box.querySelector("details")?.open;box.innerHTML=html;if(wasOpen!=null)box.querySelector("details").open=wasOpen;
  box.querySelectorAll("[data-tm-home-renew]").forEach(b=>b.onclick=()=>openNegotiation(state.roster.find(p=>p.n===b.dataset.tmHomeRenew),"renew"));
 }catch(e){console.warn("계약 알림 표시 실패",e)}
}
if(typeof renderDashboard==="function"){
 const base=renderDashboard;
 renderDashboard=function(){applyAiRostersOnce();const ret=base.apply(this,arguments);mountHome();return ret};
}
// 커리어를 불러오거나 새로 시작하면 그 저장의 AI 로스터 변동으로 맞춘다.
let appliedFor=null;
function applyAiRostersOnce(){if(!has())return;const sig=state.club+"|"+state.season+"|"+JSON.stringify(state.aiRosterOverrides||{});if(sig!==appliedFor){appliedFor=sig;applyAiRosters()}}

/* ---------- 기록실: 이적 기록 탭 ---------- */
function historyMarkup(){
 const rows=(state.transferHistory||[]).slice().reverse();
 const money=x=>[x.fee?`이적료 ${x.fee}억`:"",x.salary?`연봉 ${x.salary}억${x.term?` · ${x.term}시즌`:""}`:"",x.penalty?`위약금 ${x.penalty}억`:""].filter(Boolean).join(" · ")||"—";
 const label=x=>x.type==="poached"&&x.risk!=null?"재계약 실패":TYPE_LABEL[x.type]||x.type||"—";
 const ours=x=>x.from===state.club||x.to===state.club;
 return `<section class="tm-history"><div class="tm-history-filter" role="radiogroup"><button type="button" data-tm-hf="ours" aria-pressed="true">우리 구단</button><button type="button" data-tm-hf="all" aria-pressed="false">리그 전체</button></div>${rows.length?`<div class="tm-history-table"><div class="tm-hrow tm-hhead"><span>시즌</span><span>선수</span><span>이동</span><span>유형</span><span>금액</span></div>${rows.map(x=>`<div class="tm-hrow" data-ours="${ours(x)}"><span>${esc(x.season)}</span><span><b>${esc(x.player)}</b><small>${esc(x.pos||"")}</small></span><span>${esc(x.from||"—")} → ${esc(x.to||"—")}</span><span><em class="tm-tag tm-t-${esc(x.type)}">${esc(label(x))}</em></span><span>${esc(money(x))}</span></div>`).join("")}</div>`:`<p class="tiny">아직 이적 기록이 없습니다. 스토브리그에서 영입·재계약·방출을 하면 여기에 쌓여요.</p>`}</section>`;
}
function setupHistoryTab(){
 const body=document.getElementById("dockBody");if(!body)return;
 const tabs=body.querySelector(".hol-tcs-tabs");if(!tabs||tabs.querySelector("[data-tm-tab]"))return;
 const btn=document.createElement("button");btn.type="button";btn.setAttribute("role","tab");btn.dataset.tmTab="1";btn.textContent="이적 기록";btn.setAttribute("aria-selected","false");
 tabs.append(btn);
 const panel=document.createElement("div");panel.className="tm-history-panel";panel.hidden=true;body.append(panel);
 const others=()=>[...body.children].filter(el=>el!==tabs&&el!==panel);
 let hiddenByUs=[];
 btn.onclick=()=>{
  tabs.querySelectorAll("[role=tab]").forEach(b=>b.setAttribute("aria-selected",String(b===btn)));
  hiddenByUs=others().filter(el=>!el.hidden);hiddenByUs.forEach(el=>el.hidden=true);
  panel.hidden=false;panel.innerHTML=historyMarkup();body.scrollTop=0;
  const apply=mode=>{panel.querySelectorAll("[data-tm-hf]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tmHf===mode)));panel.querySelectorAll(".tm-hrow[data-ours]").forEach(r=>r.hidden=mode==="ours"&&r.dataset.ours!=="true")};
  panel.querySelectorAll("[data-tm-hf]").forEach(b=>b.onclick=()=>apply(b.dataset.tmHf));apply("ours");
 };
 tabs.querySelectorAll("[role=tab]:not([data-tm-tab])").forEach(b=>b.addEventListener("click",()=>{if(panel.hidden)return;panel.hidden=true;btn.setAttribute("aria-selected","false");hiddenByUs.forEach(el=>el.hidden=false);hiddenByUs=[]},true));
}
if(typeof openDock==="function"){
 const base=openDock;
 openDock=function(tab){const ret=base.apply(this,arguments);if(tab==="records"){try{setupHistoryTab()}catch(e){console.warn("이적 기록 탭 오류",e)}}return ret};
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&panelCtx)closePanel()});
try{if(has()){applyAiRostersOnce()}}catch(e){}
})();
