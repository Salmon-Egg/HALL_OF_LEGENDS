/* Career development, finances and roster history. */
const HOL_CAREER_ATTRIBUTES = ["laning", "mechanics", "teamfight", "macro", "consistency", "championPool"];
// 실제 출생연도(Leaguepedia·Liquipedia, 2026-12-01 조회). 여기 없는 선수는 데뷔연도로 추정한 나이로 표시된다.
const HOL_BIRTH_YEARS = {
  wayward:2001, mark:1999, zika:2003, weiwei:2000, hang:2003, shy:1991, cloudtemplar:1988, rapidstar:1993, woong:1990, madlife:1992, ssumday:1996, kakao:1995, arrow:1994, hachani:1994,
  "369":2001, adam:2001, bin:2003, breathe:2001, brokenblade:2000, burdol:2003, canna:2000, casting:2003, clear:2002, cube:2002, cuvee:1996, doran:2000,
  dudu:2001, duke:1994, flandre:1998, frog:2005, gakgos:2008, gimgoon:1995, haetae:2006, hoya:2000, impact:1995, keshi:2006, kiin:1999, kingen:2000,
  kryze:1999, looper:1993, marin:1991, morgan:2001, myrwn:2003, nuguri:1999, perfect:2004, pun:2002, rooster:2005, sheer:2005, shushei:1989, siwoo:2007,
  smeb:1995, soboro:2004, stanley:1991, thanatos:2004, theshy:1999, tracyn:2005, xiaoxu:2003, zamudo:2004, zdz:2001, zest:2003, zeus:2004, zoom:1997,
  zuian:2005, ale:2001, alley:2004, oscar:2000, wizer:1998, khan:1995, rascal:1997, godlike:1993, cola:1994, wunder:1998,
  oner:2002, canyon:2001, peanut:1998, xun:2002, kanavi:2000, jiejie:2001, pyosik:2000, tarzan:1999, skewmond:2004, josedeodo:2000, hizto:2007, cyanide:1994,
  lilballz:1988, bengi:1993, dandy:1994, ambition:1992, ning:1998, tian:2000, clid:1999, lucid:2005, leyan:2002, y1han:1999, alex:2000, sharvel:2007,
  raptor:2004, vincenzo:2004, gideon:2003, cuzz:1999, yike:2000, lyncas:2003, thayger:2002, elyoya:2000, rhilech:2005, zicssi:2002, daglas:2005, razork:2000,
  sheo:2001, blaber:2000, kryra:2005, yukino:2006, inspired:2002, gryffinn:2006, wei:2002, junjia:2002, heng:2001, guwon:2003, tyrion:2006, junhao:2004,
  h4cker:1999, re0:2007, climber:2004, croco:2000, mightybear:1995, umti:1999, chieftain:2000, insec:1993, score:1992, jankos:1995, sofm:1998,
  faker:1996, chovy:2001, knight:2000, scout:1998, zeka:2002, showmaker:2000, xiaohu:1998, shanks:2001, caps:1999, quid:2004, dire:2006, xpeke:1992,
  toyz:1992, pawn:1997, crown:1995, rookie:1997, doinb:1996, yagao:1998, kuro:1994, forge:2000, cool:1994, bing:1994, rather:1996, bdd:1999,
  vicla:2003, calix:2007, roamer:2003, clozer:2003, vladi:2005, feisty:2003, kyeahoo:2005, jojopyun:2004, karis:2003, slowq:2004, kamiloo:2005, jackies:2004,
  guti:2004, loki:2005, hwichan:2006, saint:2005, darkwings:2000, quad:2002, bulldog:2005, hongq:2007, tangyuan:2004, nia:2006, care:2004, heru:2006,
  creme:2003, linfeng:2005, saber:2005, firerain:1998, justice:1998, lava:1999, yaharong:2000, wh1t3zz:1993, corn:1997, angel:2000,
  gumayusi:2002, ruler:1998, viper:2000, elk:2001, deft:1996, peyz:2005, jackeylove:2000, hope:2000, "hans sama":1999, yeon:2001, eddie:2003, bebe:1991,
  piglet:1994, imp:1995, bang:1996, lwx:1998, ghost:1999, pray:1994, nuclear:1997, aiming:2000, west:1997, taeyoon:2002, smash:2006, noah:2001,
  teddy:1998, deokdam:2000, doggo:2003, harpoon:2005, caliste:2006, carzzy:2002, supa:2000, "3xa":2003, samd:2001, hype:2003, jopa:2003, toasty:2006,
  zven:1997, berserker:2003, rahel:2004, massu:2004, fbi:1999, diable:2007, leave:2002, assum:2003, gala:2001, shaoye:2001, "1xn":2004, photic:2002,
  about:2005, ahn:2001, lp:2002, hena:1999, uzi:1997, perkz:1998, huanfeng:2001,
  keria:2002, lehends:1998, missing:2001, meiko:1998, beryl:1997, crisp:1998, ming:1998, kael:2004, on:2003, labrov:2002, corejj:1994, bie:1999,
  mellisan:1989, mistake:1989, poohmandu:1991, mata:1994, wolf:1996, baolan:1999, delight:2002, duro:2002, gorilla:1994, life:2000, career:2004, cloud:2007,
  kellin:2001, quantum:2004, andil:2002, namgung:2003, bluffing:2008, mikyx:1998, piero:2002, busio:2003, alvaro:2003, parus:2003, lospa:2002, fleshy:2000,
  jun:2000, targamas:2000, cryogen:2007, isles:2001, huhi:1995, vulcan:1999, ackerman:2002, parukia:2006, vampire:2005, ycx:2000, fengyue:2005, erha:2003,
  feather:2003, zhuo:2001, ke:1998, xiaoxia:2004, minit:1998, zzus:1998, tabe:1991, zero:1994, swordart:1996, puff:1999,
  rekkles:1996
};
// 이 연도보다 앞선 카드는 "그 시즌의 기량을 담은 과거 카드"로 보고 더 성장하지 않는다(나이에 따른 하락만 적용).
const HOL_CURRENT_CARD_YEAR = 2026;
// 어떤 카드도 이 능력치를 넘지 않는다.
const HOL_CAREER_MAX_OVERALL = 99;
const HOL_AGING_PROFILES = {faker:[30,.57], peanut:[29,.68], deft:[30,.66]};
const HOL_CAREER_TIER_FLOORS = {"S+":95, S:92, "A+":89, A:86, B:82, C:78, "유망주":68};
// V5.55: 시즌별 훈련 투자 선택(0/5/10억)은 없애고, 그 비용을 구단 고정 지출로 바꿨다.
// 성장은 모든 팀이 같은 기본 육성 효과를 받고, 선수단 탭에서 선수별 육성 방향(분배)만 정한다.
const HOL_TRAINING_GAIN = .5;
const HOL_OPERATING_COSTS = [
  {label:"구단 전기세", amount:1.5}, {label:"시설 임대료", amount:5}, {label:"선수단 식비", amount:1.5},
  {label:"코칭스태프·분석관 인건비", amount:5}, {label:"선수 케어(피지컬·멘탈 코치)", amount:1.5},
  {label:"스크림·원정 경비", amount:1.5}
];
// 육성 방향: OVR 3대 능력치(라인전·교전·운영)와 나머지 3개(메카닉·안정감·챔피언 폭)를 각각 한 묶음으로 보고,
// 고른 능력치에 성장분을 더 주는 만큼 같은 묶음의 다른 두 능력치에서 뺀다. 그래서 OVR 성장 총량은 그대로다.
const HOL_TRAINING_FOCUS = [
  {key:"balanced", label:"균형"},
  {key:"laning", label:"라인전", group:"core"},
  {key:"teamfight", label:"교전", group:"core"},
  {key:"macro", label:"운영", group:"core"},
  {key:"mechanics", label:"메카닉", group:"skill"},
  {key:"consistency", label:"안정감", group:"skill"},
  {key:"championPool", label:"챔피언 폭", group:"skill"}
];
const HOL_FOCUS_SHIFT = .6;
function holTrainingFocusOf(player) {
  const key=state?.careerSystems?.focus?.[holCareerKey(player)];
  return HOL_TRAINING_FOCUS.some(f=>f.key===key)?key:"balanced";
}
function holFocusWeights(focusKey) {
  const focus=HOL_TRAINING_FOCUS.find(f=>f.key===focusKey), weights={};
  for(const key of HOL_CAREER_ATTRIBUTES)weights[key]=1;
  if(!focus?.group)return weights;
  for(const f of HOL_TRAINING_FOCUS)if(f.group===focus.group)weights[f.key]=f.key===focus.key?1+HOL_FOCUS_SHIFT:1-HOL_FOCUS_SHIFT/2;
  return weights;
}

function holRoundCareer(value, decimals=1) {
  return Number(value.toFixed(decimals));
}
function holCareerKey(player) {
  return String(player?.n||"").trim().toLowerCase();
}
function holCareerHash(value) {
  let hash=2166136261;
  for(const char of String(value))hash=Math.imul(hash^char.codePointAt(0),16777619);
  return hash>>>0;
}
function holCardYear(player) {
  return Number(player.season)||2026;
}
function holCardAge(player) {
  if(player.career)return {age:player.career.age, estimated:player.career.estimated};
  const year=holCardYear(player), key=holCareerKey(player);
  const explicit=Number(player.birthYear)||HOL_BIRTH_YEARS[key];
  if(explicit)return {age:Math.max(15,year-explicit),estimated:false};
  const debut=holCareerHistory().debut.get(key)||year;
  return {age:Math.max(17,year-debut+18+holCareerHash(key)%4), estimated:true};
}
function holProspect(player, age) {
  const id=String(player.id||"");
  return !!player.prospect||!!player.academy||(!player.historyCard&&holCardYear(player)>=2026&&
    (age<=21||/rookie|유망주/i.test(id+" "+(player.ach||""))));
}
function holLegacyGrowth(player) {
  return 3+holCareerHash(holCareerKey(player)+"|"+holCardYear(player))%2;
}
function holCareerOverall(abilities) {
  return holRoundCareer((abilities.laning+abilities.teamfight+abilities.macro)/3);
}
function holCareerPrice(player) {
  if(player.academy&&!player.career)return {salary:1, fee:0};
  const tier=holPlayerTier(player), bands=Math.max(0, Number(player.r)-HOL_CAREER_TIER_FLOORS[tier]);
  return {
    salary:holRoundCareer(HOL_TIER_SALARY[tier]*(1+.055*bands)),
    fee:holRoundCareer(HOL_TIER_FEES[tier]*(1+.06*bands))
  };
}
function holCareerState() {
  return state.careerSystems??={seed:Math.floor(Math.random()*4294967296), players:{}, pairs:{}, titles:[]};
}
function holInitCareerRoster() {
  if(!state||!Array.isArray(state.roster)||!state.roster.length)return;
  const legacy=!state.careerSystems;
  const career=holCareerState();
  for(const player of state.roster){
    if(!player.career){
      const {age,estimated}=holCardAge(player);
      const original=Number(player.r)||78, prospect=original<=97&&holProspect(player,age);
      const longevityHash=holCareerHash(career.seed+"|"+holCareerKey(player));
      const hash=holCareerHash(career.seed+"|"+holCareerKey(player)+"|"+holCardYear(player));
      const verified=FM_TOURNAMENT_RATINGS[player.pos+"|"+player.n+"|"+holCardYear(player)];
      const initial=player.abilities||((typeof player.stats?.laning==="number")?player.stats:null)
        ||globalStatProfile(player.pos,player.n,original);
      const base=verified?fmEvidenceAttributes(player,player.pos):initial;
      const abilities=Object.fromEntries(HOL_CAREER_ATTRIBUTES.map(key=>[key,Number(base[key])||original]));
      // Keep the card's published starting OVR and calibrate its three component stats to it.
      const offset=original-holCareerOverall(abilities);
      for(const key of ["laning","teamfight","macro"])abilities[key]+=offset;
      const prospectRoll=82+Math.round((hash%16+(hash>>>8)%16+(hash>>>16)%16)/3);
      const historic=!prospect&&holCardYear(player)<HOL_CURRENT_CARD_YEAR;
      // 과거 카드라도 그 시절 25살 미만이면 +3~4 성장 여지를 준다.
      const legacyYoung=historic&&age<25;
      const potential=Math.min(HOL_CAREER_MAX_OVERALL,Math.max(original,historic?original+(legacyYoung?holLegacyGrowth(player):0):prospect?Math.max(original,prospectRoll):original+3+hash%13));
      const longevity=HOL_AGING_PROFILES[holCareerKey(player)]||
        [28+((longevityHash>>>20)%5===0?1:0),.87+(longevityHash>>>24)%27/100];
      const pastSeasons=legacy?Math.max(0,(Number(player.contractSeasons)||0)-
        (state.finished&&player._tenureAdvancedSeason===state.season?1:0)):0;
      player.career={age:age+pastSeasons,estimated,prospect,potential,longevity,abilities,legacyGrowth:true};
      player.abilities={...abilities};
      delete player.phaseStats;
    }
    if(!Number.isFinite(player.salary))player.salary=holCareerPrice(player).salary;
    if(!player.stats||!Number.isFinite(player.stats.games)){
      player.stats={games:0,w:0,l:0,k:0,d:0,a:0,mvp:0,rating:0,...player.stats};
    }
    // Keep the acquired card when a player leaves and later returns to the transfer market.
    const {stats,phaseStats,salary,contractSeasons,contractRenewedThrough,_tenureAdvancedSeason,...stored}=player;
    career.players[holCareerKey(player)]={...stored};
  }
}
function holCareerPerformance(games, average, mvps, titleBonus) {
  if(!games)return 0;
  const confidence=Math.min(1,games/12);
  return Math.max(-1,Math.min(1,((average-7.05)/1.45+Math.min(.23,mvps/games*.65)+titleBonus)*confidence));
}
function holGrowPlayer(player, performance, games=0, training=0, focus="balanced") {
  const data=player.career, age=data.age+1, hash=holCareerHash(holCareerKey(player));
  const [declineAge,resilience]=data.longevity;
  // 기존 세이브의 과거 카드도 여기서 성장을 막고, 모든 카드는 상한 99를 넘지 않게 한다.
  const historic=!data.prospect&&holCardYear(player)<HOL_CURRENT_CARD_YEAR;
  // 과거 카드 중 그 시절 25살 미만은 +3~4까지 성장 가능(기존 세이브도 한 번 보정).
  const legacyYoung=historic&&holCardAge({...player,career:undefined}).age<25;
  if(legacyYoung&&!data.legacyGrowth){data.potential=Math.min(HOL_CAREER_MAX_OVERALL,Math.max(data.potential,(Number(data.peak)||player.r))+holLegacyGrowth(player));data.legacyGrowth=true;}
  const ceiling=legacyYoung?Math.min(HOL_CAREER_MAX_OVERALL,data.potential):Math.min(HOL_CAREER_MAX_OVERALL,historic?Math.min(data.potential,Math.max(player.r,Number(data.peak)||player.r)):data.potential);
  const gap=Math.max(0,ceiling-player.r);
  const youth=age<=20?2.7:age<=23?1.9:age<=25?1.2:age<=27?.65:.35;
  const rawDevelopment=age<declineAge&&games?
    Math.min(gap,(youth*(1+.37*performance)+training*Math.max(0,(29-age)/11))*(.38+.62*Math.min(1,gap/8))*Math.min(1,games/8)):0;
  // 상위권일수록 성장이 느리다: 한 시즌에 확 크지 않고 여러 시즌에 걸쳐 오른다.
  const highDamp=player.r>=95?.35:player.r>=92?.5:player.r>=88?.7:1;
  const development=Math.min(rawDevelopment*highDamp,player.r>=90?1.2:2.5);
  const aging=age<declineAge?0:(age<=29?.65:age===30?1.4:age<=32?2.5:3.6)
    *resilience*(1-.35*performance);
  const form=age>=24&&age<declineAge&&games?Math.min(0,performance)*.45:0;
  const traits= [.18,-.06,.09,-.12,-.10,-.11];
  const strengths=[1.12,1.24,.98,.78,.87,.91];
  const base=data.abilities, next={}, weights=holFocusWeights(focus);
  for(let i=0;i<HOL_CAREER_ATTRIBUTES.length;i++){
    const key=HOL_CAREER_ATTRIBUTES[i], variation=((hash>>>(i*4))%5-2)*.035;
    next[key]=holRoundCareer(Math.max(50,base[key]+development*weights[key]*(1+traits[i]*((hash%3)-1))-
      aging*(strengths[i]+variation)+form),3);
  }
  const overall=holCareerOverall(next);
  const cap=Math.max(ceiling,Math.min(HOL_CAREER_MAX_OVERALL,player.r));
  if(overall>cap){
    const excess=overall-cap;
    for(const key of ["laning","teamfight","macro"])next[key]-=excess;
  }
  const updated={...player, r:holCareerOverall(next), abilities:{...next}, career:{...data,age,abilities:next,peak:Math.max(Number(data.peak)||0,Math.min(HOL_CAREER_MAX_OVERALL,player.r))}};
  delete updated.phaseStats;
  return updated;
}
function holSeasonPlacements() {
  const summaries=state.summaries||[];
  const domestic=summaries.filter(item=>item.kind==="playoff"&&[10,12].includes(Number(item.ph))&&Number(item.place)>0);
  const worlds=summaries.find(item=>Number(item.ph)===3&&Number(item.place)>0);
  const msi=summaries.find(item=>Number(item.ph)===1&&Number(item.place)>0);
  const regular=summaries.filter(item=>item.kind==="regular"&&Number(item.place)>0);
  const rank=Math.min(99,...(domestic.length?domestic:regular).map(item=>Number(item.place)));
  return {rank,worlds:Number(worlds?.place)||99,msi:Number(msi?.place)||99,
    leagueTitles:domestic.filter(item=>Number(item.place)===1).length};
}
function holSponsorReputation(previous={}) {
  const {rank=99,worlds=99,msi=99,leagueTitles=0}=previous;
  return Math.min(5,(rank<=6?1:0)+(rank<=3?1:0)+(leagueTitles?1:0)+(msi<=4||worlds<=8?1:0)+(worlds===1?2:0));
}
// 시즌·팀마다 고정된 순서로 섞어서, 분야별로 최대 2곳(자동차는 1곳)만 제안합니다.
function holSponsorSeed(text) {
  let h=2166136261;
  for(const ch of String(text))h=Math.imul(h^ch.charCodeAt(0),16777619);
  return ()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296};
}
function holSponsorOffers(previous={}, seedText) {
  const reputation=holSponsorReputation(previous);
  const offers=[{name:"지역 파트너", cat:"local", base:12+2*reputation, bonus:4+reputation, target:8, metric:"rank", international:false}];
  if(typeof HOL_SPONSOR_BRANDS==="undefined")return offers;
  const random=holSponsorSeed(seedText??((state?.season||0)+"|"+(state?.club||"")));
  for(const cat of ["gaming","apparel","drink","ent","car"]){
    const pool=HOL_SPONSOR_BRANDS.filter(brand=>brand.cat===cat&&brand.minRep<=reputation)
      .map(brand=>({brand,key:random()})).sort((a,b)=>a.key-b.key).slice(0,cat==="car"?1:2);
    for(const {brand} of pool)offers.push({name:brand.name, brand:brand.id, cat, base:brand.base+2*reputation,
      bonus:brand.bonus+reputation, target:brand.target, metric:brand.metric, international:brand.metric==="worlds"});
  }
  return offers;
}
function holSponsorMetric(offer){return offer.metric||(offer.international?"worlds":"rank")}
function holSponsorCondition(offer){
  return ({rank:"리그 ",msi:"MSI ",worlds:"월즈 "})[holSponsorMetric(offer)]+offer.target+"위 이내 +"+offer.bonus+"억";
}
function holCareerFinance() {
  const career=holCareerState();
  if(career.finance?.year!==state.season){
    career.finance={year:state.season, offers:holSponsorOffers(career.lastPlacements), choice:null, choices:[], training:0};
  } else if(career.finance.choice==null&&!career.finance.choices?.length&&career.settledYear!==state.season&&!career.finance.offers?.some(offer=>offer.brand)){
    // V5.52 이전 저장: 아직 계약 전이면 새 브랜드 제안으로 바꿔 줍니다.
    career.finance.offers=holSponsorOffers(career.lastPlacements);
  }
  const finance=career.finance;
  // 다중 스폰서: choices = 계약 순서대로 제안 번호. choice는 옛 코드 호환용 첫 계약.
  if(!Array.isArray(finance.choices))finance.choices=finance.choice==null?[]:[finance.choice];
  finance.choice=finance.choices.length?finance.choices[0]:null;
  return finance;
}
// 동시 계약 스폰서 수: 구단 명성·감독 명성 둘 다 기준 이상이어야 슬롯이 열립니다.
// 추가 슬롯은 수입 폭증을 막으려고 보장금·보너스를 깎아서 받습니다(2번째 60%, 3번째 40%).
const HOL_SPONSOR_SLOTS=[
  {team:0,manager:0,rate:1},
  {team:60,manager:60,rate:.6},
  {team:80,manager:75,rate:.4}
];
function holTeamReputation(){
  const career=state?.careerSystems||{};
  const results=holSponsorReputation(career.lastPlacements||{});
  const press=Number(state?.lockerTalk?.rep);
  const pressEdge=Number.isFinite(press)?(press-50)*.4:0;
  return Math.max(0,Math.min(100,Math.round(40+results*10+pressEdge)));
}
function holManagerReputation(){
  const rep=Number(state?.coachSys?.mgrRep);
  return Number.isFinite(rep)?rep:50;
}
function holSponsorSlotInfo(){
  const team=holTeamReputation(), manager=holManagerReputation();
  let slots=0;
  for(const row of HOL_SPONSOR_SLOTS)if(team>=row.team&&manager>=row.manager)slots++;
  return {team,manager,slots:Math.max(1,slots),max:HOL_SPONSOR_SLOTS.length,next:HOL_SPONSOR_SLOTS[slots]||null};
}
function holSponsorRate(slotIndex){return (HOL_SPONSOR_SLOTS[slotIndex]||HOL_SPONSOR_SLOTS[HOL_SPONSOR_SLOTS.length-1]).rate}
function holSponsorScaled(offer, slotIndex){
  const rate=holSponsorRate(slotIndex);
  return {...offer, base:Math.max(1,Math.round(offer.base*rate)), bonus:Math.max(0,Math.round(offer.bonus*rate)), rate};
}
function holChosenSponsors(finance){
  const list=(finance.choices||[]).map((index,slot)=>finance.offers[index]?holSponsorScaled(finance.offers[index],slot):null).filter(Boolean);
  return list.length?list:[holSponsorScaled(finance.offers[0],0)];
}
function holCareerTransaction(type, amount, label, category) {
  if(!amount)return;
  state.financeLedger??=[];
  state.cash=holRoundCareer(Number(state.cash||0)+(type==="income"?amount:-amount));
  state.transferBudget=Math.max(0,state.cash);
  state.financeLedger.push({type,amount:holRoundCareer(amount),label,category,date:state.season+" 시즌"});
}
function holSettleCareerSeason() {
  if(!state||(!state.finished&&state.phase<4))return;
  holInitCareerRoster();
  const career=holCareerState();
  if(career.settledYear===state.season)return;
  holEnsureEconomy();
  const placements=holSeasonPlacements(), finance=holCareerFinance();
  const sponsors=holChosenSponsors(finance).map(sponsor=>({...sponsor,
    earned:placements[holSponsorMetric(sponsor)]<=sponsor.target?sponsor.bonus:0}));
  const wins=Number(state.record?.w)||0;
  const base=Number(state.seasonIncome)||90;
  holCareerTransaction("income",base-12,"리그 중계권·분배금","broadcast");
  // 팬·굿즈(club-ops.js): 팬 수·승수로 매출, 정산 때 팬 수 갱신. 없으면 예전 공식.
  holCareerTransaction("income",typeof holClubMerchSettle==="function"?holClubMerchSettle(wins,placements):12+Math.min(12,wins*.4),"팬 굿즈 수입","merch");
  for(const sponsor of sponsors){
    holCareerTransaction("income",sponsor.base,sponsor.name+" 계약금","sponsor");
    holCareerTransaction("income",sponsor.earned,sponsor.name+" 성적 보너스","sponsor");
  }
  holCareerTransaction("expense",state.roster.reduce((sum,p)=>sum+p.salary,0),"선수단 시즌 연봉","salary");
  const seasonPayroll=state.roster.reduce((sum,p)=>sum+(Number(p.salary)||0),0);
  holCareerTransaction("expense",holLuxuryTax(seasonPayroll),"사치세 (총연봉 "+HOL_LUXURY_TAX_LINE+"억 초과분의 "+Math.round(HOL_LUXURY_TAX_RATE*100)+"%)","tax");
  for(const item of HOL_OPERATING_COSTS)holCareerTransaction("expense",item.amount,item.label,"operating");
  if(typeof holFacilityUpkeepSettle==="function")holFacilityUpkeepSettle();
  finance.receipts=sponsors.map(sponsor=>({name:sponsor.name, brand:sponsor.brand, guaranteed:sponsor.base, bonus:sponsor.earned, rate:sponsor.rate}));
  finance.receipt=finance.receipts[0];
  const titleBonus=Math.min(.19,(placements.worlds===1?.12:0)+(placements.msi===1?.07:0)+placements.leagueTitles*.045);
  const totals=holReportAggregateV519();
  const active=new Set();
  const changes=[];
  state.roster=state.roster.map(player=>{
    const key=holCareerKey(player), record=totals.get(player.n)||{}, games=record.games||0;
    if(games)active.add(key);
    const performance=holCareerPerformance(games,games?record.rating/games:0,record.mvp||0,titleBonus);
    const next=holGrowPlayer(player,performance,games,HOL_TRAINING_GAIN,holTrainingFocusOf(player));
    changes.push({name:player.n,pos:player.pos,previous:player.r,current:next.r,age:next.career.age});
    return next;
  });
  for(const [key,player] of Object.entries(career.players)){
    // 커리어 데이터 없이 들어온 항목(경쟁 구단이 영입 시장 카드를 데려간 경우 등)은 성장시킬 수 없으니 정리한다.
    if(!player?.career){delete career.players[key];continue;}
    if(!state.roster.some(p=>holCareerKey(p)===key))career.players[key]=holGrowPlayer(player,0);
  }
  holRecordCareerTeamSeason(active,placements);
  career.lastPlacements=placements;
  career.changes=changes;
  career.settledYear=state.season;
  holInitCareerRoster();
  save();
}


/* Historical entries supplement the game's season cards.
   Leaguepedia tournament rosters: SK Telecom T1, LCK 2021 Summer Playoffs,
   Invictus Gaming/Tournament Results, Gen.G/Tournament Results,
   JD Gaming/Tournament Results and G2 Esports/Tournament Results.
   https://lol.fandom.com/wiki/Invictus_Gaming/Tournament_Results
   https://lol.fandom.com/wiki/SK_Telecom_T1
   https://lol.fandom.com/wiki/LCK/2021_Season/Summer_Playoffs/Team_Rosters
   https://lol.fandom.com/wiki/Gen.G/Tournament_Results
   https://lol.fandom.com/wiki/JD_Gaming/Tournament_Results
   https://lol.fandom.com/wiki/G2_Esports/Tournament_Results */
const HOL_EXTRA_ROSTERS = [
  [2017,"IG","TheShy Duke Ning Rookie West Baolan"],
  [2020,"IG","TheShy Ning Rookie Puff Southwind Baolan"],
  [2021,"IG","TheShy Xun Rookie Wink Lucas Baolan"],
  [2019,"T1","Khan Clid Faker Teddy Mata Effort"],
  [2020,"T1","Canna Cuzz Ellim Faker Clozer Teddy Gumayusi Effort"],
  [2021,"T1","Canna Zeus Cuzz Oner Ellim Faker Clozer Teddy Gumayusi Keria"],
  [2022,"T1","Zeus Oner Faker Gumayusi Keria"]
];
const HOL_DOMESTIC_CHAMPIONS = [
  [2016,"ROX Tigers","Smeb Peanut Kuro PraY GorillA"],
  [2019,"T1","Khan Clid Faker Teddy Mata Effort"],
  [2020,"T1","Canna Cuzz Faker Teddy Effort"],
  [2022,"T1","Zeus Oner Faker Gumayusi Keria"],
  [2022,"Gen.G","Doran Peanut Chovy Ruler Lehends"],
  [2023,"Gen.G","Doran Peanut Chovy Peyz Delight"],
  [2024,"Gen.G","Kiin Canyon Chovy Peyz Lehends"],
  [2025,"Gen.G","Kiin Canyon Chovy Ruler Duro"],
  [2019,"IG","TheShy Ning Rookie JackeyLove Baolan"],
  [2023,"JDG","369 Kanavi Knight Ruler Missing"],
  [2024,"BLG","Bin Xun Wei Knight Elk ON"],
  [2022,"JDG","369 Kanavi Yagao Hope Missing"],
  [2012,"CJ Entus Frost","Shy CloudTemplar RapidStar Woong MadLife"],
  [2014,"KT Rolster Arrows","Ssumday KaKAO Rookie Arrow Hachani"],
  [2019,"G2","Wunder Jankos Caps Perkz Mikyx"],
  [2020,"G2","Wunder Jankos Caps Perkz Mikyx"]
];
const HOL_MSI_CHAMPIONS = [
  [2019,"G2","Wunder Jankos Caps Perkz Mikyx"],
  [2023,"JDG","369 Kanavi Knight Ruler Missing"],
  [2024,"Gen.G","Kiin Canyon Chovy Peyz Lehends"],
  [2025,"Gen.G","Kiin Canyon Chovy Ruler Duro"]
];
function holCareerFranchise(name) {
  const key=String(name||"").toLowerCase().replace(/[^a-z0-9가-힣]+/g,"");
  const alias={
    sktelecomt1:"t1", sktelecomt1k:"t1", skt:"t1",
    invictusgaming:"ig", jdgaming:"jdg", bilibiligaming:"blg", g2esports:"g2",
    damwongaming:"dplus", dwgkia:"dplus", dpluskia:"dplus",
    geng:"geng", gengesports:"geng", longzhugaming:"drx", kingzonedragonx:"drx", dragonx:"drx",
    edwardgaming:"edg", funplusphoenix:"fpx", kootigers:"roxtigers", getigers:"roxtigers"
  };
  return alias[key]||key;
}
let holHistoryCache;
function holCareerHistory() {
  if(holHistoryCache)return holHistoryCache;
  const rosters=new Map(),debut=new Map();
  function add(year,team,names) {
    if(!year||year>2025||!team)return;
    const key=holCareerFranchise(team)+"|"+year;
    if(!rosters.has(key))rosters.set(key,{year,players:new Set()});
    for(const name of names){
      const normalized=String(name||"").toLowerCase();
      if(!normalized)continue;
      rosters.get(key).players.add(normalized);
      debut.set(normalized,Math.min(year,debut.get(normalized)||year));
    }
  }
  for(const pos of POS)for(const player of PLAYERS[pos]||[]){
    if(player.season&&!player.hiddenTeam)add(holCardYear(player),player.seasonTeam||player.team,[player.n]);
  }
  for(const [year,team,names] of [...HOL_EXTRA_ROSTERS,...HOL_DOMESTIC_CHAMPIONS,...HOL_MSI_CHAMPIONS]){
    add(year,team,names.split(" "));
  }
  const pairs=new Map();
  for(const {year,players} of rosters.values()){
    const names=[...players];
    for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
      const pair=holPairKey(names[i],names[j]);
      if(!pairs.has(pair))pairs.set(pair,new Set());
      pairs.get(pair).add(year);
    }
  }
  const fromRows=(rows,type)=>rows.map(([year,team,names])=>
    ({year,team:holCareerFranchise(team),names:names.toLowerCase().split(" "),type}));
  const worlds=HISTORIC_WORLD_CHAMPIONS.map(({y,t,p})=>[y,t,p.map(([,name])=>name).join(" ")]);
  const titles=[...fromRows(worlds,"worlds"),...fromRows(HOL_MSI_CHAMPIONS,"msi"),
    ...fromRows(HOL_DOMESTIC_CHAMPIONS,"league")];
  return holHistoryCache={pairs,debut,titles};
}
function holPairKey(a,b) {
  return [a,b].sort().join("|");
}
function holHistoricalPairYears(a,b) {
  const recorded=holCareerHistory().pairs.get(holPairKey(holCareerKey(a),holCareerKey(b)));
  const availableThrough=Math.min(2025,Math.max(holCardYear(a),holCardYear(b)));
  return recorded?[...recorded].filter(year=>year<=availableThrough).length:0;
}
function holTitleStrength(title, titles, exact) {
  let streak=1;
  while(titles.some(other=>other.team===title.team&&other.type===title.type&&other.year===title.year-streak
    &&other.simulated===title.simulated))streak++;
  const base=title.type==="worlds"?2:title.type==="msi"?1.5:1;
  return base+(exact?1:0)+Math.min(3,streak-1)*.35;
}
function holCareerSynergy(roster, simulatedTitles=[]) {
  const titles=[...holCareerHistory().titles,...simulatedTitles], scores={};
  for(const title of titles){
    const eligible=roster.filter(player=>title.names.includes(holCareerKey(player))
      &&(title.simulated|| (holCareerFranchise(player.seasonTeam||player.team)===title.team&&holCardYear(player)>=title.year)));
    if(eligible.length<2)continue;
    for(const player of eligible){
      const name=holCareerKey(player);
      const score=holTitleStrength(title,titles,title.simulated||holCardYear(player)===title.year);
      if(score>(scores[name]?.score||0))scores[name]={score,type:title.type,year:title.year};
    }
  }
  return scores;
}
function holTeamChemistry(roster=state?.roster||[]) {
  const career=state?.careerSystems, bonuses=holCareerSynergy(roster,career?.titles||[]);
  const players=Object.fromEntries(roster.map(p=>[holCareerKey(p),{weight:0,total:0}]));
  const special={"JUG|MID":1.9,"JUG|SUP":1.65,"ADC|SUP":1.8};
  const pairs=[];
  for(let i=0;i<roster.length;i++)for(let j=i+1;j<roster.length;j++){
    const [a,b]=[roster[i],roster[j]], aKey=holCareerKey(a), bKey=holCareerKey(b);
    const weight=special[holPairKey(a.pos,b.pos)]||1;
    const history=holHistoricalPairYears(a,b), recent=career?.pairs?.[holPairKey(aKey,bKey)]||0;
    const score=holRoundCareer((recent?Math.min(1.7,.55*recent):-.4)+Math.min(1.4,.32*history),2);
    pairs.push({a:a.n,b:b.n,weight,score,history,recent});
    for(const key of [aKey,bKey]){players[key].weight+=weight;players[key].total+=score*weight}
  }
  const teamWeight=pairs.reduce((sum,p)=>sum+p.weight,0);
  return {
    players:Object.fromEntries(Object.entries(players).map(([key,p])=>
      [key,{chemistry:holRoundCareer(p.weight?p.total/p.weight:0,2),synergy:bonuses[key]?.score||0,title:bonuses[key]}])),
    pairs, chemistry:holRoundCareer(teamWeight?pairs.reduce((sum,p)=>sum+p.score*p.weight,0)/teamWeight:0,2),
    synergy:roster.length?holRoundCareer(Object.values(bonuses).reduce((sum,b)=>sum+b.score,0)/roster.length,2):0
  };
}
function holRecordCareerTeamSeason(active, placements) {
  const career=holCareerState(), names=[...active];
  for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
    const key=holPairKey(names[i],names[j]);
    career.pairs[key]=(career.pairs[key]||0)+1;
  }
  const won=[[placements.worlds===1,"worlds"],[placements.msi===1,"msi"],[placements.leagueTitles>0,"league"]];
  for(const [champion,type] of won){
    if(champion&&names.length>=2)career.titles.push({year:state.season,team:"career-club",names,type,simulated:true});
  }
}
function holSignedCareer(value) {
  return (value>0?"+":"")+holRoundCareer(value,2);
}
function holTeamChemistryMarkup() {
  const {players,pairs,chemistry,synergy}=holTeamChemistry();
  const titleNames={worlds:"월즈",msi:"MSI",league:"리그"};
  return '<section class="hol-finance-panel"><h3>팀합 '+holSignedCareer(chemistry)+
    ' · 우승 로스터 시너지 '+holSignedCareer(synergy)+'</h3>'+
    state.roster.map(p=>{
      const row=players[holCareerKey(p)], title=row.title;
      return '<div class="record-row"><span>'+fmSafeText(p.pos+" · "+p.n)+
        (title?' <small>'+title.year+' '+titleNames[title.type]+' 우승</small>':'')+
        '</span><span>팀합 '+holSignedCareer(row.chemistry)+' · 시너지 '+holSignedCareer(row.synergy)+'</span></div>';
    }).join("")+
    '<details><summary>선수 조합별 팀합</summary>'+pairs.sort((a,b)=>b.weight-a.weight).map(p=>
      '<div class="record-row"><span>'+fmSafeText(p.a+" · "+p.b)+(p.weight>1?" ★":"")+
      '</span><span>'+holSignedCareer(p.score)+' · 현실 '+p.history+'시즌 · 커리어 '+p.recent+'시즌</span></div>'
    ).join("")+'</details></section>';
}
function holCareerProfileMarkup(player) {
  const data=player.career, price=holCareerPrice(player);
  return '<div class="hol-profile-metric"><small>시즌 나이</small><b>'+data.age+'세'+(data.estimated?' (추정)':'')+
    '</b></div><div class="hol-profile-metric"><small>잠재력</small><b>'+data.potential+
    '</b></div><div class="hol-profile-metric"><small>재계약 요구액</small><b>'+price.salary+
    '억</b></div><div class="hol-profile-metric"><small>시장 이적료</small><b>'+price.fee+'억</b></div>';
}
function holRenderCareerFinance(body) {
  const finance=holCareerFinance(), closed=holCareerState().settledYear===state.season;
  const info=holSponsorSlotInfo(), chosenIdx=finance.choices, used=chosenIdx.length;
  const canSign=!closed&&used<info.slots;
  const takenCats=new Set(chosenIdx.map(i=>finance.offers[i]?.cat));
  const logo=offer=>typeof holSponsorLogo==="function"?holSponsorLogo(offer):"";
  const pct=rate=>Math.round(rate*100)+"%";
  let header;
  if(closed){
    const receipts=finance.receipts||(finance.receipt?[finance.receipt]:[]);
    const total=receipts.reduce((sum,r)=>sum+r.guaranteed+r.bonus,0);
    header=receipts.map(r=>'<span class="hol-sp-current">'+logo(r)+'<b>'+r.name+'</b></span>').join("")+
      '<span class="hol-sp-sum">'+total+'억 정산</span>';
  } else if(used){
    header=chosenIdx.map((index,slot)=>{
      const offer=holSponsorScaled(finance.offers[index],slot);
      return '<span class="hol-sp-current">'+logo(offer)+'<b>'+offer.name+'</b>'+(slot?'<small>'+pct(offer.rate)+'</small>':'')+'</span>';
    }).join("")+'<span class="hol-sp-sum">'+used+'/'+info.slots+' 계약</span>';
  } else header='미계약 · 제안 '+finance.offers.length+'건';
  const slotPips=HOL_SPONSOR_SLOTS.map((row,i)=>
    '<i class="'+(i<used?'is-used':i<info.slots?'is-open':'is-locked')+'" title="'+(i+1)+'번째 슬롯 '+pct(row.rate)+'"></i>').join("");
  const next=info.next;
  const need=next?[
      info.team<next.team?'구단 명성 '+(next.team-info.team)+' 부족':'',
      info.manager<next.manager?'감독 명성 '+(next.manager-info.manager)+' 부족':''
    ].filter(Boolean).join(" · "):"";
  const slotBox='<div class="hol-sp-slots"><div class="hol-sp-slot-top"><span class="hol-sp-pips" aria-hidden="true">'+slotPips+'</span>'+
    '<b>동시 계약 '+info.slots+'/'+info.max+'</b><span class="hol-sp-reps">구단 명성 <b>'+info.team+'</b> · 감독 명성 <b>'+info.manager+'</b></span></div>'+
    '<p class="tiny">'+(next?'다음 슬롯('+(info.slots+1)+'번째, 금액 '+pct(next.rate)+'): 구단 명성 '+next.team+'↑ · 감독 명성 '+next.manager+'↑ — '+need:
      '최대 3곳까지 동시 계약할 수 있어요. 2번째 스폰서는 금액 60%, 3번째는 40%.')+'</p></div>';
  const categories=typeof HOL_SPONSOR_CATEGORIES==="undefined"?{}:HOL_SPONSOR_CATEGORIES;
  const offerRows=finance.offers.map((offer,index)=>{
    const slot=chosenIdx.indexOf(index), chosen=slot>=0;
    const shown=chosen?holSponsorScaled(offer,slot):canSign?holSponsorScaled(offer,used):{...offer,rate:1};
    const blockedCat=!chosen&&takenCats.has(offer.cat);
    const rateNote=shown.rate<1?' <i class="hol-sp-rate">'+pct(shown.rate)+'</i>':'';
    let action='';
    if(chosen)action='<span class="hol-sp-tag">'+(slot?(slot+1)+'번째':'메인')+'</span>';
    else if(canSign&&!blockedCat)action='<button type="button" class="subtle" data-sponsor="'+index+'">'+(used?'추가 계약':'계약')+'</button>';
    else if(canSign&&blockedCat)action='<span class="hol-sp-block">같은 분야</span>';
    return '<div class="hol-finance-entry hol-sp-offer'+(chosen?' is-chosen':'')+(blockedCat||(!chosen&&!canSign&&used)?' is-dim':'')+'">'+logo(offer)+
      '<span class="hol-sp-text"><b>'+offer.name+(offer.cat!=='local'&&categories[offer.cat]?'<em>'+categories[offer.cat]+'</em>':'')+
      '</b><small>보장 '+shown.base+'억 · '+holSponsorCondition(shown)+rateNote+'</small></span>'+action+'</div>';
  }).join("");
  body.insertAdjacentHTML("afterbegin",
    '<section class="hol-finance-panel hol-sp-panel"><h3>메인 스폰서</h3><p class="tiny hol-sp-head">'+header+'</p>'+
    (closed?'':slotBox+'<div class="hol-sp-list">'+offerRows+'</div>')+(!used&&!closed?'<p class="tiny">미계약 상태로 시즌을 끝내면 지역 파트너 계약이 적용됩니다. 같은 분야 스폰서는 한 곳만 계약할 수 있어요.</p>':'')+
    '</section>');
  body.querySelectorAll("[data-sponsor]").forEach(button=>button.onclick=()=>{
    const index=Number(button.dataset.sponsor), now=holSponsorSlotInfo();
    if(closed||finance.choices.includes(index)||finance.choices.length>=now.slots)return;
    if(finance.choices.some(i=>finance.offers[i]?.cat===finance.offers[index]?.cat))return;
    finance.choices.push(index);finance.choice=finance.choices[0];save();openDock("finance");
  });
}
function holTrainingFocusMarkup() {
  holInitCareerRoster();
  const rows=(state.roster||[]).map(player=>{
    const data=player.career||{}, a=player.abilities||data.abilities||{}, current=holTrainingFocusOf(player);
    const gap=Math.max(0,Math.round((Number(data.potential)||player.r)-player.r));
    const declining=Array.isArray(data.longevity)&&data.age+1>=data.longevity[0];
    const status=declining?'<em class="is-aging">노화 구간</em>':gap?'<em>성장 여지 +'+gap+'</em>':'<em class="is-capped">성장 한계</em>';
    const chips=HOL_TRAINING_FOCUS.map(f=>{
      const value=f.group?Math.round(Number(a[f.key])||0):null;
      return '<button type="button" role="radio" aria-checked="'+(f.key===current)+'" class="hol-tf-chip'+(f.key===current?' is-on':'')+
        (f.group==="core"?' is-core':'')+'" data-focus-player="'+fmSafeText(holCareerKey(player))+'" data-focus="'+f.key+'">'+
        '<span>'+f.label+'</span>'+(value!=null?'<b>'+value+'</b>':'')+'</button>';
    }).join("");
    return '<div class="hol-tf-row"><div class="hol-tf-who"><span class="hol-tf-pos">'+fmSafeText(player.pos)+'</span>'+
      '<span class="hol-tf-name"><b>'+fmSafeText(player.n)+'</b><small>'+(data.age||"-")+'세 · OVR '+player.r+' · 잠재력 '+(data.potential??"-")+'</small></span>'+status+
      '</div><div class="hol-tf-chips" role="radiogroup" aria-label="'+fmSafeText(player.n)+' 육성 방향">'+chips+'</div></div>';
  }).join("");
  return '<section class="hol-finance-panel hol-training-focus"><h3>선수 육성 방향</h3>'+
    '<p class="tiny hol-tf-help">시즌이 끝날 때 성장분을 어느 능력치에 몰아줄지 정해요. 방향은 분배일 뿐이라 성장 총량은 같고, '+
    '라인전·교전·운영(OVR 능력치)을 고르면 OVR 안에서, 메카닉·안정감·챔피언 폭을 고르면 그 셋 안에서 나눠요.</p>'+
    '<div class="hol-tf-list">'+rows+'</div>'+
    '<p class="tiny">코칭스태프·분석관 인건비 등 육성 관련 비용은 재정 탭의 시즌 고정 지출로 나가요.</p></section>';
}
function holRenderTrainingFocus(body) {
  if(!body||!state?.roster?.length)return;
  body.querySelector(".hol-training-focus")?.remove();
  const anchor=body.querySelector(".roster")?.nextElementSibling;
  if(anchor)anchor.insertAdjacentHTML("afterend",holTrainingFocusMarkup());
  else body.insertAdjacentHTML("beforeend",holTrainingFocusMarkup());
  body.querySelectorAll("[data-focus-player]").forEach(button=>button.onclick=()=>{
    const career=holCareerState(), focus=career.focus??={};
    if(button.dataset.focus==="balanced")delete focus[button.dataset.focusPlayer];
    else focus[button.dataset.focusPlayer]=button.dataset.focus;
    save();
    const row=button.closest(".hol-tf-row");
    row.querySelectorAll("[data-focus]").forEach(b=>{const on=b===button;b.classList.toggle("is-on",on);b.setAttribute("aria-checked",on)});
  });
}
function holShowCareerChanges() {
  const root=$("reportContent"), career=state?.careerSystems;
  if(!root||career?.settledYear!==state.season)return;
  const section='<section class="report-major-results" id="careerDevelopment"><h3>선수 성장 · 에이징</h3>'+
    career.changes.map(p=>'<div class="record-row"><span>'+fmSafeText(p.pos+" · "+p.name)+
      '</span><span>'+p.age+'세 · OVR '+p.previous+' → '+p.current+' ('+holSignedCareer(p.current-p.previous)+')</span></div>').join("")+
    '</section>';
  root.querySelector("#careerDevelopment")?.remove();
  root.insertAdjacentHTML("beforeend",section);
}
function holAcademyCandidate(pos) {
  let count=1;
  while(holCareerState().players["아카데미 "+pos.toLowerCase()+" "+count])count++;
  return {n:"아카데미 "+pos+" "+count, pos, team:"아카데미", season:state.season,
    r:70, birthYear:state.season-18, academy:true, prospect:true};
}
function holCareerCandidateFee(player) {
  return holCareerPrice(player).fee;
}
function holCanAffordCandidate(player) {
  const fee=holCareerCandidateFee(player);
  return fee===0||fee<=Math.min(Number(state.cash),Number(state.transferBudget));
}
function holMakeCareerSigning(player) {
  return {...player,salary:holDemandSalary(player),contractSeasons:0,contractRenewedThrough:0,
    stats:{games:0,w:0,l:0,k:0,d:0,a:0,mvp:0,rating:0}};
}


/* 2026-12-01 경제 밸런스: 우승팀만 비용이 커지도록 시장가 재계약 + 사치세, 그리고 가용 금액 계산. */
const HOL_LUXURY_TAX_LINE = 80;     // 선수단 총연봉 기준선(억)
const HOL_LUXURY_TAX_RATE = .5;     // 기준선 초과분에 매기는 세율
const HOL_SEASON_FIXED_COST = HOL_OPERATING_COSTS.reduce((sum,item)=>sum+item.amount,0);
function holPayroll(roster) {
  return holRoundCareer((roster||state?.roster||[]).reduce((sum,p)=>sum+(Number(p.salary)||holCareerPrice(p).salary||0),0));
}
function holLuxuryTax(payroll) {
  return holRoundCareer(Math.max(0,payroll-HOL_LUXURY_TAX_LINE)*HOL_LUXURY_TAX_RATE);
}
// 다음 시즌 정산 때 확정적으로 나가는 돈과, 성적과 상관없이 확정적으로 들어오는 돈.
function holSeasonOutlook(roster) {
  const payroll=holPayroll(roster), tax=holLuxuryTax(payroll), fixed=holRoundCareer(HOL_SEASON_FIXED_COST);
  const sponsorBase=holSponsorOffers(state?.careerSystems?.lastPlacements||{})[0].base;
  const guaranteed=holRoundCareer((Number(state?.seasonIncome)||90)+sponsorBase);
  const cash=Number(state?.cash)||0;
  return {cash,payroll,tax,fixed,guaranteed,spend:holRoundCareer(payroll+tax+fixed),
    available:holRoundCareer(cash+guaranteed-payroll-tax-fixed)};
}
// 이 선수를 영입(같은 포지션 선수와 교체)했을 때의 가용 금액.
function holAvailableAfterSigning(player, replaceIndex) {
  const roster=(state?.roster||[]).slice();
  let index=replaceIndex;
  if(index==null||index<0)index=roster.length>=5?roster.findIndex(x=>x.pos===player.pos):-1;
  if(index>=0)roster.splice(index,1);
  roster.push({...player,salary:holDemandSalary(player)});
  return holRoundCareer(holSeasonOutlook(roster).available-holCareerCandidateFee(player));
}
// 2026-12-05 시즌 활약 연봉: 요구 연봉은 OVR만이 아니라 지난 시즌 활약(평점·KDA·MVP·팀 성적)으로 크게 달라진다.
// 활약 점수(-1~+1)만큼 "연봉 계산용 OVR"을 올리고 내려서 등급 연봉표에 넣는다. 스탯이 높아도 부진하면 낮게, 낮아도 맹활약하면 높게.
const HOL_FORM_OVR_SHIFT = 8;
let holFormIndexCache = null;
function holFormIndex() {
  const results=state?.results||[];
  if(holFormIndexCache&&holFormIndexCache.results===results&&holFormIndexCache.len===results.length)return holFormIndexCache;
  const ours=new Map(), theirs=new Map();
  const add=(map,row,result)=>{
    const name=holCareerKey(row.p);if(!name)return;
    const t=map.get(name)||{games:0,rating:0,k:0,d:0,a:0,mvp:0,teams:new Set()};
    if(result.opponent)t.teams.add(result.opponent);
    const games=Math.max(1,Number(row.games)||1), rating=Number(row.rating);
    t.games+=games;if(Number.isFinite(rating))t.rating+=rating*games;
    t.k+=Number(row.k)||0;t.d+=Number(row.d)||0;t.a+=Number(row.a)||0;
    if(Number.isFinite(Number(row.mvpAwards)))t.mvp+=Number(row.mvpAwards);
    else if(result.mvp===row||(holCareerKey(result.mvp?.p)===name&&(map===ours)===!!result.win))t.mvp++;
    map.set(name,t);
  };
  for(const result of results){
    for(const row of result.playerRows||[])add(ours,row,result);
    for(const row of result.opponentRows||[])add(theirs,row,result);
  }
  return holFormIndexCache={results,len:results.length,ours,theirs};
}
function holTeamFormScore(player, onRoster) {
  if(onRoster){
    const w=Number(state?.record?.w)||0, l=Number(state?.record?.l)||0;
    if(!w&&!l)return null;
    const pl=holSeasonPlacements();
    const titles=Math.min(.45,(Number(pl.leagueTitles)||0)*.15+(pl.msi===1?.12:0)+(pl.worlds===1?.25:pl.worlds<=4?.08:0));
    return Math.max(-1,Math.min(1,Math.max(-1,Math.min(1,(w/(w+l)-.5)*2.4))*.65+titles));
  }
  const teams=[player.team,player.currentTeam,player.seasonTeam].filter(Boolean);
  const row=(state?.leagueTable||[]).find(x=>teams.includes(x.n)&&x.n!==state?.club);
  if(!row||!(row.w+row.l))return null;
  return Math.max(-1,Math.min(1,(row.w/(row.w+row.l)-.5)*2.2));
}
// 지난(이번 오프시즌 직전) 시즌 활약. state.results는 다음 시즌 시작 때 비워지므로 스토브리그 동안 그대로 남아 있다.
function holSeasonForm(player) {
  const key=holCareerKey(player), onRoster=(state?.roster||[]).some(x=>holCareerKey(x)===key);
  const index=holFormIndex();
  // 상대 선수 기록은 그 시즌 AI 로스터 카드(현역 카드, 같은 팀)에만 붙인다. 같은 이름의 과거 카드에는 안 붙음.
  const teams=[player.team,player.currentTeam,player.seasonTeam].filter(Boolean);
  const current=onRoster||(!player.historyCard&&holCardYear(player)>=HOL_CURRENT_CARD_YEAR);
  let t=onRoster?index.ours.get(key):current?index.theirs.get(key):null;
  if(t&&!onRoster&&!teams.some(n=>t.teams.has(n)))t=null;
  if(!t&&onRoster&&Number(player.stats?.games)>0){const s=player.stats;t={games:s.games,rating:Number(s.rating)||0,k:s.k||0,d:s.d||0,a:s.a||0,mvp:s.mvp||0}}
  const team=current?holTeamFormScore(player,onRoster):null;
  const games=t?.games||0;
  if(!games&&team==null)return {score:0,games:0,known:false};
  let indiv=0,avg=null,kda=null;
  if(games){
    avg=t.rating/games;kda=(t.k+t.a)/Math.max(1,t.d);
    const r=Math.max(-1,Math.min(1,(avg-7.05)/1.1));
    const kd=Math.max(-1,Math.min(1,(kda-3.3)/3));
    const mv=Math.min(1,t.mvp/games*3);
    indiv=Math.max(-1,Math.min(1,.62*r+.25*kd+.35*mv-.06));
  }
  const confidence=Math.min(1,games/(onRoster?10:6));
  const teamWeight=team==null?0:.3+.25*(1-confidence);
  const score=Math.max(-1,Math.min(1,indiv*confidence*(1-(team==null?0:.3))+(team||0)*teamWeight));
  return {score:holRoundCareer(score,2),games,avg,kda,mvp:t?.mvp||0,team,known:true};
}
// 요구 연봉(영입·재계약 공통): 활약 보정 OVR로 등급 연봉표를 읽는다.
function holDemandSalary(player, form=holSeasonForm(player)) {
  const r=Number(player.r)||78;
  if(player.academy&&!player.career&&!form.games)return holCareerPrice(player).salary;
  const eff=Math.max(60,Math.min(99,r+form.score*HOL_FORM_OVR_SHIFT));
  return holCareerPrice({...player,r:eff,academy:false}).salary;
}
function holFormSummary(player) {
  const form=holSeasonForm(player), base=holCareerPrice(player).salary, demand=holDemandSalary(player,form);
  const pct=base?Math.round((demand/base-1)*100):0;
  const bits=[];
  if(form.games)bits.push(`지난 시즌 ${form.games}경기 · 평점 ${form.avg.toFixed(2)} · KDA ${form.kda.toFixed(1)}${form.mvp?` · MVP ${form.mvp}`:""}`);
  if(form.team!=null)bits.push(`팀 성적 ${form.team>=.35?"상위":form.team<=-.35?"하위":"중위"}`);
  const grade=form.score>=.45?"맹활약":form.score>=.15?"활약":form.score<=-.45?"부진":form.score<=-.15?"아쉬움":"평범";
  return {form,base,demand,pct,grade,text:bits.join(" · "),known:form.known};
}
// 재계약 요구 연봉: 지난 시즌 활약 기반 요구 연봉. 예전처럼 현재 연봉 아래로 못 내려가는 바닥은 없앴다(부진하면 깎임).
function holRenewalSalary(player) {
  return holDemandSalary(player);
}
function holMoneyText(value) {
  const n=Number(value)||0;
  return (n<0?"−":"")+Math.abs(n).toFixed(1)+"억";
}
