const $=id=>document.getElementById(id);
const POS=["TOP","JUG","MID","ADC","SUP"];
const TEAM_COLORS=[
{id:"charcoal-gold",name:"먹색 & 골드",bg:"#292B30",accent:"#C8A85B",ink:"#FFFFFF",swatch2:"#C8A85B"},
{id:"black-red",name:"블랙 & 레드",bg:"#111318",accent:"#c30010",ink:"#FFFFFF",swatch2:"#c30010"},
{id:"white-blue",name:"화이트 & 블루",bg:"#F7FAFF",accent:"#5B9BE8",ink:"#172A43",swatch2:"#3978C8"},
{id:"navy-yellow",name:"네이비 & 옐로우",bg:"#1B3558",accent:"#E6C84F",ink:"#FFFFFF",swatch2:"#E6C84F"},
{id:"white-mint",name:"화이트 & 민트",bg:"#F5FBF9",accent:"#63D9B5",ink:"#183B37",swatch2:"#48B99B"},
{id:"violet-neon",name:"바이올렛 & 네온",bg:"#49306D",accent:"#B9FF38",ink:"#FFFFFF",swatch2:"#B9FF38"},
{id:"silver-red",name:"실버 & 레드",bg:"#DCE1E8",accent:"#c30010",ink:"#202B3A",swatch2:"#C63D4B"},
{id:"white-red",name:"화이트 & 레드",bg:"#FFFFFF",accent:"#C93643",ink:"#202B3A",swatch2:"#D94A52"},
{id:"sky-pink",name:"스카이 & 핑크",bg:"#DDF2F8",accent:"#E98CB7",ink:"#203B50",swatch2:"#E98CB7"},
{id:"orange-black",name:"오렌지 & 블랙",bg:"#E9782D",accent:"#17191D",ink:"#FFFFFF",swatch2:"#17191D"}
];
TEAM_COLORS.forEach(c=>{c.accentInk=({ "charcoal-gold":"#302715","black-red":"#FFFFFF","white-blue":"#FFFFFF","navy-yellow":"#2D260D","white-mint":"#123C31","violet-neon":"#26320B","silver-red":"#FFFFFF","white-red":"#FFFFFF","sky-pink":"#4A1F35","orange-black":"#FFFFFF"})[c.id]||"#FFFFFF"});
let selectedTeamColor=TEAM_COLORS[0].id;
const LEAGUES=[{id:"LCK",name:"LCK",region:"한국",desc:"대한민국 리그"},{id:"LPL",name:"LPL",region:"중국",desc:"중국 리그"},{id:"LEC",name:"LEC",region:"유럽",desc:"유럽 리그"},{id:"LCS",name:"LCS",region:"아메리카",desc:"북미 리그"}];
// Historical champion-pool snapshot: every listed player has been part of a Worlds, MSI, or regional-league champion roster.
const PLAYERS={
TOP:[{n:"Zeus",team:"Hanwha Life Esports",r:95,ach:"월즈 우승",achievementTeam:"T1 (2023)"},{n:"Bin",team:"BLG",r:95,ach:"LPL 우승"},{n:"Kiin",team:"Gen.G",r:89,ach:"LCK 우승"},{n:"369",team:"TES",r:88,ach:"MSI 우승"},{n:"Kingen",team:"DRX",season:2022,r:86,ach:"월즈 우승",achievementTeam:"DRX (2022)"},{n:"Doran",team:"T1",r:88,ach:"월즈 우승",achievementTeam:"Gen.G (2022–2023) · Hanwha Life (2024) · T1 (2025)"}],
JUG:[{n:"Oner",team:"T1",r:90,ach:"월즈 우승"},{n:"Canyon",team:"Gen.G",r:94,ach:"월즈·LCK 우승"},{n:"Peanut",team:"Gen.G",season:2024,r:89,ach:"LCK 우승",achievementTeam:"Gen.G (2024)"},{n:"Xun",team:"BLG",r:88,ach:"LPL 우승"},{n:"Kanavi",team:"Hanwha Life Esports",r:89,ach:"MSI 우승",achievementTeam:"JDG (2023)"},{n:"Jiejie",team:"EDward Gaming",season:2021,r:87,ach:"월즈 우승",achievementTeam:"EDG (2021)"},{n:"Pyosik",team:"DRX",season:2022,r:86,ach:"월즈 우승",achievementTeam:"DRX (2022)"}],
MID:[{n:"Faker",team:"T1",r:96,ach:"월즈 우승"},{n:"Chovy",team:"Gen.G",r:95,ach:"LCK 우승"},{n:"Knight",team:"BLG",r:94,ach:"MSI 우승"},{n:"Scout",team:"EDward Gaming",season:2021,r:89,ach:"월즈 우승",achievementTeam:"EDG (2021)"},{n:"Zeka",team:"Hanwha Life Esports",r:88,ach:"월즈 우승"},{n:"ShowMaker",team:"Dplus KIA",r:88,ach:"월즈 우승"},{n:"Xiaohu",team:"Royal Never Give Up",season:2022,r:88,ach:"MSI 우승",achievementTeam:"RNG (2022)"}],
ADC:[{n:"Gumayusi",team:"Hanwha Life Esports",r:90,ach:"월즈 우승",achievementTeam:"T1 (2023–2024)"},{n:"Ruler",team:"Gen.G",r:95,ach:"MSI 우승"},{n:"Viper",team:"BLG",r:90,ach:"월즈 우승"},{n:"Elk",team:"BLG",season:2023,r:89,ach:"LPL 우승",achievementTeam:"BLG (2023)"},{n:"Deft",team:"DRX",season:2022,r:89,ach:"월즈 우승",achievementTeam:"DRX (2022)"},{n:"Peyz",team:"T1",r:88,ach:"LCK 우승"},{n:"JackeyLove",team:"TES",r:88,ach:"LPL 우승"}],
SUP:[{n:"Keria",team:"T1",r:94,ach:"월즈 우승"},{n:"Lehends",team:"Gen.G",season:2024,r:89,ach:"LCK 우승",achievementTeam:"Gen.G (2024)"},{n:"Missing",team:"JD Gaming",season:2023,r:89,ach:"MSI 우승",achievementTeam:"JDG (2023)"},{n:"Meiko",team:"Invictus Gaming",r:90,ach:"월즈 우승"},{n:"BeryL",team:"DRX",season:2022,r:88,ach:"월즈 우승",achievementTeam:"DRX (2022)"},{n:"Crisp",team:"FunPlus Phoenix",season:2019,r:87,ach:"월즈 우승",achievementTeam:"FPX (2019)"},{n:"Ming",team:"Royal Never Give Up",season:2021,r:88,ach:"MSI 우승",achievementTeam:"RNG (2021)"}]
};
// Player records are season snapshots, not a single timeless rating.
for(const pos of POS){
  PLAYERS[pos]=PLAYERS[pos].map((p,i)=>({...p,id:p.id||`${p.n.toLowerCase().replace(/[^a-z0-9]/g,"")}-${p.season||2026}-${i}`,season:p.season||2026,currentTeam:p.team,seasonTeam:p.team,achievementTeam:p.achievementTeam||p.team,stats:p.stats||historicSeasonStats(pos,p.n,p.r,p.season||2026),
    profileDataEstimated:!p.stats,
    ratingBasis:p.ratingBasis||"시즌 경기력 기반 게임 밸런스 추정치"
  }));
}
// 2026 LCK top-lane anchors: match statistics are factual; six ability scores and OVR are game estimates.
// Liquipedia 2026 LCK Player Stats: Kiin 69 GP, 50-19, KDA 3.83, DPM 624, 21 champions;
// Zeus 81 GP, 51-30, KDA 3.32, DPM 636, 26 champions.
{
 const kiin=PLAYERS.TOP.find(p=>p.n==="Kiin"&&p.season===2026);
 if(kiin){Object.assign(kiin,{r:95,stats:{games:69,w:50,laning:97,mechanics:94,teamfight:95,macro:96,consistency:97,championPool:94},abilities:{laning:97,mechanics:94,teamfight:95,macro:96,consistency:97,championPool:94},profileDataEstimated:true,matchDataVerified:true,abilityScoresEstimated:true,ratingBasis:"2026 LCK 실전 기록은 출처 확인, OVR·세부 능력치는 경기 지표를 게임 수치로 환산한 추정치"});}
 const zeus=PLAYERS.TOP.find(p=>p.n==="Zeus"&&p.season===2026);
 if(zeus){Object.assign(zeus,{r:95,stats:{games:81,w:51,laning:95,mechanics:98,teamfight:96,macro:93,consistency:92,championPool:98},abilities:{laning:95,mechanics:98,teamfight:96,macro:93,consistency:92,championPool:98},profileDataEstimated:true,matchDataVerified:true,abilityScoresEstimated:true,ratingBasis:"2026 LCK 실전 기록은 출처 확인, OVR·세부 능력치는 경기 지표를 게임 수치로 환산한 추정치"});}
}
function addSeasonVersion(pos,name,team,season,r,ach,stats){
  const base=PLAYERS[pos].find(p=>p.n===name);
  if(!base)return;
  PLAYERS[pos].push({...base,id:`${name.toLowerCase()}-${season}`,team,currentTeam:team,seasonTeam:team,achievementTeam:team,season,r:Math.max(65,Math.min(99,Math.round(r))),ach,stats,profileDataEstimated:true,abilityScoresEstimated:true,ratingBasis:"시즌별 수동 보정 게임 OVR·능력치 추정치"});
}
addSeasonVersion("TOP","Doran","Gen.G",2023,96,"LCK 우승",{
  laning:95,mechanics:96,teamfight:97,macro:96,consistency:95,championPool:96
});
addSeasonVersion("TOP","Doran","Hanwha Life Esports",2024,97,"LCK 우승",{
  laning:97,mechanics:96,teamfight:98,macro:97,consistency:96,championPool:97
});
addSeasonVersion("MID","Faker","T1",2024,99,"월즈 우승",{
  laning:98,mechanics:99,teamfight:100,macro:100,consistency:99,championPool:99
});
addSeasonVersion("TOP","Zeus","T1",2024,99,"월즈 우승",{
  laning:100,mechanics:100,teamfight:98,macro:96,consistency:97,championPool:99
});
addSeasonVersion("JUG","Canyon","Gen.G",2024,99,"LCK 우승",{
  laning:97,mechanics:99,teamfight:99,macro:100,consistency:98,championPool:99
});
addSeasonVersion("ADC","Gumayusi","T1",2024,99,"월즈 우승",{
  laning:99,mechanics:99,teamfight:100,macro:97,consistency:99,championPool:98
});
addSeasonVersion("SUP","Keria","T1",2024,100,"월즈 우승",{
  laning:99,mechanics:100,teamfight:100,macro:99,consistency:98,championPool:100
});
// Additional 2026 champion-roster snapshots. Ratings are game-balance estimates, not official player grades.
function addChampionSnapshot(pos,name,team,r,achievement,stats){
  if(PLAYERS[pos].some(p=>p.n===name&&p.season===2026)) return;
  const base={
    n:name,team,currentTeam:team,seasonTeam:team,season:2026,
    id:`${name.toLowerCase().replace(/[^a-z0-9]/g,"")}-2026-champion`,
    r,ach:achievement,achievementTeam:team,profileDataEstimated:true,ratingBasis:"시즌 성과 기반 게임 밸런스 추정치",
    stats:stats||{
      laning:r-1,mechanics:r,teamfight:r,macro:r-1,consistency:r-1,championPool:r
    }
  };
  PLAYERS[pos].push(base);
}
// 2026 LPL title holders: Anyone's Legend.
addChampionSnapshot("TOP","Breathe","Anyone's Legend",95,"LPL 2026 우승");
addChampionSnapshot("JUG","Tarzan","Anyone's Legend",97,"LPL 2026 우승");
addChampionSnapshot("MID","Shanks","Anyone's Legend",94,"LPL 2026 우승");
addChampionSnapshot("ADC","Hope","Anyone's Legend",94,"LPL 2026 우승");
addChampionSnapshot("SUP","Kael","Anyone's Legend",94,"LPL 2026 우승");
// 2026 Worlds champions: Bilibili Gaming.
addChampionSnapshot("SUP","ON","BLG",97,"월즈 2026 우승");
// 2026 LEC Summer champions: G2 Esports.
addChampionSnapshot("TOP","BrokenBlade","G2 Esports",95,"LEC 2026 서머 우승");
addChampionSnapshot("JUG","SkewMond","G2 Esports",94,"LEC 2026 서머 우승");
addChampionSnapshot("MID","Caps","G2 Esports",97,"LEC 2026 서머 우승");
addChampionSnapshot("ADC","Hans Sama","G2 Esports",95,"LEC 2026 서머 우승");
addChampionSnapshot("SUP","Labrov","G2 Esports",94,"LEC 2026 서머 우승");
// 2026 LCS Summer champions: Team Liquid.
addChampionSnapshot("TOP","Morgan","Team Liquid",93,"LCS 2026 서머 우승");
addChampionSnapshot("JUG","Josedeodo","Team Liquid",93,"LCS 2026 서머 우승");
addChampionSnapshot("MID","Quid","Team Liquid",95,"LCS 2026 서머 우승");
addChampionSnapshot("ADC","Yeon","Team Liquid",95,"LCS 2026 서머 우승");
addChampionSnapshot("SUP","CoreJJ","Team Liquid",96,"LCS 2026 서머 우승");
// 2026 LCP Split 3 champions: Team Secret Whales.
addChampionSnapshot("TOP","Pun","Team Secret Whales",92,"LCP 2026 스플릿 3 우승");
addChampionSnapshot("JUG","Hizto","Team Secret Whales",92,"LCP 2026 스플릿 3 우승");
addChampionSnapshot("MID","Dire","Team Secret Whales",93,"LCP 2026 스플릿 3 우승");
addChampionSnapshot("ADC","Eddie","Team Secret Whales",93,"LCP 2026 스플릿 3 우승");
addChampionSnapshot("SUP","Bie","Team Secret Whales",93,"LCP 2026 스플릿 3 우승");

// V35: historical season cards from the early international era through 2025.
// These are game ratings for that specific season, not lifetime ratings.
// A championship is context only; it does not automatically make every teammate elite.
const HISTORIC_WORLD_CHAMPIONS=[
 {y:2011,t:"Fnatic",p:[["TOP","Shushei",91],["JUG","Cyanide",91],["MID","xPeke",94],["ADC","LaMia",90],["SUP","Mellisan",90]]},
 {y:2012,t:"Taipei Assassins",p:[["TOP","Stanley",92],["JUG","Lilballz",90],["MID","Toyz",94],["ADC","Bebe",93],["SUP","MiSTakE",90]]},
 {y:2013,t:"SK Telecom T1",p:[["TOP","Impact",92],["JUG","Bengi",93],["MID","Faker",96],["ADC","Piglet",93],["SUP","PoohManDu",92]]},
 {y:2014,t:"Samsung White",p:[["TOP","Looper",92],["JUG","DanDy",96],["MID","PawN",95],["ADC","imp",96],["SUP","Mata",98]]},
 {y:2015,t:"SK Telecom T1",p:[["TOP","MaRin",97],["JUG","Bengi",94],["MID","Faker",98],["ADC","Bang",95],["SUP","Wolf",94]]},
 {y:2016,t:"SK Telecom T1",p:[["TOP","Duke",94],["JUG","Bengi",95],["MID","Faker",98],["ADC","Bang",95],["SUP","Wolf",95]]},
 {y:2017,t:"Samsung Galaxy",p:[["TOP","CuVee",94],["JUG","Ambition",93],["MID","Crown",93],["ADC","Ruler",96],["SUP","CoreJJ",96]]},
 {y:2018,t:"Invictus Gaming",p:[["TOP","TheShy",98],["JUG","Ning",95],["MID","Rookie",97],["ADC","JackeyLove",94],["SUP","Baolan",91]]},
 {y:2019,t:"FunPlus Phoenix",p:[["TOP","GimGoon",91],["JUG","Tian",97],["MID","Doinb",97],["ADC","Lwx",92],["SUP","Crisp",96]]},
 {y:2020,t:"DAMWON Gaming",p:[["TOP","Nuguri",97],["JUG","Canyon",98],["MID","ShowMaker",97],["ADC","Ghost",92],["SUP","BeryL",95]]},
 {y:2021,t:"EDward Gaming",p:[["TOP","Flandre",93],["JUG","Jiejie",96],["MID","Scout",97],["ADC","Viper",97],["SUP","Meiko",96]]},
 {y:2022,t:"DRX",p:[["TOP","Kingen",94],["JUG","Pyosik",92],["MID","Zeka",97],["ADC","Deft",95],["SUP","BeryL",95]]},
 {y:2023,t:"T1",p:[["TOP","Zeus",98],["JUG","Oner",94],["MID","Faker",97],["ADC","Gumayusi",96],["SUP","Keria",98]]},
 {y:2024,t:"T1",p:[["TOP","Zeus",97],["JUG","Oner",94],["MID","Faker",97],["ADC","Gumayusi",96],["SUP","Keria",98]]},
 {y:2025,t:"T1",p:[["TOP","Doran",93],["JUG","Oner",95],["MID","Faker",97],["ADC","Gumayusi",96],["SUP","Keria",98]]}
];
function historicSeasonStats(pos,name,r,year){
 const role={
  TOP:{laning:0,mechanics:1,teamfight:1,macro:0,consistency:0,championPool:0},
  JUG:{laning:-1,mechanics:1,teamfight:1,macro:2,consistency:0,championPool:0},
  MID:{laning:1,mechanics:2,teamfight:0,macro:1,consistency:0,championPool:1},
  ADC:{laning:1,mechanics:2,teamfight:2,macro:-1,consistency:0,championPool:0},
  SUP:{laning:-2,mechanics:0,teamfight:1,macro:3,consistency:1,championPool:1}
 }[pos];
 const style={
  Faker:{macro:2,consistency:1},Mata:{macro:3,championPool:2},TheShy:{mechanics:2,laning:2},
  Rookie:{laning:2,mechanics:2},Canyon:{macro:2,mechanics:1},Keria:{macro:2,championPool:2},
  BeryL:{macro:2,championPool:2},Doinb:{macro:2,championPool:2},Tian:{mechanics:1,teamfight:2},
  Ruler:{consistency:1,laning:1},CoreJJ:{macro:2,teamfight:1},MaRin:{laning:2,teamfight:1},
  xPeke:{macro:1,mechanics:1},Toyz:{laning:1,mechanics:2},Mata:{macro:3,consistency:1}
 }[name]||{};
 const out={};
 for(const k of Object.keys(role))out[k]=Math.max(65,Math.min(99,r+(role[k]||0)+(style[k]||0)));
 return out;
}
function addHistoricSeasonCard(pos,name,team,year,r){
 const id=`${name.toLowerCase().replace(/[^a-z0-9]/g,"")}-${year}-history`;
 const stats=historicSeasonStats(pos,name,r,year);
 const existing=PLAYERS[pos].find(p=>p.n===name&&Number(p.season)===year);
 const card={n:name,team,currentTeam:team,seasonTeam:team,season:year,id,r,
  ach:year===2011?"월즈 우승":(year>=2012?"월즈 우승":"시즌 기록"),
  achievementTeam:`${team} (${year})`,stats,historyCard:true,ovrModelVersion:41,profileDataEstimated:true,ratingBasis:"시즌별 대회 성과·역할 특성 기반 추정치(세부 경기 로그 미확보)"};
 if(existing)Object.assign(existing,card);
 else PLAYERS[pos].push(card);
}
for(const edition of HISTORIC_WORLD_CHAMPIONS){
 for(const [pos,name,r] of edition.p)addHistoricSeasonCard(pos,name,edition.t,edition.y,r);
}

// Peak-season calibration anchors requested for the all-time roulette pool.
addHistoricSeasonCard("MID","Faker","T1",2024,98);
addHistoricSeasonCard("MID","Faker","SK Telecom T1",2014,97);

// v40: 2023~2025 포지션별 4장 보강 (팀·연도 기준 실제 로스터)
for(const [pos,name,team,year,r,ach] of [
["TOP","Zoom","JD Gaming",2023,91,"MSI 우승"],["TOP","Bin","BLG",2023,91,"LPL 우승"],
["JUG","Peanut","Gen.G",2023,91,"LCK 우승"],["JUG","Kanavi","JD Gaming",2023,94,"MSI 우승"],["JUG","Xun","BLG",2023,90,"LPL 우승"],
["MID","Chovy","Gen.G",2023,95,"LCK 우승"],["MID","Knight","JD Gaming",2023,94,"MSI 우승"],["MID","Yagao","BLG",2023,88,"LPL 우승"],
["ADC","Ruler","JD Gaming",2023,95,"MSI 우승"],["ADC","Peyz","Gen.G",2023,90,"LCK 우승"],
["SUP","Delight","Gen.G",2023,91,"LCK 우승"],["SUP","ON","BLG",2023,91,"LPL 우승"],
["TOP","Kiin","Gen.G",2024,93,"MSI 우승"],["TOP","Bin","BLG",2024,93,"LPL 우승"],
["JUG","Xun","BLG",2024,91,"LPL 우승"],
["MID","Chovy","Gen.G",2024,97,"MSI 우승"],["MID","Knight","BLG",2024,95,"LPL 우승"],["MID","Zeka","Hanwha Life Esports",2024,94,"월즈 우승 경력"],
["ADC","Peyz","Gen.G",2024,94,"MSI 우승"],["ADC","Elk","BLG",2024,92,"LPL 우승"],["ADC","Viper","Hanwha Life Esports",2024,93,"월즈 우승 경력"],
["SUP","ON","BLG",2024,92,"LPL 우승"],["SUP","Delight","Hanwha Life Esports",2024,91,"LCK 우승 경력"],
["TOP","Kiin","Gen.G",2025,94,"MSI 우승"],["TOP","Zeus","Hanwha Life Esports",2025,94,"월즈 우승 경력"],["TOP","Bin","BLG",2025,93,"LPL 우승 경력"],
["JUG","Canyon","Gen.G",2025,95,"MSI 우승"],["JUG","Peanut","Hanwha Life Esports",2025,92,"LCK 우승 경력"],["JUG","Xun","BLG",2025,91,"LPL 우승 경력"],
["MID","Chovy","Gen.G",2025,97,"MSI 우승"],["MID","Zeka","Hanwha Life Esports",2025,94,"월즈 우승 경력"],["MID","Knight","BLG",2025,95,"LPL 우승 경력"],
["ADC","Ruler","Gen.G",2025,94,"MSI 우승"],["ADC","Viper","Hanwha Life Esports",2025,92,"월즈 우승 경력"],["ADC","Elk","BLG",2025,92,"LPL 우승 경력"],
["SUP","Duro","Gen.G",2025,90,"MSI 우승"],["SUP","Delight","Hanwha Life Esports",2025,91,"LCK 우승 경력"],["SUP","ON","BLG",2025,92,"LPL 우승 경력"]
]){addHistoricSeasonCard(pos,name,team,year,r);const c=PLAYERS[pos].find(p=>p.n===name&&Number(p.season)===year);if(c){c.ach=ach;c.achievementTeam=`${team} (${year})`}}
for(const [pos,name,team,year,r,ach] of [
["TOP","Smeb","ROX Tigers",2016,96,"LCK 우승"],["JUG","Peanut","ROX Tigers",2016,92,"LCK 우승"],["MID","Kuro","ROX Tigers",2016,92,"LCK 우승"],["ADC","PraY","ROX Tigers",2016,92,"LCK 우승"],["SUP","GorillA","ROX Tigers",2016,90,"LCK 우승"],
["TOP","Nuguri","DAMWON Gaming",2019,91,"LCK 지역 선발전 우승"],["JUG","Canyon","DAMWON Gaming",2019,93,"LCK 지역 선발전 우승"],["MID","ShowMaker","DAMWON Gaming",2019,93,"LCK 지역 선발전 우승"],["ADC","Nuclear","DAMWON Gaming",2019,88,"LCK 지역 선발전 우승"],["SUP","BeryL","DAMWON Gaming",2019,92,"LCK 지역 선발전 우승"],
["TOP","Kingen","Hanwha Life Esports",2023,89,"월즈 우승 경력"],["JUG","Clid","Hanwha Life Esports",2023,87,"시즌 기록"],["MID","Zeka","Hanwha Life Esports",2023,92,"월즈 우승 경력"],["ADC","Viper","Hanwha Life Esports",2023,92,"월즈 우승 경력"],["SUP","Life","Hanwha Life Esports",2023,88,"시즌 기록"],
["TOP","Siwoo","Dplus KIA",2025,88,"시즌 기록"],["JUG","Lucid","Dplus KIA",2025,90,"시즌 기록"],["MID","ShowMaker","Dplus KIA",2025,93,"월즈 우승 경력"],["ADC","Aiming","Dplus KIA",2025,91,"시즌 기록"],["SUP","Career","Dplus KIA",2025,88,"시즌 기록"]
]){addHistoricSeasonCard(pos,name,team,year,r);const c=PLAYERS[pos].find(p=>p.n===name&&Number(p.season)===year);if(c){c.ach=ach;c.achievementTeam=`${team} (${year})`}}

// V109: requested historical team-season cards for the recruitment pool.
// Ratings are gameplay balance estimates; substitute players are included where they appeared in the season.
function addRequestedTeamSeason(pos,name,team,year,r,achievement){
 addHistoricSeasonCard(pos,name,team,year,r);
 const card=PLAYERS[pos].find(p=>p.n===name&&Number(p.season)===year);
 if(card){
  card.team=team;card.currentTeam=team;card.seasonTeam=team;
  card.achievementTeam=`${team} (${year})`;
  card.ach=achievement||"시즌 기록";
  card.historyCard=true;
 }
}
// Invictus Gaming 2018 (Worlds-winning core plus season substitutes)
for(const [pos,name,r] of [
 ["TOP","TheShy",98],["TOP","Duke",92],
 ["JUG","Ning",95],
 ["MID","Rookie",97],
 ["ADC","JackeyLove",94],["ADC","West",86],
 ["SUP","Baolan",91]
])addRequestedTeamSeason(pos,name,"Invictus Gaming",2018,r,"월즈 우승");
// Invictus Gaming 2019
for(const [pos,name,r] of [
 ["TOP","TheShy",97],["TOP","Duke",91],
 ["JUG","Ning",92],["JUG","Leyan",88],
 ["MID","Rookie",97],["MID","Forge",86],
 ["ADC","JackeyLove",95],["ADC","West",85],
 ["SUP","Baolan",91],["SUP","Lucas",85]
])addRequestedTeamSeason(pos,name,"Invictus Gaming",2019,r,"LPL 시즌 기록");
// FunPlus Phoenix 2018 (including players who shared the starting role during the year)
for(const [pos,name,r] of [
 ["TOP","GimGoon",87],
 ["JUG","Y1han",84],["JUG","Alex",85],["JUG","Xinyi",84],
 ["MID","Cool",86],["MID","Bing",83],
 ["ADC","Lwx",88],["SUP","Crisp",88]
])addRequestedTeamSeason(pos,name,"FunPlus Phoenix",2018,r,"LPL 시즌 기록");
// Griffin 2018
for(const [pos,name,r] of [
 ["TOP","Sword",89],
 ["JUG","Tarzan",95],
 ["MID","Chovy",94],["MID","Rather",89],
 ["ADC","Viper",94],
 ["SUP","Lehends",94]
])addRequestedTeamSeason(pos,name,"Griffin",2018,r,"LCK 시즌 기록");
// Griffin 2019
for(const [pos,name,r] of [
 ["TOP","Sword",89],["TOP","Doran",88],
 ["JUG","Tarzan",96],["JUG","Kanavi",87],
 ["MID","Chovy",97],["MID","Rather",88],
 ["ADC","Viper",96],
 ["SUP","Lehends",95]
])addRequestedTeamSeason(pos,name,"Griffin",2019,r,"LCK 시즌 기록");

// Confirmed 2027 offseason moves known by 2026-11-27; kept separate from 2026 match-season teams.
const NEXT_SEASON_MOVES={
"Doran":"Dplus KIA","Zeus":"T1","Canyon":"Hanwha Life Esports","Kiin":"Hanwha Life Esports",
"Kanavi":"Dplus KIA","Delight":"Dplus KIA","Thanatos":"BNK FEARX","Cuzz":"DN SOOPers",
"Deft":"Nongshim RedForce","Taeyoon":"KT Rolster","SkewMond":"Karmine Corp"
};
for(const pos of POS) for(const p of PLAYERS[pos]) if(p.season===2026 && NEXT_SEASON_MOVES[p.n]) p.nextSeasonTeam=NEXT_SEASON_MOVES[p.n];
const OPPONENTS={
LCK:["Gen.G","Hanwha Life Esports","T1","Dplus KIA","KT Rolster","BNK FEARX","Nongshim RedForce","HANJIN BRION","KIWOOM DRX","DN SOOPers"],
LPL:["Bilibili Gaming","Anyone's Legend","Top Esports","Invictus Gaming","Ninjas in Pyjamas","JD Gaming","Weibo Gaming","LNG Esports","EDward Gaming","Team WE","LGD Gaming","ThunderTalk Gaming","Oh My God","Ultra Prime"],
LEC:["G2 Esports","Karmine Corp","Movistar KOI","GIANTX","Natus Vincere","Fnatic","Team Vitality","SK Gaming","Shifters","Team Heretics"],
LCS:["Cloud9","OpTic Gaming","FlyQuest","LYON","Sentinels","Shopify Rebellion","Team Liquid"],
LCP:["CTBC Flying Oyster","Deep Cross Gaming","Team Secret Whales","GAM Esports","Ground Zero Gaming","Fukuoka SoftBank HAWKS gaming","MVK Esports","DetonatioN FocusMe"]
};
const ROSTERS_BY_LEAGUE={
LCK:{
"Gen.G":["Kiin","Canyon","Chovy","Ruler","Duro"],
"Hanwha Life Esports":["Zeus","Kanavi","Zeka","Gumayusi","Delight"],
"T1":["Doran","Oner","Faker","Peyz","Keria"],
"Dplus KIA":["Siwoo","Lucid","ShowMaker","Smash","Career"],
"KT Rolster":["PerfecT","Cuzz","Bdd","Jiwoo","Effort"],
"BNK FEARX":["Clear","Raptor","VicLa","Taeyoon","Kellin"],
"Nongshim RedForce":["Kingen","Sponge","Scout","Diable","Lehends"],
"HANJIN BRION":["Casting","Gideon","Roamer","Teddy","Namgung"],
"KIWOOM DRX":["Rich","Willer","Ucal","Aiming","Andil"],
"DN SOOPers":["DuDu","Sharvel","Clozer","Deokdam","Peter"]
},
LCS:{
"Cloud9":["Thanatos","Blaber","Loki","Tactical","Vulcan"],
"Team Liquid":["Morgan","Josedeodo","Quid","Yeon","CoreJJ"],
"LYON":["Dhokla","Inspired","Saint","Berserker","Isles"],
"FlyQuest":["GaKGoS","Gryffinn","Quad","Massu","Cryogen"],
"Sentinels":["Impact","HamBak","DARKWINGS","Rahel","huhi"],
"Shopify Rebellion":["Fudge","Contractz","Zinie","Bvoy","Zeyzal"],
"Disguised":["Srtty","KryRa","Callme","Sajed","Lyonz"],
"Dignitas":["Denathor","Dardoch","Palafox","FBI","IgNar"]
},
LCP:{
"CTBC Flying Oyster":["Rest","Shad0w","POUT","Doggo","Kino"],
"Deep Cross Gaming":["Flauren","Pop9","HongSuo","Feng","ShiauC"],
"Team Secret Whales":["Pun","Hizto","Dire","Eddie","Bie"],
"GAM Esports":["Kiaya","Draktharr","Gloryy","Artemis","Taki"],
"Ground Zero Gaming":["1Jiang","Husha","Uniboy","Betty","Kaiwing"],
"Fukuoka SoftBank HAWKS gaming":["Evi","Van1","Aria","Marble","Vsta"],
"MVK Esports":["Kratos","Gury","Chika","Harky","SiuLoong"],
"DetonatioN FocusMe":["Momo","Citrus","Fisher","Kakkun","Woody"]
},
LPL:{
"Anyone's Legend":["Breathe","Tarzan","Shanks","Hope","Kael"],
"Bilibili Gaming":["Bin","Xun","Knight","Viper","ON"],
"EDward Gaming":["Zdz","Jiejie","BuLLDoG","Leave","Parukia"],
"Invictus Gaming":["TheShy","Wei","Rookie","Assum","Meiko"],
"JD Gaming":["Xiaoxu","JunJia","HongQ","GALA","Vampire"],
"LGD Gaming":["Burdol","Heng","Tangyuan","Shaoye","미정"],
"LNG Esports":["Sheer","Weiwei","Nia","1xn","MISSING"],
"Ninjas in Pyjamas":["HOYA","Guwon","Care","Photic","fengyue"],
"Team WE":["Cube","Monki","Karis","About","Erha"],
"ThunderTalk Gaming":["Keshi","Junhao","Heru","Ahn","Feather"],
"Top Esports":["369","Tian","Creme","JackeyLove","Zhuo"],
"Weibo Gaming":["Zika","Jiejie","Xiaohu","Elk","Hang"]
}
};


// 2027 LCK offseason roster snapshot (official announcements available through 2026-11-27).
// "공석" means the club had not announced a starter for that position at the snapshot date.
const ROSTERS_2027={
"Gen.G":["Siwoo","Sharvel","Chovy","Ruler","Cloud"],
"Hanwha Life Esports":["Kiin","Canyon","Zeka","Gumayusi","Career"],
"T1":["Zeus","Oner","Faker","Peyz","Keria"],
"KT Rolster":["PerfecT","Raptor","Bdd","Taeyoon","Kellin"],
"Dplus KIA":["Doran","Kanavi","ShowMaker","Smash","Delight"],
"BNK FEARX":["Thanatos","Vincenzo","VicLa","Noah","Quantum"],
"Nongshim RedForce":["Kingen","Pyosik","Calix","Deft","Andil"],
"HANJIN BRION":["Casting","GIDEON","Roamer","Teddy","Namgung"],
"KIWOOM DRX":["Haetae","Lucid","Scout","Viper","Duro"],
"DN SOOPers":["DuDu","Cuzz","Clozer","deokdam","Bluffing"]
};
// Statuses are separated from the game-ready five-player projection.
// CONFIRMED = official signing/re-signing; CONTRACT = current deal; REPORTED = named-media report; RUMOR = lower-confidence projection.
const ROSTER_STATUS_2027={
"Gen.G":["확정 영입","확정 영입","계약 유지","계약 유지","확정 영입"],
"Hanwha Life Esports":["확정 영입","확정 영입","계약 유지","계약 유지","보도 루머"],
"T1":["확정 영입","계약 유지","계약 유지","계약 유지","계약 유지"],
"KT Rolster":["계약 유지","확정 영입","계약 유지","보도 루머","보도 루머"],
"Dplus KIA":["확정 영입","확정 영입","재계약","재계약","확정 영입"],
"BNK FEARX":["확정 영입","확정 영입","재계약","보도 루머","추가 루머"],
"Nongshim RedForce":["재계약","확정 영입","재계약","확정 영입","확정 영입"],
"HANJIN BRION":["재계약","재계약","재계약","재계약","재계약"],
"KIWOOM DRX":["보도 루머","보도 루머","보도 루머","보도 루머","보도 루머"],
"DN SOOPers":["재계약","확정 영입","계약 상태 확인 필요","계약 유지","확정 영입"]
};
const ROSTERS_2027_LEC={
"Fnatic":["Soboro","Yike","Vladi","Doggo","Labrov"],
"G2 Esports":["Rooster","Lyncas","Caps","Hans Sama","Mikyx"],
"GIANTX":["Myrwn","Thayger","Feisty","HARPOON","Piero"],
"Karmine Corp":["Canna","SkewMond","kyeahoo","Caliste","Busio"],
"Movistar KOI":["BrokenBlade","Elyoya","Jojopyun","Carzzy","Alvaro"],
"Natus Vincere":["Zest","Rhilech","Karis","Supa","Parus"],
"SK Gaming":["Kryze","Zicssi","SlowQ","3XA","Lospa"],
"Shifters":["Adam","Daglas","Kamiloo","SamD","Fleshy"],
"Team Heretics":["Tracyn","Razork","Jackies","Hype","Jun"],
"Team Vitality":["Gakgos","Sheo","Guti","Jopa","Targamas"]
};
const ROSTERS_2027_LCS={
"Cloud9":["Frog","Blaber","Loki","Yeon","CoreJJ"],
"OpTic Gaming":["미정","KryRa","미정","Toasty","미정"],
"FlyQuest":["Zamudo","Yukino","Hwichan","Zven","Cryogen"],
"LYON":["Impact","Inspired","Saint","Berserker","Isles"],
"Sentinels":["미정","미정","DARKWINGS","Rahel","huhi"],
"Shopify Rebellion":["Clear","Gryffinn","Quad","Massu","Vulcan"],
"Team Liquid":["Morgan","Josedeodo","Quid","FBI","Ackerman"]
};
const ROSTERS_2027_LPL={
"Anyone's Legend":["Breathe","Tarzan","Shanks","Hope","Kael"],
"Bilibili Gaming":["Bin","Xun","Knight","Diable","ON"],
"EDward Gaming":["Zdz","Jiejie","BuLLDoG","Leave","Parukia"],
"Invictus Gaming":["TheShy","Wei","Rookie","Assum","Meiko"],
"JD Gaming":["Xiaoxu","JunJia","HongQ","GALA","Vampire"],
"LGD Gaming":["Burdol","Heng","Tangyuan","Shaoye","Crisp"],
"LNG Esports":["sheer","5t5","Nia","1xn","Ycx"],
"Ninjas in Pyjamas":["HOYA","Guwon","Care","Photic","fengyue"],
"Team WE":["Cube","Tyrion","Karis","About","Erha"],
"ThunderTalk Gaming":["Keshi","Junhao","Heru","Ahn","Feather"],
"Top Esports":["ZUIAN","Tian","Creme","JackeyLove","Zhuo"],
"Weibo Gaming":["Ale","H4cker","Xiaohu","zhiqiuyi","Ke"],
"Oh My God":["Alley","re0","Linfeng","banye","Dorian"],
"Ultra Prime":["Hery","climber","Saber","LP","Xiaoxia"]
};
const ROSTERS_BY_LEAGUE_2027={LCK:ROSTERS_2027,LEC:ROSTERS_2027_LEC,LCS:ROSTERS_2027_LCS,LPL:ROSTERS_2027_LPL};
const ROSTER_STATUS_2027_BY_LEAGUE={
LEC:{"Fnatic":["확정 보도","확정 보도","계약 유지","확정 보도","확정 보도"],"G2 Esports":["확정 보도","확정 보도","계약 유지","계약 유지","확정 보도"],"GIANTX":["확정 보도","확정 보도","확정 보도","확정 보도","확정 보도"],"Karmine Corp":["계약 유지","확정 보도","잔류 보도","계약 유지","계약 유지"],"Movistar KOI":["예상","계약 유지","계약 유지","예상","계약 유지"],"Natus Vincere":["예상","예상","예상","예상","예상"],"SK Gaming":["예상","예상","예상","예상","예상"],"Shifters":["예상","예상","예상","예상","예상"],"Team Heretics":["예상","계약 유지","계약 유지","예상","계약 유지"],"Team Vitality":["예상","계약 유지","예상","예상","계약 유지"]},
LCS:{"Cloud9":["확정 보도","계약 유지","계약 유지","확정 보도","확정 보도"],"OpTic Gaming":["미정","확정 보도","미정","확정 보도","미정"],"FlyQuest":["확정 보도","확정 보도","확정 보도","확정 보도","계약 유지"],"LYON":["확정 보도","계약 유지","계약 유지","계약 유지","예상"],"Sentinels":["미정","미정","계약 유지","계약 유지","계약 유지"],"Shopify Rebellion":["확정 보도","확정 보도","확정 보도","확정 보도","확정 보도"],"Team Liquid":["계약 유지","계약 유지","계약 유지","확정 보도","확정 보도"]},
LPL:{"Anyone's Legend":["계약 유지","계약 유지","발표 대기","계약 유지","계약 유지"],"Bilibili Gaming":["발표 대기","계약 유지","계약 유지","발표 대기","계약 유지"],"EDward Gaming":["발표 대기","발표 대기","발표 대기","계약 유지","계약 유지"],"Invictus Gaming":["발표 대기","발표 대기","계약 유지","발표 대기","발표 대기"],"JD Gaming":["발표 대기","공석/예상","공석/예상","공석/예상","계약 유지"],"LGD Gaming":["계약 유지","발표 대기","계약 유지","발표 대기","미정"],"LNG Esports":["계약 유지","계약 유지","계약 유지","발표 대기","계약 유지"],"Ninjas in Pyjamas":["발표 대기","발표 대기","발표 대기","발표 대기","계약 유지"],"Team WE":["계약 유지","발표 대기","발표 대기","계약 유지","발표 대기"],"ThunderTalk Gaming":["예상","예상","예상","예상","계약 유지"],"Top Esports":["계약 유지","발표 대기","발표 대기","발표 대기","발표 대기"],"Weibo Gaming":["확정 영입","확정 영입","발표 대기","확정 영입","확정 영입"],"Oh My God":["확정 영입","계약 유지","확정 영입","확정 영입","확정 영입"],"Ultra Prime":["확정 영입","확정 영입","계약 유지","확정 영입","계약 유지"]}
};
function playerOvr(name){
 const ratings={Faker:96,Chovy:95,Bin:95,Zeus:96,Ruler:95,Keria:94,Canyon:94,Lucid:90,Scout:91,Viper:94,
 Oner:91,Peyz:89,Siwoo:87,Sharvel:84,Cloud:83,Kiin:92,Zeka:91,Gumayusi:92,Career:85,
 Doran:90,Kanavi:92,Delight:91,Noah:87,Thanatos:90,Vincenzo:82,Raptor:85,Taeyoon:85,Pyosik:87,Deft:89,Andil:83,
 PerfecT:87,Calix:85,Bluffing:82,Quantum:83,Haetae:85,Duro:88,Clozer:87,GIDEON:84,Roamer:82,Casting:82,Namgung:82};
 return ratings[name]||82;
}
function add2027Player(pos,name,team){
 if(name==="공석"||name==="미정"||PLAYERS[pos].some(p=>p.n===name&&p.season===2027))return;
 const r=playerOvr(name);
 PLAYERS[pos].push({n:name,team, currentTeam:team,seasonTeam:team,season:2027,id:`${name.toLowerCase().replace(/[^a-z0-9]/g,"")}-2027`,r,ach:"2027 시즌 로스터",achievementTeam:"이전 시즌 경력",stats:{laning:r-1,mechanics:r,teamfight:r-1,macro:r-2,consistency:r-1,championPool:r-1}});
}
for(const [league,teams] of Object.entries(ROSTERS_BY_LEAGUE_2027)){
 for(const [team,names] of Object.entries(teams)) names.forEach((name,i)=>add2027Player(POS[i],name,team));
}

// V67 HIDDEN TEAM: 자천모게이밍. Each member is an exceptionally rare roulette candidate.
const JCM_TEAM="자천모게이밍";
const JCM_ROSTER=[
 {pos:"TOP",n:"초식",signature:["Renekton","Volibear","Ryze","Sett"]},
 {pos:"JUG",n:"장재스",signature:["Vi","Briar","XinZhao"]},
 {pos:"MID",n:"재호리",signature:["Xerath","Azir","Ziggs","Veigar"]},
 {pos:"ADC",n:"영웅조",signature:["Yunara","Caitlyn","Aphelios"]},
 {pos:"SUP",n:"자천모",signature:["Pyke"],penalty:["Pyke"]}
];
for(const member of JCM_ROSTER){
 const stats={laning:98,mechanics:98,teamfight:98,macro:98,consistency:98,championPool:98};
 PLAYERS[member.pos].push({n:member.n,team:JCM_TEAM,currentTeam:JCM_TEAM,seasonTeam:JCM_TEAM,season:2026,id:`jcm-${member.pos.toLowerCase()}`,r:98,ach:"숨겨진 영웅",achievementTeam:JCM_TEAM,stats:{...stats},abilities:{...stats},hiddenTeam:true,signature:member.signature,penalty:member.penalty||[]});
}
function isJCMFullRoster(roster=state?.roster||[]){return POS.every(pos=>roster.some(p=>p.pos===pos&&p.team===JCM_TEAM));}
function jcmWorldsWinStreak(){return Number(state?.jcmConsecutiveWorldsWins)||0;}
async function claimJCMHiddenRoster(){
 if(jcmWorldsWinStreak()<3||state.jcmHiddenRosterClaimed){toast("월즈 3회 연속 우승 조건을 달성해야 합니다.");return}
 if(!await holConfirm("자천모게이밍의 히든 5인 로스터를 확정 영입할까요? 현재 주전 5명이 모두 교체됩니다."))return;
 state.roster=JCM_ROSTER.map(m=>{const source=PLAYERS[m.pos].find(p=>p.hiddenTeam&&p.n===m.n);return {...source,pos:m.pos,r:98,hiddenTeam:true,abilities:{...(source.abilities||{}),laning:98,mechanics:98,teamfight:98,macro:98,consistency:98,championPool:98},phaseStats:buildInGamePhaseStats(source,m.pos),contractSeasons:0,contractRenewedThrough:0,stats:{games:0,w:0,l:0,k:0,d:0,a:0,mvp:0,rating:0}}});
 window.showJCMReveal?.();
 state.jcmHiddenRosterClaimed=true;state.jcmConsecutiveWorldsWins=0;stoveUsedIndices=[];stoveVacancyQueue=[];stovePending=null;save();renderStoveRosterAfterChange();renderContractChoices();updateVacancyUI();
 $("stoveCandidate").innerHTML='<div class="stove-result"><span class="eyebrow">SECRET TEAM UNLOCKED</span><h2>자천모게이밍 영입 완료!</h2><p>히든 5인 로스터가 주전으로 구성되었습니다.</p><p class="tiny">5인이 함께 출전하면 팀 전력에 +3이 적용됩니다.</p></div>';toast("자천모게이밍 5인 로스터를 확정 영입했습니다.");
}


// V30 OVR calibration: game-balance ratings anchored to demonstrated top-tier performance.
// 2026 public performance tables inform relative tiers; these numbers remain in-game estimates,
// not official grades. Season versions before 2026 retain their historical ratings.
const OVR_CALIBRATION={
TOP:{Kiin:97,Zeus:96,Bin:95,"369":92,Doran:92,Kingen:88,Breathe:91,HOYA:90,Burdol:89,ZUIAN:89,Zika:90,Flandre:88,"TheShy":89,BrokenBlade:91,Morgan:80,Pun:85,Siwoo:86,PerfecT:88,Thanatos:91,DuDu:92,Casting:85,Haetae:82},
JUG:{Canyon:97,Kanavi:94,Oner:93,Tarzan:94,Peanut:90,Xun:92,Jiejie:89,Pyosik:89,Lucid:91,Cuzz:90,GIDEON:86,Wei:91,Tian:91,JunJia:90,Josedeodo:86,SkewMond:89,Hizto:84,Sharvel:82,Raptor:86,Vincenzo:82},
MID:{Chovy:98,Faker:97,Knight:96,Scout:94,Zeka:93,ShowMaker:92,Bdd:93,Caps:94,Rookie:93,Shanks:91,Xiaohu:91,Creme:90,Quid:88,Roamer:85,Calix:84,Shark:82,Dire:85,POUT:84,Chika:83},
ADC:{Ruler:97,Peyz:94,Gumayusi:94,Viper:95,Elk:93,JackeyLove:92,Deft:91,Hope:90,Smash:89,Yeon:89,Eddie:87,Leave:86,GALA:92,Assum:85,Photic:86,HansSama:91,Berserker:89,Noah:89,Taeyoon:86,Jiwoo:87},
SUP:{Keria:97,ON:94,Meiko:93,Delight:92,Lehends:91,Crisp:92,Missing:90,BeryL:90,Ming:91,Duro:89,Kael:90,CoreJJ:91,Vulcan:88,Labrov:88,Bie:87,Parukia:84,Effort:87,Career:84,Cloud:82,Quantum:83,Andil:84}
};
const TEAM_LEAGUE_BY_PLAYER={};
for(const [lg,teams] of Object.entries(ROSTERS_BY_LEAGUE)){
 for(const [team,names] of Object.entries(teams)) for(const n of names) TEAM_LEAGUE_BY_PLAYER[n]=lg;
}
const TEAM_LEAGUE_BY_PLAYER_2027={};
for(const [team,names] of Object.entries(ROSTERS_2027)) for(const n of names) TEAM_LEAGUE_BY_PLAYER_2027[n]="LCK";
function calibrateOvr(){
 for(const pos of POS){
  for(const p of PLAYERS[pos]){
   if((p.season||2026)<2026) continue;
   const old=p.r||80;
   const explicit=OVR_CALIBRATION[pos]?.[p.n];
   let next=explicit;
   if(next==null){
    const lg=TEAM_LEAGUE_BY_PLAYER_2027[p.n]||TEAM_LEAGUE_BY_PLAYER[p.n];
    // Unknown/less-proven players should not be inflated merely for appearing on a champion roster.
    const caps={LCK:90,LPL:90,LEC:88,LCS:86,LCP:85};
    const cap=caps[lg]||87;
    next=Math.min(old,cap);
   }
   next=Math.max(68,Math.min(98,Math.round(next)));
   const delta=next-old;
   p.r=next;
   if(p.stats){
    for(const k of ["laning","mechanics","teamfight","macro","consistency","championPool"]){
     if(typeof p.stats[k]==="number") p.stats[k]=Math.max(65,Math.min(99,Math.round(p.stats[k]+delta)));
    }
   }
  }
 }
}

calibrateOvr();
// V32: prevent an LCS title snapshot from inflating Morgan above established LCK elite top laners.
// This is a game-balance estimate, not a claim that cross-league raw stats are directly comparable.
function applyTopTierSanityChecks(){
 const morgan=PLAYERS.TOP.filter(p=>p.n==="Morgan");
 for(const p of morgan){
  p.r=Math.min(Number(p.r)||80,80);
  if(!p.stats)p.stats={};
  for(const k of ["laning","mechanics","teamfight","macro","consistency","championPool"]){
   p.stats[k]=Math.min(Number(p.stats[k])||80,82);
  }
 }
 const kiin=PLAYERS.TOP.filter(p=>p.n==="Kiin");
 for(const p of kiin){
  p.r=Math.max(Number(p.r)||95,95);
  if(!p.stats)p.stats={};
  const target={laning:95,mechanics:95,teamfight:95,macro:96,consistency:96,championPool:94};
  for(const [k,v] of Object.entries(target))p.stats[k]=Math.max(Number(p.stats[k])||v,v);
 }
}
applyTopTierSanityChecks();

// V33: league-wide player balance, using 2026 season performance as the main anchor.
// OVR is a game rating, not a direct copy of any site's rating. Sample size, role,
// lane impact, consistency and international-level performance are considered together.
const GLOBAL_OVR_2026={
 TOP:{
  Kiin:98,Zeus:95,Bin:96,"369":92,Doran:91,Kingen:86,Breathe:90,HOYA:86,Burdol:84,
  Zika:89,Flandre:87,"TheShy":88,BrokenBlade:90,Morgan:80,Pun:82,Siwoo:86,
  PerfecT:87,Thanatos:90,DuDu:89,Casting:79,Haetae:78,Clear:84,Rich:83,
  Xiaoxu:88,Keshi:78,Sheer:79,HOYA:85,Cube:81,Rest:83,Impact:87,Dhokla:84,
  Fudge:82,GaKGoS:77,"1Jiang":76,Kiaya:86,Evi:83
 },
 JUG:{
  Canyon:98,Kanavi:94,Oner:92,Tarzan:95,Peanut:88,Xun:92,Jiejie:89,Pyosik:86,
  Lucid:90,Cuzz:88,Wei:88,Tian:89,JunJia:90,Josedeodo:86,SkewMond:89,
  Hizto:84,Raptor:85,Vincenzo:78,GIDEON:82,Blaber:88,Inspired:90,
  Gryffinn:82,Shad0w:85,Monki:80,Heng:78,Guwon:80,Pop9:76,Draktharr:78
 },
 MID:{
  Chovy:98,Faker:94,Knight:98,Scout:93,Zeka:94,ShowMaker:91,Bdd:92,
  Xiaohu:90,Rookie:92,Creme:90,Shanks:90,Quid:87,Caps:93,Roamer:82,
  Calix:80,Shark:78,Dire:82,POUT:80,Chika:79,Quinn:78,Quad:85,
  Loki:78,Callme:76,Uniboy:79,Aria:84,Karis:81,Tangyuan:81,
  HongQ:83,Care:85,POUT:79,Gloryy:82
 },
 ADC:{
  Ruler:98,Peyz:95,Gumayusi:94,Viper:97,Elk:92,JackeyLove:91,Deft:87,
  Hope:89,Smash:90,Yeon:88,Eddie:86,Leave:84,GALA:92,Assum:83,
  Photic:85,Taeyoon:83,Jiwoo:85,HansSama:91,Berserker:89,Noah:88,
  Teddy:87,Deokdam:86,About:81,"1xn":82,Ahn:82,Rahel:82,Massu:88,
  Tactical:82,Bvoy:82,Doggo:84,Artemis:84,Betty:85,Marble:80,
  Kakkun:78
 },
 SUP:{
  Keria:98,ON:95,Meiko:93,Delight:94,Lehends:91,Crisp:91,Missing:90,
  BeryL:89,Ming:91,Duro:93,Kael:90,CoreJJ:91,Vulcan:88,Labrov:89,
  Bie:88,Parukia:80,Effort:85,Career:87,Cloud:81,Quantum:79,Andil:81,
  Namgung:78,Bluffing:77,Peter:81,Erha:78,Feather:79,Vampire:84,
  Zhuo:87,Hang:84,Meiko:93,Isles:85,huhi:86,Busio:89,Kino:80,
  Bie:88,Taki:83,Vsta:82,Kaiwing:87
 }
};
const GLOBAL_OVR_2027={
 TOP:{Kiin:98,Zeus:95,Bin:96,Doran:91,Kingen:86,Siwoo:86,PerfecT:87,Thanatos:90,DuDu:89,Casting:79,Haetae:78},
 JUG:{Canyon:98,Kanavi:94,Oner:92,Lucid:90,Cuzz:88,Pyosik:86,Raptor:85,Vincenzo:78,GIDEON:82,Sharvel:82},
 MID:{Chovy:98,Faker:94,Zeka:94,ShowMaker:91,Bdd:92,Scout:93,Roamer:82,Calix:80,VicLa:85,Clozer:87},
 ADC:{Ruler:98,Peyz:95,Gumayusi:94,Viper:97,Diable:88,Smash:90,Taeyoon:83,Deft:87,Teddy:87,Deokdam:86,Noah:88},
 SUP:{Keria:98,Delight:94,Duro:93,Career:87,Cloud:81,Quantum:79,Andil:81,Namgung:78,Bluffing:77,Kellin:87}
};
// Attribute profiles are derived from the player's rating and role, then nudged by known playstyle.
const PLAYER_ARCHETYPES={
 Kiin:{laning:3,macro:2,consistency:3},Zeus:{mechanics:3,laning:2},Bin:{mechanics:3,teamfight:2},
 Doran:{teamfight:2,consistency:2},Canyon:{macro:3,teamfight:2},Tarzan:{macro:3,consistency:2},
 Kanavi:{mechanics:2,teamfight:2},Oner:{mechanics:2,teamfight:2},Chovy:{laning:3,mechanics:2,consistency:3},
 Faker:{macro:4,teamfight:2,consistency:2},Knight:{laning:2,mechanics:3},Zeka:{mechanics:2,teamfight:2},
 Ruler:{laning:2,mechanics:3,consistency:3},Viper:{laning:2,mechanics:3,consistency:3},
 Peyz:{mechanics:2,consistency:2},Gumayusi:{teamfight:2,mechanics:2},Keria:{macro:3,championPool:3},
 ON:{mechanics:2,teamfight:2},Meiko:{macro:3,championPool:2},Delight:{teamfight:2,consistency:2},
 Morgan:{laning:-2,mechanics:-2,macro:-1,consistency:-1}
};

// V104 FM asset integration: source-backed player ratings, signature picks and portraits.
const FM_TOURNAMENT_RATINGS={
 "TOP|Zeus|2026":{"s":[89,90,86],"m":{"kda":3.3,"csm":8.2,"gpm":402,"kp":54.1,"gd15":167,"cs15":4.4,"xp15":156,"dpm":658.9,"vpm":1.19,"wpm":0.43,"clear":0.14,"solo":56,"fb":19.8,"kpm":0.31,"games":167,"win":61.68,"solorate":0.335},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3658/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 3위 · 1536점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":87.7},
 "TOP|Bin|2026":{"s":[96,89,93],"m":{"kda":3.8,"csm":8.9,"gpm":408,"kp":49.5,"gd15":334,"cs15":7,"xp15":256,"dpm":602,"vpm":1.24,"wpm":0.41,"clear":0.17,"solo":16,"fb":4.2,"kpm":0.27,"games":166,"win":71.08,"solorate":0.096},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2606/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 1위 · 1611점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":100.0},
 "TOP|Kiin|2026":{"s":[94,98,95],"m":{"kda":3.9,"csm":8.5,"gpm":413,"kp":59.4,"gd15":285,"cs15":5.8,"xp15":253,"dpm":684.4,"vpm":1.39,"wpm":0.48,"clear":0.21,"solo":53,"fb":12.2,"kpm":0.32,"games":148,"win":70.27,"solorate":0.358},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1115/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 2위 · 1610점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":99.8},
 "TOP|369|2026":{"s":[80,79,83],"m":{"kda":2.4,"csm":8.7,"gpm":392,"kp":48.2,"gd15":-82,"cs15":-3.5,"xp15":225,"dpm":623.5,"vpm":1.3,"wpm":0.42,"clear":0.15,"solo":3,"fb":0,"kpm":0.23,"games":53,"win":49.06,"solorate":0.057},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1922/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 11위 · 1383점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":62.7},
 "TOP|Kingen|2022":{"s":[76,83,87],"m":{"kda":3,"csm":7.8,"gpm":374,"kp":57.5,"gd15":-189,"cs15":-2.7,"xp15":-81,"dpm":497.8,"vpm":1.04,"wpm":0.38,"clear":0.25,"solo":27,"fb":14.6,"kpm":0.2,"games":130,"win":54.62,"solorate":0.208},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1229/season-S12/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2022"]],"t":100},
 "TOP|Doran|2026":{"s":[79,82,87],"m":{"kda":2.8,"csm":8.6,"gpm":404,"kp":49.4,"gd15":-37,"cs15":-0.4,"xp15":-79,"dpm":638.1,"vpm":1.23,"wpm":0.4,"clear":0.18,"solo":79,"fb":9.7,"kpm":0.28,"games":186,"win":62.9,"solorate":0.425},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1242/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 4위 · 1514점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":84.1},
 "TOP|Doran|2023":{"s":[88,84,89],"m":{"kda":3.3,"csm":8.2,"gpm":405,"kp":55.5,"gd15":250,"cs15":1.3,"xp15":89,"dpm":499.6,"vpm":1.07,"wpm":0.37,"clear":0.19,"solo":42,"fb":23.3,"kpm":0.26,"games":133,"win":71.43,"solorate":0.316},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1242/season-S13/split-ALL/tournament-ALL/","team":[["LCK 서머 우승","https://leaguerecords.com/championships/lck/2023-summer"],["월즈 8강","https://leaguerecords.com/championships/worlds/2023"]],"t":83.0},
 "TOP|Doran|2024":{"s":[84,87,90],"m":{"kda":3.2,"csm":8,"gpm":392,"kp":58.5,"gd15":95,"cs15":0.1,"xp15":75,"dpm":527.2,"vpm":1.13,"wpm":0.42,"clear":0.22,"solo":28,"fb":23.4,"kpm":0.27,"games":124,"win":67.74,"solorate":0.226},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1242/season-S14/split-ALL/tournament-ALL/","team":[["LCK 서머 우승","https://leaguerecords.com/championships/lck/2024-summer"],["월즈 8강","https://leaguerecords.com/championships/worlds/2024"]],"t":83.0},
 "TOP|Zeus|2024":{"s":[95,85,89],"m":{"kda":3,"csm":8.3,"gpm":408,"kp":56.7,"gd15":345,"cs15":7.9,"xp15":95,"dpm":538.4,"vpm":1.08,"wpm":0.38,"clear":0.19,"solo":50,"fb":11.4,"kpm":0.25,"games":176,"win":64.2,"solorate":0.284},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3658/season-S14/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2024"]],"t":100},
 "TOP|Breathe|2026":{"s":[79,79,85],"m":{"kda":2.9,"csm":8.5,"gpm":386,"kp":49.6,"gd15":-12,"cs15":1,"xp15":-137,"dpm":577.9,"vpm":1.46,"wpm":0.48,"clear":0.19,"fb":1.1,"kpm":0.23,"games":94,"win":48.94},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2348/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 10위 · 1395점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":64.6},
 "TOP|BrokenBlade|2026":{"s":[77,83,90],"m":{"kda":3.1,"csm":8.3,"gpm":392,"kp":50.5,"gd15":-96,"cs15":-2.7,"xp15":-71,"dpm":594.2,"vpm":1.44,"wpm":0.46,"clear":0.2,"solo":48,"fb":7.4,"kpm":0.25,"games":136,"win":64.71,"solorate":0.353},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1310/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 5위 · 1451점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":73.8},
 "TOP|Morgan|2026":{"s":[88,84,86],"m":{"kda":3.4,"csm":8.6,"gpm":395,"kp":51.9,"gd15":178,"cs15":3,"xp15":224,"dpm":558.6,"vpm":1.4,"wpm":0.41,"clear":0.23,"solo":34,"fb":10.8,"kpm":0.25,"games":111,"win":62.16,"solorate":0.306},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2545/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 14위 · 1357점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":58.4},
 "TOP|Pun|2026":{"s":[80,88,86],"m":{"kda":3,"csm":8.1,"gpm":397,"kp":57.4,"gd15":81,"cs15":-2.1,"xp15":-68,"dpm":666.7,"vpm":1.37,"wpm":0.5,"clear":0.17,"solo":39,"fb":22.1,"kpm":0.32,"games":113,"win":66.37,"solorate":0.345},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2799/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 15위 · 1334점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":54.7},
 "TOP|Shushei|2011":{"s":[82,90,87],"m":{"games":11,"win":72.73,"kda":6.32,"kp":79,"csm":6.3,"gpm":343},"used":[["csm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈 · 복수 포지션 경기 집계","source":"https://draftcup.lol/worlds/players/shushei","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2011"]],"t":100},
 "TOP|Stanley|2012":{"s":[84,87,89],"m":{"games":9,"win":77.78,"kda":6.0,"csm":6.6},"used":[["csm"],["kda"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2012","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2012"]],"t":100},
 "TOP|Impact|2013":{"s":[87,83,90],"m":{"games":18,"win":83.33,"kda":4.6,"csm":7.0},"used":[["csm"],["kda"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2013","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2013"]],"t":100},
 "TOP|Looper|2014":{"s":[87,91,93],"m":{"kda":12.1,"csm":7,"gpm":405,"kp":64.2,"gd15":850,"cs15":11,"xp15":1054,"dpm":415.3,"wpm":0.36,"clear":0.12,"solo":1,"fb":41.2,"kpm":0.53,"games":17,"win":88.24,"solorate":0.059},"used":[["csm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://gol.gg/players/player-stats/81/season-ALL/split-ALL/tournament-World%20Championship%202014/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2014"]],"t":100},
 "TOP|MaRin|2015":{"s":[90,80,95],"m":{"kda":4.4,"csm":8.8,"gpm":418,"kp":56.2,"gd15":445,"cs15":7.8,"xp15":664,"dpm":500.2,"wpm":0.69,"clear":0.07,"solo":11,"fb":31.3,"kpm":0.29,"games":16,"win":93.75,"solorate":0.688},"used":[["csm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://gol.gg/players/player-stats/96/season-ALL/split-ALL/tournament-World%20Championship%202015/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2015"]],"t":100},
 "TOP|Duke|2016":{"s":[88,90,89],"m":{"kda":4.3,"csm":8.3,"gpm":401,"kp":62,"gd15":159,"cs15":5.9,"xp15":330,"dpm":420.1,"wpm":0.46,"clear":0.12,"solo":38,"fb":14.8,"kpm":0.23,"games":142,"win":69.01,"solorate":0.268},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/124/season-S6/split-ALL/tournament-ALL/champion-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2016"]],"t":100},
 "TOP|CuVee|2017":{"s":[81,83,90],"m":{"kda":3.4,"csm":8.5,"gpm":387,"kp":58.4,"gd15":61,"cs15":2.6,"xp15":77,"dpm":419.3,"wpm":0.55,"clear":0.16,"solo":49,"fb":20.3,"kpm":0.19,"games":128,"win":68.75,"solorate":0.383},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/216/season-S7/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2017"]],"t":100},
 "TOP|TheShy|2018":{"s":[91,88,94],"m":{"kda":3.5,"csm":9,"gpm":436,"kp":53.8,"gd15":221,"cs15":6.4,"xp15":308,"dpm":586,"vpm":1.06,"wpm":0.52,"clear":0.13,"solo":5,"fb":2.7,"kpm":0.29,"games":73,"win":84.93,"solorate":0.068},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1075/season-S8/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2018"]],"t":100},
 "TOP|GimGoon|2019":{"s":[76,87,90],"m":{"kda":5,"csm":7.5,"gpm":389,"kp":55.3,"gd15":-148,"cs15":-15.2,"xp15":-82,"dpm":412.1,"vpm":1,"wpm":0.46,"clear":0.16,"solo":7,"fb":8.2,"kpm":0.29,"games":110,"win":77.27,"solorate":0.064},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/605/season-S9/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2019"]],"t":100},
 "TOP|Nuguri|2020":{"s":[93,86,88],"m":{"kda":3.3,"csm":8.8,"gpm":429,"kp":60.2,"gd15":621,"cs15":8.2,"xp15":238,"dpm":540,"vpm":1.04,"wpm":0.4,"clear":0.23,"solo":45,"fb":27.8,"kpm":0.28,"games":115,"win":67.83,"solorate":0.391},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1249/season-S10/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2020"]],"t":100},
 "TOP|Flandre|2021":{"s":[77,87,90],"m":{"kda":3.5,"csm":8.4,"gpm":401,"kp":56.7,"gd15":-227,"cs15":-0.8,"xp15":-77,"dpm":467.1,"vpm":1.03,"wpm":0.26,"clear":0.27,"solo":6,"fb":9.2,"kpm":0.26,"games":121,"win":69.42,"solorate":0.05},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/341/season-S11/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2021"]],"t":100},
 "TOP|Zeus|2023":{"s":[94,85,88],"m":{"kda":3.2,"csm":8.4,"gpm":402,"kp":56.5,"gd15":272,"cs15":7.4,"xp15":231,"dpm":516.6,"vpm":1.13,"wpm":0.39,"clear":0.16,"solo":48,"fb":17.1,"kpm":0.24,"games":152,"win":63.16,"solorate":0.316},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3658/season-S13/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2023"]],"t":100},
 "TOP|Doran|2025":{"s":[85,88,88],"m":{"kda":2.9,"csm":7.9,"gpm":395,"kp":57.7,"gd15":95,"cs15":1.1,"xp15":21,"dpm":617.6,"vpm":1.07,"wpm":0.4,"clear":0.19,"solo":57,"fb":18.9,"kpm":0.3,"games":169,"win":62.72,"solorate":0.337},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1242/season-S15/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2025"]],"t":100},
 "JUG|Oner|2026":{"s":[79,81,89],"m":{"kda":3.8,"csm":7,"gpm":408,"kp":67.8,"gd15":3,"cs15":-0.2,"xp15":-16,"dpm":494.6,"vpm":1.87,"wpm":0.37,"clear":0.43,"solo":37,"fb":30.1,"kpm":0.38,"games":183,"win":63.39,"solorate":0.202},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3741/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 4위 · 1514점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":84.1},
 "JUG|Canyon|2026":{"s":[81,87,95],"m":{"kda":5,"csm":7.4,"gpm":410,"kp":71,"gd15":48,"cs15":1.4,"xp15":88,"dpm":482.1,"vpm":1.92,"wpm":0.44,"clear":0.38,"solo":25,"fb":28.8,"kpm":0.39,"games":146,"win":71.23,"solorate":0.171},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1909/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 2위 · 1610점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":99.8},
 "JUG|Peanut|2024":{"s":[88,90,90],"m":{"kda":5.1,"csm":6.1,"gpm":346,"kp":75.3,"gd15":127,"cs15":-0.4,"xp15":67,"dpm":323,"vpm":1.74,"wpm":0.42,"clear":0.47,"solo":8,"fb":45.2,"kpm":0.34,"games":124,"win":67.74,"solorate":0.065},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/392/season-S14/split-ALL/tournament-ALL/champion-ALL/","team":[["LCK 서머 우승","https://leaguerecords.com/championships/lck/2024-summer"],["월즈 8강","https://leaguerecords.com/championships/worlds/2024"]],"t":83.0},
 "JUG|Xun|2026":{"s":[83,88,90],"m":{"kda":4.9,"csm":7.1,"gpm":409,"kp":71.3,"gd15":53,"cs15":1.9,"xp15":294,"dpm":485.2,"vpm":1.69,"wpm":0.36,"clear":0.32,"solo":10,"fb":13.8,"kpm":0.41,"games":196,"win":70.92,"solorate":0.051},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3330/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 1위 · 1611점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":100.0},
 "JUG|Kanavi|2026":{"s":[90,84,88],"m":{"kda":3.2,"csm":7.2,"gpm":415,"kp":71.2,"gd15":155,"cs15":1.5,"xp15":101,"dpm":549.7,"vpm":1.85,"wpm":0.33,"clear":0.44,"solo":32,"fb":31.7,"kpm":0.41,"games":167,"win":61.68,"solorate":0.192},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2360/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 3위 · 1536점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":87.7},
 "JUG|Jiejie|2021":{"s":[83,88,92],"m":{"kda":5.4,"csm":5.7,"gpm":345,"kp":72.8,"gd15":96,"cs15":0.3,"xp15":66,"dpm":302.5,"vpm":1.67,"wpm":0.44,"clear":0.43,"solo":3,"fb":29.7,"kpm":0.34,"games":119,"win":70.59,"solorate":0.025},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2324/season-S11/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2021"]],"t":100},
 "JUG|Pyosik|2022":{"s":[80,77,88],"m":{"kda":3.4,"csm":5.4,"gpm":324,"kp":68.8,"gd15":-70,"cs15":-0.5,"xp15":10,"dpm":259.6,"vpm":1.65,"wpm":0.53,"clear":0.48,"solo":10,"fb":33.9,"kpm":0.24,"games":118,"win":53.39,"solorate":0.085},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2664/season-S12/split-ALL/tournament-ALL/champion-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2022"]],"t":100},
 "JUG|Canyon|2024":{"s":[84,90,92],"m":{"kda":5.7,"csm":6.2,"gpm":358,"kp":72.8,"gd15":72,"cs15":3.4,"xp15":179,"dpm":395.5,"vpm":1.69,"wpm":0.5,"clear":0.39,"solo":5,"fb":26.7,"kpm":0.36,"games":135,"win":78.52,"solorate":0.037},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1909/season-S14/split-ALL/tournament-ALL/","team":[["MSI 우승","https://leaguerecords.com/championships/msi/2024"],["월즈 4강","https://leaguerecords.com/championships/worlds/2024"]],"t":91.0},
 "JUG|Tarzan|2026":{"s":[81,89,82],"m":{"kda":4.6,"csm":7.3,"gpm":407,"kp":74.7,"gd15":196,"cs15":-4.4,"xp15":-204,"dpm":510.6,"vpm":1.83,"wpm":0.37,"clear":0.35,"fb":2.1,"kpm":0.36,"games":146,"win":56.85},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1226/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 10위 · 1395점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":64.6},
 "JUG|SkewMond|2026":{"s":[89,83,89],"m":{"kda":4.6,"csm":7.3,"gpm":411,"kp":70.1,"gd15":170,"cs15":5.1,"xp15":325,"dpm":492.3,"vpm":1.92,"wpm":0.37,"clear":0.4,"solo":24,"fb":26.5,"kpm":0.34,"games":136,"win":64.71,"solorate":0.176},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/4946/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 5위 · 1451점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":73.8},
 "JUG|Josedeodo|2026":{"s":[87,88,82],"m":{"kda":5,"csm":7.1,"gpm":401,"kp":74.1,"gd15":150,"cs15":0.9,"xp15":36,"dpm":472.7,"vpm":1.76,"wpm":0.39,"clear":0.36,"solo":12,"fb":36,"kpm":0.35,"games":111,"win":62.16,"solorate":0.108},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1364/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 14위 · 1357점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":58.4},
 "JUG|Hizto|2026":{"s":[91,87,84],"m":{"kda":4.9,"csm":7.5,"gpm":422,"kp":71.3,"gd15":201,"cs15":6,"xp15":425,"dpm":514.1,"vpm":1.75,"wpm":0.47,"clear":0.27,"solo":32,"fb":28.9,"kpm":0.41,"games":114,"win":66.67,"solorate":0.281},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/5960/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 15위 · 1334점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":54.7},
 "JUG|Cyanide|2011":{"s":[84,87,87],"m":{"games":11,"win":72.73,"kda":5.2,"kp":70,"gpm":269},"used":[["gpm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2011","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2011"]],"t":100},
 "JUG|Lilballz|2012":{"s":[83,81,89],"m":{"games":9,"win":77.78,"kda":4.5,"kp":64,"gpm":263},"used":[["gpm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2012","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2012"]],"t":100},
 "JUG|Bengi|2013":{"s":[86,88,90],"m":{"games":18,"win":83.33,"kda":6.2,"kp":68,"gpm":284},"used":[["gpm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2013","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2013"]],"t":100},
 "JUG|DanDy|2014":{"s":[90,93,93],"m":{"games":17,"win":88.24,"kda":8.5,"kp":71,"gpm":375},"used":[["gpm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2014","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2014"]],"t":100},
 "JUG|Bengi|2015":{"s":[88,85,95],"m":{"kda":5.8,"csm":2.9,"gpm":314,"kp":65.3,"gd15":-76,"cs15":0.3,"xp15":-80,"dpm":240.6,"wpm":0.97,"clear":0.36,"solo":1,"fb":43.8,"kpm":0.34,"games":16,"win":93.75,"solorate":0.062},"used":[["gpm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://gol.gg/players/player-stats/47/season-ALL/split-ALL/tournament-World%20Championship%202015/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2015"]],"t":100},
 "JUG|Bengi|2016":{"s":[81,84,89],"m":{"kda":3.9,"csm":4,"gpm":340,"kp":66.5,"gd15":-228,"cs15":-4,"xp15":-414,"dpm":307.7,"wpm":0.8,"clear":0.58,"solo":5,"fb":43.9,"kpm":0.22,"games":41,"win":65.85,"solorate":0.122},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/47/season-S6/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2016"]],"t":100},
 "JUG|Ambition|2017":{"s":[87,78,90],"m":{"kda":3.8,"csm":5.1,"gpm":355,"kp":66.1,"gd15":96,"cs15":9.8,"xp15":217,"dpm":277,"wpm":0.87,"clear":0.36,"solo":15,"fb":28.6,"kpm":0.22,"games":84,"win":71.43,"solorate":0.179},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/104/season-S7/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2017"]],"t":100},
 "JUG|Ning|2018":{"s":[80,89,89],"m":{"kda":4,"csm":5.4,"gpm":363,"kp":69.9,"gd15":95,"cs15":-1.6,"xp15":-45,"dpm":295.5,"vpm":1.42,"wpm":0.72,"clear":0.4,"solo":4,"fb":7.7,"kpm":0.36,"games":130,"win":74.62,"solorate":0.031},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1056/season-S8/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2018"]],"t":100},
 "JUG|Tian|2019":{"s":[90,94,95],"m":{"kda":4.9,"csm":5.2,"gpm":356,"kp":69,"gd15":509,"cs15":7.5,"xp15":310,"dpm":331.1,"vpm":2.07,"wpm":0.82,"clear":0.5,"solo":7,"fb":10.1,"kpm":0.37,"games":109,"win":77.98,"solorate":0.064},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1269/season-S9/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2019"]],"t":100},
 "JUG|Canyon|2020":{"s":[91,88,88],"m":{"kda":4.5,"csm":5.9,"gpm":350,"kp":67.9,"gd15":335,"cs15":6.3,"xp15":324,"dpm":296.2,"vpm":1.73,"wpm":0.59,"clear":0.45,"solo":23,"fb":42.6,"kpm":0.31,"games":115,"win":67.83,"solorate":0.2},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1909/season-S10/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2020"]],"t":100},
 "JUG|Oner|2023":{"s":[85,86,92],"m":{"kda":3.9,"csm":5.5,"gpm":351,"kp":75.7,"gd15":99,"cs15":-0.4,"xp15":-35,"dpm":331,"vpm":1.85,"wpm":0.43,"clear":0.44,"solo":19,"fb":42.1,"kpm":0.31,"games":152,"win":63.16,"solorate":0.125},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3741/season-S13/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2023"]],"t":100},
 "JUG|Oner|2024":{"s":[90,80,89],"m":{"kda":4.1,"csm":6.4,"gpm":360,"kp":69.1,"gd15":120,"cs15":6.9,"xp15":204,"dpm":371.2,"vpm":1.65,"wpm":0.4,"clear":0.43,"solo":15,"fb":31,"kpm":0.31,"games":174,"win":63.79,"solorate":0.086},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3741/season-S14/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2024"]],"t":100},
 "JUG|Oner|2025":{"s":[88,88,85],"m":{"kda":4.5,"csm":6.9,"gpm":389,"kp":73.6,"gd15":98,"cs15":2.1,"xp15":97,"dpm":493.8,"vpm":1.54,"wpm":0.32,"clear":0.36,"solo":18,"fb":35.9,"kpm":0.38,"games":170,"win":62.35,"solorate":0.106},"used":[["gd15","cs15","xp15","fb"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3741/season-S15/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2025"]],"t":100},
 "MID|Faker|2026":{"s":[75,78,91],"m":{"kda":3.3,"csm":8.9,"gpm":415,"kp":57.7,"gd15":-111,"cs15":-2.6,"xp15":-75,"dpm":668.2,"vpm":1.35,"wpm":0.44,"clear":0.25,"solo":58,"fb":15.1,"kpm":0.32,"games":186,"win":62.9,"solorate":0.312},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/48/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 4위 · 1514점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":84.1},
 "MID|Chovy|2026":{"s":[95,93,98],"m":{"kda":5.3,"csm":9.7,"gpm":443,"kp":64.9,"gd15":265,"cs15":10.2,"xp15":319,"dpm":735.7,"vpm":1.56,"wpm":0.43,"clear":0.37,"solo":47,"fb":14.6,"kpm":0.36,"games":144,"win":72.22,"solorate":0.326},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1629/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 2위 · 1610점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":99.8},
 "MID|Knight|2026":{"s":[94,97,93],"m":{"kda":6.7,"csm":9.1,"gpm":448,"kp":69.4,"gd15":472,"cs15":3.6,"xp15":199,"dpm":761.7,"vpm":1.28,"wpm":0.32,"clear":0.29,"solo":21,"fb":9.2,"kpm":0.39,"games":196,"win":70.92,"solorate":0.107},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1270/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 1위 · 1611점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":100.0},
 "MID|Scout|2021":{"s":[91,88,91],"m":{"kda":5.3,"csm":8.6,"gpm":410,"kp":70.3,"gd15":183,"cs15":5.4,"xp15":200,"dpm":483.7,"vpm":1.2,"wpm":0.41,"clear":0.23,"solo":18,"fb":18.3,"kpm":0.31,"games":121,"win":69.42,"solorate":0.149},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/610/season-S11/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2021"]],"t":100},
 "MID|Zeka|2026":{"s":[86,93,88],"m":{"kda":5.3,"csm":9,"gpm":433,"kp":66.4,"gd15":196,"cs15":1.6,"xp15":69,"dpm":704.4,"vpm":1.3,"wpm":0.42,"clear":0.24,"solo":57,"fb":24.6,"kpm":0.38,"games":167,"win":61.68,"solorate":0.341},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2906/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 3위 · 1536점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":87.7},
 "MID|ShowMaker|2026":{"s":[88,81,85],"m":{"kda":3.7,"csm":9.1,"gpm":420,"kp":63.6,"gd15":203,"cs15":2.1,"xp15":73,"dpm":684.5,"vpm":1.32,"wpm":0.45,"clear":0.22,"solo":47,"fb":16.4,"kpm":0.29,"games":171,"win":56.14,"solorate":0.275},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1250/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 7위 · 1427점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":69.9},
 "MID|Xiaohu|2022":{"s":[92,87,89],"m":{"kda":4.9,"csm":8.4,"gpm":415,"kp":69.1,"gd15":415,"cs15":1.9,"xp15":229,"dpm":549.1,"vpm":1.15,"wpm":0.39,"clear":0.29,"solo":20,"fb":9.6,"kpm":0.35,"games":156,"win":64.74,"solorate":0.128},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/347/season-S12/split-ALL/tournament-ALL/","team":[["MSI 우승","https://leaguerecords.com/championships/msi/2022"],["월즈 8강","https://leaguerecords.com/championships/worlds/2022"]],"t":91.0},
 "MID|Faker|2024":{"s":[81,81,91],"m":{"kda":3.9,"csm":9.1,"gpm":426,"kp":63.3,"gd15":61,"cs15":0.5,"xp15":-7,"dpm":625.2,"vpm":1.21,"wpm":0.43,"clear":0.27,"solo":33,"fb":19.3,"kpm":0.28,"games":176,"win":64.2,"solorate":0.188},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/48/season-S14/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2024"]],"t":100},
 "MID|Shanks|2026":{"s":[83,82,83],"m":{"kda":4.1,"csm":8.9,"gpm":406,"kp":64.9,"gd15":130,"cs15":2,"xp15":28,"dpm":667.9,"vpm":1.26,"wpm":0.43,"clear":0.24,"solo":1,"fb":0.7,"kpm":0.31,"games":146,"win":56.85,"solorate":0.007},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3344/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 10위 · 1395점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":64.6},
 "MID|Caps|2026":{"s":[94,85,88],"m":{"kda":4.2,"csm":9,"gpm":422,"kp":64.3,"gd15":294,"cs15":7.2,"xp15":340,"dpm":692,"vpm":1.34,"wpm":0.37,"clear":0.26,"solo":49,"fb":15.4,"kpm":0.32,"games":136,"win":64.71,"solorate":0.36},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/802/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 5위 · 1451점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":73.8},
 "MID|Quid|2026":{"s":[84,88,83],"m":{"kda":4.2,"csm":9,"gpm":420,"kp":70.1,"gd15":173,"cs15":0.8,"xp15":103,"dpm":718.8,"vpm":1.27,"wpm":0.4,"clear":0.24,"solo":28,"fb":25.2,"kpm":0.33,"games":111,"win":62.16,"solorate":0.252},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/4246/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 14위 · 1357점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":58.4},
 "MID|Dire|2026":{"s":[76,85,86],"m":{"kda":4.5,"csm":8.8,"gpm":418,"kp":64,"gd15":39,"cs15":-2.4,"xp15":-81,"dpm":681.7,"vpm":1.3,"wpm":0.41,"clear":0.24,"solo":41,"fb":19.3,"kpm":0.37,"games":114,"win":66.67,"solorate":0.36},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/5961/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 15위 · 1334점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":54.7},
 "MID|xPeke|2011":{"s":[83,85,90],"m":{"games":8,"win":87.5,"kda":3.72,"kp":70,"csm":6.2,"gpm":337},"used":[["csm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://www.draftcup.lol/worlds/players/xpeke/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2011"]],"t":100},
 "MID|Toyz|2012":{"s":[89,89,87],"m":{"games":9,"win":77.78,"kda":8.8,"csm":9.2},"used":[["csm"],["kda"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2012","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2012"]],"t":100},
 "MID|Faker|2013":{"s":[88,83,88],"m":{"games":18,"win":83.33,"kda":4.8,"csm":8.8},"used":[["csm"],["kda"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2013","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2013"]],"t":100},
 "MID|PawN|2014":{"s":[85,88,93],"m":{"kda":9.9,"csm":8.4,"gpm":446,"kp":64,"gd15":625,"cs15":10.6,"xp15":860,"dpm":580.7,"wpm":0.4,"clear":0.17,"solo":12,"fb":47.1,"kpm":0.51,"games":17,"win":88.24,"solorate":0.706},"used":[["csm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://gol.gg/players/player-stats/83/season-ALL/split-ALL/tournament-World%20Championship%202014/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2014"]],"t":100},
 "MID|Faker|2015":{"s":[85,87,95],"m":{"kda":7.3,"csm":8.4,"gpm":400,"kp":64.3,"gd15":484,"cs15":15.4,"xp15":381,"dpm":578.5,"wpm":0.29,"clear":0.16,"solo":7,"fb":33.3,"kpm":0.34,"games":12,"win":91.67,"solorate":0.583},"used":[["csm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://gol.gg/players/player-stats/48/season-ALL/split-ALL/tournament-World%20Championship%202015/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2015"]],"t":100},
 "MID|Faker|2016":{"s":[86,86,92],"m":{"kda":4.3,"csm":8.8,"gpm":421,"kp":67.2,"gd15":190,"cs15":5.7,"xp15":189,"dpm":642.2,"wpm":0.53,"clear":0.23,"solo":50,"fb":21.3,"kpm":0.26,"games":141,"win":69.5,"solorate":0.355},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/48/season-S6/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2016"]],"t":100},
 "MID|Crown|2017":{"s":[79,80,90],"m":{"kda":3.7,"csm":9.3,"gpm":416,"kp":62.3,"gd15":112,"cs15":4.5,"xp15":64,"dpm":522.8,"wpm":0.55,"clear":0.22,"solo":33,"fb":27.3,"kpm":0.21,"games":128,"win":68.75,"solorate":0.258},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/451/season-S7/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2017"]],"t":100},
 "MID|Rookie|2018":{"s":[96,92,89],"m":{"kda":5.5,"csm":9.1,"gpm":430,"kp":73,"gd15":465,"cs15":16.1,"xp15":335,"dpm":603.7,"vpm":1.06,"wpm":0.45,"clear":0.21,"solo":7,"fb":5.3,"kpm":0.36,"games":131,"win":74.81,"solorate":0.053},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/109/season-S8/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2018"]],"t":100},
 "MID|Doinb|2019":{"s":[83,86,93],"m":{"kda":5.5,"csm":9.1,"gpm":441,"kp":69.8,"gd15":195,"cs15":-0.4,"xp15":131,"dpm":469.5,"vpm":1.14,"wpm":0.45,"clear":0.24,"solo":5,"fb":9.1,"kpm":0.36,"games":110,"win":77.27,"solorate":0.045},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/470/season-S9/split-ALL/tournament-ALL/champion-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2019"]],"t":100},
 "MID|ShowMaker|2020":{"s":[85,88,88],"m":{"kda":6.8,"csm":8.7,"gpm":414,"kp":68.2,"gd15":270,"cs15":2.4,"xp15":82,"dpm":507.8,"vpm":1.16,"wpm":0.46,"clear":0.21,"solo":21,"fb":22.6,"kpm":0.32,"games":115,"win":67.83,"solorate":0.183},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1250/season-S10/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2020"]],"t":100},
 "MID|Zeka|2022":{"s":[86,84,86],"m":{"kda":4.4,"csm":9.2,"gpm":417,"kp":65.4,"gd15":138,"cs15":3.8,"xp15":16,"dpm":539.6,"vpm":1.1,"wpm":0.41,"clear":0.26,"solo":43,"fb":20.8,"kpm":0.24,"games":130,"win":54.62,"solorate":0.331},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2906/season-S12/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2022"]],"t":100},
 "MID|Faker|2023":{"s":[78,78,90],"m":{"kda":3.5,"csm":8.3,"gpm":397,"kp":62.6,"gd15":13,"cs15":-0.4,"xp15":-24,"dpm":564.7,"vpm":1.14,"wpm":0.38,"clear":0.24,"solo":28,"fb":19.4,"kpm":0.28,"games":134,"win":68.66,"solorate":0.209},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/48/season-S13/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2023"]],"t":100},
 "MID|Faker|2025":{"s":[74,86,87],"m":{"kda":4.3,"csm":8.5,"gpm":409,"kp":62.9,"gd15":-113,"cs15":-2.7,"xp15":-86,"dpm":685.4,"vpm":1.04,"wpm":0.42,"clear":0.23,"solo":25,"fb":14.8,"kpm":0.33,"games":169,"win":62.72,"solorate":0.148},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/48/season-S15/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2025"]],"t":100},
 "ADC|Gumayusi|2026":{"s":[78,83,86],"m":{"kda":3.6,"csm":10,"gpm":495,"kp":64.3,"gd15":46,"cs15":3.7,"xp15":43,"dpm":796.7,"vpm":1.45,"wpm":0.51,"clear":0.36,"solo":19,"fb":19.8,"kpm":0.38,"games":167,"win":61.68,"solorate":0.114},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3247/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 3위 · 1536점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":87.7},
 "ADC|Ruler|2026":{"s":[83,91,93],"m":{"kda":5.3,"csm":10.3,"gpm":514,"kp":67.8,"gd15":112,"cs15":2.2,"xp15":66,"dpm":793.8,"vpm":1.49,"wpm":0.47,"clear":0.38,"solo":21,"fb":28.5,"kpm":0.37,"games":144,"win":72.22,"solorate":0.146},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/685/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 2위 · 1610점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":99.8},
 "ADC|Viper|2026":{"s":[79,94,95],"m":{"kda":5.4,"csm":9.9,"gpm":498,"kp":66.3,"gd15":78,"cs15":-1.7,"xp15":88,"dpm":816.2,"vpm":1.61,"wpm":0.59,"clear":0.37,"solo":7,"fb":6.6,"kpm":0.38,"games":196,"win":70.92,"solorate":0.036},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1228/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 1위 · 1611점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":100.0},
 "ADC|Elk|2023":{"s":[92,88,92],"m":{"kda":4.7,"csm":9.6,"gpm":471,"kp":69.9,"gd15":501,"cs15":4.4,"xp15":133,"dpm":730.6,"vpm":1.66,"wpm":0.48,"clear":0.48,"solo":6,"fb":11.3,"kpm":0.35,"games":160,"win":62.5,"solorate":0.037},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2376/season-S13/split-ALL/tournament-ALL/","team":[["월즈 4강","https://leaguerecords.com/championships/worlds/2023"],["MSI 준우승","https://leaguerecords.com/championships/msi/2023"]],"t":88.0},
 "ADC|Deft|2022":{"s":[90,81,89],"m":{"kda":4,"csm":9.2,"gpm":430,"kp":67.7,"gd15":176,"cs15":5.3,"xp15":115,"dpm":591.2,"vpm":1.51,"wpm":0.56,"clear":0.38,"solo":11,"fb":20,"kpm":0.25,"games":130,"win":55.38,"solorate":0.085},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/44/season-S12/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2022"]],"t":100},
 "ADC|Peyz|2026":{"s":[96,91,85],"m":{"kda":4.6,"csm":10.3,"gpm":514,"kp":68.7,"gd15":532,"cs15":6.6,"xp15":150,"dpm":858.4,"vpm":1.29,"wpm":0.43,"clear":0.35,"solo":34,"fb":31.7,"kpm":0.39,"games":186,"win":62.9,"solorate":0.183},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/4247/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 4위 · 1514점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":84.1},
 "ADC|JackeyLove|2026":{"s":[75,82,81],"m":{"kda":3.4,"csm":9.7,"gpm":470,"kp":65.3,"gd15":-144,"cs15":0.1,"xp15":-30,"dpm":799.3,"vpm":1.39,"wpm":0.37,"clear":0.4,"solo":4,"fb":3.7,"kpm":0.32,"games":107,"win":56.07,"solorate":0.037},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1267/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 11위 · 1383점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":62.7},
 "ADC|Gumayusi|2024":{"s":[78,85,94],"m":{"kda":4.7,"csm":8.7,"gpm":436,"kp":65.8,"gd15":111,"cs15":-4.6,"xp15":-122,"dpm":633.9,"vpm":1.6,"wpm":0.61,"clear":0.42,"solo":6,"fb":19.9,"kpm":0.3,"games":176,"win":64.2,"solorate":0.034},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3247/season-S14/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2024"]],"t":100},
 "ADC|Hope|2026":{"s":[75,82,84],"m":{"kda":4.4,"csm":9.7,"gpm":491,"kp":65.6,"gd15":95,"cs15":-7.9,"xp15":-295,"dpm":752.9,"vpm":1.56,"wpm":0.55,"clear":0.37,"fb":1.4,"kpm":0.32,"games":146,"win":56.85},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1561/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 10위 · 1395점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":64.6},
 "ADC|Hans Sama|2026":{"s":[86,79,88],"m":{"kda":4.1,"csm":10,"gpm":493,"kp":58.8,"gd15":174,"cs15":4,"xp15":115,"dpm":759.2,"vpm":1.51,"wpm":0.44,"clear":0.39,"solo":9,"fb":18.4,"kpm":0.29,"games":136,"win":64.71,"solorate":0.066},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/732/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 5위 · 1451점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":73.8},
 "ADC|Yeon|2026":{"s":[84,80,79],"m":{"kda":4.4,"csm":9.6,"gpm":479,"kp":63.9,"gd15":111,"cs15":3.8,"xp15":218,"dpm":761.2,"vpm":1.19,"wpm":0.39,"clear":0.3,"solo":7,"fb":18,"kpm":0.31,"games":111,"win":62.16,"solorate":0.063},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3537/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 14위 · 1357점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":58.4},
 "ADC|Eddie|2026":{"s":[92,87,83],"m":{"kda":5.4,"csm":10.2,"gpm":518,"kp":62.8,"gd15":312,"cs15":5.9,"xp15":181,"dpm":801.1,"vpm":1.34,"wpm":0.47,"clear":0.31,"solo":25,"fb":24.6,"kpm":0.37,"games":114,"win":66.67,"solorate":0.219},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3245/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 15위 · 1334점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":54.7},
 "ADC|LaMia|2011":{"s":[82,84,87],"m":{"games":11,"win":72.73,"kda":6.5,"csm":6.4},"used":[["csm"],["kda"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2011","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2011"]],"t":100},
 "ADC|Bebe|2012":{"s":[87,81,89],"m":{"games":9,"win":77.78,"kda":5.6,"csm":8.1},"used":[["csm"],["kda"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2012","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2012"]],"t":100},
 "ADC|Piglet|2013":{"s":[86,90,90],"m":{"games":18,"win":83.33,"kda":9.7,"csm":8.0},"used":[["csm"],["kda"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2013","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2013"]],"t":100},
 "ADC|imp|2014":{"s":[84,84,93],"m":{"kda":7.9,"csm":7.5,"gpm":423,"kp":62,"gd15":425,"cs15":4.6,"xp15":435,"dpm":613.7,"wpm":0.28,"clear":0.13,"solo":3,"fb":29.4,"kpm":0.47,"games":17,"win":88.24,"solorate":0.176},"used":[["csm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://gol.gg/players/player-stats/84/season-ALL/split-ALL/tournament-World%20Championship%202014/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2014"]],"t":100},
 "ADC|Bang|2015":{"s":[90,93,95],"m":{"kda":15.8,"csm":8.9,"gpm":436,"kp":70.4,"gd15":391,"cs15":2.5,"xp15":146,"dpm":580.3,"wpm":0.21,"clear":0.2,"solo":3,"fb":18.8,"kpm":0.36,"games":16,"win":93.75,"solorate":0.188},"used":[["csm"],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://gol.gg/players/player-stats/100/season-ALL/split-ALL/tournament-World%20Championship%202015/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2015"]],"t":100},
 "ADC|Bang|2016":{"s":[83,95,86],"m":{"kda":6.5,"csm":9.4,"gpm":435,"kp":68.5,"gd15":140,"cs15":5.3,"xp15":226,"dpm":681.1,"wpm":0.49,"clear":0.22,"solo":12,"fb":20.4,"kpm":0.27,"games":142,"win":69.01,"solorate":0.085},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/100/season-S6/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2016"]],"t":100},
 "ADC|Ruler|2017":{"s":[81,83,89],"m":{"kda":4.6,"csm":9.6,"gpm":429,"kp":62.9,"gd15":154,"cs15":3.2,"xp15":93,"dpm":573.8,"wpm":0.42,"clear":0.31,"solo":8,"fb":16.1,"kpm":0.21,"games":118,"win":70.34,"solorate":0.068},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/685/season-S7/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2017"]],"t":100},
 "ADC|JackeyLove|2018":{"s":[86,82,91],"m":{"kda":4.3,"csm":10.1,"gpm":461,"kp":62.7,"gd15":262,"cs15":4.2,"xp15":-123,"dpm":612.3,"vpm":1.28,"wpm":0.36,"clear":0.41,"solo":3,"fb":2.3,"kpm":0.32,"games":128,"win":75,"solorate":0.023},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1267/season-S8/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2018"]],"t":100},
 "ADC|Lwx|2019":{"s":[96,86,91],"m":{"kda":5.7,"csm":9.7,"gpm":471,"kp":64,"gd15":606,"cs15":12,"xp15":296,"dpm":506,"vpm":1.12,"wpm":0.32,"clear":0.35,"solo":1,"fb":4.5,"kpm":0.35,"games":110,"win":77.27,"solorate":0.009},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/806/season-S9/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2019"]],"t":100},
 "ADC|Ghost|2020":{"s":[84,87,94],"m":{"kda":6.1,"csm":8.4,"gpm":420,"kp":64.3,"gd15":160,"cs15":-1.9,"xp15":241,"dpm":489.3,"vpm":1.3,"wpm":0.57,"clear":0.3,"solo":6,"fb":16.1,"kpm":0.33,"games":87,"win":77.01,"solorate":0.069},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/717/season-S10/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2020"]],"t":100},
 "ADC|Viper|2021":{"s":[90,85,97],"m":{"kda":5.7,"csm":9.5,"gpm":444,"kp":64.7,"gd15":308,"cs15":5.1,"xp15":94,"dpm":563.9,"vpm":1.72,"wpm":0.66,"clear":0.43,"solo":5,"fb":13.3,"kpm":0.3,"games":121,"win":69.42,"solorate":0.041},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1228/season-S11/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2021"]],"t":100},
 "ADC|Gumayusi|2023":{"s":[90,86,91],"m":{"kda":4.7,"csm":10.2,"gpm":470,"kp":68.7,"gd15":275,"cs15":7.7,"xp15":43,"dpm":606.9,"vpm":1.39,"wpm":0.45,"clear":0.42,"solo":10,"fb":19.1,"kpm":0.29,"games":152,"win":63.16,"solorate":0.066},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3247/season-S13/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2023"]],"t":100},
 "ADC|Gumayusi|2025":{"s":[88,93,87],"m":{"kda":5,"csm":9.7,"gpm":460,"kp":70.5,"gd15":133,"cs15":6.3,"xp15":66,"dpm":797.3,"vpm":1.2,"wpm":0.46,"clear":0.32,"solo":14,"fb":19.9,"kpm":0.37,"games":146,"win":62.33,"solorate":0.096},"used":[["gd15","cs15","xp15"],["kda","kp","dpm","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3247/season-S15/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2025"]],"t":100},
 "SUP|Keria|2026":{"s":[94,90,89],"m":{"kda":4.5,"csm":1,"gpm":276,"kp":73.2,"gd15":107,"cs15":-1.1,"xp15":275,"dpm":261.8,"vpm":4.18,"wpm":2.18,"clear":0.4,"solo":10,"fb":34.9,"kpm":0.42,"games":186,"win":62.9,"solorate":0.054},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1258/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 4위 · 1514점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":84.1},
 "SUP|Lehends|2024":{"s":[86,79,91],"m":{"kda":3.8,"csm":1.7,"gpm":268,"kp":69.2,"gd15":89,"cs15":5.2,"xp15":14,"dpm":191.6,"vpm":3.32,"wpm":1.88,"clear":0.38,"solo":4,"fb":26.7,"kpm":0.34,"games":135,"win":78.52,"solorate":0.03},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/738/season-S14/split-ALL/tournament-ALL/","team":[["MSI 우승","https://leaguerecords.com/championships/msi/2024"],["월즈 4강","https://leaguerecords.com/championships/worlds/2024"]],"t":91.0},
 "SUP|Missing|2023":{"s":[77,91,90],"m":{"kda":4.9,"csm":1,"gpm":257,"kp":73.9,"gd15":-74,"cs15":-2.4,"xp15":-25,"dpm":191.2,"vpm":3.18,"wpm":1.81,"clear":0.39,"fb":9.6,"kpm":0.4,"games":125,"win":76},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1647/season-S13/split-ALL/tournament-ALL/","team":[["MSI 우승","https://leaguerecords.com/championships/msi/2023"],["월즈 4강","https://leaguerecords.com/championships/worlds/2023"]],"t":91.0},
 "SUP|Meiko|2026":{"s":[84,86,84],"m":{"kda":3.7,"csm":1.1,"gpm":271,"kp":75.2,"gd15":52,"cs15":1,"xp15":356,"dpm":233.1,"vpm":4.01,"wpm":1.85,"clear":0.44,"fb":7.4,"kpm":0.38,"games":94,"win":52.13},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/386/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 6위 · 1434점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":71.0},
 "SUP|BeryL|2022":{"s":[85,78,85],"m":{"kda":2.8,"csm":1.4,"gpm":243,"kp":69.8,"gd15":32,"cs15":0.2,"xp15":86,"dpm":178,"vpm":2.64,"wpm":1.59,"clear":0.43,"solo":6,"fb":24.6,"kpm":0.25,"games":130,"win":54.62,"solorate":0.046},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2184/season-S12/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2022"]],"t":100},
 "SUP|Crisp|2019":{"s":[90,85,92],"m":{"kda":4.7,"csm":1.6,"gpm":282,"kp":66.6,"gd15":368,"cs15":0.3,"xp15":143,"dpm":147.9,"vpm":2.5,"wpm":1.56,"clear":0.28,"fb":8.2,"kpm":0.36,"games":110,"win":77.27},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1169/season-S9/split-ALL/tournament-ALL/champion-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2019"]],"t":100},
 "SUP|Ming|2021":{"s":[88,80,87],"m":{"kda":3.8,"csm":1.2,"gpm":249,"kp":67.9,"gd15":157,"cs15":1.6,"xp15":63,"dpm":148.7,"vpm":2.74,"wpm":1.67,"clear":0.38,"fb":21.3,"kpm":0.36,"games":143,"win":67.83},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/804/season-S11/split-ALL/tournament-ALL/","team":[["MSI 우승","https://leaguerecords.com/championships/msi/2021"],["월즈 8강","https://leaguerecords.com/championships/worlds/2021"]],"t":91.0},
 "SUP|Keria|2024":{"s":[95,81,90],"m":{"kda":4.2,"csm":2.2,"gpm":278,"kp":69.6,"gd15":381,"cs15":11,"xp15":454,"dpm":256.6,"vpm":3.33,"wpm":1.91,"clear":0.4,"solo":11,"fb":23.9,"kpm":0.31,"games":176,"win":64.2,"solorate":0.062},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1258/season-S14/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2024"]],"t":100},
 "SUP|Kael|2026":{"s":[75,87,87],"m":{"kda":4.3,"csm":1.2,"gpm":266,"kp":74.6,"gd15":20,"cs15":-0.5,"xp15":-72,"dpm":216.5,"vpm":4.44,"wpm":2.16,"clear":0.51,"fb":2.1,"kpm":0.36,"games":146,"win":56.85},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3323/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 10위 · 1395점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":64.6},
 "SUP|ON|2026":{"s":[83,88,96],"m":{"kda":3.9,"csm":1.1,"gpm":280,"kp":72.5,"gd15":105,"cs15":-1.6,"xp15":-63,"dpm":235.4,"vpm":4.4,"wpm":2.22,"clear":0.52,"solo":2,"fb":10.2,"kpm":0.41,"games":196,"win":70.92,"solorate":0.01},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/3353/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 1위 · 1611점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":100.0},
 "SUP|Labrov|2026":{"s":[83,80,89],"m":{"kda":3.3,"csm":1,"gpm":271,"kp":71.2,"gd15":64,"cs15":-1.2,"xp15":-44,"dpm":225.6,"vpm":4.07,"wpm":1.86,"clear":0.45,"solo":5,"fb":26.5,"kpm":0.35,"games":136,"win":64.71,"solorate":0.037},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2887/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 5위 · 1451점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":73.8},
 "SUP|CoreJJ|2026":{"s":[79,92,84],"m":{"kda":5,"csm":1,"gpm":269,"kp":75.8,"gd15":20,"cs15":-1,"xp15":-75,"dpm":212.8,"vpm":4.01,"wpm":1.71,"clear":0.5,"solo":3,"fb":28.8,"kpm":0.36,"games":111,"win":62.16,"solorate":0.027},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/257/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 14위 · 1357점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":58.4},
 "SUP|Bie|2026":{"s":[86,88,89],"m":{"kda":5.4,"csm":1.2,"gpm":281,"kp":70.3,"gd15":102,"cs15":0.5,"xp15":16,"dpm":226.5,"vpm":4.57,"wpm":2.14,"clear":0.59,"solo":4,"fb":28.1,"kpm":0.41,"games":114,"win":66.67,"solorate":0.035},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1461/season-S16/split-ALL/tournament-ALL/","team":[["Riot GPR 15위 · 1334점","https://lolesports.com/en-GB/gpr/2026/current"]],"t":54.7},
 "SUP|Mellisan|2011":{"s":[86,87,87],"m":{"games":11,"win":72.73,"kda":6.0,"kp":68},"used":[[],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2011","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2011"]],"t":100},
 "SUP|MiSTakE|2012":{"s":[86,83,89],"m":{"games":9,"win":77.78,"kda":3.6,"kp":66},"used":[[],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2012","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2012"]],"t":100},
 "SUP|PoohManDu|2013":{"s":[86,81,90],"m":{"games":18,"win":83.33,"kda":4.0,"kp":61},"used":[[],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://immortaldrafts.com/lol/rosters/2013","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2013"]],"t":100},
 "SUP|Mata|2014":{"s":[86,93,93],"m":{"kda":10,"csm":0.7,"gpm":297,"kp":73.4,"gd15":275,"cs15":-3.4,"xp15":247,"dpm":133.3,"wpm":1.57,"clear":0.3,"fb":41.2,"kpm":0.57,"games":17,"win":88.24},"used":[[],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://gol.gg/players/player-stats/85/season-ALL/split-ALL/tournament-World%20Championship%202014/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2014"]],"t":100},
 "SUP|Wolf|2015":{"s":[86,90,95],"m":{"kda":7.3,"csm":1.1,"gpm":254,"kp":69.1,"gd15":157,"cs15":0.5,"xp15":-63,"dpm":130.4,"wpm":1.21,"clear":0.35,"fb":18.8,"kpm":0.36,"games":16,"win":93.75},"used":[[],["kda","kp"],["win"]],"proxy":true,"scope":"월즈","source":"https://gol.gg/players/player-stats/101/season-ALL/split-ALL/tournament-World%20Championship%202015/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2015"]],"t":100},
 "SUP|Wolf|2016":{"s":[78,87,86],"m":{"kda":4.9,"csm":1.1,"gpm":270,"kp":67.6,"gd15":-2,"cs15":-0.4,"xp15":-22,"dpm":148.4,"wpm":1.28,"clear":0.47,"solo":3,"fb":16.9,"kpm":0.26,"games":142,"win":69.01,"solorate":0.021},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/101/season-S6/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2016"]],"t":100},
 "SUP|CoreJJ|2017":{"s":[85,91,88],"m":{"kda":5.1,"csm":1.1,"gpm":284,"kp":68.2,"gd15":36,"cs15":0.4,"xp15":55,"dpm":200.8,"wpm":1.3,"clear":0.46,"solo":4,"fb":19.3,"kpm":0.22,"games":119,"win":69.75,"solorate":0.034},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/257/season-S7/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2017"]],"t":100},
 "SUP|Baolan|2018":{"s":[86,90,90],"m":{"kda":4.9,"csm":1.8,"gpm":274,"kp":67.6,"gd15":86,"cs15":1.7,"xp15":161,"dpm":169.8,"vpm":2.34,"wpm":1.51,"clear":0.29,"fb":3.1,"kpm":0.35,"games":130,"win":74.62},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/727/season-S8/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2018"]],"t":100},
 "SUP|BeryL|2020":{"s":[89,80,94],"m":{"kda":3.6,"csm":2.1,"gpm":263,"kp":60.9,"gd15":110,"cs15":2.1,"xp15":-9,"dpm":187.1,"vpm":2.8,"wpm":1.6,"clear":0.51,"solo":2,"fb":20.6,"kpm":0.3,"games":102,"win":71.57,"solorate":0.02},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/2184/season-S10/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2020"]],"t":100},
 "SUP|Meiko|2021":{"s":[82,83,88],"m":{"kda":4,"csm":1.2,"gpm":244,"kp":70.8,"gd15":11,"cs15":-1.7,"xp15":158,"dpm":151,"vpm":2.55,"wpm":1.52,"clear":0.29,"solo":3,"fb":15.8,"kpm":0.32,"games":121,"win":69.42,"solorate":0.025},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/386/season-S11/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2021"]],"t":100},
 "SUP|Keria|2023":{"s":[91,90,87],"m":{"kda":4.6,"csm":1,"gpm":256,"kp":75,"gd15":217,"cs15":-0.4,"xp15":120,"dpm":202.4,"vpm":3.13,"wpm":1.71,"clear":0.37,"solo":8,"fb":23.7,"kpm":0.32,"games":152,"win":63.16,"solorate":0.053},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1258/season-S13/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2023"]],"t":100},
 "SUP|Keria|2025":{"s":[90,93,89],"m":{"kda":4.5,"csm":1.1,"gpm":257,"kp":75.5,"gd15":69,"cs15":0.4,"xp15":124,"dpm":249.1,"vpm":3.72,"wpm":2.07,"clear":0.39,"solo":9,"fb":33.7,"kpm":0.4,"games":169,"win":62.72,"solorate":0.053},"used":[["gd15","xp15","fb"],["kda","kp","kpm"],["win","vpm","clear","wpm"]],"proxy":false,"scope":"시즌 대회 집계","source":"https://gol.gg/players/player-stats/1258/season-S15/split-ALL/tournament-ALL/","team":[["월즈 우승","https://leaguerecords.com/championships/worlds/2025"]],"t":100}
};
const FM_SIGNATURE_CATALOG={
 "369":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1922/season-S16/split-ALL/tournament-ALL/","rows":[["Ambessa",5,9,55.6,0,0,0,""],["Aatrox",5,5,60,0,0,0,""],["Renekton",4,5,60,0,0,0,""],["Rumble",4,5,60,0,0,0,""]]}},
 "ambition":{"2017":{"y":2017,"scope":"시즌","src":"https://gol.gg/players/player-stats/104/season-S7/split-ALL/tournament-ALL/","rows":[["Gragas",7,17,76.5,0,0,0,""],["JarvanIV",7,5,60,2017,0,0,""],["Khazix",6,14,78.6,0,0,0,""],["LeeSin",5,10,70,0,0,0,""],["Sejuani",5,9,77.8,0,0,0,""]]}},
 "andil":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4938/season-S16/split-ALL/tournament-ALL/","rows":[["Nautilus",6,21,38.1,0,0,0,""],["Bard",6,14,50,0,0,0,""],["Karma",5,13,38.5,0,0,0,""],["Alistar",5,10,50,0,0,0,""]]}},
 "bang":{"2015":{"y":2015,"scope":"월즈","src":"https://gol.gg/players/player-stats/100/season-ALL/split-ALL/tournament-World%20Championship%202015/","rows":[["Kalista",7,3,100,2015,0,0,""],["Sivir",5,6,83.3,0,0,0,""],["Tristana",5,6,100,0,0,0,""]]},"2016":{"y":2016,"scope":"시즌","src":"https://gol.gg/players/player-stats/100/season-S6/split-ALL/tournament-ALL/","rows":[["Jhin",9,16,62.5,2016,0,0,""],["Kalista",8,9,88.9,2015,0,0,""],["Sivir",7,34,67.6,0,0,0,""],["Ezreal",7,32,75,0,0,0,""],["Ashe",7,12,83.3,0,0,0,""],["Lucian",6,26,57.7,0,0,0,""]]}},
 "baolan":{"2018":{"y":2018,"scope":"시즌","src":"https://gol.gg/players/player-stats/727/season-S8/split-ALL/tournament-ALL/","rows":[["Rakan",9,9,100,2018,0,0,""],["Braum",7,31,77.4,0,0,0,""],["Alistar",6,30,73.3,0,0,0,""],["TahmKench",6,29,79.3,0,0,0,""]]}},
 "bdd":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/650/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",6,24,50,0,0,0,""],["Ahri",6,11,63.6,0,0,0,""],["Taliyah",5,14,42.9,0,0,0,""],["Annie",5,11,54.5,0,0,0,""],["Azir",3,5,20,0,0,0,""]]}},
 "bebe":{"2012":{"y":0,"scope":"","src":"","rows":[["Ezreal",3,0,null,2012,0,0,""]]}},
 "bengi":{"2013":{"y":0,"scope":"","src":"","rows":[["LeeSin",3,0,null,2013,0,0,""]]},"2015":{"y":2015,"scope":"월즈","src":"https://gol.gg/players/player-stats/47/season-ALL/split-ALL/tournament-World%20Championship%202015/","rows":[["Elise",8,7,100,2015,0,0,""],["RekSai",4,4,75,0,0,0,""],["JarvanIV",4,3,100,0,0,0,""],["LeeSin",2,0,null,2013,0,0,""]]},"2016":{"y":2016,"scope":"시즌","src":"https://gol.gg/players/player-stats/47/season-S6/split-ALL/tournament-ALL/","rows":[["Elise",7,11,63.6,2015,0,0,""],["LeeSin",7,5,80,2013,0,0,""],["Olaf",7,3,100,2016,0,0,""],["RekSai",6,9,77.8,0,0,0,""],["Nidalee",2,0,null,0,2,0,"https://liquipedia.net/leagueoflegends/Bengi"]]}},
 "beryl":{"2020":{"y":2020,"scope":"시즌","src":"https://gol.gg/players/player-stats/2184/season-S10/split-ALL/tournament-ALL/","rows":[["Leona",9,15,86.7,2020,0,0,""],["Pantheon",7,14,92.9,0,0,0,""],["Thresh",6,16,81.3,0,0,0,""],["Bard",6,12,75,0,0,0,""]]},"2022":{"y":2022,"scope":"시즌","src":"https://gol.gg/players/player-stats/2184/season-S12/split-ALL/tournament-ALL/","rows":[["Leona",8,14,57.1,2020,0,0,""],["TahmKench",6,14,64.3,0,0,0,""],["RenataGlasc",5,13,53.8,0,0,0,""],["Rakan",5,10,60,0,0,0,""],["Ashe",3,0,null,2022,0,0,""]]}},
 "bie":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1461/season-S16/split-ALL/tournament-ALL/","rows":[["Nautilus",6,23,69.6,0,0,0,""],["Bard",6,11,72.7,0,0,0,""],["Alistar",6,7,85.7,0,0,0,""],["Karma",5,12,58.3,0,0,0,""]]}},
 "bin":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2606/season-S16/split-ALL/tournament-ALL/","rows":[["Gnar",7,28,85.7,0,0,0,""],["Sion",7,18,72.2,0,0,0,""],["Ambessa",6,17,76.5,0,0,0,""],["Rumble",6,15,73.3,0,0,0,""]]}},
 "bluffing":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5935/season-S16/split-ALL/tournament-ALL/","rows":[["Milio",6,10,50,0,0,0,""],["Bard",5,16,31.3,0,0,0,""],["Neeko",5,11,45.5,0,0,0,""],["Alistar",5,7,57.1,0,0,0,""]]}},
 "breathe":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2348/season-S16/split-ALL/tournament-ALL/","rows":[["Gnar",6,18,55.6,0,0,0,""],["KSante",6,11,63.6,0,0,0,""],["Rumble",6,11,63.6,0,0,0,""],["Yorick",6,8,75,0,0,0,""]]}},
 "brokenblade":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1310/season-S16/split-ALL/tournament-ALL/","rows":[["Kled",7,12,91.7,0,0,0,""],["KSante",6,24,66.7,0,0,0,""],["Rumble",5,13,61.5,0,0,0,""],["Gnar",5,11,72.7,0,0,0,""]]}},
 "calix":{"2027":{"y":2025,"scope":"시즌","src":"https://chaincc.lol/free/players/Calix","rows":[["Azir",5,18,44,0,0,0,""],["Taliyah",5,13,46,0,0,0,""],["Orianna",4,14,36,0,0,0,""],["Ryze",4,13,38,0,0,0,""]]}},
 "canyon":{"2020":{"y":2020,"scope":"시즌","src":"https://gol.gg/players/player-stats/1909/season-S10/split-ALL/tournament-ALL/","rows":[["Nidalee",10,11,90.9,2020,0,0,""],["Trundle",7,16,75,0,0,0,""],["Graves",6,12,75,0,0,0,""],["LeeSin",5,16,62.5,0,0,0,""]]},"2024":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/1909/season-S14/split-ALL/tournament-ALL/","rows":[["Nidalee",9,18,88.9,2020,0,0,""],["Sejuani",7,20,75,0,0,0,""],["Maokai",7,19,84.2,0,0,0,""],["LeeSin",6,13,84.6,0,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1909/season-S16/split-ALL/tournament-ALL/","rows":[["LeeSin",8,15,93.3,0,0,0,""],["Skarner",7,12,91.7,0,0,0,""],["JarvanIV",6,16,75,0,0,0,""],["Nocturne",6,12,83.3,0,0,0,""],["Nidalee",5,2,50,2020,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1909/season-S16/split-ALL/tournament-ALL/","rows":[["LeeSin",8,15,93.3,0,0,0,""],["Skarner",7,12,91.7,0,0,0,""],["JarvanIV",6,16,75,0,0,0,""],["Nocturne",6,12,83.3,0,0,0,""],["Nidalee",5,2,50,2020,0,0,""]]}},
 "caps":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/802/season-S16/split-ALL/tournament-ALL/","rows":[["Orianna",7,13,92.3,0,0,0,""],["Ahri",6,15,60,0,0,0,""],["LeBlanc",5,10,70,0,0,0,""],["Akali",5,7,85.7,0,0,0,""]]}},
 "career":{"2027":{"y":2026,"scope":"시즌","src":"https://mid.gg/esports/players/career","rows":[["Karma",7,14,71.4,0,0,0,""],["Bard",7,17,64.7,0,0,0,""],["Lulu",6,20,50,0,0,0,""],["Milio",6,11,63.6,0,0,0,""]]}},
 "casting":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4925/season-S16/split-ALL/tournament-ALL/","rows":[["Jayce",6,18,50,0,0,0,""],["Rumble",5,14,35.7,0,0,0,""],["Gnar",5,13,38.5,0,0,0,""],["Ambessa",5,11,45.5,0,0,0,""]]}},
 "chovy":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1629/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,19,73.7,0,0,0,""],["Galio",7,18,83.3,0,0,0,""],["Anivia",6,15,73.3,0,0,0,""],["Syndra",6,8,87.5,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1629/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,19,73.7,0,0,0,""],["Galio",7,18,83.3,0,0,0,""],["Anivia",6,15,73.3,0,0,0,""],["Syndra",6,8,87.5,0,0,0,""]]}},
 "cloud":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5921/season-S16/split-ALL/tournament-ALL/","rows":[["Bard",6,26,61.5,0,0,0,""],["Neeko",6,13,69.2,0,0,0,""],["Lulu",6,12,75,0,0,0,""],["Poppy",6,11,81.8,0,0,0,""]]}},
 "clozer":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3195/season-S16/split-ALL/tournament-ALL/","rows":[["Ahri",7,14,64.3,0,0,0,""],["Cassiopeia",6,17,41.2,0,0,0,""],["Ryze",5,15,33.3,0,0,0,""],["Orianna",5,11,45.5,0,0,0,""]]}},
 "corejj":{"2017":{"y":2017,"scope":"시즌","src":"https://gol.gg/players/player-stats/257/season-S7/split-ALL/tournament-ALL/","rows":[["Rakan",8,8,75,2017,0,0,""],["Karma",7,19,73.7,0,0,0,""],["Lulu",7,14,78.6,0,0,0,""],["Zyra",6,24,75,0,0,0,""],["Braum",6,15,66.7,0,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/257/season-S16/split-ALL/tournament-ALL/","rows":[["Rakan",9,16,68.8,2017,0,0,""],["Seraphine",7,11,81.8,0,0,0,""],["Nami",6,10,80,0,0,0,""],["Neeko",5,11,63.6,0,0,0,""]]}},
 "crisp":{"2019":{"y":2019,"scope":"시즌","src":"https://gol.gg/players/player-stats/1169/season-S9/split-ALL/tournament-ALL/champion-ALL/","rows":[["Thresh",9,7,100,2019,0,0,""],["TahmKench",7,22,86.4,0,0,0,""],["Nautilus",6,17,76.5,0,0,0,""],["Lux",6,12,75,0,0,0,""],["Braum",5,12,75,0,0,0,""]]}},
 "crown":{"2017":{"y":2017,"scope":"시즌","src":"https://gol.gg/players/player-stats/451/season-S7/split-ALL/tournament-ALL/","rows":[["Taliyah",9,21,66.7,2017,0,0,""],["Syndra",7,18,83.3,0,0,0,""],["Orianna",6,22,68.2,0,0,0,""],["Ryze",5,17,52.9,0,0,0,""]]}},
 "cuvee":{"2017":{"y":2017,"scope":"시즌","src":"https://gol.gg/players/player-stats/216/season-S7/split-ALL/tournament-ALL/","rows":[["Gnar",8,12,58.3,2017,0,0,""],["Maokai",7,30,80,0,0,0,""],["Shen",6,9,88.9,0,0,0,""],["Kled",5,13,61.5,0,0,0,""],["ChoGath",5,8,87.5,0,0,0,""]]}},
 "cuzz":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/983/season-S16/split-ALL/tournament-ALL/","rows":[["Pantheon",6,21,47.6,0,0,0,""],["JarvanIV",6,12,66.7,0,0,0,""],["Nocturne",6,11,63.6,0,0,0,""],["Trundle",5,8,62.5,0,0,0,""]]}},
 "cyanide":{"2011":{"y":0,"scope":"","src":"","rows":[["JarvanIV",3,0,null,2011,0,0,""]]}},
 "dandy":{"2014":{"y":0,"scope":"","src":"","rows":[["Rengar",3,0,null,2014,0,0,""]]}},
 "deft":{"2022":{"y":2022,"scope":"시즌","src":"https://gol.gg/players/player-stats/44/season-S12/split-ALL/tournament-ALL/","rows":[["Caitlyn",8,6,66.7,2022,0,0,""],["Jinx",6,16,62.5,0,0,0,""],["Aphelios",5,20,35,0,0,0,""],["Zeri",5,13,53.8,0,0,0,""],["Kalista",5,9,66.7,0,0,0,""]]},"2027":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/44/season-S14/split-ALL/tournament-ALL/","rows":[["Kalista",6,15,73.3,0,0,0,""],["Senna",6,10,80,0,0,0,""],["Ezreal",5,14,57.1,0,0,0,""],["Caitlyn",5,3,66.7,2022,0,0,""],["Varus",4,8,50,0,0,0,""]]}},
 "delight":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3411/season-S16/split-ALL/tournament-ALL/","rows":[["Alistar",7,20,70,0,0,0,""],["Bard",7,19,73.7,0,0,0,""],["Milio",7,13,76.9,0,0,0,""],["Seraphine",6,15,66.7,0,0,0,""]]}},
 "deokdam":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2508/season-S16/split-ALL/tournament-ALL/","rows":[["Jhin",6,15,40,0,0,0,""],["Caitlyn",6,11,63.6,0,0,0,""],["Ziggs",6,11,54.5,0,0,0,""],["Ezreal",6,10,60,0,0,0,""]]}},
 "dire":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5961/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,18,72.2,0,0,0,""],["Ahri",7,14,92.9,0,0,0,""],["Aurora",6,14,71.4,0,0,0,""],["Akali",6,9,77.8,0,0,0,""]]}},
 "doinb":{"2019":{"y":2019,"scope":"시즌","src":"https://gol.gg/players/player-stats/470/season-S9/split-ALL/tournament-ALL/champion-ALL/","rows":[["Ryze",7,19,84.2,0,0,0,""],["Nautilus",7,10,70,0,2,1,"https://en.wikipedia.org/wiki/2019_League_of_Legends_World_Championship_final"],["Lissandra",5,8,75,0,0,0,""],["Cassiopeia",4,5,80,0,0,0,""],["Malphite",3,0,null,2019,0,1,""]]}},
 "doran":{"2023":{"y":2023,"scope":"시즌","src":"https://gol.gg/players/player-stats/1242/season-S13/split-ALL/tournament-ALL/","rows":[["KSante",7,23,78.3,0,0,0,""],["Jax",7,22,81.8,0,0,0,""],["Gnar",6,16,68.8,0,0,0,""],["Gragas",5,10,80,0,0,0,""]]},"2024":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/1242/season-S14/split-ALL/tournament-ALL/","rows":[["Jax",7,14,85.7,0,0,0,""],["Gnar",5,16,62.5,0,0,0,""],["KSante",5,16,62.5,0,0,0,""],["Rumble",5,11,72.7,0,0,0,""]]},"2025":{"y":2025,"scope":"시즌","src":"https://gol.gg/players/player-stats/1242/season-S15/split-ALL/tournament-ALL/","rows":[["Ambessa",8,17,52.9,2025,0,0,""],["Rumble",6,22,63.6,0,0,0,""],["Gwen",6,21,66.7,0,0,0,""],["Renekton",6,12,83.3,0,0,0,""],["Ornn",6,9,77.8,0,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1242/season-S16/split-ALL/tournament-ALL/","rows":[["Jayce",7,24,75,0,0,0,""],["Ambessa",7,23,52.2,2025,0,0,""],["Rumble",6,15,66.7,0,0,0,""],["Sion",6,14,71.4,0,0,0,""],["KSante",6,11,81.8,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1242/season-S16/split-ALL/tournament-ALL/","rows":[["Jayce",7,24,75,0,0,0,""],["Ambessa",7,23,52.2,2025,0,0,""],["Rumble",6,15,66.7,0,0,0,""],["Sion",6,14,71.4,0,0,0,""],["KSante",6,11,81.8,0,0,0,""]]}},
 "dudu":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3082/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",6,15,40,0,0,0,""],["KSante",6,11,54.5,0,0,0,""],["Yorick",6,10,60,0,0,0,""],["Ambessa",5,18,27.8,0,0,0,""]]}},
 "duke":{"2016":{"y":2016,"scope":"시즌","src":"https://gol.gg/players/player-stats/124/season-S6/split-ALL/tournament-ALL/champion-ALL/","rows":[["Ekko",9,19,68.4,2016,0,1,""],["Maokai",8,18,83.3,0,0,0,""],["Trundle",7,22,81.8,0,0,0,""],["Poppy",6,22,59.1,0,0,0,""]]}},
 "duro":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4259/season-S16/split-ALL/tournament-ALL/","rows":[["Seraphine",7,20,75,0,0,0,""],["Bard",6,14,78.6,0,0,0,""],["Rakan",6,13,76.9,0,0,0,""],["Neeko",5,10,80,0,0,0,""]]}},
 "eddie":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3245/season-S16/split-ALL/tournament-ALL/","rows":[["KaiSa",7,13,84.6,0,0,0,""],["Yunara",6,13,76.9,0,0,0,""],["Jhin",6,9,66.7,0,0,0,""],["Ezreal",5,15,53.3,0,0,0,""]]}},
 "elk":{"2023":{"y":2023,"scope":"시즌","src":"https://gol.gg/players/player-stats/2376/season-S13/split-ALL/tournament-ALL/","rows":[["Zeri",7,28,67.9,0,0,0,""],["Xayah",7,26,65.4,0,0,0,""],["Jinx",7,15,73.3,0,0,0,""],["Aphelios",6,38,63.2,0,0,0,""]]}},
 "faker":{"2013":{"y":2013,"scope":"시즌","src":"https://leaguerecords.com/players/faker/2013","rows":[["Zed",9,3,100,2013,2,0,"https://leaguerecords.com/players/faker/2013"],["Orianna",6,10,80,0,0,0,""],["Ahri",5,11,73,0,0,0,""],["Gragas",4,6,67,0,0,1,""],["Karthus",4,5,60,0,0,0,""]]},"2015":{"y":2015,"scope":"월즈","src":"https://gol.gg/players/player-stats/48/season-ALL/split-ALL/tournament-World%20Championship%202015/","rows":[["Ryze",8,5,100,2015,0,0,""],["Kassadin",4,2,100,0,0,0,""],["Zed",3,0,null,2013,1,0,"https://leaguerecords.com/players/faker/2013"]]},"2016":{"y":2016,"scope":"시즌","src":"https://gol.gg/players/player-stats/48/season-S6/split-ALL/tournament-ALL/","rows":[["Ryze",9,8,100,2015,0,0,""],["Zed",7,3,66.7,2013,1,0,"https://leaguerecords.com/players/faker/2013"],["Syndra",7,2,100,2016,0,0,""],["Azir",6,21,71.4,0,0,0,""],["Viktor",6,12,75,0,0,0,""],["Corki",5,8,87.5,0,0,0,""]]},"2023":{"y":2023,"scope":"시즌","src":"https://gol.gg/players/player-stats/48/season-S13/split-ALL/tournament-ALL/","rows":[["Orianna",8,6,83.3,2023,0,0,""],["Azir",6,34,70.6,0,0,0,""],["Annie",6,11,81.8,0,0,0,""],["Kassadin",5,7,85.7,0,0,0,""],["Ryze",2,0,null,2015,0,0,""],["Syndra",2,0,null,2016,0,0,""],["Zed",2,0,null,2013,0,0,""]]},"2024":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/48/season-S14/split-ALL/tournament-ALL/","rows":[["Orianna",10,17,94.1,2023,0,0,""],["Ahri",8,12,83.3,0,2,0,"https://www.leagueoflegends.com/en-gb/news/game-updates/patch-14-12-notes/"],["Yone",8,8,75,2024,0,0,""],["Azir",7,31,74.2,0,0,0,""],["Taliyah",7,24,70.8,0,0,0,""],["Sylas",7,6,66.7,2024,0,0,""],["Corki",5,31,51.6,0,0,0,""],["LeBlanc",4,2,0,0,2,0,"https://www.leagueoflegends.com/en-gb/news/game-updates/patch-14-12-notes/"],["Ryze",2,0,null,2015,0,0,""],["Syndra",2,0,null,2016,0,0,""],["Zed",2,0,null,2013,0,0,""]]},"2025":{"y":2025,"scope":"시즌","src":"https://gol.gg/players/player-stats/48/season-S15/split-ALL/tournament-ALL/","rows":[["Orianna",9,18,77.8,2023,0,0,""],["Galio",8,18,50,2025,0,0,""],["Ryze",8,18,61.1,2015,0,0,""],["Azir",7,16,81.3,0,0,0,""],["Taliyah",7,15,80,0,0,0,""],["Sylas",7,10,60,2024,0,0,""],["Viktor",6,25,64,0,0,0,""],["Ahri",6,10,50,0,1,0,"https://www.leagueoflegends.com/en-gb/news/game-updates/patch-14-12-notes/"],["Yone",5,3,0,2024,0,0,""],["Syndra",2,0,null,2016,0,0,""],["Zed",2,0,null,2013,0,0,""],["LeBlanc",1,0,null,0,1,0,"https://www.leagueoflegends.com/en-gb/news/game-updates/patch-14-12-notes/"]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/48/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",8,25,64,2015,0,0,""],["Orianna",8,18,66.7,2023,0,0,""],["Azir",7,16,81.3,0,0,0,""],["Galio",7,12,50,2025,0,0,""],["Sylas",7,5,80,2024,0,0,""],["Anivia",6,19,68.4,0,0,0,""],["Syndra",6,7,57.1,2016,0,0,""],["Yone",5,3,33.3,2024,0,0,""],["Ahri",4,5,40,0,1,0,"https://www.leagueoflegends.com/en-gb/news/game-updates/patch-14-12-notes/"],["Zed",2,0,null,2013,0,0,""],["LeBlanc",1,0,null,0,1,0,"https://www.leagueoflegends.com/en-gb/news/game-updates/patch-14-12-notes/"]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/48/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",8,25,64,2015,0,0,""],["Orianna",8,18,66.7,2023,0,0,""],["Azir",7,16,81.3,0,0,0,""],["Galio",7,12,50,2025,0,0,""],["Sylas",7,5,80,2024,0,0,""],["Anivia",6,19,68.4,0,0,0,""],["Syndra",6,7,57.1,2016,0,0,""],["Yone",5,3,33.3,2024,0,0,""],["Ahri",4,5,40,0,1,0,"https://www.leagueoflegends.com/en-gb/news/game-updates/patch-14-12-notes/"],["Zed",2,0,null,2013,0,0,""],["LeBlanc",1,0,null,0,1,0,"https://www.leagueoflegends.com/en-gb/news/game-updates/patch-14-12-notes/"]]}},
 "flandre":{"2021":{"y":2021,"scope":"시즌","src":"https://gol.gg/players/player-stats/341/season-S11/split-ALL/tournament-ALL/","rows":[["Graves",8,11,72.7,2021,0,1,""],["Jayce",6,19,73.7,0,0,0,""],["Renekton",6,15,73.3,0,0,0,""],["Sett",5,9,77.8,0,0,0,""]]}},
 "ghost":{"2020":{"y":2020,"scope":"시즌","src":"https://gol.gg/players/player-stats/717/season-S10/split-ALL/tournament-ALL/","rows":[["Jhin",9,6,100,2020,0,0,""],["Senna",7,16,81.3,0,0,0,""],["Ezreal",6,18,72.2,0,0,0,""],["Ashe",6,10,90,0,0,0,""],["Varus",6,6,100,0,0,0,""]]}},
 "gideon":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3327/season-S16/split-ALL/tournament-ALL/","rows":[["XinZhao",7,23,56.5,0,0,0,""],["LeeSin",6,17,41.2,0,0,0,""],["JarvanIV",6,15,46.7,0,0,0,""],["Trundle",6,7,85.7,0,0,0,""]]}},
 "gimgoon":{"2019":{"y":2019,"scope":"시즌","src":"https://gol.gg/players/player-stats/605/season-S9/split-ALL/tournament-ALL/","rows":[["Gangplank",10,22,81.8,2019,0,0,""],["Renekton",5,13,76.9,0,0,0,""],["Urgot",5,5,100,0,0,0,""],["Poppy",4,6,66.7,0,0,0,""]]}},
 "gumayusi":{"2023":{"y":2023,"scope":"시즌","src":"https://gol.gg/players/player-stats/3247/season-S13/split-ALL/tournament-ALL/","rows":[["Jinx",8,9,66.7,2023,0,0,""],["Xayah",7,27,70.4,0,0,0,""],["Varus",7,16,81.3,0,0,0,""],["Lucian",7,15,80,0,0,0,""],["Aphelios",6,21,52.4,0,0,0,""]]},"2024":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/3247/season-S14/split-ALL/tournament-ALL/","rows":[["Varus",10,19,78.9,2024,0,0,""],["Senna",7,28,75,0,0,0,""],["Kalista",7,23,69.6,0,0,0,""],["Caitlyn",6,11,81.8,0,0,0,""],["Jinx",5,2,50,2023,0,0,""]]},"2025":{"y":2025,"scope":"시즌","src":"https://gol.gg/players/player-stats/3247/season-S15/split-ALL/tournament-ALL/","rows":[["Varus",9,15,73.3,2024,0,0,""],["MissFortune",9,11,63.6,2025,0,0,""],["Jhin",7,22,72.7,0,0,0,""],["Xayah",7,18,77.8,0,0,0,""],["Sivir",7,12,83.3,0,0,0,""],["Jinx",6,4,50,2023,0,0,""],["Yunara",6,4,25,2025,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3247/season-S16/split-ALL/tournament-ALL/","rows":[["Ziggs",7,19,73.7,0,0,0,""],["Caitlyn",7,16,81.3,0,0,0,""],["MissFortune",7,13,61.5,2025,0,0,""],["Yunara",7,13,46.2,2025,0,0,""],["Varus",7,9,66.7,2024,0,0,""],["Ashe",6,17,70.6,0,0,0,""],["Lucian",6,14,71.4,0,0,0,""],["Jinx",2,0,null,2023,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3247/season-S16/split-ALL/tournament-ALL/","rows":[["Ziggs",7,19,73.7,0,0,0,""],["Caitlyn",7,16,81.3,0,0,0,""],["MissFortune",7,13,61.5,2025,0,0,""],["Yunara",7,13,46.2,2025,0,0,""],["Varus",7,9,66.7,2024,0,0,""],["Ashe",6,17,70.6,0,0,0,""],["Lucian",6,14,71.4,0,0,0,""],["Jinx",2,0,null,2023,0,0,""]]}},
 "haetae":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5920/season-S16/split-ALL/tournament-ALL/","rows":[["Ambessa",6,20,65,0,0,0,""],["Gnar",6,20,60,0,0,0,""],["Renekton",6,13,84.6,0,0,0,""],["Olaf",6,11,81.8,0,0,0,""]]}},
 "hans sama":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/732/season-S16/split-ALL/tournament-ALL/","rows":[["Ashe",7,14,85.7,0,0,0,""],["Sivir",7,10,100,0,0,0,""],["Yunara",6,19,63.2,0,0,0,""],["Ezreal",5,16,56.3,0,0,0,""]]}},
 "hizto":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5960/season-S16/split-ALL/tournament-ALL/","rows":[["Vi",7,13,84.6,0,0,0,""],["JarvanIV",6,19,63.2,0,0,0,""],["XinZhao",6,18,66.7,0,0,0,""],["LeeSin",5,14,57.1,0,0,0,""]]}},
 "hope":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1561/season-S16/split-ALL/tournament-ALL/","rows":[["Varus",8,21,81,0,0,0,""],["Ezreal",6,18,55.6,0,0,0,""],["Corki",6,17,58.8,0,0,0,""],["Ashe",5,14,50,0,0,0,""]]}},
 "imp":{"2014":{"y":2014,"scope":"월즈","src":"https://gol.gg/players/player-stats/84/season-ALL/split-ALL/tournament-World%20Championship%202014/","rows":[["Twitch",8,10,90,2014,0,0,""],["Corki",4,3,100,0,0,0,""],["Tristana",3,2,50,0,0,0,""]]}},
 "impact":{"2013":{"y":2013,"scope":"시즌","src":"https://leaguerecords.com/players/impact/2013","rows":[["Jax",8,8,88,2013,0,0,""],["Shen",5,11,73,0,0,0,""],["Kennen",5,9,78,0,0,0,""],["Renekton",5,5,100,0,0,0,""]]}},
 "jackeylove":{"2018":{"y":2018,"scope":"시즌","src":"https://gol.gg/players/player-stats/1267/season-S8/split-ALL/tournament-ALL/","rows":[["KaiSa",10,18,77.8,2018,0,0,""],["Varus",7,29,79.3,0,0,0,""],["Lucian",7,17,82.4,0,0,0,""],["Xayah",5,12,75,0,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1267/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",6,16,68.8,0,0,0,""],["Ashe",6,15,66.7,0,0,0,""],["Lucian",5,12,41.7,0,0,0,""],["Yunara",5,8,62.5,0,0,0,""],["KaiSa",2,0,null,2018,0,0,""]]}},
 "jiejie":{"2021":{"y":2021,"scope":"시즌","src":"https://gol.gg/players/player-stats/2324/season-S11/split-ALL/tournament-ALL/","rows":[["Udyr",8,17,88.2,0,0,0,""],["Olaf",7,14,85.7,0,0,0,""],["Viego",7,4,75,2021,0,0,""],["Diana",6,10,80,0,0,0,""],["Lillia",5,9,66.7,0,0,0,""]]}},
 "josedeodo":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1364/season-S16/split-ALL/tournament-ALL/","rows":[["Pantheon",7,14,78.6,0,0,0,""],["LeeSin",7,11,81.8,0,0,0,""],["Naafiri",7,9,88.9,0,0,0,""],["XinZhao",5,13,53.8,0,0,0,""]]}},
 "kael":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3323/season-S16/split-ALL/tournament-ALL/","rows":[["Neeko",7,17,70.6,0,0,0,""],["Bard",6,15,66.7,0,0,0,""],["Rell",6,11,72.7,0,0,0,""],["Karma",5,10,60,0,0,0,""]]}},
 "kanavi":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2360/season-S16/split-ALL/tournament-ALL/","rows":[["Vi",7,25,76,0,0,0,""],["Pantheon",6,17,64.7,0,0,0,""],["Naafiri",6,11,81.8,0,0,0,""],["JarvanIV",5,29,51.7,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2360/season-S16/split-ALL/tournament-ALL/","rows":[["Vi",7,25,76,0,0,0,""],["Pantheon",6,17,64.7,0,0,0,""],["Naafiri",6,11,81.8,0,0,0,""],["JarvanIV",5,29,51.7,0,0,0,""]]}},
 "kellin":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1971/season-S16/split-ALL/tournament-ALL/","rows":[["Lulu",7,15,60,0,0,0,""],["Milio",6,15,53.3,0,0,0,""],["Karma",6,13,53.8,0,0,0,""],["Seraphine",6,11,63.6,0,0,0,""]]}},
 "keria":{"2023":{"y":2023,"scope":"시즌","src":"https://gol.gg/players/player-stats/1258/season-S13/split-ALL/tournament-ALL/","rows":[["Bard",8,3,100,2023,0,0,""],["Nami",7,15,80,0,0,0,""],["Rakan",6,21,57.1,0,0,0,""],["RenataGlasc",6,7,85.7,0,0,0,""],["TahmKench",6,7,85.7,0,0,0,""],["Caitlyn",6,3,100,0,2,1,"https://www.esports.net/news/lol/caitlyn-support-in-the-lck-will-it-become-a-new-meta-pick/"],["Neeko",2,0,null,0,2,0,"https://leaguerecords.com/players/keria/champions"],["Varus",2,0,null,0,2,1,"https://dotesports.com/league-of-legends/news/every-lol-player-must-listen-to-t1-kerias-hilarious-varus-warning"]]},"2024":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/1258/season-S14/split-ALL/tournament-ALL/","rows":[["RenataGlasc",7,14,78.6,0,0,0,""],["TahmKench",7,12,83.3,0,0,0,""],["Bard",7,10,60,2023,0,0,""],["Pyke",7,3,100,2024,0,0,""],["Nami",6,11,72.7,0,0,0,""],["Neeko",6,7,85.7,0,0,0,""],["Alistar",5,13,61.5,0,0,0,""],["Caitlyn",1,0,null,0,1,1,"https://www.esports.net/news/lol/caitlyn-support-in-the-lck-will-it-become-a-new-meta-pick/"],["Varus",1,0,null,0,1,1,"https://dotesports.com/league-of-legends/news/every-lol-player-must-listen-to-t1-kerias-hilarious-varus-warning"]]},"2025":{"y":2025,"scope":"시즌","src":"https://gol.gg/players/player-stats/1258/season-S15/split-ALL/tournament-ALL/","rows":[["Bard",8,14,71.4,2023,0,0,""],["Poppy",7,17,70.6,0,0,0,""],["Rakan",6,22,63.6,0,0,0,""],["Neeko",6,18,55.6,0,0,0,""],["Alistar",6,16,68.8,0,0,0,""],["Pyke",5,3,33.3,2024,0,0,""],["Seraphine",3,0,null,2025,0,0,""],["Caitlyn",1,0,null,0,1,1,"https://www.esports.net/news/lol/caitlyn-support-in-the-lck-will-it-become-a-new-meta-pick/"],["Varus",1,0,null,0,1,1,"https://dotesports.com/league-of-legends/news/every-lol-player-must-listen-to-t1-kerias-hilarious-varus-warning"]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1258/season-S16/split-ALL/tournament-ALL/","rows":[["Bard",8,13,69.2,2023,0,0,""],["Seraphine",8,9,77.8,2025,0,0,""],["Milio",6,16,62.5,0,0,0,""],["Neeko",6,14,71.4,0,0,0,""],["RenataGlasc",6,12,75,0,0,0,""],["Pyke",6,6,50,2024,0,0,""],["Caitlyn",1,0,null,0,1,1,"https://www.esports.net/news/lol/caitlyn-support-in-the-lck-will-it-become-a-new-meta-pick/"],["Varus",1,0,null,0,1,1,"https://dotesports.com/league-of-legends/news/every-lol-player-must-listen-to-t1-kerias-hilarious-varus-warning"]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1258/season-S16/split-ALL/tournament-ALL/","rows":[["Bard",8,13,69.2,2023,0,0,""],["Seraphine",8,9,77.8,2025,0,0,""],["Milio",6,16,62.5,0,0,0,""],["Neeko",6,14,71.4,0,0,0,""],["RenataGlasc",6,12,75,0,0,0,""],["Pyke",6,6,50,2024,0,0,""],["Caitlyn",1,0,null,0,1,1,"https://www.esports.net/news/lol/caitlyn-support-in-the-lck-will-it-become-a-new-meta-pick/"],["Varus",1,0,null,0,1,1,"https://dotesports.com/league-of-legends/news/every-lol-player-must-listen-to-t1-kerias-hilarious-varus-warning"]]}},
 "kiin":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1115/season-S16/split-ALL/tournament-ALL/","rows":[["Sion",7,13,92.3,0,0,0,""],["Ambessa",6,20,75,0,0,0,""],["Olaf",6,10,100,0,0,0,""],["Renekton",5,9,77.8,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1115/season-S16/split-ALL/tournament-ALL/","rows":[["Sion",7,13,92.3,0,0,0,""],["Ambessa",6,20,75,0,0,0,""],["Olaf",6,10,100,0,0,0,""],["Renekton",5,9,77.8,0,0,0,""]]}},
 "kingen":{"2022":{"y":2022,"scope":"시즌","src":"https://gol.gg/players/player-stats/1229/season-S12/split-ALL/tournament-ALL/","rows":[["Aatrox",10,16,68.8,2022,0,0,""],["Gnar",6,18,50,0,0,0,""],["Gragas",6,12,66.7,0,0,0,""],["Ornn",6,11,63.6,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1229/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",6,16,50,0,0,0,""],["Gnar",6,15,53.3,0,0,0,""],["Sion",5,16,25,0,0,0,""],["Ambessa",5,14,35.7,0,0,0,""],["Aatrox",2,0,null,2022,0,0,""]]}},
 "knight":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1270/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",8,22,86.4,0,0,0,""],["Orianna",8,21,90.5,0,0,0,""],["Syndra",6,14,78.6,0,0,0,""],["Annie",6,12,83.3,0,0,0,""],["Ahri",5,12,58.3,0,0,0,""]]}},
 "labrov":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2887/season-S16/split-ALL/tournament-ALL/","rows":[["Lulu",6,19,68.4,0,0,0,""],["Bard",6,12,75,0,0,0,""],["Alistar",6,11,81.8,0,0,0,""],["Seraphine",6,11,81.8,0,0,0,""]]}},
 "lamia":{"2011":{"y":0,"scope":"","src":"","rows":[["Corki",3,0,null,2011,0,0,""]]}},
 "lehends":{"2024":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/738/season-S14/split-ALL/tournament-ALL/","rows":[["Nautilus",6,24,75,0,0,0,""],["Leona",6,16,81.3,0,0,0,""],["Alistar",6,13,84.6,0,0,0,""],["Nami",6,10,90,0,0,0,""],["Singed",1,0,null,0,1,1,"https://www.invenglobal.com/articles/16230/singed-support-the-off-meta-support-pick-only-geng-lehends-can-play"]]}},
 "lilballz":{"2012":{"y":2012,"scope":"월즈","src":"https://draftcup.lol/worlds/players/lilballz","rows":[["DrMundo",8,5,100,2012,0,0,""],["Maokai",3,2,50,0,0,0,""]]}},
 "looper":{"2014":{"y":2014,"scope":"월즈","src":"https://gol.gg/players/player-stats/81/season-ALL/split-ALL/tournament-World%20Championship%202014/","rows":[["Singed",6,2,50,2014,0,0,""],["Maokai",5,4,100,0,0,0,""],["Kayle",4,2,100,0,0,0,""],["Rumble",4,2,100,0,0,0,""],["Ryze",3,2,100,0,0,1,""]]}},
 "lucid":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3895/season-S16/split-ALL/tournament-ALL/","rows":[["JarvanIV",7,36,69.4,0,0,0,""],["MonkeyKing",7,15,73.3,0,0,0,""],["XinZhao",6,26,57.7,0,0,0,""],["LeeSin",6,18,61.1,0,0,0,""]]}},
 "lwx":{"2019":{"y":2019,"scope":"시즌","src":"https://gol.gg/players/player-stats/806/season-S9/split-ALL/tournament-ALL/","rows":[["Vayne",8,4,100,2019,0,0,""],["KaiSa",7,32,78.1,0,0,0,""],["Varus",7,17,88.2,0,0,0,""],["Lucian",6,20,70,0,0,0,""],["Kalista",5,9,66.7,0,0,0,""]]}},
 "marin":{"2015":{"y":2015,"scope":"월즈","src":"https://gol.gg/players/player-stats/96/season-ALL/split-ALL/tournament-World%20Championship%202015/","rows":[["Renekton",7,3,100,2015,0,0,""],["Fiora",4,5,100,0,0,0,""],["Rumble",4,5,80,0,0,0,""],["Darius",3,2,100,0,0,0,""]]}},
 "mata":{"2014":{"y":2014,"scope":"월즈","src":"https://gol.gg/players/player-stats/85/season-ALL/split-ALL/tournament-World%20Championship%202014/","rows":[["Thresh",7,5,80,2014,0,0,""],["Janna",5,8,100,0,0,0,""],["Morgana",3,2,50,0,0,0,""]]}},
 "meiko":{"2021":{"y":2021,"scope":"시즌","src":"https://gol.gg/players/player-stats/386/season-S11/split-ALL/tournament-ALL/","rows":[["Leona",7,20,75,0,0,0,""],["Yuumi",7,4,50,2021,0,0,""],["Alistar",6,22,68.2,0,0,0,""],["Rell",6,14,71.4,0,0,0,""],["Thresh",6,14,78.6,0,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/386/season-S16/split-ALL/tournament-ALL/","rows":[["Lulu",7,18,66.7,0,0,0,""],["Seraphine",6,13,61.5,0,0,0,""],["Bard",5,10,60,0,0,0,""],["Karma",5,8,62.5,0,0,0,""],["Yuumi",5,2,50,2021,0,0,""]]}},
 "mellisan":{"2011":{"y":2011,"scope":"월즈","src":"https://draftcup.lol/worlds/players/mellisan","rows":[["Janna",8,6,83.3,2011,0,0,""],["Sona",5,3,100,0,0,0,""],["Taric",2,2,0,0,0,0,""]]}},
 "ming":{"2021":{"y":2021,"scope":"시즌","src":"https://gol.gg/players/player-stats/804/season-S11/split-ALL/tournament-ALL/","rows":[["Nautilus",7,31,80.6,0,0,0,""],["Alistar",6,25,68,0,0,0,""],["Rell",6,16,68.8,0,0,0,""],["Leona",5,23,52.2,0,0,0,""]]}},
 "missing":{"2023":{"y":2023,"scope":"시즌","src":"https://gol.gg/players/player-stats/1647/season-S13/split-ALL/tournament-ALL/","rows":[["Rakan",8,34,91.2,0,0,0,""],["RenataGlasc",6,7,100,0,0,0,""],["Lulu",5,15,60,0,0,0,""],["Thresh",5,6,100,0,0,0,""]]}},
 "mistake":{"2012":{"y":2012,"scope":"월즈","src":"https://draftcup.lol/worlds/players/mistake","rows":[["NunuWillump",7,3,100,2012,0,1,""],["Sona",4,2,100,0,0,0,""],["Taric",3,2,50,0,0,0,""]]}},
 "morgan":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2545/season-S16/split-ALL/tournament-ALL/","rows":[["Ornn",7,12,91.7,0,0,0,""],["Rumble",5,15,53.3,0,0,0,""],["Renekton",5,13,61.5,0,0,0,""],["Ambessa",5,10,70,0,0,0,""]]}},
 "namgung":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5382/season-S16/split-ALL/tournament-ALL/","rows":[["Neeko",7,20,50,0,0,0,""],["Milio",5,11,36.4,0,0,0,""],["Nautilus",5,9,44.4,0,0,0,""],["RenataGlasc",5,5,80,0,0,0,""]]}},
 "ning":{"2018":{"y":2018,"scope":"시즌","src":"https://gol.gg/players/player-stats/1056/season-S8/split-ALL/tournament-ALL/","rows":[["Camille",9,15,86.7,2018,0,1,""],["Sejuani",6,17,70.6,0,0,0,""],["JarvanIV",6,9,88.9,0,0,0,""],["Zac",6,9,88.9,0,0,0,""]]}},
 "noah":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3320/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",6,11,54.5,0,0,0,""],["KaiSa",6,6,83.3,0,0,0,""],["Ashe",5,7,57.1,0,0,0,""],["Varus",5,6,66.7,0,0,0,""]]}},
 "nuguri":{"2020":{"y":2020,"scope":"시즌","src":"https://gol.gg/players/player-stats/1249/season-S10/split-ALL/tournament-ALL/","rows":[["Kennen",9,15,80,2020,0,0,""],["Jayce",7,18,77.8,0,0,0,""],["Camille",6,11,81.8,0,0,0,""],["Renekton",6,8,100,0,0,0,""]]}},
 "on":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3353/season-S16/split-ALL/tournament-ALL/","rows":[["Seraphine",7,22,86.4,0,0,0,""],["Lulu",7,17,76.5,0,0,0,""],["Bard",6,27,63,0,0,0,""],["Alistar",6,23,65.2,0,0,0,""]]}},
 "oner":{"2023":{"y":2023,"scope":"시즌","src":"https://gol.gg/players/player-stats/3741/season-S13/split-ALL/tournament-ALL/","rows":[["LeeSin",9,14,64.3,2023,0,0,""],["Sejuani",7,26,69.2,0,0,0,""],["Vi",6,19,63.2,0,0,0,""],["MonkeyKing",5,12,66.7,0,0,0,""]]},"2024":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/3741/season-S14/split-ALL/tournament-ALL/","rows":[["Vi",10,23,73.9,2024,0,0,""],["Sejuani",7,30,66.7,0,0,0,""],["Poppy",7,14,78.6,0,0,0,""],["XinZhao",7,14,78.6,0,0,0,""],["LeeSin",6,12,33.3,2023,0,0,""]]},"2025":{"y":2025,"scope":"시즌","src":"https://gol.gg/players/player-stats/3741/season-S15/split-ALL/tournament-ALL/","rows":[["XinZhao",10,30,76.7,2025,0,0,""],["Nocturne",7,17,82.4,0,0,0,""],["Pantheon",7,17,70.6,0,0,0,""],["LeeSin",7,7,71.4,2023,0,0,""],["MonkeyKing",6,15,66.7,0,0,0,""],["Vi",6,10,40,2024,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3741/season-S16/split-ALL/tournament-ALL/","rows":[["Vi",10,27,88.9,2024,0,0,""],["XinZhao",9,29,75.9,2025,0,0,""],["LeeSin",8,16,68.8,2023,0,0,""],["JarvanIV",6,22,59.1,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3741/season-S16/split-ALL/tournament-ALL/","rows":[["Vi",10,27,88.9,2024,0,0,""],["XinZhao",9,29,75.9,2025,0,0,""],["LeeSin",8,16,68.8,2023,0,0,""],["JarvanIV",6,22,59.1,0,0,0,""]]}},
 "pawn":{"2014":{"y":2014,"scope":"월즈","src":"https://gol.gg/players/player-stats/83/season-ALL/split-ALL/tournament-World%20Championship%202014/","rows":[["Talon",7,2,100,2014,0,1,""],["Jayce",5,4,100,0,0,0,""],["Fizz",4,4,75,0,0,0,""],["Yasuo",4,2,100,0,0,0,""]]}},
 "peanut":{"2024":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/392/season-S14/split-ALL/tournament-ALL/champion-ALL/","rows":[["Maokai",8,19,94.7,0,0,0,""],["Sejuani",7,29,75.9,0,0,0,""],["Vi",6,21,61.9,0,0,0,""],["Poppy",6,15,66.7,0,0,0,""]]}},
 "perfect":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5122/season-S16/split-ALL/tournament-ALL/","rows":[["Zaahen",7,10,90,0,0,0,""],["Gnar",6,9,77.8,0,0,0,""],["Jayce",5,15,40,0,0,0,""],["KSante",5,14,42.9,0,0,0,""]]}},
 "peyz":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4247/season-S16/split-ALL/tournament-ALL/","rows":[["Jhin",7,21,71.4,0,0,0,""],["Lucian",6,17,58.8,0,0,0,""],["Caitlyn",6,16,68.8,0,0,0,""],["Ashe",6,12,75,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4247/season-S16/split-ALL/tournament-ALL/","rows":[["Jhin",7,21,71.4,0,0,0,""],["Lucian",6,17,58.8,0,0,0,""],["Caitlyn",6,16,68.8,0,0,0,""],["Ashe",6,12,75,0,0,0,""]]}},
 "piglet":{"2013":{"y":0,"scope":"","src":"","rows":[["Vayne",3,0,null,2013,0,0,""]]}},
 "poohmandu":{"2013":{"y":2013,"scope":"월즈","src":"https://draftcup.lol/worlds/players/poohmandu","rows":[["Zyra",8,10,80,2013,0,0,""],["Thresh",4,3,100,0,0,0,""],["Sona",4,2,100,0,0,0,""],["Nami",3,2,50,0,0,0,""]]}},
 "pun":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2799/season-S16/split-ALL/tournament-ALL/","rows":[["Olaf",5,9,77.8,0,0,0,""],["Rumble",5,9,66.7,0,0,0,""],["Volibear",5,9,66.7,0,0,0,""],["Yorick",5,5,100,0,0,0,""]]}},
 "pyosik":{"2022":{"y":2022,"scope":"시즌","src":"https://gol.gg/players/player-stats/2664/season-S12/split-ALL/tournament-ALL/champion-ALL/","rows":[["Kindred",9,6,100,2022,0,0,""],["LeeSin",6,22,54.5,0,0,0,""],["Viego",6,22,59.1,0,0,0,""],["XinZhao",5,13,46.2,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2664/season-S16/split-ALL/tournament-ALL/","rows":[["MonkeyKing",6,13,38.5,0,0,0,""],["LeeSin",6,12,50,0,0,0,""],["Naafiri",5,6,33.3,0,0,0,""],["JarvanIV",4,10,10,0,0,0,""],["Kindred",2,0,null,2022,0,0,""]]}},
 "quantum":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5394/season-S16/split-ALL/tournament-ALL/","rows":[["Neeko",7,14,71.4,0,0,0,""],["Lulu",6,20,35,0,0,0,""],["Milio",5,11,54.5,0,0,0,""],["Karma",5,8,62.5,0,0,0,""]]}},
 "quid":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4246/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",8,18,83.3,0,0,0,""],["Orianna",6,13,69.2,0,0,0,""],["Yone",5,11,63.6,0,0,0,""],["Ahri",5,8,62.5,0,0,0,""]]}},
 "raptor":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4233/season-S16/split-ALL/tournament-ALL/","rows":[["Pantheon",7,20,60,0,0,0,""],["LeeSin",7,16,68.8,0,0,0,""],["JarvanIV",6,22,40.9,0,0,0,""],["XinZhao",5,17,35.3,0,0,0,""]]}},
 "roamer":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3436/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",6,18,38.9,0,0,0,""],["Aurora",6,11,54.5,0,0,0,""],["Cassiopeia",6,7,85.7,0,0,0,""],["Ahri",6,6,66.7,0,0,0,""]]}},
 "rookie":{"2018":{"y":2018,"scope":"시즌","src":"https://gol.gg/players/player-stats/109/season-S8/split-ALL/tournament-ALL/","rows":[["LeBlanc",8,8,75,2018,0,0,""],["Orianna",7,20,80,0,0,0,""],["Ryze",6,14,78.6,0,0,0,""],["Galio",6,12,83.3,0,0,0,""],["Zoe",6,11,81.8,0,0,0,""]]}},
 "ruler":{"2017":{"y":2017,"scope":"시즌","src":"https://gol.gg/players/player-stats/685/season-S7/split-ALL/tournament-ALL/","rows":[["Xayah",9,6,100,2017,0,0,""],["Jhin",7,17,82.4,0,0,0,""],["Varus",6,29,72.4,0,0,0,""],["Ezreal",6,13,84.6,0,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/685/season-S16/split-ALL/tournament-ALL/","rows":[["Jhin",7,22,77.3,0,0,0,""],["Ezreal",6,19,68.4,0,0,0,""],["Yunara",6,16,68.8,0,0,0,""],["Ashe",6,15,73.3,0,0,0,""],["Xayah",6,6,50,2017,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/685/season-S16/split-ALL/tournament-ALL/","rows":[["Jhin",7,22,77.3,0,0,0,""],["Ezreal",6,19,68.4,0,0,0,""],["Yunara",6,16,68.8,0,0,0,""],["Ashe",6,15,73.3,0,0,0,""],["Xayah",6,6,50,2017,0,0,""]]}},
 "scout":{"2021":{"y":2021,"scope":"시즌","src":"https://gol.gg/players/player-stats/610/season-S11/split-ALL/tournament-ALL/","rows":[["Orianna",8,18,83.3,0,0,0,""],["Sylas",7,14,85.7,0,0,0,""],["Zoe",7,6,66.7,2021,0,0,""],["Ryze",5,13,61.5,0,0,0,""],["LeBlanc",5,11,72.7,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/610/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",6,18,50,0,0,0,""],["Orianna",6,12,58.3,0,0,0,""],["Azir",5,14,42.9,0,0,0,""],["Syndra",5,11,45.5,0,0,0,""],["Zoe",2,0,null,2021,0,0,""]]}},
 "shanks":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3344/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,23,65.2,0,0,0,""],["Azir",7,18,66.7,0,0,0,""],["Orianna",6,14,57.1,0,0,0,""],["Annie",6,13,69.2,0,0,0,""]]}},
 "sharvel":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5391/season-S16/split-ALL/tournament-ALL/","rows":[["LeeSin",6,15,60,0,0,0,""],["Vi",6,9,88.9,0,0,0,""],["MonkeyKing",6,7,85.7,0,0,0,""],["Pantheon",5,14,57.1,0,0,0,""]]}},
 "showmaker":{"2020":{"y":2020,"scope":"시즌","src":"https://gol.gg/players/player-stats/1250/season-S10/split-ALL/tournament-ALL/","rows":[["TwistedFate",10,13,92.3,2020,0,0,""],["Zoe",7,23,69.6,0,0,0,""],["Syndra",7,16,75,0,0,0,""],["Kassadin",6,7,85.7,0,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1250/season-S16/split-ALL/tournament-ALL/","rows":[["Viktor",7,20,65,0,0,0,""],["Ahri",7,14,71.4,0,0,0,""],["Cassiopeia",7,14,85.7,0,0,0,""],["TwistedFate",7,11,54.5,2020,0,0,""],["Ryze",6,20,55,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1250/season-S16/split-ALL/tournament-ALL/","rows":[["Viktor",7,20,65,0,0,0,""],["Ahri",7,14,71.4,0,0,0,""],["Cassiopeia",7,14,85.7,0,0,0,""],["TwistedFate",7,11,54.5,2020,0,0,""],["Ryze",6,20,55,0,0,0,""]]}},
 "shushei":{"2011":{"y":2011,"scope":"월즈","src":"https://draftcup.lol/worlds/players/shushei","rows":[["Gragas",8,2,100,2011,0,0,""],["Anivia",4,2,100,0,0,0,""]]}},
 "siwoo":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5392/season-S16/split-ALL/tournament-ALL/","rows":[["KSante",7,25,72,0,0,0,""],["Gnar",7,16,81.3,0,0,0,""],["Jayce",5,21,42.9,0,0,0,""],["Sion",5,12,50,0,0,0,""]]}},
 "skewmond":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4946/season-S16/split-ALL/tournament-ALL/","rows":[["XinZhao",7,22,72.7,0,0,0,""],["JarvanIV",7,17,70.6,0,0,0,""],["Pantheon",6,15,66.7,0,0,0,""],["Skarner",6,12,75,0,0,0,""]]}},
 "smash":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4940/season-S16/split-ALL/tournament-ALL/","rows":[["Lucian",7,21,71.4,0,0,0,""],["Yunara",6,19,52.6,0,0,0,""],["Jhin",6,17,52.9,0,0,0,""],["Caitlyn",6,14,64.3,0,0,0,""]]}},
 "stanley":{"2012":{"y":2012,"scope":"월즈","src":"https://draftcup.lol/worlds/players/stanley","rows":[["Shen",7,4,75,2012,0,0,""],["Nidalee",4,2,100,0,0,1,""]]}},
 "taeyoon":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3424/season-S16/split-ALL/tournament-ALL/","rows":[["Yunara",7,22,59.1,0,0,0,""],["Jhin",6,12,50,0,0,0,""],["KaiSa",6,8,75,0,0,0,""],["Caitlyn",5,15,46.7,0,0,0,""]]}},
 "tarzan":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1226/season-S16/split-ALL/tournament-ALL/","rows":[["Naafiri",7,20,60,0,0,0,""],["Pantheon",7,20,60,0,0,0,""],["JarvanIV",6,17,58.8,0,0,0,""],["Qiyana",6,14,64.3,0,0,0,""]]}},
 "teddy":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/799/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",7,27,48.1,0,0,0,""],["Corki",7,14,64.3,0,0,0,""],["Caitlyn",5,11,45.5,0,0,0,""],["Kalista",5,5,80,0,0,0,""]]}},
 "thanatos":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3434/season-S16/split-ALL/tournament-ALL/","rows":[["Gnar",7,14,78.6,0,0,0,""],["Renekton",5,18,44.4,0,0,0,""],["KSante",5,17,47.1,0,0,0,""],["Rumble",5,16,50,0,0,0,""]]}},
 "theshy":{"2018":{"y":2018,"scope":"시즌","src":"https://gol.gg/players/player-stats/1075/season-S8/split-ALL/tournament-ALL/","rows":[["Fiora",6,4,50,2018,0,0,""],["Gnar",5,11,90.9,0,0,0,""],["Jayce",5,9,100,0,0,0,""],["Gangplank",5,8,87.5,0,0,0,""],["Sion",5,6,100,0,0,0,""]]}},
 "tian":{"2019":{"y":2019,"scope":"시즌","src":"https://gol.gg/players/player-stats/1269/season-S9/split-ALL/tournament-ALL/","rows":[["LeeSin",8,15,66.7,2019,0,0,""],["Gragas",7,20,90,0,0,0,""],["Elise",6,14,78.6,0,0,0,""],["RekSai",5,7,85.7,0,0,0,""]]}},
 "toyz":{"2012":{"y":2012,"scope":"월즈","src":"https://draftcup.lol/worlds/players/toyz","rows":[["Orianna",8,4,100,2012,0,0,""],["Anivia",4,3,66.7,0,0,0,""],["Karthus",3,2,50,0,0,0,""]]}},
 "vicla":{"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3326/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",6,19,47.4,0,0,0,""],["Ahri",6,13,61.5,0,0,0,""],["Annie",6,10,70,0,0,0,""],["Cassiopeia",6,6,100,0,0,0,""]]}},
 "vincenzo":{"2027":{"y":2025,"scope":"시즌","src":"https://gol.gg/players/player-stats/4942/season-S15/split-ALL/tournament-ALL/","rows":[["MonkeyKing",6,14,78.6,0,0,0,""],["Vi",5,16,62.5,0,0,0,""],["XinZhao",5,15,60,0,0,0,""],["Lillia",5,9,77.8,0,0,0,""]]}},
 "viper":{"2021":{"y":2021,"scope":"시즌","src":"https://gol.gg/players/player-stats/1228/season-S11/split-ALL/tournament-ALL/","rows":[["Aphelios",9,17,64.7,2021,0,0,""],["KaiSa",7,21,76.2,0,0,0,""],["Ezreal",7,14,78.6,0,0,0,""],["Xayah",6,9,88.9,0,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1228/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",8,32,81.3,0,0,0,""],["Ashe",8,21,85.7,0,0,0,""],["Yunara",6,18,66.7,0,0,0,""],["Xayah",6,10,90,0,0,0,""],["Aphelios",5,3,33.3,2021,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1228/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",8,32,81.3,0,0,0,""],["Ashe",8,21,85.7,0,0,0,""],["Yunara",6,18,66.7,0,0,0,""],["Xayah",6,10,90,0,0,0,""],["Aphelios",5,3,33.3,2021,0,0,""]]}},
 "wolf":{"2015":{"y":2015,"scope":"월즈","src":"https://gol.gg/players/player-stats/101/season-ALL/split-ALL/tournament-World%20Championship%202015/","rows":[["Alistar",8,7,85.7,2015,0,0,""],["Shen",4,3,100,0,0,0,""],["TahmKench",4,3,100,0,0,0,""]]},"2016":{"y":2016,"scope":"시즌","src":"https://gol.gg/players/player-stats/101/season-S6/split-ALL/tournament-ALL/","rows":[["Nami",10,18,72.2,2016,0,0,""],["Alistar",9,34,73.5,2015,0,0,""],["Braum",6,23,65.2,0,0,0,""],["TahmKench",5,15,60,0,0,0,""]]}},
 "xiaohu":{"2022":{"y":2022,"scope":"시즌","src":"https://gol.gg/players/player-stats/347/season-S12/split-ALL/tournament-ALL/","rows":[["Lissandra",7,17,82.4,0,0,0,""],["Taliyah",7,14,85.7,0,0,0,""],["Galio",7,12,83.3,0,0,0,""],["Ahri",6,20,60,0,0,0,""]]}},
 "xpeke":{"2011":{"y":0,"scope":"","src":"","rows":[["Karthus",3,0,null,2011,0,0,""]]}},
 "xun":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3330/season-S16/split-ALL/tournament-ALL/","rows":[["JarvanIV",7,26,73.1,0,0,0,""],["Naafiri",7,22,72.7,0,0,0,""],["LeeSin",7,18,83.3,0,0,0,""],["Pantheon",6,29,72.4,0,0,0,""]]}},
 "yeon":{"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3537/season-S16/split-ALL/tournament-ALL/","rows":[["Ashe",7,12,83.3,0,0,0,""],["Lucian",6,12,83.3,0,0,0,""],["Xayah",6,12,75,0,0,0,""],["Ezreal",5,12,58.3,0,0,0,""]]}},
 "zeka":{"2022":{"y":2022,"scope":"시즌","src":"https://gol.gg/players/player-stats/2906/season-S12/split-ALL/tournament-ALL/","rows":[["Akali",10,18,72.2,2022,0,0,""],["Sylas",7,17,76.5,0,0,0,""],["Ahri",6,19,52.6,0,0,0,""],["Azir",6,19,52.6,0,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2906/season-S16/split-ALL/tournament-ALL/","rows":[["Akali",8,8,75,2022,0,0,""],["Orianna",7,16,68.8,0,0,0,""],["Ryze",6,20,65,0,0,0,""],["Ahri",6,16,62.5,0,0,0,""],["Aurora",6,16,62.5,0,0,0,""],["Sylas",4,5,60,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2906/season-S16/split-ALL/tournament-ALL/","rows":[["Akali",8,8,75,2022,0,0,""],["Orianna",7,16,68.8,0,0,0,""],["Ryze",6,20,65,0,0,0,""],["Ahri",6,16,62.5,0,0,0,""],["Aurora",6,16,62.5,0,0,0,""],["Sylas",4,5,60,0,0,0,""]]}},
 "zeus":{"2023":{"y":2023,"scope":"시즌","src":"https://gol.gg/players/player-stats/3658/season-S13/split-ALL/tournament-ALL/","rows":[["Jayce",9,12,83.3,2023,0,0,""],["Gnar",7,24,75,0,0,0,""],["Aatrox",6,17,70.6,0,0,0,""],["Sion",6,11,72.7,0,0,0,""]]},"2024":{"y":2024,"scope":"시즌","src":"https://gol.gg/players/player-stats/3658/season-S14/split-ALL/tournament-ALL/","rows":[["Gnar",8,14,57.1,2024,0,0,""],["Aatrox",7,19,73.7,0,0,0,""],["KSante",6,31,67.7,0,0,0,""],["Camille",6,11,90.9,0,0,0,""],["Rumble",6,11,90.9,0,0,0,""],["Jayce",5,5,20,2023,0,0,""]]},"2026":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3658/season-S16/split-ALL/tournament-ALL/","rows":[["Jayce",10,17,94.1,2023,0,0,""],["Gnar",8,18,66.7,2024,0,0,""],["Sion",7,10,80,0,0,0,""],["Ambessa",6,18,61.1,0,0,0,""]]},"2027":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3658/season-S16/split-ALL/tournament-ALL/","rows":[["Jayce",10,17,94.1,2023,0,0,""],["Gnar",8,18,66.7,2024,0,0,""],["Sion",7,10,80,0,0,0,""],["Ambessa",6,18,61.1,0,0,0,""]]}}
};
const FM_PLAYER_PORTRAITS={
  "369":[["https://static.lolesports.com/players/1768347704727_369.png",2026,"Top Esports"]],
  "1xn":[["https://static.lolesports.com/players/1768347726528_1xn.png",2026,"LNG Esports"]],
  "about":[["https://static.lolesports.com/players/1768347747815_about.png",2026,"Team WE"]],
  "aiming":[["https://static.lolesports.com/players/1769088886678_LCK_KT_Aiming_F.PNG",2026,"KIWOOM DRX"]],
  "ambition":[["https://cdnportal.mobalytics.gg/production/2017/10/ambition-ssg-league-of-legends-worlds2017-1200x675.jpg",2017,"Samsung Galaxy"]],
  "andil":[["https://static.lolesports.com/players/1769090483396_LCK_DRX_Andil_F.PNG",2026,"KIWOOM DRX"]],
  "artemis":[["https://static.lolesports.com/players/1769231486961_Artemis.png",2026,"GAM Esports"]],
  "assum":[["https://static.lolesports.com/players/1768347811166_assum.png",2026,"Invictus Gaming"]],
  "bang":[["https://i0.wp.com/riot-web-cdn.s3-us-west-1.amazonaws.com/lolesports/s3fs-public/styles/featured_top_right/public/SKT-Bang-2015lck.jpg",2015,"SK Telecom T1"]],
  "baolan":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/3/39/IG_Baolan_2019_WC.png/revision/latest/scale-to-width-down/320?cb=20191011112635",2019,"Invictus Gaming"]],
  "bdd":[["https://static.lolesports.com/players/1769088894551_LCK_KT_Bdd_F.PNG",2026,"KT Rolster"]],
  "bebe":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/1/11/TPA_bebe_2014_WCS.png/revision/latest/scale-to-width-down/320?cb=20250410162654",2014,"Taipei Assassins"]],
  "bengi":[["https://cdn.mos.cms.futurecdn.net/de7fde12558c0a660a76088a18fa2046.jpg",0,"SK Telecom T1"]],
  "berserker":[["https://static.lolesports.com/players/1769752644164_berserker.png",2026,"LYON"]],
  "beryl":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/1/17/DRX_BeryL_2022_Split_2.png/revision/latest/scale-to-width-down/320?cb=20220619002148",2022,"DRX"]],
  "bie":[["https://static.lolesports.com/players/1775221988811_Bie.png",2026,"Team Secret Whales"]],
  "bin":[["https://static.lolesports.com/players/1768347827679_bin.png",2026,"Bilibili Gaming"]],
  "blaber":[["https://static.lolesports.com/players/1769149391904_AME_LCS26S1_C9_BLABER.png",2026,"Cloud9"]],
  "bluffing":[["https://static.lolesports.com/players/1769086484481_image6-2026-01-22T135420.093.png",2026,"Hanwha Life Esports"]],
  "breathe":[["https://static.lolesports.com/players/1775225499864_breathe.png",2026,"Anyone's Legend"]],
  "brokenblade":[["https://static.lolesports.com/players/1768550002850_BrokenBlade-01.png",2026,"G2 Esports"]],
  "burdol":[["https://static.lolesports.com/players/1775225525681_burdol.png",2026,"LGD Gaming"]],
  "calix":[["https://static.lolesports.com/players/1769088332489_LCK_NS_Calix_F.png",2026,"Nongshim RedForce"]],
  "canyon":[["https://static.lolesports.com/players/1778842984822_LCK_GEN_Canyon_F.PNG",2026,"Gen.G"],["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/3/38/GEN_Canyon_2024_Split_1.png/revision/latest/scale-to-width-down/320?cb=20240305182159",2024,"Gen.G"]],
  "caps":[["https://static.lolesports.com/players/1768549998426_Caps-01.png",2026,"G2 Esports"]],
  "career":[["https://static.lolesports.com/players/1778842708132_LCK_DK_Career_F.PNG",2026,"DWG KIA"]],
  "chovy":[["https://static.lolesports.com/players/1778842975847_LCK_GEN_Chovy_F.png",2026,"Gen.G"]],
  "citrus":[["https://static.lolesports.com/players/1769232495781_Citrus.png",2026,"DetonatioN FocusMe"]],
  "clear":[["https://static.lolesports.com/players/1769091426725_LCK_BFX_Clear_F.png",2026,"BNK FEARX"]],
  "cloud":[["https://static.lolesports.com/players/1769083077918_image6144.png",2026,"T1"]],
  "clozer":[["https://static.lolesports.com/players/1769090740623_LCK_DNS_Clozer_F.PNG",2026,"DN SOOPers"]],
  "corejj":[["https://static.lolesports.com/players/1769150483053_AME_LCS26S1_TL_COREJJ.png",2026,"Team Liquid"]],
  "creme":[["https://static.lolesports.com/players/1768347880178_creme.png",2026,"Top Esports"]],
  "crisp":[["https://static.lolesports.com/players/1753285845967_image6216.png",2025,"LGD Gaming"]],
  "crown":[["https://static.invenglobal.com/upload/image/2017/10/29/i1509278626618599.jpeg",2017,"Samsung Galaxy"]],
  "cryogen":[["https://static.lolesports.com/players/1769149918320_AME_LCS26S1_FLY_CRYOGEN.png",2026,"FlyQuest"]],
  "cube":[["https://static.lolesports.com/players/1768347927566_cube.png",2026,"Team WE"]],
  "cuvee":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/1/19/SSG_CuVee_2017_Summer.png/revision/latest/scale-to-width-down/320?cb=20170828201830",2017,"Samsung Galaxy"]],
  "cuzz":[["https://static.lolesports.com/players/1769088880566_LCK_KT_Cuzz_F.PNG",2026,"KT Rolster"]],
  "cyanide":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/4/46/FNC_Cyanide_Worlds_2014.png/revision/latest/scale-to-width-down/320?cb=20250421134650",2014,"Fnatic"]],
  "dandy":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/b/b1/SSW_DanDy_2014_WCS.png/revision/latest/scale-to-width-down/320?cb=20250421135112",2014,"Samsung White"]],
  "deft":[["https://prod.assets.earlygamecdn.com/images/Best-LoL-players-of-all-tiem-Kim-Deft-Hyuk-kyu-DragonX.jpg?transform=Article+Webp&x=0.5&y=0.5",0,"DRX"]],
  "delight":[["https://static.lolesports.com/players/1769089417110_LCK_HLE_Delight_F.PNG",2026,"Hanwha Life Esports"]],
  "deokdam":[["https://static.lolesports.com/players/1769090748726_LCK_DNS_deokdam_F.PNG",2026,"DN SOOPers"]],
  "dhokla":[["https://static.lolesports.com/players/1769150098659_AME_LCS26S1_LYON_DHOKLA.png",2026,"LYON"]],
  "diable":[["https://static.lolesports.com/players/1778842694156_LCK_NS_Diable_F.PNG",2026,"Nongshim RedForce"]],
  "dire":[["https://static.lolesports.com/players/1775221979037_Dire.png",2026,"Team Secret Whales"]],
  "doggo":[["https://static.lolesports.com/players/1769232306480_Doggo.png",2026,"CTBC Flying Oyster"]],
  "doinb":[["https://p2.itc.cn/q_70/images03/20201218/61d71bab98564aed8ca96879af05d470.jpeg",0,"FunPlus Phoenix"]],
  "doran":[["https://static.lolesports.com/players/1769087520664_LCK_T1_Doran_F.PNG",2026,"T1"]],
  "draktharr":[["https://static.lolesports.com/players/1769231353199_Draktharr.png",2026,"GAM Esports"]],
  "dudu":[["https://static.lolesports.com/players/1769090757762_LCK_DNS_DuDu_F.PNG",2026,"DN SOOPers"]],
  "duke":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/3/3a/IG_Duke_2018_Split_2.png/revision/latest/scale-to-width-down/320?cb=20180813083610",2018,"Invictus Gaming"]],
  "duro":[["https://static.lolesports.com/players/1778842969792_LCK_GEN_Duro_F.PNG",2026,"Gen.G"]],
  "eddie":[["https://static.lolesports.com/players/1775221984176_Eddie.png",2026,"Team Secret Whales"]],
  "effort":[["https://static.lolesports.com/players/1769085556949_image6-2026-01-22T133848.159.png",2026,"KT Rolster"]],
  "elk":[["https://static.lolesports.com/players/1768347950403_elk.png",2026,"Weibo Gaming"]],
  "erha":[["https://static.lolesports.com/players/1775225577413_erha.png",2026,"Team WE"]],
  "faker":[["https://static.lolesports.com/players/1769087499078_LCK_T1_Faker_F.PNG",2026,"T1"],["https://upload.wikimedia.org/wikipedia/commons/e/e6/Faker_at_the_2015.10.02_S5_Paris_day2.jpeg",2015,"SK Telecom T1"]],
  "fisher":[["https://static.lolesports.com/players/1775222053402_Fisher.png",2026,"DetonatioN FocusMe"]],
  "flandre":[["https://static.lolesports.com/players/1768348080942_flandre.png",2026,"Bilibili Gaming"]],
  "gakgos":[["https://static.lolesports.com/players/1769149952615_AME_LCS26S1_FLY_GAKGOS.png",2026,"FlyQuest"]],
  "gala":[["https://static.lolesports.com/players/1768348104959_gala.png",2026,"JD Gaming"]],
  "ghost":[["https://static.lolesports.com/players/1769088899654_LCK_KT_Ghost_F.PNG",2026,"KT Rolster"]],
  "gimgoon":[["https://cf-cdn.ps-analytics.org/lolps/pro/imgs/players/gimgoon.webp",0,""]],
  "gryffinn":[["https://static.lolesports.com/players/1769149987501_AME_LCS26S1_FLY_GRYFFINN.png",2026,"FlyQuest"]],
  "gumayusi":[["https://static.lolesports.com/players/1769089421483_LCK_HLE_Gumayusi_F.PNG",2026,"Hanwha Life Esports"]],
  "haetae":[["https://static.lolesports.com/players/1769083792191_image6-2026-01-22T130909.603.png",2026,"T1"]],
  "hans sama":[["https://static.lolesports.com/players/1768549994123_HansSama-01.png",2026,"G2 Esports"]],
  "heng":[["https://static.lolesports.com/players/1768348231639_heng.png",2026,"LGD Gaming"]],
  "hizto":[["https://static.lolesports.com/players/1775221973791_Hizto.png",2026,"Team Secret Whales"]],
  "hongq":[["https://static.lolesports.com/players/1768348294988_hongq.png",2026,"JD Gaming"]],
  "hope":[["https://static.lolesports.com/players/1768348315588_hope.png",2026,"Anyone's Legend"]],
  "imp":[["https://k.sinaimg.cn/n/sinakd20220910s/153/w473h480/20220910/3c6c-5bcd3c25b0b9639e6bc6203c9f8d2347.png/w700d1q75cms.jpg?by=cms_fixed_width",0,""]],
  "impact":[["https://media.trackingthepros.com/profile/p68.png",0,""]],
  "inspired":[["https://static.lolesports.com/players/1769150137024_AME_LCS26S1_LYON_INSPIRED.png",2026,"LYON"]],
  "isles":[["https://static.lolesports.com/players/1769150180651_AME_LCS26S1_LYON_ISLES.png",2026,"LYON"]],
  "jackeylove":[["https://static.lolesports.com/players/1768348354504_jackeylove.png",2026,"Top Esports"]],
  "jiejie":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/5/54/EDG_Jiejie_2022_Worlds.png/revision/latest/scale-to-width-down/320?cb=20220928002017",2022,"EDward Gaming"]],
  "jiwoo":[["https://static.lolesports.com/players/1778842819812_LCK_DRX_Jiwoo_F.PNG",2026,"KT Rolster"]],
  "josedeodo":[["https://static.lolesports.com/players/1769150518581_AME_LCS26S1_TL_JOSEDEODO.png",2026,"Team Liquid"]],
  "junjia":[["https://static.lolesports.com/players/1768348461257_junjia.png",2026,"JD Gaming"]],
  "kael":[["https://static.lolesports.com/players/1768348497910_kael.png",2026,"Anyone's Legend"]],
  "kakkun":[["https://static.lolesports.com/players/1769232593112_Kakkun.png",2026,"DetonatioN FocusMe"]],
  "kanavi":[["https://static.lolesports.com/players/1769089425886_LCK_HLE_Kanavi_F.PNG",2026,"Hanwha Life Esports"]],
  "karis":[["https://static.lolesports.com/players/1768348517805_karis.png",2026,"Team WE"]],
  "kellin":[["https://static.lolesports.com/players/1769091436066_LCK_BFX_Kellin_F.PNG",2026,"BNK FEARX"]],
  "keria":[["https://static.lolesports.com/players/1769087515444_LCK_T1_Keria_F.PNG",2026,"T1"]],
  "kiaya":[["https://static.lolesports.com/players/1769231292377_Kiaya.png",2026,"GAM Esports"]],
  "kiin":[["https://static.lolesports.com/players/1778842963805_LCK_GEN_Kiin_F.PNG",2026,"Gen.G"]],
  "kingen":[["https://static.lolesports.com/players/1769088303035_LCK_NS_Kingen_F.PNG",2026,"Nongshim RedForce"]],
  "kino":[["https://static.lolesports.com/players/1785926061333_Kino.png",2026,"CTBC Flying Oyster"]],
  "knight":[["https://static.lolesports.com/players/1768348559860_knight.png",2026,"Bilibili Gaming"]],
  "labrov":[["https://static.lolesports.com/players/1768549989298_Labrov-01.png",2026,"G2 Esports"]],
  "lehends":[["https://static.lolesports.com/players/1769088308486_LCK_NS_Lehends_F.PNG",2026,"Nongshim RedForce"]],
  "loki":[["https://static.lolesports.com/players/1790204959636_loki.png",2026,"Cloud9"]],
  "looper":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/0/06/FOX_Looper_2017_Spring.png/revision/latest/scale-to-width-down/320?cb=20170801214529",2017,"Echo Fox"]],
  "lucid":[["https://static.lolesports.com/players/1778842716183_LCK_DK_Lucid_F.PNG",2026,"DWG KIA"]],
  "lwx":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/a/a1/FPX_Lwx_2021_Split_2.png/revision/latest/scale-to-width-down/320?cb=20210604172310",2021,"FunPlus Phoenix"]],
  "marin":[["https://cdn.exp.gg/2018/11/marin-league.png",0,""]],
  "massu":[["https://static.lolesports.com/players/1769150023296_AME_LCS26S1_FLY_MASSU.png",2026,"FlyQuest"]],
  "mata":[["https://genk.mediacdn.vn/k%3A2014/mata-1417684941188/lien-minh-huyen-thoai-ai-moi-la-cao-thu-thresh-so-1-the-gioi.jpg",2014,"Samsung White"]],
  "meiko":[["https://static.lolesports.com/players/1775225723214_meiko.png",2026,"Invictus Gaming"]],
  "ming":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/0/06/RNG_Ming_2018_Split_2.png/revision/latest/scale-to-width-down/320?cb=20180901110135",2018,"Royal Never Give Up"]],
  "missing":[["https://static.lolesports.com/players/1768348695392_missing.png",2026,"LNG Esports"]],
  "mistake":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/d/dc/TPA_MiSTakE_2012_WC.png/revision/latest?cb=20230108110949",2013,"Taipei Assassins"]],
  "momo":[["https://static.lolesports.com/players/1775222047156_Momo.png",2026,"DetonatioN FocusMe"]],
  "monki":[["https://static.lolesports.com/players/1768348759598_monki.png",2026,"Team WE"]],
  "morgan":[["https://static.lolesports.com/players/1769752562927_morgan.png",2026,"Team Liquid"]],
  "ning":[["https://h5.sinaimg.cn/upload/103/927/2019/09/29/IG-ning.png",0,"Invictus Gaming"]],
  "noah":[["https://giantx.gg/cdn/shop/files/noah_600x600_crop_center.png?v=1767882376",2026,"GIANTX"]],
  "nuguri":[["https://media.trackingthepros.com/profile/p567.png",0,""]],
  "on":[["https://static.lolesports.com/players/1768348897219_on.png",2026,"Bilibili Gaming"]],
  "oner":[["https://static.lolesports.com/players/1769087509929_LCK_T1_Oner_F.PNG",2026,"T1"]],
  "pawn":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/d/de/SSW_PawN_2014_WCS.png/revision/latest/scale-to-width-down/320?cb=20250421135157",2019,"Kingzone DragonX"]],
  "peanut":[["https://rft.gg/_next/image?q=100&url=https%3A%2F%2Fuploads.rft.gg%2Fimages%2Fesport%2Fplayers%2Fpeanut.webp&w=3840",0,""]],
  "perfect":[["https://static.lolesports.com/players/1769088904650_LCK_KT_PerfecT_F.png",2026,"KT Rolster"]],
  "peter":[["https://static.lolesports.com/players/1769090762247_LCK_DNS_Peter_F.PNG",2026,"DN SOOPers"]],
  "peyz":[["https://static.lolesports.com/players/1769087491906_LCK_T1_Peyz_F.PNG",2026,"T1"]],
  "piglet":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/6/6d/CG_Piglet_2019_Split_1.png/revision/latest/scale-to-width-down/320?cb=20190701081706",2019,"Clutch Gaming"]],
  "poohmandu":[["https://patchwiki.biligame.com/images/lol/0/03/tpkz1y8gocs151f8uhx5vby4m5zqaoe.png",0,""]],
  "pout":[["https://static.lolesports.com/players/1785926070523_POUT.png",2026,"CTBC Flying Oyster"]],
  "pun":[["https://static.lolesports.com/players/1775221968161_Pun.png",2026,"Team Secret Whales"]],
  "pyosik":[["https://static.lolesports.com/players/1769090766931_LCK_DNS_Pyosik_F.png",2026,"DN SOOPers"]],
  "quad":[["https://static.lolesports.com/players/1769150064862_AME_LCS26S1_FLY_QUAD.png",2026,"FlyQuest"]],
  "quantum":[["https://static.lolesports.com/players/1769088918397_image6-2026-01-22T143449.651.png",2026,"DN SOOPers"]],
  "quid":[["https://static.lolesports.com/players/1769150548420_AME_LCS26S1_TL_QUID.png",2026,"Team Liquid"]],
  "raptor":[["https://static.lolesports.com/players/1769091440054_LCK_BFX_Raptor_F.PNG",2026,"BNK FEARX"]],
  "rest":[["https://static.lolesports.com/players/1769232185565_Rest.png",2026,"CTBC Flying Oyster"]],
  "rich":[["https://static.lolesports.com/players/1778842826162_LCK_DRX_Rich_F.PNG",2026,"KIWOOM DRX"]],
  "rookie":[["https://static.lolesports.com/players/1775225799612_rookie.png",2026,"Invictus Gaming"]],
  "ruler":[["https://static.lolesports.com/players/1778842957393_LCK_GEN_Ruler_F.PNG",2026,"Gen.G"]],
  "saint":[["https://static.lolesports.com/players/1769150214608_AME_LCS26S1_LYON_SAINT.png",2026,"LYON"]],
  "scout":[["https://static.lolesports.com/players/1769088313446_LCK_NS_Scout_F.png",2026,"Nongshim RedForce"]],
  "shad0w":[["https://static.lolesports.com/players/1769232218550_Shad0w.png",2026,"CTBC Flying Oyster"]],
  "shanks":[["https://static.lolesports.com/players/1768349057032_shanks.png",2026,"Anyone's Legend"]],
  "shaoye":[["https://static.lolesports.com/players/1772232629920_shaoye.png",2026,"LGD Gaming"]],
  "sheer":[["https://static.lolesports.com/players/1768349102228_sheer.png",2026,"LNG Esports"]],
  "showmaker":[["https://static.lolesports.com/players/1778842721951_LCK_DK_Showmaker_F.png",2026,"DWG KIA"]],
  "shushei":[["https://admin.esports.gg/wp-content/uploads/2025/04/Shushei-1024x576.jpg",0,""]],
  "siwoo":[["https://static.lolesports.com/players/1778842731846_LCK_DK_Siwoo_F.PNG",2026,"DWG KIA"]],
  "skewmond":[["https://static.lolesports.com/players/1768549980779_Skewmond-01.png",2026,"G2 Esports"]],
  "smash":[["https://static.lolesports.com/players/1778842749985_LCK_DK_Smash_F.PNG",2026,"DWG KIA"]],
  "sponge":[["https://static.lolesports.com/players/1769088325879_LCK_NS_Sponge_F.PNG",2026,"Nongshim RedForce"]],
  "stanley":[["https://media.nownews.com/nn_media/thumbnail/2016/03/1535288445-96286aa5d76aef60a195ccc5dc89d91c-600x400.jpg",2016,"Hong Kong Esports"]],
  "tactical":[["https://static.lolesports.com/players/1790204905338_tac.png",2026,"Cloud9"]],
  "taeyoon":[["https://static.lolesports.com/players/1778842617008_LCK_BFX_Taeyoon_F.PNG",2026,"BNK FEARX"]],
  "taki":[["https://static.lolesports.com/players/1769231527706_Taki.png",2026,"GAM Esports"]],
  "tangyuan":[["https://static.lolesports.com/players/1768349168321_tangyuan.png",2026,"LGD Gaming"]],
  "tarzan":[["https://static.lolesports.com/players/1768349186102_tarzan.png",2026,"Anyone's Legend"]],
  "teddy":[["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/f/f1/DRX_Teddy_2025_Split_3.png/revision/latest?cb=20251011162130",2025,"DRX"]],
  "thanatos":[["https://static.lolesports.com/players/1769149468221_AME_LCS26S1_C9_THANATOS.png",2026,"Cloud9"]],
  "theshy":[["https://static.lolesports.com/players/1753279025857_image628.png",2025,"Invictus Gaming"]],
  "tian":[["https://static.lolesports.com/players/1775225951328_tian.png",2026,"Top Esports"]],
  "toyz":[["https://doqvf81n9htmm.cloudfront.net/data/nellhung_175/%E6%96%87%E7%AB%A0%E9%85%8D%E5%9C%96/201908/190819/1-4-3CMYK.jpg",0,""]],
  "ucal":[["https://static.lolesports.com/players/1778842833744_LCK_DRX_Ucal_F.PNG",2026,"KIWOOM DRX"]],
  "vampire":[["https://static.lolesports.com/players/1768349226496_vampire.png",2026,"JD Gaming"]],
  "vicla":[["https://static.lolesports.com/players/1769091444387_LCK_BFX_VicLa_F.PNG",2026,"BNK FEARX"]],
  "vincenzo":[["https://static.lolesports.com/players/1778842840049_LCK_DRX_Vincenzo_F.PNG",2026,"KIWOOM DRX"]],
  "viper":[["https://static.lolesports.com/players/1768349250531_viper.png",2026,"Bilibili Gaming"]],
  "vulcan":[["https://static.lolesports.com/players/1769149513772_AME_LCS26S1_C9_VULCAN.png",2026,"Cloud9"]],
  "wei":[["https://static.lolesports.com/players/1775225991291_wei.png",2026,"Invictus Gaming"]],
  "weiwei":[["https://static.lolesports.com/players/1753283383859_image675.png",2025,"LNG Esports"]],
  "willer":[["https://static.lolesports.com/players/1778842847968_LCK_DRX_Willer_F.PNG",2026,"KIWOOM DRX"]],
  "wolf":[["https://static.invenglobal.com/upload/image/2017/10/15/i1508071986546870.jpeg",2017,"SK Telecom T1"]],
  "woody":[["https://static.lolesports.com/players/1775222058551_Woody.png",2026,"DetonatioN FocusMe"]],
  "xiaohu":[["https://static.lolesports.com/players/1768349320124_xiaohu.png",2026,"Weibo Gaming"]],
  "xiaoxu":[["https://static.lolesports.com/players/1772232812105_xiaoxu.png",2026,"JD Gaming"]],
  "xpeke":[["https://img.redbull.com/images/c_fill%2Cw_1200%2Ch_630%2Cg_auto%2Cf_auto%2Cq_auto/redbullcom/2015/10/20/1331754822735_2/xpeke-shone-at-the-lol-quarter-finals",2015,"Origen"]],
  "xun":[["https://static.lolesports.com/players/1768349380095_xun.png",2026,"Bilibili Gaming"]],
  "yeon":[["https://static.lolesports.com/players/1769150607307_AME_LCS26S1_TL_YEON.png",2026,"Team Liquid"]],
  "zeka":[["https://static.lolesports.com/players/1769089430303_LCK_HLE_Zeka_F.PNG",2026,"Hanwha Life Esports"]],
  "zeus":[["https://static.lolesports.com/players/1769089435131_LCK_HLE_Zeus_F.PNG",2026,"Hanwha Life Esports"]],
  "zhuo":[["https://static.lolesports.com/players/1768349462733_zhuo.png",2026,"Top Esports"]],
  "zika":[["https://static.lolesports.com/players/1768349506258_zika.png",2026,"Weibo Gaming"]]
};
function fmPlayerPortrait(player){
 const name=String(player?.n||"").toLowerCase();
 const options=FM_PLAYER_PORTRAITS[name]||[];
 const team=String(player?.seasonTeam||player?.team||"").toLowerCase();
 const season=Number(player?.season)||2026;
 const exact=options.find(x=>Number(x[1])===season&&String(x[2]||"").toLowerCase()===team);
 const sameYear=options.find(x=>Number(x[1])===season);
 const sameTeam=options.find(x=>String(x[2]||"").toLowerCase()===team);
 const photo=exact||sameYear||sameTeam||options[0];
 return photo?{url:photo[0],season:photo[1],team:photo[2],reference:!exact}:{url:"",reference:false};
}
function fmSignatureCard(name,season=2026){
 const cards=FM_SIGNATURE_CATALOG[String(name||"").toLowerCase()];
 if(!cards)return null;
 const year=Number(season)||2026;
 return cards[year]||cards[Object.keys(cards).map(Number).filter(y=>y<=year).sort((a,b)=>b-a)[0]]||null;
}
function fmPickKey(value){return String(value||"").toLowerCase().replace(/[^a-z0-9]/g,"");}
function fmSignatureInfo(name,champion,role,season=2026){
 const card=fmSignatureCard(name,season);
 const key=fmPickKey(champion?.id||champion);
 const row=card?.rows?.find(x=>fmPickKey(x[0])===key);
 if(!row)return null;
 const hints=typeof championRoleHints==="function"?championRoleHints(champion?.id||champion):[];
 if(hints.length&&!hints.includes(role)&&!row[6])return null;
 // Games played form the evidence base; cap the gameplay bonus to keep draft balance stable.
 return {games:Number(row[1])||0,wins:Number(row[2])||0,winRate:Number.isFinite(Number(row[3]))?Number(row[3]):null,
   skinYear:Number(row[4])||0,flex:!!row[6],bonus:Math.min(6,Math.max(1,Math.round((Number(row[1])||0)*.55))),source:row[7]||card?.src||""};
}
function fmPlayerRating(player,role){
 const season=Number(player?.season)||2026,name=player?.n||"";
 const exact=FM_TOURNAMENT_RATINGS[`${role}|${name}|${season}`];
 if(exact)return exact;
 const years=Object.keys(FM_TOURNAMENT_RATINGS).map(k=>k.split("|")).filter(x=>x[0]===role&&x[1]===name&&Number(x[2])<=season).map(x=>Number(x[2])).sort((a,b)=>b-a);
 return years.length?FM_TOURNAMENT_RATINGS[`${role}|${name}|${years[0]}`]:null;
}
function fmEvidenceAttributes(player,role){
 const entry=fmPlayerRating(player,role);
 if(!entry||!Array.isArray(entry.s))return null;
 const [duel,fight,macro]=entry.s.map(x=>Number(x)||80);
 const m=entry.m||{};
 const pool=fmSignatureCard(player?.n,player?.season)?.rows?.length||0;
 const consistency=Math.max(65,Math.min(99,Math.round((fight+macro)/2+((Number(m.win)||50)-50)*.025)));
 const championPool=Math.max(65,Math.min(99,Math.round(78+Math.min(12,pool*1.4))));
 return {
  laning:duel,
  mechanics:Math.round((duel+fight)/2),
  teamfight:fight,
  macro,
  consistency,
  championPool
 };
}
function fmSafeText(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function fmSignatureMarkup(player,role){
 const card=fmSignatureCard(player?.n,player?.season);
 if(!card?.rows?.length)return '<span class="fm-signature-empty">대표 픽 기록 없음</span>';
 return card.rows.slice(0,3).map(row=>`<span class="fm-pick-chip">${fmSafeText(row[0])} <b>${row[1]}G</b></span>`).join("");
}
function fmPlayerLeague(player){
 const team=String(player?.seasonTeam||player?.team||"");
 for(const [league,teams] of Object.entries(ROSTERS_BY_LEAGUE_2027||{}))if(teams[team]?.includes(player?.n))return league;
 for(const [league,teams] of Object.entries(ROSTERS_BY_LEAGUE||{}))if(teams[team]?.includes(player?.n))return league;
 return "기타";
}
function openFmPlayerDatabase(mode="all"){
 const body=$("dockBody");if(!body)return;
 $("dockTitle").textContent=mode==="picks"?"선수 대표 픽 데이터베이스":mode==="stats"?"선수 능력치 데이터베이스":"선수 데이터베이스";
 const cards=POS.flatMap(role=>(PLAYERS[role]||[]).map(player=>({player,role})))
  .sort((a,b)=>POS.indexOf(a.role)-POS.indexOf(b.role)||a.player.n.localeCompare(b.player.n)||Number(b.player.season)-Number(a.player.season));
 const leagues=["LCK","LPL","LEC","LCS","LCP"];
 const years=[...new Set(cards.map(x=>Number(x.player.season)||2026))].sort((a,b)=>b-a);
 body.innerHTML=`<div class="signature-filters">
  <label>선수 검색<input id="fmPlayerSearch" type="search" placeholder="선수 이름·소속 팀 검색"></label>
  <label>리그<select id="fmPlayerLeague"><option value="">전체 리그</option>${leagues.map(x=>`<option>${x}</option>`).join("")}</select></label>
  <label>시즌<select id="fmPlayerYear"><option value="">전체 시즌</option>${years.map(x=>`<option value="${x}">${x}</option>`).join("")}</select></label>
  <label>포지션<select id="fmPlayerRole"><option value="">전체 포지션</option>${POS.map(r=>`<option value="${r}">${r}</option>`).join("")}</select></label>
 </div><div class="fm-db-tabs"><button type="button" data-fmdb-mode="stats" class="${mode==="stats"?"active":""}">선수 능력치</button><button type="button" data-fmdb-mode="picks" class="${mode==="picks"?"active":""}">선수 대표 픽</button><button type="button" data-fmdb-mode="all" class="${mode==="all"?"active":""}">전체 보기</button></div>
 <p class="tiny">시즌별 선수 카드 기준. 대회 실측 데이터가 있는 항목은 실측 지표를 우선 사용하며, 표본이 없는 선수는 기존 시즌 능력치 및 포지션별 추정치를 사용합니다.</p><div id="fmPlayerRows"></div>`;
 let currentMode=mode;const search=$("fmPlayerSearch"),filter=$("fmPlayerRole"),league=$("fmPlayerLeague"),year=$("fmPlayerYear"),list=$("fmPlayerRows");
 const render=()=>{
  const q=search.value.trim().toLowerCase(),lg=league.value,yr=year.value;
  const rows=cards.filter(x=>{const team=String(x.player.seasonTeam||x.player.team||""),teamLeague=fmPlayerLeague(x.player);return (!filter.value||x.role===filter.value)&&(!yr||String(x.player.season||2026)===yr)&&(!lg||teamLeague===lg)&&(!q||`${x.player.n} ${team} ${teamLeague} ${x.player.season}`.toLowerCase().includes(q));});
  list.innerHTML=rows.map(({player,role})=>{
   const card=fmSignatureCard(player.n,player.season),portrait=fmPlayerPortrait(player),rating=fmPlayerRating(player,role),attrs=fmEvidenceAttributes(player,role)||player.stats||{};
   const picks=(card?.rows||[]).slice(0,5).map(row=>`<span class="fm-pick-chip">${fmSafeText(row[0])} <b>${row[1]}G</b>${Number.isFinite(Number(row[3]))?` · ${row[3]}%`:""}</span>`).join("");
   const image=portrait.url?`<img class="fm-db-photo" src="${fmSafeText(portrait.url)}" alt="${fmSafeText(player.n)}" loading="lazy" onerror="this.outerHTML='<span class=\'fm-db-initial\'>${fmSafeText(player.n.slice(0,1))}</span>'">`:`<span class="fm-db-initial">${fmSafeText(player.n.slice(0,1))}</span>`;
   const statsHtml=`<div class="fm-db-stats">${["laning","mechanics","teamfight","macro","consistency","championPool"].map((k,i)=>{const v=Math.round(Number(attrs[k])||player.r);const tone=v>=92?"high":v>=80?"mid":"low";return `<span>${["라인전","메카닉","교전","운영","안정감","챔피언 폭"][i]} <b class="fm-stat-value ${tone}">${v}</b></span>`}).join("")}</div>`;
   const picksHtml=`<div class="fm-db-picks">${picks||'<span class="fm-signature-empty">대표 픽 데이터 없음</span>'}</div>`;
   return `<article class="fm-db-card"><div class="fm-db-head">${image}<div><strong>${fmSafeText(player.n)} · ${player.season||2026}</strong><small>${role} · ${fmPlayerLeague(player)} · ${fmSafeText(player.seasonTeam||player.team||"")} · ${player.season||2026} 시즌 · OVR ${player.r}</small></div></div>${currentMode!=="picks"?statsHtml:""}${currentMode!=="stats"?picksHtml:""}${rating?`<small class="fm-db-source">대회 실측 지표 · ${rating.m?.games||0}경기 · <a href="${fmSafeText(rating.source||"https://gol.gg/")}" target="_blank" rel="noopener">출처</a></small>`:`<small class="fm-db-source">실측 세부 지표 미확보 · 시즌 카드 능력치 사용</small>`}</article>`;
  }).join("")||'<p class="tiny">검색 조건에 맞는 선수가 없습니다.</p>';
 };
 [search,filter,league,year].forEach(el=>el.oninput=render);body.querySelectorAll("[data-fmdb-mode]").forEach(b=>b.onclick=()=>{currentMode=b.dataset.fmdbMode;body.querySelectorAll("[data-fmdb-mode]").forEach(x=>x.classList.toggle("active",x===b));render()});render();$("dockOverlay").classList.remove("hidden");
}

function globalStatProfile(pos,name,r){
 const roleBase={
  TOP:{laning:0,mechanics:0,teamfight:1,macro:0,consistency:0,championPool:0},
  JUG:{laning:-1,mechanics:1,teamfight:1,macro:2,consistency:0,championPool:0},
  MID:{laning:1,mechanics:2,teamfight:0,macro:1,consistency:0,championPool:1},
  ADC:{laning:1,mechanics:2,teamfight:2,macro:-1,consistency:0,championPool:0},
  SUP:{laning:-2,mechanics:0,teamfight:1,macro:3,consistency:1,championPool:1}
 }[pos]||{};
 const archetype=PLAYER_ARCHETYPES[name]||{};
 const keys=["laning","mechanics","teamfight","macro","consistency","championPool"];
 const result={};
 for(const k of keys){
  result[k]=Math.max(65,Math.min(99,Math.round(r+(roleBase[k]||0)+(archetype[k]||0))));
 }
 return result;
}
function applyGlobalPlayerBalance(){
 for(const pos of POS){
  for(const p of PLAYERS[pos]){
   const season=Number(p.season)||2026;
   // Each roulette card is a distinct season snapshot. Never apply current ratings
   // to older versions, and never merge a player's different season cards.
   if(season<2026)continue;
   let target=null;
   if(season===2026) target=GLOBAL_OVR_2026[pos]?.[p.n]??null;
   else if(season===2027) target=GLOBAL_OVR_2027[pos]?.[p.n]??null;
   if(target==null){
    const lg=season===2027?(TEAM_LEAGUE_BY_PLAYER_2027[p.n]||TEAM_LEAGUE_BY_PLAYER[p.n]):TEAM_LEAGUE_BY_PLAYER[p.n];
    const caps={LCK:season===2027?88:90,LPL:88,LEC:86,LCS:84,LCP:82};
    target=Math.min(Number(p.r)||80,caps[lg]||80);
   }
   const old=Math.round(Number(p.r)||80);
   // Tighten the scale: 98 is exceptional, not a routine title-team rating.
   target=Math.round(target);
   if(target>=98)target=96;
   else if(target>=96)target-=2;
   else if(target>=88)target-=1;
   else target=Math.max(68,target-1);
   target=Math.max(68,Math.min(96,target));
   if(season===2026){
    const evidence2026={
     TOP:{Kiin:95,Zeus:93,Bin:93,BrokenBlade:88,Morgan:78},
     JUG:{Canyon:94,Tarzan:93,Kanavi:92,Oner:90},
     MID:{Chovy:96,Knight:95,Faker:93,Caps:91,Shanks:89},
     ADC:{Ruler:95,Viper:93,Gumayusi:92,Elk:90,Hope:88},
     SUP:{Keria:93,ON:93,Meiko:91,CoreJJ:88,Kael:87}
    };
    if(evidence2026[pos]?.[p.n]!=null)target=evidence2026[pos][p.n];
   }
   const delta=target-old;
   p.r=target;
   // Preserve the attributes authored for this exact season; only shift them
   // with the season-specific OVR adjustment instead of rebuilding from the name.
   if(!p.stats)p.stats=globalStatProfile(pos,p.n,target);
   else for(const k of ["laning","mechanics","teamfight","macro","consistency","championPool"]){
    if(typeof p.stats[k]==="number")p.stats[k]=Math.max(65,Math.min(99,Math.round(p.stats[k]+delta)));
   }
   p.ovrModelVersion=34;
   p.seasonBalanceVersion=34;
  }
 }
}
applyGlobalPlayerBalance();
// Apply the same tighter scale to historical season snapshots (2011-2025),
// preserving relative ordering within each season.
for(const pos of POS){
 for(const p of PLAYERS[pos]){
  if(!p.historyCard||Number(p.season)>=2026)continue;
  const old=Math.round(Number(p.r)||80);
  const next=Math.max(68,Math.min(96,old>=98?96:old>=96?old-2:old>=88?old-1:old-1));
  const delta=next-old;p.r=next;
  if(p.stats)for(const k of ["laning","mechanics","teamfight","macro","consistency","championPool"]){
   if(typeof p.stats[k]==="number")p.stats[k]=Math.max(65,Math.min(99,Math.round(p.stats[k]+delta)));
  }
  p.ovrModelVersion=44;
 }
}
// All-time scale anchors: Faker 2024 T1 = 98, Faker 2014 SKT T1 = 97.
// No other card may exceed 96; season-specific attributes are rebuilt to match each anchor.
for(const pos of POS)for(const p of PLAYERS[pos]){
 if(pos==="MID"&&p.n==="Faker"&&Number(p.season)===2024&&p.team==="T1"){
  p.r=98;p.stats=historicSeasonStats("MID","Faker",98,2024);p.peakAnchor=true;
 }else if(pos==="MID"&&p.n==="Faker"&&Number(p.season)===2014&&p.team==="SK Telecom T1"){
  p.r=97;p.stats=historicSeasonStats("MID","Faker",97,2014);p.peakAnchor=true;
 }else if(Number(p.r)>96){
  const delta=96-Number(p.r);p.r=96;
  if(p.stats)for(const k of ["laning","mechanics","teamfight","macro","consistency","championPool"]){
   if(typeof p.stats[k]==="number")p.stats[k]=Math.max(65,Math.min(99,p.stats[k]+delta));
  }
 }
}

// V46: exhaustive historical-card calibration for every pre-2026 roulette entry.
// Re-rate each individual season snapshot (not career-wide player names).
// Existing season ratings remain the ordering baseline; only inflation is compressed.
function calibrateEveryHistoricalCard(){
 const keys=["laning","mechanics","teamfight","macro","consistency","championPool"];
 let adjusted=0;
 for(const pos of POS){
  for(const p of PLAYERS[pos]){
   const season=Number(p.season||2026);
   if(season>=2026)continue;
   const isFakerPeak=pos==="MID"&&p.n==="Faker"&&(
    (season===2024&&p.team==="T1")||
    (season===2014&&p.team==="SK Telecom T1")
   );
   if(isFakerPeak)continue;
   const old=Math.max(60,Math.min(99,Math.round(Number(p.r)||80)));
   let next=old;
   // Higher tiers are compressed more strongly; lower and developing players
   // retain their season-specific identity and relative order.
   if(old>=97)next=old-3;
   else if(old>=93)next=old-2;
   else if(old>=89)next=old-1;
   next=Math.max(65,Math.min(96,next));
   const delta=next-old;
   p.r=next;
   if(!p.stats)p.stats=historicSeasonStats(pos,p.n,next,season);
   else for(const k of keys){
    if(typeof p.stats[k]==="number")p.stats[k]=Math.max(60,Math.min(99,Math.round(p.stats[k]+delta)));
   }
   p.ovrModelVersion=46;
   p.seasonBalanceVersion=46;
   p.historicalBalanceChecked=true;
   adjusted++;
  }
 }
 // Lock the two requested all-time reference cards after the full pass.
 const faker2024=PLAYERS.MID.find(p=>p.n==="Faker"&&Number(p.season)===2024&&p.team==="T1");
 const faker2014=PLAYERS.MID.find(p=>p.n==="Faker"&&Number(p.season)===2014&&p.team==="SK Telecom T1");
 if(faker2024){faker2024.r=98;faker2024.stats=historicSeasonStats("MID","Faker",98,2024);faker2024.peakAnchor=true;}
 if(faker2014){faker2014.r=97;faker2014.stats=historicSeasonStats("MID","Faker",97,2014);faker2014.peakAnchor=true;}
 return adjusted;
}
const HISTORICAL_CARDS_REBALANCED=calibrateEveryHistoricalCard();

// V101: historical team roster cards.
// 2020 was hyFresh Blade, the predecessor organization later known as Fredit BRION.
// Ratings are in-game estimates for these specific season cards.
const HISTORICAL_TEAM_ROSTERS=[
 {team:"hyFresh Blade",season:2020,league:"LCK",players:[
  {pos:"TOP",n:"Oscar",r:76},{pos:"TOP",n:"Wizer",r:78},
  {pos:"JUG",n:"Croco",r:80},{pos:"JUG",n:"Mightybear",r:78},
  {pos:"MID",n:"FireRain",r:74},{pos:"MID",n:"Roi",r:73},
  {pos:"ADC",n:"Hena",r:79},
  {pos:"SUP",n:"Minit",r:75}
 ]},
 {team:"Longzhu Gaming",season:2017,league:"LCK",players:[
  {pos:"TOP",n:"Khan",r:94},{pos:"TOP",n:"Rascal",r:86},
  {pos:"JUG",n:"Cuzz",r:90},
  {pos:"MID",n:"Bdd",r:94},{pos:"MID",n:"Justice",r:82},
  {pos:"ADC",n:"PraY",r:93},{pos:"ADC",n:"Jin",r:80},
  {pos:"SUP",n:"GorillA",r:93},{pos:"SUP",n:"Zzus",r:81}
 ]},
 {team:"Fredit BRION",season:2021,league:"LCK",players:[
  {pos:"TOP",n:"Hoya",r:81},
  {pos:"JUG",n:"UmTi",r:84},{pos:"JUG",n:"Chieftain",r:77},
  {pos:"MID",n:"Lava",r:83},{pos:"MID",n:"Yaharong",r:78},
  {pos:"ADC",n:"Hena",r:80},
  {pos:"SUP",n:"Delight",r:82}
 ]}
];
for(const squad of HISTORICAL_TEAM_ROSTERS){
 for(const entry of squad.players){
  if(PLAYERS[entry.pos].some(p=>p.n===entry.n&&Number(p.season)===squad.season&&p.team===squad.team))continue;
  const r=entry.r;
  const stats=globalStatProfile(entry.pos,entry.n,r);
  PLAYERS[entry.pos].push({
   n:entry.n,team:squad.team,currentTeam:squad.team,seasonTeam:squad.team,
   season:squad.season,id:`${entry.n.toLowerCase().replace(/[^a-z0-9]/g,"")}-${squad.season}-${squad.team.toLowerCase().replace(/[^a-z0-9]/g,"")}`,
   r,ach:squad.season===2017?"2017 LCK 시즌 로스터":"2020 LCK 시즌 로스터",
   achievementTeam:squad.team,stats,historyCard:true,historicalRosterCard:true,
   historicalLeague:squad.league,ovrModelVersion:99
  });
 }
}

const TEAM_POWER={
LCK:{"Gen.G":99,"Hanwha Life Esports":97,"T1":96,"Dplus KIA":94,"KT Rolster":91,"BNK FEARX":88,"Nongshim RedForce":86,"HANJIN BRION":84,"KIWOOM DRX":83,"DN SOOPers":82},
LPL:{"Bilibili Gaming":99,"Invictus Gaming":94,"Anyone's Legend":93,"Top Esports":92,"Ninjas in Pyjamas":91,"JD Gaming":90,"Weibo Gaming":89,"LNG Esports":87,"EDward Gaming":86,"Team WE":85,"LGD Gaming":84,"ThunderTalk Gaming":83,"Oh My God":82,"Ultra Prime":81},
LEC:{"G2 Esports":95,"Karmine Corp":93,"Team Vitality":90,"Movistar KOI":89,"Natus Vincere":88,"GIANTX":87,"Fnatic":86,"SK Gaming":84,"Shifters":82,"Team Heretics":81},
LCS:{"LYON":94,"Team Liquid":92,"Cloud9":91,"FlyQuest":90,"Sentinels":87,"Shopify Rebellion":85,"Disguised":83,"Dignitas":80},
LCP:{"Team Secret Whales":94,"CTBC Flying Oyster":92,"Deep Cross Gaming":91,"GAM Esports":90,"Ground Zero Gaming":88,"Fukuoka SoftBank HAWKS gaming":87,"MVK Esports":86,"DetonatioN FocusMe":82}
};
const TEAM_POWER_2027={
LCK:{"T1":93,"Hanwha Life Esports":92,"Gen.G":89,"KIWOOM DRX":89,"Dplus KIA":92,"KT Rolster":90,"BNK FEARX":88,"Nongshim RedForce":88,"HANJIN BRION":85,"DN SOOPers":86},
LPL:TEAM_POWER.LPL,LEC:TEAM_POWER.LEC,LCS:TEAM_POWER.LCS,LCP:TEAM_POWER.LCP
};
const TEAM_SHORT={"Hanwha Life Esports":"HLE","KIWOOM DRX":"KRX","BNK FEARX":"BFX","DN SOOPers":"DNS","HANJIN BRION":"BRO","Nongshim RedForce":"NS","Dplus KIA":"DK","Natus Vincere":"NAVI","Karmine Corp":"KC","Movistar KOI":"MKOI","Team Secret Whales":"TSW","Fukuoka SoftBank HAWKS gaming":"SHG","Deep Cross Gaming":"DCG","Ninjas in Pyjamas":"NIP"};
const GLOBAL_OPPONENTS=[...OPPONENTS.LCK,...OPPONENTS.LPL,...OPPONENTS.LEC,...OPPONENTS.LCS,...OPPONENTS.LCP];
const PHASES=[{id:"spring",name:"스프링",kicker:"SPRING SPLIT",desc:"지역 리그 정규시즌과 플레이오프를 거쳐 스프링 우승팀을 가립니다."},{id:"msi",name:"MSI",kicker:"MID-SEASON INVITATIONAL",desc:"각 지역을 대표하는 팀들이 국제 무대에서 맞붙습니다."},{id:"summer",name:"서머",kicker:"SUMMER SPLIT",desc:"월드 챔피언십 진출권을 두고 마지막 지역 경쟁을 펼칩니다."},{id:"worlds",name:"월즈",kicker:"WORLD CHAMPIONSHIP",desc:"전 세계 최강의 팀을 가리는 시즌 최종 국제대회입니다."},{id:"report",name:"결산",kicker:"SEASON REPORT",desc:"시즌 최종 성적과 선수 개인 기록, 수상 결과를 확인합니다."}];
let state=null,selectedLeague="LCK",spinBusy=false,spinResult=null,matchBusy=false;
const ACHIEVEMENTS=[
{id:"first_win",name:"첫 승리",desc:"공식 경기에서 첫 승리를 거두세요.",tier:"BRONZE",hidden:false},
{id:"five_streak",name:"연승의 시작",desc:"공식 경기에서 5연승을 달성하세요.",tier:"SILVER",hidden:false},
{id:"ten_wins",name:"승리 수집가",desc:"한 커리어에서 공식 경기 10승을 달성하세요.",tier:"SILVER",hidden:false},
{id:"regular_top",name:"정규시즌 제왕",desc:"스프링 또는 서머 정규시즌 1위를 차지하세요.",tier:"GOLD",hidden:false},
{id:"perfect_regular",name:"완벽한 정규시즌",desc:"정규시즌 9경기를 전승으로 마치세요.",tier:"LEGEND",hidden:false},
{id:"spring_champ",name:"봄의 지배자",desc:"스프링 플레이오프에서 우승하세요.",tier:"GOLD",hidden:false},
{id:"summer_champ",name:"여름의 지배자",desc:"서머 플레이오프에서 우승하세요.",tier:"GOLD",hidden:false},
{id:"msi_champ",name:"미드 시즌의 왕",desc:"MSI에서 우승하세요.",tier:"LEGEND",hidden:false},
{id:"worlds_champ",name:"세계 정상",desc:"월즈에서 우승하세요.",tier:"LEGEND",hidden:false},
{id:"golden_road",name:"골든로드",desc:"한 시즌 스프링·MSI·서머·월즈를 모두 우승하세요.",tier:"MYTHIC",hidden:false},
{id:"undefeated",name:"무패의 전설",desc:"한 시즌 모든 공식 경기에서 패배하지 않고 마치세요.",tier:"MYTHIC",hidden:false},
{id:"underdog",name:"약자의 반란",desc:"상대보다 팀 평균 OVR이 5 이상 낮은 경기에서 승리하세요.",tier:"GOLD",hidden:false},
{id:"solo_level",name:"나 혼자 레벨업",desc:"한 선수가 한 시즌 모든 경기에서 단독 MVP를 수상하세요.",tier:"LEGEND",hidden:false},
{id:"hidden_gem",name:"숨겨진 보석",desc:"OVR 85 이하 선수가 시즌 MVP를 수상하세요.",tier:"GOLD",hidden:false},
{id:"mvp_machine",name:"MVP 독식",desc:"한 선수가 한 시즌 MVP를 10회 이상 수상하세요.",tier:"SECRET",hidden:true},
{id:"immortal",name:"불멸의 선수",desc:"한 선수가 동일 구단에서 7시즌을 모두 채우세요.",tier:"MYTHIC",hidden:false},
{id:"hall_of_fame",name:"명예의 전당",desc:"한 커리어에서 월즈를 6회 이상 우승하세요.",tier:"MYTHIC",hidden:false},
{id:"season_complete",name:"첫 시즌의 끝",desc:"첫 시즌을 끝까지 완료하세요.",tier:"BRONZE",hidden:false},
{id:"spring_qualifier",name:"봄의 초대장",desc:"스프링 정규시즌 6위 안에 들어 플레이오프에 진출하세요.",tier:"SILVER",hidden:false},
{id:"msi_ticket",name:"국제무대 데뷔",desc:"스프링 플레이오프 2위 안에 들어 MSI에 진출하세요.",tier:"GOLD",hidden:false},
{id:"worlds_ticket",name:"월즈 티켓",desc:"서머 플레이오프 3위 안에 들어 월즈에 진출하세요.",tier:"GOLD",hidden:false},
{id:"finalist",name:"마지막 한 걸음",desc:"플레이오프 결승에서 준우승하세요.",tier:"SILVER",hidden:false},
{id:"international_top4",name:"세계의 4강",desc:"MSI 또는 월즈에서 4강 안에 진출하세요.",tier:"GOLD",hidden:false},
{id:"international_top8",name:"세계의 8강",desc:"MSI 또는 월즈에서 8강 안에 진출하세요.",tier:"SILVER",hidden:false},
{id:"mvp_five",name:"팀의 에이스",desc:"한 선수가 한 시즌 MVP를 5회 이상 수상하세요.",tier:"GOLD",hidden:false},
{id:"full_roster",name:"완성된 팀워크",desc:"주전 5명 모두 공식 경기에 10회 이상 출전하세요.",tier:"SILVER",hidden:false},
{id:"secret_jcm",name:"전설의 다섯 명",desc:"자천모게이밍의 히든 팀 5인을 모두 영입하세요.",tier:"SECRET",hidden:true},
{id:"secret_swiss",name:"불가능을 증명하다",desc:"월즈 스위스 스테이지에서 2승 2패로 녹아웃에 진출한 뒤 최종 우승하세요.",tier:"SECRET",hidden:true},
{id:"secret_underdog",name:"최후의 도전자",desc:"정규시즌 6위로 플레이오프에 진출해 최종 우승하세요.",tier:"SECRET",hidden:true}
,
{id:"secret_world_regions",name:"세계의 지배자",desc:"한 커리어에서 LCK·LPL·LEC·LCS 소속 팀으로 각각 월즈 우승을 달성하세요.",tier:"SECRET",hidden:true},
{id:"secret_dynasty",name:"왕조의 탄생",desc:"3시즌 연속으로 소속 리그 우승을 달성하세요.",tier:"SECRET",hidden:true},
{id:"secret_clean_sweep",name:"압도적인 결승",desc:"플레이오프 최종 결승을 3 대 0으로 승리하세요.",tier:"SECRET",hidden:true},
{id:"secret_mvp",name:"절대적인 존재감",desc:"한 시즌 한 선수가 MVP를 15회 이상 수상하세요.",tier:"SECRET",hidden:true}];
function evaluateAchievementUnlocks(){
 if(!state)return;
 state.achievementUnlocks=state.achievementUnlocks||{};
 const unlock=id=>{if(!state.achievementUnlocks[id])state.achievementUnlocks[id]={date:new Date().toISOString(),season:state.season};};
 const sums=state.summaries||[], roster=state.roster||[];
 const wins=sums.filter(x=>x.place===1);
 const allWins=(state.results||[]).filter(x=>x&&x.win).length;
 if(allWins>=1)unlock("first_win");
 let streak=0,best=0;for(const r of (state.results||[])){streak=r?.win?streak+1:0;best=Math.max(best,streak)}
 if(best>=5)unlock("five_streak");
 if(allWins>=10)unlock("ten_wins");
 if(sums.some(x=>x.kind==="regular"&&x.place===1&&(x.ph===0||x.ph===2)))unlock("regular_top");
 const reg=sums.filter(x=>x.kind==="regular"&&(x.ph===0||x.ph===2));
 if(reg.some(x=>x.place===1&&Number(state.record?.l)===0&&(state.record?.w||0)>=9))unlock("perfect_regular");
 if(sums.some(x=>x.kind==="playoff"&&x.place===1&&/스프링/.test(x.name)))unlock("spring_champ");
 if(sums.some(x=>x.kind==="playoff"&&x.place===1&&/서머/.test(x.name)))unlock("summer_champ");
 if(sums.some(x=>x.place===1&&/MSI|미드 시즌/i.test(x.name)))unlock("msi_champ");
 if(sums.some(x=>x.place===1&&/월즈|Worlds/i.test(x.name)))unlock("worlds_champ");
 const champNames=sums.filter(x=>x.place===1).map(x=>x.name||"").join(" ");
 const seasonTrophies=["스프링 플레이오프","MSI","서머 플레이오프","월즈"];
 if(seasonTrophies.every(n=>sums.some(x=>x.place===1&&(x.name||"").includes(n))))unlock("golden_road");
 if(state.finished&&(state.record?.l||0)===0&&(state.record?.w||0)>0)unlock("undefeated");
 if((state._achievementUnderdogWins||0)>0)unlock("underdog");
 if(roster.some(p=>p.stats?.games>0&&p.stats?.mvp>=p.stats.games))unlock("solo_level");
 if(state.awards?.[0]&&Number(state.awards[0].r)<=85)unlock("hidden_gem");
 if(roster.some(p=>(Number(p.stats?.mvp)||0)>=10))unlock("mvp_machine");
 if(roster.some(p=>(Number(p.contractSeasons)||0)>=7))unlock("immortal");
 if((Number(state.careerWorldsWins)||0)>=6)unlock("hall_of_fame");
 if(state.jcmHiddenRosterClaimed||roster.length===5&&roster.every(p=>["초식","장재스","재호리","영웅조","자천모"].includes(p.n)))unlock("secret_jcm");
 const I=state.intl;
 if(I?.ph===3&&I.done&&I.rec?.[state.club]?.w===3&&I.rec?.[state.club]?.l===2&&I.fin?.[0]===state.club)unlock("secret_swiss");
 if(sums.some(x=>x.kind==="playoff"&&x.place===1&&x.regularPlace===6))unlock("secret_underdog");
 if(state.finished)unlock("season_complete");
 if(sums.some(x=>x.kind==="regular"&&x.ph===0&&x.place<=6))unlock("spring_qualifier");
 if((state.seasonQualification?.springPlace||99)<=2)unlock("msi_ticket");
 if((state.seasonQualification?.summerPlace||99)<=3)unlock("worlds_ticket");
 if(sums.some(x=>x.kind==="playoff"&&x.place===2))unlock("finalist");
 if(sums.some(x=>/MSI|월즈|Worlds/i.test(x.name)&&x.place<=4))unlock("international_top4");
 if(sums.some(x=>/MSI|월즈|Worlds/i.test(x.name)&&x.place<=8))unlock("international_top8");
 if(roster.some(p=>(Number(p.stats?.mvp)||0)>=5))unlock("mvp_five");
 if(roster.length===5&&roster.every(p=>(Number(p.stats?.games)||0)>=10))unlock("full_roster");
 if((state.consecutiveLeagueTitles||0)>=3)unlock("secret_dynasty");
 if(state._seasonAchievementData?.worldChampionAllRegions)unlock("secret_world_regions");
 if((state._seasonAchievementData?.playoffFinalScore||"")==="3-0")unlock("secret_clean_sweep");
 if(roster.some(p=>(Number(p.stats?.mvp)||0)>=15))unlock("secret_mvp");
}
function renderAchievements(){
 evaluateAchievementUnlocks();
 const unlocked=state.achievementUnlocks||{},count=Object.keys(unlocked).length,total=ACHIEVEMENTS.length;
 const card=a=>{const done=!!unlocked[a.id],conceal=a.hidden&&!done;return `<div class="record-row achievement-row ${done?"achievement-done":""}"><span class="achievement-icon">${done?(a.hidden?"🔮":"🏆"):(conceal?"🔒":"◇")}</span><span class="achievement-copy"><strong>${conceal?"히든 업적":a.name}</strong><small>${conceal?"아직 발견되지 않은 비밀 업적입니다.":a.desc}</small><small class="achievement-tier">${conceal?"SECRET":a.tier}${done?" · 달성":""}</small></span>${done?'<b class="achievement-check">✓</b>':""}</div>`};
 const regular=ACHIEVEMENTS.filter(a=>!a.hidden),hidden=ACHIEVEMENTS.filter(a=>a.hidden);
 $("dockTitle").textContent="업적";
 $("dockBody").innerHTML=`<div class="achievement-head"><div><div class="eyebrow">HALL OF LEGENDS</div><h2 style="margin:4px 0">ACHIEVEMENTS</h2></div><div style="text-align:right"><b>${count} / ${total}</b><br><span>UNLOCKED</span></div></div><div class="achievement-progress"><i style="width:${Math.min(100,count/total*100)}%"></i></div><div class="subhead">일반 업적</div>${regular.map(card).join("")}<div class="subhead" style="margin-top:20px">SECRET ACHIEVEMENTS</div>${hidden.map(card).join("")}<p class="tiny">업적은 현재 커리어 세이브에 저장됩니다. 새 커리어를 시작하면 업적 기록도 초기화됩니다.</p>`;
}
function save(){
 holInitCareerRoster();
 try{evaluateAchievementUnlocks()}catch(e){}
 try{localStorage.setItem("legendEsportsCareer",JSON.stringify(state));if(window.holSaveFailed){window.holSaveFailed=0;toast("저장이 다시 정상적으로 되고 있어요.")}}
 catch(e){
  // 저장 실패를 조용히 넘기지 않음: 용량 초과·시크릿 모드 등에서 진행 상황이 사라질 수 있으니 알림(30초에 한 번).
  console.warn("[HOL] save failed",e);
  const now=Date.now();if(!window.holSaveFailed||now-window.holSaveFailed>30000){window.holSaveFailed=now;
   const full=e&&(e.name==="QuotaExceededError"||e.name==="NS_ERROR_DOM_QUOTA_REACHED"||e.code===22||e.code===1014);
   try{const t=$("toast");t.textContent=(full?"⚠ 저장 실패: 브라우저 저장 공간이 가득 찼어요. 진행 상황이 저장되지 않습니다.":"⚠ 저장 실패: 이 브라우저에서는 진행 상황을 저장할 수 없어요(시크릿 모드 등).");t.classList.remove("hidden");clearTimeout(window.holSaveToastT);window.holSaveToastT=setTimeout(()=>t.classList.add("hidden"),5000)}catch(_){}}
 }
}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.remove("hidden");setTimeout(()=>t.classList.add("hidden"),2100)}
let quickActionObserver=null,quickActionPageId="landing";
function quickActionTargetFor(id){
 if(id==="landing")return document.getElementById("newCareer");
 if(id==="setup")return document.getElementById("createClub");
 if(id==="teamSelect")return document.getElementById("archiveStart");
 if(id==="preMatchTactics")return document.getElementById("tacticConfirm");
 if(id==="recruit"){
  const enter=document.getElementById("enterSeason"),confirm=document.getElementById("confirmPlayer"),spin=document.getElementById("spinBtn"),reveal=document.getElementById("revealAction");
  return enter&&!enter.classList.contains("hidden")?enter:reveal&&!reveal.classList.contains("hidden")?confirm:spin;
 }
 if(id==="dashboard")return document.getElementById("playMatch");
 if(id==="report")return document.getElementById("newSeason");
 if(id==="stove")return document.getElementById("finishStove");
 return null;
}
function syncQuickAction(id=quickActionPageId){
 const bar=document.getElementById("quickActionDock"),button=document.getElementById("quickActionButton"),label=document.getElementById("quickActionLabel");
 if(!bar||!button||!label)return;
 quickActionPageId=id;
 const target=quickActionTargetFor(id),active=!!target&&!target.classList.contains("hidden");
 const nav=document.getElementById("dock"),navVisible=!!nav&&!nav.classList.contains("hidden"),shortLandscape=window.matchMedia("(orientation:landscape) and (max-height:600px) and (min-width:500px)").matches;
 const navReserve=navVisible&&window.innerWidth<1200?(shortLandscape?58:82):0;
 const rect=active?target.getBoundingClientRect():{width:0,height:0,top:0,bottom:0,left:0,right:0};
 const visibleBottom=window.innerHeight-navReserve;const visibleHeight=Math.max(0,Math.min(rect.bottom,visibleBottom)-Math.max(rect.top,0));const sourceVisible=active&&rect.width>0&&rect.height>0&&visibleHeight>=Math.min(32,rect.height*.45)&&rect.right>0&&rect.left<window.innerWidth;
 const dockActive=active&&!sourceVisible;
 bar.classList.toggle("hidden",!dockActive);
 document.body.classList.toggle("quick-action-active",dockActive);
 document.body.classList.toggle("has-bottom-nav",navVisible&&!shortLandscape&&window.innerWidth<1200);
 if(quickActionObserver)quickActionObserver.disconnect();
 const section=document.getElementById(id);
 if(section&&window.MutationObserver){quickActionObserver=new MutationObserver(()=>syncQuickAction(quickActionPageId));quickActionObserver.observe(section,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["class","disabled"]})}
 if(!active)return;
 // The fixed quick-action button already renders its own arrow. Several source
 // buttons include an arrow in their label, so copying it verbatim showed two.
 label.textContent=target.textContent.replace(/[→➜›]\s*$/u,"").trim();
 button.disabled=!!target.disabled;
 button.onclick=()=>{
  const liveTarget=quickActionTargetFor(quickActionPageId);
  if(!liveTarget)return;
  if(liveTarget!==target)syncQuickAction(quickActionPageId);
  liveTarget.click();
 };
}
function isDesktopSidebar(){return window.innerWidth>=1200&&window.innerHeight>=650&&window.matchMedia("(hover:hover) and (pointer:fine)").matches}
function syncScreenBack(id=quickActionPageId){
 const button=document.getElementById("screenBackButton");if(!button)return;
 const canBack=["careerType","setup","teamSelect","recruit","preMatchTactics","report","stove"].includes(id);
 button.classList.toggle("hidden",!canBack);
 document.body.classList.toggle("has-screen-back",canBack);
 button.onclick=()=>{
  if(!canBack)return;
  const destinations={careerType:"landing",setup:"landing",teamSelect:"careerType",recruit:"careerType",preMatchTactics:"dashboard",report:"dashboard",stove:"report"};
  const target=destinations[id];if(!target)return;
  if(target==="dashboard"&&state){renderDashboard();show("dashboard")}else show(target);
 };
}
function show(id){
 quickActionPageId=id;
 document.body.classList.toggle("fm-home",id==="dashboard");
 ["landing","careerType","setup","recruit","teamSelect","preMatchTactics","dashboard","report","stove"].forEach(x=>{const page=$(x),hidden=x!==id;page.classList.toggle("hidden",hidden);if(hidden)page.style.setProperty("display","none","important");else page.style.removeProperty("display")});
 $("dock").classList.toggle("hidden",!state||!( ["dashboard","report","stove"].includes(id)));
 document.body.classList.toggle("has-side-nav",isDesktopSidebar()&&!$("dock").classList.contains("hidden"));
 syncQuickAction(id);syncScreenBack(id);
 requestAnimationFrame(()=>syncQuickAction(id));
}
window.addEventListener("resize",()=>{const d=document.getElementById("dock"),id=Array.from(document.querySelectorAll("main.wrap>section")).find(x=>!x.classList.contains("hidden"))?.id||"landing";quickActionPageId=id;document.body.classList.toggle("has-side-nav",isDesktopSidebar()&&!!d&&!d.classList.contains("hidden"));syncQuickAction(id);syncScreenBack(id)});
window.addEventListener("scroll",()=>{const id=Array.from(document.querySelectorAll("main.wrap>section")).find(x=>!x.classList.contains("hidden"))?.id||"landing";quickActionPageId=id;syncQuickAction(id)},{passive:true});
function setupPresetLogos(){return [
{id:"zeus",name:"제우스",src:DEFAULT_USER_TEAM_LOGO},
{id:"crimson",name:"하데스",src:"assets/img-8db97d85021eaf81.webp"},
{id:"golden",name:"아폴론",src:"assets/img-5e687e27ce57b39e.webp"},
{id:"ocean",name:"포세이돈",src:"assets/img-6ce3c0ecaca170c4.webp"},
{id:"rose",name:"아테네",src:"assets/img-ac6c6f9be60ea441.webp"}
]}
let selectedSetupLogo="zeus",selectedSetupLogoData="";
function renderSetupLogos(){
 const grid=$("setupLogoGrid");if(!grid)return;
 grid.innerHTML=setupPresetLogos().map(x=>`<button type="button" class="setup-logo-option ${selectedSetupLogo===x.id?"active":""}" data-setup-logo="${x.id}" aria-pressed="${selectedSetupLogo===x.id}"><img src="${x.src}" alt="" loading="lazy" decoding="async"><span>${x.name}</span>${selectedSetupLogo===x.id?'<b>✓</b>':""}</button>`).join("")+
 `<button type="button" class="setup-logo-option setup-logo-upload ${selectedSetupLogo==="custom"?"active":""}" id="setupLogoUpload">${selectedSetupLogoData?`<img src="${selectedSetupLogoData}" alt="업로드한 구단 로고 미리보기">`:'<span class="upload-plus">＋</span>'}<span>${selectedSetupLogoData?"내 로고":"직접 업로드"}</span>${selectedSetupLogo==="custom"?'<b>✓</b>':""}</button>`;
 grid.querySelectorAll("[data-setup-logo]").forEach(btn=>btn.onclick=()=>{selectedSetupLogo=btn.dataset.setupLogo;selectedSetupLogoData="";renderSetupLogos()});
 const upload=$("setupLogoUpload");if(upload)upload.onclick=()=>$("setupLogoFile").click();
 const input=$("setupLogoFile");if(input)input.onchange=async()=>{const f=input.files&&input.files[0];if(!f)return;try{const v=await compressUserLogo(f);selectedSetupLogo="custom";selectedSetupLogoData=v.dataUrl;renderSetupLogos();toast("사용자 구단 로고를 적용할 준비가 됐습니다.")}catch(e){holAlert(e.message||"로고 업로드에 실패했습니다.")}finally{input.value=""}};
}
function leagueLogoMarkup(league){const url=LEAGUE_LOGO_DATA[league];if(url)return `<span class="league-mark ${league.toLowerCase()}"><img src="${url}" alt="${league} 로고" loading="lazy" decoding="async"></span>`;return `<span class="league-mark lck"><b>LCK</b></span>`}
function renderLeagueChoices(){ $("leagueGrid").innerHTML=LEAGUES.map(l=>`<button type="button" class="league ${selectedLeague===l.id?"active":""}" data-league="${l.id}" aria-pressed="${selectedLeague===l.id}">${leagueLogoMarkup(l.id)}<span class="league-copy"><strong>${l.name}</strong><small>${l.region} · ${l.desc}</small></span><span class="choice-check">${selectedLeague===l.id?"✓":""}</span></button>`).join("");document.querySelectorAll("[data-league]").forEach(b=>b.onclick=()=>{selectedLeague=b.dataset.league;renderLeagueChoices()}) }
function renderTeamColors(){$("teamColorGrid").innerHTML=TEAM_COLORS.map(c=>`<button type="button" class="team-color ${selectedTeamColor===c.id?"active":""}" data-team-color="${c.id}" aria-pressed="${selectedTeamColor===c.id}" aria-label="${c.name}" title="${c.name}"><i style="background:linear-gradient(135deg,${c.bg} 0 50%,${c.accent} 50% 100%)"></i><span>${c.name}</span><b class="choice-check">${selectedTeamColor===c.id?"✓":""}</b></button>`).join("");document.querySelectorAll("[data-team-color]").forEach(b=>b.onclick=()=>{selectedTeamColor=b.dataset.teamColor;renderTeamColors()})}

let archiveLeague="LCK",archiveTeam=null,archiveYear=2027;

// Build the historical archive from the season-specific player cards already in the game.
// Only teams with a complete five-position roster are offered; substitutes are resolved by
// the highest season rating for each position so every preview has one clear starting five.
function holBuildHistoricRosters(){
 const out={};
 for(const pos of POS){
  for(const p of (PLAYERS[pos]||[])){
   const year=Number(p.season),team=p.seasonTeam||p.team;
   if(!year||year>=2026||!team||team==="자천모게이밍"||team==="자천모 게이밍"||p.hiddenTeam)continue;
   out[year]??={};
   out[year][team]??={};
   const old=out[year][team][pos];
   if(!/fan.?made|placeholder|unknown|미정/i.test(team)&&(!old||Number(p.r||0)>Number(old.r||0)))out[year][team][pos]=p;
  }
 }
 const result={};
 for(const [year,teams] of Object.entries(out)){
  result[year]={};
  for(const [team,slots] of Object.entries(teams)){
   if(POS.every(pos=>slots[pos]))result[year][team]=POS.map(pos=>slots[pos].n);
  }
 }
 return result;
}
// 이 아래(V4.0 등)에서 추가되는 역사 카드도 아카이브에 뜨도록, 카드 수가 바뀌면 다시 만든다.
let HISTORIC_ROSTERS_BY_YEAR=holBuildHistoricRosters(),holHistoricRosterCount=-1;
function holHistoricRosters(){const n=POS.reduce((v,pos)=>v+(PLAYERS[pos]||[]).length,0);if(n!==holHistoricRosterCount){HISTORIC_ROSTERS_BY_YEAR=holBuildHistoricRosters();holHistoricRosterCount=n}return HISTORIC_ROSTERS_BY_YEAR}

function archiveAvailableYears(){
 const years=new Set([2026,2027,...Object.keys(holHistoricRosters()).map(Number),...POS.flatMap(pos=>(PLAYERS[pos]||[]).map(p=>Number(p.season)).filter(y=>y>0&&y<2026))]);
 return [...years].sort((a,b)=>b-a);
}
function archiveRosterSource(){
 if(archiveYear>=2027)return ROSTERS_BY_LEAGUE_2027||{};
 if(archiveYear===2026)return ROSTERS_BY_LEAGUE||{};
 const historic=holHistoricRosters()[archiveYear]||{};
 return Object.keys(historic).length?{"역사적 구단":historic}:{};
}
function renderArchive(){
 const yearSelect=$("archiveYear");
 const years=archiveAvailableYears();
 if(!yearSelect.options.length||[...yearSelect.options].map(o=>Number(o.value)).join(",")!==years.join(",")){
  yearSelect.innerHTML=years.map(y=>`<option value="${y}">${y} 시즌</option>`).join("");
 }
 archiveYear=Number(yearSelect.value||2027);
 const maps=archiveRosterSource();
 const leagues=Object.keys(maps).filter(k=>Object.keys(maps[k]||{}).length);
 if(!leagues.includes(archiveLeague))archiveLeague=leagues[0]||"LCK";
 $("archiveLeagueGrid").innerHTML=leagues.map(l=>`<button type="button" class="league ${archiveLeague===l?"active":""}" data-archive-league="${fmSafeText(l)}"><span class="league-copy"><strong>${fmSafeText(l)}</strong></span><span class="choice-check">${archiveLeague===l?"✓":""}</span></button>`).join("");
 $("archiveLeagueGrid").querySelectorAll("[data-archive-league]").forEach(b=>b.onclick=()=>{archiveLeague=b.dataset.archiveLeague;archiveTeam=null;renderArchive()});
 const teams=Object.keys(maps[archiveLeague]||{}).filter(n=>n!=="자천모게이밍"&&n!=="자천모 게이밍");
 if(!teams.includes(archiveTeam))archiveTeam=null;
 $("archiveTeamGrid").innerHTML=teams.map(n=>`<button type="button" class="archive-team-card ${archiveTeam===n?"active":""}" data-archive-team="${fmSafeText(n)}">${teamBadgeMarkup(n)}<span><strong>${fmSafeText(n)}</strong><br><small>${archiveLeague} · ${archiveYear}</small></span></button>`).join("");
 $("archiveTeamGrid").querySelectorAll("[data-archive-team]").forEach(b=>b.onclick=()=>{archiveTeam=b.dataset.archiveTeam;renderArchive()});
 const names=archiveTeam?(maps[archiveLeague][archiveTeam]||[]):[];
 $("archiveTeamName").textContent=archiveTeam||"구단을 선택하세요";
 $("archiveTeamLeague").textContent=archiveTeam?archiveLeague:"ROSTER PREVIEW";
 $("archiveRosterYear").textContent=archiveTeam?`${archiveYear} 시즌 선발 로스터 · TOP / JGL / MID / ADC / SUP`:"연도와 구단을 선택하면 주전 5인이 표시됩니다.";
 $("archiveRosterGrid").innerHTML=names.map((n,i)=>`<div class="archive-player">${leaguePlayerPortraitMarkup(n,POS[i],archiveTeam,archiveYear)}<strong>${fmSafeText(n)}</strong><small>${POS[i]}</small></div>`).join("");
 $("archiveStart").disabled=!archiveTeam||names.length!==5;
}
function beginArchiveSelection(){archiveLeague="LCK";archiveTeam=null;archiveYear=2027;renderArchive();if(!$("archiveTeamGrid").children.length){const first=archiveAvailableYears().find(y=>y<2026);if(first){$("archiveYear").value=String(first);archiveYear=first;renderArchive();}}show("teamSelect")}
function startSelectedTeam(){
 if(!archiveTeam)return;
 const maps=archiveRosterSource(),names=maps[archiveLeague]?.[archiveTeam]||[];
 if(names.length!==5){toast("선발 로스터 데이터가 완성되지 않은 구단입니다.");return}
 const all=POS.flatMap(pos=>PLAYERS[pos]||[]);
 const roster=names.map((n,i)=>{
  const pos=POS[i],candidates=(PLAYERS[pos]||[]).filter(p=>p.n===n),teamMatches=candidates.filter(p=>(p.seasonTeam||p.team||p.currentTeam)===archiveTeam),yearMatches=teamMatches.filter(p=>Number(p.season)===archiveYear),found=(yearMatches[0]||teamMatches.sort((a,b)=>Math.abs((Number(a.season)||2026)-archiveYear)-Math.abs((Number(b.season)||2026)-archiveYear))[0]||candidates.sort((a,b)=>Math.abs((Number(a.season)||2026)-archiveYear)-Math.abs((Number(b.season)||2026)-archiveYear))[0]);
  const base=found?{...found}: {n,team:archiveTeam,season:archiveYear,r:78,stats:{},abilities:{}};
  base.n=n;base.pos=pos;base.team=archiveTeam;base.currentTeam=archiveTeam;base.seasonTeam=archiveTeam;base.season=archiveYear;
  base.r=Number(base.r)||78;base.stats={laning:base.r,mechanics:base.r,teamfight:base.r,macro:base.r,consistency:base.r,championPool:base.r,...(base.stats||{})};base.abilities={...base.stats,...(base.abilities||{})};base.contractSeasons=0;
  return base;
 });
 const palette=TEAM_COLORS[0];
 state={club:archiveTeam,league:archiveLeague,teamColor:palette.id,roster,rerollsLeft:2,rerollUsed:0,season:archiveYear,phase:0,round:0,record:{w:0,l:0},history:[],results:[],awards:[],finished:false,careerMode:"existingTeam",tactics:{macro:"balanced",jungle:"balanced",combat:"teamfight"}};
 state.opponentTeams=(OPPONENTS[state.league]||OPPONENTS.LCK).filter(n=>n!==state.club);
 if(state.opponentTeams.length>=10)state.opponentTeams=state.opponentTeams.slice(0,9);
 initLeagueTable();save();applyTeamTheme();renderDashboard();show("dashboard");toast(`${archiveYear} ${archiveTeam} 로스터로 커리어를 시작합니다.`);
}
function openPreMatchTactics(){
 const t=state.tactics||{macro:"balanced",jungle:"balanced",combat:"teamfight"};
 $("tacticMacro").value=t.macro||"balanced";$("tacticJungle").value=t.jungle||"balanced";$("tacticCombat").value=t.combat||"teamfight";
 show("preMatchTactics");
}
function confirmPreMatchTactics(){
 state.tactics={macro:$("tacticMacro").value,jungle:$("tacticJungle").value,combat:$("tacticCombat").value};
 save();beginDraft();
}
function beginSetup(){selectedLeague="LCK";selectedTeamColor=TEAM_COLORS[0].id;selectedSetupLogo="zeus";selectedSetupLogoData="";$("clubName").value="";renderSetupLogos();renderLeagueChoices();renderTeamColors();show("setup")}
function createClub(){const name=$("clubName").value.trim();if(!name){toast("구단 이름을 입력해 주세요.");return}const chosenLogo=selectedSetupLogo==="custom"&&selectedSetupLogoData?selectedSetupLogoData:(setupPresetLogos().find(x=>x.id===selectedSetupLogo)||setupPresetLogos()[0]).src;CUSTOM_USER_TEAM_LOGO=chosenLogo;storeUserTeamLogo(chosenLogo).catch(e=>console.warn("구단 로고 저장 실패",e));state={club:name,league:selectedLeague,teamColor:selectedTeamColor,roster:[],rerollsLeft:2,rerollUsed:0,season:2027,phase:0,round:0,record:{w:0,l:0},history:[],results:[],awards:[],finished:false};state.opponentTeams=(OPPONENTS[state.league]||OPPONENTS.LCK).slice();if(state.opponentTeams.length>=10)state.opponentTeams.splice(Math.floor(Math.random()*state.opponentTeams.length),1);initLeagueTable();save();startRecruit()}
function startRecruit(){applyTeamTheme();if(state.rerollsLeft==null)state.rerollsLeft=2;spinResult=null;$("spinBtn").classList.remove("hidden");const old=$("enterSeason");if(old)old.remove();$("rouletteName").textContent="룰렛을 돌려 선수를 영입하세요";$("rouletteTeam").textContent="팀과 시즌을 확인하고 선수를 영입하세요";renderRoster("rosterGrid");updateRecruit();show("recruit")}
const TEAM_BADGE_CODES={"Gen.G":"GEN","Hanwha Life Esports":"HLE","T1":"T1","Dplus KIA":"DK","KT Rolster":"KT","BNK FEARX":"BFX","Nongshim RedForce":"NS","HANJIN BRION":"BRO","KIWOOM DRX":"DRX","DN SOOPers":"DNS","Anyone's Legend":"AL","Bilibili Gaming":"BLG","EDward Gaming":"EDG","Invictus Gaming":"IG","JD Gaming":"JDG","LGD Gaming":"LGD","LNG Esports":"LNG","Ninjas in Pyjamas":"NIP","Team WE":"WE","ThunderTalk Gaming":"TT","Top Esports":"TES","Weibo Gaming":"WBG","Oh My God":"OMG","Ultra Prime":"UP"};
const TEAM_ACCENTS={"Gen.G":"#d6b45b","Hanwha Life Esports":"#e18a34","T1":"#e34b54","Dplus KIA":"#76a9ee","KT Rolster":"#e84b4b","BNK FEARX":"#79a9ed","Nongshim RedForce":"#d84b4b","HANJIN BRION":"#e3c35e","KIWOOM DRX":"#5e91df","DN SOOPers":"#70c7b0","Anyone's Legend":"#d7b95e","Bilibili Gaming":"#7a8ef0","EDward Gaming":"#d9a84e","Invictus Gaming":"#d6c7a1","JD Gaming":"#d94d4d","LGD Gaming":"#c7a85c","LNG Esports":"#5e9cdd","Ninjas in Pyjamas":"#9caed0","Team WE":"#d54d4d","ThunderTalk Gaming":"#8e75c9","Top Esports":"#d64c4c","Weibo Gaming":"#e16d83","Oh My God":"#d9d9d9","Ultra Prime":"#77a8e8"};
const LOGO_DATA={"LCK Kwangdong Freecs": "assets/img-838335d746839de8.webp", "LCS Cloud 9": "assets/img-7c71e009076a8d7d.webp", "LPL Anyone's Legend": "assets/img-259cb016f36416df.webp", "LCS Immortals Progressive": "assets/img-74d6fa84b617b4c8.webp", "LCK Dplus KIA": "assets/img-ec7bebafef5a7e70.webp", "LCK T1": "assets/img-d9228134d1295e4b.webp", "LPL LGD Gaming": "assets/img-892640e1be8c94b6.webp", "LPL JD Gaming": "assets/img-3ef866d4f792b493.webp", "LCS NRG": "assets/img-179b58b22dd9f7e4.webp", "LPL LNG": "assets/img-0652ccffa70ff507.webp", "LEC MAD Lions": "assets/img-72aa2d4cf9d8e549.webp", "LCS Shopify Rebellion": "assets/img-c7c02d59e6818402.webp", "LEC Team BDS": "assets/img-68b356f84227dafc.webp", "LCS Team Liquid": "assets/img-9e623bed84f92797.webp", "LPL FunPlus Pheonix": "assets/img-a303fd1cfd28f383.webp", "LCS Flyquest": "assets/img-f8318fdca3036ced.webp", "LCK Nongshim RedForce": "assets/img-e8c5562580ce42de.webp", "LPL Royal Never Give Up": "assets/img-5e40610ae3467adb.webp", "LEC Fnatic": "assets/img-4bf64a645d9b8b0d.webp", "LCK KT Rolster": "assets/img-54a69de02dddbc1f.webp", "LPL Invictus Gaming": "assets/img-342bf1092d8afabb.webp", "LPL Top Esports": "assets/img-13c46e03706839d1.webp", "LPL TT Gaming": "assets/img-bf8ba7377ac324ff.webp", "LEC Karmine Corp": "assets/img-5448393aabda2c8d.webp", "LEC SK Gaming": "assets/img-5ec80de942e2e37d.webp", "LPL Team WE": "assets/img-4b910e6c58ba18c6.webp", "LPL Bilibili Gaming": "assets/img-8f348d5a36bd0c28.webp", "LCS Dignitas Black": "assets/img-7137e9d06485d3df.webp", "LCK DRX Small": "assets/img-eb9695ef2173dabb.webp", "LEC Team Heretics": "assets/img-e41ec210ce91e1ae.webp", "LCK FearX": "assets/img-b904e3d8dfef8dc3.webp", "LPL Edward Gaming": "assets/img-b4059ef3e5ae0851.webp", "LCK Hanwha Life Esports": "assets/img-27af412761ab449a.webp", "LPL Ultra Prime": "assets/img-8713bdb3f54d4585.webp", "LPL Weibo Gaming": "assets/img-b6b8bbb1b4d41ba1.webp", "LEC G2 Esports": "assets/img-23ab31e5bad68c87.webp", "LCS 100Thieves Logo": "assets/img-a0a29afcaea6274d.webp", "LPL Ninjas in Pyjamas": "assets/img-1f7b5b2e1aeeaa01.webp", "LCK Gen G": "assets/img-60231afcef4e6a3b.webp", "LEC GIANTX": "assets/img-70a84bfd7b9deb8d.webp", "LEC Team Vitality 2": "assets/img-bec645596096edf4.webp", "LPL Rare Atom": "assets/img-a728f9bced417c9c.webp", "LCK OKSavingBank BRION": "assets/img-b39d72ef16714e5b.webp", "LPL Oh My God": "assets/img-cc0f954fc37b5a85.webp"};
const LEAGUE_LOGO_DATA={"LPL":"assets/img-ebd6d08ec8ba5ba2.webp","LEC":"assets/img-64b7caa350d7bdd6.webp","LCK":"assets/img-c190bce7a314e54d.webp","LCS":"assets/img-53fbc6a48f39006e.webp"}
const LOGO_ALIAS={"Gen.G": "LCK Gen G", "Hanwha Life Esports": "LCK Hanwha Life Esports", "T1": "LCK T1", "SK Telecom T1": "LCK T1", "Dplus KIA": "LCK Dplus KIA", "KT Rolster": "LCK KT Rolster", "BNK FEARX": "LCK FearX", "Nongshim RedForce": "LCK Nongshim RedForce", "HANJIN BRION": "LCK OKSavingBank BRION", "KIWOOM DRX": "LCK DRX Small", "DRX": "LCK DRX Small", "DN SOOPers": "LCK Kwangdong Freecs", "Bilibili Gaming": "LPL Bilibili Gaming", "BLG": "LPL Bilibili Gaming", "Anyone's Legend": "LPL Anyone's Legend", "Top Esports": "LPL Top Esports", "TES": "LPL Top Esports", "Invictus Gaming": "LPL Invictus Gaming", "Ninjas in Pyjamas": "LPL Ninjas in Pyjamas", "JD Gaming": "LPL JD Gaming", "Weibo Gaming": "LPL Weibo Gaming", "LNG Esports": "LPL LNG", "EDward Gaming": "LPL Edward Gaming", "Team WE": "LPL Team WE", "LGD Gaming": "LPL LGD Gaming", "ThunderTalk Gaming": "LPL TT Gaming", "Oh My God": "LPL Oh My God", "Ultra Prime": "LPL Ultra Prime", "FunPlus Phoenix": "LPL FunPlus Pheonix", "Royal Never Give Up": "LPL Royal Never Give Up", "Rare Atom": "LPL Rare Atom", "G2 Esports": "LEC G2 Esports", "Karmine Corp": "LEC Karmine Corp", "Movistar KOI": "LEC MAD Lions", "GIANTX": "LEC GIANTX", "Fnatic": "LEC Fnatic", "Team Vitality": "LEC Team Vitality 2", "SK Gaming": "LEC SK Gaming", "Team Heretics": "LEC Team Heretics", "Team BDS": "LEC Team BDS", "Cloud9": "LCS Cloud 9", "Team Liquid": "LCS Team Liquid", "FlyQuest": "LCS Flyquest", "Shopify Rebellion": "LCS Shopify Rebellion", "Dignitas": "LCS Dignitas Black", "100 Thieves": "LCS 100Thieves Logo", "NRG": "LCS NRG", "Immortals": "LCS Immortals Progressive"};
LOGO_DATA["DN SOOPers"]="assets/img-a355ba190355df1d.webp";delete LOGO_DATA["LCK Kwangdong Freecs"];Object.assign(LOGO_ALIAS,{"DN SOOPers":"DN SOOPers","DAMWON Gaming":"LCK Dplus KIA","DWG KIA":"LCK Dplus KIA","Samsung Galaxy":"LCK Gen G","Samsung White":"LCK Gen G"});
const TEAM_LOGOS={/* 예: "T1":"https://.../t1.png" — 비워두면 logos/<코드>.png 를 찾고, 없으면 기존 문자 엠블럼 */};
const LOGO_DIR="logos/";
let CUSTOM_USER_TEAM_LOGO="assets/img-c252e09caa654482.webp";

const USER_LOGO_DB="hallOfLegendsAssets",USER_LOGO_STORE="settings",USER_LOGO_KEY="customTeamLogo";
function openUserLogoDB(){
 return new Promise((resolve,reject)=>{
  if(!("indexedDB" in window)){reject(new Error("이 브라우저는 이미지 저장 기능을 지원하지 않습니다."));return}
  const req=indexedDB.open(USER_LOGO_DB,1);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(USER_LOGO_STORE))db.createObjectStore(USER_LOGO_STORE)};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error("로고 저장소를 열지 못했습니다."));
 });
}
async function loadUserTeamLogo(){
 try{
  const db=await openUserLogoDB();
  const value=await new Promise((resolve,reject)=>{const tx=db.transaction(USER_LOGO_STORE,"readonly");const req=tx.objectStore(USER_LOGO_STORE).get(USER_LOGO_KEY);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error)});
  db.close();if(typeof value==="string"&&/^data:image\/(png|jpeg);base64,/.test(value))CUSTOM_USER_TEAM_LOGO=value;
 }catch(e){console.warn("사용자 로고를 불러오지 못했습니다.",e)}
}
async function storeUserTeamLogo(dataUrl){
 const db=await openUserLogoDB();
 await new Promise((resolve,reject)=>{const tx=db.transaction(USER_LOGO_STORE,"readwrite");tx.objectStore(USER_LOGO_STORE).put(dataUrl,USER_LOGO_KEY);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error("로고 저장 실패"));tx.onabort=()=>reject(tx.error||new Error("로고 저장 취소"))});
 db.close();CUSTOM_USER_TEAM_LOGO=dataUrl;
}
async function clearUserTeamLogo(){
 try{const db=await openUserLogoDB();await new Promise((resolve,reject)=>{const tx=db.transaction(USER_LOGO_STORE,"readwrite");tx.objectStore(USER_LOGO_STORE).delete(USER_LOGO_KEY);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}catch(e){console.warn(e)}
 const defaultMatch=document.querySelector("meta[name='default-team-logo']");
 CUSTOM_USER_TEAM_LOGO=DEFAULT_USER_TEAM_LOGO;
}
const DEFAULT_USER_TEAM_LOGO=CUSTOM_USER_TEAM_LOGO;
async function compressUserLogo(file){
 if(!file||!["image/png","image/jpeg"].includes(file.type))throw new Error("PNG 또는 JPG 파일만 업로드할 수 있습니다.");
 if(file.size>10*1024*1024)throw new Error("원본 이미지는 10MB 이하만 업로드할 수 있습니다.");
 const sourceUrl=URL.createObjectURL(file);
 try{
  const img=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error("이미지를 읽을 수 없습니다."));im.src=sourceUrl});
  let edge=512,blob=null;
  const isPng=file.type==="image/png";
  while(edge>=192){
   const scale=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight));
   const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));
   const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext("2d");if(!ctx)throw new Error("이미지 변환을 시작할 수 없습니다.");
   if(!isPng){ctx.fillStyle="#FFFFFF";ctx.fillRect(0,0,w,h)}
   ctx.drawImage(img,0,0,w,h);
   if(isPng)blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
   else{
    for(const quality of [.84,.78,.70,.62]){
     blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
     if(blob&&blob.size<=300*1024)break;
    }
   }
   if(blob&&blob.size<=300*1024)break;
   edge=Math.floor(edge*.82);
  }
  if(!blob)throw new Error("이미지 변환에 실패했습니다.");
  const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error("변환된 이미지를 읽지 못했습니다."));reader.readAsDataURL(blob)});
  return {dataUrl,size:blob.size,width:Math.min(img.naturalWidth,512),height:Math.min(img.naturalHeight,512)};
 }finally{URL.revokeObjectURL(sourceUrl)}
}
function bindTeamLogoControls(){
 const pick=$("teamLogoFile"),change=$("changeTeamLogo"),restore=$("restoreTeamLogo");
 if(change&&pick)change.onclick=()=>pick.click();
 if(pick)pick.onchange=async()=>{
  const file=pick.files&&pick.files[0];if(!file)return;
  try{
   if(change)change.disabled=true;
   const result=await compressUserLogo(file);
   await storeUserTeamLogo(result.dataUrl);
   toast(`구단 로고를 변경했습니다. (${Math.round(result.size/1024)}KB)`);
   openDock("roster");
  }catch(e){holAlert(e.message||"로고 변경에 실패했습니다.");}
  finally{if(change)change.disabled=false;pick.value=""}
 };
 if(restore)restore.onclick=async()=>{
  if(!await holConfirm("기본 구단 로고로 되돌릴까요?"))return;
  await clearUserTeamLogo();toast("기본 구단 로고로 복원했습니다.");openDock("roster");
 };
}
const JCM_LOGO_DATA="assets/img-99aa6e3dce7eaf7b.webp";
function isJCMPlayer(player){return !!player&&(player.hiddenTeam===true||player.team==="자천모게이밍"||JCM_ROSTER.some(m=>m.n===player.n&&m.pos===player.pos));}
function teamBadgeMarkup(team){if(team==="자천모게이밍")return `<span class="team-crest jcm-team-crest" title="자천모게이밍"><img class="crest-logo" src="${JCM_LOGO_DATA}" alt="자천모게이밍 로고" loading="eager" decoding="async"></span>`;const code=TEAM_BADGE_CODES[team]||String(team||"TEAM").replace(/[^A-Za-z]/g,"").slice(0,3).toUpperCase()||"CLB";const color=TEAM_ACCENTS[team]||"#7899c8";const isUserTeam=typeof state!=="undefined"&&state&&team===state.club;const url=(isUserTeam?CUSTOM_USER_TEAM_LOGO:null)||TEAM_LOGOS[team]||LOGO_DATA[LOGO_ALIAS[team]]||(LOGO_DIR+code+".png");return `<span class="team-crest ${isUserTeam?"user-team-crest":""}" style="--crest-accent:${color}" title="${team||"팀"}">${code}<img class="crest-logo" src="${url}" alt="${team||"팀"} 로고" onload="this.parentNode.classList.add('has-logo')" onerror="this.remove()" loading="eager" decoding="async"></span>`}
const VERIFIED_GROUP_PORTRAIT='https://cmsassets.rgpub.io/sanity/images/dsfx7636/news_live/9066554fee99c0cd597c8fa8bef3245cdc96a302-1920x1080.png';
const LCK_FIRST_TEAM_CROP={"Zeus":"12% 38%","Kanavi":"32% 38%","Chovy":"51% 38%","Peyz":"70% 38%","Keria":"89% 38%"};
function playerAvatarMarkup(player){
 if(!player)return '?';
 const photo=fmPlayerPortrait(player);
 const initial=fmSafeText(String(player.n||'?').trim().charAt(0)||'?');
 return photo.url?`<img src="${fmSafeText(photo.url)}" alt="" aria-label="${fmSafeText(player.n||'선수')}" loading="lazy" decoding="async" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'player-avatar-initial',textContent:'${initial}'}))">`:initial;
}
function leaguePlayerPortraitMarkup(name,role,team,season=2027){
 const pool=PLAYERS[role]||[];
 const candidates=pool.filter(p=>p.n===name).sort((a,b)=>Math.abs((Number(a.season)||2026)-season)-Math.abs((Number(b.season)||2026)-season));
 const source=candidates.find(p=>String(p.team||p.seasonTeam||"")===team)||candidates[0]||{n:name,team,season,seasonTeam:team};
 const crop=typeof LCK_FIRST_TEAM_CROP!=="undefined"?LCK_FIRST_TEAM_CROP[name]:null;return `<span class="league-player-face archive-player-face" style="--archive-photo-position:${crop||"center 22%"}">${playerAvatarMarkup(source)}</span>`;
}
function normalizeRosterOrder(){
 if(!state||!Array.isArray(state.roster))return;
 // Older saves can contain a compacted roster after a player was released.
 // The saved pos field is authoritative; array position must never define a player's role.
 state.roster.forEach((p,i)=>{if(!POS.includes(p.pos))p.pos=POS[i]||"SUP";});
 state.roster.sort((a,b)=>POS.indexOf(a.pos)-POS.indexOf(b.pos));
}
function renderRoster(target){normalizeRosterOrder();const roster=state?.roster||[];const palette=TEAM_COLORS.find(c=>c.id===state?.teamColor)||TEAM_COLORS[0];const accent=palette.accent;const accentInk=palette.accentInk||"#FFFFFF";$(target).innerHTML=POS.map((p,i)=>{const x=roster[i];if(x&&isJCMPlayer(x)){x.hiddenTeam=true;x.r=98;x.stats={...(x.stats||{}),laning:98,mechanics:98,teamfight:98,macro:98,consistency:98,championPool:98};x.abilities={...(x.abilities||{}),laning:98,mechanics:98,teamfight:98,macro:98,consistency:98,championPool:98};}return `<div class="player-card ${x?"":"empty"}" data-player-pos="${p}" role="${x?"button":"group"}" tabindex="${x?0:-1}" style="--roster-accent:${accent};--roster-ink:${accentInk}"><div class="pos">${p}</div><div class="avatar ${x&&LCK_FIRST_TEAM_CROP[x.n]?"photo":""}">${x?playerAvatarMarkup(x):"?"}</div><div class="name">${x?x.n:"미영입"}</div><div class="club">${x?`${teamBadgeMarkup(x.team)} ${x.season||2026} · ${x.team}`:"선수 대기"}</div><div class="ovr">${x?x.r+" OVR":"—"}</div></div>`}).join("");if(target==="rosterGrid")$("rosterCount").textContent=`${roster.length} / 5`}
function updateRecruit(){
 const i=state.roster.length;
 $("rouletteBudget").textContent=`팀 공용 추가 재추첨 ${state.rerollsLeft??2}회 남음 · 각 포지션 기본 1회`;
 $("positionName").textContent=POS[i]||"COMPLETE";
 $("positionCount").textContent=`${Math.min(i+1,5).toString().padStart(2,"0")} / 05`;
 $("recruitProgress").style.width=(i/5*100)+"%";
 $("spinBtn").textContent=i<5?`${POS[i]} 룰렛 돌리기`:"주전 5명 구성 완료";
 $("spinBtn").disabled=i>=5;
 $("revealAction").classList.toggle("hidden",!spinResult);
 renderRoster("rosterGrid");
 const progress=$("recruitRosterProgressLabel"),bar=$("recruitRosterProgressBar"),hint=$("recruitRosterProgressHint");
 if(progress)progress.textContent=`${i} / 5`;
 if(bar)bar.style.width=`${i/5*100}%`;
 if(hint)hint.textContent=i<5?`다음 영입 포지션 · ${POS[i]}`:"선발 5인 구성이 완료됐습니다.";
}
function availableFor(pos){
 const used=new Set(state.roster.map(holCareerKey));
 const tracked=state.careerSystems?.players||{};
 return (PLAYERS[pos]||[]).filter(p=>!used.has(holCareerKey(p))&&!Object.hasOwn(tracked,holCareerKey(p)));
}
function playerLeagueAffiliation(player){
 const team=String(player?.team||player?.seasonTeam||player?.currentTeam||"").trim().toLowerCase();
 // Current league rosters are checked first, then historical organization aliases.
 for(const [league,teams] of Object.entries(ROSTERS_BY_LEAGUE||{})){
  if(Object.entries(teams||{}).some(([club,names])=>String(club).toLowerCase()===team || (names||[]).includes(player?.n)))return league;
 }
 const aliases={
  LCK:["t1","sk telecom t1","sk telecom","skt","gen.g","samsung galaxy","samsung white","samsung blue","ssw","ssb","kt rolster","kt arrows","kt bullets","rox tigers","koo tigers","ge tigers","longzhu gaming","kingzone dragonx","kingzone","dragonx","drx","damwon gaming","dwg kia","damwon kia","dplus kia","dplus","hanwha life esports","hanwha life","hle","griffin","afreeca freecs","afreeca","freecs","jin air green wings","jin air","kongdoo monster"," bbq olivers","bbq olivers","najin","najin sword","immortals"],
  LPL:["bilibili gaming","blg","edward gaming","edg","royal never give up","rng","royal club","invictus gaming","ig","funplus phoenix","fpx","jd gaming","jdg","top esports","tes","weibo gaming","wbg","lng esports","lng","oh my god","omg","team we","we","victory five","v5","ninjas in pyjamas","nip","anyone's legend","al","suning","sn","lgd gaming","lgd","tt gaming","thunder talk","rare atom","ra","ultra prime","up"]
 };
 for(const [league,names] of Object.entries(aliases))if(names.includes(team))return league;
 return null;
}
function rouletteWeight(player){
 const affiliation=playerLeagueAffiliation(player);
 const selected=String(state?.league||"").toUpperCase();
 let leagueWeight=1;
 // LCK/LPL career modes give both East Asian leagues a 2x regional preference.
 if((selected==="LCK"||selected==="LPL")&&(affiliation==="LCK"||affiliation==="LPL"))leagueWeight=2;
 // Preserve the existing 2x home-league preference for other career modes.
 else if(affiliation===selected)leagueWeight=2;
 // General season cards dated 2026 or earlier receive a 2.1x multiplier.
 // Explicit historical team-season cards receive a 3x multiplier instead.
 const season=Number(player?.season||player?.y||0);
 const historicalWeight=player?.historyCard?3:(season>0&&season<=2026?2.1:1);
 return leagueWeight*historicalWeight;
}
function weightedRoulettePick(pool,boostElite=false){
 // V66 elite boost remains intact. Hidden JCM cards use half the weighted appearance
 // probability of Faker's MID card, normalized to the active position pool.
 const baseWeight=p=>rouletteWeight(p)*(boostElite&&Number(p.r)>=95?2:1);
 const hidden=pool.filter(p=>p.hiddenTeam);
 const ordinary=pool.filter(p=>!p.hiddenTeam);
 const weights=new Map(ordinary.map(p=>[p,baseWeight(p)]));
 if(hidden.length){
  const mid=PLAYERS.MID.filter(p=>!p.hiddenTeam),faker=mid.find(p=>p.n==="Faker");
  const midTotal=mid.reduce((sum,p)=>sum+baseWeight(p),0);
  const fakerProbability=faker&&midTotal?baseWeight(faker)/midTotal:0;
  const targetProbability=fakerProbability*.5;
  const ordinaryTotal=ordinary.reduce((sum,p)=>sum+baseWeight(p),0);
  const hiddenWeight=targetProbability>0&&targetProbability<1?ordinaryTotal*targetProbability/(1-targetProbability):0;
  hidden.forEach(p=>weights.set(p,hiddenWeight/hidden.length));
 }
 const total=pool.reduce((sum,p)=>sum+(weights.get(p)||0),0);
 let roll=Math.random()*total;
 for(const p of pool){roll-=weights.get(p)||0;if(roll<0)return p;}
 return pool[pool.length-1];
}
function roulettePlayerForPortrait(name,team,year){
 if(!name)return null;
 for(const role of POS){
  const list=PLAYERS[role]||[];
  const exact=list.find(p=>p.n===name&&String(p.team||p.seasonTeam||"")===String(team||"")&&Number(p.season||2026)===Number(year||2026));
  if(exact)return exact;
 }
 for(const role of POS){const found=(PLAYERS[role]||[]).find(p=>p.n===name&&Number(p.season||2026)===Number(year||2026));if(found)return found;}
 for(const role of POS){const found=(PLAYERS[role]||[]).find(p=>p.n===name);if(found)return found;}
 return {n:name,team,season:year,seasonTeam:team};
}
function renderReel(team,year,spT,spY,name){
 const player=name?roulettePlayerForPortrait(name,team,year):null;
 const photoSources=player&&typeof holPortraitSources==="function"?holPortraitSources(player):(player&&fmPlayerPortrait(player).url?[fmPlayerPortrait(player).url]:[]);
 const initial=name?fmSafeText(String(name).trim().charAt(0)||"?"):"?";
 const face=name?(photoSources.length?`<img class="roulette-player-face" src="${fmSafeText(photoSources[0])}" alt="${fmSafeText(name)}" aria-label="${fmSafeText(name)}" data-portrait-sources="${fmSafeText(JSON.stringify(photoSources))}" data-portrait-index="0" loading="eager" decoding="async" onerror="holPortraitLoadFallback(this)">`:`<span class="roulette-player-face roulette-player-initial">${initial}</span>`):"";
 $("rouletteName").innerHTML=`<div class="ro-reel"><div class="ro-col ${spT?"spinning":"locked"}"><small>TEAM</small>${teamBadgeMarkup(team)}<b>${team}</b></div><div class="ro-col ${spY?"spinning":"locked"}"><small>YEAR</small><b class="ro-year">${year}</b></div></div>${name?`<div class="roulette-reveal-player">${face}<div class="ro-player">${fmSafeText(name)}</div></div>`:`<div class="ro-player">?</div>`}`
}
function spin(){if(spinBusy||state.roster.length>=5)return;const pos=POS[state.roster.length];if(spinResult&&((state.rerollsLeft??2)<=0)){toast("팀 공용 추가 룰렛 기회를 모두 사용했습니다. 현재 선수를 확정해 주세요.");return}const isReroll=!!spinResult;if(isReroll){state.rerollsLeft--;state.rerollUsed=(state.rerollUsed||0)+1;save()}spinBusy=true;spinResult=null;$("spinBtn").disabled=true;$("revealAction").classList.add("hidden");const pool=availableFor(pos);if(!pool.length){spinBusy=false;$("spinBtn").disabled=false;toast("해당 포지션의 후보가 없습니다.");return}let ticks=0;const target=weightedRoulettePick(pool);const iv=setInterval(()=>{const p=weightedRoulettePick(pool);renderReel(ticks<16?p.team:target.team,ticks<24?(p.season||2026):(target.season||2026),ticks<16,ticks<24,"");$("rouletteTeam").textContent=ticks<16?"소속팀 추첨 중…":ticks<24?"시즌 추첨 중…":"선수 공개 직전…";if(++ticks>=30){clearInterval(iv);spinResult=target;if(target.hiddenTeam)window.showJCMReveal?.();renderReel(target.team,target.season||2026,false,false,target.n);$("rouletteTeam").textContent=`${spinResult.season||2026} 시즌 · ${spinResult.team} · ${spinResult.ach} · 종합 ${spinResult.r}`;const box=$("rouletteBox");if(box)box.classList.toggle("legend-burst",spinResult.r>=95);if(spinResult.r>=95){launchConfetti();toast("LEGENDARY! OVR 95+ 선수를 영입 후보로 발견했습니다!")} $("revealAction").classList.remove("hidden");spinBusy=false;$("spinBtn").disabled=false;$("spinBtn").textContent=(state.rerollsLeft??2)>0?"다시 돌리기 (팀 공용 기회 사용)":"현재 선수 확정";updateRecruit()}},80)} 

(function(){const pe=PLAYERS.JUG.find(p=>p.n==="Peanut"&&p.season===2024&&p.team==="Gen.G");if(pe){pe.team=pe.currentTeam=pe.seasonTeam="Hanwha Life Esports";pe.achievementTeam="Hanwha Life Esports (2024)";pe.ach="LCK 우승 경력"}})();
function launchConfetti(){["✦","★","◆","✧","✦","★","◆","✧"].forEach((s,i)=>{const e=document.createElement("span");e.className="confetti";e.textContent=s;e.style.left=(12+i*10)+"%";e.style.animationDelay=(i*.07)+"s";document.body.appendChild(e);setTimeout(()=>e.remove(),2100)})}
function confirmPlayer(){if(!spinResult)return;$("spinBtn").classList.remove("hidden");state.roster.push({...spinResult,pos:POS[state.roster.length],phaseStats:buildInGamePhaseStats(spinResult,POS[state.roster.length]),contractSeasons:0,stats:{games:0,w:0,l:0,k:0,d:0,a:0,mvp:0,rating:0}});spinResult=null;$("rouletteBox")?.classList.remove("legend-burst");save();if(state.roster.length===5){updateRecruit();$("recruitProgress").style.width="100%";$("positionName").textContent="ROSTER COMPLETE";$("rouletteName").textContent="주전 5명 영입 완료!";$("rouletteTeam").textContent="이제 세계 무대에 도전할 준비가 끝났습니다.";$("spinBtn").classList.add("hidden");$("revealAction").classList.add("hidden");const b=document.createElement("button");b.id="enterSeason";b.textContent="시즌 시작하기 →";b.style.marginTop="9px";$("recruit").querySelector(".panel").appendChild(b);b.onclick=enterSeason}else updateRecruit()}
function enterSeason(){state.phase=0;state.round=0;state.record={w:0,l:0};state.results=[];state.history=[];state.finished=false;initLeagueTable();save();renderDashboard();show("dashboard")}
function teamPower(){
 const base=state.roster.reduce((s,p)=>s+Number(p.r),0)/Math.max(1,state.roster.length)+(isJCMFullRoster()?3:0);
 const t=state.tactics||{},roster=state.roster||[];
 const stat=(p,k)=>Number(p?.abilities?.[k]??p?.stats?.[k]??0);
 const avg=(keys)=>roster.reduce((s,p)=>s+Math.max(...keys.map(k=>stat(p,k)),0),0)/Math.max(1,roster.length);
 let fit=0;
 if(t.macro==="early")fit+=(avg(["laning","mechanics"])-75)*.025;
 if(t.macro==="late")fit+=(avg(["consistency","macro"])-75)*.025;
 if(t.jungle==="top"||t.jungle==="mid"||t.jungle==="bot")fit+=.25+(stat(roster[1],"macro")-75)*.025;
 if(t.combat==="aggressive")fit+=(avg(["mechanics","teamfight"])-75)*.025;
 if(t.combat==="teamfight")fit+=(avg(["teamfight","macro"])-75)*.025;
 if(t.combat==="pick")fit+=(avg(["mechanics","consistency"])-75)*.02;
 if(t.combat==="avoid")fit+=(avg(["macro","consistency"])-75)*.02;
 const {chemistry,synergy}=holTeamChemistry(roster);
 // 전술 효과는 경기마다 조합·상대에 따라 holTacticContext에서 계산한다(고정 보너스 제거).
 return holRoundCareer(base+chemistry+synergy);
}
function getOpponents(){return (state.opponentTeams||OPPONENTS[state.league]||OPPONENTS.LCK).filter(n=>n!==state.club)}
function initLeagueTable(){
 const names=[state.club,...getOpponents()];
 state.leagueTable=names.map(n=>({n,w:0,l:0,played:0}));
}
function buildRoundRobin(names){
 const arr=names.slice();if(arr.length%2)arr.push("BYE");
 const n=arr.length, rounds=[];
 for(let r=0;r<n-1;r++){
  const games=[];
  for(let i=0;i<n/2;i++){const a=arr[i],b=arr[n-1-i];if(a!=="BYE"&&b!=="BYE")games.push([a,b]);}
  rounds.push(games);
  arr.splice(1,0,arr.pop());
 }
 return rounds;
}
function currentLeagueFixture(){
 const rounds=buildRoundRobin([state.club,...getOpponents()]);
 return rounds[state.round%rounds.length].find(g=>g.includes(state.club));
}
function makeMatch(){
 const leaguePhase=state.phase===0||state.phase===2;
 const fixture=leaguePhase?currentLeagueFixture():null;
 const opps=(state.phase===1||state.phase===3)?GLOBAL_OPPONENTS.filter(n=>n!==state.club):getOpponents();
 const opp=fixture?fixture.find(n=>n!==state.club):opps[(state.round+state.phase*2)%opps.length];
 const names=["스프링 정규시즌","스프링 플레이오프","MSI 그룹 스테이지","MSI 토너먼트","서머 정규시즌","서머 플레이오프","월드 챔피언십"];
 return {phase:state.phase,round:state.round,opponent:opp,label:names[state.phase===0?(state.round<9?0:1):state.phase===1?(state.round<3?2:3):state.phase===2?(state.round<9?4:5):6]||"대회 경기",bo:((state.phase===0||state.phase===2)&&state.round<9)?1:(state.phase===3?5:3)};
}
function simulateOtherLeagueMatches(){
 const rounds=buildRoundRobin([state.club,...getOpponents()]);
 const otherGames=(rounds[state.round%rounds.length]||[]).filter(g=>!g.includes(state.club));
 for(const [a,b] of otherGames){
  const pa=teamRating(a),pb=teamRating(b);
  const formA=(Math.random()-.5)*2.4,formB=(Math.random()-.5)*2.4;
  // 정규시즌 다른 팀 경기도 Bo3로 계산(한 판 확률만 쓰면 강팀 순위가 너무 흔들림).
  let gw=0,gl=0;const pg=1/(1+Math.exp(-((pa+formA)-(pb+formB))/8.5));while(gw<2&&gl<2){if(Math.random()<pg)gw++;else gl++}const winA=gw===2;
  updateTable(a,winA);updateTable(b,!winA);
 }
}
function teamRating(name){
 if(name===state.club)return teamPower();
 const powerDb=state.season>=2027?TEAM_POWER_2027:TEAM_POWER;
 let value=null;for(const league of Object.keys(powerDb)){if(powerDb[league]?.[name]!=null){value=Number(powerDb[league][name]);break}}
 if(value==null)value=80+[...String(name)].reduce((sum,char)=>sum+char.charCodeAt(0),0)%9;
 // Pre-2026 careers should not face modern-era power ratings at full strength.
 // Compress the current reference ratings toward the league baseline for older seasons.
 if(Number(state.season)<2026)return Math.round(85+(value-85)*.55);
 return value;
}
function updateTable(name,win){
 if(!state.leagueTable)initLeagueTable();
 const row=state.leagueTable.find(x=>x.n===name);if(!row)return;
 row.played++;if(win)row.w++;else row.l++;
}
function phaseMatches(){const p=state.phase;if(p>=4)return 0;if(p===1||p===3)return ensureIntl().done?0:99;
 const L=((state.lgS=state.lgS||{})[p]=state.lgS[p]||{});if(state.round<9)return 9;
 if(L.po==null)L.po=[...state.leagueTable].sort((a,b)=>b.w-a.w||a.l-b.l).map(x=>x.n).indexOf(state.club)<6;
 return L.po?(L.out!=null?state.round:12):9}
function applyTeamTheme(){if(!state)return;const palette=TEAM_COLORS.find(c=>c.id===state.teamColor)||TEAM_COLORS.find(c=>c.accent===state.teamColor)||TEAM_COLORS[0];document.documentElement.style.setProperty("--team-accent",palette.accent);document.documentElement.style.setProperty("--team-bg",palette.bg);document.documentElement.style.setProperty("--team-ink",palette.ink);document.documentElement.style.setProperty("--brand-accent",palette.accent);return palette}

function renderMatchOverview(){
 if(!state)return;
 const recent=$("recentMatchCards"),upcoming=$("upcomingMatchCards");
 if(recent){
  const rows=(Array.isArray(state.results)?state.results:[]).slice(-3).reverse();
  recent.innerHTML=rows.length?rows.map(r=>`<article class="recent-match-card">
   <div class="recent-match-top"><span class="recent-match-phase">${r.label||"리그 경기"}</span><span class="recent-match-result ${r.win?"win":"loss"}">${r.win?"WIN":"LOSS"}</span></div>
   <div class="recent-match-score">${r.score||"—"}</div>
   <div class="recent-match-opponent">vs ${r.opponent||"상대 팀"}</div>
  </article>`).join(""):'<div class="match-overview-empty">아직 진행한 경기가 없습니다.</div>';
 }
 if(upcoming){
  if(state.phase>=4){upcoming.innerHTML='<div class="match-overview-empty">이번 시즌 일정이 모두 종료되었습니다.</div>';return}
  const originalPhase=state.phase,originalRound=state.round;
  const items=[];
  try{
   for(let i=0;i<3;i++){
    state.phase=originalPhase;
    state.round=originalRound+i;
    const m=makeMatch();
    if(m?.opponent)items.push(m);
   }
  }catch(e){console.warn("다음 경기 일정 표시 오류",e)}
  finally{state.phase=originalPhase;state.round=originalRound}
  upcoming.innerHTML=items.length?items.map((m,i)=>`<article class="upcoming-match-card">
   <div class="upcoming-match-date">${i===0?"NEXT MATCH":`UPCOMING · ${i+1}`}</div>
   <div class="upcoming-match-versus"><span>${state.club}</span><span class="vs">VS</span><span>${m.opponent}</span></div>
   <div class="upcoming-match-label">${m.label||"리그 경기"} · BO${m.bo||1}</div>
  </article>`).join(""):'<div class="match-overview-empty">예정된 경기가 없습니다.</div>';
 }
}

function renderMatchScouting(match){
 const card=$("matchScouting");if(!card)return;
 if(!match||state.phase>=4){card.classList.add("hidden");card.innerHTML="";return}
 const seasonRoster=state.season>=2027?ROSTERS_BY_LEAGUE_2027[state.league]:null;
 const opponentNames=seasonRoster?.[match.opponent]||ROSTERS_BY_LEAGUE[state.league]?.[match.opponent]||[];
 const pool=POS.flatMap(pos=>(PLAYERS[pos]||[]).map(player=>({...player,pos})));
 const opponentPlayers=opponentNames.map((name,index)=>{
  const pos=POS[index]||"MID",records=pool.filter(player=>player.n===name&&player.pos===pos);
  const best=records.sort((a,b)=>(Number(b.r)||0)-(Number(a.r)||0))[0];
  return {name,pos,r:Number(best?.r)||78};
 });
 const ace=opponentPlayers.slice().sort((a,b)=>b.r-a.r)[0]||{name:"상대 핵심 선수",pos:"MID",r:0};
 const banByPosition={TOP:"크산테",JUG:"바이",MID:"아리",ADC:"칼리스타",SUP:"라칸"};
 const targetLane=ace.pos==="TOP"||ace.pos==="JUG"?"바텀":ace.pos==="ADC"||ace.pos==="SUP"?"탑":"탑";
 const customLane=state.tactics?.jungle;
 const laneText=customLane&&customLane!=="balanced"?`${({top:"탑",mid:"미드",bot:"바텀"})[customLane]||"균형"} 집중 동선`:`${targetLane} 집중 동선 추천`;
 card.innerHTML=`<span class="match-scouting-kicker">MATCH SCOUTING · ${fmSafeText(match.label||"다음 경기")}</span><div class="match-scouting-line"><span><b>상대 에이스</b> ${fmSafeText(ace.name)} <i>${ace.pos}</i></span><span><b>추천 밴</b> ${banByPosition[ace.pos]||"아리"}</span><span><b>운영 방향</b> 정글 ${laneText}</span></div><button type="button" id="openMatchTactics">전술 조정</button>`;
 card.classList.remove("hidden");
 $("openMatchTactics").onclick=()=>openDock("prepare");
}
function renderHomeStandings(){const root=$("homeLeagueStandings");if(!root||!state)return;const rows=[...(state.leagueTable||[])].sort(compareLeagueTeams);$("homeStandingsLeague").textContent=state.league||"리그";root.innerHTML=rows.map((team,index)=>{const played=Number(team.w||0)+Number(team.l||0),rate=played?Math.round(Number(team.w||0)/played*100):0;return `<div class="home-standings-row ${team.n===state.club?"is-user":""}"><span class="home-standings-rank">${index+1}</span><span class="home-standings-team">${teamBadgeMarkup(team.n)}<b>${fmSafeText(team.n)}</b></span><span class="home-standings-record">${team.w}-${team.l}</span><span class="home-standings-rate">${rate}%</span></div>`}).join("")||'<p class="tiny">순위가 아직 없습니다.</p>'}
function renderDashboard(){if(!state)return;normalizeRosterOrder();setTimeout(syncQuick,0);applyTeamTheme();const dashPanel=$("dashClub")?.closest(".panel");if(dashPanel&&!dashPanel.querySelector(".arena-banner")){const arena=document.createElement("div");arena.className="arena-banner";arena.innerHTML=`<div class="arena-copy"><b>CHZZK LoL PARK · MATCH DAY</b><span>THE HOME OF LCK · KOREA</span></div>`;dashPanel.insertBefore(arena,dashPanel.firstChild)}$("dashClub").textContent=state.club;$("dashLeague").textContent=`${state.league} · ${state.season} SEASON`;$("dashPhase").textContent=PHASES[state.phase]?.name||"결산";$("teamPower").textContent=`팀 전력 ${teamPower()}`;$("recordWL").textContent=`${state.record.w}-${state.record.l}`;$("winRate").textContent=`${state.record.w+state.record.l?Math.round(state.record.w/(state.record.w+state.record.l)*100):0}%`;$("matchesPlayed").textContent=state.results.length;$("seasonYear").textContent=`${state.season} SEASON`;$("stageList").innerHTML=PHASES.map((p,i)=>`<div class="stage ${i<state.phase?"done":i===state.phase?"current":""}">${p.name}</div>`).join("");const phase=PHASES[state.phase];$("phaseKicker").textContent=phase.kicker;$("roadmapCurrent").textContent=`${phase.kicker} · ${phase.name}`;$("roadmapCurrentMeta").textContent=state.phase<4?`현재 ${state.round+1}번째 경기 진행 단계`:"시즌 결산 단계";$("phaseTitle").textContent=phase.name+([" 정규시즌"," 국제대회"," 정규시즌"," 토너먼트"," 결산"][state.phase]||"");$("phaseDesc").textContent=phase.desc;const total=phaseMatches();$("phaseProgress").textContent=total?`${state.round+1} / ${total}`:"완료";if(state.phase<4){const m=makeMatch();$("nextMatch").innerHTML=`<div class="match-card"><div class="team-side">${teamBadgeMarkup(state.club)}<b>${state.club}</b><small>${state.league}</small></div><div class="versus">VS</div><div class="team-side">${teamBadgeMarkup(m.opponent)}<b>${m.opponent}</b><small>${m.label} · BO${m.bo}</small></div></div>${(state.season>=2027?ROSTERS_BY_LEAGUE_2027[state.league]?.[m.opponent]:ROSTERS_BY_LEAGUE[state.league]?.[m.opponent])?`<div class="opponent-roster"><span>상대 선발 라인업</span>${(state.season>=2027?ROSTERS_BY_LEAGUE_2027[state.league]?.[m.opponent]:ROSTERS_BY_LEAGUE[state.league]?.[m.opponent]).map((n,i)=>`<b>${POS[i]} · ${n}</b>`).join("")}</div>`:""}`;$("playMatch").textContent="경기 진행하기 →";$("playMatch").disabled=false}else{$("nextMatch").innerHTML="";$("playMatch").textContent="시즌 결산 보기";$("playMatch").disabled=false}renderMatchScouting(state.phase<4?makeMatch():null);renderHomeStandings();renderMatchOverview();renderQuickRecords();save()}
function renderQuickRecords(){const roster=state.roster;$("quickRecords").innerHTML=roster.map(p=>`<div class="record-row"><span>${p.pos} · <strong>${p.n}</strong></span><span>${p.stats.games}경기 · ${p.stats.mvp} MVP</span></div>`).join("")}

let DRAFT_PATCH="16.23.1";
const DD_VERSIONS=["16.23.1","16.22.1","16.21.1","16.20.1","16.19.1"];
const DD_PLACEHOLDER="data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'><rect width='48' height='48' fill='#1e2328'/><text x='24' y='31' font-size='22' text-anchor='middle' fill='#785a28' font-family='sans-serif'>?</text></svg>");
function ddImgFix(img){const m=/\/cdn\/([^/]+)\/img\/champion\/(.+)$/.exec(img.src);const n=(+img.dataset.dd||0)+1;img.dataset.dd=n;if(m){const v=DD_VERSIONS.filter(x=>x!==m[1])[n-1];if(v){img.src="https://ddragon.leagueoflegends.com/cdn/"+v+"/img/champion/"+m[2];return}}img.onerror=null;img.src=DD_PLACEHOLDER}
async function resolveDdVersion(){try{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);const r=await fetch("https://ddragon.leagueoflegends.com/api/versions.json",{signal:c.signal});clearTimeout(t);if(r.ok){const v=await r.json();if(Array.isArray(v)&&v.length){DD_VERSIONS.splice(0,DD_VERSIONS.length,...v.slice(0,6));DRAFT_PATCH=v[0]}}}catch(e){}}
const FALLBACK_CHAMPS=["Aatrox","Ahri","Akali","Akshan","Alistar","Ambessa","Amumu","Anivia","Annie","Aphelios","Ashe","Aurelion Sol","Aurora","Azir","Bard","Bel'Veth","Blitzcrank","Brand","Braum","Briar","Caitlyn","Camille","Cassiopeia","Cho'Gath","Corki","Darius","Diana","Dr. Mundo","Draven","Ekko","Elise","Evelynn","Ezreal","Fiddlesticks","Fiora","Fizz","Galio","Gangplank","Garen","Gnar","Gragas","Graves","Gwen","Hecarim","Heimerdinger","Hwei","Illaoi","Irelia","Ivern","Janna","Jarvan IV","Jax","Jayce","Jhin","Jinx","Kai'Sa","Kalista","Karma","Karthus","K'Sante","Kassadin","Katarina","Kayle","Kayn","Kennen","Kha'Zix","Kindred","Kled","Kog'Maw","LeBlanc","Lee Sin","Leona","Lillia","Lissandra","Lucian","Lulu","Lux","Malphite","Malzahar","Maokai","Master Yi","Mel","Milio","Miss Fortune","Mordekaiser","Morgana","Naafiri","Nami","Nasus","Nautilus","Neeko","Nidalee","Nilah","Nocturne","Nunu & Willump","Olaf","Orianna","Ornn","Pantheon","Poppy","Pyke","Qiyana","Quinn","Rakan","Rammus","Rek'Sai","Rell","Renata Glasc","Renekton","Rengar","Riven","Rumble","Ryze","Samira","Sejuani","Senna","Seraphine","Sett","Shaco","Shen","Shyvana","Singed","Sion","Sivir","Skarner","Smolder","Sona","Soraka","Swain","Sylas","Syndra","Tahm Kench","Taliyah","Talon","Taric","Teemo","Thresh","Tristana","Trundle","Tryndamere","Twisted Fate","Twitch","Udyr","Urgot","Varus","Vayne","Veigar","Vel'Koz","Vex","Vi","Viego","Viktor","Vladimir","Volibear","Warwick","Wukong","Xayah","Xerath","Xin Zhao","Yasuo","Yone","Yorick","Yunara","Yuumi","Zaahen","Zac","Zed","Zeri","Ziggs","Zilean","Zoe","Zyra","Locke"];
function fallbackDraftChampion(name){
 const raw=name.replace(/[^a-zA-Z]/g,""),aliases={BelVeth:"Belveth",ChoGath:"Chogath",KaiSa:"Kaisa",KhaZix:"Khazix",LeBlanc:"Leblanc",NunuWillump:"Nunu",RenataGlasc:"Renata",VelKoz:"Velkoz",Wukong:"MonkeyKing"};
 const id=aliases[raw]||raw;
 return {id,name,nameKo:"",nameEn:name,title:"",img:`https://ddragon.leagueoflegends.com/cdn/${DRAFT_PATCH}/img/champion/${id}.png`};
}
let DRAFT_CHAMPIONS=FALLBACK_CHAMPS.map(fallbackDraftChampion);
let draftChampionLoadPromise=null;
async function loadDraftChampions(){
 if(draftChampionLoadPromise)return draftChampionLoadPromise;
 draftChampionLoadPromise=(async()=>{await resolveDdVersion();
  const base=`https://ddragon.leagueoflegends.com/cdn/${DRAFT_PATCH}/data/`;
  try{
   const [krRes,enRes]=await Promise.all([fetch(`${base}ko_KR/champion.json`,{cache:"force-cache"}),fetch(`${base}en_US/champion.json`,{cache:"force-cache"})]);
   if(!krRes.ok)throw new Error("Korean champion data unavailable");
   const kr=await krRes.json();
   let en={data:{}};if(enRes.ok)en=await enRes.json();
   DRAFT_CHAMPIONS=Object.values(kr.data).map(c=>({id:c.id,name:c.name,nameKo:c.name,nameEn:en.data?.[c.id]?.name||c.id,title:c.title,img:`https://ddragon.leagueoflegends.com/cdn/${DRAFT_PATCH}/img/champion/${c.image.full}`})).sort((a,b)=>a.name.localeCompare(b.name,"ko"));
  }catch(e){
   // Keep fallback names searchable in English; Korean locale data replaces these as soon as it loads.
   DRAFT_CHAMPIONS=FALLBACK_CHAMPS.map(fallbackDraftChampion);
  }
  return DRAFT_CHAMPIONS;
 })();
 return draftChampionLoadPromise;
}
// Standard pro draft order:
// Phase 1 bans: B/R/B/R/B/R (3 each)
// Phase 1 picks: B1 → R2 → B2 → R1 (3 each; the 1-2-2-1 sequence)
// Phase 2 bans: R/B/R/B (2 each)
// Phase 2 picks: R1 → B2 → R1 (2 each; total 5 picks per side)
const DRAFT_ACTIONS=[
 {kind:"ban",side:"blue"},{kind:"ban",side:"red"},{kind:"ban",side:"blue"},{kind:"ban",side:"red"},{kind:"ban",side:"blue"},{kind:"ban",side:"red"},
 {kind:"pick",side:"blue"},{kind:"pick",side:"red"},{kind:"pick",side:"red"},{kind:"pick",side:"blue"},{kind:"pick",side:"blue"},{kind:"pick",side:"red"},
 {kind:"ban",side:"red"},{kind:"ban",side:"blue"},{kind:"ban",side:"red"},{kind:"ban",side:"blue"},
 {kind:"pick",side:"red"},{kind:"pick",side:"blue"},{kind:"pick",side:"blue"},{kind:"pick",side:"red"}
];
let activeDraft=null;
function beginDraft(){
 if(matchBusy)return;
 holOpenDraft(makeMatch());
}
// 다전제(BO3·BO5)는 피어리스: 앞 세트에서 양 팀이 고른 챔피언은 이후 세트에서 아무도 못 고른다.
// opts.locked = 잠긴 챔피언 id, opts.side = 이번 세트 진영, opts.game = 세트 번호.
function holIsSeries(m){return !!(m&&(m.playoff||(m.bo||1)>1))}
function holOpenDraft(m,opts={}){
 setModalMode("draft");
 const locked=[...new Set(opts.locked||[])];
 activeDraft={match:m,actions:DRAFT_ACTIONS.map(x=>({...x})),index:0,bans:{blue:[],red:[]},picks:{blue:[],red:[]},used:locked.slice(),fearless:locked,seriesGame:holIsSeries(m)?(opts.game||1):0,champions:DRAFT_CHAMPIONS.slice(),side:opts.side||(Math.random()<.5?"blue":"red")};
 const d=activeDraft;
 loadDraftChampions().then(list=>{DRAFT_CHAMPIONS=list;if(activeDraft===d&&d.index===0){d.champions=list;renderDraft();}}).catch(()=>{});
 $("matchModalTitle").textContent="CHAMPION SELECT";
 $("matchBody").innerHTML=`<div class="draft-wrap"><div id="draftMain"></div><details class="hol-draft-source"><summary>밴픽 판단 데이터</summary><p>프로 경기 밴픽 DB: ${PRO_DRAFT_DATA.snapshot}. 기존 선수별 챔피언 선호도·포지션·대회 메타를 반영합니다. 표본이 없는 선수는 포지션·메타 추정치를 사용합니다.</p></details></div>`;
 $("matchOverlay").classList.remove("hidden");$("closeMatch").classList.toggle("hidden",(opts.game||1)>1);
 renderDraft();
}
function draftSideName(side){return side===activeDraft.side?state.club:activeDraft.match.opponent}
function renderDraft(){renderDraft0()}
function renderDraft0(){
 const d=activeDraft;if(!d)return;const act=d.actions[d.index];if(!act){finishDraft();return;}
 const ours=act.side===d.side,safe=fmSafeText,phase=d.index<6?"1차 밴":d.index<12?"1차 픽":d.index<16?"2차 밴":"2차 픽";
 const roster=side=>side===d.side?state.roster.map(p=>p.n):opponentRosterForDraft(d);
 const slots=side=>POS.map((role,i)=>{
  const picked=d.picks[side][i],preview=act.kind==="pick"&&act.side===side&&i===d.picks[side].length;
  const champion=picked||(preview&&ours?d.champions.find(c=>c.id===d.pending):null);
  return `<div class="hol-draft-slot ${preview?"is-turn":""} ${champion?"has-pick":""}" ${champion?`style="--draft-splash:url('https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${encodeURIComponent(champion.id)}_0.jpg')"`:""}><span class="hol-draft-role">${role}</span><div class="hol-draft-player"><strong>${safe(roster(side)[i]||"선수 미정")}</strong><small>${champion?safe(champion.name):preview?"챔피언 선택 중":"선택 대기"}</small></div>${champion?`<img src="${safe(champion.img)}" alt="${safe(champion.name)}" onerror="ddImgFix(this)">`:'<span class="hol-draft-empty">◇</span>'}${preview?'<span class="hol-draft-live">선택 중</span>':""}</div>`;
 }).join("");
 const bans=side=>`<div class="hol-draft-bans"><b>금지 챔피언 <span>${d.bans[side].length}/5</span></b><div>${Array.from({length:5},(_,i)=>d.bans[side][i]?`<span class="has-ban"><img src="${safe(d.bans[side][i].img)}" alt="${safe(d.bans[side][i].name)} 밴" title="${safe(d.bans[side][i].name)}" onerror="ddImgFix(this)"></span>`:'<span aria-label="밴 대기">◇</span>').join("")}</div></div>`;
 const team=side=>`<aside class="hol-draft-team ${side} ${act.side===side?"is-active":""}"><header>${teamBadgeMarkup(draftSideName(side))}<div><strong>${safe(draftSideName(side))}</strong><small>${side==="blue"?"블루 팀":"레드 팀"} · ${side===d.side?"우리 팀":"상대 팀"}</small></div></header><div class="hol-draft-slots">${slots(side)}</div>${bans(side)}</aside>`;
 const selected=d.champions.find(c=>c.id===d.pending);
 $("draftMain").innerHTML=`<section class="hol-draft"><header class="hol-draft-top ${act.side}"><div><span>${d.seriesGame?`${d.seriesGame}세트 · 피어리스${d.fearless?.length?` 잠금 ${d.fearless.length}`:""} · `:""}${phase} · ${d.index+1} / ${d.actions.length}</span><strong>${ours?"우리 팀":"상대 팀"} ${act.kind==="ban"?"챔피언 밴":"챔피언 픽"}</strong></div><div class="hol-draft-state"><b>${ours?"선택 대기":"AI 선택 중"}</b><small>${ours?"시간 제한 없음 · 선택 후 직접 확정":"상대 조합을 분석하고 있습니다"}</small></div></header><div class="hol-draft-layout">${team("blue")}<main class="hol-draft-center"><div class="hol-draft-tools"><div class="hol-draft-roles" aria-label="포지션 필터">${["ALL",...POS].map(role=>`<button type="button" data-draft-role="${role}" aria-pressed="${(d.role||"ALL")===role}">${role==="ALL"?"전체":role}</button>`).join("")}</div><label class="hol-draft-search"><span class="sr-only">챔피언 검색</span><input type="search" id="draftSearch" placeholder="챔피언 검색" autocomplete="off" value="${safe(d.search||"")}"></label></div><div id="champGrid" class="champ-grid" aria-label="챔피언 선택 목록"></div><div id="draftFeedback" class="hol-draft-feedback" role="status">${ours?(selected?safe(selected.name)+" 선택 · 아래 버튼으로 확정하세요":"챔피언을 선택하세요"):"상대 팀이 선택하고 있습니다…"}</div><div class="hol-draft-actions"><button type="button" id="draftConfirm" ${!ours||!selected?"disabled":""}>${act.kind==="ban"?"밴 확정":"픽 확정"}</button><button type="button" id="draftAuto">남은 밴픽 자동 진행</button></div><p class="hol-draft-hint">픽 순서로 표시됩니다. 밴픽 완료 후 선수별 라인을 배정합니다.</p></main>${team("red")}</div><details class="hol-draft-notes"><summary>선호 챔피언 · 밴픽 노트</summary>${draftNoteMarkup(d)}</details></section>`;
 bindDraftNotes(d);
 const drawGrid=()=>{
  const query=(d.search||"").trim().toLocaleLowerCase();
  const options=d.champions.filter(c=>(!query||[c.name,c.nameKo,c.nameEn,c.id].some(v=>String(v||"").toLocaleLowerCase().includes(query)))&&(!d.role||d.role==="ALL"||championRoleHints(c.id).includes(d.role)));
  $("champGrid").innerHTML=options.map(c=>draftCard(c,!ours)).join("");bindDraftCards();$("champGrid").scrollTop=d.gridScroll||0;
 };
 drawGrid();$("draftSearch").oninput=()=>{d.search=$("draftSearch").value;d.gridScroll=0;drawGrid()};
 document.querySelectorAll("[data-draft-role]").forEach(button=>button.onclick=()=>{d.role=button.dataset.draftRole;d.gridScroll=0;document.querySelectorAll("[data-draft-role]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));drawGrid()});
 $("draftConfirm").onclick=()=>{if(d.pending)chooseDraftChamp(d.pending)};
 $("draftAuto").onclick=()=>autoFinishDraft();
 if(!ours){const turn=d.index;setTimeout(()=>{if(activeDraft===d&&d.index===turn&&!$("matchOverlay").classList.contains("hidden"))aiDraftTurn()},650);}
}
function draftCard(c,waiting=false){const d=activeDraft,safe=fmSafeText,used=d.used.includes(c.id),fl=!!d.fearless?.includes(c.id);return `<button type="button" class="champ-card ${d.pending===c.id?"selected":""} ${used?"is-unavailable":""} ${fl?"is-fearless":""}" data-champ="${safe(c.id)}" ${used||waiting?"disabled":""} aria-pressed="${d.pending===c.id}" title="${safe(c.name)}${fl?" · 피어리스: 이전 세트에서 사용됨":used?" · 이미 선택됨":""}"><img loading="lazy" decoding="async" src="${safe(c.img)}" alt="" onerror="ddImgFix(this)"><b>${safe(c.name)}</b>${used?'<span class="hol-champ-lock" aria-hidden="true">×</span>':""}</button>`}
function bindDraftCards(){document.querySelectorAll("#champGrid [data-champ]").forEach(button=>button.onclick=()=>{
 if(button.disabled)return;const d=activeDraft,act=d?.actions[d.index];if(!act||act.side!==d.side)return;
 d.pending=button.dataset.champ;d.search=$("draftSearch").value;d.gridScroll=$("champGrid").scrollTop;renderDraft();document.querySelector(`#champGrid [data-champ="${CSS.escape(d.pending)}"]`)?.focus();
})}
function draftRow(c,banned,role=""){return `<div class="draft-pick ${banned?"draft-banned":""}"><img src="${c.img}" alt="" onerror="ddImgFix(this)" loading="lazy" decoding="async"><span>${role?role+" · ":""}${c.name}<br><small>${banned?"BAN":"PICK"}</small></span></div>`}
function chooseDraftChamp(id){
 const d=activeDraft;if(!d)return;const act=d.actions[d.index];if(!act||act.side!==d.side)return;
 const c=d.champions.find(x=>x.id===id);if(!c||d.used.includes(id))return;
 if(act.kind==="ban")d.bans[act.side].push(c);else d.picks[act.side].push(c);
 d.used.push(id);d.pending=null;d.gridScroll=0;d.index++;renderDraft();
}

// Competitive data snapshot: LCK 2026 season + Worlds 2026.
// Player stat rows are sourced from Liquipedia's 2026 LCK Player Stats.
// Champion priority rows use the 2026 Worlds champion statistics table.
// This is an embedded snapshot, not a live API connection.
const COMPETITIVE_DB={
 updated:"2026-11-27",
 source:"LCK 2026 Player Stats / Worlds 2026 Champion Statistics",
 players:{
  "Chovy":{role:"MID",gp:69,w:50,l:19,wr:72.46,kda:5.68,k:4.30,d:2.00,a:7.06,kp:68.3,cspm:9.7,gpm:444,dpm:755,pool:19},
  "Kiin":{role:"TOP",gp:69,w:50,l:19,wr:72.46,kda:3.83,k:3.12,d:2.52,a:6.54,kp:58.0,cspm:8.4,gpm:402,dpm:624,pool:21},
  "Canyon":{role:"JUG",gp:69,w:50,l:19,wr:72.46,kda:4.80,k:3.17,d:2.48,a:8.71,kp:71.4,cspm:7.3,gpm:401,dpm:446,pool:13},
  "Ruler":{role:"ADC",gp:69,w:50,l:19,wr:72.46,kda:5.43,k:5.23,d:2.10,a:6.19,kp:68.6,cspm:10.4,gpm:509,dpm:806,pool:15},
  "Duro":{role:"SUP",gp:69,w:50,l:19,wr:72.46,kda:5.91,k:0.81,d:2.17,a:12.03,kp:77.2,cspm:0.9,gpm:271,dpm:226,pool:19},
  "Zeus":{role:"TOP",gp:81,w:51,l:30,wr:62.96,kda:3.32,k:3.26,d:2.83,a:6.12,kp:56.5,cspm:8.2,gpm:400,dpm:636,pool:26},
  "Kanavi":{role:"JUG",gp:81,w:51,l:30,wr:62.96,kda:2.95,k:3.47,d:3.99,a:8.31,kp:71.0,cspm:7.2,gpm:409,dpm:515,pool:15},
  "Zeka":{role:"MID",gp:81,w:51,l:30,wr:62.96,kda:5.57,k:4.78,d:2.06,a:6.72,kp:69.3,cspm:9.1,gpm:429,dpm:707,pool:19},
  "Gumayusi":{role:"ADC",gp:81,w:51,l:30,wr:62.96,kda:3.82,k:4.21,d:2.94,a:7.00,kp:67.6,cspm:10.1,gpm:495,dpm:773,pool:17},
  "Oner":{role:"JUG",gp:74,w:46,l:28,wr:62.16,kda:3.47,k:3.30,d:3.12,a:7.54,kp:68.0,cspm:6.9,gpm:392,dpm:463,pool:14},
  "Faker":{role:"MID",gp:77,w:47,l:30,wr:61.04,kda:3.11,k:3.31,d:3.01,a:6.05,kp:59.1,cspm:8.9,gpm:407,dpm:654,pool:18},
  "Peyz":{role:"ADC",gp:77,w:47,l:30,wr:61.04,kda:4.56,k:5.43,d:2.45,a:5.77,kp:70.8,cspm:10.5,gpm:510,dpm:837,pool:21},
  "Keria":{role:"SUP",gp:77,w:47,l:30,wr:61.04,kda:4.89,k:0.95,d:2.47,a:11.12,kp:76.3,cspm:1.1,gpm:271,dpm:263,pool:22},
  "Siwoo":{role:"TOP",gp:76,w:41,l:35,wr:53.95,kda:1.98,k:2.36,d:3.13,a:3.84,kp:46.0,cspm:9.1,gpm:398,dpm:596,pool:20},
  "Sharvel":{role:"JUG",gp:21,w:12,l:9,wr:57.14,kda:3.75,k:3.24,d:2.71,a:6.95,kp:74.8,cspm:7.2,gpm:399,dpm:495,pool:9},
  "ShowMaker":{role:"MID",gp:76,w:41,l:35,wr:53.95,kda:3.60,k:3.66,d:2.39,a:4.96,kp:63.8,cspm:9.1,gpm:414,dpm:667,pool:19},
  "Smash":{role:"ADC",gp:76,w:41,l:35,wr:53.95,kda:4.15,k:4.14,d:2.17,a:4.87,kp:66.4,cspm:10.7,gpm:506,dpm:706,pool:19},
  "Career":{role:"SUP",gp:76,w:41,l:35,wr:53.95,kda:4.35,k:0.76,d:2.39,a:9.64,kp:76.7,cspm:1.2,gpm:268,dpm:222,pool:22},
  "Teddy":{role:"ADC",gp:71,w:31,l:40,wr:43.66,kda:3.86,k:4.66,d:2.37,a:4.46,kp:66.1,cspm:10.6,gpm:504,dpm:783,pool:16},
  "Andil":{role:"SUP",gp:62,w:22,l:40,wr:35.48,kda:2.38,k:0.58,d:4.03,a:9.00,kp:72.3,cspm:1.0,gpm:252,dpm:214,pool:17},
  "Raptor":{role:"JUG",gp:78,w:34,l:44,wr:43.59,kda:2.85,k:3.46,d:3.72,a:7.14,kp:74.2,cspm:6.7,gpm:389,dpm:475,pool:16},
  "VicLa":{role:"MID",gp:68,w:30,l:38,wr:44.12,kda:2.70,k:3.03,d:3.41,a:6.18,kp:65.3,cspm:8.9,gpm:396,dpm:675,pool:19},
  "Taeyoon":{role:"ADC",gp:79,w:38,l:41,wr:48.10,kda:3.40,k:4.48,d:3.04,a:5.86,kp:69.2,cspm:10.1,gpm:482,dpm:783,pool:16},
  "Kellin":{role:"SUP",gp:78,w:34,l:44,wr:43.59,kda:4.19,k:0.68,d:2.69,a:10.60,kp:79.0,cspm:0.9,gpm:262,dpm:220,pool:19}
 },
 champions:{
  "LeeSin":{role:["JUG"],games:30,wins:16,losses:14,wr:53.33,bans:21,presence:52.04,priority:100},
  "Ezreal":{role:["ADC"],games:29,wins:12,losses:17,wr:41.38,bans:24,presence:54.08,priority:96},
  "JarvanIV":{role:["JUG"],games:26,wins:14,losses:12,wr:53.85,bans:25,presence:52.04,priority:94}
 }
};

// LPL 2026 Split 3 + Worlds 2026 player/champion snapshot.
// Values are kept separate from LCK rows; no fabricated LPL stats for players without published samples.
COMPETITIVE_DB.lpl={
 updated:"2026 LPL Split 3",
 players:{
  "Flandre":{role:"TOP",games:10,wr:70,kda:4.7,rating:6.7,cspm:8.3,gpm:392,kp:44.7,dpm:484,pool:7},
  "Heru":{role:"MID",games:39,wr:30.8,kda:2.6,rating:6.4},
  "Bin":{role:"TOP",worldsGames:19,worldsWr:73.7,worldsKda:4.2,careerGames:530,careerWr:66.6},
  "Knight":{role:"MID",worldsGames:19,worldsWr:73.7,worldsKda:9.2,careerGames:580,careerWr:68.1}
 },
 champions:{
  "Orianna":{games:26,picks:26,bans:113,wr:62,presence:"high",priority:100,role:["MID"]},
  "Cassiopeia":{games:31,picks:31,bans:103,wr:71,priority:98,role:["MID","TOP"]},
  "Ezreal":{games:44,picks:44,bans:82,wr:55,priority:96,role:["ADC"]},
  "Poppy":{games:13,picks:13,bans:111,wr:62,priority:95,role:["TOP","JUG","SUP"]},
  "Vi":{games:42,picks:42,bans:60,wr:50,priority:93,role:["JUG"]},
  "Lucian":{games:33,picks:33,bans:67,wr:39,priority:91,role:["ADC","MID"]},
  "JarvanIV":{games:48,picks:48,bans:47,wr:48,priority:90,role:["JUG"]},
  "Akali":{games:23,picks:23,bans:70,wr:52,priority:89,role:["MID","TOP"]},
  "Naafiri":{games:50,picks:50,bans:43,wr:54,priority:88,role:["MID","JUG"]},
  "Nautilus":{games:39,picks:39,bans:53,wr:38,priority:87,role:["SUP"]},
  "Nocturne":{games:27,picks:27,bans:63,wr:52,priority:86,role:["JUG"]},
  "Vayne":{games:6,picks:6,bans:81,wr:33,priority:85,role:["ADC","TOP"]},
  "Syndra":{games:42,picks:42,bans:40,wr:38,priority:84,role:["MID"]},
  "LeeSin":{games:40,picks:40,bans:40,wr:50,priority:83,role:["JUG"]},
  "Jayce":{games:34,picks:34,bans:41,wr:35,priority:82,role:["TOP","MID"]},
  "Ryze":{games:54,picks:54,bans:20,wr:46,priority:81,role:["MID","TOP"]},
  "Olaf":{games:34,picks:34,bans:40,wr:53,priority:80,role:["TOP","JUG"]},
  "Rumble":{games:58,picks:58,bans:15,wr:52,priority:79,role:["TOP","JUG"]},
  "Camille":{games:29,picks:29,bans:43,wr:45,priority:78,role:["TOP"]},
  "Varus":{games:34,picks:34,bans:29,wr:44,priority:77,role:["ADC"]}
 }
};
const PLAYER_CHAMPION_MASTERY={
 "Bin":{
  "Renekton":{games:64,wr:67.2,kda:3.2},"Rumble":{games:59,wr:64.4,kda:4.1},
  "Gnar":{games:51,wr:74.5,kda:3.4},"Ambessa":{games:40,wr:67.5,kda:4.2},
  "Jax":{games:38,wr:78.9,kda:5.2},"Sion":{games:37,wr:59.5,kda:4.8},
  "KSante":{games:36,wr:55.6,kda:4.0},"Jayce":{games:27,wr:63,kda:3.3},
  "Yorick":{games:26,wr:76.9,kda:3.8},"Aatrox":{games:21,wr:52.4,kda:3.0}
 },
 "Knight":{
  "Orianna":{games:41,wr:73.2,kda:6.3},"Ahri":{games:41,wr:63.4,kda:6.8},
  "Taliyah":{games:41,wr:68.3,kda:5.5},"Aurora":{games:36,wr:50,kda:5.1},
  "Ryze":{games:30,wr:73.3,kda:6.9},"Akali":{games:28,wr:71.4,kda:5.6},
  "Annie":{games:26,wr:73.1,kda:6.1},"Viktor":{games:26,wr:61.5,kda:7.3},
  "Yone":{games:24,wr:66.7,kda:4.3},"Galio":{games:24,wr:70.8,kda:7.9}
 },
 "Flandre":{
  "Rumble":{games:2,wr:100,kda:12.5},"Ambessa":{games:2,wr:100,kda:7.7},
  "Jayce":{games:2,wr:50,kda:3.2},"Shen":{games:1,wr:0,kda:2.5},
  "TwistedFate":{games:1,wr:100,kda:2.3},"Gnar":{games:1,wr:0,kda:0.5},
  "Olaf":{games:1,wr:100,kda:12.0}
 }
};
function getLeaguePlayerStats(name,league){
 if(league==="LPL")return COMPETITIVE_DB.lpl.players[name]||null;
 return COMPETITIVE_DB.players[name]||null;
}
function getChampionMastery(name,champ,role,playerOvr=82){
 const key=champ.id.replace(/[^a-zA-Z]/g,"");
 const hiddenMember=JCM_ROSTER.find(m=>m.n===name);
 if(hiddenMember){
  const normalized=key.toLowerCase();
  if((hiddenMember.penalty||[]).some(c=>c.toLowerCase()===normalized))return 88;
  if(hiddenMember.signature.some(c=>c.toLowerCase()===normalized))return 100;
  return 98;
 }
 const aliases={KSante:"KSante",JarvanIV:"JarvanIV",TwistedFate:"TwistedFate"};
 const id=aliases[key]||key;
 const row=PLAYER_CHAMPION_MASTERY[name]?.[champ.id]||PLAYER_CHAMPION_MASTERY[name]?.[id];
 const rosterCard=state?.roster?.find(p=>p.n===name);
 const signatureBonus=fmSignatureInfo(name,champ,role,rosterCard?.season||state?.season||2026)?.bonus||0;
 if(row){
  const sample=Math.min(1,row.games/18);
  const form=(row.wr-50)*0.12+(row.kda-3)*1.15;
  return Math.max(35,Math.min(100,Math.round(68+sample*form+Math.min(12,row.games*.25)+signatureBonus)));
 }
 const stats=getLeaguePlayerStats(name,state.league);
 const posFit=championRoleHints(champ.id).includes(role)?8:-24;
 const pool=(stats?.pool||10);
 // Pro roster players are assumed competent on legal/meta picks unless player-specific evidence says otherwise.
 // Missing public champion sample data must never be displayed as "needs practice".
 const metaFit=championMetaScore(champ,role);
 const base=78+(playerOvr-75)*.38+Math.min(8,pool*.22)+posFit*.35+Math.max(0,metaFit-65)*.12;
 return Math.max(76,Math.min(100,Math.round(base+signatureBonus)));
}

// 2026 pro-play meta snapshot: Worlds 2026 + LCK 2026 + LPL 2026.
// Priority is role-specific and normalized; this is a static tournament snapshot, not a live feed.

// V31: public professional-draft signals. Snapshot: BPGG, last 6 patches, 2,372 pro games
// (Oracle's Elixir source; regional split and lane filters are represented separately).
// Percentages are draft presence/pick rates, not solo-queue win rates.
const PRO_DRAFT_DATA={
 source:"BPGG competitive draft analytics / Oracle's Elixir",
 snapshot:"2026-11-27 · latest 6 patches · 2,372 games",
 presence:{Nocturne:71.5,Cassiopeia:67.5,Vi:60.7,JarvanIV:51.4,Syndra:50.3,Orianna:49.2},
 lanePick:{TOP:{Rumble:23,KSante:0},JUG:{JarvanIV:22,LeeSin:0},MID:{Ryze:22},ADC:{Ezreal:21},SUP:{Lulu:21}},
 regionalPresence:{LCK:{Cassiopeia:86},LPL:{Cassiopeia:91}},
 duos:[
  {a:"Lucian",b:"Milio",wr:94},{a:"Lulu",b:"Yunara",wr:83},
  {a:"Ashe",b:"Seraphine",wr:93},{a:"Kalista",b:"RenataGlasc",wr:95},
  {a:"Rakan",b:"Xayah",wr:85},{a:"Bard",b:"Caitlyn",wr:48}
 ],
 counters:[
  {a:"Bard",b:"Qiyana",wr:57.1},{a:"Aatrox",b:"MonkeyKing",wr:68.8},
  {a:"Aurora",b:"Sylas",wr:72.7},{a:"Galio",b:"Qiyana",wr:61.5}
 ]
};
function proDraftSignal(champ,role){
 const id=normalizeChampionId(champ?.id||champ);
 const presence=PRO_DRAFT_DATA.presence[id]||0;
 const lane=PRO_DRAFT_DATA.lanePick[role]?.[id]||0;
 const region=PRO_DRAFT_DATA.regionalPresence[state.league]?.[id]||0;
 return {presence,lane,region,score:presence*.10+lane*.22+region*.035};
}
function proDraftPairSignal(champ,picks){
 const id=normalizeChampionId(champ?.id||champ);
 let synergy=0,counter=0;
 for(const p of picks||[]){
  const other=normalizeChampionId(p?.id||p);
  for(const pair of PRO_DRAFT_DATA.duos){
   if((pair.a===id&&pair.b===other)||(pair.b===id&&pair.a===other))synergy+=Math.max(-1,Math.min(1,(pair.wr-50)/25))*2.2;
  }
  for(const pair of PRO_DRAFT_DATA.counters){
   if(pair.a===id&&pair.b===other)counter+=Math.max(-1,Math.min(1,(pair.wr-50)/25))*2.0;
   if(pair.b===id&&pair.a===other)counter-=Math.max(-1,Math.min(1,(pair.wr-50)/25))*1.4;
  }
 }
 return {synergy,counter};
}
function ensureDraftNotes(){
 if(!state.draftNotes||typeof state.draftNotes!=="object")state.draftNotes={};
 POS.forEach(r=>{if(!Array.isArray(state.draftNotes[r]))state.draftNotes[r]=[];state.draftNotes[r]=state.draftNotes[r].slice(0,4);});
}
function draftNoteMarkup(d){
 ensureDraftNotes();
 const labels={TOP:"TOP",JUG:"JUNGLE",MID:"MID",ADC:"BOT",SUP:"SUPPORT"};
 const champOptions=d.champions.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(c=>`<option value="${c.id}">${c.name}</option>`).join("");
 const chips=POS.map(role=>{
  const vals=state.draftNotes[role]||[];
  const names=vals.map(id=>d.champions.find(c=>c.id===id)?.name||id).filter(Boolean);
  return `<div class="draft-note-lane"><b>${labels[role]}</b><span>${names.length?names.map(n=>`<i>${n}</i>`).join(""):'<em>선호 챔피언 미설정</em>'}</span></div>`;
 }).join("");
 const editors=POS.map(role=>{
  const vals=state.draftNotes[role]||[];
  return `<div class="draft-note-editor"><strong>${labels[role]}</strong><input class="draft-note-search" data-note-search="${role}" type="search" placeholder="챔피언 검색 (한글·영문)" autocomplete="off"><div class="draft-note-selects">${[0,1,2,3].map(i=>`<select class="draft-note-select" data-note-role="${role}" data-note-slot="${i}"><option value="">선호 챔피언 ${i+1}</option>${champOptions}</select>`).join("")}</div><small class="draft-note-search-hint">이름을 입력하면 챔피언 목록이 필터링됩니다.</small></div>`;
 }).join("");
 return `<section class="draft-note-panel"><div class="draft-note-head"><div><b>밴픽 노트</b><small>라인별 선호 챔피언 최대 4개 · 자동 밴픽에 반영</small></div><span class="draft-note-tag">MY POOL</span></div><div class="draft-note-summary">${chips}</div><details class="draft-note-config"><summary>선호 챔피언 설정 / 수정</summary><div class="draft-note-editors">${editors}</div><div class="draft-note-foot">설정한 챔피언은 밴픽 후보 우선순위에 반영돼. 상대 팀은 상대 선수의 실제 챔피언 풀과 대회 메타를 기준으로 대응해.</div></details></section>`;
}
function bindDraftNotes(d){
 document.querySelectorAll(".draft-note-search").forEach(input=>{
  input.oninput=()=>{
   const role=input.dataset.noteSearch,query=input.value.trim().toLocaleLowerCase();
   document.querySelectorAll(`.draft-note-select[data-note-role="${role}"]`).forEach(sel=>{
    const current=sel.value;
    [...sel.options].forEach((opt,i)=>{
     if(i===0)return;
     const champ=d.champions.find(c=>String(c.id)===opt.value);
     const en=(champ?.name||opt.textContent||"").toLocaleLowerCase();
     const ko=(champ?.nameKo||champ?.koName||champ?.localizedName||"").toLocaleLowerCase();
     opt.hidden=!!query&&!en.includes(query)&&!ko.includes(query);
    });
    sel.value=current;
   });
  };
 });
 document.querySelectorAll(".draft-note-select").forEach(sel=>{
  const role=sel.dataset.noteRole,slot=Number(sel.dataset.noteSlot);
  sel.value=(state.draftNotes?.[role]||[])[slot]||"";
  sel.onchange=()=>{
   ensureDraftNotes();
   const arr=state.draftNotes[role];
   while(arr.length<4)arr.push("");
   const value=sel.value;
   if(value&&arr.some((x,i)=>i!==slot&&x===value)){toast("같은 라인에 같은 챔피언을 중복 설정할 수 없습니다.");sel.value=arr[slot]||"";return;}
   arr[slot]=value;
   state.draftNotes[role]=arr;
   save();
   const details=document.querySelector(".draft-note-config");
   const wasOpen=!!details?.open;
   const summary=document.querySelector(".draft-note-summary");
   if(summary){const temp=document.createElement("div");temp.innerHTML=draftNoteMarkup(d);const fresh=temp.querySelector(".draft-note-summary");if(fresh)summary.replaceWith(fresh);}
   document.querySelectorAll(".draft-note-select").forEach(x=>{const r=x.dataset.noteRole,i=Number(x.dataset.noteSlot);x.value=(state.draftNotes[r]||[])[i]||"";});
   if(wasOpen){const next=document.querySelector(".draft-note-config");if(next)next.open=true;}
  };
 });
}
function draftNoteBonus(role,champ){
 if(!role||!champ)return 0;
 ensureDraftNotes();
 return (state.draftNotes[role]||[]).includes(champ.id)?17:0;
}
function draftPaceProfile(picks){
 const ids=(picks||[]).map(x=>normalizeChampionId(x.id));
 const has=arr=>ids.some(x=>arr.includes(x));
 return {
  early:(has(["LeeSin","JarvanIV","Vi","Nidalee","XinZhao","Nocturne","Elise","Renekton","Draven","Kalista"])?1:0)
       -(has(["Kassadin","Kayle","Jinx","Aphelios","Viktor","Azir"])?0.35:0),
  engage:has(["Ornn","Sejuani","Rell","Alistar","Nautilus","Rakan","JarvanIV","Vi","Maokai","Malphite","Wukong","Galio","Leona"])?1:0,
  siege:has(["Jayce","Ziggs","Varus","Ezreal","Xerath","Corki"])?1:0,
  scale:has(["Jinx","Aphelios","KogMaw","Viktor","Azir","KaiSa","Zeri","Ryze"])?1:0,
  objective:has(["JarvanIV","Vi","Nautilus","Rell","Sejuani","Maokai","Bard","Lulu"])?1:0
 };
}

const PRO_META_2026={
 TOP:{Rumble:92,Ambessa:88,Olaf:85,Gnar:82,KSante:80,Ornn:78,Jayce:76,Renekton:74,Gwen:72,Gragas:70},
 JUG:{LeeSin:98,JarvanIV:96,Nocturne:94,Vi:92,XinZhao:88,Naafiri:82,Poppy:80,Maokai:78,Sejuani:76,Trundle:72,Jayce:28},
 MID:{Syndra:94,Orianna:92,Ryze:90,Cassiopeia:88,Akali:86,Qiyana:84,Galio:82,Azir:80,Viktor:78,Ahri:76,Locke:88},
 ADC:{Ezreal:98,Yunara:94,Varus:90,Ashe:88,Lucian:86,Jhin:84,Aphelios:82,Kalista:80,MissFortune:78,Seraphine:74},
 SUP:{Nautilus:96,Alistar:94,Lulu:92,Renata:90,Bard:86,Seraphine:84,Rakan:82,Leona:80,Neeko:78,Thresh:76}
};
const PRO_META_STATS_2026={
 LeeSin:{worldsP:30,worldsB:21,worldsWR:53.3},Ezreal:{worldsP:29,worldsB:24,worldsWR:41.4},
 JarvanIV:{worldsP:26,worldsB:25,worldsWR:53.8},Rumble:{worldsP:26,worldsB:22,worldsWR:23.1},
 Nautilus:{worldsP:25,worldsB:18,worldsWR:68},Alistar:{worldsP:25,worldsB:4,worldsWR:32},
 Syndra:{worldsP:24,worldsB:31,worldsWR:58.3},Orianna:{worldsP:24,worldsB:25,worldsWR:66.7},
 Ambessa:{worldsP:24,worldsB:9,worldsWR:41.7},Lulu:{worldsP:23,worldsB:20,worldsWR:52.2},
 Nocturne:{worldsP:17,worldsB:69,worldsWR:58.8},Vi:{worldsP:17,worldsB:57,worldsWR:52.9},
 Renata:{worldsP:17,worldsB:54,worldsWR:52.9},Cassiopeia:{worldsP:18,worldsB:45,worldsWR:55.6},
 Olaf:{worldsP:19,worldsB:39,worldsWR:68.4},Qiyana:{worldsP:22,worldsB:36,worldsWR:50},
 Akali:{worldsP:15,worldsB:35,worldsWR:20},Jayce:{worldsP:12,worldsB:33,worldsWR:50},
 Ashe:{worldsP:15,worldsB:0,worldsWR:73.3},Galio:{worldsP:14,worldsB:0,worldsWR:71.4},
 Gnar:{worldsP:14,worldsB:0,worldsWR:71.4},Seraphine:{worldsP:17,worldsB:0,worldsWR:70.6}
};
const REGIONAL_META_2026={
 LCK:{
  JUG:{JarvanIV:98,LeeSin:88,Vi:84,Nocturne:82},
  MID:{Ryze:96,Syndra:84,Orianna:82,Cassiopeia:78},
  ADC:{Ezreal:94,Varus:82,Aphelios:78},
  TOP:{Rumble:84,Ambessa:80,Olaf:78,Gnar:76},
  SUP:{Nautilus:82,Bard:78,Lulu:76}
 },
 LPL:{
  MID:{Azir:96,Ryze:94,Orianna:84,Syndra:82},
  JUG:{XinZhao:96,JarvanIV:92,Vi:88,Naafiri:82,LeeSin:80},
  TOP:{Rumble:94,Ambessa:90,KSante:82,Olaf:80,Gnar:78},
  ADC:{Yunara:98,Varus:92,Ezreal:90,Ashe:84,Lucian:82},
  SUP:{Seraphine:94,Lulu:92,Bard:88,Karma:86,Alistar:82}
 }
};
function proMetaPriority(champ,role){
 const id=champ?.id||champ;
 const base=PRO_META_2026[role]?.[id];
 if(!base)return championRoleHints(id).includes(role)?46:0;
 const st=PRO_META_STATS_2026[id];
 const globalLift=st?Math.min(8,st.worldsP*.12+st.worldsB*.045):0;
 return base+globalLift;
}
function regionalMetaPriority(champ,role){
 const id=champ?.id||champ;
 return REGIONAL_META_2026[state.league]?.[role]?.[id]||0;
}
function championLeagueMeta(champ){
 return state.league==="LPL"?(COMPETITIVE_DB.lpl.champions[champ.id]||null):(COMPETITIVE_DB.champions[champ.id]||null);
}

function getPlayerCompetitiveStats(name){return getLeaguePlayerStats(name,state.league)}
function championMetaScore(champ,role){
 const hints=championRoleHints(champ.id);
 if(!hints.includes(role))return -65;
 const m=championLeagueMeta(champ);
 const legacy=m?((m.priority||50)+(m.role.includes(role)?14:-30)):0;
 const pro=proMetaPriority(champ,role);
 const regional=regionalMetaPriority(champ,role);
 // The selected league's 2026 season meta gets the strongest weight; Worlds 2026 is the international baseline.
 const combined=regional?regional*.58+pro*.32+legacy*.10:pro*.76+legacy*.24;
 const signal=proDraftSignal(champ,role);
 return Math.max(42,combined+signal.score);
}
function playerFormScore(name){
 const s=getPlayerCompetitiveStats(name);if(!s)return 0;
 return Math.max(-7,Math.min(7,(s.kda-3)*1.2+(s.wr-50)*.08+(s.pool-15)*.15));
}
function renderPlayerStatHint(name){
 const s=getPlayerCompetitiveStats(name);
 return s?`<div class="tiny">${state.league} · ${s.gp||s.games||s.worldsGames||"—"}G · ${(s.wr??s.worldsWr??0).toFixed(1)}% 승률 · KDA ${(s.kda??s.worldsKda??0).toFixed(2)} · 챔피언 풀 ${s.pool||"—"}</div>`:`<div class="tiny">공개된 ${state.league} 선수 통계 미확보 · OVR 기반 기본값 사용</div>`;
}

function opponentRosterForDraft(d){
 const opponent=d?.match?.opponent||d?.opponent||d?.matchOpponent||"";
 if(!opponent)return [];
 const db=(state?.season>=2027?ROSTERS_BY_LEAGUE_2027[state.league]:null)||ROSTERS_BY_LEAGUE[state?.league]||{};
 if(db[opponent])return db[opponent];
 // MSI·월즈처럼 다른 리그 팀을 만나면 그 팀이 속한 리그 로스터에서 찾는다 ("LYON TOP" 같은 임시 이름 방지).
 const sources=state?.season>=2027?[ROSTERS_BY_LEAGUE_2027,ROSTERS_BY_LEAGUE]:[ROSTERS_BY_LEAGUE,ROSTERS_BY_LEAGUE_2027];
 for(const src of sources)for(const lg of Object.keys(src||{}))if(src[lg]?.[opponent])return src[lg][opponent];
 return [];
}
function proChampionPreference(name,champ,role){
 if(!name)return 0;
 const key=champ.id.replace(/[^a-zA-Z]/g,"");
 const row=PLAYER_CHAMPION_MASTERY[name]?.[champ.id]||PLAYER_CHAMPION_MASTERY[name]?.[key];
 const rosterCard=state?.roster?.find(p=>p.n===name);
 const signature=fmSignatureInfo(name,champ,role,rosterCard?.season||state?.season||2026);
 const signatureBonus=signature?.bonus||0;
 // 대표픽(시그니처)은 선수의 상징 픽이라 메타 픽과 견줄 만큼 무겁게 본다(칸 제이스·너구리 케넨·도인비 노틸 등). 1·2순위 대표픽은 더.
 let sigPref=signature?7+signatureBonus*1.4+(signature.rank===0?4:signature.rank===1?2.5:signature.rank===2?1:0):0;
 // 자동 밴픽은 현재 메타 위주: 대표픽이라도 지금 프로 메타에서 그 라인으로 안 쓰는 챔피언이면 선호 가점 없음(2015 페이커 미드 제드 등). 직접 고르는 건 자유.
 if(sigPref&&typeof HOL_PRO_DRAFT_2026!=="undefined"){const n=HOL_PRO_DRAFT_2026.role[role]?.[holProKey(champ.id)]||0;sigPref*=n>=40?1:n>=10?.5:0;}
 if(row){const sample=Math.min(1,row.games/16);return 9+sample*13+Math.max(-3,Math.min(5,(row.wr-50)*.08+(row.kda-3)*.35))+sigPref*.6;}
 const stats=getLeaguePlayerStats(name,state.league);
 if(stats?.role===role)return 1.5+Math.min(2,(stats.pool||0)*.08)+sigPref;
 return sigPref;
}
function pickSynergyScore(champ,role,picks){
 const ids=picks.map(x=>x.id),id=champ.id;
 const groups={engage:["Ornn","Sejuani","Rell","Alistar","Nautilus","Rakan","JarvanIV","Vi","Maokai","Malphite","Rumble"],follow:["Orianna","Yone","MissFortune","Rumble","Yasuo","Wukong","Galio","Neeko"],poke:["Jayce","Zoe","Xerath","Varus","Corki","Ezreal","Ziggs","Hwei"],protect:["Lulu","Janna","Braum","TahmKench","Milio","Karma"],scaling:["Jinx","Aphelios","KogMaw","Viktor","Azir","KaiSa","Zeri"],pick:["Ahri","Nautilus","Leona","Vi","TwistedFate","Rakan","LeeSin"]};
 let v=0;
 if(groups.engage.includes(id)&&picks.length)v+=2;
 if(groups.follow.includes(id)&&ids.some(x=>groups.engage.includes(x)))v+=4;
 if(groups.poke.includes(id)&&ids.some(x=>groups.poke.includes(x)))v+=1;
 if(groups.protect.includes(id)&&ids.some(x=>groups.scaling.includes(x)))v+=3;
 if(groups.scaling.includes(id)&&picks.length>=2)v+=1.5;
 if(groups.pick.includes(id)&&ids.some(x=>groups.pick.includes(x)))v+=1;
 return v;
}
// 탑 갈리오는 상대 럼블 카운터일 때만 정석. 라인 계획·최종 배정에서도 같은 기준으로 본다.
let holPlanEnemyPicks=null;
function holSituationalRolePenalty(champ,role,enemyPicks){
 if(champ?.id==="Galio"&&role==="TOP"&&!(enemyPicks||[]).some(e=>e?.id==="Rumble"))return 30;
 return 0;
}
function rolePlanForPartialPicks(picks,roster){
 const roles=POS,used=new Set();let best={coverage:-1,score:-1e9,assign:[]};
 function walk(i,assign,score){
  if(i>=picks.length){const coverage=assign.filter(Boolean).length;
   // 원딜·서폿이 모두 정해진 계획이면 봇 듀오 궁합도 계획 점수에 넣는다(세라핀+바드처럼 서폿 둘을 뽑아 하나를 원딜로 돌리는 것 방지).
   let duo=0;const adc=assign.find(x=>x&&x.role==="ADC");if(adc&&assign.some(x=>x&&x.role==="SUP")&&typeof holProDuoRealism==="function")duo=holProDuoRealism(adc.champ,"ADC",[],{assign:assign.filter(Boolean)});
   const total=score+coverage*28+duo*1.5;
   if(coverage>best.coverage||(coverage===best.coverage&&total>best.score))best={coverage,score:total,assign:assign.slice()};return;}
  const champ=picks[i],hints=championRoleHints(champ.id);
  let assigned=false;
  roles.forEach((role,ri)=>{
   if(used.has(role)||!hints.includes(role))return;
   const player=roster[ri]?.n||roster[ri]||"";
   const pref=proChampionPreference(player,champ,role);
   const meta=championMetaScore(champ,role);
   const mastery=getChampionMastery(player,champ,role,roster[ri]?.r||88);
   // 프로 라인 현실성도 배치 점수에 넣는다: 뒤 픽 때문에 앞 픽이 정글 럼블·탑 노틸처럼 이상한 라인으로 밀리는 것 방지.
   const real=typeof holProRoleRealism==="function"?holProRoleRealism(champ,role,player):0;
   used.add(role);assign.push({champ,role});
   walk(i+1,assign,score+meta*.30+pref*1.4+mastery*.06+real-holSituationalRolePenalty(champ,role,holPlanEnemyPicks)+pickSynergyScore(champ,role,picks.slice(0,i)));
   assign.pop();used.delete(role);assigned=true;
  });
  // Unassigned champion remains in the draft but incurs a very heavy cost.
  assign.push(null);walk(i+1,assign,score-62);assign.pop();
 }
 walk(0,[],0);return best;
}
function chooseDraftCandidate(d,side,kind){
 const pool=d.champions.filter(c=>!d.used.includes(c.id));if(!pool.length)return null;
 const ownPicks=d.picks[side],enemyPicks=d.picks[side==="blue"?"red":"blue"];
 const rosterNames=side===d.side?state.roster.map(p=>p.n):opponentRosterForDraft(d);
 const roster=rosterNames.map((n,i)=>({n,r:side===d.side?(state.roster[i]?.r||88):holEnemyDraftOvr(n,i)}));
 const enemyRoster=(side===d.side?opponentRosterForDraft(d):state.roster.map(p=>p.n));
 const enemyByRole=Object.fromEntries(POS.map((r,i)=>[r,enemyRoster[i]||""]));
 // Every match gets a different tactical identity. This prevents auto-drafts from repeating one fixed script.
 const styles=["teamfight","pick","poke","dive","scaling","flex"];
 const holOpp=d?.match?.opponent||d?.opponent||d?.matchOpponent||"";
 const holTeamFor=sd=>sd===d.side?state.club:holOpp;
 if(!d.aiStyle)d.aiStyle=typeof holTeamDraftStyle==="function"?{blue:holTeamDraftStyle(holTeamFor("blue")),red:holTeamDraftStyle(holTeamFor("red"))}:{blue:styles[Math.floor(Math.random()*styles.length)],red:styles[Math.floor(Math.random()*styles.length)]};
 const style=d.aiStyle[side];
 const styleBonus={
  teamfight:["Ornn","Rumble","Orianna","MissFortune","Alistar","Sejuani","Rakan","Wukong","Yone"],
  pick:["Ahri","TwistedFate","Nautilus","Vi","LeeSin","Rakan","Leona","Nocturne"],
  poke:["Jayce","Varus","Ziggs","Xerath","Ezreal","Corki","Karma","Nidalee"],
  dive:["Ambessa","Nocturne","Vi","JarvanIV","Akali","KaiSa","Rell","Wukong"],
  scaling:["Jinx","Aphelios","KogMaw","Azir","Viktor","Orianna","Lulu","Ryze"],
  flex:["Gragas","Poppy","Pantheon","Maokai","Galio","Taliyah","Karthus","Jayce"]
 };
 const pickCount=ownPicks.length;
 if(kind==="ban"){
  // 2차 밴은 아직 픽이 남은 라인만 노린다(holBanFocusRoles 참고).
  const enemyOpen=holBanFocusRoles(d,side);
  const scored=pool.map(c=>{
   if(!championRoleHints(c.id).some(r=>enemyOpen.has(r)))return {c,score:-999};
   let playerThreat=0,metaThreat=0;
   POS.forEach((role,i)=>{
    if(!enemyOpen.has(role))return;
    const player=enemyByRole[role];
    const pref=proChampionPreference(player,c,role);
    const mastery=getChampionMastery(player,c,role,88);
    playerThreat=Math.max(playerThreat,pref*2.2+(mastery>84?4:0));
    metaThreat=Math.max(metaThreat,championMetaScore(c,role)*.42);
   });
   // 이미 고른 우리 쪽 챔피언을 라인전에서 카운터하는 챔피언일수록 밴 가치가 높다(예전엔 상대 픽 기준·전부 미드로 계산하던 버그).
   const directThreat=ownPicks.reduce((v,e)=>v+Math.max(0,...championRoleHints(e.id).map(r=>counterPickScore(c,e,r))),0)*1.6;
   const roleTarget=POS.some((r,i)=>championRoleHints(c.id).includes(r)&&proChampionPreference(enemyByRole[r],c,r)>8)?5:0;
   const signal=proDraftSignal(c,championRoleHints(c.id)[0]||"MID");
   const contestedThreat=signal.presence*.12+signal.region*.07;
   const banReal=typeof holProBanRealism==="function"?holProBanRealism(c):0;
   // 상대가 실제로 쓸 수 없는 라인 픽은 밴 가치도 낮게.
   const usable=typeof holProRoleRealism==="function"?Math.max(...POS.map(r=>championRoleHints(c.id).includes(r)?holProRoleRealism(c,r,enemyByRole[r]):-40)):0;
   return {c,score:holDraftCalib("ban",null,c.id)+(typeof holMetaPatchBanBias==="function"?holMetaPatchBanBias(c):0)+playerThreat+metaThreat+directThreat+roleTarget+contestedThreat+banReal+Math.min(0,usable)*.3+Math.random()*10};
  }).sort((a,b)=>b.score-a.score);
  // Choose from several credible threats, not the same top ban every game.
  const viableBans=scored.filter(x=>x.score>-900),shortlist=(viableBans.length?viableBans:scored).slice(0,7);
  return shortlist[Math.floor(Math.random()*shortlist.length)]?.c||scored[0]?.c||pool[0];
 }
 holPlanEnemyPicks=enemyPicks;
 const compBase=holDraftCompBase(ownPicks,enemyPicks);
 const currentPlan=rolePlanForPartialPicks(ownPicks,roster);
 const scored=pool.map(c=>{
  const hints=championRoleHints(c.id);if(!hints.length)return {c,score:-9999};
  const plan=rolePlanForPartialPicks([...ownPicks,c],roster);
  const assigned=plan.assign.find(x=>x&&x.champ.id===c.id);
  const role=assigned?.role||hints[0];
  const roleIdx=POS.indexOf(role),player=roster[roleIdx]?.n||"";
  const meta=championMetaScore(c,role),regional=regionalMetaPriority(c,role),global=proMetaPriority(c,role);
  const pref=proChampionPreference(player,c,role);
  const mastery=getChampionMastery(player,c,role,roster[roleIdx]?.r||88);
  const counter=enemyPicks.reduce((v,e)=>v+counterPickScore(c,e,role),0);
  const synergy=pickSynergyScore(c,role,ownPicks);
  const proSignal=proDraftSignal(c,role);
  const pairSignal=proDraftPairSignal(c,ownPicks);
  const noteBonus=side===d.side?draftNoteBonus(role,c):0;
  const pickOrderBonus=pickCount===0?(proSignal.presence*.055+proSignal.region*.045):pickCount>=3?(counter*0.25+pairSignal.counter):pairSignal.synergy;
  const roleCoverageGain=(plan.coverage-currentPlan.coverage)*52;
  const roleDup=plan.assign.filter(x=>x&&x.role===role).length>1?42:0;
  // Rare flex is legal, but should not crowd out the champion's normal professional role.
  // 탑 갈리오는 상대 럼블 카운터용으로만 가끔 나온다: 상대에 럼블이 없으면 크게 감점, 있으면 카운터 가점만 받는 선택지 중 하나.
  const rareFlexPenalty=(c.id==="Jayce"&&role==="JUG")?13:holSituationalRolePenalty(c,role,enemyPicks);
  const styleFit=styleBonus[style]?.includes(c.id)?7:0;
  const enemyTarget=enemyPicks.some(e=>counterPickScore(c,e,role)>0)?4:0;
  // Player-specific champion pool and opponent tendencies are meaningful, but not deterministic.
  // 라인 현실성(holProRoleRealism)은 plan.score에 이미 들어 있어 여기선 봇 듀오 궁합만 더한다.
  const proReal=typeof holProDuoRealism==="function"?holProDuoRealism(c,role,ownPicks,plan,player):0;
  const calib=holDraftCalib("role",role,c.id);
  const comp=holDraftCompFit(c,ownPicks,enemyPicks,compBase);
  const patchBias=typeof holMetaPatchPickBias==="function"?holMetaPatchPickBias(c):0;
  const score=patchBias+comp+calib+proReal+plan.score+roleCoverageGain+meta*.17+global*.10+regional*.14+pref*2.0+mastery*.075+counter*1.7+synergy*.85+pairSignal.synergy*1.4+pairSignal.counter*1.1+proSignal.score*.9+pickOrderBonus+noteBonus+styleFit+enemyTarget-roleDup-rareFlexPenalty+Math.random()*13;
  return {c,score,role};
 }).sort((a,b)=>b.score-a.score);
 // Weighted choice among the strongest viable options produces varied, still coherent drafts.
 // 실제 프로처럼 상위 몇 개에만 몰리지 않도록 상위 10개 안에서 점수 차에 비례한 확률(소프트맥스)로 고른다.
 const viable=scored.filter(x=>x.score>-1000).slice(0,Math.min(10,scored.length));
 if(!viable.length)return pool[0];
 const top=viable[0].score,weights=viable.map(x=>Math.exp((x.score-top)/7));
 let roll=Math.random()*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<viable.length;i++){roll-=weights[i];if(roll<=0)return viable[i].c;}
 return viable[0].c;
}
/* V5.51 5인 조합 설계: 실제 프로 조합처럼 앞라인(탱커·브루저)·개시·AP/AD 균형을 맞추고 상대 조합에 대응한다.
   compositionAnalysis(결과 화면 조합 점수와 같은 기준)의 점수 변화 + 피해 유형 균형 + 상대 탱커 수에 따른 탱커 상대용 딜러 가점. */
const HOL_ANTI_TANK=new Set(["Vayne","KogMaw","Gwen","Fiora","Cassiopeia","Azir","Aphelios","Kalista","Varus","Jinx","Viktor","Zeri","KaiSa","Camille","Yunara","Ryze","Kayle","Twitch","Trundle","Vi","Olaf","Jax","Mel","Lillia","Brand","Aurora","Gragas"]);
// 밴픽 정상성: 라인마다 오프롤 6, 그 라인 프로 기록 0판 4, 10판 미만 1.5점 감점 + 조합 점수 6 이하면 추가 감점.
function holDraftSanity(picks){
 const rows=[];let pen=0;
 (picks||[]).forEach((c,i)=>{if(!c)return;const role=POS[i],n=HOL_PRO_DRAFT_2026.role[role]?.[holProKey(c.id)]||0,tier=holRoleTier(c.id,role);
  if(tier===0){pen+=6;rows.push({role,champion:c.name,legal:false,kind:"오프롤"})}
  else if(n===0){pen+=4;rows.push({role,champion:c.name,legal:true,kind:"비주류"})}
  else if(n<10)pen+=1.5;});
 const comp=compositionAnalysis(picks||[]);if(comp.display<=6)pen+=(7-comp.display)*1.5;
 return {pen:Math.round(pen*10)/10,rows};
}
function holDraftCompBase(own,enemy){
 const a=compositionAnalysis(own),e=enemy?.length?compositionAnalysis(enemy).traits:null;
 return {raw:a.raw,t:a.traits,enemyFront:e?e.frontline:0,enemyEngage:e?e.engage:0,enemyDive:e?e.dive:0};
}
function holDraftCompFit(c,own,enemy,base){
 if(!base)base=holDraftCompBase(own,enemy);
 const n=own.length,next=compositionAnalysis([...own,c]),t=next.traits,b=base.t;
 // 조합 점수 변화: 픽이 쌓일수록(조합 완성 단계) 더 크게 본다.
 let v=(next.raw-base.raw)*(3+n*1.6);
 // AP/AD: 딜러가 한쪽 유형만 있으면 다른 유형 딜러를 강하게 선호.
 const addAp=t.apCount-b.apCount,addAd=t.adCount-b.adCount;
 if(n>=2){
  if(b.apCount===0&&addAp>0)v+=4+n*1.5; else if(b.adCount===0&&addAd>0)v+=4+n*1.5;
  if(b.apCount===0&&addAd>0&&n>=3)v-=5+n*1.5; else if(b.adCount===0&&addAp>0&&n>=3)v-=5+n*1.5;
 }
 // 앞라인: 3픽 이후에도 탱커·브루저가 없으면 앞라인 챔피언 가점, 마지막 픽까지 없으면 감점.
 const addFront=t.frontline-b.frontline;
 if(b.frontline===0){if(n>=2&&addFront>0)v+=3+n*1.5; else if(n===4)v-=8;}
 // 상대가 탱커·브루저를 2명 이상 들면 탱커 상대용 딜러(지속딜·고정 피해) 가점.
 if(base.enemyFront>=2&&HOL_ANTI_TANK.has(holProKey(c.id)))v+=Math.min(6,(base.enemyFront-1)*3);
 // 상대 다이브·개시가 많으면 역이니시·보호 수단 가점.
 if(base.enemyEngage+base.enemyDive>=3&&(t.counter>b.counter||t.protect>b.protect))v+=3;
 return v;
}
function counterPickScore(c,e,role){
 // 라인 상성 표(HOL_LANE_COUNTERS) 기준: c가 e를 카운터하면 +2.5, c가 e에게 카운터당하면 -2.5.
 return holLaneCounterEdge(c,e,role)*2.5;
}
function aiDraftTurn(){
 const d=activeDraft;if(!d)return;const act=d.actions[d.index];if(!act||act.side===d.side)return;
 const chosen=chooseDraftCandidate(d,act.side,act.kind);if(!chosen){finishDraft();return}
 (act.kind==="ban"?d.bans[act.side]:d.picks[act.side]).push(chosen);d.used.push(chosen.id);d.index++;renderDraft();
}
function normalizeChampionId(id){
 const raw=String(id||"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const aliases={
  chogath:"ChoGath",chogathchampion:"ChoGath",
 };
 if(aliases[raw])return aliases[raw];
 // 밴픽 계산에서 수십만 번 불리므로 찾은 키는 캐시(표 전체를 매번 훑으면 자동 밴픽 한 판에 수 초 걸림).
 const memo=normalizeChampionId.memo||(normalizeChampionId.memo=new Map());
 if(memo.has(raw))return memo.get(raw);
 const key=Object.keys(CHAMPION_ROLE_MAP).find(k=>k.toLowerCase().replace(/[^a-z0-9]/g,"")===raw);
 if(key)memo.set(raw,key);
 return key||raw;
}
const CHAMPION_ROLE_MAP={
 Aatrox:["TOP","JUG"],Ahri:["MID"],Akali:["TOP","MID"],Akshan:["MID","TOP"],Alistar:["SUP"],Ambessa:["TOP","JUG"],Amumu:["JUG","SUP"],Anivia:["TOP","MID"],Annie:["MID","SUP"],Aphelios:["ADC"],Ashe:["ADC","SUP"],Azir:["MID"],Bard:["SUP"],Belveth:["JUG"],Blitzcrank:["SUP"],Braum:["SUP"],Caitlyn:["ADC"],Camille:["TOP"],Cassiopeia:["MID"],ChoGath:["TOP","JUG"],Darius:["TOP"],Diana:["JUG","MID"],Draven:["ADC"],Ekko:["MID","JUG"],Elise:["JUG"],Ezreal:["ADC"],Fiora:["TOP"],Fizz:["MID","JUG"],Galio:["TOP","MID","SUP"],Gangplank:["TOP"],Garen:["TOP","MID"],Gnar:["TOP"],Gragas:["TOP","JUG"],Graves:["JUG"],Gwen:["TOP","JUG"],Hecarim:["JUG"],Heimerdinger:["TOP","MID","SUP"],Hwei:["MID","SUP"],Illaoi:["TOP"],Irelia:["TOP","MID"],Janna:["SUP"],JarvanIV:["JUG"],Jax:["TOP","JUG"],Jayce:["TOP","MID","JUG"],Jhin:["ADC"],Jinx:["ADC"],KaiSa:["ADC"],Kalista:["ADC","TOP"],Karma:["MID","SUP"],Karthus:["JUG","MID","ADC"],KSante:["TOP"],Kassadin:["MID"],Katarina:["MID"],Kayle:["TOP"],Kayn:["JUG"],Kennen:["TOP"],Khazix:["JUG"],Kindred:["JUG"],Kled:["TOP"],KogMaw:["ADC"],LeBlanc:["MID"],LeeSin:["JUG"],Leona:["SUP"],Lillia:["JUG"],Lissandra:["MID"],Lucian:["ADC"],Lulu:["SUP"],Lux:["MID","SUP"],Malphite:["TOP"],Malzahar:["MID"],Maokai:["TOP","JUG","SUP"],MasterYi:["JUG"],Mel:["MID","SUP","ADC"],MissFortune:["ADC"],Mordekaiser:["TOP"],Morgana:["SUP"],Nami:["SUP"],Nasus:["TOP"],Nautilus:["SUP"],Neeko:["MID","SUP"],Nidalee:["JUG"],Nocturne:["JUG"],Olaf:["TOP","JUG"],Orianna:["MID"],Ornn:["TOP"],Pantheon:["TOP","JUG","MID","SUP"],Poppy:["TOP","JUG","SUP"],Pyke:["SUP"],Qiyana:["MID","JUG"],Quinn:["TOP"],Rakan:["SUP"],Rell:["SUP","JUG"],RenataGlasc:["SUP"],Renekton:["TOP"],Rengar:["JUG","TOP"],Riven:["TOP"],Rumble:["TOP","JUG"],Ryze:["MID"],Samira:["ADC"],Sejuani:["JUG","TOP"],Senna:["ADC","SUP"],Seraphine:["MID","SUP","ADC"],Sett:["TOP","SUP"],Shen:["TOP","SUP"],Shyvana:["JUG"],Singed:["TOP"],Sion:["TOP","JUG"],Sivir:["ADC"],Skarner:["JUG","TOP"],Smolder:["ADC","MID"],Sona:["SUP"],Soraka:["SUP"],Swain:["MID","SUP","ADC"],Sylas:["MID"],Syndra:["MID"],TahmKench:["SUP","TOP"],Taliyah:["MID","JUG"],Talon:["MID","JUG"],Taric:["SUP"],Teemo:["TOP"],Thresh:["SUP"],Tristana:["ADC","MID"],Trundle:["TOP","JUG"],Tryndamere:["TOP"],TwistedFate:["MID"],Twitch:["ADC"],Udyr:["JUG","TOP"],Urgot:["TOP"],Varus:["ADC","TOP"],Vayne:["ADC","TOP"],Veigar:["MID","ADC"],Velkoz:["SUP","MID","ADC"],Vex:["MID"],Vi:["JUG"],Viego:["JUG"],Viktor:["MID"],Vladimir:["TOP","MID"],Volibear:["TOP","JUG"],Warwick:["JUG","TOP"],MonkeyKing:["TOP","JUG"],Xayah:["ADC"],Xerath:["MID","SUP"],XinZhao:["JUG"],Yasuo:["MID","TOP"],Yone:["MID","TOP"],Yorick:["TOP"],Yuumi:["SUP"],Zac:["JUG","TOP"],Zed:["MID","TOP"],Zeri:["ADC"],Ziggs:["ADC","MID"],Zilean:["SUP","MID"],Zoe:["MID"],Zyra:["SUP","JUG"],
 AurelionSol:["MID","ADC"],DrMundo:["TOP","JUG"],Milio:["SUP"],Nilah:["ADC"],NunuWillump:["JUG"],RekSai:["JUG"],Shaco:["JUG","SUP"],Rammus:["JUG"],Naafiri:["MID","JUG"],Yunara:["ADC"],Zaahen:["TOP","JUG"],Aurora:["TOP","MID"],Briar:["JUG"],Locke:["MID"]
};
/* V5.46: 라인 상성(카운터픽) 표. HOL_LANE_COUNTERS[라인][상대 챔피언] = 그 챔피언을 라인전에서 잘 받아치는 챔피언들.
   솔로랭크·프로 라인전 통념 기준의 근사치이며, 선수 라인전 능력 차가 크면 뒤집힐 수 있다. */
const HOL_LANE_COUNTERS={
 TOP:{
  Aatrox:["Fiora","Gwen","Irelia","Vayne","Riven","Kayle"],Ambessa:["Poppy","Malphite","Jax","Renekton"],Camille:["Jax","Poppy","Renekton","Darius","Kled"],
  Darius:["Vayne","Quinn","Gnar","Kayle","Teemo","Urgot"],Fiora:["Poppy","Malphite","Quinn","Kennen","Teemo"],Gangplank:["Irelia","Riven","Renekton","Darius","Kled"],
  Garen:["Vayne","Quinn","Teemo","Darius","Kayle"],Gnar:["Irelia","Riven","Jax","Renekton","Camille"],Gragas:["Renekton","Darius","Fiora","Olaf"],
  Gwen:["Renekton","Olaf","Darius","Rumble","Kennen"],Illaoi:["Vayne","Quinn","Gangplank","Fiora","Yone"],Irelia:["Poppy","Malphite","Renekton","Jax","Volibear"],
  Jax:["Gnar","Malphite","Teemo","Vayne","Quinn"],Jayce:["Malphite","Irelia","Renekton","Olaf","Kled"],KSante:["Vayne","Fiora","Gwen","Olaf","Darius"],
  Kayle:["Renekton","Darius","Jayce","Pantheon","Olaf","Riven"],Kennen:["Irelia","Jayce","Malphite","Akali"],Kled:["Gnar","Vayne","Quinn","Teemo"],
  Malphite:["Mordekaiser","Sylas","Kayle","Gwen","Vladimir","Olaf"],Mordekaiser:["Vayne","Fiora","Gwen","Olaf","Quinn"],Nasus:["Vayne","Quinn","Teemo","Darius","Kennen","Gnar"],
  Olaf:["Gnar","Kennen","Quinn","Vayne","Teemo"],Ornn:["Fiora","Gwen","Vayne","Mordekaiser","Kayle"],Pantheon:["Malphite","Ornn","Poppy","Sion"],
  Poppy:["Gwen","Mordekaiser","Vladimir","Kayle"],Renekton:["Vayne","Quinn","Teemo","Kennen","Gnar","Poppy"],Riven:["Renekton","Poppy","Malphite","Jax","Pantheon"],
  Rumble:["Irelia","Riven","Jax","Renekton","Galio"],Sett:["Vayne","Quinn","Teemo","Gnar"],Shen:["Gwen","Mordekaiser","Vayne","Darius","Riven"],
  Sion:["Fiora","Gwen","Vayne","Mordekaiser","Olaf","Kayle"],Teemo:["Pantheon","Jayce","Malphite","Kennen"],Tryndamere:["Malphite","Poppy","Teemo","Quinn","Renekton"],
  Urgot:["Fiora","Gwen","Vayne","Quinn"],Vayne:["Malphite","Poppy","Jayce","Pantheon","Renekton"],Vladimir:["Irelia","Jayce","Riven","Darius","Kled"],
  Volibear:["Vayne","Quinn","Gwen","Fiora","Kennen"],Yasuo:["Malphite","Poppy","Renekton","Pantheon","Jax"],Yone:["Malphite","Poppy","Renekton","Pantheon"],
  Yorick:["Kled","Pantheon","Jayce","Olaf"],Zac:["Fiora","Gwen","Vayne","Mordekaiser"],DrMundo:["Vayne","Fiora","Gwen","Kayle","Olaf"],
  Akali:["Malphite","Poppy","Renekton","Galio"],Aurora:["Irelia","Yone","Pantheon","Renekton"],Rengar:["Malphite","Poppy","Renekton","Jax"],
  Trundle:["Vayne","Quinn","Gnar","Kennen"],Skarner:["Fiora","Gwen","Vayne","Mordekaiser"],TahmKench:["Vayne","Fiora","Gwen","Mordekaiser"],Zaahen:["Poppy","Malphite","Fiora","Jax"]
 },
 JUG:{
  LeeSin:["Poppy","Sejuani","Rammus","Udyr","Zac"],Viego:["Poppy","Vi","Rammus","Sejuani"],JarvanIV:["Poppy","Graves","Kindred","Viego"],
  Graves:["Rammus","Poppy","Kayn","Nocturne","Elise"],Kindred:["Nocturne","Kayn","Rammus","Xin Zhao".replace(" ",""),"Elise"],Nidalee:["Rammus","Sejuani","Vi","Warwick"],
  Elise:["Sejuani","Rammus","Kayn","Zac"],Khazix:["Rammus","Warwick","Vi","Poppy","XinZhao"],Kayn:["Vi","Poppy","Rammus","XinZhao"],
  Sejuani:["Kindred","Karthus","Lillia","Graves"],Maokai:["Kindred","Karthus","Lillia","Graves"],Vi:["Poppy","Elise","Lillia","Sejuani"],
  XinZhao:["Poppy","Rammus","Sejuani","Elise"],MonkeyKing:["Poppy","Rammus","Elise"],Nocturne:["Poppy","Sejuani","Rammus","Vi"],
  Lillia:["Elise","LeeSin","Vi","Rengar"],Hecarim:["Poppy","Rammus","Sejuani","Vi"],Belveth:["Poppy","Rammus","Elise","Vi"],MasterYi:["Rammus","Poppy","Vi","Sejuani","Elise"],
  Ekko:["Rammus","Vi","Poppy","Warwick"],Diana:["Rammus","Vi","Poppy","Kayn"],Taliyah:["Vi","Elise","Nocturne","Kayn"],Karthus:["Elise","Nidalee","Rengar","Khazix"],
  Shyvana:["Kindred","Graves","Elise","Nidalee"],Udyr:["Graves","Kindred","Elise","Nidalee"],Zac:["Kindred","Graves","Elise","Nidalee"],Rammus:["Karthus","Lillia","Nidalee","Taliyah"],
  Volibear:["Kindred","Graves","Lillia","Karthus"],Warwick:["Kindred","Graves","Lillia","Elise"],RekSai:["Poppy","Rammus","Sejuani"],Briar:["Rammus","Poppy","Vi","Sejuani"],
  Skarner:["Kindred","Graves","Lillia","Karthus"],Poppy:["Karthus","Lillia","Graves","Kindred"],Pantheon:["Sejuani","Poppy","Rammus","Elise"],Naafiri:["Rammus","Poppy","Vi"],Zyra:["Vi","Elise","Nocturne","Kayn"]
 },
 MID:{
  Ahri:["Lissandra","Galio","Kassadin","Annie"],Yone:["Poppy","Renekton","Annie","Lissandra","Malzahar"],Akali:["Galio","Lissandra","Malzahar","Annie"],
  Azir:["LeBlanc","Zed","Fizz","Akali","Syndra"],Viktor:["LeBlanc","Zed","Fizz","Kassadin","Akali"],Orianna:["LeBlanc","Zed","Fizz","Akali","Syndra"],
  Syndra:["Kassadin","Fizz","Yone","Galio"],Sylas:["Cassiopeia","Orianna","Viktor","Lissandra"],Zed:["Lissandra","Galio","Malzahar","Annie","Vex"],
  LeBlanc:["Lissandra","Galio","Malzahar","Annie","Vex"],Yasuo:["Annie","Lissandra","Malzahar","Vex","Renekton"],Katarina:["Lissandra","Galio","Annie","Cassiopeia","Diana"],
  Fizz:["Lissandra","Galio","Annie","Malzahar","Vex"],Kassadin:["Pantheon","Talon","Zed","Cassiopeia","Akali"],
  Hwei:["Zed","LeBlanc","Fizz","Akali","Yone"],Taliyah:["Zed","LeBlanc","Fizz","Akali"],TwistedFate:["Zed","Talon","Akali","Fizz","Pantheon"],
  Ryze:["Cassiopeia","Syndra","Zed","Akali"],Cassiopeia:["Xerath","Ziggs","Vex","Syndra"],Galio:["Cassiopeia","Swain","Vladimir","Ryze"],
  Lissandra:["Cassiopeia","Ryze","Viktor","Xerath"],Vex:["Viktor","Azir","Orianna","Xerath"],Xerath:["Zed","Fizz","LeBlanc","Akali","Kassadin"],
  Ziggs:["Zed","Fizz","LeBlanc","Akali"],Vladimir:["Zed","Talon","Kassadin","Pantheon","Akali"],Annie:["Xerath","Ziggs","Syndra","Viktor"],
  Malzahar:["Xerath","Ziggs","Cassiopeia","Syndra"],Smolder:["Zed","LeBlanc","Fizz","Pantheon"],AurelionSol:["Zed","LeBlanc","Fizz","Kassadin","Pantheon"],
  Aurora:["Galio","Lissandra","Malzahar","Annie"],Naafiri:["Lissandra","Galio","Malzahar","Annie"],Neeko:["Syndra","Xerath","Viktor"],Mel:["Zed","LeBlanc","Fizz","Akali"],
  Qiyana:["Lissandra","Galio","Malzahar","Annie"],Talon:["Lissandra","Galio","Malzahar","Vex"],Swain:["Xerath","Ziggs","Cassiopeia","Viktor"],
  Tristana:["Zed","LeBlanc","Pantheon","Akali"],Veigar:["Zed","Fizz","LeBlanc","Talon"],Zoe:["Zed","Fizz","LeBlanc","Yasuo","Kassadin"],
  Ekko:["Lissandra","Galio","Malzahar","Annie"],Diana:["Lissandra","Galio","Malzahar","Annie"],Irelia:["Lissandra","Annie","Galio","Malzahar"],Jayce:["Zed","Fizz","LeBlanc","Akali"],Locke:["Lissandra","Galio","Malzahar"]
 },
 ADC:{
  Jinx:["Caitlyn","Draven","Lucian","Kalista"],Aphelios:["Caitlyn","Varus","Draven","Lucian"],Ezreal:["Draven","Lucian","Caitlyn","Samira"],
  KaiSa:["Caitlyn","Draven","Varus","Jhin"],Zeri:["Caitlyn","Draven","Lucian","Varus"],KogMaw:["Caitlyn","Draven","Lucian","Kalista","Tristana"],
  Smolder:["Caitlyn","Draven","Lucian","Kalista"],Varus:["Samira","Nilah","Draven","Kalista"],Jhin:["Samira","Nilah","Draven","Lucian"],
  Caitlyn:["Samira","Nilah","KaiSa","Sivir"],Draven:["Ashe","Caitlyn","Varus","MissFortune"],Lucian:["Caitlyn","Ashe","Varus","Jhin"],
  Kalista:["Caitlyn","Varus","Ashe","Draven"],Ashe:["Draven","Lucian","Samira","Nilah"],Xayah:["Caitlyn","Draven","Lucian","Varus"],
  Sivir:["Draven","Lucian","Caitlyn","Tristana"],Samira:["Ashe","Caitlyn","Varus","Jhin"],Nilah:["Ashe","Caitlyn","Varus","Ziggs"],
  MissFortune:["Samira","Nilah","Draven","KaiSa"],Tristana:["Caitlyn","Draven","Varus","Ashe"],Twitch:["Caitlyn","Draven","Lucian","Ashe"],
  Vayne:["Caitlyn","Draven","Lucian","Ashe"],Senna:["Draven","Lucian","Samira","Nilah"],Ziggs:["Draven","Lucian","Samira","KaiSa"],Yunara:["Caitlyn","Draven","Varus","Lucian"]
 },
 SUP:{
  Nautilus:["Morgana","Braum","Janna","Lulu"],Rell:["Janna","Braum","Morgana","Lulu"],Leona:["Morgana","Alistar","Braum","Janna"],
  Alistar:["Janna","Morgana","Lulu","Zyra"],Rakan:["Braum","Alistar","Leona","Nautilus"],Thresh:["Morgana","Braum","Zyra","Lulu"],
  Blitzcrank:["Morgana","Braum","Janna","Lulu","Alistar"],Pyke:["Braum","Alistar","Leona","Morgana"],Lulu:["Nautilus","Leona","Pyke","Blitzcrank","Zyra"],
  Nami:["Nautilus","Leona","Pyke","Blitzcrank"],Janna:["Zyra","Xerath","Lux","Velkoz"],Karma:["Nautilus","Leona","Pyke","Alistar"],
  Braum:["Zyra","Xerath","Lux","Velkoz"],Milio:["Nautilus","Leona","Pyke","Blitzcrank"],RenataGlasc:["Nautilus","Leona","Pyke","Zyra"],
  Soraka:["Nautilus","Leona","Pyke","Blitzcrank"],Yuumi:["Nautilus","Leona","Pyke","Blitzcrank","Zyra"],Sona:["Nautilus","Leona","Pyke","Blitzcrank"],
  Seraphine:["Nautilus","Leona","Pyke","Blitzcrank"],Zyra:["Nautilus","Leona","Pyke","Blitzcrank"],Xerath:["Nautilus","Leona","Pyke","Blitzcrank","Rakan"],
  Lux:["Nautilus","Leona","Pyke","Blitzcrank"],Velkoz:["Nautilus","Leona","Pyke","Blitzcrank"],Bard:["Nautilus","Leona","Braum"],Taric:["Zyra","Xerath","Lux","Velkoz"],
  Poppy:["Zyra","Lulu","Janna","Xerath"],Senna:["Nautilus","Leona","Pyke","Blitzcrank"],Morgana:["Zyra","Xerath","Lux","Velkoz","Sona"],Neeko:["Nautilus","Leona","Pyke","Braum"],
  Hwei:["Nautilus","Leona","Pyke","Blitzcrank"],Mel:["Nautilus","Leona","Pyke"],TahmKench:["Zyra","Xerath","Lux"],Shen:["Zyra","Xerath","Lux"],Galio:["Zyra","Xerath","Lux"]
 }
};
// a가 같은 라인의 b를 상대로: +1(카운터), -1(카운터당함), 0(통념상 무난).
function holLaneCounterEdge(a,b,role){
 const T=HOL_LANE_COUNTERS[role];if(!T||!a||!b)return 0;
 const A=normalizeChampionId(a.id||a),B=normalizeChampionId(b.id||b);
 return ((T[B]||[]).includes(A)?1:0)-((T[A]||[]).includes(B)?1:0);
}
function championRoleHints(id){
 const raw=String(id||"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const aliases={chogath:"ChoGath",renata:"RenataGlasc",drmundo:"DrMundo",nunuandwillump:"NunuWillump",belveth:"Belveth",monkeyking:"MonkeyKing",wukong:"MonkeyKing",velkoz:"Velkoz",reksai:"RekSai",kaisa:"KaiSa",yunara:"Yunara"};
 const memo=championRoleHints.memo||(championRoleHints.memo=new Map());
 let key=aliases[raw]||memo.get(raw);
 if(!key){key=Object.keys(CHAMPION_ROLE_MAP).find(k=>k.toLowerCase().replace(/[^a-z0-9]/g,"")===raw);if(key)memo.set(raw,key);}
 return key?CHAMPION_ROLE_MAP[key]:[];
}
function autoFinishDraft(){while(activeDraft&&activeDraft.index<activeDraft.actions.length){const d=activeDraft,act=d.actions[d.index],c=chooseDraftCandidate(d,act.side,act.kind);if(!c)break;(act.kind==="ban"?d.bans[act.side]:d.picks[act.side]).push(c);d.used.push(c.id);d.index++}if(activeDraft)activeDraft.autoAssign=true;finishDraft()}
// 경기결과 바로보기: 밴픽 화면 없이 양 팀 밴픽을 자동으로 끝내서 결과 화면에 챔피언이 "?"로 뜨지 않게 한다.
function holQuickAutoDraft(m,opts={}){
 if(!Array.isArray(DRAFT_CHAMPIONS)||DRAFT_CHAMPIONS.length<20)return null;
 const prev=activeDraft,locked=[...new Set(opts.locked||[])];
 const d={match:m,actions:DRAFT_ACTIONS.map(x=>({...x})),index:0,bans:{blue:[],red:[]},picks:{blue:[],red:[]},used:locked.slice(),fearless:locked,champions:DRAFT_CHAMPIONS.slice(),side:opts.side||(Math.random()<.5?"blue":"red"),autoAssign:true};
 let temp=null;
 try{
  activeDraft=d;
  while(d.index<d.actions.length){const act=d.actions[d.index],c=chooseDraftCandidate(d,act.side,act.kind);if(!c)return null;(act.kind==="ban"?d.bans[act.side]:d.picks[act.side]).push(c);d.used.push(c.id);d.index++}
  const enemySide=d.side==="blue"?"red":"blue";
  const ours=bestRoleAssignment(d.picks[d.side],state.roster,d.side),theirs=bestRoleAssignment(d.picks[enemySide],opponentRosterForDraft(d).map(n=>({n,r:88})),enemySide);
  const o=ours.length===5?ours:d.picks[d.side].slice(0,5),t=theirs.length===5?theirs:d.picks[enemySide].slice(0,5);
  // finalizeDraft는 #draftMain에 요약을 그리므로 화면에 안 보이는 임시 칸을 붙였다가 뗀다.
  if(!document.getElementById("draftMain")){temp=document.createElement("div");temp.id="draftMain";temp.hidden=true;document.body.appendChild(temp)}
  finalizeDraft(d,o,t);
  return d.result||null;
 }finally{activeDraft=prev;temp?.remove()}
}
function bestRoleAssignment(picks,roster,side){
 const roles=POS,used=new Set();let best=null,bestScore=-1e9;
 const enemyPicks=activeDraft&&side?activeDraft.picks?.[side==="blue"?"red":"blue"]||[]:[];
 function walk(i,order,score){
  if(i===roles.length){
   // 같은 정석 배치끼리는 프로에서 쓰는 봇 듀오 조합 쪽으로 기운다(예: 진+애쉬보다 정석 서폿).
   let duo=0;try{if(typeof holProDuoRealism==="function")duo=holProDuoRealism(order[3],"ADC",[order[4]],{assign:[{role:"SUP",champ:order[4]}]})*3}catch(e){}
   if(score+duo>bestScore){bestScore=score+duo;best=order.slice();}return;}
  const role=roles[i];
  const legal=[];const fallback=[];
  picks.forEach((c,j)=>{if(used.has(j))return;(championRoleHints(c.id).includes(role)?legal:fallback).push({c,j});});
  const choices=legal.length?legal:fallback;
  choices.forEach(({c,j})=>{
   const player=roster[i]?.n||roster[i]||"";
   const pref=proChampionPreference(player,c,role),meta=championMetaScore(c,role);
   const legalFit=championRoleHints(c.id).includes(role);
   const rareJayceJg=c.id==="Jayce"&&role==="JUG";
   const primaryRole=championRoleHints(c.id)[0]||"";
   const primaryFit=primaryRole===role;
   const tier=typeof holRoleTier==="function"?holRoleTier(c.id,role):(legalFit?2:0);
   // 정석 라인은 표 순서가 아니라 실제 프로 픽 빈도로 판단(탑 갈리오·정글 사이온·미드 나피리처럼 꼬이던 배정 수정).
   const real=typeof holProRoleRealism==="function"?holProRoleRealism(c,role,player):0;
   const value=(tier===2?1000:tier===1?700:-1500)+(primaryFit?40:0)+real*8-holSituationalRolePenalty(c,role,enemyPicks)*8+(rareJayceJg?-180:0)+pref*1.8+meta*.12;
   used.add(j);order.push(c);walk(i+1,order,score+value);order.pop();used.delete(j);
  });
 }
 walk(0,[],0);return best||picks.slice(0,5);
}
// 밴픽 확정·라인 배정: LCK 중계식 픽 카드(챔피언 로딩 일러스트 + 선수 이름)
function holPickCard(c,role,player,extra=""){
 const safe=fmSafeText,art=c?`style="--pc-art:url('https://ddragon.leagueoflegends.com/cdn/img/champion/loading/${encodeURIComponent(c.id)}_0.jpg')"`:"";
 return `<figure class="hol-pc-card ${c?"":"is-empty"}" ${art}><span class="hol-pc-role">${role}</span><figcaption><strong>${safe(player||"")}</strong><small>${c?safe(c.name):"미정"}</small>${extra}</figcaption></figure>`;
}
function holBanStrip(list,label){return `<div class="hol-pc-bans" aria-label="${label}"><span>BAN</span>${(list||[]).map(c=>`<i title="${fmSafeText(c.name)}"><img src="${c.img}" alt="${fmSafeText(c.name)}" onerror="ddImgFix(this)" loading="lazy"></i>`).join("")}</div>`}
function holPickStage(d,oursHtml,theirsHtml){
 const enemySide=d.side==="blue"?"red":"blue",opp=d.match?.opponent||"상대 팀";
 return `<div class="hol-pc-stage" data-our="${d.side}"><div class="hol-pc-team ours">${holBanStrip(d.bans[d.side],"우리 팀 밴")}<div class="hol-pc-row">${oursHtml}</div></div><div class="hol-pc-vs">${teamBadgeMarkup(state.club)}<b>VS</b>${teamBadgeMarkup(opp)}<small>${fmSafeText(state.club)}<br>${d.side==="blue"?"블루":"레드"} 진영</small></div><div class="hol-pc-team theirs">${holBanStrip(d.bans[enemySide],"상대 팀 밴")}<div class="hol-pc-row">${theirsHtml}</div></div></div>`;
}
function finishDraft(){
 const d=activeDraft;if(!d)return;
 if(d.assignmentStage)return;
 d.assignmentStage=true;
 const enemySide=d.side==="blue"?"red":"blue";
 d.aiAssigned=bestRoleAssignment(d.picks[enemySide],opponentRosterForDraft(d).map(n=>({n,r:88})),enemySide);
 // 자동 밴픽이어도 라인 배정은 항상 확인/수정할 수 있도록 한다.
 // 프로 주 포지션과 선수 선호도를 반영한 자동 배정을 기본값으로 미리 선택한다.
 const autoOurs=bestRoleAssignment(d.picks[d.side],state.roster,d.side);
 const suggestedOurs=autoOurs.length===5?autoOurs:d.picks[d.side].slice(0,5);
 const options=d.picks[d.side].map(c=>`<option value="${c.id}">${c.name}</option>`).join("");
 const playerName=i=>state.roster?.[i]?.n||POS[i],oppNames=opponentRosterForDraft(d);
 $("draftMain").innerHTML=`<section class="hol-pc"><header class="hol-pc-head"><span>라인 배정</span><strong>자동 라인 배정 완료</strong><p>챔피언의 프로 주 포지션과 선수 선호도로 먼저 배정했어요. 바꾸려면 카드 아래에서 챔피언을 고른 뒤 확정하세요.</p></header>${holPickStage(d,POS.map((role,i)=>`<div class="hol-pc-slot" data-slot="${i}">${holPickCard(null,role,playerName(i))}<label><span class="sr-only">${role} 챔피언</span><select class="role-assign" data-role="${role}"><option value="">선택</option>${options}</select></label></div>`).join(""),d.aiAssigned.map((c,i)=>holPickCard(c,POS[i],oppNames[i])).join(""))}<div id="assignFeedback" class="hol-pc-feedback">자동 배정된 라인업입니다. 원하는 대로 수정한 뒤 확정하세요.</div><button type="button" id="confirmRoleAssignment" class="hol-pc-go">라인업 확정 및 경기 분석 →</button></section>`;
 const selects=[...document.querySelectorAll(".role-assign")];
 const firstFive=suggestedOurs;
 const paint=(sel,i)=>{const slot=sel.closest(".hol-pc-slot"),card=slot?.querySelector(".hol-pc-card");if(card)card.outerHTML=holPickCard(d.picks[d.side].find(c=>c.id===sel.value),POS[i],playerName(i));};
 // 라인을 바꿀 때 이미 다른 라인에 있는 챔피언을 고르면 두 라인을 서로 맞바꾼다(같은 챔피언이 두 번 들어가 시작이 막히던 문제).
 selects.forEach((sel,i)=>{sel.value=firstFive[i]?.id||"";sel.dataset.prev=sel.value;paint(sel,i);sel.onchange=()=>{
  const other=selects.find((x,j)=>j!==i&&x.value&&x.value===sel.value);
  if(other){other.value=sel.dataset.prev||"";other.dataset.prev=other.value;paint(other,selects.indexOf(other));}
  sel.dataset.prev=sel.value;paint(sel,i);const fb=$("assignFeedback");if(fb)fb.textContent="";
 }});
 const confirmButton=$("confirmRoleAssignment");
 const confirmLineup=()=>{
  const feedback=$("assignFeedback");
  try{
   const currentSelects=[...document.querySelectorAll("#draftMain .role-assign")];
   const vals=currentSelects.map(x=>x.value);
   // 검증에 걸리면 확정 버튼을 다시 누를 수 있게 풀어 준다(예전엔 한 번 걸리면 버튼이 영영 안 눌렸음).
   const retry=msg=>{if(feedback)feedback.textContent=msg;if(confirmButton){confirmButton.disabled=false;confirmButton.dataset.confirming="0";}};
   if(currentSelects.length!==5){retry("라인 선택 항목을 불러오지 못했습니다. 밴픽을 다시 열어주세요.");return;}
   if(vals.some(x=>!x)||new Set(vals).size!==5){retry("다섯 라인에 서로 다른 챔피언을 모두 배정해야 합니다.");return;}
   const assigned=vals.map(id=>d.picks[d.side].find(c=>c.id===id));
   if(assigned.some(x=>!x)){retry("선택한 챔피언을 찾을 수 없습니다. 다시 선택해 주세요.");return;}
   if(feedback)feedback.textContent="라인업 분석 중...";
   confirmButton.disabled=true;
   finalizeDraft(d,assigned,d.aiAssigned);
  }catch(err){
   console.error("Lineup confirmation failed:",err?.stack||err);
   if(feedback)feedback.textContent=`라인업 분석 오류: ${String(err?.message||err)}`;
   confirmButton.disabled=false;
   if(confirmButton)confirmButton.dataset.confirming="0";
  }
 };
 if(confirmButton){
  // Bind exactly once. Previously both addEventListener and onclick invoked
  // confirmLineup, so the second invocation ran after finalizeDraft had replaced
  // the assignment UI and could leave the flow in an inconsistent state.
  confirmButton.disabled=false;
  confirmButton.onclick=(event)=>{
   event?.preventDefault?.();
   event?.stopPropagation?.();
   if(confirmButton.dataset.confirming==="1")return;
   confirmButton.dataset.confirming="1";
   confirmLineup();
  };
 }
}
function finalizeDraft(d,ours,theirs){
 const enemySide=d.side==="blue"?"red":"blue";
 const roster=state.roster.map((p,i)=>({...p,champion:ours[i]?.name||"미선택"}));
 const masteryRows=roster.map((p,i)=>({name:p.n,role:POS[i],champion:ours[i],score:getChampionMastery(p.n,ours[i],POS[i],p.r)}));
 const avgMastery=masteryRows.reduce((a,x)=>a+x.score,0)/5;
 const enemyRoster=opponentRosterForDraft(d).map((n,i)=>({n,r:holEnemyDraftOvr(n,i)}));
 const enemyMastery=theirs.map((c,i)=>getChampionMastery(enemyRoster[i]?.n||"",c,POS[i],enemyRoster[i]?.r||88));
 const comp=compositionAnalysis(ours),enemyComp=compositionAnalysis(theirs);const matchup=compositionMatchup(ours,theirs);
 // 오프롤 1, 부 포지션 0.15(거의 없음), 주 포지션 0. holRoleTier는 파일 끝에서 정의(함수 선언이라 여기서도 쓸 수 있음).
 const tierPen=(c,i)=>{const t=typeof holRoleTier==="function"?holRoleTier(c.id,POS[i]):(championRoleHints(normalizeChampionId(c.id)).includes(POS[i])?2:0);return t===2?0:t===1?.15:1};
 const rolePenalty=Math.round(ours.reduce((v,c,i)=>v+tierPen(c,i),0)*100)/100;
 const enemyRolePenalty=Math.round(theirs.reduce((v,c,i)=>v+tierPen(c,i),0)*100)/100;
 // 라인 부적합(오프롤·프로에서 그 라인으로 안 쓰는 픽)은 밴픽 보정 상한과 별개로 경기력에서 직접 깎는다(서폿 5명 같은 밴픽으로도 이기던 문제).
 const sanity=holDraftSanity(ours),enemySanity=holDraftSanity(theirs);
 const offRoleDetails=sanity.rows;
 const metaFit=ours.reduce((a,c,i)=>a+championMetaScore(c,POS[i]),0)/5;
 const enemyMetaFit=theirs.reduce((a,c,i)=>a+championMetaScore(c,POS[i]),0)/5;
 const banScore=d.bans[d.side].length*.08;
 const avgEnemyMastery=enemyMastery.reduce((a,x)=>a+x,0)/5;
 const proOurs=ours.reduce((v,c,i)=>v+proDraftSignal(c,POS[i]).score,0)/5;
 const proTheirs=theirs.reduce((v,c,i)=>v+proDraftSignal(c,POS[i]).score,0)/5;
 const pairOurs=ours.reduce((v,c,i)=>v+proDraftPairSignal(c,ours.filter((_,j)=>j!==i)).synergy,0)/5;
 const pairTheirs=theirs.reduce((v,c,i)=>v+proDraftPairSignal(c,theirs.filter((_,j)=>j!==i)).synergy,0)/5;
 const proDataEdge=(proOurs-proTheirs)*.45+(pairOurs-pairTheirs)*.30;
 const compScore=comp.display,enemyScore=enemyComp.display;
 // Build the draft evaluation locally. draftEdge in simulateMatch is scoped to that
 // function and cannot be referenced here; calculate the same draft factors from
 // the confirmed lineups before creating the result payload.
 const paceProfile=draftPaceProfile(ours),enemyPaceProfile=draftPaceProfile(theirs);
 const compEdge=(compScore-enemyScore)*2.35;
 const metaEdge=(metaFit-enemyMetaFit)*.12;
 const masteryEdge=(avgMastery-avgEnemyMastery)*.10;
 const roleEdge=(enemyRolePenalty-rolePenalty)*8.5;
 const matchupEdge=matchup.edge*1.45;
 const tempoEdge=(Number(paceProfile.early||0)-Number(enemyPaceProfile.early||0))*.48;
 const objectiveEdge=(Number(paceProfile.objective||0)-Number(enemyPaceProfile.objective||0))*.42;
 const draftEdge=compEdge+metaEdge+masteryEdge+roleEdge+matchupEdge+tempoEdge+objectiveEdge;
 // 양쪽 같은 기준으로만 비교한다(내 쪽 숙련도·밴 점수만 더하던 쏠림 제거).
 // 하한은 -25(이상한 밴픽은 더 크게 손해), 상한 +18은 그대로(정상 밴픽 밸런스 유지).
 const bonus=Math.max(-25,Math.min(18,draftEdge+proDataEdge));
 // 밴픽 노트: 노트에 적어 둔 챔피언을 실제로 가져가면, 그 선수가 잘 다루는 챔피언일수록 추가 이득.
 ensureDraftNotes();
 const noteRows=ours.map((c,i)=>{const hit=!!c&&(state.draftNotes[POS[i]]||[]).includes(c.id);return hit?{role:POS[i],champion:c.name,mastery:masteryRows[i].score}:null}).filter(Boolean);
 const noteEdge=Math.round(noteRows.reduce((v,x)=>v+Math.max(.3,Math.min(1.5,.8+(x.mastery-82)*.05)),0)*100)/100;
 d.result={ours,theirs,bans:d.bans,side:d.side,bonus,sanity:sanity.pen,enemySanity:enemySanity.pen,noteEdge,noteRows,draftEdge,proDataEdge,proDataSource:PRO_DRAFT_DATA.source,proDataSnapshot:PRO_DRAFT_DATA.snapshot,paceProfile,enemyPaceProfile,rolePenalty,enemyRolePenalty,offRoleDetails,avgMastery,avgEnemyMastery,metaFit,enemyMetaFit,compScore,enemyScore,compReasons:comp.reasons,enemyCompReasons:enemyComp.reasons,matchupEdge:matchup.edge,matchupReasons:matchup.reasons,metaVersion:state.league==="LPL"?COMPETITIVE_DB.lpl.updated:COMPETITIVE_DB.updated,metaSource:COMPETITIVE_DB.source,masteryRows,playerStats:state.roster.map(p=>({name:p.n,stats:getPlayerCompetitiveStats(p.n)}))};
 const sign=v=>(v>=0?"+":"")+v.toFixed(1),oppNames=opponentRosterForDraft(d);
 $("draftMain").innerHTML=`<section class="hol-pc is-final"><header class="hol-pc-head"><span>밴픽 완료</span><strong>밴픽 및 라인업 확정</strong><dl class="hol-pc-stats"><div><dt>밴픽 전력 보정</dt><dd class="${bonus>=0?"up":"down"}">${sign(bonus)}</dd></div><div><dt>조합 점수</dt><dd>${compScore}<small> / 10 · 상대 ${enemyScore}</small></dd></div><div><dt>평균 숙련도</dt><dd>${avgMastery.toFixed(0)}</dd></div><div><dt>라인 부적합</dt><dd class="${offRoleDetails.length?"down":""}">${offRoleDetails.length}명${sanity.pen>0?`<small> · 전력 -${sanity.pen.toFixed(0)}</small>`:""}</dd></div></dl></header>${holPickStage(d,ours.map((c,i)=>holPickCard(c,POS[i],roster[i].n,`<em title="${PLAYER_CHAMPION_MASTERY[roster[i].n]?.[c.id]?"선수별 표본 확인":"프로 선수 기본 숙련도 추정"}">숙련 ${masteryRows[i].score}</em>`)).join(""),theirs.map((c,i)=>holPickCard(c,POS[i],oppNames[i])).join(""))}<details class="hol-pc-notes"><summary>조합 분석</summary><p><b>우리 조합</b>${comp.reasons.join(" · ")}</p><p><b>상대 조합</b>${enemyComp.reasons.join(" · ")}</p>${offRoleDetails.length?`<p><b>오프롤</b>${offRoleDetails.map(x=>`${x.role} ${x.champion}`).join(", ")} 부적합</p>`:""}</details><button type="button" id="draftStartMatch" class="hol-pc-go">이 밴픽으로 경기 시작 →</button></section>`;
 $("draftStartMatch").onclick=()=>{state.currentDraft=d.result;showMatchLoading()};
}
function compositionAnalysis(picks){
 // 그룹 비교는 소문자 키로 한다(Wukong/MonkeyKing, Corki처럼 표기가 갈리는 챔피언도 같은 챔피언으로 인식).
 const key=x=>{const k=String(normalizeChampionId(x?.id||x)||"").toLowerCase().replace(/[^a-z0-9]/g,"");return k==="wukong"?"monkeyking":k==="renata"?"renataglasc":k};
 const ids=picks.map(key);
 const groups={
  frontline:["Ornn","Sejuani","Rell","Alistar","Nautilus","Maokai","Malphite","Sion","Poppy","TahmKench","Zac","Gragas","DrMundo","ChoGath","Shen","Volibear","Udyr","Ambessa","Sett","Galio","Rumble","Braum","Leona","Amumu","Skarner","KSante","Gnar","Renekton","Aatrox","Kled","Zaahen","Olaf","Jax","Trundle","Illaoi","Mordekaiser","Garen","Swain","Thresh","Hecarim","Yorick"],
  engage:["Ornn","Sejuani","Rell","Alistar","Nautilus","Rakan","JarvanIV","Vi","Maokai","Malphite","Wukong","Galio","Leona","Amumu","Poppy","Nocturne","Ambessa","Rumble","Zac","Skarner","Kennen","Diana","Gragas","KSante","Gnar","Kled","XinZhao","Qiyana","Pantheon","Hecarim","Annie","Thresh","Blitzcrank","Pyke","Sion","Camille","Seraphine","RekSai","Vex","Lillia"],
  dive:["Nocturne","Ambessa","Diana","Vi","Camille","Akali","Kennen","Wukong","Yone","KaiSa","JarvanIV","LeeSin","Talon","Rengar","Hecarim","Kayn","Zed","Irelia","XinZhao","Qiyana","Naafiri","Pantheon","Renekton","Kled","Zaahen","Sylas","Locke","LeBlanc","Samira","Fizz","Ekko","Khazix","RekSai","Shyvana","Katarina","Gwen","Jax","Olaf","Briar","Viego"],
  follow:["Orianna","Yone","Yunara","Rumble","Yasuo","Wukong","Galio","Neeko","MissFortune","Aphelios","Lissandra","Ryze","Azir","Syndra","Viktor","Kennen","Diana","KaiSa","Sylas","Xayah","Samira","Taliyah","Cassiopeia","Annie","Aurora","Seraphine","Lucian","Jhin","Kalista"],
  hardCC:["Sejuani","Rell","Nautilus","Leona","Rakan","Ornn","Maokai","Lissandra","Ahri","Vi","JarvanIV","Galio","Neeko","Skarner","RenataGlasc","Anivia","ChoGath","Ashe","Varus","Bard","Thresh","Alistar","Ryze","Nocturne","Ambessa","Rumble","Orianna","Amumu","Poppy","Morgana","Syndra","Veigar","Jhin","KSante","Gnar","Renekton","Aatrox","XinZhao","Qiyana","Pantheon","Annie","Aurora","Cassiopeia","Xayah","Taliyah","Blitzcrank","Pyke","Lux","Nami","Braum","Seraphine","Sion","Camille","Wukong","Kled","Malphite","Zac","Sylas","LeeSin","Shen","Trundle","Vex","Lillia","Swain","RekSai","Elise","Zyra","Karma","Milio","Lulu"],
  counter:["RenataGlasc","Anivia","Braum","Gragas","Janna","Poppy","Alistar","Orianna","Taliyah","Trundle","Viktor","Lulu","Milio","Karma","Seraphine","Bard","Gnar"],
  poke:["Jayce","Zoe","Xerath","Varus","Corki","Ezreal","Ziggs","Hwei","Anivia","Ryze","Sivir","Jhin","Nidalee","Karma","Lux","Velkoz","Mel","Caitlyn","Aurora","Lucian","Seraphine","Syndra","Viktor","Cassiopeia"],
  siege:["Jayce","Ziggs","Caitlyn","Varus","Xerath","Azir","Sivir","Tristana","Heimerdinger","Corki","Ezreal","Mel","Draven","Lucian"],
  protect:["Lulu","Janna","Braum","TahmKench","Milio","Karma","RenataGlasc","Alistar","Nami","Soraka","Yuumi","Ivern","Seraphine","Bard","Thresh","Sona","Morgana","Shen","Taric","Lux","Rakan"],
  scaling:["Jinx","Aphelios","KogMaw","Vayne","Zeri","KaiSa","Azir","Viktor","Cassiopeia","Kayle","Sivir","Smolder","Yunara","Veigar","Kassadin","Ryze","Senna","Xayah","Twitch","Orianna","Syndra","Gwen","Jax","Vladimir","Aurora","Mel","Ezreal","Kalista","Jhin"],
  carry:["Jinx","Aphelios","KogMaw","Vayne","Zeri","KaiSa","Kalista","Jax","Fiora","Azir","Viktor","Varus","Ezreal","Yunara","Ryze","Corki","Tristana","Sivir","Lucian","Xayah","Draven","Samira","Jhin","Caitlyn","MissFortune","Ashe","Twitch","Smolder","Syndra","Cassiopeia","Orianna","Akali","LeBlanc","Aurora","Locke","Mel","Gwen","Sylas","Ahri","Taliyah","Annie","Hwei","Yone","Qiyana","Naafiri","Zeri","Nilah"],
  pick:["Ahri","Nautilus","Leona","Vi","TwistedFate","Rakan","LeeSin","Blitzcrank","Thresh","Pyke","Ashe","Jhin","Elise","Nidalee","Rengar","Evelynn","Taliyah","Qiyana","Naafiri","Pantheon","LeBlanc","Locke","Aurora","Syndra","Lux","Morgana","Nocturne","Khazix","Fizz","Zoe","Bard","Neeko"],
  split:["Fiora","Camille","Jax","Tryndamere","Yorick","Gwen","Trundle","Jayce","TwistedFate","Shen","Nasus","Renekton","Aatrox","Kled","Zaahen","Illaoi","Gangplank","Garen","Mordekaiser","Irelia","Riven","Gnar","Rumble","Kennen","Vayne","Sion"],
  waveclear:["Anivia","Azir","Sivir","Viktor","Ziggs","Xerath","Ryze","Corki","Orianna","Hwei","Taliyah","Graves","Gragas","Cassiopeia","Syndra","Mel","Aurora","Annie","Xayah","Jinx","Caitlyn","MissFortune","Lux","Seraphine"],
  teamfight:["Orianna","Rumble","MissFortune","Wukong","Amumu","Sejuani","Rell","Kennen","Neeko","Yasuo","Yone","Azir","Aphelios","Seraphine","Gnar","Malphite","Fiddlesticks","Annie","Xayah","Samira","Galio","Ornn","Sylas","Cassiopeia","Aatrox","KSante","Qiyana","Lillia","Swain","Vex","Shyvana","Katarina","Sona","Taliyah","Rakan","Alistar","Maokai","Lissandra","Vladimir"],
  objective:["NunuWillump","Olaf","Trundle","Kalista","Sejuani","Maokai","Viego","LeeSin","Graves","Kindred","Jinx","Caitlyn","XinZhao","Skarner","Shyvana","Ezreal","Twitch","Draven","Lucian","Ashe"],
  global:["TwistedFate","Shen","Galio","Pantheon","Nocturne","Taliyah","Ryze","Ashe","Bard","Ezreal"],
  macro:["TwistedFate","Shen","Galio","Pantheon","Ryze","Sivir","Caitlyn","Trundle","Fiora","Camille","Jax","Gnar","KSante","Renekton","Jayce","Bard","Rumble","Taliyah"]
 };
 // 자동 밴픽이 후보마다 부르므로 그룹 집합은 한 번만 만든다.
 const sets=compositionAnalysis.sets||(compositionAnalysis.sets=Object.fromEntries(Object.entries(groups).map(([g,list])=>[g,new Set(list.map(key))])));
 const count=g=>ids.filter(id=>sets[g]?.has(id)).length;
 const frontline=count("frontline"),engage=count("engage"),dive=count("dive"),follow=count("follow"),cc=count("hardCC");
 const poke=count("poke"),siege=count("siege"),protect=count("protect"),scaling=count("scaling"),carry=count("carry");
 const pick=count("pick"),split=count("split"),wave=count("waveclear"),teamfight=count("teamfight"),objective=count("objective"),counter=count("counter"),global=count("global"),macro=count("macro");
 // 피해 유형: 탱커·유틸 서포터는 중립으로 빼고, 실제 딜러끼리만 AP/AD 균형을 본다.
 const apIds=compositionAnalysis.ap||(compositionAnalysis.ap=new Set(["Ahri","Akali","Anivia","AurelionSol","Annie","Azir","Cassiopeia","Diana","Ekko","Evelynn","Fiddlesticks","Fizz","Gwen","Heimerdinger","Hwei","Karthus","Kassadin","Katarina","Kennen","LeBlanc","Lillia","Lissandra","Malzahar","Mordekaiser","Neeko","Nidalee","Orianna","Rumble","Ryze","Seraphine","Swain","Sylas","Syndra","Taliyah","TwistedFate","Veigar","Velkoz","Vex","Viktor","Vladimir","Zoe","Zyra","Aurora","Mel","Lux","Karma","Xerath","Ziggs","Brand","Elise","Sona","Morgana","Gragas","Galio","Amumu","Zac","Maokai","Sejuani","Kayle","Teemo","Singed","Corki","Nunuwillump","Shyvana","Ksante"].map(key)));
 const neutralIds=compositionAnalysis.neutral||(compositionAnalysis.neutral=new Set(["Ornn","Rell","Alistar","Nautilus","Braum","Leona","Poppy","TahmKench","Thresh","Rakan","Lulu","Milio","Janna","Yuumi","Soraka","RenataGlasc","Bard","Nami","Taric","Blitzcrank","Ivern","Shen","Sion","Malphite","ChoGath","DrMundo","Skarner","Sejuani","Maokai","Zac","Amumu","Gragas","Galio","Poppy","KSante","Braum"].map(key)));
 const dealers=ids.filter(id=>!neutralIds.has(id));
 const apCount=dealers.filter(x=>apIds.has(x)).length,adCount=dealers.length-apCount;
 // 승리 조건: 프로 조합은 한 가지 이상 확실한 플랜이 있다.
 const diveSynergy=dive>0&&(follow>0||engage>0||cc>=2);
 const frontToBack=frontline>=1&&protect+cc>=2&&carry+scaling>=1;
 const pokeSiege=poke>=2&&(siege>=1||wave>=1);
 const pickComp=pick>=2&&(cc>=1||engage>=1);
 const teamfightComp=teamfight>=2&&(engage>=1||frontline>=1);
 const splitComp=split>=1&&(wave>=1||pick>=1||engage>=1||global>=1||macro>=2);
 const coherent=[diveSynergy,frontToBack,pokeSiege,pickComp,teamfightComp,splitComp].filter(Boolean).length;
 // 2026 실제 프로 조합 1000개 기준: 하위 5%도 7점, 중앙값 약 9점이 되도록 기준점 보정.
 let score=3.9;const reasons=[];
 if(frontline>=2){score+=.9;reasons.push("복수 앞라인 확보")}
 else if(frontline===1){score+=.45;reasons.push("앞라인 확보")}
 else if(protect+counter>=2){score+=.1;reasons.push("보호·역이니시로 전방 부담 보완")}
 else if(splitComp||pokeSiege||pickComp){score-=.15;reasons.push("전방 대신 거리 조절·픽·사이드 운영")}
 else{score-=.65;reasons.push("전방 유지력 부족")}
 if(engage>=2){score+=.8;reasons.push("다중 개시 수단")}
 else if(engage===1){score+=.5;reasons.push("선제 이니시에이팅 확보")}
 else if(dive>=2&&follow>=1){score+=.55;reasons.push("다이브·후속 진입 연계")}
 else if(counter>=1||poke>=2){score+=.1;reasons.push("역이니시·포킹 중심 운영 가능")}
 else{score-=.25;reasons.push("교전 개시 방식 제한")}
 if(cc>=3){score+=.55;reasons.push("강력한 연쇄 CC")}
 else if(cc>=1){score+=.3;reasons.push("군중제어 수단 확보")}
 else{score-=.4;reasons.push("군중제어 부족")}
 if(diveSynergy){score+=.65;reasons.push("다이브 후속 연계")}
 if(frontToBack){score+=.65;reasons.push("정면 한타·캐리 보호 구도")}
 if(pokeSiege){score+=.7;reasons.push("포킹·공성 승리 조건")}
 if(pickComp){score+=.55;reasons.push("픽 조합·수적 우위 설계")}
 if(teamfightComp){score+=.5;reasons.push("광역 한타 시너지")}
 if(splitComp){score+=.55;reasons.push(global?"사이드 압박·글로벌 합류 운영":"사이드 운영 승리 조건")}
 if(macro>=3){score+=.25;reasons.push("라인 주도권·맵 운영 수단")}
 if(protect>=2&&scaling>=1){score+=.4;reasons.push("후반 캐리 보호 체계")}
 if(objective>=2){score+=.25;reasons.push("오브젝트 주도권 수단")}
 if(wave>=2){score+=.25;reasons.push("라인 클리어·수성 능력")}
 if(coherent>=2){score+=.35;reasons.push("복수의 승리 조건")}
 if(coherent===0){score-=.6;reasons.push("조합의 주 승리 조건 불명확")}
 if(carry===0&&scaling===0){score-=.5;reasons.push("확실한 딜 캐리 부재")}
 if(dealers.length>=3&&(apCount===0||adCount===0)){score-=.9;reasons.push("피해 유형 단일화")}
 else if(apCount>=1&&adCount>=1){score+=.35;reasons.push("AP·AD 피해 균형")}
 if(split>=2&&engage===0&&pick===0){score-=.25;reasons.push("사이드 외 한타 개시 제한")}
 const display=Math.max(1,Math.min(10,Math.round(score)));
 return {score:display,display,raw:score,reasons,traits:{frontline,engage,dive,follow,cc,poke,siege,protect,scaling,carry,pick,split,wave,teamfight,objective,counter,global,macro,apCount,adCount,coherent,winConditions:{diveSynergy,frontToBack,pokeSiege,pickComp,teamfightComp,splitComp}}};
}

function compositionMatchup(ours,theirs){
 const a=compositionAnalysis(ours).traits,b=compositionAnalysis(theirs).traits;
 let edge=0;const reasons=[];
 const add=(v,msg)=>{edge+=v;reasons.push(msg)};
 // Engage/dive can collapse fragile poke and siege formations before they get repeated rotations.
 if(a.winConditions.diveSynergy&&b.winConditions.pokeSiege)add(1.25,"우리 다이브가 상대 포킹·공성 진형을 압박");
 if(b.winConditions.diveSynergy&&a.winConditions.pokeSiege)add(-1.25,"상대 다이브가 우리 포킹·공성 진형을 압박");
 if(a.winConditions.frontToBack&&b.winConditions.diveSynergy)add(-.65,"상대 다이브가 우리 후방 캐리를 위협");
 if(b.winConditions.frontToBack&&a.winConditions.diveSynergy)add(.65,"우리 다이브가 상대 후방 캐리를 위협");
 // Strong disengage/counter-engage tools reduce the value of straight-line initiation.
 if(a.counter>=2&&b.engage>=2)add(.8,"우리 역이니시가 상대 정면 진입을 억제");
 if(b.counter>=2&&a.engage>=2)add(-.8,"상대 역이니시가 우리 정면 진입을 억제");
 // Poke/siege gains value against slow front-to-back teams with limited hard engage.
 if(a.winConditions.pokeSiege&&b.winConditions.frontToBack&&b.engage<=1)add(.8,"우리 포킹·공성이 상대 느린 정면 한타를 견제");
 if(b.winConditions.pokeSiege&&a.winConditions.frontToBack&&a.engage<=1)add(-.8,"상대 포킹·공성이 우리 느린 정면 한타를 견제");
 // Pick comps punish isolated split/scaling setups; global/split pressure can pull apart grouped teams.
 if(a.winConditions.pickComp&&b.winConditions.splitComp)add(.55,"우리 픽 조합이 상대 사이드 운영을 응징");
 if(b.winConditions.pickComp&&a.winConditions.splitComp)add(-.55,"상대 픽 조합이 우리 사이드 운영을 응징");
 if(a.winConditions.splitComp&&b.winConditions.teamfightComp&&b.engage<=1)add(.55,"우리 사이드 압박이 상대 한타 집결을 분산");
 if(b.winConditions.splitComp&&a.winConditions.teamfightComp&&a.engage<=1)add(-.55,"상대 사이드 압박이 우리 한타 집결을 분산");
 // Range/waveclear and engage access: avoid awarding a hard counter when both teams have answers.
 if(a.winConditions.pokeSiege&&b.engage>=2)add(-.35,"상대 강제 개시가 우리 포킹 거리를 좁힘");
 if(b.winConditions.pokeSiege&&a.engage>=2)add(.35,"우리 강제 개시가 상대 포킹 거리를 좁힘");
 edge=Math.max(-2.5,Math.min(2.5,edge));
 return {edge,reasons,a,b};
}
function compositionScore(picks){return compositionAnalysis(picks).display;}


function buildEmergencyMatchResult(m,errorText){
 const roster=Array.isArray(state?.roster)?state.roster:[];
 const win=Math.random()<0.5;
 const playerRows=roster.map(p=>({p,k:win?5:2,d:win?2:5,a:6,rating:7.0,champion:"—"}));
 const mvp=playerRows[0]||{rating:7.0,p:{n:"MVP",pos:"—"}};
 return {win,score:win?"1 : 0":"0 : 1",kills:win?18:9,deaths:win?9:18,gold:win?55:45,duration:32,
  lines:[ "경기 결과 복구 집계가 실행되었습니다.",errorText||"일부 상세 데이터가 누락되어 기본 결과를 사용했습니다."],
  playerRows,opponentRows:[],mvp,opponent:m.opponent,label:m.label,phase:m.phase,draft:state.currentDraft||null,emergency:true};
}

function showMatchOutcomeSplash(r){
 const old=document.getElementById("matchOutcomeSplash");if(old)old.remove();
 const win=!!r.win;
 const splash=document.createElement("div");
 splash.id="matchOutcomeSplash";
 splash.className="match-outcome-splash "+(win?"win":"loss");
 splash.setAttribute("role","status");
 splash.setAttribute("aria-live","assertive");
 splash.innerHTML=`<div class="match-outcome-card"><div class="match-outcome-rays"></div><div class="match-outcome-glow"></div><div class="match-outcome-line"></div><div class="match-outcome-kicker">${win?"MATCH VICTORY":"MATCH DEFEAT"}</div><div class="match-outcome-word">${win?"승리":"패배"}</div><div class="match-outcome-sub">${win?"전장을 지배했습니다":"다음 경기를 준비하세요"}</div></div>`;
 document.body.appendChild(splash);
 const dismiss=()=>{if(!splash.isConnected)return;splash.classList.add("is-leaving");setTimeout(()=>splash.remove(),500)};
 splash.addEventListener("click",dismiss,{once:true});
 setTimeout(dismiss,2400);
}

function showEmergencyMatchResult(m,r){
 matchBusy=false;
 const body=$("matchBody");
 if(!body)return;
 body.innerHTML=`<div class="result-hero"><div class="eyebrow">${String(m.label||"MATCH").toUpperCase()}</div><div class="result-score">${r.score}</div><div class="result-winner">${r.win?state.club+" 승리":"상대 팀 승리"} · ${r.duration}분 경기</div><div class="tiny">안전 집계 결과 · 상세 기록 일부 생략</div></div><div class="timeline">${(r.lines||[]).map(x=>`<div>${x}</div>`).join("")}</div><button id="emergencyContinue" style="width:100%;margin-top:17px">계속하기 →</button>`;
 showMatchOutcomeSplash(r);
 $("closeMatch").classList.add("hidden");
 $("emergencyContinue").onclick=()=>{try{applyMatchResult(r)}catch(e){console.error(e)}$("matchOverlay").classList.add("hidden");try{renderDashboard();show("dashboard")}catch(e){console.error(e)}};
}
function showMatchLoading(m=activeDraft?.match||makeMatch()){
 showLiveMatch(m);
}
// V90: Six-stage in-game profile. These attributes are kept separate from career box-score stats.
const INGAME_PHASES=[
 {key:"earlyLane",label:"극초반 라인전",time:"00–05분",weight:.92,roles:{TOP:.25,JUG:.12,MID:.24,ADC:.23,SUP:.16}},
 {key:"firstObjective",label:"첫 용·유충 타이밍",time:"05–10분",weight:1.04,roles:{TOP:.16,JUG:.28,MID:.20,ADC:.14,SUP:.22}},
 {key:"objectiveTrade",label:"오브젝트 교환·초반 골드 운영",time:"08–14분",weight:.94,roles:{TOP:.18,JUG:.25,MID:.20,ADC:.17,SUP:.20}},
 {key:"midLane",label:"중반 라인전·사이드 전개",time:"14–20분",weight:.92,roles:{TOP:.22,JUG:.12,MID:.25,ADC:.23,SUP:.18}},
 {key:"objectiveControl",label:"오브젝트 운영 · 4용 경쟁",time:"20–30분",weight:1.12,roles:{TOP:.13,JUG:.29,MID:.21,ADC:.15,SUP:.22}},
 {key:"lateGame",label:"후반 운영·마지막 한타",time:"30분 이후",weight:1.10,roles:{TOP:.18,JUG:.18,MID:.22,ADC:.24,SUP:.18}}
];
const INGAME_STYLE_BONUS={
 Canyon:{firstObjective:4,objectiveTrade:3,objectiveControl:4},Tarzan:{firstObjective:3,objectiveTrade:3,objectiveControl:3},
 Oner:{firstObjective:2,objectiveControl:2},Kanavi:{firstObjective:3,objectiveTrade:2,objectiveControl:2},
 Peanut:{firstObjective:2,objectiveTrade:3,objectiveControl:3},Keria:{firstObjective:3,objectiveTrade:3,objectiveControl:4,lateGame:2},
 Mata:{firstObjective:3,objectiveTrade:3,objectiveControl:4,lateGame:2},BeryL:{firstObjective:3,objectiveTrade:3,objectiveControl:4,lateGame:2},
 Faker:{firstObjective:2,midLane:2,objectiveControl:3,lateGame:4},Chovy:{earlyLane:3,midLane:3,objectiveTrade:2,lateGame:2},
 Zeus:{earlyLane:2,midLane:2,lateGame:2},Bin:{earlyLane:2,midLane:2,lateGame:2},Ruler:{earlyLane:2,firstObjective:2,midLane:2,lateGame:3},
 Viper:{earlyLane:2,midLane:2,firstObjective:2,lateGame:3},Gumayusi:{firstObjective:2,midLane:2,objectiveControl:2,lateGame:2},
 Lehends:{firstObjective:2,objectiveTrade:2,objectiveControl:3},Meiko:{firstObjective:2,objectiveTrade:3,objectiveControl:3,lateGame:2}
};
function clampStat(v,lo=60,hi=100){return Math.max(lo,Math.min(hi,Math.round(Number(v)||0)))}
function findMasterCard(player,pos){
 if(!player||!pos)return null;
 const pool=PLAYERS[pos]||[];
 if(player.id){const byId=pool.find(x=>x.id===player.id);if(byId)return byId;}
 const season=Number(player.season)||2026;
 return pool.find(x=>x.n===player.n&&(Number(x.season)||2026)===season&&(!player.team||x.team===player.team))
  ||pool.find(x=>x.n===player.n&&(Number(x.season)||2026)===season)
  ||pool.filter(x=>x.n===player.n).sort((a,b)=>Math.abs((Number(a.season)||2026)-season)-Math.abs((Number(b.season)||2026)-season))[0]
  ||null;
}
function playerCoreAttributes(player,pos){
 if(player?.career)return player.career.abilities;
 const master=findMasterCard(player,pos),evidence=fmEvidenceAttributes(master||player,pos);
 const raw=evidence||((master&&master.stats&&typeof master.stats.laning==="number")?master.stats:(player?.abilities&&typeof player.abilities.laning==="number")?player.abilities:(player?.attributes&&typeof player.attributes.laning==="number")?player.attributes:(player?.stats&&typeof player.stats.laning==="number")?player.stats:null);
 if(raw)return {laning:clampStat(raw.laning),mechanics:clampStat(raw.mechanics),teamfight:clampStat(raw.teamfight),macro:clampStat(raw.macro),consistency:clampStat(raw.consistency),championPool:clampStat(raw.championPool)};
 const r=clampStat(player?.r||master?.r||85,65,99);
 return typeof globalStatProfile==="function"?globalStatProfile(pos,player?.n||master?.n||"",r):{laning:r,mechanics:r,teamfight:r,macro:r,consistency:r,championPool:r};
}
function buildInGamePhaseStats(player,pos){
 if(!player)return Object.fromEntries(INGAME_PHASES.map(x=>[x.key,70]));
 if(player.phaseStats&&INGAME_PHASES.every(x=>Number.isFinite(Number(player.phaseStats[x.key]))))return player.phaseStats;
 const a=playerCoreAttributes(player,pos),roleBonus={
  earlyLane:{TOP:2,JUG:-1,MID:2,ADC:2,SUP:0},
  firstObjective:{TOP:1,JUG:4,MID:2,ADC:0,SUP:3},
  objectiveTrade:{TOP:1,JUG:4,MID:2,ADC:1,SUP:3},
  midLane:{TOP:2,JUG:-1,MID:2,ADC:1,SUP:-1},
  objectiveControl:{TOP:0,JUG:4,MID:1,ADC:-1,SUP:4},
  lateGame:{TOP:1,JUG:0,MID:2,ADC:3,SUP:1}
 };
 const formulas={
  earlyLane:a.laning*.48+a.mechanics*.24+a.consistency*.16+a.macro*.12,
  firstObjective:a.teamfight*.34+a.macro*.25+a.mechanics*.18+a.consistency*.12+a.championPool*.11,
  objectiveTrade:a.macro*.34+a.consistency*.18+a.laning*.16+a.teamfight*.18+a.championPool*.14,
  midLane:a.laning*.31+a.mechanics*.22+a.macro*.20+a.consistency*.14+a.championPool*.13,
  objectiveControl:a.macro*.35+a.teamfight*.23+a.consistency*.14+a.championPool*.14+a.mechanics*.14,
  lateGame:a.teamfight*.30+a.consistency*.24+a.macro*.22+a.mechanics*.14+a.championPool*.10
 };
 const style=INGAME_STYLE_BONUS[player.n]||{},out={};
 for(const phase of INGAME_PHASES)out[phase.key]=clampStat(formulas[phase.key]+(roleBonus[phase.key]?.[pos]||0)+(style[phase.key]||0),50,120);
 player.phaseStats=out;return out;
}
function buildEnemyMatchRoster(draft,opponent,oppRating){
 const names=opponentRosterForDraft({...draft,match:{...(draft?.match||{}),opponent}})||[];
 return POS.map((pos,i)=>{
  const name=names[i]||`${opponent} ${pos}`;
  const master=(PLAYERS[pos]||[]).filter(p=>p.n===name).sort((a,b)=>Math.abs((Number(a.season)||2026)-(Number(state?.season)||2027))-Math.abs((Number(b.season)||2026)-(Number(state?.season)||2027)))[0];
  return master?{...master,pos}:{n:name,pos,r:oppRating,team:opponent};
 });
}
function evaluateTeamPhaseRatings(roster,chemistry){
 const players=POS.map(pos=>roster.find(p=>p?.pos===pos)||null);
 const result={};
 for(const phase of INGAME_PHASES){let total=0,weightTotal=0;
  players.forEach((p,i)=>{const pos=POS[i],w=phase.roles[pos]||0;if(!p||!w)return;const contribution=chemistry?.players[holCareerKey(p)];
   const roleFit=contribution?(contribution.synergy-chemistry.synergy)+.65*(contribution.chemistry-chemistry.chemistry):0;
   total+=(buildInGamePhaseStats(p,pos)[phase.key]+roleFit)*w;weightTotal+=w});
  result[phase.key]=weightTotal?total/weightTotal:80;
 }
 return result;
}
function resolveSixPhaseFlow(myRoster,enemyRoster,myLabel,oppLabel){
 const mine=evaluateTeamPhaseRatings(myRoster,holTeamChemistry(myRoster)),theirs=evaluateTeamPhaseRatings(enemyRoster);
 let phaseEdge=0,carry=0;const report=[],events=[];
 const choose=(side,arr)=>arr[Math.floor(Math.random()*arr.length)].replaceAll("{TEAM}",side);
 const stories=[
  {minute:3,ours:["{TEAM}의 탑·미드가 체력 교환에서 앞서며 첫 웨이브 주도권을 확보했습니다.","{TEAM}이(가) 정글 동선과 라인 푸시를 맞춰 초반 갱킹 위협을 만들었습니다.","{TEAM} 바텀이 선푸시를 잡고 첫 귀환 타이밍을 유리하게 설계했습니다."],theirs:["{TEAM}이(가) 초반 라인 손해를 줄이며 안정적으로 첫 귀환을 준비했습니다.","{TEAM} 라이너가 상대 견제를 받아내고 경험치·CS 손실을 최소화했습니다."]},
  {minute:6,ours:["{TEAM}이(가) 첫 드래곤 강가 시야를 먼저 장악하고 첫 용 교전을 열었습니다.","{TEAM} 정글러가 미드·바텀 우선권을 이용해 첫 드래곤을 확보했습니다."],theirs:["{TEAM}이(가) 첫 드래곤 진입을 차단하고 반대편 유충 지역으로 전환했습니다.","{TEAM}이(가) 첫 용을 내주는 대신 유충과 상단 시야를 챙겼습니다."]},
  {minute:10,ours:["{TEAM}이(가) 용을 주는 대신 상단 유충과 포탑 방패 골드를 교환해 글로벌 골드를 앞섰습니다.","{TEAM}이(가) 유충 교전 승리 후 라인 푸시를 연결해 추가 유충과 시야를 확보했습니다.","{TEAM}이(가) 첫 용 이후 귀환 타이밍을 맞추고 다음 오브젝트 준비를 앞당겼습니다."],theirs:["{TEAM}이(가) 유충을 포기하고 첫 용 스택을 확보해 후반 영혼 경쟁을 선택했습니다.","{TEAM}이(가) 오브젝트 교전을 피하고 반대편 포탑 방패와 정글 캠프를 챙겼습니다."]},
  {minute:16,ours:["{TEAM}이(가) 중반 미드 웨이브를 먼저 밀고 사이드 라인에 인원을 배치했습니다.","{TEAM}이(가) 사이드 압박과 순간 합류로 상대의 라인 교환을 유도했습니다."],theirs:["{TEAM}이(가) 미드 웨이브 손실을 줄이고 안전한 사이드 수비를 선택했습니다.","{TEAM}이(가) 상대 사이드 압박에 맞춰 인원 배치를 재조정했습니다."]},
  {minute:23,ours:["{TEAM}이(가) 드래곤 등장 전 시야를 장악해 세 번째·네 번째 용 경쟁을 유리하게 만들었습니다.","{TEAM}이(가) 바론 시야와 드래곤 시야를 교차 관리하며 상대의 진입 경로를 차단했습니다."],theirs:["{TEAM}이(가) 드래곤을 내주는 대신 바론 반대편 골드와 타워를 교환했습니다.","{TEAM}이(가) 먼저 시야를 지우고 상대의 오브젝트 시작을 늦췄습니다."]},
  {minute:32,ours:["{TEAM}이(가) 후반 주요 스킬의 재사용 대기시간을 확인한 뒤 마지막 한타를 열었습니다.","{TEAM}이(가) 사이드 웨이브를 정리하고 바론·장로 시야를 동시에 압박했습니다."],theirs:["{TEAM}이(가) 무리한 진입을 피하고 핵심 딜러를 지키며 후반 한타를 준비했습니다.","{TEAM}이(가) 상대의 이니시에이팅을 흘리고 장기전 구도로 전환했습니다."]}
 ];
 INGAME_PHASES.forEach((phase,i)=>{
  const a=mine[phase.key]||80,b=theirs[phase.key]||80,diff=a-b,signal=diff+carry;
  // The displayed phase leader follows the actual phase ratings. Randomness is
  // reserved for close/equal phases, not allowed to overturn a clear stat edge.
  const winner=Math.abs(signal)<0.35?"경합":signal>0?myLabel:oppLabel;
  const impact=Math.max(-phase.weight*1.35,Math.min(phase.weight*1.35,(diff+carry*.45)/16*phase.weight));
  phaseEdge+=impact;carry=Math.max(-3,Math.min(3,carry*.28+diff*.075));
  const story=stories[i],storySide=winner==="경합"?(Math.random()<.5?myLabel:oppLabel):winner,detail=choose(storySide,storySide===myLabel?story.ours:story.theirs);
  if(i===1){
   const objectiveSide=Math.random()<Math.max(.16,Math.min(.84,.5+signal*.018))?myLabel:oppLabel;
   events.push({minute:6,text:`${objectiveSide}이(가) 첫 드래곤 교전에서 우위를 점하고 ${objectiveSide===myLabel?"첫 용을 확보했습니다":"첫 용을 내주지 않고 강가 진입을 차단했습니다"}.`});
   const grubSide=Math.random()<Math.max(.16,Math.min(.84,.5+(mine.objectiveTrade-theirs.objectiveTrade)*.016))?myLabel:oppLabel;
   events.push({minute:8,text:`${grubSide}이(가) 공허 유충 지역에서 ${grubSide===myLabel?"유충을 확보했습니다":"상대 유충 확보를 저지하고 상단 시야를 지켰습니다"}.`});
  }else if(i===2){
   const trade=winner===myLabel?Math.random():Math.random();
   events.push({minute:10,text:trade>.5?detail:`${winner}이(가) 오브젝트 교전을 피하고 반대편 포탑 방패·정글 캠프 골드로 교환했습니다.`});
  }else events.push({minute:story.minute,text:detail});
  report.push({key:phase.key,label:phase.label,time:phase.time,ours:Math.round(a),theirs:Math.round(b),winner,edge:Math.round(diff*10)/10,text:detail});
 });
 return {phaseEdge:Math.max(-5.8,Math.min(5.8,phaseEdge)),report,events,mine,theirs};
}

function simulateMatch(m){
 const steps=simulateMatchSteps(m);let next=steps.next();
 while(!next.done)next=steps.next();
 return next.value;
}
function holTacticContext(tactics,draft,myRoster,lanes){
 const t=tactics||{},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const ours=Array.isArray(draft?.ours)&&draft.ours.length===5?draft.ours:null,theirs=Array.isArray(draft?.theirs)&&draft.theirs.length===5?draft.theirs:null;
 const A=ours?compositionAnalysis(ours).traits:null,B=theirs?compositionAnalysis(theirs).traits:null;
 const tempo=(picks,x)=>x?clamp((draftPaceProfile(picks).early||0)+x.dive*.4+x.pick*.2-x.scaling*.6-x.protect*.3,-2,2):0;
 const myTempo=tempo(ours,A),enemyTempo=tempo(theirs,B);
 // 운영 방향: 내 조합 속도와 맞으면 해당 구간에 이득, 반대 구간은 손해.
 let earlyEdge=0,lateEdge=0,pushBias=0,tempoShift=-(myTempo+enemyTempo)*.8;
 if(t.macro==="early"){earlyEdge=1+1.5*myTempo;lateEdge=-1+.5*myTempo;pushBias=1;tempoShift-=3}
 else if(t.macro==="late"){earlyEdge=-1-.5*myTempo;lateEdge=1-1.5*myTempo;pushBias=-1;tempoShift+=3}
 // 정글 동선: 집중한 라인의 상성(챔피언 상성 + 라인전 능력 차)이 좋을수록 갱 효과가 커진다. 지는 라인만 파면 손해.
 const laneOf={top:[0],mid:[2],bot:[3,4]}[t.jungle];
 const laneEdge=i=>{const l=(lanes||[]).find(x=>x.i===i);return l?clamp(l.e/2,-2.5,2.5):0};
 const jg=myRoster?.[1],jgStat=Number(jg?.abilities?.macro??jg?.stats?.macro??jg?.r??80);
 const gankEdge=laneOf?clamp(.3+.7*laneOf.reduce((v,i)=>v+laneEdge(i),0)/laneOf.length+(jgStat-80)*.05,-1.5,3):0;
 // 교전 방식: 조합 특성과 맞아야 이득. 상대 조합이 그 방식을 받아치면 손해.
 let fit=0,fightRate=1,bigFight=.5;
 if(A){
  if(t.combat==="aggressive"){fit=A.dive+A.engage+myTempo-(B?B.counter+B.protect*.5:0);fightRate=1.35;bigFight=.45}
  else if(t.combat==="pick"){fit=A.pick*1.5+A.cc*.4-(B?B.frontline*.5:0);fightRate=1.15;bigFight=.25}
  else if(t.combat==="avoid"){fit=A.scaling+A.poke*.5+A.protect*.5+A.counter*.5-(B?B.dive*.5+B.siege*.5:0);fightRate=.7;bigFight=.4}
  else{fit=A.teamfight+A.frontline*.5+A.follow*.4-(B?B.poke*.5+B.split*.5:0);fightRate=1;bigFight=.7}
 }else{fightRate={aggressive:1.35,pick:1.15,avoid:.7}[t.combat]||1;bigFight={teamfight:.7,pick:.25,avoid:.4,aggressive:.45}[t.combat]||.5}
 const combatEdge=A?clamp((fit-2)*.7,-2.5,2.5):0;
 return {myTempo,enemyTempo,earlyEdge:clamp(earlyEdge,-3,3),lateEdge:clamp(lateEdge,-3,3),pushBias,tempoShift:clamp(tempoShift,-7,7),
  gankLane:laneOf||null,gankEdge,combat:t.combat||"teamfight",combatEdge,fightRate,bigFight,
  laneEdges:[0,1,2,3,4].map(i=>laneEdge(i))};
}
const HOL_MATCH_FORM_SD=9;
function* simulateMatchSteps(m,live=null){
 const sg=x=>1/(1+Math.exp(-x)),R=Math.random;
 const avg=Number.isFinite(teamPower())?teamPower():85,oppRating=Number.isFinite(teamRating(m?.opponent))?teamRating(m?.opponent):85;
 const draft=state.currentDraft&&typeof state.currentDraft==="object"?state.currentDraft:{};
 const myRoster=Array.isArray(state.roster)?state.roster:[];
 const myLabel=state.club,oppLabel=m?.opponent||"상대 팀";
 const enemyRoster=buildEnemyMatchRoster(draft,m?.opponent,oppRating);
 const flow=resolveSixPhaseFlow(myRoster,enemyRoster,myLabel,oppLabel),mine=flow.mine,theirs=flow.theirs;
 const pace=draft.paceProfile||draftPaceProfile(draft.ours||[]),ep=draft.enemyPaceProfile||draftPaceProfile(draft.theirs||[]);
 const pd=k=>Number(pace[k]||0)-Number(ep[k]||0);
 // 숙련도는 상대 숙련도와의 차이만 반영한다(예전엔 내 숙련도만 더해져 내 팀이 늘 유리했음).
 const masteryAdj=Number.isFinite(Number(draft.avgMastery))&&Number.isFinite(Number(draft.avgEnemyMastery))?(Number(draft.avgMastery)-Number(draft.avgEnemyMastery))*.175:0;
 const noteEdge=Math.max(0,Math.min(5,Number(draft.noteEdge)||0));
 // 밴: 상대 선수가 잘 다루는 챔피언을 밴할수록 우리 쪽 이득, 반대면 손해
 const banEdge=(()=>{try{const b=draft.bans||{},s=draft.side||"blue",o=s==="blue"?"red":"blue";const val=(list,ros)=>(list||[]).reduce((t,c)=>t+Math.max(0,...ros.map((p,i)=>getChampionMastery(p.n,c,POS[i],p.r||85)-72)),0)*.03;return val(b[s],enemyRoster)-val(b[o],myRoster)}catch(e){return 0}})();
 // draft.bonus에는 조합·메타·숙련·포지션·프로데이터가 이미 합산돼 있으므로 한 번만 반영. 같은 전력에서 최상 드래프트 승률이 약 70%가 되도록 맞춘 비중.
 // 음수 쪽은 -25까지 그대로 반영(이상한 밴픽 손해), 양수 쪽은 +10 상한 유지(최상 드래프트 승률 약 70%).
 const draftEdge=Math.max(-25,Math.min(10,Number(draft.bonus)||0))*.2;
 // 경기별 컨디션 변수: 전력 차가 몇 점만 나도 승률이 100%에 가까워지던 문제를 막는다.
 // 표준편차 HOL_MATCH_FORM_SD 점의 정규분포. 전력 차 4점이면 약 70%, 8점이면 약 85%, 15점이면 약 97%.
 const form=(()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)*(typeof HOL_MATCH_FORM_SD==="number"?HOL_MATCH_FORM_SD:7)})();
 // 라인 부적합·조합 붕괴 페널티: 양 팀 같은 기준, 전력 점수에 직접 반영(밴픽 보정 상한 ±10과 별개).
 const sanityEdge=(Number(draft.enemySanity)||0)-(Number(draft.sanity)||0);
 // 라커룸 토크·인터뷰(locker-talk.js): 팀 분위기·선수 폼·상대 동기부여, 최대 ±2점.
 const talkEdge=typeof holTalkMatchEdge==="function"?holTalkMatchEdge(m):0;
 // 코칭스태프(coach-system.js): 밴픽·전술·분석·세트 간 조정·멘탈 몫 최대 약 ±3%p + 스크림 준비도.
 const coachEdge=typeof holCoachMatchEdge==="function"?holCoachMatchEdge(m):0;
 // 팀 색깔(team-identity.js): 밴픽 데이터 + 이번 조합이 요구하는 운영 숙련도(한타·후반·스노우볼), 최대 ±.8점.
 const identityEdge=typeof holIdentityMatchEdge==="function"?holIdentityMatchEdge(m):0;
 // 시즌 메타 패치(meta-patch.js): 버프·너프 챔피언 차이, 최대 ±0.8점.
 const patchEdge=typeof holMetaPatchEdge==="function"?holMetaPatchEdge(draft):0;
 // 구단 시설 숙소(club-ops.js): 컨디션 보정, 최대 .24점.
 const facilityEdge=typeof holFacilityMatchEdge==="function"?holFacilityMatchEdge(m):0;
 let base=(avg-oppRating+form+draftEdge+masteryAdj+banEdge+noteEdge+sanityEdge+talkEdge+coachEdge+identityEdge+patchEdge+facilityEdge)*.4;
 const mod={earlyLane:pd("early")*2.2,firstObjective:pd("objective")*1.8+pd("early"),objectiveTrade:pd("objective")*1.2,midLane:pd("engage")*.8+pd("siege")*.8,objectiveControl:pd("objective")*1.6+pd("engage")*1.2,lateGame:pd("scale")*2.6+pd("engage")*1.2};
 // 조합 속도(초반·오브젝트·후반) 차이의 영향. 1.0이면 최상 드래프트가 같은 전력 상대로 80%를 넘겨 0.6으로 낮췄다.
 for(const key in mod)mod[key]*=.6;
 const LT={B:["Renekton","Olaf","Ambessa","Jayce","Lucian","Draven","Kalista","Akali","Qiyana","Pantheon","Rumble","Camille","Riven","Irelia","Darius","Nautilus","Leona","Blitzcrank","Pyke","Aatrox","Fiora","Jax","Gwen","Kled","Sett","Urgot","Mordekaiser","Yasuo","Yone","Zed","Talon","LeBlanc","Fizz","Katarina","Diana","Ekko","Sylas","Naafiri","Akshan","Garen","Illaoi","Tryndamere","Volibear","Trundle","Rengar","Annie","Samira","Nilah","Tristana","MissFortune","Zaahen","Aurora","Locke"],S:["Kassadin","Kayle","Jinx","Aphelios","KogMaw","Zeri","Azir","Viktor","Ryze","Cassiopeia","Vayne","Smolder","Senna","Gangplank","Nasus","Vladimir","Veigar","AurelionSol","Twitch","KaiSa","Xayah","Sivir","Yunara","Anivia","Malzahar","Karthus","Yorick"],P:["Gnar","Ezreal","Varus","Xerath","Ziggs","Corki","Syndra","Orianna","Ahri","Vex","Hwei","Caitlyn","Jhin","Karma","Lux","Zyra","TwistedFate","Velkoz","Zoe","Kennen","Teemo","Quinn","Ashe","Neeko","Taliyah","Mel","Heimerdinger","Zilean"],T:["Ornn","KSante","Malphite","Poppy","Sion","Maokai","Galio","Gragas","Shen","Alistar","Rell","Braum","Taric","Thresh","ChoGath","DrMundo","TahmKench","Skarner","Sejuani","Zac","Singed","Lissandra","Swain","Morgana"],E:["Nautilus","Leona","Alistar","Rell","Rakan","Blitzcrank","Pyke","Thresh","Braum"],C:["Lulu","Renata","RenataGlasc","Nami","Janna","Karma","Milio","Yuumi","Soraka","Sona","Seraphine","Bard"]};
 const MX={B:{S:1.6,P:.6,T:-.6},P:{T:.8,S:.4,B:-.6},T:{B:.6,P:-.8,S:.4},S:{B:-1.6,P:-.4,T:-.4},E:{C:.9},C:{E:-.9}};
 const tg=id=>Object.keys(LT).filter(x=>LT[x].includes(id));
 const lm=(a,b)=>{const ta=tg(a),tb=tg(b);if(!ta.length||!tb.length)return 0;let v=0;for(const x of ta)for(const y of tb)v+=(MX[x]?.[y]||0)-(MX[y]?.[x]||0);return Math.max(-2,Math.min(2,v/(2*ta.length*tb.length)))};
 const KOR={TOP:"탑",JUG:"정글",MID:"미드",ADC:"원딜",SUP:"서포터"};
 // 라인 상성: 상대보다 라인전 능력이 높은 선수는 상성 불리 효과가 줄어들고(능력차 10당 100% 상쇄), 능력차가 크면 상성을 뒤집음
 // 라인 상성: 탑·미드는 1:1, 바텀은 원딜+서폿 2:2(두 상성을 합쳐 두 선수에게 같은 값), 정글은 초반 교전·인베이드 정도라 절반만.
 const rawMu=i=>{const my=draft.ours?.[i],en=draft.theirs?.[i];return my&&en?lm(normalizeChampionId(my.id),normalizeChampionId(en.id))+(typeof holLaneCounterEdge==="function"?holLaneCounterEdge(my,en,POS[i]):0):0};
 const botMu=Math.max(-2,Math.min(2,(rawMu(3)+rawMu(4))*.6));
 const muOf=i=>i===3||i===4?botMu:i===1?Math.max(-1,Math.min(1,rawMu(1)*.5)):Math.max(-2,Math.min(2,rawMu(i)));
 const lanes=[0,1,2,3,4].map(i=>{const my=draft.ours?.[i],en=draft.theirs?.[i],mu=my&&en?muOf(i):0,sk=(buildInGamePhaseStats(myRoster[i],POS[i]).earlyLane||80)-(buildInGamePhaseStats(enemyRoster[i],POS[i]).earlyLane||80);return {i,my,en,mu,sk,eff:mu*2*(sk*mu<0?Math.max(0,1-Math.abs(sk)*.1):1),w:INGAME_PHASES[0].roles[POS[i]]||.2,e:mu*2+sk*.35}});
 const laneEdge=lanes.reduce((v,l)=>v+l.eff*l.w,0)/lanes.reduce((v,l)=>v+l.w,0);
 // 전술(운영 방향·정글 동선·교전 방식)을 조합과 라인 상성에 따라 상황별 효과로 바꾼다.
 const ctx=holTacticContext(state.tactics,draft,myRoster,lanes);
 base+=ctx.combatEdge*.4;
 for(const key of ["earlyLane","firstObjective","objectiveTrade"])mod[key]+=ctx.earlyEdge*.4;
 for(const key of ["objectiveControl","lateGame"])mod[key]+=ctx.lateEdge*.4;
 mod.midLane+=(ctx.earlyEdge+ctx.lateEdge)*.2;
 mod.earlyLane+=ctx.gankEdge*.4;mod.firstObjective+=ctx.gankEdge*.3;
 const keyAt=t=>t<6?"earlyLane":t<10?"firstObjective":t<15?"objectiveTrade":t<21?"midLane":t<28?"objectiveControl":"lateGame";
 const WK=[.9,.7,1.3,1.5,.25],WD=[.8,.9,1.1,1.1,1.2],WA=[.5,1.2,.9,.6,1.8];
 const wp=(w,...ex)=>{const ww=w.map((x,i)=>ex.includes(i)?0:x);let r=R()*ww.reduce((a,b)=>a+b,0);for(let i=0;i<ww.length;i++){r-=ww[i];if(r<=0)return i}return ww.length-1};
 const K=[[0,0,0,0,0],[0,0,0,0,0]],D=[[0,0,0,0,0],[0,0,0,0,0]],A=[[0,0,0,0,0],[0,0,0,0,0]],k=[0,0];
 const fight=(s,n)=>{for(let i=0;i<n;i++){const a=wp(WK),d=wp(WD);K[s][a]++;D[1-s][d]++;k[s]++;const a1=wp(WA,a);A[s][a1]++;if(R()<.6)A[s][wp(WA,a,a1)]++}};
 const ev=[],add=(mi,x)=>ev.push({minute:Math.floor(mi),text:x}),nm=i=>i===0?myLabel:oppLabel;
 let G=0,t=0,fb=0,ended=-1,nextDrg=5,nextBaron=20,herald=0,soul=-1,soulT=0,elder=0,firstTower=0;
 const drg=[0,0],tw=[0,0],buff=[0,0],bar=[0,0],eld=[0,0],hd=[0,0],gh=[0];
 // 실시간 경기는 밴픽 영향이 빠른 경기보다 약하게 나와 이전 비중(.5)만큼 보정한다.
 if(live)live.bind({ctx,myRoster,enemyRoster,draft,mine,theirs,base:base+Math.max(-25,Math.min(10,Number(draft.bonus)||0))*.12,K,D,A,k,events:ev,teams:[myLabel,oppLabel]});
 for(t=1;(live||t<=52)&&ended<0;t++){
  if(live){
   for(let second=0;second<60;second++){
    live.step((t-1)*60+second+1);
    yield live;
    if(live.winner!==null)break;
   }
   G=live.gold[0]-live.gold[1];
   for(const s of [0,1]){drg[s]=live.dragons[s];tw[s]=live.towers.filter(x=>x.side!==live.mapSide(s)&&x.hp<=0).length;}
   if(live.winner!==null)ended=live.finish();
   continue;
  }
  const key=keyAt(t),snow=Math.max(-4,Math.min(4,G/1500));
  const a=base+((mine[key]||80)-(theirs[key]||80))*.22+(mod[key]||0)+laneEdge*.6*(t<6?1:t<15?.6:t<21?.3:0)+snow*(t<20?.3:.15),pw=sg(a/6);
  // 15분 전 골드 격차는 전력 차를 덜 반영(실제 프로는 강팀도 15분 2~3천 안팎).
  G+=a*30*(t<15?.55:1)+(R()-.5)*260;gh.push(Math.round(G));
  let fought=-1;
  if(R()<Math.min(.85,(t<4?.12:t<12?.4:.55)*ctx.fightRate)){const w=R()<pw?0:1,big=t>=14&&R()<ctx.bigFight,n=big?2+Math.floor(R()*4):1+(R()<.3?1:0);fight(w,n);G+=(w?-1:1)*n*320;fought=w;
   if(!fb){fb=1;add(t,`${nm(w)}이(가) 퍼스트 블러드를 기록했습니다.`)}else if(big)add(t,`${nm(w)}이(가) 한타에서 ${n}킬을 올리며 승리했습니다.`)}
  if([5,10,15,22,30].includes(t)){const ph=(INGAME_PHASES.find(p=>p.key===key)||{}).label||"";add(t,Math.abs(G)<700?`${ph}: 양 팀 골드 격차가 거의 없습니다.`:`${ph}: ${nm(G>0?0:1)}이(가) 골드 ${(Math.abs(G)/1000).toFixed(1)}k 앞서 있습니다.`)}
  if(t>=nextDrg&&drg[0]<4&&drg[1]<4&&soul<0){const s=R()<sg((a+((mine.objectiveTrade||80)-(theirs.objectiveTrade||80))*.3+pd("objective")*1.5)/5)?0:1;
   if(R()<.88){drg[s]++;G+=(s?-1:1)*350;add(t,drg[s]===4?`${nm(s)}이(가) 네 번째 드래곤을 처치하고 드래곤의 영혼을 획득했습니다.`:`${nm(s)}이(가) ${drg[s]}번째 드래곤을 처치했습니다. (누적 ${drg[s]}/4)`);if(drg[s]===4){soul=s;soulT=t}}
   else add(t,`양 팀이 드래곤 둥지에서 대치했지만 어느 쪽도 무리하게 진입하지 않았습니다.`);nextDrg=t+5}
  if(soul>=0&&!elder&&t>=soulT+6&&R()<.5){elder=1;const s=R()<sg(a/5)?0:1;buff[s]=t+3;eld[s]++;G+=(s?-1:1)*900;add(t,`${nm(s)}이(가) 장로 드래곤을 처치하고 강력한 버프를 확보했습니다.`)}
  if(!herald&&t>=9&&t<=14&&R()<.45){herald=1;const s=R()<sg((a+((mine.firstObjective||80)-(theirs.firstObjective||80))*.2)/5)?0:1;hd[s]++;add(t,`${nm(s)}이(가) 협곡의 전령을 처치했습니다.`);if(R()<.65){tw[s]++;G+=(s?-1:1)*300;add(t+1,`${nm(s)}이(가) 전령을 소환해 포탑을 파괴했습니다.`)}}
  if(t>=nextBaron&&buff[0]<t&&buff[1]<t&&R()<.5){const s=R()<sg((a+pd("objective")+((mine.objectiveControl||80)-(theirs.objectiveControl||80))*.3)/5)?0:1;
   if(R()<.88){buff[s]=t+3;bar[s]++;G+=(s?-1:1)*900;add(t,`${nm(s)}이(가) 내셔 남작을 처치하고 바론 버프를 획득했습니다.`);add(t+1,`${nm(s)}이(가) 바론 버프로 억제기 라인을 압박합니다.`)}
   else{fight(1-s,2);G+=(s?1:-1)*600;add(t,`${nm(s)}의 바론 시도가 막히며 ${nm(1-s)}이(가) 교전에서 이득을 챙겼습니다.`)}nextBaron=t+6}
  if(t>=8)for(const s of[0,1]){const adv=s?-a:a,p=Math.max(.02,Math.min(.6,.12+(t>14?.1:0)+adv*.05+(buff[s]>=t?.25:0)+ctx.pushBias*.035));
   if(tw[s]<11&&R()<p){tw[s]++;G+=(s?-1:1)*250;if(!firstTower){firstTower=1;add(t,`${nm(s)}이(가) 첫 포탑을 파괴했습니다.`)}}}
  for(const s of[0,1])if(ended<0&&t>=Math.max(17,20+Math.round(ctx.tempoShift/2))&&(tw[s]>=11||(fought===s&&tw[s]>=6&&((s?-G:G)>2500||buff[s]>=t)&&R()<.75)))ended=s;
  if(ended<0&&t>=48)ended=G>=0?0:1;
 }
 const duration=live?Math.ceil(live.time/60):t-1,win=ended===0;
 if(!live)add(duration,`${nm(ended)}이(가) 마지막 한타에서 승리하고 넥서스를 파괴했습니다.`);
 if(!live&&draft.matchupReasons?.length)add(8,`조합 상성: ${draft.matchupReasons[0]}.`);
 if((draft.enemyRolePenalty||0)>=2)add(3,`${oppLabel}의 포지션 불일치가 초반 라인 배치에서 약점으로 드러났습니다.`);
 if((draft.rolePenalty||0)>=2)add(3,`${myLabel}의 포지션 불일치로 초반 라인 주도권을 내줬습니다.`);
 if(!live)lanes.filter(l=>l.my&&l.en&&Math.abs(l.e)>=1.2).sort((x,y)=>Math.abs(y.e)-Math.abs(x.e)).slice(0,3).forEach(l=>{const pn=myRoster[l.i]?.n||KOR[POS[l.i]],tail=l.e>0?(l.mu<-.4?`${l.my.name}이(가) ${l.en.name}에게 상성상 불리했지만 ${pn} 선수의 라인전 능력으로 우위를 점했습니다.`:`${l.my.name}이(가) ${l.en.name}을(를) 상대로 라인전 주도권을 잡았습니다.`):(l.mu>.4?`${l.my.name}이(가) 상성 우위에도 ${l.en.name}의 라인전 능력에 밀렸습니다.`:`${l.my.name}이(가) ${l.en.name}에게 상성상 밀려 라인전이 힘듭니다.`);add(6,`${KOR[POS[l.i]]} 라인: ${tail}`)});
 ev.sort((x,y)=>x.minute-y.minute);const lines=ev.filter(x=>!live||x.kind!=="respawn").map(x=>`${live?holLiveClock(x.second??x.minute*60):x.minute+"분"} · ${x.text}`);
 const isBo1=(m.bo||1)===1;
 const myScore=isBo1?(win?1:0):(win?2:(R()<.12?0:1)),opScore=isBo1?(win?0:1):(win?(R()<.2?0:1):2);
 const gold=live?Math.round(live.gold[0]/100)/10:Math.max(35,Math.min(72,Math.round(50+G/(duration*55))));
 const teamAvg=(r)=>INGAME_PHASES.reduce((s,p)=>s+(r[p.key]||80),0)/INGAME_PHASES.length,myTA=teamAvg(mine),enTA=teamAvg(theirs);
 const mkRow=(p,pos,i,side,TA,champ,ovr,off)=>{const ps=buildInGamePhaseStats(p,pos),pa=INGAME_PHASES.reduce((s,ph)=>s+(ps[ph.key]||80),0)/INGAME_PHASES.length,pb=Math.max(-.38,Math.min(.38,(pa-TA)/18)),kk=K[side][i],dd=D[side][i],aa=A[side][i],won=(side===0)===win;
  return {p,k:kk,d:dd,a:aa,rating:Math.max(5.2,Math.min(10,6.6+(kk+aa*.5-dd)*.11+(ovr-88)*.05+(won?.5:-.3)+pb+(R()-.5)*.8)),champion:champ||"—",phaseAvg:Math.round(pa)}};
 const playerRows=myRoster.map((p,i)=>mkRow(p,p.pos||POS[i],i,0,myTA,draft.ours?.[i]?.name,Number(p?.r)||85));
 const enemyNames=opponentRosterForDraft({...draft,match:{...(draft.match||{}),opponent:m?.opponent}})||[];
 const opponentRows=POS.map((pos,i)=>{const name=enemyNames[i]||`${m.opponent} ${pos}`,enemy=enemyRoster[i]||{n:name,pos,r:oppRating},base0=Number(playerOvr(name)||enemy.r||85),row=mkRow(enemy,pos,i,1,enTA,draft.theirs?.[i]?.name,base0);row.p={n:name,pos,r:base0};return row});
 // MVP는 이긴 팀 선수에게만 준다(지고도 우리 선수가 MVP 받던 문제).
 const mvp=(win?playerRows:opponentRows).slice().sort((x,y)=>y.rating-x.rating)[0];
 // 결과 화면용 경기 기록. 빠른 경기는 딜량을 포지션 비중·킬 관여로 추정한다.
 const dmgEst=side=>[1.09,.82,1.3,1.41,.38].map((w,i)=>Math.round(w*duration*(560+R()*160)*(1+K[side][i]*.07+A[side][i]*.025)));
 const stats=live?live.summary():{towers:tw.slice(),dragons:drg.map(n=>Array(n).fill(null)),grubs:null,heralds:hd,barons:bar,elders:eld,damage:[dmgEst(0),dmgEst(1)],goldHistory:gh,gold:null};
 const assists=[A[0].reduce((x,y)=>x+y,0),A[1].reduce((x,y)=>x+y,0)];
 return {stats,assists,win,score:`${myScore} : ${opScore}`,kills:k[0],deaths:live?D[0].reduce((sum,n)=>sum+n,0):k[1],gold,enemyGold:live?Math.round(live.gold[1]/100)/10:null,events:live?ev.filter(e=>["kill","objective","soul","tower","inhibitor","rift","nexus"].includes(e.kind)).slice(-12):[],duration,lines,playerRows,opponentRows,mvp,opponent:m.opponent,label:m.label,phase:m.phase,draft:state.currentDraft||null,phaseReport:flow.report,phaseEdge:Number(flow.phaseEdge.toFixed(2)),phaseRatings:{ours:mine,theirs},laneReport:lanes.map(l=>({lane:POS[l.i],matchup:+l.mu.toFixed(2),skillGap:Math.round(l.sk)}))};
}
const ARENA_BG_URL="";/* 실제 롤파크 사진을 쓰려면 이미지 주소를 넣으세요 */
function setModalMode(mode){
 const el=$("matchModal");if(!el)return;el.dataset.mode=mode;el.scrollTop=0;
 el.querySelectorAll(".hol-live-playback,.hol-result-action").forEach(node=>node.remove());
 el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","matchModalTitle");
 el.style.backgroundImage=(mode==="arena"&&ARENA_BG_URL)?`linear-gradient(180deg,#050a1999,#050a19ee 65%),url(${ARENA_BG_URL})`:"";
 if(el.dataset.focusBound)return;el.dataset.focusBound="true";
 document.addEventListener("keydown",event=>{
  if(event.key!=="Tab"||$("matchOverlay").classList.contains("hidden")||!["draft","live","result"].includes(el.dataset.mode))return;
  const controls=[...el.querySelectorAll("button:not(:disabled),input:not(:disabled),select:not(:disabled),summary,a[href],[tabindex='0']")].filter(node=>node.offsetParent!==null);
  const first=controls[0],last=controls.at(-1);if(!first)return;
  if(!el.contains(document.activeElement)){event.preventDefault();(event.shiftKey?last:first).focus();}
  else if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
}
function showMatchResult(m,r){setModalMode("result");
 matchBusy=false;
 const close=$("closeMatch"),body=$("matchBody");if(close)close.classList.add("hidden");if(!body)return;
 body.innerHTML=holMatchResultMarkup(m,r);
 $("matchModal").querySelector(".modal-head").append(body.querySelector(".hol-result-action"));
 showMatchOutcomeSplash(r);
 $("resultContinue").onclick=()=>{
  try{applyMatchResult(r);$("matchOverlay").classList.add("hidden");renderDashboard();show("dashboard");}
  catch(err){console.error("Apply match result error",err);body.insertAdjacentHTML("beforeend",`<p class="tiny">기록 저장 중 오류가 발생했습니다. 결과는 화면에 표시되어 있습니다.</p><button id="closeResultOnly">닫기</button>`);const b=$("closeResultOnly");if(b)b.onclick=()=>$("matchOverlay").classList.add("hidden");}
 };
}
function applyPlayerMatchStats(r){
 (r.playerRows||[]).forEach(x=>{
  const player=state.roster.find(p=>p.n===x.p?.n);if(!player)return;
  const games=Number(x.games)||1,stats=player.stats;
  stats.games+=games;stats.w+=Number.isFinite(Number(x.w))?Number(x.w):(r.win?games:0);
  stats.l+=Number.isFinite(Number(x.l))?Number(x.l):(r.win?0:games);
  stats.k+=x.k||0;stats.d+=x.d||0;stats.a+=x.a||0;stats.rating+=(Number(x.rating)||0)*games;
  stats.mvp+=Number.isFinite(Number(x.mvpAwards))?Number(x.mvpAwards):(x===r.mvp?1:0);
 });
}
function applyMatchResult(r){matchBusy=false;state.currentDraft=null;const leaguePhase=state.phase===0||state.phase===2;state.results.push(r);if(r.win)state.record.w++;else state.record.l++;if(leaguePhase){updateTable(state.club,r.win);updateTable(r.opponent,!r.win);simulateOtherLeagueMatches()}applyPlayerMatchStats(r);state.round++;if(state.round>=phaseMatches()){state.phase++;state.round=0;if(state.phase===2)initLeagueTable();if(state.phase===4){state.finished=true;save();renderDashboard();finishSeason();return}}save();renderDashboard()}
let quickMode=false;
const rateOf=n=>teamRating(n);
// 한 판 승률(전력차/9 로지스틱)을 세트 수만큼 반복한다. 예전에는 Bo5도 한 판 확률로 끝나서 약팀 업셋이 너무 잦았다.
const holGameWinP=(a,b)=>1/(1+Math.exp(-(rateOf(a)-rateOf(b))/9));
const holSeriesWin=(p,bo)=>{const need=Math.floor((bo||1)/2)+1;let w=0,l=0;while(w<need&&l<need){if(Math.random()<p)w++;else l++}return w===need};
const simWin=(a,b,bo=1)=>holSeriesWin(holGameWinP(a,b),bo);
const holKoRoundName=I=>{const names=(I.koSize||8)>=8?["8강","4강","결승"]:["4강","결승"];return names[I.koR]||"결승"};
const iact=(I,t)=>I.rec[t].w<(I.winTarget||3)&&I.rec[t].l<(I.lossTarget||3);
function ensureIntl(){if(!state.intl||state.intl.ph!==state.phase)initIntl();return state.intl}
// MSI: 리그별 스프링 플레이오프 상위 2팀(5개 리그, 10팀)이 스위스(2승 진출·2패 탈락) 후 4강 토너먼트.
function holMsiField(){
 const teams=[state.club];
 const ownLeague=Object.keys(OPPONENTS).find(lg=>lg===state.league)||Object.keys(OPPONENTS).find(lg=>OPPONENTS[lg].includes(state.club));
 const po=(state.summaries||[]).find(x=>x.ph===10&&x.kind==="playoff");
 const ownOrder=(po?.order?.length?po.order:(()=>{try{return leagueFinal(0).order}catch(e){return []}})()).filter(n=>n&&n!==state.club);
 if(ownOrder[0])teams.push(ownOrder[0]);
 Object.keys(OPPONENTS).forEach(lg=>{
  if(lg===ownLeague)return;
  // 다른 리그의 스프링 플레이오프는 따로 시뮬레이션하지 않으므로 전력 + 변수로 상위 2팀을 정한다.
  OPPONENTS[lg].filter(n=>n!==state.club&&!teams.includes(n)).map(n=>[n,rateOf(n)+Math.random()*7]).sort((a,b)=>b[1]-a[1]).slice(0,2).forEach(x=>teams.push(x[0]));
 });
 if(teams.length<10)GLOBAL_OPPONENTS.filter(n=>!teams.includes(n)).map(n=>[n,rateOf(n)+Math.random()*7]).sort((a,b)=>b[1]-a[1]).slice(0,10-teams.length).forEach(x=>teams.push(x[0]));
 return teams;
}
// 월즈 16팀: 리그별 3장 + 그해 MSI 우승팀 리그 1장 추가(4장). 내 리그는 서머 순위, 다른 리그는 전력 + 변수 순.
function holLeagueOfTeam(team){
 if(team===state.club)return Object.keys(OPPONENTS).find(lg=>lg===state.league)||Object.keys(OPPONENTS).find(lg=>OPPONENTS[lg].includes(state.club));
 return Object.keys(OPPONENTS).find(lg=>OPPONENTS[lg].includes(team));
}
function holMsiChampion(){
 const sum=(state.summaries||[]).find(x=>x.ph===1);
 if(sum?.order?.[0])return sum.order[0];
 if(state.msiChampion?.season===state.season)return state.msiChampion.team;
 // 내 팀이 MSI에 못 나간 해: 나머지 출전팀으로 MSI를 따로 시뮬레이션한다.
 let field=holMsiField().filter(n=>n!==state.club).map(n=>[n,rateOf(n)+Math.random()*7]).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);
 while(field.length>1){const nx=[];for(let i=0;i<field.length;i+=2){const a=field[i],b=field[field.length-1-i];if(i>=field.length-1-i){if(i===field.length-1-i)nx.push(a);break}nx.push(simWin(a,b,5)?a:b)}field=nx}
 state.msiChampion={season:state.season,team:field[0]};
 return field[0];
}
function holWorldsQuota(){
 const q={LCK:3,LPL:3,LEC:3,LCS:3,LCP:3};
 const lg=holLeagueOfTeam(holMsiChampion());
 if(lg&&q[lg]!=null)q[lg]++;else q.LCK++;
 return q;
}
function holWorldsField(){
 const teams=[state.club];
 const ownLeague=Object.keys(OPPONENTS).find(lg=>lg===state.league)||Object.keys(OPPONENTS).find(lg=>OPPONENTS[lg].includes(state.club));
 const QUOTA=holWorldsQuota();
 for(const lg of Object.keys(QUOTA)){
  let quota=QUOTA[lg];
  if(lg===ownLeague){
   quota--;
   // 서머 플레이오프 최종 순위(없으면 정규 리그 순위)로 진출팀을 정한다.
   let order=((state.summaries||[]).find(x=>x.ph===12&&x.kind==="playoff")?.order)||[];
   if(!order.length)try{order=leagueFinal(2).order}catch(e){}
   if(!order.length)order=(state.leagueTable||[]).slice().sort(compareLeagueTeams).map(x=>x.n);
   order.filter(n=>n&&n!==state.club&&!teams.includes(n)).slice(0,quota).forEach(n=>teams.push(n));
   continue;
  }
  (OPPONENTS[lg]||[]).filter(n=>n!==state.club&&!teams.includes(n)).map(n=>[n,rateOf(n)+Math.random()*7]).sort((a,b)=>b[1]-a[1]).slice(0,quota).forEach(x=>teams.push(x[0]));
 }
 if(teams.length<16)GLOBAL_OPPONENTS.filter(n=>!teams.includes(n)).map(n=>[n,rateOf(n)+Math.random()*7]).sort((a,b)=>b[1]-a[1]).slice(0,16-teams.length).forEach(x=>teams.push(x[0]));
 return teams.slice(0,16);
}
function initIntl(){const msi=state.phase===1;const pool=msi?holMsiField().slice(1):holWorldsField().slice(1);const I=state.intl={ph:state.phase,teams:[state.club,...pool],rec:{},sw:0,stage:"swiss",koR:0,koL:[],done:false,winTarget:msi?2:3,lossTarget:msi?2:3,koSize:msi?4:8};I.teams.forEach(t=>I.rec[t]={w:0,l:0});setPairs(I)}
function mkPairs(I){
 const groups={};I.bye=null;
 I.teams.filter(t=>iact(I,t)).forEach(t=>(groups[I.rec[t].w+"-"+I.rec[t].l]=groups[I.rec[t].w+"-"+I.rec[t].l]||[]).push(t));
 const pairs=[],left=[];
 Object.values(groups).forEach(a=>{a.sort(()=>Math.random()-.5);for(let i=0;i+1<a.length;i+=2)pairs.push([a[i],a[i+1]]);if(a.length%2)left.push(a[a.length-1]);});
 left.sort(()=>Math.random()-.5);
 while(left.length>=2)pairs.push([left.shift(),left.shift()]);
 const active=I.teams.filter(t=>iact(I,t));
 if(left.length){const candidates=active.filter(t=>t!==state.club);candidates.sort((a,b)=>rateOf(a)-rateOf(b));I.bye=candidates[0]||left[0];}
 return pairs;
}
function setPairs(I){I.pairs=mkPairs(I);const p=I.pairs.find(x=>x.includes(state.club));I.opp=p?p.find(t=>t!==state.club):null}
function playPairs(I,pairs,me){
 if(I.bye&&iact(I,I.bye)){I.rec[I.bye].w++;I.bye=null;}
 pairs.forEach(([a,b])=>{const aw=me!=null&&a===state.club?me:me!=null&&b===state.club?!me:simWin(a,b,3);I.rec[aw?a:b].w++;I.rec[aw?b:a].l++});
}
function advanceIntl(win){const I=ensureIntl();if(I.done)return;
 if(I.stage==="swiss"){playPairs(I,I.pairs,win);I.sw++;if(iact(I,state.club)){setPairs(I);return}
  let guard=0;while(I.teams.some(t=>iact(I,t))&&guard++<12){const pairs=mkPairs(I);if(!pairs.length&&!I.bye)break;playPairs(I,pairs,null);}startKO(I);return}
 koRound(I,win)}
function startKO(I){const W=I.winTarget||3,N=I.koSize||8;const rank=(a,b)=>I.rec[b].w-I.rec[a].w||I.rec[a].l-I.rec[b].l||rateOf(b)-rateOf(a);const seeds=I.teams.filter(t=>I.rec[t].w>=W).sort(rank);const bracketSeeds=seeds.slice(0,N);if(bracketSeeds.length<N)I.teams.filter(t=>!bracketSeeds.includes(t)).sort(rank).forEach(t=>{if(bracketSeeds.length<N)bracketSeeds.push(t)});I.out=I.teams.filter(t=>!bracketSeeds.includes(t)).sort(rank);I.ko=bracketSeeds.length===8?[0,7,3,4,1,6,2,5].map(i=>bracketSeeds[i]):bracketSeeds.length===4?[0,3,1,2].map(i=>bracketSeeds[i]):bracketSeeds;I.stage="ko";I.koR=0;
 if(I.ko.length<2){I.done=true;I.fin=[...I.ko,...I.out];return}if(I.ko.includes(state.club))I.opp=I.ko[I.ko.indexOf(state.club)^1];else while(I.ko.length>1)koRound(I,null)}
function koRound(I,me){const nx=[],lo=[];for(let i=0;i<I.ko.length;i+=2){const a=I.ko[i],b=I.ko[i+1];const aw=me!=null&&a===state.club?me:me!=null&&b===state.club?!me:simWin(a,b,5);nx.push(aw?a:b);lo.push(aw?b:a)}
 I.koL.push(lo.sort((x,y)=>rateOf(y)-rateOf(x)));I.ko=nx;I.koR++;
 if(nx.length===1){I.done=true;I.fin=[nx[0],...[...I.koL].reverse().flat(),...I.out];return}
 if(nx.includes(state.club))I.opp=nx[nx.indexOf(state.club)^1];else while(I.ko.length>1)koRound(I,null)}
function compareLeagueTeams(a,b){const ap=a.w/Math.max(1,a.w+a.l),bp=b.w/Math.max(1,b.w+b.l);return bp-ap||b.w-a.w||a.l-b.l||a.n.localeCompare(b.n)}
function leagueFinal(ph){const t=[...state.leagueTable].sort(compareLeagueTeams).map(x=>x.n);const o=t.filter(n=>n!==state.club);const place=t.indexOf(state.club)+1;
 o.splice(place-1,0,state.club);return {order:o,place}}
function ensureSummary(ph){state.summaries=state.summaries||[];if(state.summaries.some(x=>x.ph===ph)||state.phase<=ph)return null;const info={};let order;
 if(ph===0||ph===2){order=leagueFinal(ph).order;state.leagueTable.forEach(x=>info[x.n]=`${x.w}승 ${x.l}패`)}
 else{const I=state.intl;if(!I||I.ph!==ph||!I.done)return null;order=I.fin;I.teams.forEach(t=>{const place=order.indexOf(t)+1;if(place===1)info[t]="🏆 우승";else if(place===2)info[t]="준우승";else if(place<=4)info[t]="4강";else if(place<=8&&(I.koSize||8)>=8)info[t]="8강";else info[t]=`스위스 ${I.rec[t].w}승 ${I.rec[t].l}패 · 탈락`;});}
 const x={ph,name:PHASES[ph].name,kind:(ph===0||ph===2)?"regular":"playoff",order,info,place:order.indexOf(state.club)+1};state.summaries.push(x);holTournamentPrize(x);save();return x}
const placeTxt=x=>x.kind==="regular"?`정규 ${x.place}위${x.place===1?" · 상위 브라켓 시드":""}`:(x.place===1?"🏆 우승":x.place+"위");
function sumRows(x){const isRegular=x.kind==="regular";return `<div class="sum-hero">${!isRegular&&x.place===1?trophyImgMarkup(x.ph):""}${teamBadgeMarkup(state.club)}<b>${state.club}</b><span>${x.name} ${placeTxt(x)}</span></div>`+x.order.map((n,i)=>`<div class="record-row ${n===state.club?"me":""}"><span>${i+1}. ${teamBadgeMarkup(n)} ${n}</span><span>${x.info[n]||""}</span></div>`).join("")}
function openSum(title,html){setModalMode("arena");$("matchOverlay").classList.remove("hidden");$("closeMatch").classList.remove("hidden");$("matchModalTitle").textContent=title;$("matchBody").innerHTML=html}
function showSummary(i){const x=state.summaries[i];if(!x)return;document.querySelectorAll(".phase-pop").forEach(e=>e.remove());openSum(x.name+" 최종 순위",sumRows(x))}
function showSummaryList(){const l=state.summaries||[];if(!l.length)return toast("아직 종료된 대회가 없습니다.");openSum("대회 요약",l.map((x,i)=>`<button class="ghost" style="width:100%;margin:6px 0" onclick="showSummary(${i})">${x.name} · ${placeTxt(x)}</button>`).join(""))}
function popup(x){const i=state.summaries.indexOf(x),el=document.createElement("div"),ch=x.kind!=="regular"&&x.place===1;el.className="phase-pop"+(ch?" champ":"");
 el.innerHTML=`<div class="box">${ch?trophyImgMarkup(x.ph,"winner-trophy"):'<div class="flag">🏁</div>'}<div class="eyebrow">${state.club} · ${x.name}</div><h2>${ch?x.name+" 우승!":x.name+" 종료"}</h2><p>${ch?"정상에 오른 것을 축하합니다!":"최종 "+x.place+"위로 대회를 마쳤습니다."}</p><button id="ppSum">요약 보기</button><button class="ghost" id="ppClose" style="margin-top:8px">닫기</button></div>`;
 document.body.appendChild(el);if(ch){launchConfetti();for(let k=0;k<46;k++){const c=document.createElement("i");c.className="fx";c.style.cssText=`left:${Math.random()*100}%;animation-delay:${Math.random()*2}s;background:${["#e3c47d","#83b0ff","#c30010","#66d5a5","#fff"][k%5]}`;el.appendChild(c)}}
 el.querySelector("#ppSum").onclick=()=>showSummary(i);el.querySelector("#ppClose").onclick=()=>el.remove()}
const _mk=makeMatch;makeMatch=function(){const m=_mk();if(state.phase===1||state.phase===3){const I=ensureIntl(),nm=PHASES[state.phase].name,r=I.rec[state.club];if(I.opp){m.opponent=I.opp}m.bo=I.stage==="swiss"?3:5;m.label=I.stage==="swiss"?`${nm} 스위스 ${I.sw+1}라운드 (${r.w}승 ${r.l}패)`:`${nm} ${holKoRoundName(I)}`}return m};
const _apply=applyMatchResult;applyMatchResult=function(r){
 const ph=state.phase;
 if(ph===1||ph===3)advanceIntl(r.win);
 else if((ph===0||ph===2)&&state.round>=9&&!r.win){((state.lgS=state.lgS||{})[ph]=state.lgS[ph]||{}).out=state.round}
 _apply(r);
 // Save the regional placement before a new split overwrites the league table.
 state.seasonQualification=state.seasonQualification||{};
 if(ph===0&&state.phase===1){
  const spring=leagueFinal(0);
  state.seasonQualification.springPlace=spring.place;
  state.seasonQualification.msi=spring.place<=2;
  const sx=ensureSummary(0);
  if(!state.seasonQualification.msi){
   state.phase=2;state.round=0;initLeagueTable();save();renderDashboard();
   toast("스프링 3위 이하: MSI 진출 실패 · 서머로 이동합니다.");
  }
 }
 if(ph===2&&state.phase===3){
  const summer=leagueFinal(2);
  state.seasonQualification.summerPlace=summer.place;
  const sp=Number(state.seasonQualification.springPlace||99);
  // 월즈: 서머 순위가 리그 쿼터(3장, MSI 우승 리그는 4장) 안이어야 진출.
  const worldsSlots=holWorldsQuota()[holLeagueOfTeam(state.club)]||3;
  state.seasonQualification.worldsSlots=worldsSlots;
  state.seasonQualification.worlds=summer.place<=worldsSlots;
  ensureSummary(2);
  if(!state.seasonQualification.worlds){
   state.phase=4;state.round=0;state.finished=true;save();renderDashboard();finishSeason();
   toast(`월즈 진출 실패(리그 ${state.seasonQualification.worldsSlots||3}위 안 필요): 시즌이 종료되었습니다.`);
  }
 }
 const x=ensureSummary(ph)||(state.summaries||[]).find(y=>y.ph===ph);
 if(x&&!x.shown&&!quickMode){x.shown=1;setTimeout(()=>popup(x),350)}
};
const _fs=finishSeason;finishSeason=function(){
 if(state.phase>=4&&state.seasonQualification?.worlds)ensureSummary(3);
 _fs();const c=$("reportContent");
 if(!c)return;
 const q=state.seasonQualification||{},msi=!!q.msi,worlds=!!q.worlds;
 const worldsSummary=(state.summaries||[]).find(x=>x.ph===3);
 if(state.jcmWorldsCountedSeason!==state.season){
  if(worldsSummary?.place===1)state.jcmConsecutiveWorldsWins=(Number(state.jcmConsecutiveWorldsWins)||0)+1;
  else state.jcmConsecutiveWorldsWins=0;
  state.jcmWorldsCountedSeason=state.season;save();
 }
 c.insertAdjacentHTML("beforeend",`<div class="qualification-report"><h3>국제대회 진출 결과</h3>
 <div class="q-row"><span>스프링 최종 순위</span><b>${q.springPlace? q.springPlace+"위":"기록 없음"}</b></div>
 <div class="q-row"><span>MSI 진출</span><b class="q-status ${msi?"qualified":"eliminated"}">${msi?"진출 확정":"진출 실패"}</b></div>
 <div class="q-row"><span>서머 최종 순위</span><b>${q.summerPlace? q.summerPlace+"위":"기록 없음"}</b></div>
 <div class="q-row"><span>월즈 진출</span><b class="q-status ${worlds?"qualified":"eliminated"}">${worlds?"진출 확정":"진출 실패"}</b></div>
 <p class="tiny">월즈 직행: 서머 우승 또는 (스프링 1~4위 + 서머 4위 이내) 또는 (스프링 5위 이하 + 서머 3위 이내)</p></div>`);
 if((state.summaries||[]).length)c.insertAdjacentHTML("beforeend",`<div class="subhead">대회별 최종 순위</div>`+state.summaries.map(x=>`<details class="sum-d"><summary><b>${x.name}</b> · ${placeTxt(x)} <small>챔피언 ${x.order[0]}</small></summary>${sumRows(x)}</details>`).join(""));
};
function syncQuick(){if(!state)return;if(state.phase===0&&state.round===0&&!(state.results||[]).length){state.summaries=[];state.lgS={};state.intl=null;state.seasonQualification={}}
 const q=document.querySelector(".quick-row");if(q)q.classList.toggle("hidden",state.phase>=4);const v=$("viewSum");if(v)v.classList.toggle("hidden",!(state.summaries||[]).length);
 const I=state.intl;if(state.phase<4&&(state.phase===1||state.phase===3)&&I&&I.ph===state.phase&&$("phaseProgress"))$("phaseProgress").textContent=I.stage==="swiss"?`스위스 ${I.sw+1}R · ${I.rec[state.club].w}승 ${I.rec[state.club].l}패`:holKoRoundName(I)}


const SEASON_CARD_TEMPLATE_IMAGE="assets/img-c0f32b6806acf475.webp";

function drawSeasonCardBase(ctx,W,H,bgImage){
 ctx.save();
 ctx.fillStyle="#F5F5F3";ctx.fillRect(0,0,W,H);
 if(bgImage){
  // Use the supplied HALL OF LEGENDS card artwork as the full-bleed template.
  ctx.drawImage(bgImage,0,0,W,H);
 }
 ctx.restore();
}
async function saveSeasonResultCard(shareImage=false){
 const s=state;
 if(!s){toast("시즌 정보가 없습니다.");return}
 try{
  const W=1080,H=1350,canvas=document.createElement("canvas");
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext("2d");
  if(!ctx)throw new Error("이미지 캔버스를 만들 수 없습니다.");

  let seasonCardBg=null;
  if(SEASON_CARD_TEMPLATE_IMAGE){
   try{
    seasonCardBg=new Image();
    seasonCardBg.src=SEASON_CARD_TEMPLATE_IMAGE;
    await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(new Error("카드 배경 로딩 시간 초과")),7000);
     seasonCardBg.onload=()=>{clearTimeout(timer);resolve()};
     seasonCardBg.onerror=()=>{clearTimeout(timer);reject(new Error("카드 배경 로딩 실패"))};
    });
   }catch(e){
    console.warn("카드 배경을 불러오지 못해 기본 배경을 사용합니다.",e);
    seasonCardBg=null;
   }
  }

  const wins=Number(s.record?.w)||0;
  const losses=Number(s.record?.l)||0;
  const played=wins+losses;
  const rate=played?Math.round(wins/played*100):0;
  const roster=Array.isArray(s.roster)?s.roster:[];
  const avg=roster.length?Math.round(roster.reduce((sum,p)=>sum+(Number(p?.r)||0),0)/roster.length):0;

  const C={ivory:"#F5F5F3",paper:"#FFFFFF",ink:"#252830",muted:"#737780",red:"#C30010",redDark:"#8E0010",gold:"#C5A45E",line:"#D9DCE1",navy:"#202630"};
  const txt=(v,x,y,font,color,align="left")=>{
   ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;
   ctx.textBaseline="alphabetic";ctx.fillText(String(v),x,y);
  };
  drawSeasonCardBase(ctx,W,H,seasonCardBg);

  const goldGradient=(x1,y1,x2,y2)=>{
   const g=ctx.createLinearGradient(x1,y1,x2,y2);
   g.addColorStop(0,"#9B762F");g.addColorStop(.35,"#E1C77E");
   g.addColorStop(.68,"#B58C43");g.addColorStop(1,"#8E6B32");return g;
  };
  // Keep side labels below the template's centered gold HALL OF LEGENDS title.
  txt("／ HALL OF LEGENDS",78,112,'700 21px Arial,sans-serif',C.ink);
  txt(`${s.season} SEASON`,1002,112,'600 21px Arial,sans-serif',C.ink,"right");
  txt("TEAM AVERAGE OVR",130,174,'600 22px Arial,sans-serif',C.muted);
  txt(String(avg),130,270,'700 92px Arial,sans-serif',C.red);
  txt("SEASON RECORD",600,174,'600 22px Arial,sans-serif',C.muted);
  txt(`${rate}%`,600,258,'700 72px Arial,sans-serif',C.ink);
  ctx.beginPath();ctx.arc(920,218,43,0,Math.PI*2);
  ctx.strokeStyle="#E4E5E7";ctx.lineWidth=13;ctx.stroke();
  ctx.beginPath();ctx.arc(920,218,43,-Math.PI/2,-Math.PI/2+Math.PI*2*(rate/100));
  ctx.strokeStyle=C.red;ctx.lineWidth=13;ctx.lineCap="round";ctx.stroke();ctx.lineCap="butt";

  // Only draw embedded data images here. Remote logo URLs can taint canvas and block PNG export.
  const crest={x:365,y:315,w:350,h:350};
  let logoSrc="";
  try{
   if(typeof CUSTOM_USER_TEAM_LOGO!=="undefined"&&typeof CUSTOM_USER_TEAM_LOGO==="string")logoSrc=CUSTOM_USER_TEAM_LOGO;
  }catch(_){}
  let teamLogoDrawn=false;
  if(logoSrc){
   try{
    const logo=new Image();
    // The V4.8 optimization moved embedded logos to same-origin WebP assets.
    // Accept both legacy data URIs and relative/absolute asset URLs.
    logo.src=logoSrc.startsWith("data:image/")?logoSrc:new URL(logoSrc,document.baseURI).href;
    await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(new Error("팀 로고 로딩 시간 초과")),7000);
     logo.onload=()=>{clearTimeout(timer);resolve()};
     logo.onerror=()=>{clearTimeout(timer);reject(new Error("팀 로고 로딩 실패"))};
    });
    const pad=12,scale=Math.min((crest.w-pad*2)/logo.width,(crest.h-pad*2)/logo.height);
    const dw=logo.width*scale,dh=logo.height*scale;
    ctx.drawImage(logo,crest.x+(crest.w-dw)/2,crest.y+(crest.h-dh)/2,dw,dh);
    teamLogoDrawn=true;
   }catch(e){console.warn("팀 로고를 불러오지 못했습니다. 문자 엠블럼을 표시합니다.",e)}
  }
  if(!teamLogoDrawn)txt(String(s.club||"TEAM").slice(0,3).toUpperCase(),W/2,535,'700 82px Arial,sans-serif',C.ink,"center");

  // Make the club name readable and keep it clear of the template's center star.
  // Put the team name directly above the trophy display; omit the season label here.
  txt(String(s.club||"OUR TEAM"),W/2,775,'700 43px Arial,sans-serif',C.redDark,"center");

  // Phase IDs differ between regular seasons, playoffs and international events.
  // Identify trophy type by the event name, so domestic playoffs always use the LCK/LPL cup.
  const championSummaries=(s.summaries||[]).filter(x=>{
   const name=String(x.name||"");
   const isPlayoff=x.kind!=="regular"&&name.includes("플레이오프");
   const isInternational=/MSI|미드.?시즌|Worlds|월즈|월드/i.test(name);
   return x.place===1&&Array.isArray(x.order)&&x.order[0]===s.club&&(isPlayoff||isInternational);
  });
  const trophyImgs=await Promise.all(championSummaries.map(x=>new Promise(resolve=>{
   const im=new Image();im.onload=()=>resolve({im,name:String(x.name||"")});im.onerror=()=>resolve(null);
   const name=String(x.name||"");
   let src;
   if(/MSI|미드.?시즌/i.test(name))src=TROPHY_ASSETS.msi;
   else if(/Worlds|월즈|월드/i.test(name))src=TROPHY_ASSETS.worlds;
   else src=s.league==="LPL"?TROPHY_ASSETS.lpl:TROPHY_ASSETS.lck;
   im.src=src;
  })));
  const shown=trophyImgs.filter(Boolean).slice(0,5);
  const trophyW=76,trophyH=88,gap=88;
  shown.forEach((t,i)=>{
   const x=W/2-(shown.length*gap)/2+i*gap+6;
   ctx.save();ctx.shadowColor="rgba(197,165,94,.24)";ctx.shadowBlur=9;
   ctx.drawImage(t.im,x,800,trophyW,trophyH);ctx.restore();
  });

  const cols=[260,540,820],labels=["WIN RATE","WINS","LOSSES"],values=[`${rate}%`,String(wins),String(losses)];
  cols.forEach((x,i)=>{
   txt(values[i],x,1000,'700 68px Arial,sans-serif',C.ink,"center");
   txt(labels[i],x,1042,'600 22px Arial,sans-serif',C.red,"center");
  });

  txt("SEASON MVP",W/2,1117,'700 23px Arial,sans-serif',"#FFFFFF","center");
  const mvp=(s.awards||[]).slice().sort((a,b)=>(Number(b.stats?.mvp)||0)-(Number(a.stats?.mvp)||0))[0];
  const mvpGrad=ctx.createLinearGradient(390,1145,690,1210);
  mvpGrad.addColorStop(0,C.redDark);mvpGrad.addColorStop(.5,C.red);mvpGrad.addColorStop(1,"#8E0010");
  txt(mvp?`${mvp.pos} · ${mvp.n}`:"—",W/2,1200,'700 49px Georgia,serif',mvpGrad,"center");
  txt("♛",W/2,1230,'700 25px Georgia,serif',C.gold,"center");
  txt(mvp?`${s.holRecords?.current?.season===s.season&&s.holRecords.current.mvp?.ours&&s.holRecords.current.mvp.n===mvp.n?"LEAGUE MVP · ":""}${mvp.stats?.mvp||0} MVP AWARDS`:"HALL OF LEGENDS",W/2,1265,'500 21px Arial,sans-serif',C.muted,"center");

  const blob=await new Promise((resolve,reject)=>{
   if(!canvas.toBlob){reject(new Error("현재 브라우저가 PNG 저장을 지원하지 않습니다."));return}
   canvas.toBlob(b=>b?resolve(b):reject(new Error("PNG 이미지 변환에 실패했습니다.")),"image/png");
  });
  const fileName=`${s.season}_${String(s.club||"team").replace(/[\\/:*?"<>|]/g,"_")}_season_card.png`;
  if(shareImage){
   try{
    const imageFile=new File([blob],fileName,{type:"image/png"});
    if(navigator.share&&navigator.canShare&&navigator.canShare({files:[imageFile]})){
     await navigator.share({files:[imageFile],title:`${s.season} ${s.club} 시즌 카드`,text:`${s.season} 시즌 · ${s.club} (${s.league})`});
     toast("시즌 카드 공유 창을 열었습니다.");
     return;
    }
    toast("이 브라우저는 이미지 직접 공유를 지원하지 않아 저장으로 전환합니다.");
   }catch(shareError){
    if(shareError?.name==="AbortError")return;
    console.warn("이미지 공유를 사용할 수 없어 다운로드로 전환합니다.",shareError);
    toast("공유를 지원하지 않아 이미지 저장으로 전환합니다.");
   }
  }
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=fileName;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
  toast(shareImage?"이미지를 저장했습니다. 공유 앱에서 첨부해 주세요.":"시즌 카드 이미지를 저장했습니다.");
 }catch(e){
  console.error("시즌 카드 저장 실패:",e);
  toast(`이미지 생성 실패: ${e?.message||"알 수 없는 오류"}`);
 }
}
function roundRect(ctx,x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();if(fill)ctx.fill();if(stroke)ctx.stroke()}

const TROPHY_ASSETS={"lck":"assets/img-4c99d4436b81fdca.webp","worlds":"assets/img-a8c404bfaa13de29.webp","msi":"assets/img-7fd8aa3d4b2c5f0c.webp","lpl":"assets/img-d065069cbb4f822d.webp"};function trophyAssetForPhase(ph){
 if(ph===1)return TROPHY_ASSETS.msi;
 if(ph===3)return TROPHY_ASSETS.worlds;
 if(ph===0||ph===2)return state.league==="LPL"?TROPHY_ASSETS.lpl:TROPHY_ASSETS.lck;
 return "";
}
function trophyNameForPhase(ph){
 return ph===1?"MSI":ph===3?"WORLDS":(state.league==="LPL"?"LPL":"LCK");
}
function trophyImgMarkup(ph,cls="competition-trophy"){
 const src=trophyAssetForPhase(ph);if(!src)return "";
 return `<img class="${cls}" src="${src}" alt="${trophyNameForPhase(ph)} 우승 트로피" loading="lazy" decoding="async">`;
}
function trophyImgMarkupForSummary(summary,cls="competition-trophy"){
 const name=String(summary?.name||"");
 let src="",label="";
 if(/MSI|미드.?시즌/i.test(name)){src=TROPHY_ASSETS.msi;label="MSI";}
 else if(/Worlds|월즈|월드/i.test(name)){src=TROPHY_ASSETS.worlds;label="월즈";}
 else if(/플레이오프/i.test(name)){src=state.league==="LPL"?TROPHY_ASSETS.lpl:TROPHY_ASSETS.lck;label=state.league==="LPL"?"LPL":"LCK";}
 else {src=trophyAssetForPhase(summary?.ph);label=trophyNameForPhase(summary?.ph);}
 if(!src)return "";
 return `<img class="${cls}" src="${src}" alt="${label} 우승 트로피" loading="lazy" decoding="async">`;
}



let stoveSelectedIndex=-1,stovePending=null,stoveUsedIndices=[],stoveVacancyQueue=[],stoveCurrentVacancy=null;
function lastSeasonWasStrong(){
 const saved=Number(state.lastSeasonWinRate);
 if(Number.isFinite(saved)&&saved>0)return saved>=.70;
 const total=(Number(state.record?.w)||0)+(Number(state.record?.l)||0);
 const winRate=total?(Number(state.record.w)||0)/total:0;
 return winRate>=.70;
}
function renderStove(){
 normalizeJCMRatings();stoveSelectedIndex=-1;stovePending=null;stoveUsedIndices=[];stoveVacancyQueue=[];stoveCurrentVacancy=null;
 holSettleCareerSeason();
 state.stoveRerollsLeft=2;
 $("stoveBudget").textContent="2회 남음";
 // Season tenure advances once, when entering the off-season.
 state.roster.forEach(p=>{if(p._tenureAdvancedSeason!==state.season){p.contractSeasons=(Number(p.contractSeasons)||0)+1;p._tenureAdvancedSeason=state.season}});
 renderContractChoices();
 renderStoveRosterAfterChange();
 let jcmButton=$("claimJCMRoster");if(jcmButton)jcmButton.remove();
 if(jcmWorldsWinStreak()>=3&&!state.jcmHiddenRosterClaimed){jcmButton=document.createElement("button");jcmButton.id="claimJCMRoster";jcmButton.type="button";jcmButton.style.cssText="width:100%;margin:0 0 12px;background:linear-gradient(100deg,#c30010,#8f0010);color:#fff";jcmButton.textContent="👑 히든 팀 자천모게이밍 5인 확정 영입";$("stoveContracts").insertAdjacentElement("beforebegin",jcmButton);jcmButton.onclick=claimJCMHiddenRoster;}
 $("stoveCandidate").innerHTML='<p class="tiny">교체할 선수를 선택하세요.</p>';
 $("stoveSpin").disabled=true;$("stoveConfirm").disabled=true;
 updateVacancyUI();
 save();show("stove");
}
function holPoachRisk(p){
 const rating=Number(p.r)||80,winRate=Number(state.lastSeasonWinRate)||0;
 const cash=Number(state.cash)||0,salary=Number(p.salary)||holCareerPrice(p).salary;
 let risk=10+Math.max(0,rating-85)*1.15+(cash<salary*4?9:0)+(winRate<.45?7:0)-(winRate>=.7?5:0);
 return Math.max(5,Math.min(38,Math.round(risk)));
}
function holPoachingTeam(p){
 const names=(state.opponentTeams||OPPONENTS[state.league]||[]).filter(n=>n!==state.club);
 const powerDb=state.season>=2027?TEAM_POWER_2027:TEAM_POWER;
 return names.sort((a,b)=>(powerDb[state.league]?.[b]||85)-(powerDb[state.league]?.[a]||85))[0]||"타 구단";
}
function renderContractChoices(){
 const due=state.roster.map((p,i)=>({...p,_i:i})).filter(p=>(Number(p.contractSeasons)||0)>=2&&((Number(p.contractSeasons)||0)-(Number(p.contractRenewedThrough)||0))>=2);
 $("stoveContracts").innerHTML=due.length?due.map(p=>{const risk=holPoachRisk(p);return `<div class="contract-row"><div><b>${p.pos} · ${p.n}</b><small>${p.contractSeasons}시즌 활동 · OVR ${p.r} · 재계약 실패 위험 ${risk}% · 연봉 협상 +8%</small></div><div class="contract-actions"><button type="button" data-renew="${p._i}">재계약 협상</button><button type="button" class="ghost" data-release="${p._i}">방출</button></div></div>`}).join(""):'<p class="tiny">이번 스토브리그 재계약 대상 선수가 없습니다.</p>';
 document.querySelectorAll("[data-renew]").forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.renew),p=state.roster[i];if(!p)return;
  const risk=holPoachRisk(p);
  if(Math.random()*100<risk){
   const team=holPoachingTeam(p);
   state.transferHistory=Array.isArray(state.transferHistory)?state.transferHistory:[];
   state.transferHistory.push({season:state.season,player:p.n,pos:p.pos,from:state.club,to:team,type:"poached",risk});
   state.poachedPlayers=Array.isArray(state.poachedPlayers)?state.poachedPlayers:[];
   state.poachedPlayers.push({season:state.season,n:p.n,pos:p.pos,team});
   stoveVacancyQueue.push(p.pos);state.roster.splice(i,1);normalizeRosterOrder();
   save();renderContractChoices();renderStoveRosterAfterChange();updateVacancyUI();
   toast(`${p.n} 선수 재계약 실패! ${team}이 영입했습니다.`);
   return;
  }
  p.contractRenewedThrough=Number(p.contractSeasons)||0;
  p.contractRenewals=(p.contractRenewals||0)+1;
  p.salary=Math.round((Number(p.salary)||HOL_TIER_SALARY[holTier(p.r)]||1)*1.08*10)/10;
  p._tenureAdvancedSeason=state.season;
  state.transferHistory=Array.isArray(state.transferHistory)?state.transferHistory:[];
  state.transferHistory.push({season:state.season,player:p.n,pos:p.pos,from:state.club,to:state.club,type:"renewed",salary:p.salary});
  save();renderContractChoices();renderStoveRosterAfterChange();toast(`${p.n} 선수와 재계약 성공 · 연봉 8% 인상`);
 });
 document.querySelectorAll("[data-release]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.release),p=state.roster[i];if(!p)return;stoveVacancyQueue.push(p.pos);state.roster.splice(i,1);normalizeRosterOrder();renderContractChoices();renderStoveRosterAfterChange();updateVacancyUI();save();toast(`${p.n} 선수가 방출되어 ${p.pos} 자리가 비었습니다.`)});
}
function updateVacancyUI(){
 const el=$("stoveVacancies");if(!el)return;
 el.innerHTML=stoveVacancyQueue.length
  ?'<div class="vacancy-box"><b>빈 포지션 · '+stoveVacancyQueue.join(" · ")+'</b><p class="tiny">영입 시장에서 해당 포지션의 선수를 영입하거나 아카데미 선수를 콜업하세요.</p></div>'
  :"";
 syncStoveProgressAction();
}
function spinVacancy(){
 if(!stoveVacancyQueue.length||stovePending)return;
 stoveCurrentVacancy=stoveVacancyQueue[0];
 const pos=stoveCurrentVacancy,pool=availableFor(pos);
 if(!pool.length){toast(`${pos} 포지션에 영입 가능한 선수가 없습니다.`);return}
 const boost=lastSeasonWasStrong(),target=weightedRoulettePick(pool,boost);
 let ticks=0;$("stoveCandidate").innerHTML='<div class="stove-result"><span class="eyebrow">STOVE ROULETTE</span><div class="stove-reel-pair"><div class="stove-reel"><small>TEAM</small><b id="stoveTeamReel">—</b></div><div class="stove-reel"><small>YEAR</small><b id="stoveYearReel">—</b></div></div><h2>선수 추첨 중…</h2><p class="tiny">소속팀과 시즌이 동시에 추첨됩니다.</p></div>';
 const iv=setInterval(()=>{
  const p=weightedRoulettePick(pool,boost);
  const team=$("stoveTeamReel"),year=$("stoveYearReel");
  if(team)team.textContent=p.team||"TEAM";
  if(year)year.textContent=`${p.season||2026}`;
  if(++ticks>=30){
   clearInterval(iv);
   stovePending={...target,pos,contractSeasons:0,stats:{games:0,w:0,l:0,k:0,d:0,a:0,mvp:0,rating:0}};
   if(target.hiddenTeam)window.showJCMReveal?.();
   $("stoveCandidate").innerHTML=`<div class="stove-result"><span class="eyebrow">NEW SIGNING</span><div class="stove-reel-pair"><div class="stove-reel locked"><small>TEAM</small><b>${target.team}</b></div><div class="stove-reel locked"><small>YEAR</small><b>${target.season||2026}</b></div></div><h2>${target.n}</h2><p>OVR ${target.r}</p><p class="tiny">${boost?"지난 시즌 승률 70% 이상 · OVR 95+ 선수 확률 2배":"기본 영입 확률 적용"}</p></div>`;
   $("stoveConfirm").disabled=false;$("stoveSpin").disabled=true;
  }
 },85);
}
function confirmVacancy(){
 if(!stovePending||!stoveCurrentVacancy)return;
 const pos=stoveCurrentVacancy;
 state.roster.push({...stovePending,pos});normalizeRosterOrder();
 stoveVacancyQueue.shift();stovePending=null;stoveCurrentVacancy=null;
 save();renderContractChoices();renderStoveRosterAfterChange();updateVacancyUI();
 $("stoveCandidate").innerHTML='<p class="tiny">빈 포지션을 보충했습니다. 다음 빈 자리가 있다면 계속 진행하세요.</p>';
 $("stoveConfirm").disabled=true;toast(`${pos} 포지션 영입 완료`);
}
function spinStove(){
 if(stoveSelectedIndex<0||!state.stoveRerollsLeft||stovePending)return;
 const old=state.roster[stoveSelectedIndex],pos=old.pos;
 const saved=state.roster;state.roster=saved.filter((p,i)=>i!==stoveSelectedIndex);
 const pool=availableFor(pos);state.roster=saved;
 if(!pool.length){toast("해당 포지션에 영입 가능한 선수가 없습니다.");return}
 const boost=lastSeasonWasStrong(),target=weightedRoulettePick(pool,boost);
 state.stoveRerollsLeft--;$("stoveBudget").textContent=`${state.stoveRerollsLeft}회 남음`;
 let ticks=0;$("stoveSpin").disabled=true;
 $("stoveCandidate").innerHTML='<div class="stove-result"><span class="eyebrow">STOVE ROULETTE</span><div class="stove-reel-pair"><div class="stove-reel"><small>TEAM</small><b id="stoveTeamReel">—</b></div><div class="stove-reel"><small>YEAR</small><b id="stoveYearReel">—</b></div></div><h2>영입 후보 추첨 중…</h2><p class="tiny">소속팀과 시즌이 동시에 추첨됩니다.</p></div>';
 const iv=setInterval(()=>{
  const p=weightedRoulettePick(pool,boost);
  const team=$("stoveTeamReel"),year=$("stoveYearReel");
  if(team)team.textContent=p.team||"TEAM";
  if(year)year.textContent=`${p.season||2026}`;
  if(++ticks>=30){
   clearInterval(iv);
   stovePending={...target,pos,contractSeasons:0,stats:{games:0,w:0,l:0,k:0,d:0,a:0,mvp:0,rating:0}};
   if(target.hiddenTeam)window.showJCMReveal?.();
   $("stoveCandidate").innerHTML=`<div class="stove-result"><span class="eyebrow">NEW CANDIDATE</span><div class="stove-reel-pair"><div class="stove-reel locked"><small>TEAM</small><b>${target.team}</b></div><div class="stove-reel locked"><small>YEAR</small><b>${target.season||2026}</b></div></div><h2>${target.n}</h2><p>OVR ${target.r}</p><p class="tiny">${boost?"지난 시즌 승률 70% 이상 · OVR 95+ 선수 확률 2배":"일반 영입 확률"}</p><small>기존 선수: ${old.n}</small></div>`;
   $("stoveConfirm").disabled=false;save();
  }
 },85);
}
function confirmStovePlayer(){
 if(!stovePending||stoveSelectedIndex<0)return;
 const pos=state.roster[stoveSelectedIndex].pos;
 state.roster[stoveSelectedIndex]={...stovePending,pos};
 stoveUsedIndices.push(stoveSelectedIndex);stovePending=null;
 save();renderStoveRosterAfterChange();renderContractChoices();
 toast("선수 교체가 확정됐습니다.");
}
function normalizeJCMRatings(){
 const names=new Set(JCM_ROSTER.map(x=>x.n));
 for(const pos of POS){for(const p of (PLAYERS[pos]||[])){if(p.team===JCM_TEAM||p.currentTeam===JCM_TEAM||names.has(p.n)){p.r=98;p.hiddenTeam=true;p.abilities={...(p.abilities||{}),laning:98,mechanics:98,teamfight:98,macro:98,consistency:98,championPool:98};if(p.stats&&("laning" in p.stats||"mechanics" in p.stats))p.stats={...p.stats,laning:98,mechanics:98,teamfight:98,macro:98,consistency:98,championPool:98};}}}
 for(const p of (state?.roster||[])){if(!p.career&&(p.team===JCM_TEAM||p.currentTeam===JCM_TEAM||names.has(p.n))){p.r=98;p.hiddenTeam=true;p.abilities={...(p.abilities||{}),laning:98,mechanics:98,teamfight:98,macro:98,consistency:98,championPool:98};}}
}
function renderStoveRosterAfterChange(){
 normalizeJCMRatings();
 $("stoveRoster").innerHTML=state.roster.map((p,i)=>`<button type="button" class="stove-player ${stoveUsedIndices.includes(i)?"used":""}" data-stove-index="${i}" ${stoveUsedIndices.includes(i)?"disabled":""}><span><b>${p.pos} · ${p.n}</b><small>OVR ${p.r} · ${p.team||p.currentTeam||"소속 미상"} · ${p.career?.age||"—"}세 · ${p.contractSeasons||0}시즌</small></span><strong>${stoveUsedIndices.includes(i)?"교체 완료":"선택"}</strong></button>`).join("");
 document.querySelectorAll("[data-stove-index]").forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.stoveIndex);if(stoveUsedIndices.includes(i))return;
  stoveSelectedIndex=i;stovePending=null;
  document.querySelectorAll(".stove-player").forEach(x=>x.classList.toggle("active",Number(x.dataset.stoveIndex)===i));
  holRenderPositionCandidates(i);
  $("stoveSpin").disabled=(state.stoveRerollsLeft||0)<=0;$("stoveConfirm").disabled=true;
 });
 $("stoveSpin").disabled=stoveSelectedIndex<0||(state.stoveRerollsLeft||0)<=0;
 $("stoveConfirm").disabled=true;
}
function completeStove(){
 normalizeRosterOrder();
 if(stoveVacancyQueue.length){toast("빈 포지션을 먼저 채워주세요.");return}
 // Players who reached their two-season renewal deadline and were not renewed are released automatically.
 const expired=state.roster.filter(p=>(Number(p.contractSeasons)||0)>=2&&((Number(p.contractSeasons)||0)-(Number(p.contractRenewedThrough)||0))>=2);
 if(expired.length){
  expired.forEach(p=>stoveVacancyQueue.push(p.pos));
  const names=expired.map(p=>p.n);
  state.roster=state.roster.filter(p=>!expired.includes(p));
  save();renderContractChoices();renderStoveRosterAfterChange();updateVacancyUI();
  $("stoveCandidate").innerHTML=`<div class="stove-result"><span class="eyebrow">CONTRACT EXPIRED</span><h2>재계약 만료 선수 자동 방출</h2><p>${names.join(" · ")}</p><p class="tiny">2시즌 내 재계약하지 않은 선수는 자동 방출되었습니다. 빈 포지션을 룰렛으로 보충하세요.</p></div>`;
  toast(`재계약 만료 선수 ${expired.length}명이 자동 방출됐습니다.`);
  return;
 }
 if(state.roster.length!==5){toast("주전 5명을 모두 구성해야 새 시즌을 시작할 수 있습니다.");return}
 state.season++;state.phase=0;state.round=0;state.record={w:0,l:0};state.results=[];state.summaries=[];state.playoffs={};state.intl=null;state.seasonQualification={};initLeagueTable();
 state.roster.forEach(p=>p.stats={games:0,w:0,l:0,k:0,d:0,a:0,mvp:0,rating:0});
 state.finished=false;delete state.stoveRerollsLeft;save();renderDashboard();show("dashboard");
}

function rebuildSeasonRatingTotals(){if(!state?.roster||!Array.isArray(state.results))return;const totals={};for(const result of state.results){for(const row of (result.playerRows||[])){const name=row.p?.n||row.p?.name;if(!name)continue;if(!totals[name])totals[name]={games:0,rating:0};const games=Math.max(1,Number(row.games)||1);totals[name].games+=games;totals[name].rating+=(Number(row.rating)||0)*games;}}for(const player of state.roster){const total=totals[player.n];if(total&&total.games>0){player.stats=player.stats||{};player.stats.games=total.games;player.stats.rating=total.rating;}}}
function finishSeason(){rebuildSeasonRatingTotals();const wins=state.record.w,loss=state.record.l;state.lastSeasonWinRate=(wins+loss)?wins/(wins+loss):0;const champ= wins/(wins+loss||1)>.62;state.seasonResult=champ?"우승 경쟁 성공":"시즌 종료";state.awards=[...state.roster].sort((a,b)=>(b.stats.rating/(b.stats.games||1))-(a.stats.rating/(a.stats.games||1)));$("reportContent").innerHTML=`<div class="season-report"><div class="eyebrow">${state.season} · ${state.league}</div><h2>${state.club}</h2><div class="season-card-actions"><button type="button" class="season-card-save" id="saveSeasonCard">📸 시즌 카드 이미지 저장</button><button type="button" class="season-card-share" id="shareSeasonCard">↗️ 공유하기</button></div><div class="report-trophy-strip">${(state.summaries||[]).filter(x=>x.place===1&&((x.kind!=="regular"&&(x.name||"").includes("플레이오프"))||x.ph===1||x.ph===3)).map(x=>`<div class="report-trophy-item">${trophyImgMarkupForSummary(x)}<span>${x.name}<br><b>CHAMPION</b></span></div>`).join("")||"🏆 아직 우승 기록이 없습니다."}</div><div class="result-score" style="font-size:30px">${state.record.w}승 ${state.record.l}패</div><p class="tiny">${state.seasonResult} · 총 ${state.results.length}경기</p><p class="tiny">선수 OVR은 우승 여부만이 아니라 해당 시즌의 출전 표본, 개인 평점, 대회 성적과 역할 기여도를 함께 반영합니다.</p><div class="subhead">시즌 베스트 플레이어</div>${state.awards.map((p,i)=>`<div class="record-row"><span>${i===0?"★ ":""}${p.pos} · <strong>${p.n}</strong></span><span>${p.stats.games? (p.stats.rating/p.stats.games).toFixed(2):"—"} 평점 · ${p.stats.mvp} MVP</span></div>`).join("")}</div>`;$("saveSeasonCard").onclick=()=>saveSeasonResultCard(false);$("shareSeasonCard").onclick=()=>saveSeasonResultCard(true);show("report")}
function financeTrendSvg(rows){
 const data=rows.length?rows:[{type:"income",amount:Number(state.seasonIncome)||90},{type:"expense",amount:state.roster.reduce((sum,p)=>sum+Number(p.salary||1),0)},{type:"expense",amount:8}];
 let income=0,expense=0;const points=[{income,expense}];
 data.forEach(item=>{if(item.type==="income")income+=Number(item.amount)||0;else expense+=Number(item.amount)||0;points.push({income,expense})});
 const max=Math.max(10,...points.map(x=>Math.max(x.income,x.expense)))*1.12;
 const x=i=>36+i*(568/Math.max(1,points.length-1));const y=v=>136-(v/max)*112;
 const line=key=>points.map((p,i)=>`${x(i)},${y(p[key])}`).join(" ");
 const grids=[0,.5,1].map(f=>`<line x1="36" y1="${y(max*f)}" x2="604" y2="${y(max*f)}" stroke="#E8EBEF" stroke-width="1"/><text x="30" y="${y(max*f)-4}" text-anchor="end" fill="#858C96" font-size="10">${(max*f).toFixed(0)}</text>`).join("");
 return `<div class="finance-trend-legend"><span><i class="income-dot"></i>수입 누계</span><span><i class="expense-dot"></i>지출 누계</span><small>억 원 · 최근 ${rows.length||"예상"}개 기록</small></div><svg class="finance-trend-svg" viewBox="0 0 640 164" role="img" aria-label="수입 누계 초록선, 지출 누계 빨간선 그래프">${grids}<polyline points="${line("income")}" fill="none" stroke="#1B9A59" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${line("expense")}" fill="none" stroke="#D64545" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${points.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.income)}" r="3" fill="#1B9A59"/><circle cx="${x(i)}" cy="${y(p.expense)}" r="3" fill="#D64545"/>`).join("")}</svg>`;
}
function openDock(tab){applyTeamTheme();const overlay=$("dockOverlay"),title=$("dockTitle"),body=$("dockBody");
 if(tab==="prepare"){
  title.textContent="경기 준비";
  ensureDraftNotes();
  const tactics=state.tactics||{macro:"balanced",jungle:"balanced",combat:"teamfight"};
  const championSource=(Array.isArray(DRAFT_CHAMPIONS)&&DRAFT_CHAMPIONS.length)?DRAFT_CHAMPIONS:[];
  const prepDraft={champions:championSource};
  const TAC=[
   {key:"macro",label:"운영 방향성",opts:[["balanced","균형 운영","상황에 맞춰 무난하게"],["early","초반 주도권","빠른 조합일수록 초반 이득"],["late","후반 성장","후반 조합일수록 후반 이득"]]},
   {key:"jungle",label:"정글 동선",opts:[["balanced","균형 동선","고르게 관리"],["top","탑 집중","라인 우세 시 갱 이득"],["mid","미드 집중","라인 우세 시 갱 이득"],["bot","바텀 집중","라인 우세 시 갱 이득"]]},
   {key:"combat",label:"교전 방식",opts:[["teamfight","한타 중심","대규모 한타 · 앞라인 조합"],["aggressive","적극적 교전","교전 빈도 ↑ · 돌진 조합"],["pick","끊어먹기","소규모 교전 · 픽 조합"],["avoid","교전 회피","교전 빈도 ↓ · 포킹 조합"]]}
  ];
  const cur={macro:tactics.macro||"balanced",jungle:tactics.jungle||"balanced",combat:tactics.combat||"teamfight"};
  body.innerHTML=`<div class="hol-prep">
   <header class="hol-prep-top"><div><div class="hol-prep-kicker">PRE-MATCH</div><h3>기본 전술 · 밴픽 노트</h3><p>설정한 전술은 매 경기 자동 적용되고, 밴픽 노트는 자동 밴픽에 반영됩니다.</p></div></header>
   <div class="hol-prep-grid">
    <section class="hol-prep-box hol-prep-tactics"><div class="hol-prep-box-head"><b>기본 전술</b><small id="prepTacticSaved">선택 즉시 저장</small></div>
     ${TAC.map(g=>`<div class="hol-prep-group" role="radiogroup" aria-label="${g.label}"><div class="hol-prep-label">${g.label}</div><div class="hol-prep-opts n${g.opts.length}">${g.opts.map(o=>`<button type="button" role="radio" data-tac-key="${g.key}" data-tac-val="${o[0]}" aria-checked="${cur[g.key]===o[0]}"><b>${o[1]}</b><small>${o[2]}</small></button>`).join("")}</div></div>`).join("")}
    </section>
    <section class="hol-prep-box hol-prep-notes">${championSource.length?draftNoteMarkup(prepDraft):'<section class="draft-note-panel"><div class="draft-note-head"><div><b>밴픽 노트</b><small>챔피언 데이터를 불러오는 중입니다. 잠시 후 다시 열어주세요.</small></div></div></section>'}</section>
   </div>
  </div>`;
  body.querySelectorAll("[data-tac-key]").forEach(btn=>btn.onclick=()=>{
   const k=btn.dataset.tacKey,v=btn.dataset.tacVal;if(cur[k]===v)return;cur[k]=v;
   body.querySelectorAll(`[data-tac-key="${k}"]`).forEach(x=>x.setAttribute("aria-checked",String(x===btn)));
   state.tactics={macro:cur.macro,jungle:cur.jungle,combat:cur.combat};save();
   const sv=$("prepTacticSaved");if(sv){sv.textContent="저장됨 ✓";sv.classList.add("on");clearTimeout(sv._t);sv._t=setTimeout(()=>{sv.textContent="선택 즉시 저장";sv.classList.remove("on")},1600)}
  });
  if(championSource.length)bindDraftNotes(prepDraft);
 }
 else if(tab==="achievements"){renderAchievements()}
 else if(tab==="finance"){
  title.textContent="구단 재정";
  holEnsureEconomy();
  const ledger=Array.isArray(state.financeLedger)?state.financeLedger:[];
  const income=ledger.filter(x=>x.type==="income").reduce((s,x)=>s+Number(x.amount||0),0);
  const expense=ledger.filter(x=>x.type==="expense").reduce((s,x)=>s+Number(x.amount||0),0);
  const payroll=(state.roster||[]).reduce((s,p)=>s+Number(p.salary||HOL_TIER_SALARY[holTier(p.r)]||1),0);
  const recent=ledger.slice(-15);
  const operating=ledger.filter(x=>x.category==="operating").reduce((sum,x)=>sum+Number(x.amount||0),0);const operatingSummary=operating?`누적 ${operating.toFixed(1)}억`:`예상 ${HOL_SEASON_FIXED_COST.toFixed(1)}억 / 시즌`;
  const chartRows=recent.length?recent:[{type:"income",amount:Number(state.seasonIncome)||90,label:"기본 시즌 수입"},{type:"expense",amount:payroll,label:"예상 선수단 연봉"},{type:"expense",amount:HOL_SEASON_FIXED_COST,label:"예상 구단 운영비",category:"operating"}];
  body.innerHTML=`<section class="hol-finance-panel"><h3>이번 시즌 자금 계획</h3>${holOutlookMarkup()}</section>
   <section class="hol-finance-panel"><h3>수입 · 지출 누계</h3><div class="hol-finance-kpis"><div><small>누적 수입</small><b class="fin-income">+${income.toFixed(1)}억</b></div><div><small>누적 지출</small><b class="fin-expense">-${expense.toFixed(1)}억</b></div><div><small>순현금 흐름</small><b>${(income-expense)>=0?"+":""}${(income-expense).toFixed(1)}억</b></div></div>
   <div class="hol-finance-chart"><div class="fin-chart-title">시즌별 수입 · 지출 · 가용 금액</div>${holFinanceSeasonSvg(ledger)}</div><div class="operating-cost-summary"><b>구단 운영비</b><span>시설 · 코칭스태프 · 선수 케어 등 <strong>${operatingSummary}</strong></span><small>시즌 전환 시 ${HOL_OPERATING_COSTS.map(x=>`${x.label} ${x.amount}억`).join(", ")}을 지출 내역에 반영합니다.</small></div></section>
   <section class="hol-finance-panel"><h3>수입 · 지출 내역</h3>${recent.slice().reverse().map(x=>`<div class="hol-finance-entry"><span><b>${fmSafeText(x.label||"거래")}</b><small>${fmSafeText(x.date||"시즌 "+state.season)}</small></span><strong class="${x.type==="income"?"fin-income":"fin-expense"}">${x.type==="income"?"+":"−"}${Number(x.amount||0).toFixed(1)}억</strong></div>`).join("")||'<p class="tiny">거래 내역이 없습니다.</p>'}</section>
   <p class="tiny">금액 단위는 억 원입니다. 시즌 운영비에는 전기세·시설 임대료·선수단 식비와 코칭스태프 인건비·선수 케어·스크림·원정 경비가 포함되며 지출 내역에서 항목별로 확인할 수 있습니다.</p>`;
  holRenderCareerFinance(body);
 }
 else if(tab==="roster"){title.textContent="선수단";const palette=TEAM_COLORS.find(c=>c.id===state.teamColor)||TEAM_COLORS[0];const accent=palette.accent,accentInk=palette.accentInk||"#FFFFFF";body.innerHTML=`<div class="user-club-profile"><div class="user-club-identity"><div class="user-club-logo"><img src="${CUSTOM_USER_TEAM_LOGO}" alt="구단 로고" loading="lazy" decoding="async"></div><div class="user-club-meta"><strong>${state.club}</strong><small>${state.season} SEASON · ${state.league}</small><span>MY TEAM</span></div></div><div class="user-club-actions"><button type="button" id="changeTeamLogo" class="subtle">사진 변경하기</button><button type="button" id="restoreTeamLogo" class="ghost">기본 로고 복원</button><input id="teamLogoFile" type="file" accept="image/png,image/jpeg" hidden><small>PNG·JPG · 원본 최대 10MB · 자동 최적화 후 저장</small></div></div><div class="roster" style="grid-template-columns:repeat(2,minmax(0,1fr))">${state.roster.map(p=>`<div class="player-card" data-player-pos="${p.pos}" role="button" tabindex="0" style="--roster-accent:${accent};--roster-ink:${accentInk}"><div class="pos">${p.pos}</div><div class="avatar">${playerAvatarMarkup(p)}</div><div class="name">${p.n}</div><div class="club">${p.season||2027} 시즌 · ${p.seasonTeam||p.team}</div><div class="ovr">${p.r} OVR</div></div>`).join("")}</div><p class="tiny">주전 5인 체제 · 후보 선수 없음</p>`;holRenderTrainingFocus(body);body.insertAdjacentHTML("beforeend",holTeamChemistryMarkup());bindTeamLogoControls()}
 else if(tab==="standings"){title.textContent="리그 순위";if(!state.leagueTable){initLeagueTable();save()}const teams=state.leagueTable.slice().sort(compareLeagueTeams);body.innerHTML=teams.map((t,i)=>`<div class="record-row standings-team-row"><span class="standings-team-identity"><span class="standings-rank">${i+1}.</span>${teamBadgeMarkup(t.n)}<span class="standings-team-copy"><strong>${t.n}</strong> ${t.n===state.club?'<span class="pill">MY TEAM</span>':''}<br><small>${t.played}경기 진행</small></span></span><span>${t.w}승 ${t.l}패</span></div>`).join("")+`<p class="tiny">각 팀의 성적은 같은 경기 주차 기준으로 반영됩니다.</p>`}
 else if(tab==="league"){title.textContent="리그별 팀 & 로스터";const leagueKeys=LEAGUES.map(x=>x.id);const selected=window.viewLeague||state.league;const teams=OPPONENTS[selected]||[];const rosters=(state.season>=2027?(ROSTERS_BY_LEAGUE_2027[selected]||ROSTERS_BY_LEAGUE[selected]):ROSTERS_BY_LEAGUE[selected])||{};const picked=teams.includes(window.viewTeam)?window.viewTeam:(teams[0]||"");body.innerHTML=`<div class="subhead" style="margin-top:2px">리그 선택</div><div class="team-select league-select-grid">${leagueKeys.map(l=>`<button type="button" class="${selected===l?"active":""}" data-view-league="${l}" aria-pressed="${selected===l}">${leagueLogoMarkup(l)}<strong>${l}</strong><span class="choice-check">✓</span></button>`).join("")}</div><div class="team-current"><span>선택된 리그</span><strong>${selected} ${selected===state.league?"· 내 리그":""}</strong></div><div class="subhead">팀 선택</div><div class="team-select">${teams.map(t=>`<button type="button" class="team-select-card ${picked===t?"active":""}" data-view-team="${t}" aria-pressed="${picked===t}">${teamBadgeMarkup(t)}<strong>${t}</strong><span class="choice-check">✓</span></button>`).join("")}</div><div class="team-current"><span>현재 선택 팀</span><strong>${picked||"팀 선택"}</strong></div><div class="subhead">${picked} · ${selected} ${state.season} 시즌 · 예상 로스터</div>${(rosters[picked]||["로스터 정보 없음"]).map((n,i)=>`<div class="team-roster-line team-roster-face-row">${n!=="미정"&&n!=="공석"?leaguePlayerPortraitMarkup(n,POS[i],picked,state.season):`<span class="league-player-face">?</span>`}<span>${POS[i]||""} · ${n==="미정"||n==="공석"?"선수 미정":n}</span><b>${((ROSTER_STATUS_2027_BY_LEAGUE[selected]||{})[picked]||[])[i]||((selected==="LCK"&&state.season>=2027?(ROSTER_STATUS_2027[picked]||[])[i]:null))||"기존 데이터"}</b></div>`).join("")}<p class="tiny">2027 로스터는 2026년 11월 28일 기준 공개된 구단 발표·계약 유지·언론 보도·예상 후보를 구분해 표시합니다. ‘예상’ 및 ‘발표 대기’는 확정 계약이 아닙니다.</p>`;body.querySelectorAll("[data-view-league]").forEach(b=>b.onclick=()=>{if(b.dataset.viewLeague===window.viewLeague)return;window.viewLeague=b.dataset.viewLeague;window.viewTeam=(OPPONENTS[window.viewLeague]||[])[0];openDock("league")});body.querySelectorAll("[data-view-team]").forEach(b=>b.onclick=()=>{if(b.dataset.viewTeam===picked)return;window.viewLeague=selected;window.viewTeam=b.dataset.viewTeam;openDock("league")})}
 else{title.textContent="기록실";const table=(state.leagueTable||[]).slice().sort(compareLeagueTeams);const rosterNames=Object.entries((state.season>=2027&&state.league==="LCK"?ROSTERS_2027:ROSTERS_BY_LEAGUE[state.league])||{});body.innerHTML=`<div class="stat-grid"><div class="stat"><b>${state.results.length}</b><span>우리 팀 경기</span></div><div class="stat"><b>${state.record.w}</b><span>승리</span></div><div class="stat"><b>${state.record.l}</b><span>패배</span></div></div><div class="subhead">리그 팀 성적</div>${table.map(t=>`<div class="record-row"><span><strong>${t.n}</strong><br><small>${t.played}경기</small></span><span>${t.w}승 ${t.l}패</span></div>`).join("")}<div class="subhead" style="margin-top:15px">타 구단 선수단 및 시즌 기록</div>${rosterNames.map(([team,names])=>`<div class="record-row"><span><strong>${team}</strong><br><small>${names.join(" · ")}</small></span><span>${(state.leagueTable.find(t=>t.n===team)?.played)||0}경기</span></div>`).join("")}<div class="subhead" style="margin-top:15px">우리 팀 선수 누적 기록</div>${state.roster.map(p=>`<div class="record-row"><span><strong>${p.pos} ${p.n}</strong><br><small>${p.stats.games}경기 · ${p.stats.mvp} MVP</small></span><span>${p.stats.k}/${p.stats.d}/${p.stats.a}<br><small>평균 ${(p.stats.rating/(p.stats.games||1)).toFixed(2)}</small></span></div>`).join("")}<p class="tiny">타 구단은 경기 시뮬레이션으로 집계된 팀 성적과 등록 로스터를 표시합니다. 타 구단 개인 KDA는 실제 공식 통계가 아닌 관계로 임의 생성하지 않습니다.</p>`}
 overlay.classList.remove("hidden")}
async function resetAll(){if(!await holConfirm("현재 커리어를 종료하고 새 게임을 시작할까요?"))return;localStorage.removeItem("legendEsportsCareer");state=null;$("spinBtn").classList.remove("hidden");const old=$("enterSeason");if(old)old.remove();show("landing")}
$("newCareer").onclick=beginSetup;$("chooseExistingTeam").onclick=beginArchiveSelection;$("archiveYear").onchange=()=>{archiveTeam=null;renderArchive()};$("archiveBack").onclick=()=>show("setup");$("archiveYear").onchange=()=>{archiveTeam=null;renderArchive()};$("archiveStart").onclick=startSelectedTeam;$("tacticBack").onclick=()=>show("dashboard");$("tacticConfirm").onclick=confirmPreMatchTactics;$("continueCareer").onclick=()=>{const raw=localStorage.getItem("legendEsportsCareer");if(!raw){toast("저장된 커리어가 없습니다.");return}try{state=JSON.parse(raw);if(Array.isArray(state.roster)){state.roster=state.roster.map(p=>{if(p.career)return p;const latest=(PLAYERS[p.pos]||[]).find(x=>x.n===p.n&&(x.season||2026)===(p.season||2026));return latest?{...p,id:latest.id,team:latest.team,currentTeam:latest.currentTeam||latest.team,seasonTeam:latest.seasonTeam||latest.team,achievementTeam:latest.achievementTeam||latest.team,ach:latest.ach,r:latest.r,stats:{...latest.stats},ovrModelVersion:34,seasonBalanceVersion:34,nextSeasonTeam:latest.nextSeasonTeam}:p})}normalizeRosterOrder();if(state.rerollsLeft==null)state.rerollsLeft=2;state.roster.forEach(p=>{if(p.contractSeasons==null)p.contractSeasons=0});if(!state.teamColor)state.teamColor=TEAM_COLORS[0].id;if(!state.opponentTeams){state.opponentTeams=(OPPONENTS[state.league]||OPPONENTS.LCK).slice();if(state.opponentTeams.length>=10)state.opponentTeams.splice(Math.floor(Math.random()*state.opponentTeams.length),1)}if(!state.leagueTable){initLeagueTable();state.record={w:0,l:0};state.round=0;state.phase=0;state.results=[];save();}holInitCareerRoster();
 if(state.stoveActive)renderStove();else if(state.finished)finishSeason();
 else if(state.careerMode==="customTeam"&&!state.brandingComplete&&state.roster.length===5)holBrandScreenV519("custom");
 else if(state.roster.length<5)startRecruit();else{renderDashboard();show("dashboard")}}catch(e){toast("저장 데이터를 불러오지 못했습니다.")}};$("shareGame").onclick=async()=>{
 const pageUrl=window.location.href;
 if(!/^https?:$/.test(window.location.protocol)){
  holAlert("현재 게임은 기기 안의 HTML 파일로 실행 중이라 다른 사람에게 전달해도 바로 열리는 공개 주소가 없습니다.\n\n먼저 GitHub Pages 등에 게임을 공개 배포하면 이 버튼으로 누구나 플레이할 수 있는 링크를 공유할 수 있습니다.");
  return;
 }
 const shareData={title:"HALL OF LEGENDS",text:"나만의 프로게임단을 창단하고 전설들과 함께 시즌을 완주해 보세요!",url:pageUrl};
 try{
  if(navigator.share){await navigator.share(shareData)}
  else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(pageUrl);toast("게임 링크를 복사했습니다.")}
  else{holPrompt("아래 링크를 복사해 공유하세요.",pageUrl)}
 }catch(err){
  if(err?.name!=="AbortError"){
   try{await navigator.clipboard.writeText(pageUrl);toast("게임 링크를 복사했습니다.")}
   catch(_){holPrompt("아래 링크를 복사해 공유하세요.",pageUrl)}
  }
 }
};
$("rulesBtn").onclick=()=>holAlert("1. 구단 이름과 지역 리그, 상징 컬러를 선택합니다.\n2. 각 포지션은 기본 1회 추첨하며, 팀 전체에 추가 재추첨 기회 2회가 주어집니다.\n3. OVR 95 이상은 매우 희귀하며 특별한 전설 연출이 표시됩니다.\n4. 스프링 → MSI → 서머 → 월즈 → 시즌 결산 순서로 진행합니다.\n5. 선수의 소속팀은 해당 선수 버전의 시즌 기준이며, 다음 시즌 이적 정보와 분리됩니다.\n6. 하단 리그 탭에서 각 지역 팀의 로스터를 확인하고, 기록실에서 리그 전체 팀 성적을 볼 수 있습니다.\n7. 경기는 팀 전력, 컨디션, 밴픽과 경기 흐름을 포함해 자동 시뮬레이션됩니다.\n8. 인게임은 극초반 설계, 첫 귀환 전 라인전, 유충·첫 드래곤, 14분 전 라인전, 14분 이후 사이드 운영, 오브젝트 운영의 6단계로 나뉘며 선수별 단계 능력치가 경기 결과와 흐름에 반영됩니다.");$("backLanding").onclick=()=>show("landing");$("createClub").onclick=createClub;$("spinBtn").onclick=spin;$("confirmPlayer").onclick=confirmPlayer;$("playMatch").onclick=()=>{if(state.phase>=4){finishSeason();return}beginDraft()};
$("viewSum").onclick=showSummaryList;
$("quickMatch").onclick=()=>{if(matchBusy||state.phase>=4)return;const btn=$("quickMatch"),label=btn.textContent;matchBusy=true;btn.disabled=true;btn.textContent="⏳ 밴픽·경기 계산 중...";setTimeout(()=>{let m=null,r=null;try{m=makeMatch();state.currentDraft=null;try{state.currentDraft=holQuickAutoDraft(m)}catch(e){console.warn("빠른 경기 자동 밴픽 실패",e);state.currentDraft=null}r=simulateMatch(m)}catch(e){console.error(e);toast("경기 계산 중 오류가 발생했습니다.")}finally{matchBusy=false;btn.disabled=false;btn.textContent=label}if(!r)return;try{$("matchOverlay").classList.remove("hidden");$("matchModalTitle").textContent=m.label;showMatchResult(m,r)}catch(e){console.error(e);toast("경기 계산 중 오류가 발생했습니다.")}},30)};
$("quickSeason").onclick=async()=>{if(matchBusy||state.phase>=4)return;if(!await holConfirm("남은 경기를 모두 자동 진행하고 시즌 결과를 볼까요?"))return;quickMode=true;try{let g=0;while(state.phase<4&&g++<80){const m=makeMatch();state.currentDraft=null;applyMatchResult(simulateMatch(m))}}catch(e){console.error("Quick season simulation error",e);if(state&&(state.phase>=4||state.finished)){state.phase=4;state.finished=true;finishSeason()}else toast(`자동 시즌 진행 오류: ${String(e?.message||e).slice(0,100)}`)}finally{quickMode=false}};$("closeMatch").onclick=()=>{if(!matchBusy)$("matchOverlay").classList.add("hidden")};$("closeDock").onclick=()=>$("dockOverlay").classList.add("hidden");document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));if(b.dataset.tab==="home"){document.getElementById("dockOverlay")?.classList.add("hidden");renderDashboard();show("dashboard");return}openDock(b.dataset.tab)});$("newSeason").onclick=renderStove;$("newTeamCareer").onclick=resetAll;$("stoveSpin").onclick=spinStove;$("stoveConfirm").onclick=()=>stoveCurrentVacancy?confirmVacancy():confirmStovePlayer();$("finishStove").onclick=completeStove;$("cancelStove").onclick=()=>show("report");
// V2.0 update notice: shown on each fresh page visit; closing it reveals the landing screen.
const updateNotice=$("updateNotice");
const closeUpdateNotice=()=>{if(updateNotice)updateNotice.classList.add("hidden")};
$("closeUpdateNotice").onclick=closeUpdateNotice;
updateNotice?.addEventListener("click",e=>{if(e.target===updateNotice)closeUpdateNotice()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&updateNotice&&!updateNotice.classList.contains("hidden"))closeUpdateNotice()});
// Fresh installation always opens the sample landing screen; saved careers are loaded only on explicit Continue.
show("landing");
/* V69: Separate regular-season standings from BO5 double-elimination playoffs. */
const __v69_makeMatch = makeMatch;
const __v69_applyMatchResult = applyMatchResult;
const __v69_simulateMatch = simulateMatch;
const __v69_phaseMatches = phaseMatches;
function v69RankRows(){return [...(state.leagueTable||[])].sort(compareLeagueTeams);}
function v69StartPlayoffs(ph){
 const rows=v69RankRows();
 const po={ph, seeds:rows.slice(0,6).map(x=>x.n), eliminated:rows.slice(6).map(x=>x.n), stage:0, matches:null, champion:null, history:[]};
 state.playoffs=state.playoffs||{};state.playoffs[ph]=po;
 const order=rows.map(x=>x.n), info={};rows.forEach(x=>info[x.n]=`${x.w}승 ${x.l}패`);
 state.summaries=state.summaries||[];
 if(!state.summaries.some(x=>x.ph===ph))state.summaries.push({ph,name:PHASES[ph].name+' 정규 리그',order,info,place:order.indexOf(state.club)+1,kind:'regular'});
 return po;
}
function v69StageMatches(po){
 const s=po.seeds;
 if(po.stage===0)return [{a:s[2],b:s[3],tag:'3위 vs 4위'},{a:s[4],b:s[5],tag:'5위 vs 6위'}];
 if(po.stage===1){const m=po.history[0];return [{a:s[1],b:m[1].winner,tag:'2위 vs 5·6위 승자'}];}
 if(po.stage===2){const m0=po.history[0][0],m1=po.history[1][0];return [{a:s[0],b:m1.winner,tag:'1위 vs 승자조 승자'},{a:m0.winner,b:m1.loser,tag:'3·4위 승자 vs 2위조 패자'}];}
 if(po.stage===3){const m2=po.history[2];return [{a:m2[0].loser,b:m2[1].winner,tag:'패자조 결승 진출 결정전'}];}
 if(po.stage===4){const m2=po.history[2],m3=po.history[3];return [{a:m2[0].winner,b:m3[0].winner,tag:'GRAND FINAL'}];}
 return [];
}
function v69SimSeries(a,b){let aw=0,bw=0;while(aw<3&&bw<3){if(simWin(a,b))aw++;else bw++;}return {a,b,winner:aw===3?a:b,loser:aw===3?b:a,score:`${aw}-${bw}`,bo:5};}
function v69PrepareStage(){
 const po=state.playoffs?.[state.phase];if(!po||po.champion)return null;
 let guard=0;
 while(guard++<8){
  if(!po.matches){po.matches=v69StageMatches(po);po.matches.forEach(m=>{m.winner=null;m.loser=null;m.score='';});}
  const userMatch=po.matches.find(m=>!m.winner&&(m.a===state.club||m.b===state.club));
  for(const m of po.matches){if(!m.winner&&m!==userMatch){const r=v69SimSeries(m.a,m.b);Object.assign(m,r);}}
  if(userMatch)return userMatch;
  if(po.matches.every(m=>m.winner)){
   po.history[po.stage]=po.matches.map(m=>({...m}));
   if(po.stage===4){po.champion=po.matches[0].winner;break;}
   po.stage++;po.matches=null;continue;
  }
  break;
 }
 return null;
}
function v69FinishPlayoffs(){
 const po=state.playoffs?.[state.phase];if(!po)return;
 // Rank teams by actual elimination point in the double-elimination bracket.
 const h=po.history||[], get=(round,index)=>h[round]?.[index]||null;
 const gf=get(4,0), wbFinal=get(2,0), lbSemi=get(2,1), lbFinal=get(3,0);
 const r34=get(0,0), r56=get(0,1);
 const ordered=[po.champion,gf?.loser,lbFinal?.loser,lbSemi?.loser,r34?.loser,r56?.loser,...po.eliminated];
 const order=[...new Set(ordered.filter(Boolean))];
 po.seeds.forEach(n=>{if(!order.includes(n))order.push(n)});
 const info={};
 h.forEach((round,ri)=>round.forEach(m=>{
  const label=['1라운드','2라운드','승자조/패자조','패자조 결승','최종 결승'][ri]||'플레이오프';
  info[m.a]=`${label} · BO5 ${m.score}`;info[m.b]=`${label} · BO5 ${m.score}`;
 }));
 state.summaries=state.summaries||[];
 const oldIndex=state.summaries.findIndex(x=>x.ph===po.ph+10&&x.kind==='playoff');
 const summary={ph:po.ph+10,name:PHASES[po.ph].name+' 플레이오프',order,info,place:order.indexOf(state.club)+1,kind:'playoff',champion:po.champion,regularPlace:po.seeds.indexOf(state.club)+1};
 if(oldIndex>=0)state.summaries[oldIndex]=summary;else state.summaries.push(summary);
 holTournamentPrize(summary);
 state.seasonQualification=state.seasonQualification||{};
 if(po.ph===0){state.seasonQualification.springPlace=summary.place;state.seasonQualification.msi=summary.place<=2;}
 if(po.ph===2){const slots=holWorldsQuota()[holLeagueOfTeam(state.club)]||3;state.seasonQualification.summerPlace=summary.place;state.seasonQualification.worldsSlots=slots;state.seasonQualification.worlds=summary.place<=slots;if(!state.seasonQualification.worlds)setTimeout(()=>toast(`서머 플레이오프 ${summary.place}위: 월즈 진출권(${slots}위 안)을 놓쳤습니다.`),400);}
 const next=po.ph+1;
 if(po.ph===0&&!state.seasonQualification.msi){state.phase=2;state.round=0;initLeagueTable();}
 else if(po.ph===2&&!state.seasonQualification.worlds){state.phase=4;state.round=0;state.finished=true;finishSeason();}
 else {state.phase=next;state.round=0;if(state.phase===2)initLeagueTable();}
 save();renderDashboard();
}
phaseMatches=function(){if(state&&(state.phase===0||state.phase===2)){if(state.round<9)return 9;const po=state.playoffs?.[state.phase];return po?.champion?state.round:12;}return __v69_phaseMatches();};
makeMatch=function(){
 if(state&&(state.phase===0||state.phase===2)&&state.round>=9){const m=v69PrepareStage();if(m)return {phase:state.phase,round:state.round,opponent:m.a===state.club?m.b:m.a,label:`${PHASES[state.phase].name} 플레이오프 · ${m.tag}`,bo:5,playoff:true};}
 return __v69_makeMatch();
};
simulateMatch=function(m){
 // 국내 플레이오프(BO5)와 국제전 다전제(스위스 BO3·녹아웃 BO5) 모두 세트별 시뮬레이션.
 if(m?.playoff||(m?.bo||1)>1){
  const target=Math.floor((m.playoff?5:m.bo)/2)+1;
  // 세트마다 따로 시뮬레이션하고 결과 화면에 세트별 기록을 모두 남긴다. 밴픽이 있으면 세트마다 피어리스 자동 밴픽.
  const hadDraft=!!state.currentDraft,results=[],locked=[];let wins=0,losses=0;
  while(wins<target&&losses<target){
   const prev=results.at(-1);
   if(prev&&hadDraft){try{state.currentDraft=holQuickAutoDraft(m,{locked,side:holSeriesNextSide(prev)})||state.currentDraft}catch(e){console.warn("피어리스 자동 밴픽 실패",e)}}
   const r=__v69_simulateMatch({...m,bo:1,playoff:false});r.draft=state.currentDraft||null;
   locked.push(...holDraftChampionIds(r.draft));results.push(r);if(r.win)wins++;else losses++;
  }
  return holLiveSeriesResult(results,m);
 }
 return __v69_simulateMatch(m);
};
applyMatchResult=function(r){
 if(state&&(state.phase===0||state.phase===2)&&state.round>=9){
  matchBusy=false;state.currentDraft=null;const po=state.playoffs[state.phase];const m=v69PrepareStage();if(!m)return;
  const opp=m.a===state.club?m.b:m.a;if(r?.win&&teamPower()<=rateOf(opp)-5)state._achievementUnderdogWins=(state._achievementUnderdogWins||0)+1;Object.assign(m,{winner:r.win?state.club:opp,loser:r.win?opp:state.club,score:r.score||''});
  state.results.push({...r,phase:state.phase,playoff:true,opponent:opp});if(r.win)state.record.w++;else state.record.l++;
  applyPlayerMatchStats(r);
  po.history[po.stage]=po.matches.map(x=>({...x}));
  if(po.stage===4){po.champion=po.matches[0].winner;v69FinishPlayoffs();}
  else{po.stage++;po.matches=null;const next=v69PrepareStage();if(!next){v69FinishPlayoffs();}else{save();renderDashboard();}}
  save();renderDashboard();return;
 }
 // Regular-season games: complete nine round-robin matches, then enter playoffs at round 9.
 if(r?.win&&r.opponent&&teamPower()<=rateOf(r.opponent)-5)state._achievementUnderdogWins=(state._achievementUnderdogWins||0)+1;
 const wasRegular=state&&(state.phase===0||state.phase===2)&&state.round<9;
 if(wasRegular&&state.round===8){
  const ph=state.phase;matchBusy=false;state.currentDraft=null;state.results.push(r);if(r.win)state.record.w++;else state.record.l++;updateTable(state.club,r.win);updateTable(r.opponent,!r.win);simulateOtherLeagueMatches();
  applyPlayerMatchStats(r);
  state.round=9;v69StartPlayoffs(ph);const m=v69PrepareStage();if(!m){v69FinishPlayoffs();}save();renderDashboard();return;
 }
 __v69_applyMatchResult(r);
};

document.addEventListener("DOMContentLoaded",()=>{loadUserTeamLogo()});
/* ===== HALL OF LEGENDS 3.2 integrated systems ===== */
const HOL_TIER_FEES={"S+":120,"S":90,"A+":60,"A":45,"B":25,"C":12,"유망주":5};
const HOL_TIER_SALARY={"S+":22,"S":16,"A+":11,"A":7.5,"B":4,"C":2,"유망주":1};
// V4.0: verified historic roster additions beyond Worlds champions.
// OVRs are gameplay balance estimates; roster membership and season labels are historical references.
for(const [pos,name,team,year,r,ach] of [
 ["TOP","GoDlike","Royal Club",2013,89,"월즈 준우승"],["JUG","Lucky","Royal Club",2013,86,"월즈 준우승"],["MID","Wh1t3zZ","Royal Club",2013,89,"월즈 준우승"],["ADC","Uzi","Royal Club",2013,96,"월즈 준우승"],["SUP","Tabe","Royal Club",2013,90,"월즈 준우승"],
 ["TOP","Cola","Star Horn Royal Club",2014,88,"월즈 준우승"],["JUG","inSec","Star Horn Royal Club",2014,92,"월즈 준우승"],["MID","corn","Star Horn Royal Club",2014,88,"월즈 준우승"],["ADC","Uzi","Star Horn Royal Club",2014,97,"월즈 준우승"],["SUP","Zero","Star Horn Royal Club",2014,91,"월즈 준우승"],
 ["TOP","Khan","Longzhu Gaming",2017,95,"LCK 우승"],["JUG","Cuzz","Longzhu Gaming",2017,91,"LCK 우승"],["MID","Bdd","Longzhu Gaming",2017,94,"LCK 우승"],["ADC","PraY","Longzhu Gaming",2017,93,"LCK 우승"],["SUP","GorillA","Longzhu Gaming",2017,92,"LCK 우승"],
 ["TOP","Smeb","KT Rolster",2017,94,"LCK 준우승"],["JUG","Score","KT Rolster",2017,94,"LCK 준우승"],["MID","PawN","KT Rolster",2017,90,"LCK 준우승"],["ADC","Deft","KT Rolster",2017,95,"LCK 준우승"],["SUP","Mata","KT Rolster",2017,96,"LCK 준우승"],
 ["TOP","Wunder","G2 Esports",2019,94,"MSI 우승"],["JUG","Jankos","G2 Esports",2019,96,"MSI 우승"],["MID","Caps","G2 Esports",2019,97,"MSI 우승"],["ADC","Perkz","G2 Esports",2019,96,"MSI 우승"],["SUP","Mikyx","G2 Esports",2019,94,"MSI 우승"],
 ["TOP","Bin","Suning",2020,94,"월즈 준우승"],["JUG","SofM","Suning",2020,93,"월즈 준우승"],["MID","Angel","Suning",2020,89,"월즈 준우승"],["ADC","huanfeng","Suning",2020,92,"월즈 준우승"],["SUP","SwordArt","Suning",2020,92,"월즈 준우승"],
 ["TOP","Khan","DWG KIA",2021,94,"월즈 준우승"],["JUG","Canyon","DWG KIA",2021,98,"월즈 준우승"],["MID","ShowMaker","DWG KIA",2021,97,"월즈 준우승"],["ADC","Ghost","DWG KIA",2021,91,"월즈 준우승"],["SUP","BeryL","DWG KIA",2021,95,"월즈 준우승"],
 ["TOP","Zeus","T1",2022,93,"월즈 준우승"],["JUG","Oner","T1",2022,92,"월즈 준우승"],["MID","Faker","T1",2022,96,"월즈 준우승"],["ADC","Gumayusi","T1",2022,94,"월즈 준우승"],["SUP","Keria","T1",2022,96,"월즈 준우승"]
]){
 addHistoricSeasonCard(pos,name,team,year,r);
 const card=PLAYERS[pos].find(p=>p.n===name&&Number(p.season)===year);
 if(card){card.ach=ach;card.achievementTeam=`${team} (${year})`;card.historicalSource="historical roster";card.ovrModelVersion=40}
}

function holTier(ovr){ovr=Number(ovr)||0;return ovr>=97?"S+":ovr>=94?"S":ovr>=91?"A+":ovr>=88?"A":ovr>=84?"B":ovr>=80?"C":"유망주"}
function holPlayerTier(p){const score=Number(p?.r)||70;return score>=95?"S+":score>=92?"S":score>=89?"A+":score>=86?"A":score>=82?"B":score>=78?"C":"유망주"}
// Tournament prize money: pay once for each completed championship (including saves created before this patch).
function holTournamentPrize(summary){
 if(!state||!summary||Number(summary.place)!==1||summary.kind==="regular")return 0;
 const ph=Number(summary.ph),name=String(summary.name||"대회");
 const amount=ph===3?35:(ph===1?20:((ph===10||ph===12)?12:0));
 if(amount<=0)return 0;
 state.financeLedger=Array.isArray(state.financeLedger)?state.financeLedger:[];
 state.prizeLedgerIds=Array.isArray(state.prizeLedgerIds)?state.prizeLedgerIds:[];
 const id=`${Number(state.season)||0}|${ph}|${name}`;
 if(state.prizeLedgerIds.includes(id)||state.financeLedger.some(x=>x.prizeId===id))return 0;
 state.prizeLedgerIds.push(id);
 state.cash=(Number(state.cash)||0)+amount;
 state.transferBudget=(Number(state.transferBudget)||0)+amount;
 state.financeLedger.push({type:"income",amount,label:`${name} 우승 상금`,date:`${state.season} 시즌`,prizeId:id});
 return amount;
}
function holEnsureTournamentPrizes(){
 if(!state)return;
 let changed=false;
 (state.summaries||[]).forEach(x=>{if(holTournamentPrize(x)>0)changed=true});
 if(changed)save();
}
function holEnsureEconomy(){
 if(!state)return;
 if(!Number.isFinite(Number(state.cash)))state.cash=150;
 if(!Number.isFinite(Number(state.seasonIncome)))state.seasonIncome=90;
 if(!Number.isFinite(Number(state.transferBudget)))state.transferBudget=Math.max(0,Number(state.cash));
 holEnsureTournamentPrizes();
 state.roster=state.roster||[];
 state.roster.forEach(p=>{
  if(!Number.isFinite(Number(p.bigGame)))p.bigGame=Math.max(55,Math.min(99,Math.round(70+((Number(p.r)||80)-80)*.65)));
  if(!Number.isFinite(Number(p.salary)))p.salary=HOL_TIER_SALARY[holTier(p.r)]||1;
 });
}
function holMarketCandidates(){
 const used=new Set(state.roster.map(holCareerKey)), tracked=holCareerState().players;
 const unique=new Map();
 for(const pos of POS){
  for(const p of PLAYERS[pos]||[]){
   const name=holCareerKey(p);
   if(!name||used.has(name)||Object.hasOwn(tracked,name)||p.hiddenTeam||p.team===JCM_TEAM||p.currentTeam===JCM_TEAM)continue;
   const key=[name,pos,holCardYear(p),p.team||p.currentTeam||""].join("|");
   if(!unique.has(key)||Number(p.r)>Number(unique.get(key).r))unique.set(key,{...p,pos});
  }
  if(!state.roster.some(p=>p.pos===pos)){
   const academy=holAcademyCandidate(pos);
   unique.set(holCareerKey(academy),academy);
  }
 }
 for(const [name,p] of Object.entries(tracked))if(!used.has(name)&&!p.hiddenTeam)unique.set("career|"+name,p);
 return [...unique.values()].sort((a,b)=>Number(b.r)-Number(a.r));
}
function holPerformanceTier(){
 const last=state.careerSystems?.lastPlacements||holSeasonPlacements();
 const wins=Number(state.record?.w)||0,losses=Number(state.record?.l)||0;
 const pct=(wins+losses)?wins/(wins+losses):.5;
 if(last.worlds===1||last.leagueTitles>=2||pct>=.75)return 4;
 if(last.leagueTitles||last.rank<=3||last.worlds<=8||pct>=.62)return 3;
 if(last.rank<=6||pct>=.5)return 2;
 return 1;
}
function holAllowedTier(player){
 const level=holPerformanceTier(),tier=typeof player==="object"?holPlayerTier(player):holTier(player);
 const rank={"유망주":0,"C":1,"B":2,"A":3,"A+":4,"S":5,"S+":6};
 const max=[2,3,4,6][level-1]||6;
 return rank[tier]<=max;
}
// V5.56 시즌별 꺾은선: 수입(초록)·지출(빨강)·시즌 말 보유 자금(검정), 마지막 점은 다음 시즌 예상(점선)과 가용 금액.
function holFinanceSeasonSvg(ledger){
 const bySeason=new Map();
 (ledger||[]).forEach(x=>{const y=Number(String(x.date||"").match(/\d{4}/)?.[0])||Number(state.season)||0;const row=bySeason.get(y)||{y,income:0,expense:0};if(x.type==="income")row.income+=Number(x.amount)||0;else row.expense+=Number(x.amount)||0;bySeason.set(y,row)});
 const all=[...bySeason.values()].sort((a,b)=>a.y-b.y);
 // 시즌 말 잔액은 현재 보유 자금에서 거꾸로 계산한다.
 let bal=Number(state.cash)||0;const balances=[];
 for(let i=all.length-1;i>=0;i--){balances[i]=bal;bal-=all[i].income-all[i].expense}
 const hist=all.slice(-5).map((r,i,arr)=>({label:String(r.y),income:r.income,expense:r.expense,cash:balances[all.length-arr.length+i]}));
 let o=null;try{o=holSeasonOutlook()}catch(e){}
 const pts=hist.slice();
 if(!pts.length)pts.push({label:"현재",income:null,expense:null,cash:Number(state.cash)||0});
 if(o)pts.push({label:"다음 시즌",income:o.guaranteed,expense:o.spend,cash:o.available,projected:true});
 const mobile=typeof innerWidth==="number"&&innerWidth<=760;
 const W=mobile?360:640,H=mobile?230:220,L=mobile?34:42,R=mobile?18:24,T=26,B=H-46;
 const vals=pts.flatMap(p=>[p.income,p.expense,p.cash]).filter(v=>v!=null);
 const max=Math.max(10,...vals)*1.12,min=Math.min(0,...vals);const span=max-min||1;
 const y=v=>B-((v-min)/span)*(B-T);
 const x=i=>pts.length===1?(L+W-R)/2:L+(W-L-R)*i/(pts.length-1);
 const fmt=v=>(Math.round(v*10)/10).toFixed(0);
 const step=max>300?100:max>120?50:max>60?20:10;
 const ticks=[];for(let v=Math.ceil(min/step)*step;v<=max;v+=step)ticks.push(v);
 const grid=ticks.map(v=>`<line x1="${L}" y1="${y(v)}" x2="${W-R}" y2="${y(v)}" stroke="${v===0?"#C9CED6":"#EEF0F3"}" stroke-width="1"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" fill="#737780" font-size="11">${v}</text>`).join("");
 const series=(key,color,width)=>{
  const idx=pts.map((p,i)=>p[key]==null?null:i).filter(i=>i!=null);
  const solid=idx.filter(i=>!pts[i].projected),last=idx[idx.length-1];
  let out="";
  if(solid.length>1)out+=`<polyline points="${solid.map(i=>`${x(i)},${y(pts[i][key])}`).join(" ")}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if(last!=null&&pts[last].projected&&solid.length)out+=`<line x1="${x(solid[solid.length-1])}" y1="${y(pts[solid[solid.length-1]][key])}" x2="${x(last)}" y2="${y(pts[last][key])}" stroke="${color}" stroke-width="${width}" stroke-dasharray="5 5" stroke-linecap="round"/>`;
  out+=idx.map(i=>`<circle cx="${x(i)}" cy="${y(pts[i][key])}" r="${pts[i].projected?4.5:3.5}" fill="${pts[i].projected?"#fff":color}" stroke="${color}" stroke-width="2"><title>${pts[i].label} ${key==="income"?"수입":key==="expense"?"지출":pts[i].projected?"가용 금액":"시즌 말 보유 자금"} ${pts[i][key].toFixed(1)}억</title></circle>`).join("");
  return out;
 };
 const xl=pts.map((p,i)=>{const net=p.income==null?"":(p.income-p.expense>=0?"+":"")+fmt(p.income-p.expense)+"억";
  const anc=pts.length>1&&i===pts.length-1?"end":pts.length>1&&i===0?"start":"middle",ax=anc==="end"?x(i)+8:anc==="start"?x(i)-8:x(i);
  return `<text x="${ax}" y="${B+18}" text-anchor="${anc}" fill="${p.projected?"#20232A":"#737780"}" font-size="11.5" font-weight="${p.projected?700:500}">${p.label}${p.projected?" (예상)":""}</text>`+
  (net?`<text x="${ax}" y="${B+34}" text-anchor="${anc}" fill="${p.income-p.expense>=0?"#1B9A59":"#D64545"}" font-size="11" font-weight="700">${net}</text>`:"");}).join("");
 const lp=pts[pts.length-1],li=pts.length-1,neg=lp.cash<0;
 const tagW=mobile?96:112,tx=Math.min(W-R-tagW/2,Math.max(L+tagW/2,x(li)-(pts.length>1?tagW/2-6:0))),ty=Math.max(4,y(lp.cash)-34);
 const tag=`<g><rect x="${tx-tagW/2}" y="${ty}" width="${tagW}" height="24" rx="12" fill="${neg?"#c30010":"#F2F3F5"}" stroke="${neg?"#c30010":"#C9CED6"}"/><text x="${tx}" y="${ty+16}" text-anchor="middle" fill="${neg?"#fff":"#20232A"}" font-size="12" font-weight="800">${lp.projected?"가용":"보유"} ${fmt(lp.cash)}억</text></g>`;
 const endVals=["income","expense"].filter(k=>lp[k]!=null).map(k=>`<text x="${x(li)-10}" y="${y(lp[k])+4}" text-anchor="end" fill="${k==="income"?"#1B9A59":"#D64545"}" font-size="11.5" font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke">${k==="income"?"수입":"지출"} ${fmt(lp[k])}</text>`).join("");
 return `<div class="finance-trend-legend"><span><i class="income-dot"></i>수입</span><span><i class="expense-dot"></i>지출</span><span><i class="cash-dot"></i>보유 자금 · 가용 금액</span><small>억 원 · 점선은 다음 시즌 예상(보장 수입·확정 지출)</small></div><svg class="finance-trend-svg hol-fin-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="시즌별 수입 초록선, 지출 빨간선, 보유 자금 검은선 그래프">${grid}${series("income","#1B9A59",2.5)}${series("expense","#D64545",2.5)}${series("cash","#20232A",3)}${xl}${endVals}${tag}</svg>`;
}
function holOutlookMarkup(){
 const o=holSeasonOutlook();
 return `<div class="hol-finance-grid hol-outlook"><div class="is-income"><small>보유 자금</small><b>${holMoneyText(o.cash)}</b></div><div><small>다음 시즌 연봉</small><b>${holMoneyText(o.payroll)}</b></div><div><small>사치세 예상</small><b>${holMoneyText(o.tax)}</b></div><div><small>고정 운영비</small><b>${holMoneyText(o.fixed)}</b></div><div class="is-income"><small>보장 수입</small><b>${holMoneyText(o.guaranteed)}</b></div><div class="hol-outlook-available ${o.available<0?"is-negative":""}"><small>가용 금액</small><b>${holMoneyText(o.available)}</b></div></div><p class="tiny">가용 금액 = 보유 자금 + 보장 수입(중계·굿즈 기본·스폰서 보장) − 연봉 − 사치세 − 운영비. 상금과 성적 보너스는 빼고 계산한 안전한 금액이에요. 총연봉이 ${HOL_LUXURY_TAX_LINE}억을 넘으면 초과분의 ${Math.round(HOL_LUXURY_TAX_RATE*100)}%가 사치세로 나가요.</p>`;
}
// 지난 시즌 활약에 따른 요구 연봉 변화 표시(+는 빨강=비싸짐, −는 초록=싸짐).
function holFormChip(f){
 if(!f.known||!f.pct)return "";
 return `<span class="hol-form-chip ${f.pct>0?"is-up":"is-down"}" title="${fmSafeText(f.text)}">${f.grade} ${f.pct>0?"+":""}${f.pct}%</span>`;
}
function holMarketCostMarkup(p,replaceIndex){
 const fee=holCareerCandidateFee(p),f=holFormSummary(p),salary=f.demand,after=holAvailableAfterSigning(p,replaceIndex);
 return `<span class="hol-market-cost"><span>이적료 <b>${fee}억</b></span><span>요구 연봉 <b>${salary}억</b>/시즌</span>${holFormChip(f)}<span class="${after<0?"is-negative":""}">영입 후 가용 <b>${holMoneyText(after)}</b></span></span>`;
}
function holRenderMarket(){
 holEnsureEconomy();
 const root=$("stoveCandidate");if(!root)return;
 const allCandidates=holMarketCandidates().filter(p=>holAllowedTier(p));
 const tierOrder=["S+","S","A+","A","B","C","유망주"];
 const grouped={};tierOrder.forEach(t=>grouped[t]=allCandidates.filter(p=>holPlayerTier(p)===t).sort((a,b)=>(Number(b.r)||0)-(Number(a.r)||0)));
 root.innerHTML=`<div class="hol-market-shell"><section class="hol-market-panel">
  <div class="hol-market-head"><div><b>TRANSFER MARKET</b><small style="display:block;opacity:.7">현역 · 역대 선수 통합 영입 시장</small></div><span class="hol-tier">LEVEL ${holPerformanceTier()}</span></div>
  <div class="hol-market-search"><input id="holMarketSearch" type="search" placeholder="선수 이름 검색..." autocomplete="off"><span id="holMarketCount">${allCandidates.length}명</span></div>
  <div class="hol-market-filters"><select id="holMarketPosition"><option value="">전체 포지션</option><option value="TOP">TOP</option><option value="JUG">JUG</option><option value="MID">MID</option><option value="ADC">ADC</option><option value="SUP">SUP</option></select><select id="holMarketEra"><option value="">전체 선수</option><option value="historic">역대 선수</option><option value="current">현역·최근 선수</option></select></div>
  <div id="holMarketGroups">${tierOrder.map(t=>`<details class="hol-tier-group" data-tier="${t}"><summary><span><b>${t}급</b><small>${grouped[t].length}명</small></span><i>⌄</i></summary><div class="hol-tier-list">${grouped[t].map(p=>{const fee=holCareerCandidateFee(p),season=p.season?`${p.season} 시즌`:"최근 데이터",team=p.team||p.currentTeam||"FA";return `<article class="hol-market-card" data-name="${fmSafeText(p.n).toLowerCase()}" data-pos="${p.pos}" data-era="${p.historyCard||p.season?"historic":"current"}" data-season="${p.season||""}" data-team="${fmSafeText(team)}"><div class="hol-market-player"><b>${p.pos} · ${fmSafeText(p.n)}</b><small>${fmSafeText(team)} · ${season} · ${typeof holScoutOvr==="function"?holScoutOvr(p):"OVR "+p.r} · ${holCardAge(p).age}세</small>${holMarketCostMarkup(p)}</div><button type="button" data-hol-sign="${allCandidates.indexOf(p)}" ${holCanAffordCandidate(p)?"":"disabled"}>${fee?`${fee}억 영입`:"아카데미 콜업"}</button></article>`}).join("")||'<p class="tiny hol-empty-tier">해당 등급의 영입 가능 선수가 없습니다.</p>'}</div></details>`).join("")}</div>
 </section><aside class="hol-market-panel"><b>구단 재정</b>${holOutlookMarkup()}<p class="tiny" style="margin-top:12px">영입하면 이적료는 바로 나가고, 연봉은 시즌이 끝날 때 정산돼요. 각 선수 카드의 "영입 후 가용"은 같은 포지션 선수와 교체했을 때 기준이에요.</p><div class="hol-market-head" style="margin-top:14px"><b>영입 기준</b></div><p class="tiny">대회 성적에 따라 영입 등급이 확장됩니다. LEVEL 4부터 S+ 등급까지 영입할 수 있으며, 처음 영입하는 역대 선수는 카드 시즌의 능력치로 시작합니다.</p></aside></div>`;
 const search=$("holMarketSearch"),posFilter=$("holMarketPosition"),eraFilter=$("holMarketEra");
 const applyFilters=()=>{
  const q=(search.value||"").trim().toLowerCase(),pos=posFilter.value,era=eraFilter.value;let visible=0;
  root.querySelectorAll(".hol-market-card").forEach(card=>{const ok=(!q||card.dataset.name.includes(q))&&(!pos||card.dataset.pos===pos)&&(!era||card.dataset.era===era);card.hidden=!ok;if(ok)visible++});
  root.querySelectorAll(".hol-tier-group").forEach(group=>{const any=[...group.querySelectorAll(".hol-market-card")].some(card=>!card.hidden);group.hidden=!any;if(q&&any)group.open=true});
  $("holMarketCount").textContent=`${visible}명`;
 };
 [search,posFilter,eraFilter].forEach(el=>el.addEventListener("input",applyFilters));
 root.querySelectorAll("[data-hol-sign]").forEach(btn=>btn.onclick=()=>{
  const p=allCandidates[Number(btn.dataset.holSign)];if(!p)return;
  const fee=holCareerCandidateFee(p);
  if(!holCanAffordCandidate(p)){toast("영입 예산이 부족합니다.");return}
  let vacancyIndex=-1;
  if(state.roster.length>=5){const replace=state.roster.findIndex(x=>x.pos===p.pos);if(replace<0){toast("해당 포지션 교체 대상을 찾을 수 없습니다.");return}state.roster.splice(replace,1)}
  else{const requiredPos=stoveVacancyQueue[0]||POS.find(pos=>!state.roster.some(player=>player.pos===pos));if(requiredPos&&p.pos!==requiredPos){toast(`현재 빈 ${requiredPos} 포지션 선수부터 영입하세요.`);return}vacancyIndex=stoveVacancyQueue.indexOf(p.pos)}
  holCareerTransaction("expense",fee,p.n+" 선수 이적료","transfer");
  state.roster.push(holMakeCareerSigning(p));
  if(vacancyIndex>=0)stoveVacancyQueue.splice(vacancyIndex,1);
  normalizeRosterOrder();save();renderStoveRosterAfterChange();renderContractChoices();updateVacancyUI();holRenderMarket();syncStoveProgressAction();toast(`${p.n} 영입 완료 · ${fee}억`);
 });
}

function holRenderPositionCandidates(oldIndex){
 const old=state.roster[oldIndex],root=$("stoveCandidate");
 if(!old||!root)return;
 const candidates=holMarketCandidates().filter(p=>p.pos===old.pos&&holAllowedTier(p));
 const tiers=["S+","S","A+","A","B","C","유망주"];
 const groups=tiers.map(t=>({tier:t,players:candidates.filter(p=>holPlayerTier(p)===t)})).filter(g=>g.players.length);
 root.innerHTML=`<div class="hol-market-panel"><div class="hol-market-head"><div><b>${old.pos} 포지션 영입 후보</b><small style="display:block;opacity:.7">${fmSafeText(old.n)} 선수 대신 영입할 수 있는 선수</small></div><span class="hol-tier">${candidates.length}명</span></div>${groups.map(g=>`<details class="hol-tier-group"><summary><span><b>${g.tier}급</b><small>${g.players.length}명</small></span><i>⌄</i></summary><div class="hol-tier-list">${g.players.map(p=>{const fee=holCareerCandidateFee(p),team=p.team||p.currentTeam||"FA",season=p.season?`${p.season} 시즌`:"최근 데이터";return `<article class="hol-market-card"><div class="hol-market-player"><b>${fmSafeText(p.n)}</b><small>${fmSafeText(team)} · ${season} · ${typeof holScoutOvr==="function"?holScoutOvr(p):"OVR "+p.r} · ${holCardAge(p).age}세</small>${holMarketCostMarkup(p,oldIndex)}</div><button type="button" data-hol-replace="${fmSafeText(p.n)}|${fmSafeText(p.pos)}|${fmSafeText(p.season||"")}|${fmSafeText(team)}" ${holCanAffordCandidate(p)?"":"disabled"}>${fee}억 영입</button></article>`}).join("")}</div></details>`).join("")||'<p class="tiny">현재 구단 성적으로 영입할 수 있는 해당 포지션 선수가 없습니다.</p>'}</div>`;
 root.querySelectorAll("[data-hol-replace]").forEach(btn=>btn.onclick=()=>{
  const [name,pos,season,team]=btn.dataset.holReplace.split("|");
  const p=candidates.find(x=>x.n===name&&x.pos===pos&&String(x.season||"")===season&&(x.team||x.currentTeam||"FA")===team);
  if(!p)return;
  const fee=holCareerCandidateFee(p);
  if(!holCanAffordCandidate(p)){toast("영입 예산이 부족합니다.");return}
  const current=state.roster[oldIndex];if(!current||current.pos!==p.pos)return;
  holCareerTransaction("expense",fee,p.n+" 선수 이적료","transfer");
  state.roster[oldIndex]=holMakeCareerSigning(p);
  normalizeRosterOrder();save();renderStoveRosterAfterChange();renderContractChoices();holRenderMarket();toast(`${p.n} 영입 완료 · ${fee}억`);
 });
}

function syncStoveProgressAction(){
 const button=$("finishStove");if(!button||!state)return;
 const vacancies=Array.isArray(stoveVacancyQueue)?stoveVacancyQueue.length:0;
 const missing=Math.max(0,5-(state.roster||[]).length);
 button.textContent=vacancies||missing?`빈자리 ${Math.max(vacancies,missing)}명 보충 후 다음 시즌 →`:"다음 시즌 시작 →";
 button.disabled=false;
}
const holOriginalRenderStove=renderStove;
renderStove=function(){
 holEnsureEconomy();
 holOriginalRenderStove();
 const spin=$("stoveSpin"),confirm=$("stoveConfirm");
 if(spin){spin.style.display="none";spin.disabled=true}
 if(confirm){confirm.style.display="none";confirm.disabled=true}
 const budget=$("stoveBudget");if(budget)budget.textContent=`영입 예산 ${Number(state.transferBudget).toFixed(1)}억`;
 const heading=document.querySelector("#stove .panel .row h2");
 if(heading)heading.textContent="선수 영입 시장";
 const intro=document.querySelector("#stove .panel>p.tiny");
 if(intro)intro.textContent="구단 성적에 따라 영입 가능한 선수 등급이 달라집니다. 이적료와 연봉을 확인하고 영입하세요.";
 const legacyLabel=document.querySelector("#stove .panel .row .pill");
 if(legacyLabel)legacyLabel.textContent=`영입 예산 ${Number(state.transferBudget).toFixed(1)}억`;
 const legacySpin=$("stoveSpin"),legacyConfirm=$("stoveConfirm");
 [legacySpin,legacyConfirm].forEach(el=>{if(el){el.style.display="none";el.disabled=true}});
 const legacyHeading=document.querySelector("#stove .panel .row h2");
 if(legacyHeading)legacyHeading.textContent="선수 영입 시장";
 updateVacancyUI();
 const actions=document.querySelector("#stove .stove-actions");if(actions)actions.style.display="none";
 holRenderMarket();
 syncStoveProgressAction();
};
// Rebind after replacing renderStove so the off-season button opens the transfer market.
$("newSeason").onclick=openSeasonStoveSafely;
const holOriginalContractChoices=renderContractChoices;
renderContractChoices=function(){
 holEnsureEconomy();
 const due=state.roster.map((p,i)=>({...p,_i:i})).filter(p=>(Number(p.contractSeasons)||0)>=2&&((Number(p.contractSeasons)||0)-(Number(p.contractRenewedThrough)||0))>=2);
 $("stoveContracts").innerHTML=due.length?due.map(p=>`<div class="contract-row"><div><b>${p.pos} · ${fmSafeText(p.n)}</b><small>${p.contractSeasons}시즌 · OVR ${p.r} · 연봉 ${Number(p.salary||0).toFixed(1)}억 → 재계약 요구 <b>${holRenewalSalary(p)}억</b> ${holFormChip(holFormSummary(p))}</small><small class="hol-form-line">${(()=>{const f=holFormSummary(p);return f.text?fmSafeText(f.text)+(f.pct?` → OVR 기준 ${f.base}억 대비 ${f.pct>0?"+":""}${f.pct}%`:""):"지난 시즌 기록 없음 · OVR 기준 연봉"})()}</small><small>재계약 후 가용 ${holMoneyText(holSeasonOutlook(state.roster.map(x=>x.n===p.n&&x.pos===p.pos?{...x,salary:holRenewalSalary(p)}:x)).available)}</small></div><div class="contract-actions"><button type="button" data-renew="${p._i}">재계약</button><button type="button" class="ghost" data-release="${p._i}">FA 방출</button></div></div>`).join(""):'<p class="tiny">이번 스토브리그 재계약 대상 선수가 없습니다.</p>';
 document.querySelectorAll("[data-renew]").forEach(b=>b.onclick=()=>{const p=state.roster[Number(b.dataset.renew)];if(!p)return;p.salary=holRenewalSalary(p);p.contractRenewedThrough=Number(p.contractSeasons)||0;p.contractRenewals=(p.contractRenewals||0)+1;save();renderContractChoices();toast(`${p.n} 선수와 재계약했습니다.`)});
 document.querySelectorAll("[data-release]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.release),p=state.roster[i];if(!p)return;stoveVacancyQueue.push(p.pos);state.roster.splice(i,1);normalizeRosterOrder();renderContractChoices();renderStoveRosterAfterChange();updateVacancyUI();save();holRenderMarket();toast(`${p.n} 선수가 FA로 이동했습니다.`)});
};
const holOriginalCompleteStove=completeStove;
completeStove=function(){
 holSettleCareerSeason();
 if(state.roster.length!==5||stoveVacancyQueue.length){toast("빈 포지션을 먼저 보충해 주세요.");return}
 holOriginalCompleteStove();
 if(state.stoveActive)holRenderMarket();
 syncStoveProgressAction();
};
// Last-resort report path: corrupted/older save fields must not strand a completed season.
const holBuildSeasonReportBeforeSafety=finishSeason;
finishSeason=function(){
 if(!state)return;
 try{holBuildSeasonReportBeforeSafety()}
 catch(err){
  console.error("Season report fallback",err);
  state.finished=true;state.phase=4;state.round=0;
  const content=$("reportContent");
  if(content){
   const roster=Array.isArray(state.roster)?state.roster:[];
   content.innerHTML=`<div class="season-report"><div class="eyebrow">${fmSafeText(state.season||"—")} · ${fmSafeText(state.league||"리그")}</div><h2>${fmSafeText(state.club||"우리 구단")}</h2><div class="result-score" style="font-size:30px">${Number(state.record?.w)||0}승 ${Number(state.record?.l)||0}패</div><p class="tiny">시즌 기록을 불러왔습니다. 보고서 일부를 표시하지 못했지만 스토브리그로 이동할 수 있습니다.</p><div class="subhead">주전 선수</div>${roster.map(p=>`<div class="record-row"><span>${fmSafeText(p.pos||"—")} · <strong>${fmSafeText(p.n||"선수")}</strong></span><span>${Number(p.r)||"—"} OVR</span></div>`).join("")}</div>`;
  }
  save();show("report");
 }
};
function openSeasonStoveSafely(){
 try{renderStove();requestAnimationFrame(()=>syncQuickAction("stove"))}
 catch(err){console.error("Stove view error",err);show("stove");toast(`스토브 화면 오류: ${String(err?.message||err).slice(0,90)}`)}
}
// Bind only after the final season-flow wrappers are defined; this prevents the old pre-wrapper handler from surviving.
$("finishStove").onclick=()=>{try{completeStove()}catch(err){console.error("Next season error",err);toast(`다음 시즌 진행 오류: ${String(err?.message||err).slice(0,90)}`)}};
$("openFullStandings").onclick=()=>openDock("standings");
$("newSeason").onclick=openSeasonStoveSafely;
$("playMatch").onclick=()=>{if(!state)return;if(Number(state.phase)>=4||state.finished){finishSeason();return}beginDraft()};

// Final-state repair: old saves can lack player stats and offseason vacancy metadata.
function holNormalizeSeasonForReport(){
 if(!state)return;
 state.roster=Array.isArray(state.roster)?state.roster:[];
 state.record=state.record&&typeof state.record==="object"?state.record:{w:0,l:0};
 state.record.w=Number(state.record.w)||0;state.record.l=Number(state.record.l)||0;
 state.results=Array.isArray(state.results)?state.results:[];
 state.summaries=(Array.isArray(state.summaries)?state.summaries:[]).filter(Boolean).map(x=>({...x,order:Array.isArray(x.order)?x.order:[],info:x.info&&typeof x.info==="object"?x.info:{}}));
 state.roster.forEach(p=>{p.stats={games:0,w:0,l:0,k:0,d:0,a:0,mvp:0,rating:0,...(p.stats&&typeof p.stats==="object"?p.stats:{})};Object.keys(p.stats).forEach(k=>{if(!Number.isFinite(Number(p.stats[k])))p.stats[k]=0})});
}
const holSeasonFinalizeBeforeNormalize=finishSeason;
finishSeason=function(){
 holNormalizeSeasonForReport();
 try{return holSeasonFinalizeBeforeNormalize()}
 catch(err){
  console.error("Season finalization repaired",err);
  if(!state)return;
  state.phase=4;state.round=0;state.finished=true;
  const content=$("reportContent");
  if(content){const wins=Number(state.record.w)||0,losses=Number(state.record.l)||0;content.innerHTML=`<div class="season-report"><div class="eyebrow">${fmSafeText(state.season||"—")} · 시즌 종료</div><h2>${fmSafeText(state.club||"우리 구단")}</h2><div class="result-score" style="font-size:30px">${wins}승 ${losses}패</div><p class="tiny">시즌 결산 자료를 정리해 결과 화면을 열었습니다.</p>${state.roster.map(p=>`<div class="record-row"><span>${fmSafeText(p.pos||"—")} · <strong>${fmSafeText(p.n||"선수")}</strong></span><span>${Number(p.stats?.games)||0}경기</span></div>`).join("")}</div>`}
  save();show("report");
 }
};
const holRenderStoveBeforeVacancyRepair=renderStove;
renderStove=function(){
 holNormalizeSeasonForReport();
 holRenderStoveBeforeVacancyRepair();
 const queued=Array.isArray(stoveVacancyQueue)?stoveVacancyQueue:[];
 const missing=POS.filter(pos=>!state.roster.some(p=>p.pos===pos));
 stoveVacancyQueue=[...new Set([...queued,...missing])];
 updateVacancyUI();renderStoveRosterAfterChange();holRenderMarket();syncStoveProgressAction();show("stove");
};
function holPortraitLoadFallback(img){
 try{const urls=JSON.parse(img.dataset.portraitSources||"[]"),index=Number(img.dataset.portraitIndex||0)+1;if(index<urls.length){img.dataset.portraitIndex=String(index);img.src=urls[index];return}}catch{}
 const name=img.getAttribute("aria-label")||img.alt||"선수",holder=document.createElement("span");
 holder.innerHTML=holMissingPortraitMarkup({n:name});const replacement=holder.firstElementChild;if(img.classList.contains("roulette-player-face"))replacement.classList.add("roulette-player-face");img.replaceWith(replacement);
}
const HOL_EXTRA_PORTRAITS={
 "1jiang":["https://uploads.rft.gg/images/esport/players/1jiang.webp","https://assets.sheepesports.com/esports/lol/players/1Jiang.png"],
 "gideon":["https://uploads.rft.gg/images/esport/players/gideon.webp","https://assets.sheepesports.com/esports/lol/players/Gideon.png"],
 "betty":["https://media.trackingthepros.com/profile/p304.png","https://assets.sheepesports.com/esports/lol/players/Betty.png"],
 "fudge":["https://shopifyrebellion.gg/cdn/shop/files/LOL_Fudge.png?v=1737083620&width=1500","https://assets.sheepesports.com/esports/lol/players/Fudge.png"],
 "namgung":["https://geng.gg/cdn/shop/files/Namgungg_GenG_Challengers.png?v=1716459197&width=3000","https://assets.sheepesports.com/esports/lol/players/Namgung.png"],
 "roamer":["https://media.trackingthepros.com/profile/p1357.png","https://assets.sheepesports.com/esports/lol/players/Roamer.png"],
 "shiauc":["https://assets.sheepesports.com/esports/lol/players/ShiauC.png"],
 "zest":["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/4/47/LOS_Zest_2026_Split_2.png/revision/latest/scale-to-width-down/320?cb=20260729213929"],
 "saber":["https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/9/9f/UP_Saber_2026_Split_1.png/revision/latest/scale-to-width-down/320?cb=20260325171447"],
 "fengyue":["https://static.gosugamers.net/6b/e6/b3/e5c409668a6f79f588c7fe9f53fee282d804727b246e57a16484b54119.webp","https://assets.sheepesports.com/esports/lol/players/Fengyue.png"]
};
function holPortraitSources(player){const name=String(player?.n||""),key=name.toLowerCase(),options=FM_PLAYER_PORTRAITS[key]||[],urls=options.map(x=>x[0]).filter(Boolean),chosen=fmPlayerPortrait(player).url,slug=key.replace(/[^a-z0-9]/g,""),extra=(HOL_EXTRA_PORTRAITS[key]||[]).slice();if(slug)extra.push(`https://uploads.rft.gg/images/esport/players/${encodeURIComponent(slug)}.webp`,`https://assets.sheepesports.com/esports/lol/players/${encodeURIComponent(name)}.png`);return [...new Set([chosen,...urls,...extra].filter(u=>u&&!/liquipedia\.net\//.test(u)))]}
function holMissingPortraitMarkup(player){const label=fmSafeText(String(player?.n||"선수")),initial=label.trim().charAt(0)||"?";return `<span class="hol-missing-portrait" role="img" aria-label="${label} 선수 사진 대체 아바타"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="13"/><path d="M8 61c1-15 10-23 24-23s23 8 24 23"/></svg><b>${initial}</b></span>`}
const holOriginalPlayerAvatarMarkup=playerAvatarMarkup;
playerAvatarMarkup=function(player){if(!player)return "?";const sources=holPortraitSources(player),photo=sources[0];if(!photo)return holMissingPortraitMarkup(player);return `<img src="${fmSafeText(photo)}" alt="" aria-label="${fmSafeText(player.n||"선수")}" data-portrait-sources="${fmSafeText(JSON.stringify(sources))}" data-portrait-index="0" loading="lazy" decoding="async" onerror="holPortraitLoadFallback(this)">`};
const holMissingTeamAccents={"CTBC Flying Oyster":"#12A8B5","Deep Cross Gaming":"#5A79C9","DetonatioN FocusMe":"#D9313E","Fukuoka SoftBank HAWKS gaming":"#B69700","GAM Esports":"#D82F3E","Ground Zero Gaming":"#719A27","LYON":"#5B81E8","MVK Esports":"#C73A4A","Natus Vincere":"#B89721","OpTic Gaming":"#6B9E31","Sentinels":"#D8313E","Shifters":"#46957F","Team Secret Whales":"#2F74CB"};
Object.assign(TEAM_ACCENTS,holMissingTeamAccents);
Object.assign(TEAM_LOGOS,{
 "CTBC Flying Oyster":"https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/b/bb/CTBC_Flying_Oysterlogo_square.png/revision/latest/scale-to-width-down/128?cb=20221014011338",
 "Deep Cross Gaming":"https://s-qwer.op.gg/images/lol/teams/707_1672192680836.png",
 "DetonatioN FocusMe":"https://polymarket-upload.s3.us-east-2.amazonaws.com/team_logos/esports/lol/league-of-legends_detonation%20focusme_89.png",
 "Fukuoka SoftBank HAWKS gaming":"https://kalshi-public-docs.s3.us-east-1.amazonaws.com/structured_targets/ESPORTS_LOL_SHG.webp",
 "GAM Esports":"https://static.lolesports.com/teams/1643263093448_GAMyellow.png",
 "Ground Zero Gaming":"https://static.lolesports.com/teams/1673515171227_Ground_Zero_Logo_2019.png",
 "LYON":"https://static.lolesports.com/teams/1743717443673_isotypelyon-03.png",
 "MVK Esports":"https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/1/1f/MVK_Esportslogo_square.png/revision/latest/scale-to-width-down/128?cb=20260114112326",
 "Natus Vincere":"https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/e/ef/Natus_Vincerelogo_square.png/revision/latest/scale-to-width-down/128?cb=20250519222608",
 "OpTic Gaming":"https://s-qwer.op.gg/images/lol/teams/446_1672191442596.png",
 "Sentinels":"https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/5/59/Sentinelslogo_square.png/revision/latest/scale-to-width-down/128?cb=20251229071353",
 "Disguised":"https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/7/73/Disguisedlogo_square.png/revision/latest/scale-to-width-down/128?cb=20231215200457",
 "Griffin":"https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/8/8c/Griffin_%28Korean_Team%29logo_square.png/revision/latest/scale-to-width-down/128?cb=20230512035736",
 "Suning":"https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/3/31/Suninglogo_square.png/revision/latest/scale-to-width-down/128?cb=20211024152132",
 "Shifters":"https://polymarket-upload.s3.us-east-2.amazonaws.com/ewc-emea-shifters-d896963d04.png",
 "Team Secret Whales":"https://static.lolesports.com/teams/1774598000328_White_EyeText_600p.png"
});
const holResponsivePolish=document.createElement("style");holResponsivePolish.textContent=`
.hol-missing-portrait{position:relative;display:grid;place-items:center;width:100%;height:100%;overflow:hidden;border-radius:inherit;background:radial-gradient(circle at 50% 25%,#F2EBDD,#D9DEE5 72%);color:#566273}.hol-missing-portrait svg{position:absolute;width:82%;height:90%;bottom:0;fill:#9BA6B5}.hol-missing-portrait b{position:relative;z-index:1;margin-top:-8px;font-size:12px;color:#fff;text-shadow:0 1px 3px #24344c}
.team-crest:not(.has-logo){border-radius:11px 11px 13px 13px!important;background:linear-gradient(145deg,color-mix(in srgb,var(--crest-accent,#7899c8),white 18%),#26364A 75%)!important;border:1px solid color-mix(in srgb,var(--crest-accent,#7899c8),white 40%)!important;color:#fff!important;text-shadow:0 1px 3px #17243A;box-shadow:0 2px 5px rgba(23,36,58,.16)!important}
.dashboard-identity{min-height:0!important;aspect-ratio:auto!important;display:flex;flex-direction:column;justify-content:center;gap:5px}.dashboard-identity .dashboard-top{align-items:center;min-width:0}.dashboard-identity .dashboard-top>div{min-width:0}
.fm-db-home-actions{grid-template-columns:repeat(2,minmax(0,1fr))!important}.fm-db-home-actions button{min-width:0!important;white-space:normal!important;overflow-wrap:anywhere;line-height:1.2!important;text-align:center!important;padding:8px!important}
.match-scouting-card{grid-template-columns:minmax(0,1fr) auto!important}.match-scouting-card>*{min-width:0}.match-scouting-line{min-width:0;flex-wrap:wrap;white-space:normal}.match-scouting-card button{max-width:100%;white-space:normal;line-height:1.2}
@media(max-width:759px){.dashboard-identity{min-height:78px!important;padding:10px 13px!important;border-radius:13px!important}.dashboard-identity .club-title{font-size:clamp(21px,6vw,26px)!important;line-height:1.08!important}.dashboard-identity .hero-bottom{margin-top:4px!important;padding-top:5px!important;font-size:11px!important}.dashboard-identity .pill{min-height:30px!important}}
@media(orientation:landscape) and (max-height:600px) and (min-width:500px) and (max-width:900px){.wrap{width:calc(100% - 12px)!important;margin:0 6px!important;padding:8px 4px calc(74px + env(safe-area-inset-bottom))!important}.dock{top:auto!important;bottom:0!important;left:0!important;right:0!important;width:100%!important;height:auto!important;padding:4px 6px calc(4px + env(safe-area-inset-bottom))!important;display:flex!important;align-items:center!important;background:#F8F8F7F2!important;border-top:1px solid #DDE1E6!important;border-right:0!important}.dock-inner{width:100%!important;max-height:none!important;flex-direction:row!important;justify-content:flex-start!important;gap:4px!important;overflow-x:auto!important;overflow-y:hidden!important;padding:2px!important}.dock button{flex:0 0 auto!important;width:auto!important;min-width:62px!important;max-width:none!important;min-height:42px!important;padding:6px 8px!important;white-space:nowrap!important;font-size:12px!important;background:#EFF1F3!important;color:#424952!important}.dock button.active{background:#F7EDEF!important;color:#8C202B!important}.quick-action-dock{left:8px!important;right:8px!important;bottom:calc(55px + env(safe-area-inset-bottom))!important}.quick-action-dock button{width:min(340px,100%)!important;min-height:42px!important}.quick-action-active .wrap{padding-bottom:calc(124px + env(safe-area-inset-bottom))!important}#dashboard{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;grid-template-areas:"identity identity" "schedule schedule" "next standings" "matches matches" "data performance" "records records"!important}#dashboard>.dashboard-identity{min-height:66px!important;padding:8px 12px!important}}
`;
holResponsivePolish.textContent+=`
/* V5.14 · FM roster-card visual system, compact landscape dashboard and recruiter */
#landing .landing-hero{min-height:0!important;border-radius:18px!important;background:linear-gradient(135deg,#FFFFFF,#F5F6F7)!important;border:1px solid #DDE1E6!important;border-left:5px solid #C7A552!important;padding:22px!important;box-shadow:0 5px 18px rgba(20,24,32,.06)!important;color:#252932!important}
#landing .landing-hero .eyebrow{color:#7A8089!important}
#landing .landing-hero h1,#landing .landing-hero h1 span{color:#252932!important}
#landing .landing-hero h1 span{color:#A72A36!important}
#landing .landing-hero p{color:#69717D!important}
#landing .landing-hero .hero-bottom{color:#69717D!important;border-color:#DDE1E6!important}
#landing .landing-hero h1{font-size:clamp(34px,5vw,58px)!important;line-height:.94!important;margin:16px 0 12px!important}
#landing .landing-hero .hero-mark{font-size:76px!important;right:18px!important;top:48px!important;opacity:.1!important}
#landing .showcase{margin:0!important;padding:15px!important;border-radius:16px!important}
#landing .showcase-title{margin-top:7px!important;font-size:20px!important}
#landing .showcase-copy{margin:4px 0 9px!important;line-height:1.5!important}
#landing .showcase-card{min-height:126px!important;padding:11px!important;border-radius:12px!important;border-top:3px solid #C7A552!important}
#landing .showcase-card strong{font-size:21px!important;margin:7px 0!important}
#landing .landing-cta{margin:0!important;padding:14px!important;border-radius:16px!important}
#landing .landing-cta .landing-actions{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:7px!important;margin-top:9px!important}
#landing .landing-cta .landing-actions button{min-width:0!important;min-height:44px!important;padding:8px!important;font-size:12px!important;white-space:normal!important;line-height:1.2!important}
#landing .landing-cta>p.tiny:last-child{margin:6px 0 0!important}
.setup-logo-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px!important}
.setup-logo-option{min-height:104px!important;padding:8px!important;border-radius:12px!important;border-color:#DDE1E6!important;background:#F8F9FA!important}
.setup-logo-option img{width:58px!important;height:58px!important;padding:5px!important;border:1px solid #E0E3E8!important;background:#FFF!important}
.setup-logo-option span{font-size:12px!important;line-height:1.2!important}
.setup-logo-option.active{border:2px solid #B52F3A!important;background:#FFF8F7!important;box-shadow:0 0 0 3px #B52F3A16!important}
.setup-logo-upload{border-style:dashed!important;background:#FBFAF6!important}
.setup-logo-upload .upload-plus{display:grid;place-items:center;width:58px;height:58px;border:1px dashed #C7A552;border-radius:10px;background:#FFF;color:#8C7134;font-size:29px!important}
@media(min-width:900px){#landing{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);grid-template-areas:"intro showcase" "cta showcase";gap:12px;align-items:stretch}#landing>.landing-hero{grid-area:intro}#landing>.showcase{grid-area:showcase;display:flex;flex-direction:column;justify-content:center}#landing>.landing-cta{grid-area:cta}#landing .showcase-grid{grid-template-columns:1fr!important}.setup-logo-grid{grid-template-columns:repeat(6,minmax(0,1fr))!important}#setup .setup-panel>.step-head{grid-column:1/-1;grid-row:1}#setup .setup-panel>.row{grid-column:1/-1;grid-row:6}#setup .setup-panel>.field:nth-child(2){grid-column:1;grid-row:2}#setup .setup-panel>.field:nth-child(3){grid-column:1/-1;grid-row:3}#setup .setup-panel>.field:nth-child(4){grid-column:2;grid-row:2}#setup .setup-panel>.field:nth-child(5){grid-column:2;grid-row:4;align-self:end}#setup .setup-panel>.field:nth-child(6){grid-column:1/-1;grid-row:5}}
@media(min-width:760px) and (orientation:landscape){body.fm-home #dashboard{grid-template-columns:minmax(230px,1.1fr) minmax(190px,.9fr) minmax(210px,.95fr) minmax(210px,.95fr)!important;grid-template-areas:"identity identity schedule performance" "next standings matches matches"!important;gap:8px!important;align-items:stretch!important}body.fm-home #dashboard>.dashboard-identity{grid-area:identity!important}body.fm-home #dashboard>.dashboard-schedule-panel{grid-area:schedule!important}body.fm-home #dashboard>.dashboard-performance-panel{grid-area:performance!important}body.fm-home #dashboard>.dashboard-next-match-panel{grid-area:next!important}body.fm-home #dashboard>.dashboard-standings-panel{grid-area:standings!important}body.fm-home #dashboard>.match-overview-panel{grid-area:matches!important}body.fm-home #dashboard>.dashboard-data-panel,body.fm-home #dashboard>.dashboard-records-panel{display:none!important}body.fm-home #dashboard>.dashboard-identity{min-height:0!important;padding:10px 14px!important}body.fm-home #dashboard .dashboard-identity .club-title{font-size:clamp(23px,2vw,30px)!important}body.fm-home #dashboard>.dashboard-schedule-panel,body.fm-home #dashboard>.dashboard-performance-panel{min-width:0;padding:10px 12px!important}body.fm-home #dashboard .stage-list{gap:4px;margin:6px 0!important}body.fm-home #dashboard .stage{min-height:35px!important;padding:5px 2px!important;font-size:11px!important}body.fm-home #dashboard #phaseDesc{margin:4px 0!important;font-size:11px!important;line-height:1.35!important}body.fm-home #dashboard .stat-grid{gap:5px;margin-top:7px}body.fm-home #dashboard .stat{padding:7px 5px!important}body.fm-home #dashboard .stat b{font-size:18px!important}body.fm-home #dashboard .stat span{font-size:10px!important}body.fm-home #dashboard .dashboard-next-match-panel,body.fm-home #dashboard>.dashboard-standings-panel,body.fm-home #dashboard>.match-overview-panel{min-width:0;padding:9px!important}body.fm-home #dashboard #homeLeagueStandings .home-standings-row:nth-child(n+9){display:none!important}body.fm-home #dashboard .match-overview-grid{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)!important;gap:6px!important}body.fm-home #dashboard .recent-match-list,body.fm-home #dashboard .upcoming-match-list{gap:5px!important}body.fm-home #dashboard .recent-match-card,body.fm-home #dashboard .upcoming-match-card{min-width:0;min-height:72px!important;padding:6px!important}body.fm-home #dashboard .fm-db-home-actions button{min-width:0;white-space:normal;line-height:1.2}}
@media(min-width:760px) and (max-width:1199px) and (orientation:landscape){body.fm-home #dashboard{grid-template-columns:minmax(0,1fr) minmax(0,.9fr) minmax(0,1.25fr)!important;grid-template-areas:"identity identity identity" "schedule schedule schedule" "next standings matches"!important}body.fm-home #dashboard>.dashboard-performance-panel{display:none!important}body.fm-home #dashboard #homeLeagueStandings .home-standings-row:nth-child(n+7){display:none!important}}
@media(orientation:landscape) and (max-height:600px) and (min-width:500px){body.fm-home .wrap{width:calc(100% - 12px)!important;max-width:none!important;margin:0 6px!important;padding:5px 4px calc(54px + env(safe-area-inset-bottom))!important}body.fm-home.has-side-nav .wrap{width:calc(100% - 12px)!important;margin:0 6px!important;padding-left:4px!important}body.fm-home #dashboard{display:grid!important;grid-template-columns:minmax(0,1.05fr) minmax(0,.9fr) minmax(0,1.25fr)!important;grid-template-areas:"identity identity identity" "schedule schedule schedule" "next standings matches"!important;gap:5px!important}body.fm-home #dashboard>.dashboard-data-panel,body.fm-home #dashboard>.dashboard-performance-panel,body.fm-home #dashboard>.dashboard-records-panel{display:none!important}body.fm-home #dashboard>.dashboard-identity{min-height:0!important;padding:5px 9px!important;border-left-width:4px!important;border-radius:9px!important}body.fm-home #dashboard>.dashboard-identity .eyebrow,body.fm-home #dashboard>.dashboard-identity .hero-bottom{display:none!important}body.fm-home #dashboard .dashboard-identity .club-title{font-size:20px!important;line-height:1.05!important}body.fm-home #dashboard .dashboard-identity .club-meta{font-size:11px!important;margin-top:2px!important}body.fm-home #dashboard .dashboard-identity .pill{min-height:24px!important;padding:4px 7px!important;font-size:9px!important}body.fm-home #dashboard>.dashboard-schedule-panel{padding:6px 8px!important;border-radius:9px!important}body.fm-home #dashboard>.dashboard-schedule-panel>.row:first-child h2{margin:0!important;font-size:13px!important}body.fm-home #dashboard .stage-list{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:4px!important;margin:4px 0!important}body.fm-home #dashboard .stage{min-height:25px!important;padding:3px 1px!important;font-size:10px!important;border-radius:6px!important}body.fm-home #dashboard .stage.current:after{font-size:9px!important}body.fm-home #dashboard .roadmap-current,body.fm-home #dashboard #phaseDesc,body.fm-home #dashboard #phaseKicker{display:none!important}body.fm-home #dashboard #phaseTitle{font-size:13px!important;margin:2px 0 0!important}body.fm-home #dashboard #phaseProgress{min-height:22px!important;padding:3px 6px!important;font-size:9px!important}body.fm-home #dashboard>.dashboard-next-match-panel,body.fm-home #dashboard>.dashboard-standings-panel,body.fm-home #dashboard>.match-overview-panel{min-width:0;padding:6px!important;border-radius:9px!important}body.fm-home #dashboard>.dashboard-next-match-panel .row h2,body.fm-home #dashboard>.dashboard-standings-panel .row h2,body.fm-home #dashboard .match-overview-heading h2{margin:0!important;font-size:12px!important}body.fm-home #dashboard .dashboard-next-match-panel .pill,body.fm-home #dashboard .dashboard-standings-panel .pill{min-height:20px!important;padding:3px 6px!important;font-size:9px!important}body.fm-home #dashboard #nextMatch .match-card{min-height:53px!important;margin:4px 0!important;padding:5px!important;gap:4px!important}body.fm-home #dashboard #nextMatch .team-side .team-crest{width:23px!important;height:23px!important;flex-basis:23px!important}body.fm-home #dashboard #nextMatch .team-side b{font-size:11px!important}body.fm-home #dashboard #nextMatch .team-side small{font-size:9px!important;margin-top:2px!important}body.fm-home #dashboard #playMatch,body.fm-home #dashboard #viewSum{min-height:34px!important;margin-top:4px!important;padding:6px!important;font-size:12px!important;line-height:1.15!important;white-space:normal!important}body.fm-home #dashboard .quick-row{display:none!important}body.fm-home #dashboard .match-scouting-card{grid-template-columns:minmax(0,1fr) auto!important;gap:3px 5px!important;margin:3px 0!important;padding:5px!important}body.fm-home #dashboard .match-scouting-kicker{font-size:8px!important}body.fm-home #dashboard .match-scouting-line{gap:2px 6px!important;font-size:9px!important;line-height:1.2!important}body.fm-home #dashboard .match-scouting-line span{white-space:normal!important}body.fm-home #dashboard #openMatchTactics{min-height:28px!important;padding:4px 5px!important;font-size:9px!important;line-height:1.1!important;white-space:normal!important}body.fm-home #dashboard .home-standings-row{grid-template-columns:18px minmax(0,1fr) 38px 30px!important;gap:3px!important;min-height:21px!important;padding:2px 1px!important;font-size:10px!important}body.fm-home #dashboard .home-standings-team .team-crest{width:18px!important;height:18px!important;flex-basis:18px!important}body.fm-home #dashboard #homeLeagueStandings .home-standings-row:nth-child(n+6){display:none!important}body.fm-home #dashboard #openFullStandings{min-height:27px!important;margin-top:4px!important;padding:4px!important;font-size:10px!important}body.fm-home #dashboard .match-overview-grid{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)!important;gap:4px!important}body.fm-home #dashboard .match-overview-section{min-width:0;padding:4px!important}body.fm-home #dashboard .match-overview-heading{gap:3px!important;margin-bottom:4px!important}body.fm-home #dashboard .match-overview-en{display:none!important}body.fm-home #dashboard .recent-match-list,body.fm-home #dashboard .upcoming-match-list{grid-template-columns:minmax(0,1fr)!important;gap:3px!important}body.fm-home #dashboard .recent-match-card,body.fm-home #dashboard .upcoming-match-card{min-height:43px!important;padding:4px!important;font-size:9px!important}body.fm-home #dashboard .recent-match-card:nth-child(n+2),body.fm-home #dashboard .upcoming-match-card:nth-child(n+2){display:none!important}body.fm-home #dashboard .recent-match-score{font-size:13px!important}body.fm-home #dashboard .recent-match-opponent,body.fm-home #dashboard .upcoming-match-versus{font-size:10px!important}body.fm-home #dashboard .match-overview-empty{min-height:34px!important;padding:7px 3px!important;font-size:9px!important}#dashboard:not(.hidden){overflow:visible}#recruit{display:grid!important;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr)!important;grid-template-areas:"roulette roster"!important;align-items:stretch!important;gap:6px!important;margin-top:0!important}#recruit>.hero,#recruit>.recruit-db-panel{display:none!important}#recruit>.recruit-roulette-panel,#recruit>.recruit-roster-panel{grid-area:auto!important;min-width:0!important;margin:0!important;padding:7px!important;border-radius:10px!important}#recruit .step-head{margin-bottom:4px!important}#recruit .step-count{font-size:9px!important}#recruit .position{font-size:22px!important;margin:0!important}#recruit .progress{height:4px!important;margin:4px 0!important}#recruit .roulette-box{min-height:0!important;margin:4px 0!important;padding:6px!important;border-radius:10px!important}#recruit .roulette-box>.eyebrow{font-size:8px!important;letter-spacing:1px!important}#recruit .roulette-name{min-height:0!important;font-size:16px!important}#recruit .ro-reel{gap:5px!important;margin:0 0 4px!important}#recruit .ro-col{min-height:43px!important;padding:4px!important;gap:3px!important;border-radius:8px!important}#recruit .ro-col small{font-size:8px!important}#recruit .ro-col b{font-size:12px!important}#recruit .ro-col .ro-year{font-size:19px!important}#recruit .roulette-reveal-player{gap:4px!important;margin:3px auto 0!important}#recruit .roulette-player-face{width:62px!important;height:62px!important;border-width:2px!important}#recruit .roulette-player-initial{font-size:25px!important}#recruit .roulette-reveal-player .ro-player{min-height:0!important;font-size:17px!important;line-height:1.1!important}#recruit .roulette-team{margin-top:2px!important;font-size:9px!important}#recruit #spinBtn,#recruit #confirmPlayer,#recruit #enterSeason{min-height:36px!important;padding:6px!important;font-size:12px!important;line-height:1.15!important;white-space:normal!important}#recruit .roulette-budget{margin-top:3px!important;font-size:9px!important}#recruit #revealAction{margin-top:4px!important}#recruit .recruit-roulette-panel>.tiny{display:none!important}#recruit .recruit-roster-head{display:flex;align-items:center;flex-wrap:wrap;gap:4px!important;margin-bottom:5px!important}#recruit .recruit-roster-head h2{margin:0!important;font-size:13px!important}#recruit .recruit-roster-actions{display:flex;align-items:center;flex-wrap:wrap;gap:4px!important;margin-left:auto;min-width:0}#recruit .recruit-roster-actions button{min-width:0!important;min-height:30px!important;padding:4px 6px!important;font-size:9px!important;line-height:1.1!important;white-space:normal!important}#recruit .recruit-roster-actions .pill{min-height:22px!important;padding:3px 5px!important;font-size:9px!important}#recruit .recruit-roster-panel .roster{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:3px!important}#recruit .recruit-roster-panel .player-card{min-height:82px!important;padding:4px 1px!important;border-radius:8px!important}#recruit .recruit-roster-panel .player-card .pos{font-size:8px!important}#recruit .recruit-roster-panel .player-card .avatar{width:28px!important;height:28px!important;margin:3px auto!important}#recruit .recruit-roster-panel .player-card .name{font-size:10px!important}#recruit .recruit-roster-panel .player-card .club{display:none!important}#recruit .recruit-roster-panel .player-card .ovr{margin-top:3px!important;font-size:9px!important}#recruit .recruit-roster-progress{margin-top:5px!important;padding-top:5px!important}#recruit .recruit-roster-progress-head,#recruit .recruit-roster-progress small{font-size:9px!important}#recruit .recruit-roster-progress-track{height:5px!important;margin:4px 0!important}.tactics-panel>.row{display:grid!important;grid-template-columns:minmax(84px,.55fr) minmax(0,1.45fr)!important;gap:8px!important}.tactics-panel>.row button{min-width:0!important;min-height:44px!important;padding:8px!important;white-space:normal!important;overflow-wrap:anywhere;line-height:1.2!important}.fm-db-home-actions{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}.fm-db-home-actions button{display:flex!important;align-items:center!important;justify-content:center!important;min-width:0!important;min-height:44px!important;padding:7px!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:keep-all!important;line-height:1.2!important;font-size:12px!important}.match-scouting-card{grid-template-columns:minmax(0,1fr) minmax(0,auto)!important}.match-scouting-card>*{min-width:0!important}.match-scouting-line{flex-wrap:wrap!important;white-space:normal!important}.match-scouting-line span{white-space:normal!important}#openMatchTactics{min-width:0!important;max-width:100%!important;white-space:normal!important;line-height:1.15!important;overflow-wrap:anywhere!important}}
@media(max-width:759px){.tactics-panel>.row{grid-template-columns:1fr!important}.fm-db-home-actions{grid-template-columns:1fr!important}.setup-logo-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
@media(orientation:landscape) and (max-height:600px) and (min-width:500px){#landing{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)!important;grid-template-areas:"intro showcase" "cta cta"!important;gap:7px!important;align-content:start!important}#landing>.landing-hero{grid-area:intro!important;min-height:0!important;padding:10px!important;border-radius:12px!important}#landing .landing-hero .eyebrow{font-size:8px!important}#landing .landing-hero h1{font-size:28px!important;margin:8px 0!important}#landing .landing-hero p,#landing .landing-hero .hero-bottom,#landing .landing-hero .hero-mark{display:none!important}#landing>.showcase{grid-area:showcase!important;padding:8px!important;border-radius:12px!important}#landing .showcase-title{font-size:14px!important;margin-top:2px!important}#landing .showcase-copy{display:none!important}#landing .showcase-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important}#landing .showcase-card{min-height:74px!important;padding:5px!important;border-radius:8px!important}#landing .showcase-label{font-size:7px!important;letter-spacing:.4px!important}#landing .showcase-card strong{font-size:13px!important;margin:3px 0!important}#landing .mini-roster,#landing .mini-season{gap:2px!important;margin:3px 0!important}#landing .mini-roster i{width:19px!important;height:17px!important;font-size:6px!important}#landing .showcase-card small{font-size:7px!important}#landing>.landing-cta{grid-area:cta!important;padding:8px!important;border-radius:11px!important}#landing .landing-cta .row h2{font-size:13px!important;margin:0!important}#landing .landing-cta>p.tiny{display:none!important}#landing .landing-cta .landing-actions{grid-template-columns:repeat(4,minmax(0,1fr))!important;margin-top:5px!important;gap:5px!important}#landing .landing-cta .landing-actions button{min-height:34px!important;padding:5px!important;font-size:10px!important}}
`;
document.head.appendChild(holResponsivePolish);
function holEnsurePlayerProfileData(p){
 if(!p||p.career)return p;
 const pos=POS.includes(p.pos)?p.pos:"MID",rating=Math.max(65,Math.min(99,Number(p.r)||78));
 const generated=historicSeasonStats(pos,p.n||"",rating,Number(p.season)||Number(state?.season)||2026);
 p.stats=p.stats||{};p.stats.games=Number(p.stats.games||p.stats.gp)||0;p.stats.w=Number(p.stats.w||p.stats.wins)||0;
 p.abilities=p.abilities||{};
 ["laning","mechanics","teamfight","macro","consistency","championPool"].forEach(k=>{const v=Number(p.abilities[k]??p.stats[k]??p[k]);p.abilities[k]=Number.isFinite(v)&&v>0?Math.max(0,Math.min(100,Math.round(v))):generated[k]});
 if(!Number.isFinite(Number(p.bigGame))||Number(p.bigGame)<=0)p.bigGame=Math.max(65,Math.min(99,Math.round(rating+(generated.teamfight-rating)*.35)));
 return p;
}
function holPlayerProfileMarkup(p){
 holInitCareerRoster();holEnsurePlayerProfileData(p);
 const stats=p.stats||{},abilities=p.abilities||stats;
 const fields=[["라인전",abilities.laning??p.laning],["메카닉",abilities.mechanics??p.mechanics],["교전",abilities.teamfight??p.teamfight],["운영",abilities.macro??p.macro],["안정감",abilities.consistency??p.consistency],["챔피언 폭",abilities.championPool??p.championPool]];
 const val=x=>Math.max(0,Math.round(Number(x)||Number(p.r)||70));
 const statTone=v=>val(v)>=92?"high":val(v)>=80?"mid":"low";
 const rows=fields.map(([n,v])=>`<div class="hol-stat-row"><span>${n}</span><div class="hol-stat-track"><i class="${statTone(v)}" style="width:${Math.min(100,val(v))}%"></i></div><b class="hol-stat-value ${statTone(v)}">${val(v)}</b></div>`).join("");
 const photo=playerAvatarMarkup(p);
 const big=val(p.bigGame||70);
 const ovr=Number(p.r)||0;
 const games=Number(stats.games||stats.gp||0),wins=Number(stats.w||stats.wins||0);
 return `<div class="hol-player-modal-backdrop" id="holPlayerModal"><section class="hol-player-modal" role="dialog" aria-modal="true" aria-label="${fmSafeText(p.n)} 선수 프로필"><button class="hol-player-close" type="button" id="holPlayerClose" aria-label="프로필 닫기" title="닫기"></button><header class="hol-profile-head"><div class="hol-profile-photo">${photo}</div><div><small>PLAYER PROFILE · ${fmSafeText(p.pos||"—")}</small><h2>${fmSafeText(p.n||"선수")}</h2><p>${fmSafeText(p.team||p.currentTeam||"소속 미상")} · ${p.season||state.season||"—"} 시즌</p><div class="hol-ovr-row"><strong>OVR ${ovr}</strong><span>${holPlayerTier(p)}급</span></div></div></header><div class="hol-profile-grid"><section><h3>선수 능력치</h3>${rows}<div class="hol-player-biggame"><div><small>BIG GAME · 큰 경기 능력치</small><strong>${big}</strong></div><div class="hol-biggame-track"><i style="width:${big}%"></i></div></div></section><aside><h3>시즌 기록</h3>${p.career?holCareerProfileMarkup(p):""}<div class="hol-profile-metric"><small>경기 수</small><b>${games||"—"}</b></div><div class="hol-profile-metric"><small>승리</small><b>${wins||"—"}</b></div><div class="hol-profile-metric"><small>연봉</small><b>${Number(p.salary||HOL_TIER_SALARY[holTier(ovr)]||1).toFixed(1)}억</b></div><div class="hol-profile-metric"><small>계약 기간</small><b>${Number(p.contractSeasons)||0}시즌</b></div></aside></div></section></div>`;
}
function holOpenPlayerProfile(pos){
 const idx=POS.indexOf(pos);const p=(state?.roster||[]).find(x=>x.pos===pos)||(idx>=0?(state?.roster||[])[idx]:null);if(!p)return;
 document.getElementById("holPlayerModal")?.remove();
 document.body.insertAdjacentHTML("beforeend",holPlayerProfileMarkup(p));
 const modal=$("holPlayerModal"),close=()=>modal?.remove();
 $("holPlayerClose").onclick=close;
 modal.addEventListener("click",e=>{if(e.target===modal)close()});
 document.addEventListener("keydown",function esc(e){if(e.key==="Escape"){close();document.removeEventListener("keydown",esc)}},{once:true});
}
document.addEventListener("click",e=>{
 const card=e.target.closest(".player-card[data-player-pos]");
 if(card&&!card.classList.contains("empty"))holOpenPlayerProfile(card.dataset.playerPos);
});
document.addEventListener("keydown",e=>{
 const card=e.target.closest?.(".player-card[data-player-pos]");
 if(card&&!card.classList.contains("empty")&&(e.key==="Enter"||e.key===" ")){
  e.preventDefault();holOpenPlayerProfile(card.dataset.playerPos);
 }
});

/* hol-v5-37 시즌 스킵 → 대회 스킵: 스프링 정규·스프링 플옵·MSI·서머 정규·서머 플옵·월즈 단위로 자동 진행 */
function holStageKey(){if(!state||state.phase>=4)return "done";return (state.phase===0||state.phase===2)?state.phase+(state.round<9?"r":"p"):String(state.phase);}
function holStageName(){const key=holStageKey();return ({"0r":"스프링 정규시즌","0p":"스프링 플레이오프","1":"MSI","2r":"서머 정규시즌","2p":"서머 플레이오프","3":"월즈"})[key]||"시즌";}
function holSyncStageSkipLabel(){const btn=$("quickSeason");if(!btn||!state)return;btn.textContent=state.phase>=4?"⏩ 시즌 종료":`⏩ ${holStageName()} 결과 바로보기`;btn.disabled=state.phase>=4;}
$("quickSeason").onclick=async()=>{
 if(matchBusy||!state||state.phase>=4)return;
 const name=holStageName(),key=holStageKey();
 if(!await holConfirm(`${name}의 남은 경기를 자동 진행할까요?`))return;
 const startLen=(state.results||[]).length;let failed=false;
 quickMode=true;
 try{let g=0;while(state.phase<4&&holStageKey()===key&&g++<60){const m=makeMatch();state.currentDraft=null;applyMatchResult(simulateMatch(m));}}
 catch(e){failed=true;console.error("Stage simulation error",e);if(state&&(state.phase>=4||state.finished)){state.phase=4;state.finished=true;finishSeason()}else toast(`자동 진행 오류: ${String(e?.message||e).slice(0,100)}`)}
 finally{quickMode=false}
 if(state&&state.phase<4){try{save()}catch{}renderDashboard();show("dashboard");if(!failed){try{holShowStageSkipResult(key,name,startLen)}catch(e){console.error("Stage result view error",e);toast(`${name} 결과가 반영됐습니다. 다음: ${holStageName()}`)}}}
 holSyncStageSkipLabel();
};
/* hol-v5-47 대회 스킵 결과 화면: 스킵 후 토스트만 뜨던 것을 최종 순위·우승팀·우리 팀 성적 창으로 (시즌 마지막 대회는 시즌 보고서가 대신 보여줌) */
function holStageSkipSummary(key,name){
 if(key==="0r"||key==="2r"){
  const ph=Number(key[0]),{order,place}=leagueFinal(ph),info={};
  (state.leagueTable||[]).forEach(x=>info[x.n]=`${x.w}승 ${x.l}패`);
  return {ph,name:PHASES[ph]?.name||name,kind:"regular",order,info,place};
 }
 const ph=key.endsWith("p")?Number(key[0])+10:Number(key);
 const x=(state.summaries||[]).find(y=>y.ph===ph);
 if(x)x.shown=1;
 return x||null;
}
function holShowStageSkipResult(key,name,startLen){
 const x=holStageSkipSummary(key,name);
 if(!x||!x.order?.length){toast(`${name} 결과가 반영됐습니다. 다음: ${holStageName()}`);return}
 const played=(state.results||[]).slice(startLen),w=played.filter(r=>r?.win).length,l=played.length-w;
 const champ=x.kind==="regular"?null:(x.champion||x.order[0]);
 const placeLabel=x.kind==="regular"?`정규 ${x.place}위`:(x.place===1?"🏆 우승":`최종 ${x.place}위`);
 const nextName=state.phase>=4?"시즌 종료":holStageName();
 const chips=[
  `<div><small>우리 팀 순위</small><b>${placeLabel}</b></div>`,
  `<div><small>자동 진행 전적</small><b>${played.length?`${w}승 ${l}패`:"—"}</b></div>`,
  champ?`<div><small>우승팀</small><b>${teamBadgeMarkup(champ)} ${fmSafeText(champ)}</b></div>`:`<div><small>1위</small><b>${teamBadgeMarkup(x.order[0])} ${fmSafeText(x.order[0])}</b></div>`,
  `<div><small>다음 대회</small><b>${fmSafeText(nextName)}</b>${key==="0p"?`<em class="${state.seasonQualification?.msi?"ok":"no"}">${state.seasonQualification?.msi?"MSI 진출 확정":"MSI 진출 실패"}</em>`:""}</div>`
 ].join("");
 openSum(`${name} 결과`,`<div class="hol-skip-result">${sumRows(x).replace(/^(<div class="sum-hero">[\s\S]*?<\/div>)/,`$1<div class="hol-skip-chips">${chips}</div><div class="hol-skip-sub">최종 순위</div>`)}<button class="hol-skip-ok" onclick="document.getElementById('closeMatch').click()">확인</button></div>`);
 [$("matchBody"),$("matchModal")].forEach(el=>{if(el)el.scrollTop=0});
}
{const holRenderDashboardBeforeStageSkip=renderDashboard;renderDashboard=function(...args){const result=holRenderDashboardBeforeStageSkip.apply(this,args);try{holSyncStageSkipLabel()}catch{}return result};}


// V5.37 선수 DB·전력 계산 정리 (2026-12-01)
// 1) 대표픽: gol.gg 2026 시즌(없으면 2025) 챔피언 폭 상위 4개. 행 형식은 기존 카탈로그와 같음.
{const HOL_SIGNATURE_2027={"frog":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5203/season-S16/split-ALL/tournament-ALL/","rows":[["Gnar",7,17,58.8,0,0,0,""],["Renekton",6,14,50,0,0,0,""],["Jayce",6,11,54.5,0,0,0,""],["Yorick",5,10,40,0,0,0,""]]},"blaber":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1634/season-S16/split-ALL/tournament-ALL/","rows":[["JarvanIV",7,15,66.7,0,0,0,""],["MonkeyKing",7,15,53.3,0,0,0,""],["Sejuani",6,10,60,0,0,0,""],["Nocturne",6,10,50,0,0,0,""]]},"loki":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4861/season-S16/split-ALL/tournament-ALL/","rows":[["Orianna",6,9,55.6,0,0,0,""],["Sylas",6,6,66.7,0,0,0,""],["Syndra",6,5,80,0,0,0,""],["Akali",4,5,40,0,0,0,""]]},"kryra":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5905/season-S16/split-ALL/tournament-ALL/","rows":[["Pantheon",5,10,30,0,0,0,""],["Nocturne",4,5,40,0,0,0,""],["JarvanIV",4,5,40,0,0,0,""],["DrMundo",5,4,50,0,0,0,""]]},"toasty":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4597/season-S16/split-ALL/tournament-ALL/","rows":[["Taliyah",7,11,90.9,0,0,0,""],["Ryze",7,14,57.1,0,0,0,""],["Viktor",6,12,50,0,0,0,""],["Orianna",7,9,77.8,0,0,0,""]]},"zamudo":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4595/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",7,13,61.5,0,0,0,""],["Jayce",7,5,100,0,0,0,""],["Gnar",7,5,100,0,0,0,""],["Olaf",5,4,50,0,0,0,""]]},"yukino":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4873/season-S16/split-ALL/tournament-ALL/","rows":[["JarvanIV",7,17,58.8,0,0,0,""],["Vi",7,20,40,0,0,0,""],["XinZhao",7,12,66.7,0,0,0,""],["Pantheon",6,13,38.5,0,0,0,""]]},"hwichan":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/6620/season-S16/split-ALL/tournament-ALL/","rows":[["Akali",7,20,65,0,0,0,""],["Taliyah",6,12,50,0,0,0,""],["Orianna",6,11,54.5,0,0,0,""],["Ahri",6,9,66.7,0,0,0,""]]},"zven":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/481/season-S16/split-ALL/tournament-ALL/","rows":[["Corki",7,17,82.4,0,0,0,""],["Yunara",6,12,41.7,0,0,0,""],["Varus",6,9,66.7,0,0,0,""],["Sivir",6,7,71.4,0,0,0,""]]},"cryogen":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/6344/season-S16/split-ALL/tournament-ALL/","rows":[["Karma",7,13,69.2,0,0,0,""],["Bard",6,12,58.3,0,0,0,""],["Lulu",6,12,50,0,0,0,""],["Nautilus",6,9,66.7,0,0,0,""]]},"inspired":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1501/season-S16/split-ALL/tournament-ALL/","rows":[["XinZhao",7,18,66.7,0,0,0,""],["MonkeyKing",7,17,64.7,0,0,0,""],["Nocturne",7,15,53.3,0,0,0,""],["JarvanIV",7,11,72.7,0,0,0,""]]},"saint":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5123/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,15,66.7,0,0,0,""],["Viktor",7,12,66.7,0,0,0,""],["Ahri",6,11,63.6,0,0,0,""],["Sylas",6,11,63.6,0,0,0,""]]},"berserker":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3322/season-S16/split-ALL/tournament-ALL/","rows":[["Yunara",7,21,66.7,0,0,0,""],["Ezreal",7,19,63.2,0,0,0,""],["Lucian",7,17,58.8,0,0,0,""],["Varus",6,8,75,0,0,0,""]]},"isles":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2358/season-S16/split-ALL/tournament-ALL/","rows":[["Lulu",7,21,66.7,0,0,0,""],["Milio",7,14,57.1,0,0,0,""],["Alistar",7,13,61.5,0,0,0,""],["Nautilus",6,14,42.9,0,0,0,""]]},"darkwings":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3801/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,15,53.3,0,0,0,""],["Viktor",6,13,46.2,0,0,0,""],["Orianna",6,10,60,0,0,0,""],["Anivia",6,6,83.3,0,0,0,""]]},"rahel":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3896/season-S16/split-ALL/tournament-ALL/","rows":[["Caitlyn",7,11,81.8,0,0,0,""],["Jhin",6,14,35.7,0,0,0,""],["Ezreal",7,8,87.5,0,0,0,""],["Kaisa",5,9,44.4,0,0,0,""]]},"huhi":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/579/season-S16/split-ALL/tournament-ALL/","rows":[["Bard",7,14,64.3,0,0,0,""],["Seraphine",6,10,50,0,0,0,""],["Rakan",5,9,44.4,0,0,0,""],["Leona",7,4,100,0,0,0,""]]},"clear":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3421/season-S16/split-ALL/tournament-ALL/","rows":[["Renekton",7,20,65,0,0,0,""],["KSante",7,22,54.5,0,0,0,""],["Rumble",7,17,70.6,0,0,0,""],["Gnar",5,13,23.1,0,0,0,""]]},"gryffinn":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4612/season-S16/split-ALL/tournament-ALL/","rows":[["Pantheon",6,12,58.3,0,0,0,""],["Shyvana",6,8,75,0,0,0,""],["MonkeyKing",6,9,55.6,0,0,0,""],["Nocturne",6,8,62.5,0,0,0,""]]},"quad":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2648/season-S16/split-ALL/tournament-ALL/","rows":[["Orianna",7,11,81.8,0,0,0,""],["Annie",6,12,58.3,0,0,0,""],["Sylas",5,7,57.1,0,0,0,""],["Cassiopeia",5,7,57.1,0,0,0,""]]},"massu":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4885/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",7,17,76.5,0,0,0,""],["Kalista",5,9,44.4,0,0,0,""],["Lucian",5,7,57.1,0,0,0,""],["Yunara",6,6,66.7,0,0,0,""]]},"vulcan":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1301/season-S16/split-ALL/tournament-ALL/","rows":[["Bard",7,14,57.1,0,0,0,""],["Nautilus",6,12,50,0,0,0,""],["Alistar",6,10,70,0,0,0,""],["Nami",6,10,70,0,0,0,""]]},"fbi":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1138/season-S16/split-ALL/tournament-ALL/","rows":[["Lucian",4,6,33.3,0,0,0,""],["Ezreal",4,7,14.3,0,0,0,""],["Yunara",4,6,16.7,0,0,0,""],["Jhin",4,5,20,0,0,0,""]]},"ackerman":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3640/season-S16/split-ALL/tournament-ALL/","rows":[["Alistar",7,13,76.9,0,0,0,""],["Rakan",7,9,88.9,0,0,0,""],["Bard",6,11,54.5,0,0,0,""],["Karma",6,9,55.6,0,0,0,""]]},"impact":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/46/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",6,13,46.2,0,0,0,""],["Renekton",6,12,41.7,0,0,0,""],["KSante",6,10,60,0,0,0,""],["Sion",6,9,55.6,0,0,0,""]]},"soboro":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4232/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",6,12,58.3,0,0,0,""],["Ambessa",5,8,50,0,0,0,""],["Renekton",5,8,37.5,0,0,0,""],["KSante",5,6,50,0,0,0,""]]},"yike":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3406/season-S16/split-ALL/tournament-ALL/","rows":[["Vi",7,25,84,0,0,0,""],["MonkeyKing",7,19,63.2,0,0,0,""],["JarvanIV",7,16,81.3,0,0,0,""],["Pantheon",7,15,60,0,0,0,""]]},"vladi":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4188/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",6,9,66.7,0,0,0,""],["Azir",5,8,50,0,0,0,""],["Orianna",5,8,37.5,0,0,0,""],["Taliyah",4,8,25,0,0,0,""]]},"doggo":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3737/season-S16/split-ALL/tournament-ALL/","rows":[["Lucian",6,13,53.8,0,0,0,""],["Ezreal",6,10,50,0,0,0,""],["Kaisa",5,12,33.3,0,0,0,""],["Ashe",6,5,80,0,0,0,""]]},"rooster":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4547/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",5,10,30,0,0,0,""],["Gnar",5,8,50,0,0,0,""],["Jayce",4,8,25,0,0,0,""],["KSante",4,7,14.3,0,0,0,""]]},"lyncas":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3482/season-S16/split-ALL/tournament-ALL/","rows":[["Pantheon",7,13,92.3,0,0,0,""],["MonkeyKing",6,14,50,0,0,0,""],["JarvanIV",6,14,35.7,0,0,0,""],["Aatrox",6,8,75,0,0,0,""]]},"mikyx":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/698/season-S16/split-ALL/tournament-ALL/","rows":[["Rell",4,9,22.2,0,0,0,""],["Nautilus",4,7,28.6,0,0,0,""],["Rakan",5,5,60,0,0,0,""],["Nami",5,5,60,0,0,0,""]]},"myrwn":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4310/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",7,21,61.9,0,0,0,""],["Ambessa",7,13,61.5,0,0,0,""],["Renekton",6,10,70,0,0,0,""],["Jayce",5,9,44.4,0,0,0,""]]},"thayger":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4793/season-S16/split-ALL/tournament-ALL/","rows":[["MonkeyKing",7,18,94.4,0,0,0,""],["JarvanIV",7,14,78.6,0,0,0,""],["XinZhao",7,14,64.3,0,0,0,""],["Naafiri",7,12,83.3,0,0,0,""]]},"feisty":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4234/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,22,68.2,0,0,0,""],["Orianna",7,16,56.3,0,0,0,""],["Taliyah",7,13,69.2,0,0,0,""],["Galio",7,10,80,0,0,0,""]]},"harpoon":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3289/season-S16/split-ALL/tournament-ALL/","rows":[["Yunara",7,24,62.5,0,0,0,""],["Ashe",7,20,80,0,0,0,""],["Caitlyn",7,15,80,0,0,0,""],["Ezreal",7,16,56.3,0,0,0,""]]},"piero":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4216/season-S16/split-ALL/tournament-ALL/","rows":[["Lulu",7,22,68.2,0,0,0,""],["Alistar",7,17,82.4,0,0,0,""],["Rell",7,16,62.5,0,0,0,""],["Bard",6,10,70,0,0,0,""]]},"canna":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2671/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",7,36,66.7,0,0,0,""],["Gnar",7,18,77.8,0,0,0,""],["Jayce",7,12,75,0,0,0,""],["Sion",7,14,57.1,0,0,0,""]]},"kyeahoo":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5264/season-S16/split-ALL/tournament-ALL/","rows":[["Azir",7,17,70.6,0,0,0,""],["Ryze",7,16,68.8,0,0,0,""],["Viktor",7,15,73.3,0,0,0,""],["Orianna",7,16,56.3,0,0,0,""]]},"caliste":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4900/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",7,22,50,0,0,0,""],["Ashe",7,18,72.2,0,0,0,""],["Caitlyn",7,15,73.3,0,0,0,""],["Yunara",7,14,78.6,0,0,0,""]]},"busio":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4500/season-S16/split-ALL/tournament-ALL/","rows":[["Seraphine",7,20,70,0,0,0,""],["Lulu",7,14,92.9,0,0,0,""],["Bard",7,17,58.8,0,0,0,""],["Leona",7,11,90.9,0,0,0,""]]},"elyoya":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2719/season-S16/split-ALL/tournament-ALL/","rows":[["Pantheon",7,14,78.6,0,0,0,""],["Vi",7,15,60,0,0,0,""],["JarvanIV",6,15,46.7,0,0,0,""],["XinZhao",6,14,42.9,0,0,0,""]]},"jojopyun":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3544/season-S16/split-ALL/tournament-ALL/","rows":[["Anivia",7,13,61.5,0,0,0,""],["Taliyah",7,9,100,0,0,0,""],["Akali",6,11,63.6,0,0,0,""],["Ryze",6,15,33.3,0,0,0,""]]},"carzzy":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1584/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",7,13,61.5,0,0,0,""],["Lucian",7,13,61.5,0,0,0,""],["Caitlyn",6,10,70,0,0,0,""],["Corki",5,11,36.4,0,0,0,""]]},"alvaro":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4634/season-S16/split-ALL/tournament-ALL/","rows":[["Neeko",7,13,69.2,0,0,0,""],["Seraphine",7,14,57.1,0,0,0,""],["Lulu",6,13,46.2,0,0,0,""],["Karma",6,12,41.7,0,0,0,""]]},"zest":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4244/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",7,15,66.7,0,0,0,""],["Jayce",6,13,53.8,0,0,0,""],["Gnar",6,12,50,0,0,0,""],["Ambessa",7,7,85.7,0,0,0,""]]},"rhilech":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4439/season-S16/split-ALL/tournament-ALL/","rows":[["Aatrox",7,9,88.9,0,0,0,""],["XinZhao",6,11,54.5,0,0,0,""],["Zaahen",6,9,66.7,0,0,0,""],["Pantheon",6,9,55.6,0,0,0,""]]},"karis":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3324/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,28,42.9,0,0,0,""],["Akali",7,18,61.1,0,0,0,""],["Ahri",7,16,62.5,0,0,0,""],["Azir",6,12,41.7,0,0,0,""]]},"supa":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2717/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",7,22,45.5,0,0,0,""],["Ashe",7,12,75,0,0,0,""],["Caitlyn",7,12,66.7,0,0,0,""],["Yunara",6,14,50,0,0,0,""]]},"parus":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4455/season-S16/split-ALL/tournament-ALL/","rows":[["Bard",7,15,60,0,0,0,""],["Lulu",6,13,46.2,0,0,0,""],["Milio",5,10,40,0,0,0,""],["Seraphine",6,6,83.3,0,0,0,""]]},"kryze":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2577/season-S16/split-ALL/tournament-ALL/","rows":[["Gnar",7,23,69.6,0,0,0,""],["Rumble",7,18,77.8,0,0,0,""],["KSante",7,20,65,0,0,0,""],["Sion",7,12,66.7,0,0,0,""]]},"zicssi":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3999/season-S16/split-ALL/tournament-ALL/","rows":[["XinZhao",7,22,77.3,0,0,0,""],["MonkeyKing",7,20,80,0,0,0,""],["Vi",7,17,64.7,0,0,0,""],["Pantheon",6,10,70,0,0,0,""]]},"slowq":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3873/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,9,88.9,0,0,0,""],["Anivia",6,6,66.7,0,0,0,""],["LeBlanc",5,6,50,0,0,0,""],["Ahri",7,4,100,0,0,0,""]]},"3xa":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3194/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",7,9,88.9,0,0,0,""],["Varus",7,9,77.8,0,0,0,""],["Corki",6,6,83.3,0,0,0,""],["Jhin",6,6,66.7,0,0,0,""]]},"lospa":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4248/season-S16/split-ALL/tournament-ALL/","rows":[["Alistar",6,11,54.5,0,0,0,""],["Lulu",5,10,30,0,0,0,""],["Karma",5,8,37.5,0,0,0,""],["Nautilus",5,7,42.9,0,0,0,""]]},"adam":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3489/season-S16/split-ALL/tournament-ALL/","rows":[["Sion",6,9,66.7,0,0,0,""],["Renekton",5,6,50,0,0,0,""],["Ambessa",6,4,75,0,0,0,""],["Rumble",6,4,75,0,0,0,""]]},"daglas":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4348/season-S16/split-ALL/tournament-ALL/","rows":[["JarvanIV",5,9,44.4,0,0,0,""],["Pantheon",5,7,57.1,0,0,0,""],["DrMundo",6,5,80,0,0,0,""],["XinZhao",4,8,25,0,0,0,""]]},"kamiloo":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4913/season-S16/split-ALL/tournament-ALL/","rows":[["Aurora",6,11,63.6,0,0,0,""],["Ryze",6,14,35.7,0,0,0,""],["Anivia",7,7,85.7,0,0,0,""],["Orianna",7,6,100,0,0,0,""]]},"samd":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3047/season-S16/split-ALL/tournament-ALL/","rows":[["Yunara",7,12,66.7,0,0,0,""],["Lucian",6,11,45.5,0,0,0,""],["Caitlyn",6,9,55.6,0,0,0,""],["Ashe",6,8,62.5,0,0,0,""]]},"fleshy":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4411/season-S16/split-ALL/tournament-ALL/","rows":[["Bard",7,16,56.3,0,0,0,""],["Milio",7,11,72.7,0,0,0,""],["Rakan",6,10,70,0,0,0,""],["Nami",6,9,55.6,0,0,0,""]]},"tracyn":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4326/season-S16/split-ALL/tournament-ALL/","rows":[["Ambessa",6,13,38.5,0,0,0,""],["KSante",5,14,14.3,0,0,0,""],["Gnar",5,7,57.1,0,0,0,""],["Rumble",4,7,14.3,0,0,0,""]]},"razork":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1491/season-S16/split-ALL/tournament-ALL/","rows":[["JarvanIV",6,14,50,0,0,0,""],["Pantheon",5,12,33.3,0,0,0,""],["XinZhao",5,7,42.9,0,0,0,""],["Vi",5,6,50,0,0,0,""]]},"jackies":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3266/season-S16/split-ALL/tournament-ALL/","rows":[["Orianna",6,11,54.5,0,0,0,""],["Ryze",6,12,41.7,0,0,0,""],["Taliyah",6,8,75,0,0,0,""],["Azir",5,11,36.4,0,0,0,""]]},"hype":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3694/season-S16/split-ALL/tournament-ALL/","rows":[["Yunara",7,7,85.7,0,0,0,""],["Lucian",5,9,44.4,0,0,0,""],["Ashe",6,6,83.3,0,0,0,""],["Corki",7,5,100,0,0,0,""]]},"jun":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3425/season-S16/split-ALL/tournament-ALL/","rows":[["Bard",6,15,46.7,0,0,0,""],["Rakan",7,12,66.7,0,0,0,""],["Seraphine",6,12,50,0,0,0,""],["Nautilus",5,7,57.1,0,0,0,""]]},"gakgos":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5456/season-S16/split-ALL/tournament-ALL/","rows":[["KSante",7,14,64.3,0,0,0,""],["Rumble",7,15,53.3,0,0,0,""],["Jayce",6,14,50,0,0,0,""],["Ambessa",6,8,62.5,0,0,0,""]]},"sheo":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3248/season-S16/split-ALL/tournament-ALL/","rows":[["XinZhao",5,7,42.9,0,0,0,""],["MonkeyKing",4,8,25,0,0,0,""],["DrMundo",5,6,50,0,0,0,""],["Pantheon",4,6,33.3,0,0,0,""]]},"guti":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4756/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,18,61.1,0,0,0,""],["Viktor",7,15,66.7,0,0,0,""],["Azir",7,15,53.3,0,0,0,""],["Orianna",6,14,50,0,0,0,""]]},"jopa":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3574/season-S16/split-ALL/tournament-ALL/","rows":[["Corki",5,12,25,0,0,0,""],["Ezreal",5,8,37.5,0,0,0,""],["Varus",5,6,50,0,0,0,""],["Yunara",4,8,12.5,0,0,0,""]]},"targamas":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1218/season-S16/split-ALL/tournament-ALL/","rows":[["Bard",7,8,100,0,0,0,""],["Nami",6,5,80,0,0,0,""],["Alistar",6,4,75,0,0,0,""],["Nautilus",6,4,75,0,0,0,""]]},"diable":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4943/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",7,29,44.8,0,0,0,""],["Lucian",7,15,53.3,0,0,0,""],["Jhin",7,13,61.5,0,0,0,""],["Yunara",6,16,31.3,0,0,0,""]]},"zdz":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2217/season-S16/split-ALL/tournament-ALL/","rows":[["KSante",6,11,45.5,0,0,0,""],["Rumble",5,9,44.4,0,0,0,""],["Ambessa",5,8,37.5,0,0,0,""],["Gnar",5,7,42.9,0,0,0,""]]},"bulldog":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3974/season-S16/split-ALL/tournament-ALL/","rows":[["Azir",7,6,100,0,0,0,""],["Yone",7,6,100,0,0,0,""],["Ryze",4,8,25,0,0,0,""],["Cassiopeia",5,6,50,0,0,0,""]]},"leave":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4305/season-S16/split-ALL/tournament-ALL/","rows":[["Jhin",5,9,33.3,0,0,0,""],["Yunara",4,9,22.2,0,0,0,""],["Ezreal",4,10,10,0,0,0,""],["Varus",5,6,50,0,0,0,""]]},"parukia":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/6490/season-S16/split-ALL/tournament-ALL/","rows":[["Rell",5,11,18.2,0,0,0,""],["Neeko",7,4,100,0,0,0,""],["Bard",5,5,60,0,0,0,""],["Nautilus",4,6,33.3,0,0,0,""]]},"wei":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/388/season-S16/split-ALL/tournament-ALL/","rows":[["Nocturne",7,16,62.5,0,0,0,""],["JarvanIV",7,15,60,0,0,0,""],["XinZhao",6,17,35.3,0,0,0,""],["Naafiri",6,13,46.2,0,0,0,""]]},"assum":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4767/season-S16/split-ALL/tournament-ALL/","rows":[["Jhin",6,13,46.2,0,0,0,""],["Yunara",6,13,38.5,0,0,0,""],["Lucian",6,10,50,0,0,0,""],["Corki",5,7,57.1,0,0,0,""]]},"xiaoxu":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4918/season-S16/split-ALL/tournament-ALL/","rows":[["Renekton",7,27,66.7,0,0,0,""],["Rumble",7,27,48.1,0,0,0,""],["Jax",7,17,64.7,0,0,0,""],["Ambessa",7,20,35,0,0,0,""]]},"junjia":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2907/season-S16/split-ALL/tournament-ALL/","rows":[["JarvanIV",7,27,55.6,0,0,0,""],["Vi",7,23,65.2,0,0,0,""],["Nocturne",7,19,47.4,0,0,0,""],["Trundle",7,11,72.7,0,0,0,""]]},"hongq":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5904/season-S16/split-ALL/tournament-ALL/","rows":[["Viktor",7,16,56.3,0,0,0,""],["TwistedFate",7,15,60,0,0,0,""],["Orianna",7,14,64.3,0,0,0,""],["Ahri",7,14,57.1,0,0,0,""]]},"gala":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1931/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",7,18,50,0,0,0,""],["Ashe",7,16,62.5,0,0,0,""],["Jhin",6,17,41.2,0,0,0,""],["Yunara",6,16,43.8,0,0,0,""]]},"vampire":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5359/season-S16/split-ALL/tournament-ALL/","rows":[["Nautilus",7,21,42.9,0,0,0,""],["Lulu",7,17,58.8,0,0,0,""],["Karma",7,16,62.5,0,0,0,""],["Seraphine",7,17,47.1,0,0,0,""]]},"burdol":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4119/season-S16/split-ALL/tournament-ALL/","rows":[["Ambessa",6,14,35.7,0,0,0,""],["Rumble",6,10,50,0,0,0,""],["Gnar",6,8,75,0,0,0,""],["Yorick",5,10,30,0,0,0,""]]},"heng":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3350/season-S16/split-ALL/tournament-ALL/","rows":[["Naafiri",6,12,58.3,0,0,0,""],["Skarner",6,12,50,0,0,0,""],["Nocturne",6,10,60,0,0,0,""],["LeeSin",6,9,66.7,0,0,0,""]]},"tangyuan":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4919/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,19,36.8,0,0,0,""],["Akali",6,12,58.3,0,0,0,""],["Ahri",6,11,63.6,0,0,0,""],["Syndra",6,12,50,0,0,0,""]]},"shaoye":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5368/season-S16/split-ALL/tournament-ALL/","rows":[["Lucian",7,18,55.6,0,0,0,""],["Corki",6,12,58.3,0,0,0,""],["Jhin",5,11,27.3,0,0,0,""],["Sivir",6,7,71.4,0,0,0,""]]},"sheer":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5351/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",6,11,63.6,0,0,0,""],["Gnar",6,12,50,0,0,0,""],["Sion",5,5,60,0,0,0,""],["KSante",4,5,40,0,0,0,""]]},"nia":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/7088/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",5,5,60,0,0,0,""],["Galio",5,4,50,0,0,0,""],["Akali",4,5,20,0,0,0,""],["Sylas",4,3,33.3,0,0,0,""]]},"1xn":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5177/season-S16/split-ALL/tournament-ALL/","rows":[["Yunara",7,8,87.5,0,0,0,""],["Ezreal",6,8,62.5,0,0,0,""],["Corki",6,6,66.7,0,0,0,""],["Lucian",4,7,28.6,0,0,0,""]]},"ycx":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5950/season-S16/split-ALL/tournament-ALL/","rows":[["Nami",6,6,83.3,0,0,0,""],["Nautilus",4,8,25,0,0,0,""],["Seraphine",7,4,100,0,0,0,""],["Lulu",4,6,33.3,0,0,0,""]]},"hoya":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2918/season-S16/split-ALL/tournament-ALL/","rows":[["Gnar",7,18,77.8,0,0,0,""],["Renekton",7,9,77.8,0,0,0,""],["Varus",5,8,50,0,0,0,""],["Jayce",5,8,50,0,0,0,""]]},"guwon":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4209/season-S16/split-ALL/tournament-ALL/","rows":[["Vi",7,15,66.7,0,0,0,""],["Qiyana",6,12,50,0,0,0,""],["Naafiri",6,8,75,0,0,0,""],["Nocturne",6,8,62.5,0,0,0,""]]},"care":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4580/season-S16/split-ALL/tournament-ALL/","rows":[["Azir",6,12,58.3,0,0,0,""],["Ahri",6,11,63.6,0,0,0,""],["Ryze",6,11,54.5,0,0,0,""],["Cassiopeia",6,9,66.7,0,0,0,""]]},"photic":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2622/season-S16/split-ALL/tournament-ALL/","rows":[["Sivir",5,10,40,0,0,0,""],["Yunara",5,10,40,0,0,0,""],["Ezreal",6,8,62.5,0,0,0,""],["Ashe",5,9,44.4,0,0,0,""]]},"fengyue":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/6658/season-S16/split-ALL/tournament-ALL/","rows":[["Seraphine",7,17,76.5,0,0,0,""],["Alistar",7,12,75,0,0,0,""],["Rakan",7,11,81.8,0,0,0,""],["Nautilus",7,12,66.7,0,0,0,""]]},"cube":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/564/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",7,21,52.4,0,0,0,""],["KSante",7,20,40,0,0,0,""],["Sion",7,18,44.4,0,0,0,""],["Yorick",6,15,33.3,0,0,0,""]]},"about":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5923/season-S16/split-ALL/tournament-ALL/","rows":[["Ezreal",7,24,54.2,0,0,0,""],["Corki",7,18,44.4,0,0,0,""],["Varus",6,16,43.8,0,0,0,""],["Lucian",6,16,37.5,0,0,0,""]]},"erha":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/6335/season-S16/split-ALL/tournament-ALL/","rows":[["Nautilus",7,18,61.1,0,0,0,""],["Bard",7,16,62.5,0,0,0,""],["Neeko",7,16,56.3,0,0,0,""],["Milio",6,15,40,0,0,0,""]]},"keshi":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/6683/season-S16/split-ALL/tournament-ALL/","rows":[["Ambessa",6,13,53.8,0,0,0,""],["Rumble",5,11,36.4,0,0,0,""],["Jayce",5,11,27.3,0,0,0,""],["KSante",5,9,44.4,0,0,0,""]]},"junhao":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5944/season-S16/split-ALL/tournament-ALL/","rows":[["JarvanIV",5,13,30.8,0,0,0,""],["LeeSin",6,10,50,0,0,0,""],["Pantheon",6,8,75,0,0,0,""],["XinZhao",5,11,36.4,0,0,0,""]]},"heru":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/6684/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,21,33.3,0,0,0,""],["Annie",6,9,66.7,0,0,0,""],["Orianna",5,7,42.9,0,0,0,""],["Ahri",4,7,28.6,0,0,0,""]]},"ahn":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4403/season-S16/split-ALL/tournament-ALL/","rows":[["Sivir",6,8,75,0,0,0,""],["Jhin",5,11,18.2,0,0,0,""],["Ashe",6,6,66.7,0,0,0,""],["Ezreal",4,7,28.6,0,0,0,""]]},"feather":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5196/season-S16/split-ALL/tournament-ALL/","rows":[["Nautilus",6,16,25,0,0,0,""],["Seraphine",6,12,50,0,0,0,""],["Bard",5,11,27.3,0,0,0,""],["Shen",6,7,71.4,0,0,0,""]]},"zuian":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5770/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",7,14,71.4,0,0,0,""],["Jayce",6,15,46.7,0,0,0,""],["Ambessa",7,11,72.7,0,0,0,""],["KSante",6,10,60,0,0,0,""]]},"creme":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3906/season-S16/split-ALL/tournament-ALL/","rows":[["Ahri",7,14,78.6,0,0,0,""],["Ryze",7,17,47.1,0,0,0,""],["Azir",7,18,38.9,0,0,0,""],["Orianna",6,15,46.7,0,0,0,""]]},"zhuo":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/3352/season-S16/split-ALL/tournament-ALL/","rows":[["Lulu",6,16,43.8,0,0,0,""],["Milio",6,15,46.7,0,0,0,""],["Seraphine",6,13,53.8,0,0,0,""],["Nautilus",6,11,63.6,0,0,0,""]]},"re0":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/6765/season-S16/split-ALL/tournament-ALL/","rows":[["XinZhao",5,6,50,0,0,0,""],["Vi",5,5,60,0,0,0,""],["Pantheon",4,3,33.3,0,0,0,""]]},"hery":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/4891/season-S16/split-ALL/tournament-ALL/","rows":[["Ambessa",6,6,66.7,0,0,0,""],["Rumble",5,6,50,0,0,0,""],["Gnar",5,4,50,0,0,0,""],["Zaahen",5,3,66.7,0,0,0,""]]},"climber":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5951/season-S16/split-ALL/tournament-ALL/","rows":[["Pantheon",7,4,100,0,0,0,""],["JarvanIV",4,4,25,0,0,0,""]]},"saber":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/5946/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",5,5,60,0,0,0,""],["Aurora",5,4,50,0,0,0,""],["Orianna",4,3,33.3,0,0,0,""],["Ahri",4,3,0,0,0,0,""]]},"xiaoxia":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/6178/season-S16/split-ALL/tournament-ALL/","rows":[["Seraphine",4,5,40,0,0,0,""],["Nami",5,4,50,0,0,0,""],["Rell",4,3,33.3,0,0,0,""],["Alistar",4,3,0,0,0,0,""]]},"jiejie":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/2324/season-S16/split-ALL/tournament-ALL/","rows":[["Vi",7,21,52.4,0,0,0,""],["JarvanIV",7,19,47.4,0,0,0,""],["Pantheon",6,14,42.9,0,0,0,""],["Nocturne",5,13,23.1,0,0,0,""]]},"theshy":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1075/season-S16/split-ALL/tournament-ALL/","rows":[["Rumble",5,8,50,0,0,0,""],["Gnar",6,6,66.7,0,0,0,""],["KSante",6,5,80,0,0,0,""],["Olaf",6,4,75,0,0,0,""]]},"rookie":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/109/season-S16/split-ALL/tournament-ALL/","rows":[["Orianna",7,10,80,0,0,0,""],["Syndra",6,12,50,0,0,0,""],["Aurora",6,8,75,0,0,0,""],["Ryze",5,10,40,0,0,0,""]]},"crisp":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1169/season-S16/split-ALL/tournament-ALL/","rows":[["Milio",7,13,69.2,0,0,0,""],["Karma",7,9,77.8,0,0,0,""],["Rell",5,10,40,0,0,0,""],["Lulu",5,5,60,0,0,0,""]]},"tian":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/1269/season-S16/split-ALL/tournament-ALL/","rows":[["JarvanIV",7,16,68.8,0,0,0,""],["Vi",7,13,69.2,0,0,0,""],["LeeSin",6,13,53.8,0,0,0,""],["Pantheon",6,12,50,0,0,0,""]]},"xiaohu":{"y":2026,"scope":"시즌","src":"https://gol.gg/players/player-stats/347/season-S16/split-ALL/tournament-ALL/","rows":[["Ryze",7,15,66.7,0,0,0,""],["Azir",6,11,45.5,0,0,0,""],["Cassiopeia",6,8,62.5,0,0,0,""],["Aurora",5,8,37.5,0,0,0,""]]},"ale":{"y":2025,"scope":"시즌","src":"https://gol.gg/players/player-stats/1968/season-S15/split-ALL/tournament-ALL/","rows":[["Renekton",6,9,66.7,0,0,0,""],["Sion",6,9,66.7,0,0,0,""],["Rumble",7,6,100,0,0,0,""],["Ornn",5,8,50,0,0,0,""]]},"linfeng":{"y":2025,"scope":"시즌","src":"https://gol.gg/players/player-stats/5670/season-S15/split-ALL/tournament-ALL/","rows":[["Aurora",4,5,40,0,0,0,""],["Orianna",5,3,66.7,0,0,0,""],["Ahri",5,3,66.7,0,0,0,""]]},"lp":{"y":2025,"scope":"시즌","src":"https://gol.gg/players/player-stats/4106/season-S15/split-ALL/tournament-ALL/","rows":[["MissFortune",6,4,75,0,0,0,""],["Varus",4,4,25,0,0,0,""]]}};
 for(const [key,card] of Object.entries(HOL_SIGNATURE_2027)){
  const cards=FM_SIGNATURE_CATALOG[key]=FM_SIGNATURE_CATALOG[key]||{};
  cards["2027"]=card;
  if(!cards[String(card.y)])cards[String(card.y)]=card;
 }}
// 2) 2027 해외 카드: 개별 평가가 없는 카드는 같은 포지션 2026 카드의 실적 능력치를 이어받는다.
const HOL_UNKNOWN_CARD_OVR={LCK:80,LPL:82,LEC:82,LCS:80,LCP:78};
function holInherit2026Ratings(){
 const keys=["laning","mechanics","teamfight","macro","consistency","championPool"];
 for(const pos of POS){
  for(const p of PLAYERS[pos]){
   if(Number(p.season)!==2027||p.hiddenTeam)continue;
   if(GLOBAL_OVR_2027[pos]?.[p.n]!=null)continue;
   const prev=PLAYERS[pos].filter(x=>x!==p&&x.n===p.n&&Number(x.season)===2026&&!x.hiddenTeam).sort((a,b)=>(Number(b.r)||0)-(Number(a.r)||0))[0];
   if(!prev||!(Number(prev.r)>0)){
    // 2026 기록 카드도 없는 선수는 리그 기본값까지만 올린다(79 일괄값 보정).
    const lg=Object.keys(ROSTERS_BY_LEAGUE_2027).find(l=>Object.values(ROSTERS_BY_LEAGUE_2027[l]).some(ns=>ns.includes(p.n)));
    const base=HOL_UNKNOWN_CARD_OVR[lg];const old=Number(p.r)||79;
    if(base&&old<base){const d=base-old;p.r=base;p.stats={...(p.stats||{})};for(const k of keys)if(typeof p.stats[k]==="number")p.stats[k]=Math.min(99,p.stats[k]+d);p.leagueBaseline2027=true}
    continue;
   }
   p.r=Number(prev.r);
   p.stats={...(p.stats||{})};
   for(const k of keys)if(typeof prev.stats?.[k]==="number")p.stats[k]=prev.stats[k];
   if(prev.abilities)p.abilities={...prev.abilities};
   p.inheritedFrom2026=true;
  }
 }
}
holInherit2026Ratings();
// 3) AI 팀 전력: 고정 전력표 대신 해당 시즌 로스터 5명의 OVR 평균 + 지역 보정.
//    국제전에서 LCK·LPL이 우위, LEC가 다음, LCS·LCP가 도전자 위치가 되도록 맞춘 값.
const HOL_REGION_OFFSET={LCK:0,LPL:0,LEC:-1,LCS:-3,LCP:-3};
const HOL_EMPTY_SLOT_OVR=78;
const holTeamRatingCache=new Map();
function holAiTeamRoster(name,season){
 const books=season>=2027?[ROSTERS_BY_LEAGUE_2027,ROSTERS_BY_LEAGUE]:[ROSTERS_BY_LEAGUE,ROSTERS_BY_LEAGUE_2027];
 for(const book of books)for(const [league,teams] of Object.entries(book))if(teams[name])return {league,names:teams[name]};
 return null;
}
function holEnemyDraftOvr(n,i){try{return Number(holAiCard(POS[i],n,Number(state?.season)||2027)?.r)||88}catch(e){return 88}}
function holAiCard(pos,n,season){
 if(!n||n==="미정"||n==="공석")return null;
 const cards=(PLAYERS[pos]||[]).filter(p=>p.n===n&&!p.hiddenTeam);
 if(!cards.length)return null;
 return cards.filter(p=>Number(p.season)<=season).sort((a,b)=>Number(b.season)-Number(a.season))[0]||cards.sort((a,b)=>Number(a.season)-Number(b.season))[0];
}
function holAiTeamRating(name,season){
 const key=name+"|"+season;if(holTeamRatingCache.has(key))return holTeamRatingCache.get(key);
 const found=holAiTeamRoster(name,season);let value=null;
 if(found){
  const cards=POS.map((pos,i)=>holAiCard(pos,found.names[i],season));
  // 카드가 없는 실존 선수는 빈자리(78) 대신 리그 기본값으로 본다.
  const ovrs=cards.map((c,i)=>Number(c?.r)||((found.names[i]&&!/미정|공석/.test(found.names[i]))?(HOL_UNKNOWN_CARD_OVR[found.league]||80):HOL_EMPTY_SLOT_OVR));
  // 내 팀(teamPower)과 같은 기준: 함께 우승한 경력 등 팀 케미·시너지도 더한다.
  let bonus=0;try{const real=cards.filter(Boolean);if(real.length===5&&typeof holTeamChemistry==="function"){const c=holTeamChemistry(real.map((p,i)=>({...p,pos:POS[i]})));bonus=(Number(c.chemistry)||0)+(Number(c.synergy)||0)}}catch(e){}
  value=Math.round((ovrs.reduce((a,b)=>a+b,0)/ovrs.length+bonus+(HOL_REGION_OFFSET[found.league]||0))*10)/10;
 }
 holTeamRatingCache.set(key,value);return value;
}
{const holLegacyTeamRating=teamRating;
 teamRating=function(name){
  if(typeof state!=="undefined"&&state&&name===state.club)return teamPower();
  const season=Number(state?.season)||2027;
  if(season>=2026){const v=holAiTeamRating(name,season);if(v!=null)return v;}
  return holLegacyTeamRating(name);
 };}
// 상대 선수 능력치도 내 선수와 같은 방식(카드 OVR에 맞춘 커리어 능력치)으로 계산한다.
// 예전엔 내 선수는 커리어 능력치, 상대는 기록 기반 원시값을 써서 같은 선수도 상대 쪽이 5~6점 낮았다.
{const holBuildEnemyMatchRosterBase=buildEnemyMatchRoster;
 buildEnemyMatchRoster=function(draft,opponent,oppRating){
  return holBuildEnemyMatchRosterBase(draft,opponent,oppRating).map((p,i)=>{
   if(!p||p.career||typeof holCareerOverall!=="function")return p;
   const pos=POS[i],original=Number(p.r)||Number(oppRating)||85;
   const initial=p.abilities||((typeof p.stats?.laning==="number")?p.stats:null)||globalStatProfile(pos,p.n,original);
   const verified=typeof FM_TOURNAMENT_RATINGS!=="undefined"&&FM_TOURNAMENT_RATINGS[pos+"|"+p.n+"|"+holCardYear(p)];
   const base=verified?fmEvidenceAttributes(p,pos):initial;
   const abilities=Object.fromEntries(HOL_CAREER_ATTRIBUTES.map(k=>[k,Number(base?.[k])||original]));
   const offset=original-holCareerOverall(abilities);
   for(const k of ["laning","teamfight","macro"])abilities[k]+=offset;
   const out={...p,pos,abilities:{...abilities},career:{abilities}};delete out.phaseStats;return out;
  });
 };}

/* ===== V5.38: 아카이브 팀 추가·보강 (2012 CJ 엔투스 프로스트, 2014 KT 애로우즈, 2022 JDG, 2024 LNG, 2023 TES, 2021 FPX, 2019 G2·2020 쑤닝 대표픽/사진) =====
   대표픽: Leaguepedia ScoreboardPlayers 해당 연도 팀 경기 기록(경기수/승률). 사진·로고: Leaguepedia(static.wikia.nocookie.net). */
for(const [pos,name,team,year,r,ach] of [
 ["TOP","Shy","CJ Entus Frost",2012,91,"월즈 준우승"],["JUG","CloudTemplar","CJ Entus Frost",2012,92,"월즈 준우승"],["MID","RapidStar","CJ Entus Frost",2012,90,"월즈 준우승"],["ADC","Woong","CJ Entus Frost",2012,89,"월즈 준우승"],["SUP","MadLife","CJ Entus Frost",2012,95,"월즈 준우승"],
 ["TOP","369","JD Gaming",2022,93,"LPL 우승"],["JUG","Kanavi","JD Gaming",2022,96,"LPL 우승"],["MID","Yagao","JD Gaming",2022,91,"LPL 우승"],["ADC","Hope","JD Gaming",2022,92,"LPL 우승"],["SUP","Missing","JD Gaming",2022,93,"LPL 우승"],
 ["TOP","Zika","LNG Esports",2024,90,"월즈 진출"],["JUG","Weiwei","LNG Esports",2024,91,"월즈 진출"],["MID","Scout","LNG Esports",2024,95,"월즈 진출"],["ADC","GALA","LNG Esports",2024,94,"월즈 진출"],["SUP","Hang","LNG Esports",2024,91,"월즈 진출"],
 ["TOP","Wayward","Top Esports",2023,90,"월즈 진출"],["JUG","Tian","Top Esports",2023,94,"월즈 진출"],["MID","Rookie","Top Esports",2023,95,"월즈 진출"],["ADC","JackeyLove","Top Esports",2023,95,"월즈 진출"],["SUP","Mark","Top Esports",2023,92,"월즈 진출"],
 ["TOP","Nuguri","FunPlus Phoenix",2021,93,"LPL 2021"],["JUG","Tian","FunPlus Phoenix",2021,92,"LPL 2021"],["MID","Doinb","FunPlus Phoenix",2021,94,"LPL 2021"],["ADC","Lwx","FunPlus Phoenix",2021,91,"LPL 2021"],["SUP","Crisp","FunPlus Phoenix",2021,92,"LPL 2021"],
 ["TOP","Ssumday","KT Rolster Arrows",2014,91,"LCK 우승"],["JUG","KaKAO","KT Rolster Arrows",2014,94,"LCK 우승"],["MID","Rookie","KT Rolster Arrows",2014,93,"LCK 우승"],["ADC","Arrow","KT Rolster Arrows",2014,92,"LCK 우승"],["SUP","Hachani","KT Rolster Arrows",2014,90,"LCK 우승"]
]){
 addHistoricSeasonCard(pos,name,team,year,r);
 const card=PLAYERS[pos].find(p=>p.n===name&&Number(p.season)===year);
 if(card){card.ach=ach;card.achievementTeam=`${team} (${year})`;card.historicalSource="historical roster";card.ovrModelVersion=40}
}
{
 const sig=(year,src,rows)=>({y:year,scope:"시즌",src,rows:rows.map(([c,g,w],i)=>[c,[7,6,6,5,5][i]||4,g,Math.round(w/g*1000)/10,0,0,0,""])});
 const lp="https://lol.fandom.com/wiki/Special:CargoTables/ScoreboardPlayers";
 const rows={
  shy:[2012,[["Jax",15,12],["Vladimir",6,4],["Irelia",4,2],["Jayce",4,2],["Singed",4,3]]],
  cloudtemplar:[2012,[["Shen",17,13],["Skarner",12,10],["Amumu",11,6],["Maokai",8,6],["DrMundo",4,1]]],
  rapidstar:[2012,[["Anivia",9,5],["Karthus",9,6],["Cassiopeia",5,5],["Diana",5,3],["Ahri",4,3]]],
  woong:[2012,[["Ezreal",14,9],["Corki",11,8],["MissFortune",8,5],["Kennen",6,6],["Graves",5,4]]],
  madlife:[2012,[["Sona",16,12],["Alistar",9,7],["Janna",8,3],["Zyra",8,4],["Blitzcrank",4,4]]],
  ssumday:[2014,[["Gragas",5,4],["Renekton",5,2],["Maokai",4,3],["Shyvana",4,2],["Jax",5,3]]],
  kakao:[2014,[["LeeSin",13,8],["Elise",10,5],["Khazix",8,3],["Nocturne",3,3],["Evelynn",2,2]]],
  rookie:[2014,[["Orianna",8,4],["Lulu",7,4],["Yasuo",5,4],["Syndra",4,3],["Ryze",4,1]]],
  arrow:[2014,[["KogMaw",12,9],["Twitch",7,7],["Lucian",5,2],["Corki",3,1],["Ezreal",3,1]]],
  hachani:[2014,[["Alistar",7,4],["Morgana",6,5],["Thresh",5,4],["Leona",4,2],["Nami",4,1]]],
  wunder:[2019,[["Irelia",11,5],["Ryze",9,4],["Kled",8,6],["Neeko",7,6],["Jayce",6,4]]],
  jankos:[2019,[["JarvanIV",16,9],["Elise",12,8],["RekSai",12,9],["Olaf",10,8],["Sejuani",10,8]]],
  caps:[2019,[["Sylas",11,9],["Akali",10,6],["Ryze",10,7],["LeBlanc",7,3],["Syndra",6,6]]],
  perkz:[2019,[["Xayah",21,18],["KaiSa",12,8],["Lucian",9,5],["Yasuo",9,7],["Ezreal",8,4]]],
  mikyx:[2019,[["Rakan",21,18],["TahmKench",8,4],["Galio",7,3],["Gragas",7,5],["Thresh",7,7]]],
  bin:[2020,[["Renekton",21,14],["MonkeyKing",16,10],["Gangplank",11,7],["Jax",10,8],["Ornn",8,1]]],
  sofm:[2020,[["LeeSin",21,11],["JarvanIV",20,16],["Graves",18,9],["Trundle",15,9],["Olaf",7,5]]],
  angel:[2020,[["Syndra",25,18],["Zoe",22,12],["Galio",11,7],["Orianna",10,5],["Azir",9,5]]],
  huanfeng:[2020,[["Ezreal",22,14],["MissFortune",22,11],["Aphelios",17,8],["Jhin",16,12],["Ashe",15,10]]],
  "369":[2022,[["Kennen",22,13],["Sion",12,8],["Gangplank",11,8],["Gragas",10,5],["Jayce",10,5]]],
  kanavi:[2022,[["Viego",27,22],["LeeSin",16,7],["XinZhao",12,8],["Vi",10,7],["MonkeyKing",10,9]]],
  yagao:[2022,[["Ahri",24,17],["Viktor",17,11],["Taliyah",14,11],["Ryze",13,10],["Sylas",12,8]]],
  hope:[2022,[["Aphelios",36,27],["Jinx",24,16],["Ezreal",10,6],["Kalista",10,8],["Lucian",10,6]]],
  missing:[2022,[["Nautilus",26,15],["Lulu",19,10],["Leona",16,8],["Nami",10,6],["Thresh",10,10]]],
  zika:[2024,[["KSante",20,9],["Aatrox",9,4],["Jax",9,4],["Gnar",6,4],["Camille",5,4]]],
  weiwei:[2024,[["Sejuani",13,9],["Maokai",11,7],["Vi",10,8],["XinZhao",9,4],["Nidalee",8,5]]],
  scout:[2024,[["Azir",14,8],["Corki",13,8],["Yone",12,8],["Tristana",11,7],["Ahri",8,5]]],
  gala:[2024,[["Senna",15,9],["Ezreal",13,8],["Varus",13,7],["Jhin",9,6],["KaiSa",8,5]]],
  hang:[2024,[["Nautilus",18,12],["Rakan",16,8],["Leona",10,8],["Rell",10,7],["Alistar",7,2]]],
  "tian#2023":[2023,[["Sejuani",26,13],["MonkeyKing",19,9],["Vi",18,13],["Maokai",17,13],["LeeSin",7,4]]],
  "rookie#2023":[2023,[["Jayce",20,15],["Ahri",19,13],["Azir",15,8],["Annie",7,3],["LeBlanc",7,4]]],
  "jackeylove#2023":[2023,[["Varus",17,10],["Xayah",17,6],["Lucian",14,10],["Zeri",12,5],["Aphelios",10,5]]],
  "nuguri#2021":[2021,[["Jayce",24,15],["Gnar",19,13],["Kennen",10,8],["Renekton",8,7],["Irelia",7,5]]],
  "tian#2021":[2021,[["Viego",15,13],["Volibear",10,6],["Hecarim",8,6],["Olaf",8,6],["Diana",7,5]]],
  "doinb#2021":[2021,[["Orianna",14,12],["Viktor",12,7],["Kled",10,6],["Akali",7,6],["Rumble",7,3]]],
  "lwx#2021":[2021,[["KaiSa",30,21],["Aphelios",21,14],["Tristana",15,10],["Varus",11,7],["Senna",7,5]]],
  "crisp#2021":[2021,[["Rell",26,18],["Leona",14,7],["Thresh",13,10],["Alistar",12,8],["Rakan",10,9]]],
  wayward:[2023,[["KSante",20,14],["Gragas",9,6],["Gnar",8,4],["Ornn",7,5],["Renekton",7,2]]],
  mark:[2023,[["Nautilus",26,15],["Nami",13,9],["Lulu",10,6],["Rakan",10,3],["Milio",7,4]]],
  swordart:[2020,[["Leona",25,18],["Nautilus",20,11],["Bard",17,11],["TahmKench",13,5],["Thresh",12,6]]]
 };
 for(const [rawKey,[year,list]] of Object.entries(rows)){
  const key=rawKey.split("#")[0];
  FM_SIGNATURE_CATALOG[key]=FM_SIGNATURE_CATALOG[key]||{};
  if(!FM_SIGNATURE_CATALOG[key][String(year)])FM_SIGNATURE_CATALOG[key][String(year)]=sig(year,lp,list);
 }
 const wikia=(path,w=320)=>`https://static.wikia.nocookie.net/lolesports_gamepedia_en/images/${path}/revision/latest/scale-to-width-down/${w}`;
 const photos=[
  ["shy","5/58/Azubufshy.jpg",2012,"CJ Entus Frost"],["cloudtemplar","6/67/CJFrostCloudTemplar.jpg",2012,"CJ Entus Frost"],
  ["rapidstar","e/ee/Azubufrapidstar.jpg",2012,"CJ Entus Frost"],["woong","0/09/Azubufwoong.jpg",2012,"CJ Entus Frost"],
  ["madlife","5/55/Azfmadlife.jpeg",2012,"CJ Entus Frost"],
  ["ssumday","1/15/KT_SSumday_2015_Split_2.png",2014,"KT Rolster Arrows"],["kakao","f/f0/KT_Arrows_KaKAO.jpg",2014,"KT Rolster Arrows"],
  ["arrow","d/d5/KT_Arrows_Arrow.jpg",2014,"KT Rolster Arrows"],["hachani","2/2b/KT_Arrows_Hachani_2.jpg",2014,"KT Rolster Arrows"],
  ["wunder","a/af/G2_Wunder_2019_WC.png",2019,"G2 Esports"],["jankos","e/ed/G2_Jankos_2019_WC.png",2019,"G2 Esports"],
  ["caps","d/da/G2_Caps_2019_WC.png",2019,"G2 Esports"],["perkz","7/70/G2_Perkz_2019_WC.png",2019,"G2 Esports"],
  ["mikyx","c/cf/G2_Mikyx_2019_WC.png",2019,"G2 Esports"],
  ["bin","2/26/SN_Bin_2020_WC.png",2020,"Suning"],["sofm","8/83/SN_SofM_2020_WC.png",2020,"Suning"],
  ["angel","e/e4/SN_Angel_2020_WC.png",2020,"Suning"],["huanfeng","4/46/SN_huanfeng_2020_WC.png",2020,"Suning"],
  ["swordart","1/18/SN_SwordArt_2020_WC.png",2020,"Suning"],
  ["wayward","6/6b/TES_Wayward_2023_Split_2.png",2023,"Top Esports"],["tian","b/b4/TES_Tian_2023_Split_2.png",2023,"Top Esports"],
  ["rookie","e/e4/TES_Rookie_2023_Split_1.png",2023,"Top Esports"],["jackeylove","1/1c/TES_JackeyLove_2023_Split_2.png",2023,"Top Esports"],
  ["mark","d/d8/TES_Mark_2023_Split_2.png",2023,"Top Esports"],
  ["nuguri","9/94/FPX_Nuguri_2021_WC.png",2021,"FunPlus Phoenix"],["tian","9/9e/FPX_Tian_2021_WC.png",2021,"FunPlus Phoenix"],
  ["doinb","f/ff/FPX_Doinb_2021_WC.png",2021,"FunPlus Phoenix"],["lwx","3/3e/FPX_Lwx_2021_WC.png",2021,"FunPlus Phoenix"],
  ["crisp","2/22/FPX_Crisp_2021_WC.png",2021,"FunPlus Phoenix"],
  ["369","b/bc/JDG_369_2022_Worlds.png",2022,"JD Gaming"],["kanavi","b/bb/JDG_Kanavi_2022_Worlds.png",2022,"JD Gaming"],
  ["yagao","0/0e/JDG_Yagao_2022_Worlds.png",2022,"JD Gaming"],["hope","2/22/JDG_Hope_2022_Worlds.png",2022,"JD Gaming"],
  ["missing","a/af/JDG_Missing_2022_Worlds.png",2022,"JD Gaming"],
  ["zika","0/05/LNG_Zika_Worlds_2024.png",2024,"LNG Esports"],["weiwei","3/3c/LNG_Weiwei_Worlds_2024.png",2024,"LNG Esports"],
  ["scout","e/e2/LNG_Scout_Worlds_2024.png",2024,"LNG Esports"],["gala","d/dc/LNG_GALA_Worlds_2024.png",2024,"LNG Esports"],
  ["hang","5/5c/LNG_Hang_Worlds_2024.png",2024,"LNG Esports"]
 ];
 for(const [key,path,year,team] of photos){
  const list=FM_PLAYER_PORTRAITS[key]=FM_PLAYER_PORTRAITS[key]||[];
  if(!list.some(x=>Number(x[1])===year&&x[2]===team))list.push([wikia(path),year,team]);
 }
 Object.assign(TEAM_LOGOS,{
  "CJ Entus Frost":wikia("6/69/CJ_Entus_Frostlogo_square.png",128),
  "KT Rolster Arrows":wikia("c/c6/KT_Rolster_Arrowslogo_square.png",128)
 });
 Object.assign(TEAM_ACCENTS,{"CJ Entus Frost":"#2E7DD7","KT Rolster Arrows":"#E1251B"});
}

/* ===== V5.39 자동밴픽 현실화: 2026 실제 대회 픽·밴·바텀 듀오 빈도 반영 =====
   출처: Leaguepedia ScoreboardGames, 2026-03~11 LCK·LPL·LEC·LCS·LCP·MSI·월즈 1,500경기(팀 3,000개).
   라인별로 실제 대회에서 거의 안 나오는 픽(애니·갈리오 서폿 등)은 선수 대표픽이 아니면 크게 감점,
   자주 나오는 픽·밴과 실제 바텀 듀오는 가점. 양쪽 자동밴픽에 똑같이 적용되므로 동전력 승률에는 영향 없음. */
// 자동 밴픽 프로 분포 보정표(V5.50): 자동 밴픽을 반복 실행해 2026 프로 라인별 픽·밴·봇듀 비율에 맞춘 챔피언별 가감점.
var HOL_DRAFT_CALIB={"role":{"TOP":{"Aatrox":34.7,"Ambessa":-17.4,"Anivia":32.7,"Aurora":35.4,"Camille":40,"DrMundo":40,"Fiora":35.5,"Galio":37.7,"Gnar":-21.2,"Gragas":28.4,"Gwen":29.3,"Jax":30,"Jayce":8.7,"KSante":-6.5,"Kennen":34.3,"Kled":27,"Malphite":30.1,"Olaf":17.7,"Renekton":-7.1,"Rumble":-39.5,"Shen":35.6,"Sion":3.7,"Trundle":32.7,"TwistedFate":37.5,"Varus":40,"Vayne":40,"Volibear":37.9,"Yorick":27.4,"Zaahen":19.7},"JUG":{"Aatrox":21.4,"Ambessa":-1.6,"ChoGath":38.9,"DrMundo":-5,"Hecarim":34.8,"JarvanIV":-36.6,"Jayce":37.2,"LeeSin":-4.1,"Maokai":19,"MonkeyKing":3.9,"Naafiri":11.2,"Nidalee":29.1,"Nocturne":-7.4,"Olaf":24.2,"Pantheon":-1.2,"Poppy":14.5,"Qiyana":36.1,"Sejuani":7.9,"Shyvana":27.4,"Skarner":32.8,"Sylas":-0.9,"Trundle":24.5,"Vi":-20.5,"XinZhao":-14.9,"Zaahen":-0.5},"MID":{"Ahri":-5.2,"Akali":3,"Anivia":18.5,"Annie":23.2,"Aurora":11.7,"Azir":-2.9,"Cassiopeia":3.8,"Galio":11.7,"Hwei":36.5,"Jayce":32.5,"KSante":-2.6,"LeBlanc":14.1,"Lissandra":35.7,"Locke":35.8,"Mel":33.9,"Orianna":-24.5,"Ryze":-34,"Sylas":22.6,"Syndra":3.4,"Taliyah":4.7,"Tristana":36.1,"TwistedFate":31.1,"Viktor":5.8,"Yone":12.4,"Zoe":-0.7},"ADC":{"Aphelios":16.7,"Ashe":-18.3,"Caitlyn":11.2,"Cassiopeia":36.2,"Corki":4.3,"Draven":36.1,"Ezreal":-33.7,"Jhin":-7.8,"Jinx":39.4,"KaiSa":8.7,"Kalista":21,"Mel":40,"MissFortune":5.7,"Senna":17.8,"Sivir":20.9,"Syndra":34.7,"Taliyah":14.8,"Tristana":40,"Varus":-11.8,"Viktor":33.1,"Xayah":0.8,"Xerath":37.2,"Yunara":-26.1,"Zeri":40,"Ziggs":19.1},"SUP":{"Alistar":-22,"Bard":-16.5,"Blitzcrank":38.2,"Braum":34.4,"Camille":34.9,"Elise":38,"Leona":10.1,"Lulu":-19.8,"Lux":17.8,"Nami":12.7,"Nautilus":-12.5,"Neeko":-7.7,"Poppy":35,"Pyke":37.2,"Rakan":-7.3,"Rell":11.9,"RenataGlasc":19.2,"Seraphine":-13.2,"Shen":30.2,"Thresh":18.3,"Yuumi":40}},"ban":{"Ahri":-14.4,"Akali":3,"Alistar":-21.9,"Ambessa":-15.9,"Anivia":1.8,"Annie":2,"Ashe":-27.1,"Azir":-10,"Bard":-15.9,"Camille":9.8,"Cassiopeia":4.4,"Corki":-12.2,"Ezreal":-30.4,"Galio":-2.3,"Gnar":-16.6,"JarvanIV":-33.5,"Jayce":-4.6,"Jhin":-15.8,"KSante":-11.3,"KaiSa":1.5,"Kalista":-3.9,"Karma":-2.1,"LeeSin":-7.2,"Locke":13.5,"Lucian":-7.7,"Lulu":-20.1,"Milio":-11.6,"MonkeyKing":-5.5,"Naafiri":-5,"Nautilus":-11.9,"Neeko":-18.9,"Nocturne":11.9,"Olaf":12.2,"Orianna":-14,"Pantheon":-8.3,"Poppy":16.7,"Qiyana":7.2,"Rakan":-4.2,"RenataGlasc":-2,"Renekton":-7.9,"Rumble":-23.9,"Ryze":-29.2,"Seraphine":-14,"Shen":6.9,"Sion":-5.3,"Sivir":0.9,"Skarner":5.1,"Sylas":4.2,"Syndra":-5.4,"Taliyah":-3.7,"Trundle":5.6,"TwistedFate":8.5,"Varus":-12.4,"Vayne":14.3,"Vi":8.2,"Viktor":-7.4,"XinZhao":-18.1,"Yunara":-33.6,"Ziggs":3.6},"duo":{"Aphelios+Thresh":9.7,"Ashe+Seraphine":-1.5,"Caitlyn+Bard":-6.6,"Caitlyn+Karma":17,"Caitlyn+Lux":17.2,"Corki+Alistar":-12.7,"Corki+Nami":6.7,"Corki+Nautilus":-19.2,"Corki+Rell":-0.6,"Corki+Shen":-1.7,"Ezreal+Alistar":-20,"Ezreal+Bard":-20,"Ezreal+Camille":-10.7,"Ezreal+Karma":-7.8,"Ezreal+Leona":-20,"Ezreal+Nautilus":-20,"Ezreal+Neeko":-20,"Ezreal+Rell":-12.7,"Ezreal+Seraphine":-18.5,"Ezreal+Shen":-13.7,"Jhin+Alistar":-18.9,"Jhin+Bard":-13.1,"Jhin+Camille":1.8,"Jhin+Karma":9.6,"Jhin+Leona":-19.1,"Jhin+Nautilus":-11.1,"Jhin+Rell":-4.3,"Jhin+Shen":-0.7,"KaiSa+Alistar":-6.7,"KaiSa+Leona":-11.5,"KaiSa+Nautilus":-1.4,"KaiSa+Neeko":7.2,"KaiSa+Rell":3.3,"KaiSa+Shen":17.4,"Kalista+RenataGlasc":20,"KogMaw+Lulu":-3.2,"Lucian+Milio":11,"Lucian+Nami":9.8,"MissFortune+Nautilus":-9.6,"MissFortune+Neeko":-2.5,"MissFortune+Rell":-7.7,"Senna+Nautilus":-4.2,"Sivir+Alistar":-13.2,"Sivir+Bard":-11.2,"Sivir+Karma":9.3,"Sivir+Shen":-0.6,"Varus+Alistar":-20,"Varus+Bard":-20,"Varus+Nautilus":-20,"Varus+Neeko":-19.6,"Varus+Rell":-19,"Xayah+Rakan":-14.8,"Yunara+Lulu":-17.2,"Zeri+Yuumi":20,"Ziggs+Alistar":-11.3,"Ziggs+Camille":18.4,"Ziggs+Nautilus":-7.5,"Ziggs+Rell":-1.4,"Ziggs+Shen":14.9}};
const HOL_PRO_DRAFT_2026={
 role:{
  TOP:{Rumble:392,Ambessa:307,KSante:293,Olaf:250,Gnar:247,Jayce:244,Renekton:151,Jax:92,Yorick:92,Camille:86,Sion:85,Ornn:64,Zaahen:62,Gwen:50,Galio:50,Vayne:46,Aatrox:46,DrMundo:39,Kled:38,Varus:37,Shen:35,Gragas:24,TwistedFate:21,Kennen:19,Malphite:19,Aurora:18,Trundle:18,Anivia:17,Volibear:14,Fiora:13,Irelia:11,Tristana:11,Yasuo:9,ChoGath:9,Yone:8,Poppy:8,Mordekaiser:8,Akali:7,Nasus:7,Gangplank:5},
  JUG:{JarvanIV:389,LeeSin:352,Vi:269,Naafiri:257,Pantheon:237,MonkeyKing:229,XinZhao:228,Nocturne:178,Qiyana:167,Skarner:166,Trundle:133,Maokai:57,ChoGath:49,Sejuani:39,Poppy:38,Hecarim:22,Shyvana:18,Olaf:18,Aatrox:17,Jayce:16,Nidalee:12,Khazix:11,Viego:10,Lillia:10,Zaahen:9,Malphite:8,RekSai:6,Graves:6,Nasus:6,Sylas:5,Kindred:5,Zed:5,Ivern:4,DrMundo:4,Ambessa:4},
  MID:{Ryze:377,Orianna:317,Syndra:310,Cassiopeia:221,Viktor:215,Akali:178,Ahri:172,Locke:161,Annie:127,Galio:127,Sylas:109,Taliyah:97,Anivia:97,Aurora:96,Yone:64,TwistedFate:62,LeBlanc:41,Lissandra:39,Azir:31,Hwei:26,Jayce:14,Tristana:13,Mel:13,Vex:7,Zoe:7,Diana:6,Ekko:5,Rumble:5,Swain:4,KogMaw:4,Corki:4,Ziggs:4,Xerath:3,Velkoz:3,Fizz:3,Yasuo:3,KSante:3},
  ADC:{Ezreal:366,Lucian:289,Jhin:283,Yunara:245,Caitlyn:215,Ashe:178,Kalista:160,Corki:134,Xayah:133,KaiSa:130,Varus:128,Sivir:122,Ziggs:118,MissFortune:72,Aphelios:64,Zeri:60,Tristana:39,Viktor:35,Mel:32,Cassiopeia:27,Jinx:25,Syndra:21,Senna:21,Taliyah:19,KogMaw:13,Xerath:13,Draven:12,Samira:7,Seraphine:6,Vladimir:5,Locke:4,Vayne:3,Twitch:3,Yasuo:3,Akali:3},
  SUP:{Nautilus:290,Milio:264,Lulu:263,Bard:243,Karma:240,Seraphine:218,Alistar:215,Rakan:173,RenataGlasc:166,Rell:154,Shen:150,Leona:119,Camille:110,Neeko:88,Thresh:45,Braum:34,Yuumi:34,Nami:31,Poppy:31,Blitzcrank:28,Pyke:27,Lux:26,Elise:13,TahmKench:7,Skarner:5,Pantheon:4,Amumu:3,Morgana:3}
 },
 ban:{Nocturne:949,Cassiopeia:820,Vi:777,Orianna:597,Poppy:588,Akali:493,Lucian:426,Ezreal:413,Locke:413,Olaf:403,JarvanIV:380,LeeSin:377,Jayce:372,Nautilus:356,Syndra:349,Vayne:327,Bard:322,Caitlyn:298,Camille:242,Rumble:236,Lulu:231,Karma:195,Varus:195,Seraphine:193,Pantheon:190,Qiyana:187,Naafiri:176,Gnar:173,Ryze:170,KSante:165,Renekton:148,Galio:144,Viktor:137,XinZhao:127,MonkeyKing:126,Trundle:125,Ambessa:124,Kalista:121,Annie:119,Ziggs:116,RenataGlasc:114,Sylas:108,Skarner:107,Anivia:106,Shen:102,Jhin:99,KaiSa:95,Ahri:93,TwistedFate:91,Sivir:90},
 duo:{"Lucian+Milio":250,"Yunara+Lulu":206,"Ashe+Seraphine":156,"Kalista+RenataGlasc":153,"Ezreal+Karma":117,"Xayah+Rakan":107,"Caitlyn+Bard":88,"Caitlyn+Karma":52,"Jhin+Bard":48,"Jhin+Alistar":46,"Jhin+Nautilus":42,"Ezreal+Bard":39,"Ezreal+Seraphine":38,"Aphelios+Thresh":35,"KaiSa+Nautilus":34,"Ziggs+Camille":32,"Sivir+Karma":32,"Ezreal+Leona":31,"Zeri+Yuumi":29,"Varus+Nautilus":29,"Ezreal+Alistar":28,"Corki+Nautilus":28,"Ezreal+Nautilus":28,"Jhin+Shen":27,"Jhin+Karma":26,"Ziggs+Shen":26,"Caitlyn+Lux":26,"Corki+Alistar":24,"MissFortune+Nautilus":22,"Ezreal+Neeko":22,"Jhin+Leona":20,"Sivir+Alistar":20,"KaiSa+Alistar":19,"Corki+Rell":19,"Jhin+Rell":19,"Ziggs+Nautilus":18,"Sivir+Bard":17,"Varus+Bard":16,"KaiSa+Rell":15,"Varus+Alistar":15,"Lucian+Nami":14,"KaiSa+Shen":14,"MissFortune+Neeko":13,"MissFortune+Rell":13,"Ezreal+Rell":13,"KaiSa+Neeko":13,"Senna+Nautilus":13,"Corki+Nami":12,"Varus+Rell":12,"Caitlyn+Neeko":12,"KogMaw+Lulu":12,"Corki+Shen":12,"Ziggs+Alistar":12,"Jhin+Camille":12,"Ziggs+Rell":12,"Sivir+Shen":12,"Ezreal+Camille":12,"Ezreal+Shen":12,"Varus+Neeko":11,"KaiSa+Leona":10}
};
function holProKey(id){const k=normalizeChampionId(id),l=String(k).toLowerCase();return l==="wukong"?"MonkeyKing":l==="corki"?"Corki":l==="renata"?"RenataGlasc":k}
// 최신 메타 가중치: 2025 이후 시즌은 그대로, 옛 시즌은 라인 정석만 약하게 본다(당시엔 챔피언·메타가 달랐음).
function holProMetaWeight(){const y=Number(state?.season)||2027;return y>=2025?1:.35}
function holProRoleRealism(c,role,player){
 const id=holProKey(c.id),w=holProMetaWeight(),n=HOL_PRO_DRAFT_2026.role[role]?.[id]||0;
 // 대표픽이어도 현재 메타 밖 라인 픽은 자동 밴픽에서 면제 안 함(사용자 확정 2026-12-02: 자동 밴픽은 메타픽 위주).
 if(n===0)return -60*w;
 if(n<10)return -(role==="ADC"||role==="SUP"?32:20)*w;
 return Math.log1p(n)*4.2*w; // 10판≈10점, 100판≈19점, 390판≈25점
}
// 봇 듀오 궁합: 프로에서 자주 나온 조합은 가산, 안 나온 조합은 유형에 따라 감점(코그모+니코처럼 안 쓰는 조합은 크게).
const HOL_DUO_HYPER=["KogMaw","Jinx","Aphelios","Zeri","Twitch","Vayne","Smolder","KaiSa","Xayah","Yunara","Sivir","Kindred"];
const HOL_DUO_ENCHANT=["Lulu","Milio","Yuumi","Nami","Janna","Karma","RenataGlasc","Soraka","Sona","Braum","Taric","Seraphine"];
const HOL_DUO_ENGAGE=["Nautilus","Leona","Rell","Rakan","Alistar","Thresh","Pyke","Blitzcrank","Bard","Camille","Poppy","Braum","Maokai","TahmKench","Shen"];
function holProDuoRealism(c,role,ownPicks,plan,player){
 // 미드·서폿 겸용(니코 등)은 픽 순간엔 미드로 잡혀도 나중에 서폿으로 가므로, 봇 자리가 비어 있으면 절반 무게로 함께 본다.
 if(role!=="ADC"&&role!=="SUP"){
  const assigned=new Set((plan?.assign||[]).filter(x=>x&&x.champ.id!==c.id).map(x=>x.role));
  const alt=championRoleHints(c.id).filter(r=>(r==="ADC"||r==="SUP")&&!assigned.has(r));
  return alt.length?Math.min(0,...alt.map(r=>holProDuoRealism(c,r,ownPicks,plan,player)))*.5:0;
 }
 const want=role==="ADC"?"SUP":"ADC";
 const other=(plan?.assign||[]).find(x=>x&&x.role===want&&x.champ.id!==c.id)?.champ||(ownPicks||[]).find(p=>p.id!==c.id&&championRoleHints(p.id).includes(want)&&!championRoleHints(p.id).includes("MID"));
 if(!other)return 0;
 const adc=holProKey(role==="ADC"?c.id:other.id),sup=holProKey(role==="SUP"?c.id:other.id);
 const n=HOL_PRO_DRAFT_2026.duo[adc+"+"+sup]||0,w=holProMetaWeight(),cal=(HOL_DRAFT_CALIB.duo?.[adc+"+"+sup]||0)*w;
 if(n)return Math.log1p(n)*4.5*w+cal;
 const hyper=HOL_DUO_HYPER.includes(adc);
 // V5.49: 표에 없는 조합 감점을 조금 올림(아펠+레나타처럼 프로에서 거의 안 나오는 조합이 자주 나오던 문제).
 // V5.49b: 표(2026 프로 상위 60개 조합, 전체 듀오의 75%)에 없는 조합은 확실히 감점. 원딜 자리 챔피언이 프로 원딜 40판 미만이면(세라핀·마법사 원딜) 더 크게.
 let pen=HOL_DUO_ENGAGE.includes(sup)?18:HOL_DUO_ENCHANT.includes(sup)?(hyper?16:20):(hyper?34:28);
 if((HOL_PRO_DRAFT_2026.role.ADC[adc]||0)<40)pen+=14;
 // 선수 대표픽이면 어색한 조합이라도 덜 깎는다.
 if(player&&(proChampionPreference(player,c,role)||0)>8)pen*=.8;
 return -pen*w;
}
// 프로 분포 보정표: 자동 밴픽을 여러 번 돌려 실제 2026 프로 픽·밴·봇듀 비율과 맞도록 맞춘 챔피언별 가감점(scripts/draft-calibrate 결과).
function holDraftCalib(kind,role,id){
 const T=kind==="ban"?HOL_DRAFT_CALIB.ban:HOL_DRAFT_CALIB.role?.[role];
 return (T?.[holProKey(id)]||0)*holProMetaWeight();
}
function holProBanRealism(c){const n=HOL_PRO_DRAFT_2026.ban[holProKey(c.id)]||0;return Math.log1p(n)*2.6*holProMetaWeight()}
// 팀 컬러: 팀마다 고정된 주 성향(70%) + 가끔 다른 성향(30%).
function holTeamDraftStyle(team){
 const styles=["teamfight","pick","poke","dive","scaling","flex"];
 const fixed={"T1":"teamfight","Gen.G":"scaling","Hanwha Life Esports":"dive","Dplus KIA":"pick","KIWOOM DRX":"teamfight","KT Rolster":"dive","Bilibili Gaming":"dive","Anyone's Legend":"pick","Invictus Gaming":"dive","Top Esports":"teamfight","G2 Esports":"pick","Karmine Corp":"dive","Fnatic":"teamfight","Cloud9":"scaling","Team Liquid":"scaling"};
 const base=fixed[team]||styles[[...String(team||"")].reduce((v,ch)=>v+ch.charCodeAt(0),0)%styles.length];
 return Math.random()<.7?base:styles[Math.floor(Math.random()*styles.length)];
}

/* ===== V5.40 커리어는 어떤 팀을 고르든 2027 시즌으로 시작 (사용자 확정 2026-12-01) =====
   - 고른 팀의 선수 카드는 그 해 카드 그대로, 리그·상대 로스터는 무조건 2027.
   - 같은 이름의 2027 AI 팀이 있는데 고른 팀이 다른 해 로스터면(예: 2026 T1) 내 팀 이름을 "T1 (2026)"으로 바꾸고 2027 T1은 상대로 남긴다.
   - 리그는 10팀 유지: 내 팀이 들어가면서 넘치는 자리는 2027 전력이 가장 낮은 AI 팀을 뺀다. */
const HOL_CAREER_START_SEASON=2027;
{const holStartSelectedTeamBase=startSelectedTeam;
 startSelectedTeam=function(...args){
  const year=archiveYear,team=archiveTeam;
  const out=holStartSelectedTeamBase.apply(this,args);
  if(state&&state.careerMode==="existingTeam"&&state.club===team){
   state.rosterYear=year;state.archiveTeamName=team;state.season=HOL_CAREER_START_SEASON;
   // 옛 팀(역사적 구단)·해외 리그 표시는 LCK로. 2027 해외 팀을 고른 경우만 그 리그 유지.
   const known=Object.keys(OPPONENTS||{});if(!known.includes(state.league))state.league="LCK";
   holNormalizeCareerLeague();initLeagueTable();try{save();renderDashboard()}catch(e){}
  }
  return out;
 };}
function holNormalizeCareerLeague(){
 if(!state||state.careerMode!=="existingTeam")return;
 const all=(OPPONENTS[state.league]||OPPONENTS.LCK||[]).slice();
 const year=Number(state.rosterYear)||HOL_CAREER_START_SEASON;
 // 다른 해 로스터인데 이름이 2027 팀과 같으면 내 팀 이름에 연도를 붙인다.
 if(all.includes(state.club)&&year!==HOL_CAREER_START_SEASON)state.club=`${state.club} (${year})`;
 let opps=all.filter(n=>n!==state.club);
 while(opps.length>9){
  let worst=opps[0],wr=Infinity;for(const n of opps){const r=Number(teamRating(n))||0;if(r<wr){wr=r;worst=n}}
  opps=opps.filter(n=>n!==worst);
 }
 state.opponentTeams=opps;
}
{const holInitLeagueTableBase=initLeagueTable;
 initLeagueTable=function(...args){try{if(state?.careerMode==="existingTeam"&&state.rosterYear!=null)holNormalizeCareerLeague()}catch(e){}return holInitLeagueTableBase.apply(this,args)};}

/* V5.41: 시즌·스플릿마다 리그 일정 섞기 (스프링/서머 따로). 시드 고정이라 새로고침해도 같은 일정 유지. */
(function(){
 const baseRR=buildRoundRobin;
 function seedOf(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
 function rng(seed){let a=seed||1;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
 buildRoundRobin=function(names){
  const split=(state&&state.phase>=2)?"summer":"spring";
  const key=`${state?.season||0}|${split}|${state?.league||""}|${names.slice().sort().join(",")}`;
  const r=rng(seedOf(key));
  const arr=names.slice();
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  const rounds=baseRR(arr);
  for(let i=rounds.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[rounds[i],rounds[j]]=[rounds[j],rounds[i]]}
  return rounds;
 };
})();

/* V5.42: 일정 탭 — 달력으로 시즌 일정(경기일·상대·결과) 보기. 날짜는 게임 내 시즌 캘린더 기준. */
(function(){
 const REG={0:[0,17],2:[5,13]},PO={0:[2,28],2:[7,22]},INTL={1:[4,10],3:[9,3]};
 const PO_NAMES=["1라운드","2라운드","3라운드","패자조 결승","결승"];
 const WD=["일","월","화","수","목","금","토"];
 const esc=v=>typeof fmSafeText==="function"?fmSafeText(v):String(v??"");
 const Y=()=>Number(state?.season)||2027;
 const dt=(base,add)=>new Date(Y(),base[0],base[1]+add);
 // 정규시즌은 주마다 수~일 중 하루(시즌마다 다르게), 플레이오프는 토요일.
 const WEEK_DAYS=[2,4,3,5,6,2,5,4,3,6,2,4];
 const monday=base=>{const d=new Date(Y(),base[0],base[1]);return (d.getDay()+6)%7};
 const regDate=(ph,r)=>{const b=REG[ph];return new Date(Y(),b[0],b[1]-monday(b)+7*r+WEEK_DAYS[(r+ph*3+Y())%WEEK_DAYS.length])};
 const poDate=(ph,s)=>{const b=PO[ph];return new Date(Y(),b[0],b[1]-monday(b)+5+7*s)};
 const k=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
 const short=t=>(typeof TEAM_BADGE_CODES!=="undefined"&&TEAM_BADGE_CODES[t])||String(t||"").replace(/[^A-Za-z0-9]/g,"").slice(0,4).toUpperCase()||String(t||"").slice(0,3);
 const phaseName=p=>(PHASES[p]&&PHASES[p].name)||"";
 function roundsFor(ph){const keep=state.phase;try{state.phase=ph;return buildRoundRobin([state.club,...getOpponents()])}finally{state.phase=keep}}
 function holScheduleEvents(){
  const ev=[],res=Array.isArray(state.results)?state.results:[],cur=state.phase,sq=state.seasonQualification||{};
  let next=null;
  if(cur<4){try{const keepR=state.round;next=makeMatch();state.round=keepR}catch(e){next=null}}
  for(const ph of [0,2]){
   const rounds=roundsFor(ph),regRes=res.filter(r=>r&&r.phase===ph&&!r.playoff);
   for(let r=0;r<9;r++){
    const games=rounds[r%rounds.length]||[],mine=games.find(g=>g.includes(state.club));if(!mine)continue;
    const opp=mine.find(n=>n!==state.club),done=ph<cur||(ph===cur&&r<state.round)||cur>=4,isNext=ph===cur&&r===state.round&&!done;
    const rr=done?regRes[r]:null;
    ev.push({date:regDate(ph,r),ph,label:`${phaseName(ph)} 정규시즌 ${r+1}주차`,opp:rr?.opponent||opp,bo:1,status:done?"done":isNext?"next":"upcoming",win:rr?rr.win:null,score:rr?.score||"",others:games.filter(g=>g!==mine)});
   }
   const po=state.playoffs?.[ph];
   for(let s=0;s<5;s++){
    const date=poDate(ph,s),list=(po&&(po.history?.[s]||(s===po.stage?po.matches:null)))||null;
    const m=list?.find(x=>x.a===state.club||x.b===state.club);
    if(m){const opp=m.a===state.club?m.b:m.a;ev.push({date,ph,label:`${phaseName(ph)} 플레이오프 ${PO_NAMES[s]}`,opp,bo:5,status:m.winner?"done":(ph===cur?"next":"upcoming"),win:m.winner?m.winner===state.club:null,score:m.winner?m.score:"",others:(list||[]).filter(x=>x!==m).map(x=>[x.a,x.b])});continue}
    const knocked=po&&(po.history||[]).some((h,hs)=>(h||[]).some((x,xi)=>x.loser===state.club&&(hs!==1&&!(hs===2&&xi===0))));
    const over=po?.champion||knocked||(po&&s<=po.stage)||(ph<cur)||cur>=4;
    if(!over)ev.push({date,ph,label:`${phaseName(ph)} 플레이오프 ${PO_NAMES[s]}`,opp:null,bo:5,status:"tbd",note:po?"대진 확정 전 · 진출 시 경기":"정규시즌 6위 안 진출 시"});
   }
  }
  for(const ph of [1,3]){
   const done=res.filter(r=>r&&r.phase===ph);
   done.forEach((r,i)=>ev.push({date:dt(INTL[ph],2*i),ph,label:r.label||phaseName(ph),opp:r.opponent,bo:r.bo||1,status:"done",win:!!r.win,score:r.score||""}));
   if(cur===ph&&next?.opponent)ev.push({date:dt(INTL[ph],2*done.length),ph,label:next.label||phaseName(ph),opp:next.opponent,bo:next.bo||1,status:"next"});
   else if(cur<ph&&!done.length&&!(ph===1&&sq.msi===false)&&!(ph===3&&sq.worlds===false))ev.push({date:dt(INTL[ph],0),ph,label:`${phaseName(ph)} 개막`,opp:null,bo:1,status:"tbd",note:ph===1?"스프링 플레이오프 2위 안 진출 시":"서머 성적으로 월즈 진출 시"});
  }
  if(next&&(cur===0||cur===2)){const n=ev.find(e=>e.status==="next"&&e.ph===cur);if(n&&next.opponent&&n.opp!==next.opponent&&next.playoff){n.opp=next.opponent}}
  return ev.sort((a,b)=>a.date-b.date);
 }
 window.holScheduleEvents=holScheduleEvents;
 function chip(e){
  const cls=e.status==="done"?(e.win?"win":"loss"):e.status;
  const tail=e.status==="done"?(e.win?"승":"패"):e.status==="next"?"NEXT":"";
  return `<span class="hol-cal-chip ${cls}">${e.opp?`<b>${esc(short(e.opp))}</b>`:`<b>${esc(e.ph===1||e.ph===3?phaseName(e.ph):"PO")}</b>`}${tail?`<i>${tail}</i>`:""}</span>`;
 }
 function row(e){
  const d=e.date,res=e.status==="done"?`<span class="hol-sched-res ${e.win?"win":"loss"}">${e.win?"WIN":"LOSS"}${e.score?` · ${esc(e.score)}`:""}</span>`:e.status==="next"?'<span class="hol-sched-res next">다음 경기</span>':e.status==="tbd"?'<span class="hol-sched-res tbd">미정</span>':'<span class="hol-sched-res up">예정</span>';
  const vs=e.opp?`<span class="hol-sched-vs">${typeof teamBadgeMarkup==="function"?teamBadgeMarkup(e.opp):""}<b>vs ${esc(e.opp)}</b></span>`:`<span class="hol-sched-vs"><b>${esc(e.note||"대진 미정")}</b></span>`;
  return `<div class="hol-sched-row ${e.status}" data-sched-day="${k(d)}"><span class="hol-sched-date"><b>${d.getMonth()+1}.${d.getDate()}</b><small>${WD[d.getDay()]}</small></span><span class="hol-sched-main"><small>${esc(e.label)} · BO${e.bo}</small>${vs}</span>${res}</div>`;
 }
 function render(body){
  const ev=holScheduleEvents(),by={};ev.forEach(e=>(by[k(e.date)]=by[k(e.date)]||[]).push(e));
  const focus=ev.find(e=>e.status==="next")||ev.filter(e=>e.status==="done").pop()||ev[0];
  let v=window.holSchedView;if(!v||v.season!==Y()){const d=focus?focus.date:new Date(Y(),0,1);v=window.holSchedView={season:Y(),m:d.getMonth()};window.holSchedSel=focus?k(focus.date):null}
  const first=new Date(Y(),v.m,1),days=new Date(Y(),v.m+1,0).getDate(),lead=first.getDay();
  let cells="";for(let i=0;i<lead;i++)cells+='<div class="hol-cal-cell empty"></div>';
  for(let d=1;d<=days;d++){const key=`${Y()}-${v.m+1}-${d}`,list=by[key]||[],wd=(lead+d-1)%7;cells+=`<button type="button" class="hol-cal-cell${list.length?" has":""}${list.some(e=>e.status==="next")?" is-next":""}${window.holSchedSel===key?" sel":""}${wd===0?" sun":wd===6?" sat":""}" data-sched-day="${key}"${list.length?"":" disabled"}><span class="hol-cal-num">${d}</span>${list.map(chip).join("")}</button>`}
  const tail=(7-(lead+days)%7)%7;for(let i=0;i<tail;i++)cells+='<div class="hol-cal-cell empty"></div>';
  const monthEv=ev.filter(e=>e.date.getMonth()===v.m);
  const sel=window.holSchedSel&&by[window.holSchedSel];
  const detail=sel?sel.map(e=>`${row(e)}${e.others&&e.others.length?`<div class="hol-sched-others"><small>같은 날 리그 경기</small>${e.others.map(([a,b])=>`<span>${esc(a)} <i>vs</i> ${esc(b)}</span>`).join("")}</div>`:""}`).join(""):'<p class="hol-sched-empty">경기가 있는 날짜를 누르면 상세 일정이 보입니다.</p>';
  const done=ev.filter(e=>e.status==="done"),w=done.filter(e=>e.win).length;
  const jumps=[[0,"스프링"],[2,"스프링 PO"],[4,"MSI"],[5,"서머"],[7,"서머 PO"],[9,"월즈"]];
  body.innerHTML=`<div class="hol-sched">
   <div class="hol-sched-top"><div><span class="hol-sched-kicker">${Y()} SEASON SCHEDULE</span><h3>${esc(state.club)} 시즌 일정</h3></div><div class="hol-sched-summary"><span><small>진행</small><b>${done.length}경기</b></span><span><small>전적</small><b>${w}승 ${done.length-w}패</b></span></div></div>
   <div class="hol-sched-jumps">${jumps.map(([m,n])=>`<button type="button" data-sched-month="${m}" class="${v.m===m?"active":""}">${n}</button>`).join("")}</div>
   <div class="hol-sched-grid">
    <section class="hol-cal">
     <div class="hol-cal-head"><button type="button" data-sched-nav="-1" aria-label="이전 달" ${v.m<=0?"disabled":""}>‹</button><b>${Y()}년 ${v.m+1}월</b><button type="button" data-sched-nav="1" aria-label="다음 달" ${v.m>=11?"disabled":""}>›</button></div>
     <div class="hol-cal-week">${WD.map((x,i)=>`<span class="${i===0?"sun":i===6?"sat":""}">${x}</span>`).join("")}</div>
     <div class="hol-cal-days">${cells}</div>
     <div class="hol-cal-legend"><span class="win">승</span><span class="loss">패</span><span class="next">다음 경기</span><span class="upcoming">예정</span><span class="tbd">진출 시</span></div>
    </section>
    <aside class="hol-sched-side">
     <div class="hol-sched-box"><h4>선택한 날</h4>${detail}</div>
     <div class="hol-sched-box"><h4>${v.m+1}월 일정 <small>${monthEv.length}건</small></h4>${monthEv.length?monthEv.map(row).join(""):'<p class="hol-sched-empty">이번 달에는 경기가 없습니다.</p>'}</div>
    </aside>
   </div>
   <p class="tiny">날짜는 게임 내 시즌 캘린더 기준입니다. 정규시즌 대진은 시즌·스플릿마다 섞여 정해지고, 플레이오프·국제대회는 진출이 확정되면 상대가 표시됩니다.</p>
  </div>`;
  body.querySelectorAll("[data-sched-nav]").forEach(b=>b.onclick=()=>{v.m=Math.max(0,Math.min(11,v.m+Number(b.dataset.schedNav)));render(body)});
  body.querySelectorAll("[data-sched-month]").forEach(b=>b.onclick=()=>{v.m=Number(b.dataset.schedMonth);render(body)});
  body.querySelectorAll("[data-sched-day]").forEach(b=>b.onclick=()=>{const key=b.dataset.schedDay,[,mm]=key.split("-").map(Number);window.holSchedSel=key;if(mm-1!==v.m)v.m=mm-1;render(body);const side=body.querySelector(".hol-sched-side");if(side&&window.innerWidth<900&&b.classList.contains("hol-cal-cell"))side.scrollIntoView({behavior:"smooth",block:"start"})});
 }
 const baseOpenDock=openDock;
 openDock=function(tab){
  if(tab!=="schedule")return baseOpenDock.apply(this,arguments);
  if(!state)return;applyTeamTheme();
  const overlay=$("dockOverlay"),body=$("dockBody");$("dockTitle").textContent="일정";
  window.holSchedView=null;
  try{render(body)}catch(e){console.error("일정 표시 오류",e);body.innerHTML='<p class="hol-sched-empty">일정을 불러오지 못했습니다.</p>'}
  overlay.classList.remove("hidden");
 };
})();

/* V5.44: 우리 팀 밴 차례에 추천 밴 표시 — 상대 선수 대표픽 + 2026 프로 메타(밴률·픽률).
   따로 패널 없이 챔피언 초상화에 노란 테두리와 "추천 밴" 표시. "전체" 보기에선 추천 밴을 목록 맨 앞으로. */
(function(){
 const MAX=4;
 function openEnemyRoles(d,enemy){
  const picks=d.picks[enemy]||[];if(!picks.length)return new Set(POS);
  const names=opponentRosterForDraft(d);
  let plan=null;try{plan=rolePlanForPartialPicks(picks,names.map(n=>({n})))}catch(e){}
  const taken=new Set((plan?.assign||[]).filter(Boolean).map(x=>x.role));
  return new Set(POS.filter(r=>!taken.has(r)));
 }
 function compute(d){
  const enemy=d.side==="blue"?"red":"blue",names=opponentRosterForDraft(d),season=Number(state?.season)||2027;
  const open=holBanFocusRoles(d,d.side),w=holProMetaWeight();
  const out=[];
  for(const c of d.champions){
   if(d.used.includes(c.id))continue;
   const roles=championRoleHints(c.id).filter(r=>open.has(r));if(!roles.length)continue;
   const key=holProKey(c.id),ban=HOL_PRO_DRAFT_2026.ban[key]||0;
   let best={v:0},meta=0;
   for(const role of roles){
    const name=names[POS.indexOf(role)]||"";
    meta=Math.max(meta,HOL_PRO_DRAFT_2026.role[role]?.[key]||0);
    if(!name)continue;
    const sig=fmSignatureInfo(name,c,role,season);
    const m=PLAYER_CHAMPION_MASTERY[name]?.[c.id]||PLAYER_CHAMPION_MASTERY[name]?.[key];
    let v=0;
    if(sig)v+=10+Math.min(12,Math.log1p(Math.max(sig.games,sig.wins))*4);
    if(m)v+=Math.min(10,(m.games||0)*.6)+Math.max(-2,Math.min(3,((m.wr||50)-50)*.06));
    if(v>best.v)best={v,name,role};
   }
   const metaScore=(Math.log1p(ban)*2.2+Math.log1p(meta)*1.2)*w;
   const score=best.v*1.15+metaScore;
   if(score<8)continue;
   const why=best.v>=10?`${best.name} 대표픽`:ban>=300?"밴률 상위 메타":meta>=150?"픽률 상위 메타":"메타 강세";
   out.push({id:c.id,score,metaScore,sig:best.v>=10,why:best.v>=10&&ban>=300?why+" · 밴률 상위":why});
  }
  // 코칭스태프 밴픽 능력(coach-system.js holCoachBanQuality): 낮을수록 점수에 흔들림이 생겨 추천이 덜 정확하고, 개수도 줄어든다.
  const cq=typeof holCoachBanQuality==="function"?holCoachBanQuality():null;
  if(cq&&cq.noise>0){let h=2166136261;for(const ch of String(d.index)+"|"+d.used.join(","))h=Math.imul(h^ch.charCodeAt(0),16777619);
   for(const x of out){h=Math.imul(h^0x9e37,16777619)>>>0;x.score+=((h%2001)/1000-1)*cq.noise}}
  const MAXN=cq?.max||MAX;
  out.sort((a,b)=>b.score-a.score);
  // 대표픽만으로 꽉 차면 메타 1순위(밴률 최상위) 하나는 꼭 넣는다.
  const top=out.slice(0,MAXN);
  if(top.every(x=>x.sig)){const m=out.filter(x=>!top.includes(x)).sort((a,b)=>b.metaScore-a.metaScore)[0];if(m&&m.metaScore>=16){top[top.length-1]=m.sig?m:{...m,why:"밴률 상위 메타"}}}
  return top;
 }
 function recs(){
  const d=activeDraft,act=d?.actions?.[d.index];
  if(!d||!act||act.kind!=="ban"||act.side!==d.side)return null;
  const key=d.index+"|"+d.used.join(",");
  if(d.holBanRecKey!==key){d.holBanRecKey=key;try{d.holBanRec=compute(d)}catch(e){console.error("추천 밴 계산 오류",e);d.holBanRec=[]}}
  return d.holBanRec;
 }
 window.holBanRecommendations=recs;
 // 아래 안내 줄: 아무것도 안 골랐으면 추천 밴 안내, 추천 밴을 골랐으면 그 이유.
 const baseRender0=renderDraft0;
 renderDraft0=function(){
  const out=baseRender0.apply(this,arguments),d=activeDraft,list=recs(),fb=$("draftFeedback");
  if(list&&list.length&&fb){
   const r=list.find(x=>x.id===d.pending);
   if(r)fb.textContent+=` · 추천 밴: ${r.why}`;
   else if(!d.pending){const cq=typeof holCoachBanQuality==="function"?holCoachBanQuality():null;fb.textContent="노란 테두리가 추천 밴입니다 · 상대 대표픽과 요즘 밴률 기준"+(cq?` · ${cq.text}`:"")}
  }
  return out;
 };
 const baseCard=draftCard;
 draftCard=function(c,waiting){
  const html=baseCard.apply(this,arguments),list=recs();
  const r=list&&list.find(x=>x.id===c.id);if(!r)return html;
  const safe=fmSafeText;
  return html.replace('class="champ-card ','class="champ-card hol-rec-ban ').replace(/title="([^"]*)"/,`title="$1 · 추천 밴: ${safe(r.why)}"`).replace(/<\/button>$/,`<span class="hol-rec-ban-tag" aria-label="추천 밴">추천 밴</span></button>`);
 };
 const baseBind=bindDraftCards;
 bindDraftCards=function(){
  const d=activeDraft,grid=$("champGrid");
  if(grid&&d&&(!d.role||d.role==="ALL")&&!(d.search||"").trim()){
   const list=recs()||[];
   for(let i=list.length-1;i>=0;i--){const el=grid.querySelector(`[data-champ="${CSS.escape(list[i].id)}"]`);if(el)grid.prepend(el)}
  }
  return baseBind.apply(this,arguments);
 };
})();

/* V5.51: 우리 팀 픽 차례에 추천 픽 표시 — 자동 밴픽 AI(chooseDraftCandidate)와 같은 점수로 상위 3개.
   무작위 요소를 끄고(Math.random=0) 1순위를 뽑은 뒤 잠시 제외하고 다시 뽑는 방식이라 AI 점수 로직이 바뀌어도 그대로 따라간다.
   초상화에 흰색 라운드 테두리와 "추천 픽" 표시. "전체" 보기에선 목록 맨 앞으로. */
(function(){
 const MAX=3;
 function why(d,c){
  const roster=state.roster.map((p,i)=>({n:p.n,r:p.r||88})),own=d.picks[d.side]||[],enemy=d.picks[d.side==="blue"?"red":"blue"]||[];
  let role=championRoleHints(c.id)[0]||"MID";
  try{const plan=rolePlanForPartialPicks([...own,c],roster);role=plan.assign.find(x=>x&&x.champ.id===c.id)?.role||role}catch(e){}
  const player=roster[POS.indexOf(role)]?.n||"",season=Number(state?.season)||2027;
  let sig=null;try{sig=player&&fmSignatureInfo(player,c,role,season)}catch(e){}
  const ctr=enemy.find(e=>counterPickScore(c,e,role)>0);
  const parts=[role];
  if(sig)parts.push(`${player} 대표픽`);
  if(ctr)parts.push(`${ctr.name} 카운터`);
  if(parts.length===1)parts.push("메타 강세");
  return {role,why:parts.join(" · ")};
 }
 function compute(d){
  const used=d.used,rnd=Math.random,out=[];
  try{
   Math.random=()=>0;d.used=used.slice();
   for(let i=0;i<MAX;i++){const c=chooseDraftCandidate(d,d.side,"pick");if(!c||d.used.includes(c.id))break;out.push(c);d.used.push(c.id)}
  }finally{Math.random=rnd;d.used=used}
  return out.map(c=>({id:c.id,...why(d,c)}));
 }
 function recs(){
  const d=activeDraft,act=d?.actions?.[d.index];
  if(!d||!act||act.kind!=="pick"||act.side!==d.side)return null;
  const key=d.index+"|"+d.used.join(",")+"|"+JSON.stringify(state?.draftNotes||"");
  if(d.holPickRecKey!==key){d.holPickRecKey=key;try{d.holPickRec=compute(d)}catch(e){console.error("추천 픽 계산 오류",e);d.holPickRec=[]}}
  return d.holPickRec;
 }
 window.holPickRecommendations=recs;
 const baseRender0=renderDraft0;
 renderDraft0=function(){
  const out=baseRender0.apply(this,arguments),d=activeDraft,list=recs(),fb=$("draftFeedback");
  if(list&&list.length&&fb){
   const r=list.find(x=>x.id===d.pending);
   if(r)fb.textContent+=` · 추천 픽: ${r.why}`;
   else if(!d.pending)fb.textContent="흰색 테두리가 추천 픽입니다 · 우리 선수 숙련도·조합·상대 픽 기준";
  }
  return out;
 };
 const baseCard=draftCard;
 draftCard=function(c,waiting){
  const html=baseCard.apply(this,arguments),list=recs();
  const r=list&&list.find(x=>x.id===c.id);if(!r)return html;
  return html.replace('class="champ-card ','class="champ-card hol-rec-pick ').replace(/title="([^"]*)"/,`title="$1 · 추천 픽: ${fmSafeText(r.why)}"`).replace(/<\/button>$/,`<span class="hol-rec-pick-tag" aria-label="추천 픽">추천 픽</span></button>`);
 };
 const baseBind=bindDraftCards;
 bindDraftCards=function(){
  const d=activeDraft,grid=$("champGrid");
  if(grid&&d&&(!d.role||d.role==="ALL")&&!(d.search||"").trim()){
   const list=recs()||[];
   for(let i=list.length-1;i>=0;i--){const el=grid.querySelector(`[data-champ="${CSS.escape(list[i].id)}"]`);if(el)grid.prepend(el)}
  }
  return baseBind.apply(this,arguments);
 };
})();

/* ==== hol-v544-landing-continue ==== */
/* 저장된 커리어가 있으면 '이어하기'를 타이틀 아래 첫 번째(주) 버튼으로, 새 구단 시작은 보조 버튼으로. */
function holRefreshLandingContinue(){try{
 const btn=$("continueCareer"),acts=document.querySelector("#landing .landing-title-actions"),nc=$("newCareer");if(!btn||!acts||!nc)return;
 if(btn.parentElement!==acts)acts.insertBefore(btn,nc);
 let s=null;try{const raw=localStorage.getItem("legendEsportsCareer");s=raw?JSON.parse(raw):null}catch(e){}
 const has=!!(s&&s.club),club=has?fmSafeText(s.club):"",year=has?(Number(s.season)||2027):2027;
 const rec=has&&s.record&&(s.record.w||s.record.l)?` · ${Number(s.record.w)||0}승 ${Number(s.record.l)||0}패`:"";
 btn.classList.toggle("hidden",!has);acts.classList.toggle("has-save",has);
 if(has)btn.innerHTML=`<span class="continue-copy"><strong>이어하기</strong><small>${club} · ${year} 시즌${rec}</small></span><b aria-hidden="true">→</b>`;
 const slot=document.querySelector("#landing .landing-save-slot");
 if(slot){const t=slot.querySelector("b"),d=slot.querySelector("small"),st=slot.querySelector(".save-slot-status");
  if(t)t.textContent=has?"저장된 커리어":"새 커리어";
  if(d)d.innerHTML=has?`${club} · ${year} 시즌${rec}`:"구단을 선택하고 2027 시즌을 시작합니다.";
  if(st)st.textContent=has?"SAVED":"READY";}
}catch(e){}}
holRefreshLandingContinue();
{const holShowBaseV544=show;show=function(id,...rest){const r=holShowBaseV544.call(this,id,...rest);if(id==="landing")holRefreshLandingContinue();return r};}
/* V5.45: 다전제 피어리스 밴픽 도우미. 패한 팀이 다음 세트 진영을 고르며 보통 블루를 택한다. */
function holDraftChampionIds(draft){return [...(draft?.ours||[]),...(draft?.theirs||[])].filter(Boolean).map(c=>c.id)}
function holSeriesNextSide(prevResult){return prevResult?.win?"red":"blue"}

/* V5.45: 대표픽 ↔ 숙련도 연결 정리 (2026-12-01)
   1) 챔피언 이름 표기 차이(레나타·누누·오공 등) 때문에 대표픽이 매칭 안 되던 문제 수정.
   2) 대표픽은 실제 대회에서 쓴 라인이므로 챔피언 기본 라인과 달라도 인정(예: 탑 라이즈, 원딜 코르키).
   3) 해당 연도 카드가 없으면 가장 가까운 연도의 대표픽을 사용(이전 연도 우선, 없으면 이후 연도).
   4) 대표픽 숙련도 하한: 86 + 비중×1.5 (최대 98). 작은 표본 기록 때문에 대표픽 숙련도가 낮게 나오던 문제 수정.
   5) 대표픽 기록이 없던 주요 과거 선수 대표픽 추가(대회 기록 기반 추정, 경기 수는 비중 표시용). */
{
 const HOL_PICK_ALIASES={renata:"renataglasc",nunu:"nunuwillump",wukong:"monkeyking",jarvan:"jarvaniv",tahm:"tahmkench",twisted:"twistedfate"};
 const holSigKey=v=>{const k=fmPickKey(v);return HOL_PICK_ALIASES[k]||k};
 fmSignatureCard=function(name,season=2026){
  const cards=FM_SIGNATURE_CATALOG[String(name||"").toLowerCase()];
  if(!cards)return null;
  const year=Number(season)||2026;
  if(cards[year])return cards[year];
  const ys=Object.keys(cards).map(Number).filter(Number.isFinite);
  const before=ys.filter(y=>y<=year).sort((a,b)=>b-a)[0];
  const after=ys.filter(y=>y>year).sort((a,b)=>a-b)[0];
  return cards[before??after]||null;
 };
 fmSignatureInfo=function(name,champion,role,season=2026){
  const card=fmSignatureCard(name,season);
  const key=holSigKey(champion?.id||champion), key2=holSigKey(champion?.name||"");
  const idx=card?.rows?.findIndex(x=>{const k=holSigKey(x[0]);return k===key||(key2&&k===key2)});
  if(idx==null||idx<0)return null;
  const row=card.rows[idx];
  return {games:Number(row[1])||0,wins:Number(row[2])||0,winRate:Number.isFinite(Number(row[3]))?Number(row[3]):null,
   skinYear:Number(row[4])||0,flex:!!row[6],rank:idx,bonus:Math.min(6,Math.max(1,Math.round((Number(row[1])||0)*.55))),source:row[7]||card?.src||""};
 };
 const holMasteryBeforeSig=getChampionMastery;
 getChampionMastery=function(name,champ,role,playerOvr=82){
  const base=holMasteryBeforeSig(name,champ,role,playerOvr);
  const card=state?.roster?.find(p=>p.n===name)||PLAYERS[role]?.find(p=>p.n===name);
  const sig=fmSignatureInfo(name,champ,role,card?.season||state?.season||2026);
  if(!sig)return base;
  const floor=Math.min(98,Math.round(86+sig.bonus*1.5+(sig.rank===0?2:sig.rank===1?1:0)));
  return Math.max(base,floor);
 };
 const add=(key,year,list)=>{
  const cards=FM_SIGNATURE_CATALOG[key]=FM_SIGNATURE_CATALOG[key]||{};
  if(cards[String(year)])return;
  cards[String(year)]={y:year,scope:"시즌",src:"대회 기록 기반 추정",rows:list.map((c,i)=>[c,[7,6,6,5,5][i]||4,0,null,0,0,0,"대회 기록 기반 추정"])};
 };
 add("khan",2017,["Jayce","Gnar","Rumble","Kennen","Shen"]);
 add("khan",2021,["Jayce","Gragas","Camille","Gwen","Renekton"]);
 add("smeb",2016,["Kennen","Ekko","Rumble","Poppy","Gnar"]);
 add("smeb",2017,["Kennen","Jayce","Gnar","Rumble","Shen"]);
 add("zoom",2023,["KSante","Jax","Gnar","Renekton","Aatrox"]);
 add("sword",2018,["Ornn","Sion","Gangplank","Aatrox"]);
 add("godlike",2013,["Renekton","Kennen","Shen","Jax"]);
 add("insec",2014,["LeeSin","Elise","JarvanIV","Evelynn"]);
 add("score",2017,["Elise","RekSai","Gragas","Kindred","Graves"]);
 add("kuro",2016,["Viktor","Ryze","Azir","Lissandra"]);
 add("pray",2016,["Ezreal","Ashe","Jhin","Lucian","Sivir"]);
 add("pray",2017,["Varus","Xayah","Kalista","Ashe","Jhin"]);
 add("uzi",2014,["Vayne","Twitch","Ezreal","Caitlyn","Tristana"]);
 add("aiming",2025,["Ezreal","Varus","Kalista","Xayah","Jhin"]);
 add("gorilla",2016,["TahmKench","Braum","Karma","Zyra"]);
 add("gorilla",2017,["Thresh","Rakan","Braum","Taric","Karma"]);
 add("life",2023,["Nautilus","Rakan","Rell","Alistar"]);
}

/* V5.47: 2차 밴 대상 라인. 상대가 이미 채운 라인 챔피언은 밴해도 의미가 없고,
   우리가 아직 뽑을 라인(예: 봇 듀오)이 상대에게도 비어 있으면 그 라인을 먼저 노린다(맞라인 견제·카운터 차단). */
function holOpenRoles(picks,names){
 if(!picks?.length)return new Set(POS);
 try{const plan=rolePlanForPartialPicks(picks,(names||[]).map(n=>({n:n?.n||n})));const taken=new Set((plan?.assign||[]).filter(Boolean).map(x=>x.role));return new Set(POS.filter(r=>!taken.has(r)))}catch(e){return new Set(POS)}
}
function holBanFocusRoles(d,side){
 const enemy=side==="blue"?"red":"blue",ours=side===d.side;
 const ownNames=ours?state.roster.map(p=>p.n):opponentRosterForDraft(d),enemyNames=ours?opponentRosterForDraft(d):state.roster.map(p=>p.n);
 const enemyOpen=holOpenRoles(d.picks[enemy],enemyNames),ownOpen=holOpenRoles(d.picks[side],ownNames);
 const both=new Set([...enemyOpen].filter(r=>ownOpen.has(r)));
 return both.size?both:enemyOpen;
}
/* V5.47: 포지션 표를 2026 프로 픽 기록으로 넓힌다. 한 라인에서 프로 경기 3판 이상 나온 챔피언은 그 라인을 정석으로 본다
   (미드 레넥톤처럼 실제로 쓰이는 플렉스 픽이 오프롤로 잡히던 문제). 기존 주 포지션 순서는 그대로 두고 뒤에 붙인다. */
(function(){
 // 주 포지션(원래 표 + 프로 40판 이상)과 부 포지션(프로 3판 이상 + 아래 플렉스 표)을 나눈다. 부 포지션은 오프롤이 아니고 아주 작은 페널티만.
 globalThis.HOL_ROLE_MAIN=Object.fromEntries(Object.entries(CHAMPION_ROLE_MAP).map(([k,v])=>[k,v.slice()]));
 const FLEX={Renekton:["MID"],Gragas:["MID","SUP"],Lucian:["MID"],Vladimir:["MID"],Pantheon:["TOP","MID","SUP"],Sett:["MID","SUP"],Kennen:["MID"],Gnar:["MID"],Sion:["MID","SUP","JUG"],Galio:["JUG"],Swain:["TOP","SUP"],Neeko:["TOP"],Seraphine:["MID"],Ziggs:["MID"],Ashe:["MID"],
  Jax:["JUG"],Gwen:["JUG"],Olaf:["JUG"],Volibear:["JUG"],Trundle:["JUG"],Udyr:["TOP"],Rumble:["MID","JUG"],Jayce:["MID","JUG"],Yone:["TOP"],Yasuo:["TOP","ADC"],Akali:["TOP"],Sylas:["TOP","JUG"],Taliyah:["JUG"],Diana:["JUG"],Ekko:["JUG"],
  Viego:["MID"],Qiyana:["JUG"],Naafiri:["JUG"],Tristana:["MID","TOP"],Lux:["MID"],Karma:["MID","TOP"],Velkoz:["MID"],Xerath:["MID"],Zyra:["MID"],Brand:["MID","SUP"],Malphite:["MID","SUP"],Maokai:["SUP","TOP"],Poppy:["SUP","JUG"],
  TahmKench:["TOP"],Shen:["SUP"],Camille:["SUP"],Alistar:["JUG"],Leona:["JUG"],Nautilus:["JUG","TOP"],Rell:["JUG"],Rakan:["MID"],Annie:["SUP"],Morgana:["MID"],Senna:["SUP"],Varus:["MID","TOP"],Corki:["MID"],KogMaw:["MID"],
  Cassiopeia:["ADC","TOP"],Viktor:["ADC"],Syndra:["ADC"],Mel:["ADC","SUP"],Smolder:["MID","TOP"],AurelionSol:["ADC"],Hwei:["ADC"],Azir:["ADC"],Orianna:["ADC"],Ryze:["TOP"],Anivia:["TOP"],Aurora:["MID","TOP"],Vex:["SUP"],Twitch:["SUP","JUG"],
  Gangplank:["MID"],Irelia:["MID"],Fiora:["MID"],Riven:["MID"],Kled:["JUG"],Mordekaiser:["JUG"],DrMundo:["JUG"],ChoGath:["MID","SUP"],Zac:["SUP","TOP"],Sejuani:["TOP","SUP"],Skarner:["TOP","SUP"],Elise:["SUP"],Amumu:["SUP"],Nidalee:["MID"],Graves:["MID","TOP"],Kindred:["ADC"],Karthus:["MID"],Shaco:["SUP"]};
 const add=(id,role)=>{const key=Object.keys(CHAMPION_ROLE_MAP).find(k=>k.toLowerCase()===String(id).toLowerCase())||id;const list=CHAMPION_ROLE_MAP[key]||(CHAMPION_ROLE_MAP[key]=[]);if(!list.includes(role))list.push(role)};
 for(const [role,table] of Object.entries(HOL_PRO_DRAFT_2026.role)){
  Object.entries(table).sort((a,b)=>b[1]-a[1]).forEach(([id,n])=>{if(n>=3)add(id,role)});
 }
 for(const [id,roles] of Object.entries(FLEX))roles.forEach(r=>add(id,r));
 for(const [role,table] of Object.entries(HOL_PRO_DRAFT_2026.role))for(const [id,n] of Object.entries(table))if(n>=40){const key=Object.keys(HOL_ROLE_MAIN).find(k=>k.toLowerCase()===id.toLowerCase())||id;const l=HOL_ROLE_MAIN[key]||(HOL_ROLE_MAIN[key]=[]);if(!l.includes(role))l.push(role)}
})();
// 2 = 주 포지션, 1 = 부 포지션(가능한 플렉스, 오프롤 아님), 0 = 오프롤.
function holRoleTier(id,role){
 const hints=championRoleHints(id);if(!hints.includes(role))return 0;
 const raw=String(normalizeChampionId(id?.id||id)).toLowerCase(),key=Object.keys(globalThis.HOL_ROLE_MAIN||{}).find(k=>k.toLowerCase()===raw);
 return key&&HOL_ROLE_MAIN[key].includes(role)?2:1;
}
/* V5.49 대표픽 라인 인정: 선수 대표픽(FM_SIGNATURE_CATALOG)이 챔피언 포지션 표에 없는 라인이면(도인비 미드 노틸러스 등) 그 라인을 부 포지션으로 추가.
   다른 선수에겐 holProRoleRealism이 비주류 라인으로 크게 감점하므로 대표픽 주인만 실제로 고른다. */
(function(){
 const ids=Object.keys(CHAMPION_ROLE_MAP),find=v=>{const k=fmPickKey(v);const al={renata:"renataglasc",nunu:"nunuwillump",wukong:"monkeyking",jarvan:"jarvaniv",tahm:"tahmkench"}[k]||k;return ids.find(x=>x.toLowerCase().replace(/[^a-z0-9]/g,"")===al)};
 for(const pos of POS)for(const p of (PLAYERS[pos]||[])){
  const cards=FM_SIGNATURE_CATALOG[String(p.n||"").toLowerCase()];if(!cards)continue;
  for(const card of Object.values(cards))for(const row of (card?.rows||[])){
   if((Number(row[1])||0)<3)continue;const id=find(row[0]);if(!id)continue;
   const list=CHAMPION_ROLE_MAP[id];if(!list.includes(pos))list.push(pos);
  }
 }
})();
