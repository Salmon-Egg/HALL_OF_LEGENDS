/* 팀 색깔(2026-12-05 사용자 요청)
   스크림과 경기로 팀 숙련도를 쌓고, 그 값으로 팀 색깔(한타형·후반 운영형·스노우볼형·올라운드…)이 정해진다.
   - 밴픽 데이터(0~100): 밴픽 연습 스크림·경기마다 오름. 경기 전력 최대 +.3점.
   - 운영 숙련도 한타·후반 운영·스노우볼링(0~100): 해당 스크림 연습, 경기에서는 그 판 조합 성향만큼 오름.
     경기 효과는 "이번 판 조합·전술이 요구하는 숙련도"만 반영(최대 ±.5점). 한타 장인 팀이 스노우볼 조합을 하면 효과가 작다.
   - 챔피언 숙련도: 선수·챔피언별 경험치. 챔피언 연습 스크림(선수별 주력 3개)과 실제 경기에서 쌓이고,
     getChampionMastery에 최대 +4(경험치 10에서 최대). → 밴픽 숙련도 비교(masteryAdj)로 반영.
   - 기준값 50 = AI 팀 평균이라고 보고 그 차이만 반영(시작 45, 원래 팀 성향 분야 59).
   - 새 시즌: 운영·밴픽 데이터는 25~35% 기본값 쪽으로 되돌아가고, 챔피언 경험치는 절반.
   1점 ≈ 3.9%p(실측, coach-system.js). 전부 최대여도 약 +3%p + 챔피언 숙련도 몫. */
(function(){
"use strict";
const esc=v=>typeof fmSafeText==="function"?fmSafeText(v):String(v??"");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const r1=v=>Math.round(v*10)/10;
const has=()=>{try{return typeof state!=="undefined"&&state&&Array.isArray(state.roster)}catch(e){return false}};
const Y=()=>Number(state?.season)||2027;
const OPS={teamfight:"한타",late:"후반 운영",snowball:"스노우볼링"};
const C={BASE:45,STYLE:14,AI:50,GROW_SCRIM:3.4,GROW_MATCH:.42,DRAFT_SCRIM:4.2,DRAFT_MATCH:.5,
 CHAMP_SCRIM:1.4,CHAMP_MATCH:.6,CHAMP_WIN:.3,CHAMP_FULL:10,CHAMP_MAX:4,
 EDGE_DRAFT:.3,EDGE_OPS:.5,DECAY_OPS:.25,DECAY_DRAFT:.35,DECAY_CHAMP:.5};
window.HOL_IDENTITY_C=C;
// 원래 팀 성향(game.js holTeamDraftStyle 고정 표)을 시작 숙련도로
const START_STYLE={"T1":"teamfight","Gen.G":"late","Hanwha Life Esports":"snowball","Dplus KIA":"snowball","KIWOOM DRX":"teamfight","KT Rolster":"snowball","Bilibili Gaming":"snowball","Anyone's Legend":"snowball","Invictus Gaming":"snowball","Top Esports":"teamfight","G2 Esports":"snowball","Karmine Corp":"snowball","Fnatic":"teamfight","Cloud9":"late","Team Liquid":"late"};
const clubBase=()=>String(state?.archiveTeamName||state?.club||"").replace(/\s*\(\d{4}\)\s*$/,"");

function T(){
 if(!has())return null;
 let t=state.teamIdentity;
 if(!t||typeof t!=="object"){
  const st=START_STYLE[clubBase()];
  t=state.teamIdentity={season:Y(),draft:C.BASE,ops:{teamfight:C.BASE,late:C.BASE,snowball:C.BASE},champ:{},target:"auto",log:[]};
  if(st)t.ops[st]+=C.STYLE;
 }
 t.ops=t.ops||{};for(const k in OPS)t.ops[k]=Number.isFinite(t.ops[k])?t.ops[k]:C.BASE;
 t.champ=t.champ||{};t.log=Array.isArray(t.log)?t.log:[];t.target=t.target||"auto";
 if(!Number.isFinite(t.draft))t.draft=C.BASE;
 if(t.season!==Y()){
  // 새 시즌: 로스터·메타가 바뀌니 일부 되돌림
  const back=(v,d)=>v+(C.BASE-v)*d;
  for(const k in OPS)t.ops[k]=r1(back(t.ops[k],C.DECAY_OPS));
  t.draft=r1(back(t.draft,C.DECAY_DRAFT));
  for(const p in t.champ){for(const c in t.champ[p]){t.champ[p][c]=r1(t.champ[p][c]*C.DECAY_CHAMP);if(t.champ[p][c]<.5)delete t.champ[p][c]}if(!Object.keys(t.champ[p]).length)delete t.champ[p]}
  t.season=Y();
 }
 return t;
}
// 위로 갈수록 덜 오른다(100 상한)
const grow=(v,g)=>r1(clamp(v+g*(1-v/110),0,100));
const normId=id=>{try{return typeof normalizeChampionId==="function"?normalizeChampionId(id):id}catch(e){return id}};

/* ---------- 조합이 요구하는 운영 숙련도 ---------- */
function compWeights(picks,tactics){
 const w={teamfight:1,late:1,snowball:1};
 try{
  if(Array.isArray(picks)&&picks.filter(Boolean).length===5){
   const A=compositionAnalysis(picks).traits,P=draftPaceProfile(picks);
   w.teamfight=.3+A.teamfight*.7+A.engage*.35+A.frontline*.2;
   w.late=.3+A.scaling*.7+A.protect*.25+(P.scale||0)*.5+A.poke*.15;
   w.snowball=.3+Math.max(0,P.early||0)*1.2+A.dive*.45+A.pick*.35;
  }
 }catch(e){}
 const t=tactics||{};
 if(t.macro==="late")w.late+=.6;else if(t.macro==="early")w.snowball+=.6;
 if(t.combat==="teamfight")w.teamfight+=.4;else if(t.combat==="aggressive")w.snowball+=.3;else if(t.combat==="avoid")w.late+=.3;
 const s=w.teamfight+w.late+w.snowball;for(const k in w)w[k]/=s;
 return w;
}

/* ---------- 챔피언 경험치 ---------- */
function champXp(name,id){const t=T();return Number(t?.champ?.[name]?.[normId(id)])||0}
function addChamp(name,id,v){const t=T();if(!t||!name||!id)return;const k=normId(id);const m=t.champ[name]=t.champ[name]||{};m[k]=r1(Math.min(30,(m[k]||0)+v))}
function champBonus(name,id){return Math.min(C.CHAMP_MAX,champXp(name,id)/C.CHAMP_FULL*C.CHAMP_MAX)}
// 선수별 주력 챔피언(연습 대상): 우리 팀 경기 기록 → 쌓인 경험치 → 공개 숙련도 표
function mainChamps(p,i,n=3){
 const score=new Map(),add=(id,v)=>{if(!id)return;const k=normId(id);score.set(k,(score.get(k)||0)+v)};
 try{(state.champLog||[]).slice(-200).forEach(g=>(g.u||[]).forEach(x=>{if(x&&x[2]===p.n)add(x[0],1)}))}catch(e){}
 const t=T();Object.entries(t?.champ?.[p.n]||{}).forEach(([c,v])=>add(c,v*.3));
 try{const row=typeof PLAYER_CHAMPION_MASTERY!=="undefined"&&PLAYER_CHAMPION_MASTERY[p.n];if(row)Object.entries(row).forEach(([c,r])=>add(c,Math.min(3,(Number(r?.games)||0)/8)))}catch(e){}
 if(score.size<n){try{const meta=typeof PRO_META_2026!=="undefined"&&PRO_META_2026[(typeof POS!=="undefined"?POS:["TOP","JUG","MID","ADC","SUP"])[i]];if(meta)Object.entries(meta).forEach(([c,v])=>add(c,v/200))}catch(e){}}
 return [...score.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
}
const champLabel=id=>{try{const c=(typeof DRAFT_CHAMPIONS!=="undefined"&&Array.isArray(DRAFT_CHAMPIONS)?DRAFT_CHAMPIONS:[]).find(x=>normId(x.id)===id||x.id===id);return c?.name||(typeof champName==="function"?champName(id):id)}catch(e){return id}};

/* ---------- 성장 ---------- */
// 스크림 focus: draft / champ / teamfight / late / snowball (옛 저장 lane→champ, macro→teamfight)
const FOCUS_MAP={lane:"champ",macro:"teamfight"};
function onScrim(entry,quality){
 const t=T();if(!t||!entry)return null;
 const f=FOCUS_MAP[entry.focus]||entry.focus,q=clamp(Number(quality)||1,.6,1.3)*(entry.win?1.1:.9);
 const out={};
 if(f==="draft"){const b=t.draft;t.draft=grow(t.draft,C.DRAFT_SCRIM*q);out.draft=r1(t.draft-b)}
 else if(f==="champ"){
  let sum=0;(state.roster||[]).slice(0,5).forEach((p,i)=>mainChamps(p,i).forEach(c=>{addChamp(p.n,c,C.CHAMP_SCRIM*q);sum++}));
  out.champ=sum;
 }
 else if(OPS[f]){const b=t.ops[f];t.ops[f]=grow(t.ops[f],C.GROW_SCRIM*q);out[f]=r1(t.ops[f]-b)}
 // 연습 상대에게 보여 준 것도 데이터: 어떤 스크림이든 밴픽 데이터 조금
 if(f!=="draft")t.draft=grow(t.draft,.5*q);
 entry.id=out;
 return out;
}
function onMatch(r){
 const t=T();if(!t||!r)return;
 const sets=Array.isArray(r.sets)&&r.sets.length?r.sets:[r];
 for(const x of sets){
  const ours=x.draft?.ours||(sets.length===1?state.currentDraft?.ours:null);
  const w=compWeights(ours,state.tactics),win=!!x.win;
  for(const k in OPS)t.ops[k]=grow(t.ops[k],C.GROW_MATCH*w[k]*3*(win?1.15:.85));
  t.draft=grow(t.draft,C.DRAFT_MATCH*(win?1.1:.9));
  if(Array.isArray(ours))ours.forEach((c,i)=>{const n=x.playerRows?.[i]?.p?.n||state.roster?.[i]?.n;if(c?.id&&n)addChamp(n,c.id,C.CHAMP_MATCH+(win?C.CHAMP_WIN:0))});
 }
}

// 직접 치른 스크림 연습경기(2026-12-06): 세트마다 경기 준비 전술(교전 방식·운영 방향)이 가리키는 운영 숙련도가 오르고,
// 그 세트에 고른 챔피언 숙련도가 오른다. 공식 경기보다 성장 폭이 크다(연습이니까).
const TAC_OP={combat:{teamfight:"teamfight",aggressive:"snowball",pick:"snowball",avoid:"late"},macro:{early:"snowball",late:"late"}};
function tacticFocus(tac){
 const t=tac||{},w={teamfight:0,late:0,snowball:0};
 const a=TAC_OP.combat[t.combat||"teamfight"],b=TAC_OP.macro[t.macro];
 if(a)w[a]+=1;if(b)w[b]+=1;
 return w;
}
function tacticLabel(tac){
 const t=tac||{},C1={teamfight:"한타 중심",aggressive:"적극적 교전",pick:"끊어먹기",avoid:"교전 회피"},M1={balanced:"균형 운영",early:"초반 주도권",late:"후반 성장"};
 return `${C1[t.combat||"teamfight"]||"한타 중심"} · ${M1[t.macro||"balanced"]||"균형 운영"}`;
}
function onScrimMatch(r,tac){
 const t=T();if(!t||!r)return null;
 const sets=Array.isArray(r.sets)&&r.sets.length?r.sets:[r];
 const tw=tacticFocus(tac),ts=tw.teamfight+tw.late+tw.snowball;
 const out={draft:0,ops:{},champs:[]};const before={...t.ops},db=t.draft;
 for(const x of sets){
  const ours=x.draft?.ours||null,win=!!x.win,m=win?1.1:.9;
  const cw=compWeights(ours,null),w={};
  for(const k in OPS)w[k]=ts?(tw[k]/ts)*.75+cw[k]*.25:cw[k];
  for(const k in OPS)t.ops[k]=grow(t.ops[k],C.GROW_SCRIM*.8*w[k]*m);
  t.draft=grow(t.draft,C.DRAFT_SCRIM*.35*m);
  if(Array.isArray(ours))ours.forEach((c,i)=>{const n=x.playerRows?.[i]?.p?.n||state.roster?.[i]?.n;if(c?.id&&n){addChamp(n,c.id,C.CHAMP_SCRIM*1.5+(win?.4:0));out.champs.push([n,c.id])}});
 }
 out.draft=r1(t.draft-db);for(const k in OPS){const d=r1(t.ops[k]-before[k]);if(d>0)out.ops[k]=d}
 return out;
}
function scrimMatchGainText(g){
 if(!g)return "";
 const parts=Object.entries(g.ops||{}).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${OPS[k]} +${v}`);
 if(g.draft)parts.push(`밴픽 데이터 +${g.draft}`);
 const n=new Set((g.champs||[]).map(x=>x[1])).size;if(n)parts.push(`챔피언 숙련도 ${n}개↑`);
 return parts.join(" · ");
}

/* ---------- AI 팀 색깔 ----------
   game.js holTeamDraftStyle 고정 표(밴픽 성향)와 같은 기준으로 팀마다 고정 숙련도를 만든다.
   주 성향 분야 64~74, 나머지 44~54, 밴픽 데이터 48~62 → 리그 평균 약 50. */
const AI_STYLE={"T1":"teamfight","Gen.G":"scaling","Hanwha Life Esports":"dive","Dplus KIA":"pick","KIWOOM DRX":"teamfight","KT Rolster":"dive","Bilibili Gaming":"dive","Anyone's Legend":"pick","Invictus Gaming":"dive","Top Esports":"teamfight","G2 Esports":"pick","Karmine Corp":"dive","Fnatic":"teamfight","Cloud9":"scaling","Team Liquid":"scaling"};
const STYLE_OP={teamfight:"teamfight",scaling:"late",poke:"late",dive:"snowball",pick:"snowball",flex:null};
const hsh=str=>{let h=2166136261;for(const ch of String(str)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
function aiStyle(team){const styles=["teamfight","pick","poke","dive","scaling","flex"];return AI_STYLE[team]||styles[[...String(team||"")].reduce((v,ch)=>v+ch.charCodeAt(0),0)%styles.length]}
function aiIdentity(team){
 const h=hsh("aiid|"+team),st=aiStyle(team);
 // 고정 표에 있는 팀은 그 성향, 나머지는 세 분야(+올라운드)에 고르게 나눈다.
 const main=AI_STYLE[team]?STYLE_OP[st]:["teamfight","late","snowball",null][(h>>>24)%4],ops={};
 Object.keys(OPS).forEach((k,i)=>{const r=(h>>>(i*5))%11;ops[k]=main?(k===main?64+r:44+r):(52+(r%7))});
 return {team,style:st,ops,draft:48+((h>>>20)%15)};
}
function idOf(ops,draft){
 const ord=Object.keys(OPS).sort((a,b)=>ops[b]-ops[a]),top=ord[0],sec=ord[1],v=ops[top],gap=v-ops[sec];
 if(v<57)return {key:"none",name:"색깔 형성 중",top};
 if(gap<5&&ops[sec]>=62)return {key:"all",name:v>=75?"완성형 올라운더":"올라운드형",top};
 let name=COLOR[top][0];if(v>=80)name=name.replace("형"," 장인");
 return {key:top,name,top};
}

/* ---------- 경기 반영 ---------- */
// 우리: 이번 조합·전술이 요구하는 숙련도. 상대: 상대 조합이 요구하는 상대 숙련도(AI 팀 색깔). 차이만 반영.
function breakdown(m,draftArg){
 const t=T();if(!t)return {draft:0,ops:0,total:0,w:{teamfight:1/3,late:1/3,snowball:1/3}};
 const d=draftArg||state.currentDraft||{};
 const w=compWeights(d.ours,state.tactics);
 const opp=m?.opponent?aiIdentity(m.opponent):null;
 const ow=opp?compWeights(d.theirs,null):null;
 const draftE=(t.draft-(opp?opp.draft:C.AI))/50*C.EDGE_DRAFT;
 const mine=Object.keys(OPS).reduce((v,k)=>v+w[k]*(t.ops[k]-C.AI)/50,0);
 const theirs=opp?Object.keys(OPS).reduce((v,k)=>v+ow[k]*(opp.ops[k]-C.AI)/50,0):0;
 const opsE=(mine-theirs)*C.EDGE_OPS;
 const total=clamp(draftE+opsE,-(C.EDGE_DRAFT+C.EDGE_OPS),C.EDGE_DRAFT+C.EDGE_OPS);
 return {draft:draftE,ops:opsE,total,w,opp};
}
window.holIdentityMatchEdge=function(m){try{return breakdown(m).total}catch(e){return 0}};
if(typeof getChampionMastery==="function"){
 const base=getChampionMastery;
 getChampionMastery=function(name,champ,role,ovr){
  const v=base.apply(this,arguments);
  try{if(name&&champ?.id&&has()&&state.roster.some(p=>p?.n===name)){const b=champBonus(name,champ.id);if(b>0)return Math.min(100,Math.round(v+b))}}catch(e){}
  return v;
 };
}
if(typeof applyMatchResult==="function"){
 const base=applyMatchResult;
 applyMatchResult=function(r){try{onMatch(r)}catch(e){console.warn("팀 숙련도 기록 실패",e)}return base.apply(this,arguments)};
}

/* ---------- 팀 색깔 ---------- */
const COLOR={teamfight:["한타형","5대5 한타에서 강하다. 앞라인·이니시 조합에서 힘을 낸다."],late:["후반 운영형","시야·사이드 운영으로 후반을 굴린다. 성장형 조합에서 힘을 낸다."],snowball:["스노우볼형","초반 이득을 끝까지 굴린다. 돌진·초반 주도권 조합에서 힘을 낸다."]};
function identity(){
 const t=T();if(!t)return null;
 const ord=Object.keys(OPS).sort((a,b)=>t.ops[b]-t.ops[a]),top=ord[0],sec=ord[1],v=t.ops[top],gap=v-t.ops[sec];
 let key,name,desc;
 if(v<57){key="none";name="색깔 형성 중";desc="아직 뚜렷한 강점이 없다. 스크림 연습 방향을 정해 색깔을 만들어 보세요."}
 else if(gap<5&&t.ops[sec]>=62){key="all";name=v>=75?"완성형 올라운더":"올라운드형";desc="두 가지 이상 운영에 능해 조합을 가리지 않는다."}
 else{key=top;[name,desc]=COLOR[top];if(v>=80)name=name.replace("형"," 장인")}
 const tags=[];
 if(t.draft>=70)tags.push("밴픽 설계");else if(t.draft<40)tags.push("밴픽 데이터 부족");
 const pool=(state.roster||[]).slice(0,5).map(p=>Object.values(t.champ[p.n]||{}).filter(x=>x>=5).length);
 const avgPool=pool.length?pool.reduce((a,b)=>a+b,0)/pool.length:0;
 if(avgPool>=3)tags.push("넓은 챔피언 폭");else if(avgPool>=1&&pool.every(x=>x<=2))tags.push("주력 챔피언 집중");
 return {key,name,desc,tags,top,ops:t.ops,draft:t.draft};
}
function bar(label,v,hint){return `<div class="tid-bar"><span>${label}</span><i><b style="width:${clamp(v,0,100)}%"></b><u style="left:${C.AI}%"></u></i><em>${Math.round(v)}</em>${hint?`<small>${hint}</small>`:""}</div>`}
const TARGETS={auto:"수석코치에게 맡김",teamfight:"한타",late:"후반 운영",snowball:"스노우볼링",draft:"밴픽 데이터",champ:"챔피언 숙련도"};
function cardHtml(full){
 const t=T(),id=identity();if(!t||!id)return "";
 const PP=(window.HOL_COACH_C||{}).PCT_PER_POINT||3.9,b=breakdown(null),pct=r1(b.total*PP);
 const players=(state.roster||[]).slice(0,5).map((p,i)=>{const list=Object.entries(t.champ[p.n]||{}).sort((a,b)=>b[1]-a[1]).slice(0,3);return `<div class="tid-pl"><b>${esc(p.n)}</b>${list.length?list.map(([c,x])=>`<span title="경험치 ${x}">${esc(champLabel(c))} <em>+${r1(champBonus(p.n,c))}</em></span>`).join(""):`<span class="dim">연습 기록 없음</span>`}</div>`}).join("");
 return `<section class="tid-card${full?" full":""}" data-tid>
  <div class="tid-head"><div><small>팀 색깔</small><b class="tid-name tid-${id.key}">${esc(id.name)}</b>${id.tags.map(x=>`<span class="tid-tag">${esc(x)}</span>`).join("")}</div>
   <div class="tid-edge"><small>지금 조합·전술 기준</small><b>${pct>=0?"+":""}${pct}%p</b></div></div>
  <p class="tid-desc">${esc(id.desc)}</p>
  <div class="tid-bars">${bar("밴픽 데이터",t.draft)}${Object.entries(OPS).map(([k,l])=>bar(l,t.ops[k])).join("")}</div>
  <small class="tid-help">가는 선 = 리그 평균(50). 스크림 연습과 경기로 오르고, 경기에서는 그 판 조합이 요구하는 숙련도만 효과가 나요. 새 시즌엔 일부 되돌아가요.</small>
  ${full?`<label class="tid-target">스크림 연습 방향<select data-tid-target>${Object.entries(TARGETS).map(([k,v])=>`<option value="${k}"${t.target===k?" selected":""}>${v}</option>`).join("")}</select><small>수석코치가 위임받은 스크림을 이 방향으로 잡아요.</small></label>
  <div class="tid-champs"><div class="tid-sub">챔피언 숙련도 (연습·경기로 쌓인 보너스, 최대 +${C.CHAMP_MAX})</div>${players}</div>`:""}
 </section>`;
}
const COUNTER={
 teamfight:["한타에 강한 팀이에요.","초반 주도권(운영 방향 '초반')으로 한타 전에 격차를 벌리거나, '끊어먹기'로 큰 한타를 피하세요."],
 late:["후반 운영에 강한 팀이에요.","게임을 길게 끌면 불리해요. 돌진·초반 조합과 운영 방향 '초반'으로 일찍 끝내세요."],
 snowball:["초반 주도권에 강한 팀이에요.","초반 라인전을 버티는 안정적인 조합과 운영 방향 '후반'으로 시간을 끌면 상대 강점이 줄어요."],
 all:["약점이 적은 팀이에요.","우리 팀 색깔에 맞는 조합으로 정면 승부하세요."],
 none:["뚜렷한 색깔이 없는 팀이에요.","우리 팀 색깔에 맞는 조합을 고르면 유리해요."]
};
function scoutHtml(){
 let m=null;try{if(state.phase<4)m=makeMatch()}catch(e){}
 if(!m?.opponent)return "";
 const t=T(),o=aiIdentity(m.opponent),oi=idOf(o.ops,o.draft),mi=identity();
 const [what,how]=COUNTER[oi.key]||COUNTER.none;
 const row=(label,a,b)=>`<div class="tid-vs-row"><em>${Math.round(a)}</em><span><i class="me" style="width:${clamp(a,0,100)/2}%"></i><b>${label}</b><i class="op" style="width:${clamp(b,0,100)/2}%"></i></span><em>${Math.round(b)}</em></div>`;
 return `<section class="tid-card tid-scout" data-tid-scout>
  <div class="tid-head"><div><small>상대 팀 색깔 · ${esc(m.opponent)}</small><b class="tid-name tid-${oi.key}">${esc(oi.name)}</b></div>
   <div class="tid-edge"><small>우리 팀</small><b class="tid-name tid-${mi.key}" style="font-size:16px">${esc(mi.name)}</b></div></div>
  <p class="tid-desc"><b>${esc(what)}</b> ${esc(how)}</p>
  <div class="tid-vs"><div class="tid-vs-head"><span>${esc(state.club)}</span><span>${esc(m.opponent)}</span></div>
   ${row("밴픽 데이터",t.draft,o.draft)}${Object.entries(OPS).map(([k,l])=>row(l,t.ops[k],o.ops[k])).join("")}</div>
  <small class="tid-help">상대 수치는 그 팀의 평소 밴픽 성향으로 추정한 값이에요. 경기에서는 양 팀 모두 그 판 조합이 요구하는 숙련도만 효과가 나요.</small>
 </section>`;
}
function injectPrepare(){
 const body=document.getElementById("dockBody"),grid=body?.querySelector(".hol-prep-grid");if(!grid||body.querySelector("[data-tid-scout]"))return;
 const html=scoutHtml();if(!html)return;
 const anchor=body.querySelector(".hol-tcs-prep")||grid;
 anchor.insertAdjacentHTML("beforebegin",html);
}
function bind(root){const s=root.querySelector("[data-tid-target]");if(s)s.onchange=()=>{const t=T();t.target=s.value;try{save()}catch(e){}}}
function injectStaff(){
 const root=document.querySelector("#dockBody .hcs-root");if(!root||root.querySelector("[data-tid]"))return;
 const top=root.querySelector(".hcs-top");if(!top)return;
 top.insertAdjacentHTML("afterend",cardHtml(true));bind(root);
}
function watch(){const body=document.getElementById("dockBody");if(!body)return;new MutationObserver(()=>{if(body.querySelector(".hcs-root")&&!body.querySelector("[data-tid]"))injectStaff();if(body.querySelector(".hol-prep-grid")&&!body.querySelector("[data-tid-scout]")){try{injectPrepare()}catch(e){console.warn("상대 팀 색깔 표시 오류",e)}}}).observe(body,{childList:true,subtree:true})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watch);else watch();

// 위임 스크림 연습 방향: 목표가 있으면 3번 중 2번은 그쪽, 아니면 수석코치 전문 분야 + 팀 색깔 강화
function coachFocus(head,n){
 const t=T();if(!t)return "teamfight";
 const id=identity();
 const auto=head?.spec==="draft"||head?.spec==="analysis"?"draft":head?.spec==="dev"?"champ":(id.top||"teamfight");
 if(t.target&&t.target!=="auto")return n%3===2?auto:t.target;
 const cycle=[auto,id.top,"champ"];return cycle[n%3];
}
function scrimGainText(e){
 const g=e?.id;if(!g)return "";
 const parts=[];if(g.draft)parts.push(`밴픽 데이터 +${g.draft}`);if(g.champ)parts.push("챔피언 숙련도↑");for(const k in OPS)if(g[k])parts.push(`${OPS[k]} +${g[k]}`);
 return parts.join(" · ");
}
window.HolIdentity={T,C,identity,aiIdentity,idOf,scoutHtml,breakdown,compWeights,onScrim,onMatch,champBonus,champXp,mainChamps,cardHtml,bind,coachFocus,scrimGainText,OPS,onScrimMatch,scrimMatchGainText,tacticFocus,tacticLabel,champLabel};
})();
