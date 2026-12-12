/* AI 구단 선수 커리어 (2026-12-06 사용자 요청: "은퇴하거나 기량 하락하면 방출하고 다른 팀 선수나 내 팀 선수 영입할 수 있게, 실제처럼")
   스토브리그가 열릴 때 시즌마다 한 번:
   1) AI 선수 성장·하락: 내 선수와 같은 holGrowPlayer(나이·잠재력·수명 프로필), 팀 성적이 좋으면 조금 더 성장.
   2) 은퇴: 35세↑, 33세↑ OVR 80 미만, 30세↑ OVR 76 미만, 31세↑ 일부 확률.
   3) 방출: 팀 동료 평균보다 크게 떨어지면 FA로. 오래 뛴 프랜차이즈 스타(같은 팀 5시즌↑)는 웬만하면 남긴다.
   4) 빈자리 채우기(명성 높은 팀부터): FA, 다른 AI 팀 선수 영입(팀 명성·충성도·리그 이동 고려), 2군 콜업(LCK는 실제 LCK CL 명단),
      내 팀 선수 영입 제안(이적료, 수락/거절은 사용자).
   AI 팀 전력(holAiTeamRating)·경기 상대 능력치가 바뀐 OVR·로스터를 그대로 쓴다. 저장: state.aiCareer. */
(function(){
"use strict";
const C={
 RETIRE_AGE:35, RETIRE_AGE_LOW:33, RETIRE_LOW_OVR:80, VET_AGE:30, VET_LOW_OVR:76, LATE_AGE:31, LATE_RATE:.12, LATE_MAX_OVR:86,
 RELEASE_GAP:6, RELEASE_GAP_VET:4, LOYAL_SEASONS:5, LOYAL_MIN_OVR:78,
 POACH_MAX:6, POACH_EDGE:2, MOVE_NEED:1.5, CROSS_LEAGUE:1.5,
 OFFER_MAX:2, OFFER_RATE:.55, OFFER_EDGE:3,
 FA_YEARS:2, GAMES:18,
 // 2026-12-12 일방 이적(사용자 요청 "이적이 왜 트레이드로만?"): 계약 만료 FA 이동, 이적료 영입, FA 계약
 EXP_LEAVE_MAX:8, EXP_BASE:.42, EXP_LOY:.05,          // 계약 만료 선수 이탈(오프시즌 최대 8명, 충성도↑ 덜 떠남)
 FEE_MIN:3, FEE_MAX:6, FEE_EDGE:3, FA_EDGE:2,          // 전력 보강 영입 건수, 이적료 영입은 OVR +3↑, FA 계약은 +2↑
 IN_MAX:2, CAP_OVER:.6                                  // 한 팀 오프시즌 보강 최대 2명, 리그 1위 팀 평균 OVR +0.6 넘게는 못 모음
};
window.HOL_AI_CAREER_C=C;
const esc=v=>typeof fmSafeText==="function"?fmSafeText(v):String(v??"");
const has=()=>{try{return typeof state!=="undefined"&&state&&Array.isArray(state.roster)}catch(e){return false}};
const S=()=>Number(state?.season)||2027;
const K=n=>String(n||"").trim().toLowerCase();
const empty=n=>!n||/미정|공석/.test(n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const r1=v=>Math.round((Number(v)||0)*10)/10;
const inStove=()=>!!(state.stoveActive||state.finished||state.phase>=4);
function rng(seed){let h=2166136261;for(const ch of String(seed)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return ()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return ((h>>>0)%100000)/100000}}
const seedOf=()=>{try{return holCareerState().seed}catch(e){return 0}};
function store(){
 const a=state.aiCareer=state.aiCareer&&typeof state.aiCareer==="object"?state.aiCareer:{};
 a.players=a.players||{};a.retired=a.retired||{};a.fa=Array.isArray(a.fa)?a.fa:[];a.offers=Array.isArray(a.offers)?a.offers:[];
 return a;
}
function hist(e){state.transferHistory=Array.isArray(state.transferHistory)?state.transferHistory:[];state.transferHistory.push({season:S(),...e})}
const careerOwned=n=>{try{return !!state.careerSystems?.players?.[K(n)]}catch(e){return false}};
const onMyRoster=n=>has()&&state.roster.some(p=>K(p.n)===K(n));

/* ---------- 카드·나이·충성도 ---------- */
const baseCard=typeof holAiCard==="function"?holAiCard:(()=>null);
const normTeam=t=>String(t||"").toLowerCase().replace(/sk telecom|esports|gaming|e-sports|\.|\s/g,"");
function cardsOf(n){const out=[];try{for(const pos of POS)for(const p of PLAYERS[pos]||[])if(K(p.n)===K(n)&&!p.hiddenTeam)out.push(p)}catch(e){}return out}
// 같은 팀에서 연속으로 뛴 시즌 수(카드 기준)와 원클럽맨 여부
function tenureFromCards(n,team){
 const cards=cardsOf(n).sort((a,b)=>Number(b.season)-Number(a.season)),t=normTeam(team);
 const seasons=[...new Set(cards.map(c=>Number(c.season)))];
 let run=0;for(const y of seasons){const c=cards.find(x=>Number(x.season)===y);if(normTeam(c.team||c.currentTeam)===t)run++;else break}
 const oneClub=cards.length>=3&&cards.every(c=>normTeam(c.team||c.currentTeam)===t);
 return {run,oneClub};
}
function leagueOf(team){try{return Object.keys(ROSTERS_BY_LEAGUE_2027).find(l=>ROSTERS_BY_LEAGUE_2027[l]?.[team])||""}catch(e){return ""}}
function track(n,pos,team){
 const a=store(),k=K(n);if(a.players[k])return a.players[k];
 const card=baseCard(pos,n,S()),h=holCareerHash(seedOf()+"|ai|"+k);
 const r=Number(card?.r)||(HOL_UNKNOWN_CARD_OVR?.[leagueOf(team)]||80);
 let age=22+h%5;try{if(card)age=holCardAge({...card,career:undefined}).age+Math.max(0,S()-holCardYear(card))}catch(e){}
 // AI 선수 성장 한도: 어린 선수만 크게, 전성기 이후는 거의 없음(리그 전체 전력이 부풀지 않게)
 const pot=Math.min(HOL_CAREER_MAX_OVERALL,age<=21?r+4+h%9:age<=24?r+1+h%5:r+h%2);
 const lon=HOL_AGING_PROFILES?.[k]||[28+((h>>>20)%5===0?1:0),.87+(h>>>24)%27/100];
 const ten=tenureFromCards(n,team);
 return a.players[k]={n,pos,r,age,pot,lon,peak:r,team,since:S()-Math.max(1,ten.run)+1,oneClub:ten.oneClub};
}
// 현재 능력치·나이(내 구단 출신은 커리어 데이터)
function info(n,pos,team){
 const cp=state.careerSystems?.players?.[K(n)];
 if(cp)return {n,pos,r:Number(cp.r)||80,age:Number(cp.career?.age)||25,since:Number(cp.aiSince)||S(),oneClub:false,career:true};
 return track(n,pos,team);
}
function tenure(t){return Math.max(0,S()-(Number(t.since)||S())+1)}
function loyalty(t){let v=Math.min(8,tenure(t)*.8)+(t.oneClub?3:0);try{if(window.HolPersona&&!t.career)v+=(HolPersona.get(t).loyalty-3)*1.5}catch(e){}return v}

/* ---------- 팀 명성 ---------- */
const prestigeCache=new Map();
function historyScore(team){
 const t=normTeam(team);if(prestigeCache.has(t))return prestigeCache.get(t);
 const seen=new Map();
 try{for(const pos of POS)for(const p of PLAYERS[pos]||[]){
  if(normTeam(p.team||p.currentTeam)!==t)continue;const y=Number(p.season)||0,ach=String(p.ach||"");
  const v=/월즈 우승/.test(ach)?3:/MSI 우승/.test(ach)?1.5:/우승/.test(ach)?1:0;
  if(v>(seen.get(y)||0))seen.set(y,v);
 }}catch(e){}
 const v=Math.min(8,[...seen.values()].reduce((s,x)=>s+x,0));prestigeCache.set(t,v);return v;
}
const REGION_P={LCK:1.5,LPL:1.5,LEC:0,LCS:-1.5,LCP:-1.5};
function prestige(team){
 const rating=Number(typeof teamRating==="function"?teamRating(team):85)||85;
 const league=team===state.club?state.league:leagueOf(team);
 return rating+historyScore(team)*.6+(REGION_P[league]||0);
}
// 선수가 from → to로 옮길 마음이 있는가: 명성 차 - 충성도 - 리그 이동 부담 + 운
function willing(t,from,to,rnd){
 const fromL=from===state.club?state.league:leagueOf(from),toL=leagueOf(to);
 const diff=prestige(to)-prestige(from)-loyalty(t)-(fromL&&toL&&fromL!==toL?C.CROSS_LEAGUE:0)+(rnd()*4-2);
 return diff>=C.MOVE_NEED;
}

/* ---------- 성장·하락 ---------- */
function grow(t,perf){
 const flat=Object.fromEntries(HOL_CAREER_ATTRIBUTES.map(k=>[k,t.r]));
 const pseudo={n:t.n,pos:t.pos,r:t.r,season:2027,career:{age:t.age,potential:t.pot,longevity:t.lon,abilities:flat,peak:t.peak,prospect:t.age<=21,legacyGrowth:true}};
 const next=holGrowPlayer(pseudo,perf,C.GAMES,HOL_TRAINING_GAIN,"balanced");
 t.r=r1(next.r);t.age=next.career.age;t.peak=Math.max(t.peak||0,t.r);
}
function retireRule(t,rnd){
 const age=Number(t.age)||0,r=Number(t.r)||0;
 return age>=C.RETIRE_AGE||(age>=C.RETIRE_AGE_LOW&&r<C.RETIRE_LOW_OVR)||(age>=C.VET_AGE&&r<C.VET_LOW_OVR)||(age>=C.LATE_AGE&&r<C.LATE_MAX_OVR&&rnd()<C.LATE_RATE);
}

/* ---------- 2군 콜업 ---------- */
const PRE=["Ra","Ky","Zen","Lu","Mo","Ha","Ji","So","Ve","Ar","Do","Ri","Ta","No","Se","Yu","Ka","Mi","Ro","Fe","Bi","Cha","Eu","Gi","Hwa","Ix","Jo","Le","Pa","Qu","Su","Wo"];
const SUF=["on","ra","x","ki","ne","ro","th","ly","mi","n","so","de","ka","rin","vo","ze","ul","an","ix","ru"];
function takenNames(){
 const s=new Set();
 try{for(const pos of POS)for(const p of PLAYERS[pos]||[])s.add(K(p.n))}catch(e){}
 for(const k of Object.keys(store().players))s.add(k);
 try{for(const p of state.academy?.players||[])s.add(K(p.n))}catch(e){}
 for(const p of state.roster||[])s.add(K(p.n));
 return s;
}
function rookie(team,league,pos,rnd){
 const a=store(),taken=takenNames(),inRosters=new Set();
 try{for(const b of Object.values(ROSTERS_BY_LEAGUE_2027))for(const names of Object.values(b))(names||[]).forEach(n=>inRosters.add(K(n)))}catch(e){}
 let n="",by=0;
 const real=(window.HOL_ACADEMY_REAL||{})[team];
 if(Array.isArray(real)){const row=real.find(x=>x&&x[1]===pos&&!inRosters.has(K(x[0]))&&!a.players[K(x[0])]&&!a.retired[K(x[0])]&&!(state.academy?.players||[]).some(p=>K(p.n)===K(x[0]))&&!onMyRoster(x[0]));if(row){n=row[0];by=Number(row[2])||0}}
 for(let i=0;!n&&i<200;i++){const c=PRE[Math.floor(rnd()*PRE.length)]+SUF[Math.floor(rnd()*SUF.length)]+(i>150?String(i):"");if(!taken.has(K(c))&&!a.retired[K(c)])n=c}
 if(!n)n=`${team.split(" ")[0]} ${pos} ${S()}`;
 const age=by?clamp(S()+1-by,17,24):17+Math.floor(rnd()*3);
 const lo=({LCK:77,LPL:76,LEC:73,LCS:71,LCP:71})[league]||73,r=lo+Math.floor(rnd()*6);
 // 리그별 유망주 수준: LCK·LPL > LEC > LCS·LCP (국제전 지역 구도 유지)
 const potBase=({LCK:88,LPL:87,LEC:79,LCS:76,LCP:76})[league]||85;
 const pot=Math.min(HOL_CAREER_MAX_OVERALL,Math.max(r+3,potBase+Math.floor(rnd()*7+rnd()*6)-Math.max(0,age-20)*1.5));
 const h=holCareerHash(seedOf()+"|ai|"+K(n));
 // 나이는 다음 시즌 기준(스토브리그에서 입단 → 시즌 시작 때 그 나이)
 a.players[K(n)]={n,pos,r,age,pot,lon:[28+((h>>>20)%5===0?1:0),.87+(h>>>24)%27/100],peak:r,team,since:S()+1,rookie:true,real:!!by};
 return a.players[K(n)];
}

/* ---------- 시즌 처리 ---------- */
function aiTeams(){
 const out=[];
 for(const [league,book] of Object.entries(ROSTERS_BY_LEAGUE_2027))for(const [team,names] of Object.entries(book))if(team!==state.club&&Array.isArray(names))out.push({team,league,names});
 return out;
}
function setSlot(team,pos,n){
 state.aiRosterOverrides=state.aiRosterOverrides||{};
 (state.aiRosterOverrides[team]=state.aiRosterOverrides[team]||{})[pos]=n;
 const L=leagueOf(team);if(L)ROSTERS_BY_LEAGUE_2027[L][team][POS.indexOf(pos)]=n;
}
function applyAll(){try{HolNegotiation.applyAiRosters()}catch(e){try{holTeamRatingCache.clear()}catch(_){}}}
function fee(p){try{return holCareerPrice(p).fee}catch(e){return 0}}
function salaryOf(p){try{return holCareerPrice(p).salary}catch(e){return 0}}
// AI 선수 계약: 처음 보는 선수는 0~2시즌 남은 것으로(해시), 새로 입단하면 1~3시즌
function contractEnd(t){if(t.until==null){const h=holCareerHash(seedOf()+"|aiuntil|"+K(t.n));t.until=S()+(h%3)}return t.until}
function signTerm(t,season,rnd){t.until=season+1+Math.floor(rnd()*3)}
function teamAvg(team){
 const L=leagueOf(team),names=L?ROSTERS_BY_LEAGUE_2027[L][team]:null;if(!names)return 80;
 let s=0,c=0;names.forEach((n,i)=>{if(empty(n)||onMyRoster(n))return;s+=Number(info(n,POS[i],team).r)||80;c++});return c?s/c:80;
}
// 구단 이적료 예산: 명성(전력·우승 이력·지역) 기준
function budgetOf(team){return clamp(Math.round((prestige(team)-82)*12),15,160)}
function movedNow(n){const t=store().players[K(n)];return !!t&&Number(t.since)>S()}

function processSeason(force){
 if(!has()||typeof ROSTERS_BY_LEAGUE_2027==="undefined")return null;
 const a=store(),season=S();
 if(a.season===season&&!force)return null;
 applyAll();
 const rnd=rng(seedOf()+"|aicareer|"+season),teams=aiTeams(),vac=[],log={grow:0,retired:0,released:0,filled:0,poached:0,offers:0};
 // 리그 평균 대비 팀 전력 → 선수 성장 보정(-.5~.5)
 const rating=new Map(teams.map(t=>[t.team,Number(teamRating(t.team))||85]));
 const leagueAvg={};for(const t of teams)(leagueAvg[t.league]=leagueAvg[t.league]||[]).push(rating.get(t.team));
 for(const l in leagueAvg)leagueAvg[l]=leagueAvg[l].reduce((x,y)=>x+y,0)/leagueAvg[l].length;
 // 1) 성장·하락 (내 구단 출신은 커리어 정산에서 이미 처리됨)
 for(const t of teams)t.names.forEach((n,i)=>{
  if(empty(n)||onMyRoster(n))return;const pos=POS[i];
  if(careerOwned(n))return;
  const p=track(n,pos,t.team);
  if(p.team!==t.team){p.team=t.team;p.since=season}
  const perf=clamp((rating.get(t.team)-leagueAvg[t.league])/8,-.5,.5)+(rnd()-.5)*.4;
  grow(p,perf);log.grow++;
 });
 for(const f of a.fa){const p=a.players[f.k];if(p)grow(p,-.3)}
 // 2) 은퇴 3) 방출
 for(const t of teams){
  const cur=t.names.map((n,i)=>empty(n)?null:info(n,POS[i],t.team));
  t.names.forEach((n,i)=>{
   const pos=POS[i];
   if(empty(n)){vac.push({team:t.team,league:t.league,pos});return}
   if(onMyRoster(n)){vac.push({team:t.team,league:t.league,pos,quiet:true});return}   // 내가 영입해 간 선수
   const p=cur[i];
   if(retireRule(p,rnd)){
    a.retired[K(n)]=season;hist({player:n,pos,from:t.team,to:"은퇴",type:"ai_retired",ovr:p.r,age:p.age,seasons:tenure(p)});
    vac.push({team:t.team,league:t.league,pos});log.retired++;return;
   }
   const others=cur.filter((x,j)=>x&&j!==i);const avg=others.length?others.reduce((s,x)=>s+x.r,0)/others.length:p.r;
   const protectedStar=tenure(p)>=C.LOYAL_SEASONS&&p.r>=C.LOYAL_MIN_OVR;
   const gap=p.age>=29?C.RELEASE_GAP_VET:C.RELEASE_GAP;
   if(!protectedStar&&!p.rookie&&p.r<avg-gap&&p.r<84){
    a.fa.push({k:K(n),since:season,pos,from:t.team});
    hist({player:n,pos,from:t.team,to:"FA",type:"ai_released",ovr:p.r,age:p.age});
    vac.push({team:t.team,league:t.league,pos});log.released++;
   }
  });
 }
 // 리그별 전력 상한(시작 시점 1위 팀 평균 + CAP_OVER): 보강 영입이 한 팀에 몰리지 않게
 const cap={};for(const t of teams)cap[t.league]=Math.max(cap[t.league]||0,teamAvg(t.team)+C.CAP_OVER);
 // 3-2) 계약 만료: 충성도 낮고 돈·야망 큰 선수일수록 FA 시장으로 나간다(OVR 높은 순, 최대 EXP_LEAVE_MAX명)
 const exp=[];
 for(const t of teams)t.names.forEach((n,i)=>{
  const pos=POS[i];
  if(empty(n)||onMyRoster(n)||careerOwned(n)||a.retired[K(n)]||vac.some(v=>v.team===t.team&&v.pos===pos))return;
  const p=a.players[K(n)];if(!p||Number(p.since)>season||contractEnd(p)>season)return;
  exp.push({t,pos,p});
 });
 exp.sort((x,y)=>y.p.r-x.p.r);
 let left=0;const avgOf=new Map();
 for(const e of exp){
  const p=e.p;let tr={};try{if(window.HolPersona)tr=HolPersona.get(p)}catch(_){}
  if(!avgOf.has(e.t.team))avgOf.set(e.t.team,teamAvg(e.t.team));
  let chance=C.EXP_BASE-loyalty(p)*C.EXP_LOY+((tr.money||3)-3)*.06+((tr.ambition||3)-3)*.05+clamp((p.r-avgOf.get(e.t.team))/12,-.1,.2)-(p.age>=31?.1:0);
  if(left<C.EXP_LEAVE_MAX&&rnd()<clamp(chance,.03,.7)){
   a.fa.push({k:K(p.n),since:season,pos:e.pos,from:e.t.team,expired:true});
   hist({player:p.n,pos:e.pos,from:e.t.team,to:"FA",type:"ai_expired",ovr:p.r,age:p.age});
   vac.push({team:e.t.team,league:e.t.league,pos:e.pos});left++;log.expired=(log.expired||0)+1;
  }else{p.until=season+1+Math.floor(rnd()*2)}   // 재계약(조용히)
 }
 // 4) 빈자리 채우기: 명성 높은 팀부터
 vac.sort((x,y)=>prestige(y.team)-prestige(x.team));
 const offersLeft={n:C.OFFER_MAX-a.offers.filter(o=>o.season===season).length};
 let guard=0;
 while(vac.length&&guard++<400){
  const v=vac.shift();
  const res=fill(v,a,rnd,season,offersLeft,log,true);
  if(res?.chain)vac.push(res.chain);
 }
 // 5) 전력 보강: 명성·예산 있는 팀이 약한 포지션에 FA 계약 또는 이적료 영입(트레이드는 transfer-market.js에서 가끔만)
 market(a,rnd,season,offersLeft,log,cap);
 // FA로 오래 남은 선수는 은퇴
 a.fa=a.fa.filter(f=>{
  const p=a.players[f.k];if(!p)return false;
  if(season-f.since>=C.FA_YEARS||retireRule(p,rnd)){a.retired[f.k]=season;hist({player:p.n,pos:p.pos,from:"FA",to:"은퇴",type:"ai_retired",ovr:p.r,age:p.age});return false}
  return true;
 });
 a.season=season;a.lastLog=log;
 applyAll();
 return log;
}
// 한 자리 채우기. chain: 다른 팀에서 데려와서 새로 생긴 빈자리
function fill(v,a,rnd,season,offersLeft,log,allowMove){
 const {team,league,pos}=v;
 // 후보 1: FA(AI 방출 선수 + 내 구단에서 나간 선수)
 const fa=[];
 for(const f of a.fa){if(f.pos!==pos||(f.from===team&&f.since===season))continue;const p=a.players[f.k];if(p&&!a.retired[f.k])fa.push({kind:"fa",p,r:p.r,f})}
 try{for(const [k,cp] of Object.entries(state.careerSystems?.players||{})){
  if(cp.aiTeam||cp.pos!==pos||a.retired[k]||onMyRoster(cp.n)||inAnyRoster(cp.n))continue;
  fa.push({kind:"myfa",p:{n:cp.n,pos,r:Number(cp.r)||75,age:Number(cp.career?.age)||25},r:Number(cp.r)||75,cp,k});
 }}catch(e){}
 fa.sort((x,y)=>y.r-x.r);
 const bestFa=fa[0]||null;
 const rook={kind:"rookie",r:(({LCK:78.5,LPL:78.5,LEC:75.5,LCS:73.5,LCP:73.5})[league]||75.5)+1.5};   // 기대치(잠재력 가산)
 let base=bestFa&&bestFa.r>=rook.r-1?bestFa:rook;
 // 후보 2: 다른 AI 팀 선수(명성·충성도 고려)
 let move=null;
 if(allowMove&&log.poached<C.POACH_MAX){
  const pool=[];
  for(const t of aiTeams()){
   if(t.team===team)continue;const n=t.names[POS.indexOf(pos)];if(empty(n)||onMyRoster(n))continue;
   const p=info(n,pos,t.team);if(p.career||p.r<base.r+C.POACH_EDGE)continue;
   if(tenure(p)<1&&p.since>season)continue;          // 이번 오프시즌에 막 옮긴 선수
   pool.push({p,from:t.team,fromLeague:t.league});
  }
  pool.sort((x,y)=>y.p.r-x.p.r);
  for(const c of pool.slice(0,8)){if(willing(c.p,c.from,team,rnd)){move=c;break}}
 }
 // 후보 3: 내 팀 선수 영입 제안(수락은 사용자)
 if(offersLeft.n>0&&inStove()&&rnd()<C.OFFER_RATE){
  const mine=state.roster.find(p=>p.pos===pos);
  const due=p=>{try{return HolNegotiation.contractUntil(p)<=season}catch(e){return false}};
  if(mine&&!due(mine)&&Number(mine.r)>=Math.max(base.r,move?.p.r||0)+C.OFFER_EDGE&&!a.offers.some(o=>o.season===season&&K(o.n)===K(mine.n))){
   const t={r:mine.r,since:season-(Number(mine.contractSeasons)||0)+1,oneClub:false};
   let tr={};try{tr=HolNegotiation.traits(mine)}catch(e){}
   const lean=((tr.ambition||3)-(tr.loyalty||3))*.8;
   if(willing(t,state.club,team,()=>clamp(.5+lean/4+(rnd()-.5)*.5,0,1))){
    const amount=r1(fee(mine)*(1.1+rnd()*.3));
    a.offers.push({season,team,league,n:mine.n,pos,fee:amount,status:"open"});
    offersLeft.n--;log.offers++;
   }
  }
 }
 if(move){
  const fromPos=POS.indexOf(pos);
  setSlot(team,pos,move.p.n);setSlot(move.from,pos,"공석");
  move.p.team=team;move.p.since=season+1;signTerm(move.p,season,rnd);
  hist({player:move.p.n,pos,from:move.from,to:team,type:"ai_transfer",ovr:move.p.r,fee:fee({...move.p,r:move.p.r})});
  log.poached++;log.filled++;
  return {chain:{team:move.from,league:move.fromLeague,pos}};
 }
 if(base.kind==="fa"){
  setSlot(team,pos,base.p.n);base.p.team=team;base.p.since=season+1;signTerm(base.p,season,rnd);a.fa=a.fa.filter(f=>f!==base.f);
  hist({player:base.p.n,pos,from:"FA",to:team,type:"ai_signed",ovr:base.r,salary:salaryOf(base.p)});log.filled++;return null;
 }
 if(base.kind==="myfa"){
  setSlot(team,pos,base.p.n);base.cp.aiTeam=team;base.cp.aiSince=season+1;
  hist({player:base.p.n,pos,from:"FA",to:team,type:"ai_signed",ovr:base.r,salary:salaryOf(base.p)});log.filled++;return null;
 }
 const p=rookie(team,league,pos,rnd);
 setSlot(team,pos,p.n);signTerm(p,season,rnd);
 hist({player:p.n,pos,from:"2군",to:team,type:"ai_promoted",ovr:p.r,age:p.age});log.filled++;
 return null;
}
function market(a,rnd,season,offersLeft,log,cap){
 const want=C.FEE_MIN+Math.floor(rnd()*(C.FEE_MAX-C.FEE_MIN+1));
 const buyers=aiTeams().map(t=>({t,w:prestige(t.team)+rnd()*4})).sort((x,y)=>y.w-x.w);
 const incoming=new Map();let done=0;
 for(const {t} of buyers){
  if(done>=want)break;
  if((incoming.get(t.team)||0)>=C.IN_MAX)continue;
  const budget=budgetOf(t.team);
  const slots=t.names.map((n,i)=>({i,n,r:empty(n)||onMyRoster(n)?0:Number(info(n,POS[i],t.team).r)||0})).sort((x,y)=>x.r-y.r);
  for(const s of slots.slice(0,2)){
   const pos=POS[s.i],avg=teamAvg(t.team);
   const fits=r=>avg+(r-s.r)/5<=(cap[t.league]||99);
   // FA 계약 후보
   let best=null;
   for(const f of a.fa){if(f.pos!==pos||f.from===t.team)continue;const p=a.players[f.k];if(!p||a.retired[f.k]||p.r<s.r+C.FA_EDGE||!fits(p.r))continue;if(!best||p.r>best.p.r)best={kind:"fa",p,f}}
   // 이적료 영입 후보(다른 AI 팀, 이번 오프시즌 이동·원클럽맨 제외, 예산 안)
   for(const o of aiTeams()){
    if(o.team===t.team)continue;const n=o.names[s.i];if(empty(n)||onMyRoster(n)||careerOwned(n)||movedNow(n))continue;
    const p=info(n,pos,o.team);if(p.r<s.r+C.FEE_EDGE||!fits(p.r)||(best&&p.r<=best.p.r))continue;
    if(loyalty(p)>=4)continue;
    const cost=r1(fee(p)*(1+rnd()*.25));if(cost>budget)continue;
    if(!willing(p,o.team,t.team,rnd))continue;
    best={kind:"fee",p,from:o.team,fromLeague:o.league,cost};
   }
   if(!best)continue;
   // 밀려난 주전은 FA로(다른 팀이 데려갈 수 있음)
   if(!empty(s.n)&&!onMyRoster(s.n)){
    const cp=state.careerSystems?.players?.[K(s.n)];
    if(cp)delete cp.aiTeam;else{a.fa.push({k:K(s.n),since:season,pos,from:t.team});info(s.n,pos,t.team)}
    hist({player:s.n,pos,from:t.team,to:"FA",type:"ai_released",ovr:s.r});
   }
   setSlot(t.team,pos,best.p.n);best.p.team=t.team;best.p.since=season+1;signTerm(best.p,season,rnd);
   if(best.kind==="fa"){
    a.fa=a.fa.filter(f=>f!==best.f);
    hist({player:best.p.n,pos,from:"FA",to:t.team,type:"ai_signed",ovr:best.p.r,salary:salaryOf(best.p)});
   }else{
    setSlot(best.from,pos,"공석");
    hist({player:best.p.n,pos,from:best.from,to:t.team,type:"ai_transfer",ovr:best.p.r,fee:best.cost});
    // 판 팀은 바로 빈자리를 채운다(FA·다른 팀·2군)
    const q=[{team:best.from,league:best.fromLeague,pos}];let g=0;
    while(q.length&&g++<20){const r=fill(q.shift(),a,rnd,season,offersLeft,log,true);if(r?.chain)q.push(r.chain)}
   }
   incoming.set(t.team,(incoming.get(t.team)||0)+1);done++;log.market=(log.market||0)+1;
   break;   // 한 팀은 한 번에 한 자리씩
  }
 }
}
function inAnyRoster(n){const k=K(n);try{for(const b of Object.values(ROSTERS_BY_LEAGUE_2027))for(const names of Object.values(b))if((names||[]).some(x=>K(x)===k))return true}catch(e){}return false}
// 스토브리그 중 내가 AI 팀 선수를 데려가면, 다음 시즌 시작 전에 그 팀 빈자리를 채운다.
function reconcile(){
 if(!has())return;
 const a=store(),rnd=rng(seedOf()+"|aireconcile|"+S()),log={poached:C.POACH_MAX,filled:0};
 let changed=false;
 for(const t of aiTeams())t.names.forEach((n,i)=>{
  if(!empty(n)&&(onMyRoster(n)||a.retired[K(n)])){fill({team:t.team,league:t.league,pos:POS[i]},a,rnd,S(),{n:0},log,false);changed=true}
 });
 if(changed)applyAll();
}

/* ---------- 내 선수 영입 제안 ---------- */
function openOffers(){if(!has()||!inStove())return [];return store().offers.filter(o=>o.season===S()&&o.status==="open"&&state.roster.some(p=>K(p.n)===K(o.n)))}
function accept(o){
 const i=state.roster.findIndex(p=>K(p.n)===K(o.n));if(i<0){o.status="void";return}
 const p=state.roster[i];
 state.roster.splice(i,1);
 try{if(typeof stoveVacancyQueue!=="undefined")stoveVacancyQueue.push(p.pos)}catch(e){}
 try{normalizeRosterOrder()}catch(e){}
 holCareerTransaction("income",o.fee,`${p.n} 이적료 (${o.team})`,"transfer");
 // 그 자리에 임시로 들어갔던 선수는 FA·2군으로 되돌린다
 const a=store(),L=leagueOf(o.team),prev=L?ROSTERS_BY_LEAGUE_2027[L][o.team][POS.indexOf(p.pos)]:null;
 if(prev&&K(prev)!==K(p.n)){
  const tp=a.players[K(prev)],h=state.transferHistory||[];
  const idx=h.map((x,j)=>[x,j]).reverse().find(([x])=>x.season===S()&&K(x.player)===K(prev)&&x.to===o.team&&/ai_promoted|ai_signed/.test(x.type))?.[1];
  if(idx!=null){const type=h[idx].type;h.splice(idx,1);if(type==="ai_promoted")delete a.players[K(prev)];else if(tp)a.fa.push({k:K(prev),since:S(),pos:p.pos,from:o.team})}
 }
 const career=holCareerState(),{stats,phaseStats,...rest}=p;
 career.players[K(p.n)]={...(career.players[K(p.n)]||{}),...rest,aiTeam:o.team,aiSince:S()+1};
 setSlot(o.team,p.pos,p.n);
 hist({player:p.n,pos:p.pos,from:state.club,to:o.team,type:"sold",fee:o.fee,salary:p.salary,ovr:p.r});
 o.status="accepted";applyAll();
}
function refreshStove(){
 try{save()}catch(e){}
 try{renderContractChoices();renderStoveRosterAfterChange();updateVacancyUI();if(typeof holRenderMarket==="function")holRenderMarket();syncStoveProgressAction()}catch(e){}
}
function offersMarkup(){
 const list=openOffers();if(!list.length)return "";
 return `<section class="aic-offers" aria-label="영입 제안"><div class="aic-offers-head"><b>영입 제안 ${list.length}건</b><small>다른 구단이 우리 선수를 원합니다 · 수락하면 이적료를 받고 선수가 떠나요</small></div>${list.map(o=>{
  const p=state.roster.find(x=>K(x.n)===K(o.n));
  let crest="";try{crest=teamBadgeMarkup(o.team)}catch(e){}
  return `<article class="aic-offer"><div class="aic-offer-team">${crest}<span><b>${esc(o.team)}</b><small>${esc(o.league)}</small></span></div><div class="aic-offer-player"><em>${esc(o.pos)}</em><b>${esc(o.n)}</b><small>OVR ${esc(p?.r)} · 연봉 ${Number(p?.salary||0).toFixed(1)}억</small></div><div class="aic-offer-fee"><small>이적료</small><b>${esc(o.fee)}억</b></div><div class="aic-offer-actions"><button type="button" data-aic-accept="${esc(o.n)}">수락</button><button type="button" class="ghost" data-aic-decline="${esc(o.n)}">거절</button></div></article>`;
 }).join("")}</section>`;
}
function mountOffers(){
 const root=document.getElementById("stoveCandidate");if(!root||!has())return;
 root.querySelector(".aic-offers")?.remove();
 const html=offersMarkup();if(!html)return;
 const news=root.querySelector(".tm-news");
 if(news)news.insertAdjacentHTML("afterend",html);else root.insertAdjacentHTML("afterbegin",html);
}
document.addEventListener("click",e=>{
 const acc=e.target.closest?.("[data-aic-accept]"),dec=e.target.closest?.("[data-aic-decline]");
 if(!acc&&!dec)return;
 e.preventDefault();e.stopPropagation();
 const name=(acc||dec).dataset[acc?"aicAccept":"aicDecline"],o=openOffers().find(x=>esc(x.n)===name);if(!o)return;
 if(acc){accept(o);toast(`${o.n} → ${o.team} 이적 · 이적료 ${o.fee}억`)}else{o.status="declined";toast(`${o.team}의 ${o.n} 영입 제안을 거절했습니다.`)}
 refreshStove();mountOffers();
},true);

/* ---------- 기존 함수 연결 ---------- */
// AI 선수 카드: 나이 든(성장한) OVR, 2군 콜업 선수 카드
if(typeof holAiCard==="function"){
 const prev=holAiCard;
 holAiCard=function(pos,n,season){
  const card=prev.apply(this,arguments);
  try{
   if(has()&&!careerOwned(n)){const t=state.aiCareer?.players?.[K(n)];if(t)return {...(card||{n:t.n,team:t.team,season:Number(season)||S(),aiRookie:true}),pos:card?.pos||pos,r:t.r}}
  }catch(e){}
  return card;
 };
}
// 경기 상대 선수 능력치도 바뀐 OVR 기준
if(typeof buildEnemyMatchRoster==="function"){
 const prev=buildEnemyMatchRoster;
 buildEnemyMatchRoster=function(){
  const out=prev.apply(this,arguments);
  try{
   if(!has()||!state.aiCareer)return out;
   return out.map(p=>{
    if(!p||careerOwned(p.n))return p;const t=state.aiCareer.players[K(p.n)];if(!t)return p;
    const d=t.r-(Number(p.r)||t.r);if(!d)return p;
    const bump=o=>{if(!o)return o;const c={...o};for(const k of ["laning","teamfight","macro"])if(typeof c[k]==="number")c[k]=r1(c[k]+d);return c};
    return {...p,r:t.r,abilities:bump(p.abilities),career:p.career?{...p.career,abilities:bump(p.career.abilities)}:p.career};
   });
  }catch(e){return out}
 };
}
// 이적 시장: 은퇴 선수 제외, 바뀐 OVR, 방출 선수는 FA
if(typeof holMarketCandidates==="function"){
 const prev=holMarketCandidates;
 holMarketCandidates=function(){
  const list=prev.apply(this,arguments);
  try{
   if(!has()||!state.aiCareer)return list;
   const a=state.aiCareer,fa=new Set(a.fa.map(f=>f.k));
   return list.filter(p=>!a.retired[K(p.n)]).map(p=>{
    if(p.academy||careerOwned(p.n))return p;const t=a.players[K(p.n)];if(!t)return p;
    const team=fa.has(K(p.n))?"FA":t.team;
    return {...p,r:t.r,team,currentTeam:team};
   }).sort((x,y)=>Number(y.r)-Number(x.r));
  }catch(e){return list}
 };
}
if(typeof renderStove==="function"){
 const prev=renderStove;
 renderStove=function(){
  try{if(has()&&(state.finished||state.phase>=4)&&store().season!==S()){processSeason();save()}}catch(e){console.warn("AI 선수 시즌 처리 오류",e)}
  const ret=prev.apply(this,arguments);
  try{mountOffers()}catch(e){}
  return ret;
 };
}
if(typeof holRenderMarket==="function"){
 const prev=holRenderMarket;
 holRenderMarket=function(){const ret=prev.apply(this,arguments);try{mountOffers()}catch(e){}return ret};
}
if(typeof completeStove==="function"){
 const prev=completeStove;
 completeStove=function(){
  try{if(has()){reconcile();store().offers.forEach(o=>{if(o.status==="open"&&o.season===S())o.status="expired"})}}catch(e){console.warn("AI 로스터 정리 오류",e)}
  return prev.apply(this,arguments);
 };
}
function tradeBlocked(n,pos,team){try{if(!has()||careerOwned(n))return false;const t=info(n,pos,team);return loyalty(t)>=4}catch(e){return false}}
window.HolAiCareer={C,tradeBlocked,movedNow,teamAvg,processSeason,reconcile,prestige,willing,info,store,accept,openOffers};
})();
