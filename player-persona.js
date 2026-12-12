/* 선수 실제 성향(재계약 충성도·연봉 욕심) — 2026-12-12
   주요 선수: 실제 커리어(원클럽 기간·재계약 이력·알려진 연봉 성향)로 개별 값.
   나머지: 카드 기록(같은 팀 연속 시즌·거친 팀 수)과 OVR로 추정.
   l=충성(1~5) m=돈(1~5) a=야망(없으면 해시) c=친정 구단(정규화 이름) t=협상 창 한 줄 설명
   재계약 요구 연봉 = 활약 연봉 × 성향 배수. 친정 구단이거나 내 팀에서 3시즌 이상이면 충성 할인 전부, 아니면 절반. */
(function(){
"use strict";
const P={
 // LCK
 faker:{l:5,m:1,a:5,c:["t1"],t:"T1 원클럽맨 · 2029년까지 재계약, 연봉보다 팀"},
 oner:{l:5,m:2,c:["t1"],t:"T1 데뷔 후 한 팀 · 2028년까지 연장"},
 keria:{l:5,m:2,c:["t1"],t:"T1에서만 월즈 3회 · 2029년까지 연장"},
 gumayusi:{l:5,m:2,c:["t1"],t:"T1 아카데미 출신 · 1년 계약으로 여러 번 잔류"},
 showmaker:{l:5,m:1,c:["dpluskia","damwon","dwgkia"],t:"담원·DK 원클럽맨 · 팀 위기에도 재계약"},
 zeus:{l:2,m:4,a:4,t:"T1 → 한화생명, 조건 따라 움직인 이력"},
 peyz:{l:3,m:3,a:4},
 doran:{l:2,m:3,t:"여러 팀을 거친 저니맨"},
 chovy:{l:2,m:5,a:5,t:"LCK 최고 연봉권 · 조건이 맞아야 남음"},
 ruler:{l:3,m:5,a:4,c:["geng","samsunggalaxy"],t:"삼성·젠지 출신 · LPL 거액 이적 후 복귀"},
 canyon:{l:3,m:3,a:5},
 kiin:{l:4,m:3,c:["freecs"],t:"아프리카·광동에서 7년"},
 zeka:{l:4,m:3,c:["hanwhalife"]},
 viper:{l:2,m:5,a:5,t:"LPL·LCK를 오간 고액 계약 성향"},
 deft:{l:3,m:2,a:5,t:"우승을 좇아 팀을 고르는 성향"},
 kanavi:{l:3,m:4,c:["jd"],t:"JDG 6년 뒤 LCK 복귀"},
 scout:{l:3,m:4,c:["edward"]},
 smash:{l:4,m:2,c:["dpluskia"]},
 lucid:{l:3,m:3},
 bdd:{l:2,m:3},
 cuzz:{l:3,m:3},
 peanut:{l:3,m:3},
 kingen:{l:2,m:3},
 delight:{l:3,m:3},
 // LPL
 theshy:{l:5,m:3,c:["invictus"],t:"IG 원클럽맨 · 휴식 후에도 IG로 복귀"},
 rookie:{l:4,m:3,c:["invictus"],t:"IG에서 8년"},
 xiaohu:{l:4,m:3,c:["royalnever"],t:"RNG에서 8년"},
 bin:{l:4,m:4,c:["bilibili"],t:"BLG 데뷔 후 줄곧 BLG"},
 knight:{l:2,m:5,a:5,t:"TES·JDG·BLG, 최고 대우를 따라 이동"},
 jackeylove:{l:3,m:4,c:["top"]},
 ale:{l:3,m:3},
 // LEC
 caps:{l:4,m:3,c:["g2"],t:"G2에서 오래 뛴 간판"},
 mikyx:{l:4,m:3,c:["g2"]},
 elyoya:{l:5,m:2,c:["madlions","movistarkoi"],t:"MAD·KOI 원클럽맨"},
 brokenblade:{l:3,m:3},
 hanssama:{l:2,m:4},
 razork:{l:2,m:3}
};
const C={RENEW_LOY:.06,RENEW_MONEY:.04,HOME:.05,TENURE_MIN:3};
const normTeam=t=>String(t||"").toLowerCase().replace(/sk telecom|esports|esport|e-sports|gaming|\.|'|\s/g,"");
const keyOf=p=>String(p?.n||"").trim().toLowerCase();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=s=>{try{return holCareerHash(String(s))}catch(e){let h=0;for(const ch of String(s))h=(h*31+ch.charCodeAt(0))>>>0;return h}};
// 카드 기록: 가장 최근 팀에서 연속 시즌 수, 거친 팀 수
const histCache=new Map();
function cardHistory(n){
 const k=keyOf({n});if(histCache.has(k))return histCache.get(k);
 const cards=[];try{for(const pos of POS)for(const p of PLAYERS[pos]||[])if(keyOf(p)===k&&!p.hiddenTeam)cards.push(p)}catch(e){}
 cards.sort((a,b)=>Number(b.season)-Number(a.season));
 const seasons=[...new Set(cards.map(c=>Number(c.season)))];
 const latest=normTeam(cards[0]?.team||cards[0]?.currentTeam);
 let run=0;for(const y of seasons){const c=cards.find(x=>Number(x.season)===y);if(normTeam(c.team||c.currentTeam)===latest)run++;else break}
 const teams=new Set(cards.map(c=>normTeam(c.team||c.currentTeam)).filter(Boolean));
 const out={run,teams:teams.size,seasons:seasons.length,home:latest};
 histCache.set(k,out);return out;
}
// 성향(1~5). 등록된 선수는 실제 값, 나머지는 카드 기록 + 해시로 추정.
function persona(p){
 const k=keyOf(p),fixed=P[k],h=hash("persona|"+k);
 const base={ambition:1+(h%5),loyalty:1+((h>>>7)%5),money:1+((h>>>14)%5),playtime:1+((h>>>21)%5)};
 if(fixed)return {ambition:fixed.a||base.ambition,loyalty:fixed.l,money:fixed.m,playtime:base.playtime,known:true,clubs:fixed.c||[],note:fixed.t||""};
 const hi=cardHistory(p.n),r=Number(p.r)||80;
 // 충성: 한 팀 연속 시즌이 길수록↑, 팀을 많이 옮길수록↓
 let loy=2+Math.min(2.5,hi.run*.6)-Math.max(0,hi.teams-2)*.5+((h>>>7)%3-1)*.5;
 // 돈: 상위권 선수일수록 요구↑
 let money=2.4+(r>=92?1.4:r>=89?.9:r>=86?.4:0)+((h>>>14)%3-1)*.6;
 const clubs=hi.run>=3&&hi.home?[hi.home]:[];
 return {...base,loyalty:clamp(Math.round(loy),1,5),money:clamp(Math.round(money),1,5),known:false,clubs,note:hi.run>=4?`같은 팀에서 ${hi.run}시즌`:""};
}
function myTenure(p){return Number(p.contractSeasons)||0}
function isHome(p,tr=persona(p)){
 const club=normTeam(typeof state!=="undefined"?state.club:"");
 return !!club&&tr.clubs.some(c=>club===c||(c.length>=4&&club.includes(c)));
}
// 재계약 연봉 배수: 충성↑·돈 욕심↓ 이면 할인, 반대면 할증
function renewFactor(p){
 const tr=persona(p),home=isHome(p,tr),bond=home||myTenure(p)>=C.TENURE_MIN;
 let loyPart=(tr.loyalty-3)*C.RENEW_LOY;if(loyPart>0&&!bond)loyPart/=2;
 let f=1-loyPart+(tr.money-3)*C.RENEW_MONEY-(home&&tr.loyalty>=4?C.HOME:0);
 return {factor:Math.round(clamp(f,.72,1.15)*100)/100,home,bond,tr};
}
if(typeof holRenewalSalary==="function"){
 const baseRenew=holRenewalSalary;
 holRenewalSalary=function(p){
  const v=baseRenew.apply(this,arguments);
  try{const f=renewFactor(p).factor;return Math.max(.5,Math.round(v*f*10)/10)}catch(e){return v}
 };
}
window.HolPersona={get:persona,renewFactor,isHome,data:P,C};
})();
