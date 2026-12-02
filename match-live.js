/* Live match: shared player ratings and result builder; decisions resolve as the clock advances. */
const HOL_LANES=HOL_RIFT_DATA.lanes;
const HOL_LANE_SEGMENTS=HOL_LANES.map(points=>points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1])));
const HOL_LANE_LENGTHS=HOL_LANE_SEGMENTS.map(lengths=>lengths.reduce((a,b)=>a+b,0));
const holLiveDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function holLanePoint(lane,progress){
 const points=HOL_LANES[lane],lengths=HOL_LANE_SEGMENTS[lane];
 let distance=Math.max(0,Math.min(1,progress))*HOL_LANE_LENGTHS[lane];
 for(let i=0;i<lengths.length;i++){
  if(distance<=lengths[i]||i===lengths.length-1){const f=distance/lengths[i];return {x:points[i][0]+(points[i+1][0]-points[i][0])*f,y:points[i][1]+(points[i+1][1]-points[i][1])*f};}
  distance-=lengths[i];
 }
}
function holLiveMove(unit,target,speed){
 holRiftMove(unit,target,speed);
}
function holLiveChampImage(champion){
 const image=new Image();
 image.onload=()=>{if(holLiveSession?.world)holDrawLiveMap(holLiveSession,1);};
 image.onerror=()=>{image.onerror=null;image.src=DD_PLACEHOLDER;};
 image.src=champion?.img||DD_PLACEHOLDER;return image;
}
// 포지션별 딜 비중(평균 1). 모든 포지션이 같은 딜을 넣어 서포터가 킬 1위가 되던 문제를 막는다. 프로 경기 딜 비중을 참고.
const HOL_ROLE_DAMAGE={TOP:1.09,JUG:.82,MID:1.3,ADC:1.41,SUP:.38};
const HOL_SIEGE_LEAD=8000;
class HolLiveWorld{
 constructor(duration=34+Math.floor(Math.random()*7)){this.duration=duration;this.time=0;this.gold=[2500,2500];this.dragons=[0,0];this.minions=[];this.events=[];this.firstBlood=false;this.winner=null;this.buffs=[0,0];this.siege=[false,false];this.goldHistory=[0];this.rift="base";this.dragonCount=0;this.dragonOrder=["infernal","mountain","ocean","cloud","hextech","chemtech"];for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[this.dragonOrder[i],this.dragonOrder[j]]=[this.dragonOrder[j],this.dragonOrder[i]];}}
 bind(data){
  Object.assign(this,data);this.ourSide=this.draft.side==="red"?1:0;
  this.ctx=this.ctx||{earlyEdge:0,lateEdge:0,gankEdge:0,gankLane:null,combat:"teamfight",laneEdges:[0,0,0,0,0],tempoShift:0};
  // 조합 속도와 운영 방향에 따라 경기 길이가 달라진다.
  this.duration=Math.max(26,Math.min(44,Math.round(this.duration+(this.ctx.tempoShift||0))));
  this.units=[this.myRoster,this.enemyRoster].flatMap((roster,side)=>POS.map((pos,i)=>{
   const p=roster[i]||{n:pos,r:80},champion=(side?this.draft.theirs:this.draft.ours)?.[i];
   const stats=buildInGamePhaseStats(p,pos),base=this.base*(side?-1:1);
   const strength=Math.max(.65,Math.min(1.5,1+((p.r||85)-85)/110+base/70));
   const home=this.home(side),maxHp=pos==="TOP"||pos==="JUG"?1100:900;
   return {...home,previous:{...home},side,i,pos,name:p.n,champion,stats,strength,baseHp:maxHp,maxHp,hp:maxHp,deadUntil:0,recall:0,lane:i===0?0:i===2?1:2,damage:0,cs:0,rift:this.rift,hits:new Map(),image:typeof Image==="function"?holLiveChampImage(champion):null};
  }));
  this.towers=HOL_RIFT_DATA.towers.map(t=>({...t,hp:t.tier===-1?3600:2800,maxHp:t.tier===-1?3600:2800}));
  this.inhibitors=HOL_RIFT_DATA.inhibitors.map(t=>({...t,hp:1800,maxHp:1800,upAt:0}));
  this.camps=HOL_RIFT_DATA.camps.map(c=>({...c,upAt:90,hp:600,maxHp:600}));
  for(const name of ["Baron Crab","Dragon Crab"]){const [x,y]=HOL_RIFT_DATA.objectives[name];this.camps.push({x,y,spawn:{x,y},side:2,name:"바위게",icon:"smallcamp",upAt:210,respawn:150,hp:500,maxHp:500});}
  const [dx,dy]=HOL_RIFT_DATA.objectives.Dragon,[bx,by]=HOL_RIFT_DATA.objectives.Horde;
  this.objectives=[{x:dx,y:dy,name:"드래곤",kind:"dragon",element:this.dragonOrder[0],upAt:300,hp:3000,maxHp:3000,respawn:300},{x:bx,y:by,name:"공허 유충",kind:"grubs",upAt:360,hp:2000,maxHp:2000,respawn:240}];
  this.nexuses=[0,1].map(side=>({...HOL_RIFT_DATA.nexuses[this.mapSide(side)],side,hp:5000,maxHp:5000}));
  this.emit("start",null,"양 팀이 협곡에 진입했습니다.");
 }
 home(side){return holRiftNearest((side^this.ourSide)?{x:95.6,y:4.4}:{x:4.2,y:95.8},this.rift);}
 mapSide(side){return side^this.ourSide;}
 emit(kind,side,text,extra={}){this.events.push({minute:this.time/60,second:this.time,kind,side,text,...extra});}
 alive(unit){return unit.hp>0;}
 towerProtected(tower){
  if(tower.tier===-1)return this.inhibitors.filter(t=>t.side===tower.side).every(t=>t.hp>0);
  return this.towers.some(t=>t.side===tower.side&&t.lane===tower.lane&&t.tier>tower.tier&&t.hp>0);
 }
 focus(){
  return this.objectives.filter(o=>o.upAt<=this.time+35&&o.upAt!==Infinity).sort((a,b)=>a.upAt-b.upAt)[0];
 }
 target(unit){
  const home=this.home(unit.side),focus=this.focus(),phase=this.time/60;
  if(unit.recall)return home;
  // 앞선 팀은 시간 제한을 기다리지 않고 진격하고, 밀리는 팀은 그 건물을 지키러 모인다.
  if(this.siege[unit.side])return this.siegeTarget(unit.side);
  const rotate=unit.pos==="JUG"||unit.pos==="SUP"||unit.pos==="MID"||focus?.kind==="dragon"&&unit.pos==="ADC"||phase>=(unit.side!==0?20:this.ctx.combat==="teamfight"?15:this.ctx.combat==="avoid"?24:20)&&this.time%240<100;
  if(focus&&rotate){
   return {x:focus.x+(this.mapSide(unit.side)?4:-4)+(unit.i%2)*2,y:focus.y+(this.mapSide(unit.side)?-4:4)};
  }
  if(unit.pos==="JUG"&&unit.side===0&&this.ctx.gankLane&&this.time>=150&&this.time<900&&this.time%150<55){
   // 전술에서 고른 라인으로 주기적으로 갱을 간다.
   const lane=this.ctx.gankLane[Math.floor(this.time/150)%this.ctx.gankLane.length];
   const ally=this.units.find(u=>u.side===0&&u.i===lane&&this.alive(u));if(ally)return ally;
  }
  if(unit.pos==="JUG"){
   const camps=this.camps.filter(c=>(c.side===this.mapSide(unit.side)||c.side===2)&&c.upAt<=this.time+12).sort((a,b)=>holLiveDistance(unit,a)-holLiveDistance(unit,b));
   if(camps.length)return camps[0];
   const ally=this.units.find(u=>u.side===unit.side&&u.i===2);return ally||home;
  }
  const waves=this.minions.filter(m=>m.side===unit.side&&m.lane===unit.lane);
  const direction=this.mapSide(unit.side)?-1:1;
  const front=waves.length?waves.reduce((a,b)=>direction*a.progress>direction*b.progress?a:b).progress:(direction>0?.42:.58);
  const progress=Math.max(.03,Math.min(.97,front-direction*.005));
  return holLanePoint(unit.lane,progress);
 }
 // 결과 화면(LCK 중계 스타일)에 쓰는 세트 기록.
 summary(){
  const taken=kind=>[0,1].map(side=>this.events.filter(e=>e.kind==="objective"&&e.objective===kind&&e.side===side));
  return {towers:[0,1].map(side=>this.towers.filter(t=>t.side!==this.mapSide(side)&&t.hp<=0).length),dragons:taken("dragon").map(list=>list.map(e=>e.element)),grubs:taken("grubs").map(list=>list.length),heralds:taken("herald").map(list=>list.length),barons:taken("baron").map(list=>list.length),elders:taken("elder").map(list=>list.length),damage:[0,1].map(side=>this.units.filter(u=>u.side===side).map(u=>Math.round(u.damage))),goldHistory:[...this.goldHistory,this.gold[0]-this.gold[1]],gold:[...this.gold]};
 }
 // 실제 경기처럼 초반 포탑은 단단하다: 1차 포탑은 5분 전엔 거의 안 깎이고 14분까지 방패(골드 5개)를 두른다.
 // 2분에 포탑이 밀리던 문제를 막고, 첫 포탑이 보통 10~15분에 나오게 한다.
 towerArmor(tower,time){
  if(tower.tier===2)return time<300?.03:time<840?.32:1;
  if(tower.tier===1)return time<840?.5:time<1200?.8:1;
  return 1;
 }
 towerPlates(tower,side,time){
  if(tower.tier!==2||time>=840||tower.plates===0)return;
  if(tower.plates===undefined)tower.plates=5;
  const lost=Math.min(5,Math.floor((tower.maxHp-Math.max(0,tower.hp))/(tower.maxHp/5)));
  while(5-tower.plates<lost){tower.plates--;this.gold[side]+=125;}
 }
 // 결정 시간 이후에는 건물이 점점 빨리 무너져 접전도 늘어지지 않게 한다.
 lateSiege(time){const over=time-this.duration*60;return over<=0?1:Math.min(3,1+over/300);}
 siegeTarget(side){
  const enemyMapSide=this.mapSide(side)^1;
  const laneTower=this.towers.filter(t=>t.side===enemyMapSide&&t.lane===1&&t.tier>=0&&t.hp>0).sort((a,b)=>b.tier-a.tier)[0];
  const inhibitor=this.inhibitors.find(t=>t.side===enemyMapSide&&t.lane===1&&t.hp>0);
  return laneTower||inhibitor||this.towers.find(t=>t.side===enemyMapSide&&t.tier===-1&&t.hp>0)||this.nexuses[side^1];
 }
 // 골드 우위·바론·인원 우위가 있으면 진격한다. 필요한 골드 차이는 시간이 갈수록 줄어든다.
 shouldSiege(side){
  const t=this.time;if(t>=this.duration*60-180)return true;
  if(t<900)return false;
  if(this.buffs[side]>t)return true;
  const lead=this.gold[side]-this.gold[side^1],need=Math.max(3000,HOL_SIEGE_LEAD-(t-840)/60*350);
  if(lead>=need)return true;
  const dead=s=>this.units.filter(u=>u.side===s&&!this.alive(u)).length;
  return t>=1080&&dead(side^1)>=3&&dead(side^1)-dead(side)>=2;
 }
 // 전술·라인 상성 보정. 우리 팀(side 0) 기준 값이라 상대 유닛은 반대로 적용한다.
 edgeFactor(u,enemy,time,style){
  const c=this.ctx,sign=u.side===0?1:-1;let f=1;
  const phaseEdge=time<840?c.earlyEdge:time>=1500?c.lateEdge:(c.earlyEdge+c.lateEdge)/2;
  f*=1+sign*(phaseEdge||0)*.025;
  if(time<840)f*=1+sign*(c.laneEdges?.[u.i]||0)*.04;
  if(time<900&&c.gankLane&&(c.gankLane.includes(u.i)||u.pos==="JUG"))f*=1+sign*(c.gankEdge||0)*.03;
  if(u.side===0&&style==="pick"&&!this.units.some(v=>v!==enemy&&v.side===enemy.side&&this.alive(v)&&holLiveDistance(v,enemy)<8))f*=1.12;
  return Math.max(.75,Math.min(1.3,f));
 }
 kill(victim,killer){
  // 서포터는 실제 경기처럼 막타를 양보한다: 3초 안에 함께 때린 다른 아군이 있으면 40% 확률로 그 선수에게 킬을 준다.
  if(killer.pos==="SUP"&&Math.random()<.4){const ally=this.units.filter(u=>u.side===killer.side&&u!==killer&&u.pos!=="SUP"&&this.time-(victim.hits.get(u.side+":"+u.i)??-Infinity)<=3).sort((a,b)=>victim.hits.get(b.side+":"+b.i)-victim.hits.get(a.side+":"+a.i))[0];if(ally)killer=ally;}
  victim.hp=0;victim.deadUntil=this.time+Math.min(this.time>=this.duration*60?110:80,12+Math.floor(this.time/40));victim.recall=0;
  this.K[killer.side][killer.i]++;this.D[victim.side][victim.i]++;this.k[killer.side]++;
  this.gold[killer.side]+=this.firstBlood?300:400;
  const assists=this.units.filter(u=>u.side===killer.side&&u!==killer&&this.time-(victim.hits.get(u.side+":"+u.i)??-Infinity)<=10);
  assists.forEach(u=>{this.A[u.side][u.i]++;this.gold[u.side]+=50;});
  this.emit("kill",killer.side,`${killer.name} 처치 → ${victim.name}${assists.length?" · 어시스트 "+assists.map(u=>u.name).join(", "):" · 단독 처치"}`,{killer:killer.i,victim:victim.i,assists:assists.map(u=>u.i),first:!this.firstBlood,x:victim.x,y:victim.y});
  this.firstBlood=true;
 }
 step(time){
  this.time=time;this.units.forEach(u=>{u.previous={x:u.x,y:u.y};u.stepTime=time;});
  if(this.winner!==null)return;
  if(time===65||time>65&&(time-65)%30===0){
   for(const side of [0,1])for(const lane of [0,1,2])for(let i=0;i<6;i++){
    const progress=this.mapSide(side)?1-i*.008:i*.008;
    this.minions.push({...holLanePoint(lane,progress),side,lane,progress,hp:280+Math.floor(time/300)*20,born:time});
   }
  }
  this.gold[0]+=10;this.gold[1]+=10;
  this.siege=[0,1].map(side=>this.shouldSiege(side));
  if(time%60===0)this.goldHistory.push(this.gold[0]-this.gold[1]);
  this.camps.filter(c=>c.side===2&&c.upAt<=time).forEach(c=>{const offset=Math.sin(time/17)*1.7;Object.assign(c,holRiftNearest({x:c.spawn.x+offset,y:c.spawn.y+offset},this.rift));});
  const turn=time%2?this.units:[...this.units].reverse();
  for(const u of turn){
   const levelHp=u.baseHp+Math.min(1500,Math.floor(time/60)*35);if(levelHp>u.maxHp){if(this.alive(u))u.hp+=levelHp-u.maxHp;u.maxHp=levelHp;}
   if(!this.alive(u)){
    if(time>=u.deadUntil){Object.assign(u,this.home(u.side));u.hp=u.maxHp;u.hits.clear();this.emit("respawn",u.side,`${u.name} 부활`,{player:u.i});}
    continue;
   }
   const style=u.side===0?this.ctx.combat:"teamfight";
   // 결정 시간이 지나면 후퇴 없이 끝까지 싸워 경기가 늘어지지 않게 한다.
   const allIn=time>=this.duration*60-180;
   if(u.hp<u.maxHp*(allIn?.1:style==="aggressive"?.21:style==="avoid"?.36:.26)&&!u.recall)u.recall=time+8;
   if(u.recall){
    // 체력이 낮으면 먼저 빠진 뒤 귀환한다. 적이 가까이 있으면 귀환을 끊고 계속 후퇴한다.
    if(this.units.some(v=>v.side!==u.side&&this.alive(v)&&holLiveDistance(u,v)<12)){u.recall=time+8;holLiveMove(u,this.home(u.side),2.4);continue;}
    if(time>=u.recall){Object.assign(u,this.home(u.side));u.hp=u.maxHp;u.recall=0;u.hits.clear();}continue;
   }
   const reach=style==="aggressive"?19:style==="pick"?17:style==="avoid"?12:16;
   const enemy=this.units.filter(v=>v.side!==u.side&&this.alive(v)&&holLiveDistance(u,v)<(v.recall?7:reach)).sort((a,b)=>holLiveDistance(u,a)-holLiveDistance(u,b))[0];
   if(enemy){
    if(holLiveDistance(u,enemy)>6){holLiveMove(u,enemy,2.2);continue;}
    if(!holRiftClear(u,enemy,this.rift)){holLiveMove(u,enemy,2.2);continue;}
    u.recall=0;const phase=INGAME_PHASES[Math.min(5,time<300?0:time<600?1:time<840?2:time<1200?3:time<1800?4:5)].key;
    const items=1+this.gold[u.side]/22000+Math.min(.3,Math.max(0,this.gold[u.side]-this.gold[u.side^1])/1000*.025);
    // 라인전(15분 전)엔 전력 차가 교전 피해에 덜 반영된다: 전력 차가 커도 15분에 5천 골드 이상 벌어지던 문제(실제 프로는 강팀도 15분 2~3천 안팎).
    const early=time<900?.5:1,str=1+(u.strength-1)*early,stat=85+((u.stats[phase]||80)-85)*early;
    const damage=(11+Math.random()*11)*str*items*stat/85*(this.buffs[u.side]>time?1.18:1)*(HOL_ROLE_DAMAGE[u.pos]||1)*this.edgeFactor(u,enemy,time,style);
    enemy.hits.set(u.side+":"+u.i,time);enemy.hp-=damage;u.damage+=damage;if(enemy.hp<=0)this.kill(enemy,u);
   }else{
    holLiveMove(u,this.target(u),2.2+(u.pos==="JUG"?.15:0));u.hp=Math.min(u.maxHp,u.hp+2);
   }
   if(u.pos==="JUG"&&!enemy){
    const camp=this.camps.find(c=>c.upAt<=time&&holLiveDistance(u,c)<4);
    if(camp){camp.hp-=32*u.strength;if(camp.hp<=0){camp.upAt=time+camp.respawn;camp.hp=camp.maxHp;this.gold[u.side]+=100;u.cs+=4;u.hp=Math.min(u.maxHp,u.hp+120);}}
   }
  }
  for(const minion of time%2?this.minions:[...this.minions].reverse()){
   if(minion.hp<=0)continue;
   const enemy=this.minions.find(v=>v.hp>0&&v.side!==minion.side&&v.lane===minion.lane&&Math.abs(v.progress-minion.progress)<.025);
   const enemyTower=this.towers.find(v=>v.hp>0&&v.side!==this.mapSide(minion.side)&&v.lane===minion.lane&&holLiveDistance(v,minion)<5);
   if(enemy)enemy.hp-=12*(this.buffs[minion.side]>time?1.7:1);
   else if(enemyTower){
    const blocked=this.towerProtected(enemyTower);
    if(!blocked)enemyTower.hp-=7*(this.buffs[minion.side]>time?1.5:1)*this.towerArmor(enemyTower,time);
   }
   else{minion.progress+=(this.mapSide(minion.side)?-1:1)*2.2/HOL_LANE_LENGTHS[minion.lane];Object.assign(minion,holLanePoint(minion.lane,minion.progress));}
   const champions=this.units.filter(u=>u.side!==minion.side&&this.alive(u)&&!u.recall&&holLiveDistance(u,minion)<6);
   if(champions.length){minion.hp-=champions.reduce((sum,u)=>sum+22*u.strength,0);if(minion.hp<=0){const farmer=champions.find(u=>u.pos!=="SUP")||champions[0];farmer.cs++;this.gold[farmer.side]+=21;}}
  }
  this.minions=this.minions.filter(m=>m.hp>0&&m.progress>=0&&m.progress<=1&&time-m.born<420);
  for(const tower of this.towers){
   if(tower.destroyed)continue;
   const enemySide=tower.side^this.ourSide^1;
   const wave=this.minions.find(m=>m.side===enemySide&&holLiveDistance(m,tower)<7);
   const enemies=this.units.filter(u=>u.side===enemySide&&this.alive(u)&&!u.recall&&holLiveDistance(u,tower)<7);
   const blocked=this.towerProtected(tower);
   if(wave)wave.hp-=55;
   else if(enemies.length){enemies[0].hp-=95;if(enemies[0].hp<=0){const victim=enemies[0],last=this.units.filter(u=>u.side!==victim.side&&time-(victim.hits.get(u.side+":"+u.i)??-Infinity)<=10).sort((a,b)=>victim.hits.get(b.side+":"+b.i)-victim.hits.get(a.side+":"+a.i))[0];if(last)this.kill(victim,last);else{victim.hp=0;victim.deadUntil=time+30;this.D[victim.side][victim.i]++;this.emit("towerkill",enemySide^1,`${victim.name} 포탑에 처형`,{player:victim.i});}}}
   if(!blocked)tower.hp-=enemies.reduce((sum,u)=>sum+45*u.strength*(1+this.gold[u.side]/22000)*(wave?1:.4),0)*this.lateSiege(time)*this.towerArmor(tower,time);
   this.towerPlates(tower,enemySide,time);
   if(blocked)tower.hp=Math.max(1,tower.hp);
   if(tower.hp<=0){tower.destroyed=true;this.gold[enemySide]+=550;this.emit("tower",enemySide,"포탑 파괴",{x:tower.x,y:tower.y});}
  }
  for(const inhibitor of this.inhibitors){
   if(inhibitor.hp<=0){if(time>=inhibitor.upAt){inhibitor.hp=inhibitor.maxHp;this.emit("inhibitorRespawn",inhibitor.side^this.ourSide,"억제기 재생");}continue;}
   if(this.towers.some(t=>t.side===inhibitor.side&&t.lane===inhibitor.lane&&t.tier===0&&t.hp>0))continue;
   const side=inhibitor.side^this.ourSide^1;
   inhibitor.hp-=this.units.filter(u=>u.side===side&&this.alive(u)&&!u.recall&&holLiveDistance(u,inhibitor)<7).reduce((sum,u)=>sum+45*u.strength,0)*this.lateSiege(time);
   if(inhibitor.hp<=0){inhibitor.upAt=time+300;this.gold[side]+=250;this.emit("inhibitor",side,"억제기 파괴",{lane:inhibitor.lane});}
  }
  for(const nexus of this.nexuses){
   const side=nexus.side^1;
   const defended=this.towers.some(t=>t.side===this.mapSide(nexus.side)&&t.hp>0&&t.tier===-1)||this.inhibitors.filter(t=>t.side===this.mapSide(nexus.side)).every(t=>t.hp>0);
   if(defended)continue;
   const attackers=this.units.filter(u=>u.side===side&&this.alive(u)&&!u.recall&&holLiveDistance(u,nexus)<8);
   nexus.hp-=attackers.reduce((sum,u)=>sum+65*u.strength,0)*this.lateSiege(time);
   if(nexus.hp<=0){this.winner=side;this.emit("nexus",side,`${this.teams[side]} 넥서스 파괴 · 세트 승리`);break;}
  }
  for(const o of this.objectives){
   if(time<o.upAt)continue;
   const groups=[0,1].map(side=>this.units.filter(u=>u.side===side&&this.alive(u)&&!u.recall&&holLiveDistance(u,o)<11));
   if(groups[0].length&&groups[1].length)continue;
   const side=groups[0].length?0:groups[1].length?1:null;
   if(side===null){o.hp=Math.min(o.maxHp,o.hp+10);continue;}
   o.hp-=groups[side].reduce((sum,u)=>sum+22*u.strength,0);
   if(o.hp>0)continue;
   this.gold[side]+=o.kind==="baron"?1500:500;
   this.emit("objective",side,`${o.kind==="dragon"?HOL_DRAGON_NAMES[o.element]+" 드래곤":o.name} 처치`,{objective:o.kind,element:o.element,x:o.x,y:o.y});
   if(o.kind==="dragon"){
    this.dragons[side]++;this.dragonCount++;
    if(this.dragonCount===2)this.setRift(this.dragonOrder[2]);
    o.element=this.dragonOrder[Math.min(2,this.dragonCount)];
    if(this.dragons[side]===4){this.emit("soul",side,"드래곤의 영혼 획득");o.kind="elder";o.name="장로 드래곤";o.respawn=360;o.maxHp=5000;}
   }else if(o.kind==="baron"||o.kind==="elder")this.buffs[side]=time+180;
   if(o.kind==="grubs"){o.kind="herald";o.name="협곡의 전령";o.upAt=Math.max(840,time+180);o.maxHp=3500;}
   else if(o.kind==="herald"){[o.x,o.y]=HOL_RIFT_DATA.objectives.Baron;o.kind="baron";o.name="내셔 남작";o.upAt=Math.max(1200,time+180);o.respawn=360;o.maxHp=5500;}
   else o.upAt=time+o.respawn;
   o.hp=o.maxHp;
  }
 }
 setRift(rift){
  if(!HOL_RIFT_DATA.grids[rift])throw new Error("알 수 없는 원소 협곡");
  this.rift=rift;this.units.forEach(u=>{u.rift=rift;if(!holRiftWalkable(u,rift)){Object.assign(u,holRiftNearest(u,rift));u.previous={x:u.x,y:u.y};}});
  this.emit("rift",null,HOL_RIFT_NAMES[rift]+"으로 지형이 변화합니다.",{rift});
 }
 finish(){
  if(this.winner===null)throw new Error("넥서스가 파괴되기 전에 결과를 요청했습니다.");
  return this.winner;
 }
}

function holLiveSeriesResult(results,m){
 const wins=results.filter(r=>r.win).length,losses=results.length-wins,last=results.at(-1);
 const aggregate=key=>POS.map((pos,i)=>{
  const rows=results.map(r=>r[key][i]),first=rows[0];
  return {...first,k:rows.reduce((v,x)=>v+x.k,0),d:rows.reduce((v,x)=>v+x.d,0),a:rows.reduce((v,x)=>v+x.a,0),rating:rows.reduce((v,x)=>v+x.rating,0)/rows.length,games:results.length,w:key==="playerRows"?wins:losses,l:key==="playerRows"?losses:wins,mvpAwards:results.filter(r=>r.mvp?.p.n===first.p.n&&key==="playerRows").length};
 });
 const playerRows=aggregate("playerRows"),opponentRows=aggregate("opponentRows"),mvp=(wins>losses?playerRows:opponentRows).reduce((a,b)=>a.rating>=b.rating?a:b);
 return {...last,bo:m.playoff?5:(m.bo||1),win:wins>losses,score:(m.playoff||(m.bo||1)>1)?`${wins}-${losses}`:`${wins} : ${losses}`,duration:results.reduce((sum,r)=>sum+r.duration,0),playerRows,opponentRows,mvp,series:results.length>1,sets:results.map((r,i)=>({set:i+1,win:r.win,duration:r.duration,kills:r.kills,deaths:r.deaths,assists:r.assists,stats:r.stats,gold:r.gold,enemyGold:r.enemyGold,draft:r.draft,playerRows:r.playerRows,opponentRows:r.opponentRows,mvp:r.mvp})),kills:results.reduce((v,r)=>v+r.kills,0),deaths:results.reduce((v,r)=>v+r.deaths,0),gold:results.reduce((v,r)=>v+r.gold,0),enemyGold:results.every(r=>Number.isFinite(r.enemyGold))?results.reduce((v,r)=>v+r.enemyGold,0):null,events:results.flatMap((r,i)=>(r.events||[]).map(e=>({...e,set:i+1}))),lines:results.flatMap((r,i)=>r.lines.map(line=>`${i+1}세트 · ${line}`)),opponent:m.opponent};
}

function holMatchResultMarkup(m,r){
 const safe=fmSafeText,rows=r.playerRows||[],enemyRows=r.opponentRows||[],mvp=r.mvp||rows.slice().sort((a,b)=>b.rating-a.rating)[0];
 const teamTable=(list,name,ours,draft=r.draft,setWin=r.win,setMvp=mvp)=>`<section class="hol-result-team ${ours?"ours":"theirs"}" data-color="${((ours?0:1)^(draft?.side==="red"?1:0))?"red":"blue"}"><header>${teamBadgeMarkup(name)}<strong>${safe(name)}</strong><span>${ours?"우리 팀":"상대 팀"}</span></header><table><thead><tr><th scope="col">포지션</th><th scope="col">선수 · 챔피언</th><th scope="col">킬 / 데스 / 어시스트</th><th scope="col">평점</th></tr></thead><tbody>${list.map((row,i)=>{
  const champion=(ours?draft?.ours:draft?.theirs)?.[i],isMvp=ours===!!setWin&&row.p?.n===setMvp?.p?.n;
  return `<tr ${isMvp?'class="is-mvp"':""}><td>${safe(row.p?.pos||POS[i])}</td><td><div class="hol-result-player"><img src="${safe(champion?.img||DD_PLACEHOLDER)}" alt="" onerror="ddImgFix(this)"><span><strong>${safe(row.p?.n||"선수")}${isMvp?'<em>MVP</em>':""}</strong><small>${safe(champion?.name||row.champion||"미기록")}</small></span></div></td><td class="hol-result-kda"><b>${row.k||0}</b><span>/</span><b>${row.d||0}</b><span>/</span><b>${row.a||0}</b></td><td class="hol-result-rating">${Number(row.rating||0).toFixed(1)}</td></tr>`;
 }).join("")}</tbody></table></section>`;
 const units=[rows,enemyRows].flatMap((list,side)=>list.map((row,i)=>({name:row.p?.n,pos:row.p?.pos,i,side,champion:(side?r.draft?.theirs:r.draft?.ours)?.[i]})));
 const highlights=(r.events||[]).filter(e=>e.kind!=="nexus").slice(-10);
 const duration=typeof r.duration==="number"?`총 ${r.duration}분`:safe(r.duration||"시간 미기록");
 const score=String(r.score||"—"),myKills=rows.reduce((sum,x)=>sum+(x.k||0),0),enemyKills=enemyRows.reduce((sum,x)=>sum+(x.k||0),0);
 const ourColor=r.draft?.side==="red"?"red":"blue",theirColor=ourColor==="red"?"blue":"red";
 const setList=r.sets?.length?r.sets:[{set:1,win:r.win,duration:r.duration,kills:r.kills,deaths:r.deaths,assists:r.assists,stats:r.stats,gold:r.gold,enemyGold:r.enemyGold}];
 const scoreParts=score.split(/\s*[:\-]\s*/),ourScore=scoreParts[0]??"",theirScore=scoreParts[1]??"";
 const winnerRows=r.win?rows:enemyRows,pog=winnerRows.reduce((a,b)=>(b?.rating||0)>(a?.rating||0)?b:a,winnerRows[0]),pogIndex=winnerRows.indexOf(pog),pogChampion=(r.win?r.draft?.ours:r.draft?.theirs)?.[pogIndex];
 const pogPlayer=pog?.p?{...pog.p,pos:pog.p.pos||POS[pogIndex]}:null;
 const avatar=pogPlayer&&typeof playerAvatarMarkup==="function"?playerAvatarMarkup(pogPlayer):"";
 const pogMarkup=pog?`<section class="hol-bc-pog" aria-label="경기 MVP"><div class="hol-bc-pog-photo">${avatar}</div><div class="hol-bc-pog-info"><span>경기 MVP</span><strong>${safe(pogPlayer?.n||"선수")}</strong><small>${safe(r.win?state.club:m.opponent)} · ${safe(pogPlayer?.pos||"")}</small><p>${pogChampion?.img?`<img src="${safe(pogChampion.img)}" alt="" onerror="ddImgFix(this)">`:""}<span>${safe(pog.champion||pogChampion?.name||"")}</span><b>${pog.k||0} / ${pog.d||0} / ${pog.a||0}</b></p></div><div class="hol-bc-pog-rating"><span>평점</span><strong>${Number(pog.rating||0).toFixed(1)}</strong></div></section>`:"";
 const icon=(name,label)=>`<img src="assets/riot-map11/${name}.png" alt="${label}" title="${label}">`;
 const count=(value,name,label)=>value?Array.from({length:Math.min(value,6)},()=>icon(name,label)).join("")+(value>6?`<b>+${value-6}</b>`:""):"<b>—</b>";
 const kText=n=>n>=1000?(n/1000).toFixed(1)+"K":String(n);
 const goldSvg=(history,id)=>{
  if(!history||history.length<2)return `<p class="hol-bc-empty">골드 기록이 없습니다.</p>`;
  const W=600,H=200,mid=H/2,peak=Math.max(1000,...history.map(v=>Math.abs(v))),top=Math.ceil(peak/1000)*1000;
  const x=i=>i/(history.length-1)*W,y=v=>mid-v/top*(mid-8);
  const line=history.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area=`0,${mid} ${line} ${W},${mid}`,mins=history.length-1,step=mins>30?10:5;
  const ticks=[];for(let t=step;t<mins;t+=step)ticks.push(`<line x1="${x(t)}" y1="0" x2="${x(t)}" y2="${H}"/><text x="${x(t)}" y="${H+16}">${t}</text>`);
  return `<svg class="hol-bc-gold-chart" viewBox="0 -4 ${W} ${H+24}" role="img" aria-label="분당 골드 차이 그래프. 최대 ${kText(top)}"><defs><clipPath id="${id}-up"><rect x="0" y="-4" width="${W}" height="${mid+4}"/></clipPath><clipPath id="${id}-down"><rect x="0" y="${mid}" width="${W}" height="${mid}"/></clipPath></defs><g class="grid">${ticks.join("")}</g><line class="zero" x1="0" y1="${mid}" x2="${W}" y2="${mid}"/><polygon class="ours" clip-path="url(#${id}-up)" points="${area}"/><polygon class="theirs" clip-path="url(#${id}-down)" points="${area}"/><polyline class="edge" points="${line}"/><text class="cap" x="4" y="12">+${kText(top)}</text><text class="cap" x="4" y="${H-4}">-${kText(top)}</text><text class="cap end" x="${W-4}" y="${H+16}">${mins}분</text></svg>`;
 };
 const bans=d=>{if(!d?.bans)return "";const ourSide=d.side==="red"?"red":"blue",list=side=>(d.bans[side]||[]).filter(Boolean),pic=c=>`<img src="${safe(c.img||DD_PLACEHOLDER)}" alt="${safe(c.name||"")}" title="${safe(c.name||"")}" onerror="ddImgFix(this)">`,cell=side=>list(side).length?list(side).map(pic).join(""):"<b>—</b>";return `<div class="hol-bc-stat bans"><span class="l">${cell(ourSide)}</span><b>밴</b><span class="r">${cell(ourSide==="red"?"blue":"red")}</span></div>`;};
 const statPanel=(set,index)=>{
  const st=set.stats||{},ourGold=Number.isFinite(set.gold)?set.gold:null,theirGold=Number.isFinite(set.enemyGold)?set.enemyGold:null;
  const row=(label,left,right,cls="")=>`<div class="hol-bc-stat ${cls}"><span class="l">${left}</span><b>${label}</b><span class="r">${right}</span></div>`;
  const dragons=side=>{const list=st.dragons?.[side]||[];if(!list.length)return "<b>—</b>";if(list.every(el=>!el))return `<b>${list.length}</b>`;return list.map(el=>icon("dragon_"+(el||"elder"),(HOL_DRAGON_NAMES[el]||"")+" 드래곤")).join("");};
  const stats=[row("KDA",`${set.kills??0} / ${set.deaths??0} / ${set.assists?.[0]??"—"}`,`${set.deaths??0} / ${set.kills??0} / ${set.assists?.[1]??"—"}`,"kda"),
   ourGold!==null?row("골드",ourGold.toFixed(1)+"K",theirGold!==null?theirGold.toFixed(1)+"K":"—"):"",
   st.towers?row("포탑",st.towers[0],st.towers[1]):"",
   st.grubs?row("공허 유충",count(st.grubs[0],"grub","공허 유충"),count(st.grubs[1],"grub","공허 유충"),"icons"):"",
   st.heralds?row("전령",count(st.heralds[0],"riftherald","협곡의 전령"),count(st.heralds[1],"riftherald","협곡의 전령"),"icons"):"",
   st.dragons?row("드래곤",dragons(0),dragons(1),"icons"):"",
   st.elders?row("장로",count(st.elders[0],"dragon_elder","장로 드래곤"),count(st.elders[1],"dragon_elder","장로 드래곤"),"icons"):"",
   st.barons?row("바론",count(st.barons[0],"baron","내셔 남작"),count(st.barons[1],"baron","내셔 남작"),"icons"):"",
   bans(set.draft)].join("");
  const dmg=st.damage||[[],[]],maxDmg=Math.max(1,...dmg.flat());
  const dmgSide=(side,i)=>{const list=(side?set.opponentRows:set.playerRows)||(side?enemyRows:rows),row=list[i],sd=set.draft||r.draft,champ=(side?sd?.theirs:sd?.ours)?.[i],value=dmg[side]?.[i]||0;return `<div class="hol-bc-dmg-side ${side?"theirs":"ours"}">${champ?.img?`<img src="${safe(champ.img)}" alt="" onerror="ddImgFix(this)">`:"<i></i>"}<div><span><strong>${safe(row?.p?.n||POS[i])}</strong><b>${kText(value)}</b></span><i style="--w:${(value/maxDmg*100).toFixed(1)}%"></i></div></div>`;};
  const damage=dmg[0]?.length?`<section class="hol-bc-panel hol-bc-damage"><h3>챔피언 딜량</h3>${POS.map((pos,i)=>`<div class="hol-bc-dmg-row">${dmgSide(0,i)}${dmgSide(1,i)}</div>`).join("")}</section>`:"";
  return `<div class="hol-bc-set" data-result-panel="${index}" ${index===setList.length-1?"":"hidden"}><div class="hol-bc-grid"><section class="hol-bc-panel hol-bc-stats"><h3>경기 기록${setList.length>1?` · ${set.set}세트`:""}</h3><div class="hol-bc-stat-head"><span>${safe(state.club)}</span><b>${set.win?"승리":"패배"} · ${safe(set.duration)}분</b><span>${safe(m.opponent)}</span></div>${stats}</section><div class="hol-bc-side">${damage}<section class="hol-bc-panel hol-bc-gold"><h3>골드 차이</h3><div class="hol-bc-gold-key"><span class="ours">${safe(state.club)} 우세</span><span class="theirs">${safe(m.opponent)} 우세</span></div>${goldSvg(st.goldHistory,"hol-gold-"+index+"-"+Math.floor(Math.random()*1e6))}</section></div></div></div>`;
 };
 const tabs=setList.length>1?`<div class="hol-bc-tabs" role="group" aria-label="세트 선택">${setList.map((set,i)=>`<button type="button" data-result-set="${i}" aria-pressed="${i===setList.length-1}" class="${set.win?"is-win":"is-loss"}">${set.set}세트 <span>${set.win?"승":"패"} · ${safe(set.duration)}분</span></button>`).join("")}</div>`:"";
 return `<section class="hol-result hol-bc" aria-label="경기 결과" data-our="${ourColor}" data-their="${theirColor}"><header class="hol-bc-score"><div class="hol-bc-team ours ${r.win?"is-win":"is-loss"}">${teamBadgeMarkup(state.club)}<strong>${safe(state.club)}</strong><b>${safe(ourScore)}</b><span>${r.win?"WIN":"LOSS"}</span></div><div class="hol-bc-time"><small>${safe(m.label||"MATCH")} · BO${m.bo||1}</small><strong>${safe(duration)}</strong></div><div class="hol-bc-team theirs ${r.win?"is-loss":"is-win"}"><span>${r.win?"LOSS":"WIN"}</span><b>${safe(theirScore)}</b><strong>${safe(m.opponent)}</strong>${teamBadgeMarkup(m.opponent)}</div></header>${pogMarkup}${tabs}${setList.map(statPanel).join("")}${setList.length>1&&setList.every(x=>x.playerRows)?setList.map((set,i)=>`<div class="hol-result-tables" data-result-panel="${i}" ${i===setList.length-1?"":"hidden"}>${teamTable(set.playerRows,state.club,true,set.draft,set.win,set.mvp)}${teamTable(set.opponentRows||[],m.opponent,false,set.draft,set.win,set.mvp)}</div>`).join(""):`<div class="hol-result-tables">${teamTable(rows,state.club,true)}${teamTable(enemyRows,m.opponent,false)}</div>`}<details class="hol-result-details"><summary>경기 주요 장면</summary><div class="hol-result-highlights">${highlights.length?highlights.map(event=>`<article><header>${event.set?event.set+"세트 · ":""}${holLiveClock(event.second||0)} · ${event.side===null?"협곡":safe(event.side===0?state.club:m.opponent)}</header>${event.kind==="kill"?holCombatMarkup(event,units):`<p>${safe(event.text)}</p>`}</article>`).join(""):(r.lines||[]).slice(-12).map(line=>`<p>${safe(line)}</p>`).join("")}</div></details>${r.phaseReport?.length?`<details class="hol-result-details"><summary>단계별 능력 비교 · 밴픽 분석</summary><div class="hol-result-phase-head"><span>단계</span><span>${safe(state.club)}</span><span>${safe(m.opponent)}</span></div>${r.phaseReport.map(phase=>`<div class="hol-result-phase-row"><span>${safe(phase.label)}</span><b>${phase.ours}</b><b>${phase.theirs}</b></div>`).join("")}<p>밴픽 전력 보정 ${Number(r.draft?.bonus||0).toFixed(2)} · 조합 ${safe(r.draft?.compScore||"—")} / 10</p></details>`:""}<div class="hol-result-action"><button type="button" id="resultContinue">결과 저장하고 계속하기</button></div></section>`;
}

if(typeof document!=="undefined")document.addEventListener("click",event=>{
 const button=event.target.closest?.("[data-result-set]");if(!button)return;
 const root=button.closest(".hol-bc"),index=button.dataset.resultSet;
 root.querySelectorAll("[data-result-set]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
 root.querySelectorAll("[data-result-panel]").forEach(panel=>{panel.hidden=panel.dataset.resultPanel!==index;});
});
let holLiveSession=null,holSeriesPending=null;
function showLiveMatch(m){
 if(holLiveSession)return;
 // 다전제 다음 세트 밴픽을 마치고 돌아오면 앞 세트 결과를 이어받는다.
 const resume=holSeriesPending&&holSeriesPending.m===m?holSeriesPending:null;holSeriesPending=null;
 const body=$("matchBody"),modal=$("matchModal");
 if(!body||!modal)return;
 matchBusy=true;setModalMode("live");$("matchOverlay").classList.remove("hidden");$("closeMatch").classList.add("hidden");
 $("matchModalTitle").textContent=m.label||"경기 진행";
 const target=Math.floor((m.playoff?5:m.bo||1)/2)+1;
 const session=holLiveSession={m,target,results:resume?resume.results:[],speed:1,paused:false,elapsed:0,last:0,shown:0,frame:0,world:null,iterator:null,done:false};
 const safe=fmSafeText;
 body.innerHTML=`<section class="hol-live" aria-label="경기 생중계"><header class="hol-live-scoreboard"><div class="hol-live-team" id="liveOurTeam"><div class="hol-team-identity">${teamBadgeMarkup(state.club)}<div><span>우리 팀</span><strong>${safe(state.club)}</strong><em class="hol-live-series" id="liveOurSeries" hidden></em></div></div><small id="liveOurStats"></small><b id="liveOurKills" aria-label="우리 팀 킬">0</b></div><div class="hol-live-center"><span id="liveSetScore">1세트 · 0 : 0</span><strong id="liveClock">00:00</strong><small id="liveStage">협곡 진입</small></div><div class="hol-live-team" id="liveTheirTeam"><div class="hol-team-identity">${teamBadgeMarkup(m.opponent)}<div><span>상대 팀</span><strong>${safe(m.opponent)}</strong><em class="hol-live-series" id="liveTheirSeries" hidden></em></div></div><small id="liveTheirStats"></small><b id="liveTheirKills" aria-label="상대 팀 킬">0</b></div></header><div class="hol-gold-lead"><strong id="liveGoldDiff">골드 차이 0</strong><div class="hol-gold-track" aria-label="양 팀 골드 비율"><i id="liveGoldBlue"></i><i id="liveGoldRed"></i><span></span></div></div><div class="hol-live-controls"><span id="liveRemaining">세트 진행 0:00 · 기본 약 2분</span><div class="hol-live-playback" aria-label="경기 진행 제어"><button type="button" id="livePause" aria-pressed="false">일시정지</button><div class="hol-live-speeds" aria-label="경기 배속">${[1,2,4].map(speed=>`<button type="button" data-live-speed="${speed}" aria-pressed="${speed===1}">${speed}배속</button>`).join("")}</div></div></div><div class="hol-live-progress" aria-hidden="true"><i id="liveProgress"></i></div><div class="hol-live-lineups"><div id="liveOurLineup"></div><div id="liveTheirLineup"></div></div><div class="hol-live-grid"><div class="hol-live-map-panel"><div class="hol-live-section-head"><h3>소환사의 협곡</h3><span id="liveMapStatus">양 팀 전체 시야</span></div><canvas id="liveMap" width="960" height="960" role="img" aria-label="챔피언, 미니언, 정글 몬스터와 포탑의 실시간 위치"></canvas><div class="hol-live-map-key"><span><i class="blue"></i>블루 팀</span><span><i class="red"></i>레드 팀</span><span><i class="camp"></i>정글 캠프</span><span>◆ 주요 오브젝트</span></div></div><aside class="hol-live-feed-panel"><div class="hol-live-section-head"><h3>경기 타임라인</h3><span id="liveEventCount">0개 이벤트</span></div><div class="hol-live-filters" aria-label="이벤트 필터">${[["all","전체"],["kill","킬"],["objective","오브젝트"],["tower","포탑"]].map(([key,label])=>`<button type="button" data-live-filter="${key}" aria-pressed="${key==="all"}">${label}</button>`).join("")}</div><div id="liveFeed" class="hol-live-feed" role="log" aria-label="경기 이벤트" aria-live="polite" aria-relevant="additions"></div><button type="button" id="liveFollow" hidden>최신 이벤트 보기</button></aside></div><p class="hol-live-announcement" id="liveAnnouncement" role="status" aria-live="polite"></p></section>`;
 modal.querySelector(".modal-head").append(body.querySelector(".hol-live-playback"));
 const colors=state.currentDraft?.side==="red"?["red","blue"]:["blue","red"];
 body.querySelector(".hol-live").dataset.our=colors[0];$("liveOurTeam").dataset.color=colors[0];$("liveTheirTeam").dataset.color=colors[1];
 $("liveOurTeam").style.gridColumn=colors[0]==="blue"?"1":"3";$("liveTheirTeam").style.gridColumn=colors[1]==="blue"?"1":"3";
 $("liveOurLineup").style.order=colors[0]==="blue"?0:1;$("liveTheirLineup").style.order=colors[1]==="blue"?0:1;
 session.filter="all";session.follow=true;
 $("liveFeed").addEventListener("scroll",()=>{if(holLiveSession!==session)return;const el=$("liveFeed");if(!el)return;session.follow=el.scrollHeight-el.scrollTop-el.clientHeight<50;$("liveFollow").hidden=session.follow;});
 $("liveFollow").onclick=()=>{session.follow=true;$("liveFeed").scrollTop=$("liveFeed").scrollHeight;$("liveFollow").hidden=true;};
 modal.querySelectorAll("[data-live-speed]").forEach(button=>button.onclick=()=>{session.speed=Number(button.dataset.liveSpeed);modal.querySelectorAll("[data-live-speed]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));});
 $("livePause").onclick=()=>{session.paused=!session.paused;$("livePause").textContent=session.paused?"계속 진행":"일시정지";$("livePause").setAttribute("aria-pressed",String(session.paused));};
 body.querySelectorAll("[data-live-filter]").forEach(button=>button.onclick=()=>{session.filter=button.dataset.liveFilter;body.querySelectorAll("[data-live-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));holRenderLiveFeed(session,true);});
 const fail=error=>{
  console.error("Live match simulation error",error);session.paused=true;$("livePause").disabled=true;
  $("liveAnnouncement").textContent="경기 진행 중 오류가 발생했습니다. 아래 버튼으로 같은 경기를 다시 시작하세요.";
  const retry=document.createElement("button");retry.textContent="경기 다시 시작";retry.onclick=()=>{cancelAnimationFrame(session.frame);holLiveSession=null;showLiveMatch(m);};$("liveAnnouncement").append(retry);retry.focus();
 };
 const startSet=()=>{
  modal.scrollTop=0;
  session.world=new HolLiveWorld();session.iterator=simulateMatchSteps({...m,bo:1,playoff:false},session.world);
  session.next=session.iterator.next();session.elapsed=0;session.shown=0;session.follow=true;session.filter=session.filter||"all";
  $("liveFeed").replaceChildren();$("liveAnnouncement").textContent="";
  const wins=session.results.filter(r=>r.win).length;
  $("liveSetScore").textContent=`${session.results.length+1}세트 · ${wins} : ${session.results.length-wins}`;
  if(target>1){const show=(id,w)=>{const e=$(id);e.hidden=false;e.textContent=`${w}승`;e.title=`${target}승 선승제`;};show("liveOurSeries",wins);show("liveTheirSeries",session.results.length-wins);$("liveSetScore").textContent=`${session.results.length+1}세트 · ${target}선승`;}
  ["liveOurLineup","liveTheirLineup"].forEach((id,side)=>{
   $(id).dataset.color=colors[side];
   $(id).innerHTML=session.world.units.filter(u=>u.side===side).map(u=>`<div class="hol-live-player" data-live-player="${side}-${u.i}"><div class="hol-live-portrait"><img src="${safe(u.champion?.img||DD_PLACEHOLDER)}" alt="${safe(u.champion?.name||u.pos)}" onerror="ddImgFix(this)"><span class="hol-live-death"></span></div><strong title="${safe(u.name)}">${safe(u.name)}</strong><small>${u.pos}</small><span class="hol-live-kda">0/0/0</span><div class="hol-live-hp"><i></i></div></div>`).join("");
  });
  holRenderLiveStats(session);holRenderLiveFeed(session);holDrawLiveMap(session,0);
 };
 const finishSet=result=>{
  session.results.push(result);holRenderLiveFeed(session);
  const wins=session.results.filter(r=>r.win).length,losses=session.results.length-wins;
  if(wins<target&&losses<target){
   $("liveAnnouncement").textContent=`${result.win?state.club:m.opponent} ${session.results.length}세트 승리. 피어리스 밴픽으로 다음 세트를 준비합니다.`;
   // 피어리스: 다음 세트는 새로 밴픽하고, 지금까지 양 팀이 쓴 챔피언은 잠긴다.
   // 넥서스 파괴 장면을 잠깐 보여준 뒤 세트 결과 화면 → 버튼을 눌러야 다음 세트 밴픽.
   session.between=2.5;session.nextSet=()=>{
    session.done=true;cancelAnimationFrame(session.frame);holLiveSession=null;
    const results=session.results;
    holSeriesPending={m,results};
    const openNext=()=>{
     const locked=results.flatMap(r=>holDraftChampionIds(r.draft));
     holOpenDraft(m,{locked,side:holSeriesNextSide(result),game:results.length+1});
    };
    try{holShowSetResult(m,results,target,openNext);}catch(error){console.error("Set result render error",error);openNext();}
   };return;
  }
  session.done=true;cancelAnimationFrame(session.frame);holLiveSession=null;
  try{showMatchResult(m,holLiveSeriesResult(session.results,m));}
  catch(error){console.error("Live match result render error",error);showEmergencyMatchResult(m,holLiveSeriesResult(session.results,m));}
  ($("resultContinue")||$("emergencyContinue"))?.focus();
 };
 const tick=now=>{
  if(holLiveSession!==session||session.done)return;
  // Do not simulate a hidden tab in one burst on return; its game clock rests with the viewer.
  const dt=session.last?Math.min(.1,(now-session.last)/1000):0;session.last=now;
  if(!session.paused&&!document.hidden){
   if(session.between>0){session.between-=dt;if(session.between<=0){try{session.nextSet();}catch(error){fail(error);}}}
   else{
    session.elapsed+=dt*session.speed;
    const gameTime=session.elapsed/120*session.world.duration*60;
    try{
     while(!session.next.done&&session.world.time<=gameTime)session.next=session.iterator.next();
     holRenderLiveStats(session);holRenderLiveFeed(session);holDrawLiveMap(session,gameTime-Math.floor(gameTime));
     if(session.next.done)finishSet(session.next.value);
    }catch(error){fail(error);}
   }
  }
  if(!session.done)session.frame=requestAnimationFrame(tick);
 };
 try{startSet();$("livePause").focus();session.frame=requestAnimationFrame(tick);}catch(error){fail(error);}
}

/* 다전제 중간 세트 결과(방송 세트 결과 화면). 점수는 시리즈 스코어, 승패·기록·MVP는 방금 끝난 세트 기준. */
function holShowSetResult(m,results,target,onNext){
 const last=results.at(-1),n=results.length,wins=results.filter(r=>r.win).length,losses=n-wins;
 const series=holLiveSeriesResult(results,m);
 const r={...series,win:last.win,score:`${wins}-${losses}`,duration:last.duration,playerRows:last.playerRows,opponentRows:last.opponentRows,mvp:last.mvp,draft:last.draft,events:last.events||series.events};
 setModalMode("result");
 const body=$("matchBody");$("closeMatch").classList.add("hidden");
 body.innerHTML=holMatchResultMarkup(m,r);
 const root=body.querySelector(".hol-bc");root.classList.add("is-set-result");
 if(wins===losses&&wins===target-1&&target>=3)root.dataset.decider="1";
 const time=root.querySelector(".hol-bc-time small");if(time)time.textContent=`${n}세트 종료 · ${target}선승`;const clock=root.querySelector(".hol-bc-time strong");if(clock)clock.textContent=`${last.duration}분`;
 const pogLabel=root.querySelector(".hol-bc-pog-info>span");if(pogLabel)pogLabel.textContent=`${n}세트 MVP`;root.querySelector(".hol-bc-pog")?.setAttribute("aria-label",`${n}세트 MVP`);
 root.querySelectorAll(".hol-result-details").forEach(el=>el.remove());
 const action=body.querySelector(".hol-result-action"),btn=$("resultContinue");
 btn.id="setResultNext";btn.textContent=`${n+1}세트 밴픽으로`;
 $("matchModal").querySelector(".modal-head").append(action);
 btn.onclick=()=>{btn.disabled=true;onNext();};
 showMatchOutcomeSplash({win:last.win});
 const kicker=document.querySelector("#matchOutcomeSplash .match-outcome-kicker");if(kicker)kicker.textContent=`GAME ${n} ${last.win?"VICTORY":"DEFEAT"}`;
 btn.focus();
}

function holLiveClock(second){return `${String(Math.floor(second/60)).padStart(2,"0")}:${String(Math.floor(second%60)).padStart(2,"0")}`;}
function holRenderLiveStats(session){
 const w=session.world;if(session.lastStatTime===w.time&&session.lastStatElapsed===Math.floor(session.elapsed))return;
 session.lastStatTime=w.time;session.lastStatElapsed=Math.floor(session.elapsed);
 $("liveClock").textContent=holLiveClock(w.time);
 $("liveRemaining").textContent=`세트 진행 ${holLiveClock(session.elapsed)} · 기본 약 2분`;
 $("liveStage").textContent=w.time<90?"협곡 진입":w.time<300?"초반 라인전":w.time<840?"첫 오브젝트 경쟁":w.time<1200?"사이드 운영":"오브젝트 · 한타";
 $("liveProgress").style.width=`${Math.min(100,session.elapsed/1.2)}%`;
 ["Our","Their"].forEach((label,side)=>{
  $(`live${label}Kills`).textContent=w.k[side];
  const towers=w.towers.filter(t=>t.side!==w.mapSide(side)&&t.hp<=0).length;
  $(`live${label}Stats`).innerHTML=`<span class="hol-gold-total"><small>골드</small><b>${(w.gold[side]/1000).toFixed(1)}K</b></span><span title="파괴한 포탑"><img src="assets/riot-map11/tower.png" alt="포탑"><b>${towers}</b></span><span title="획득한 드래곤"><img src="assets/riot-map11/dragon_infernal.png" alt="드래곤"><b>${w.dragons[side]}</b></span>`;
 });
 const difference=w.gold[0]-w.gold[1],leader=difference>=0?0:1;
 $("liveGoldDiff").textContent=difference===0?"골드 동률":`${w.teams[leader]} +${(Math.abs(difference)/1000).toFixed(1)}K 골드 우세`;
 $("liveGoldDiff").dataset.color=w.mapSide(leader)?"red":"blue";
 const blue=w.gold[w.ourSide],red=w.gold[w.ourSide^1];
 $("liveGoldBlue").style.width=`${blue/(blue+red)*100}%`;$("liveGoldRed").style.width=`${red/(blue+red)*100}%`;
 $("liveMapStatus").textContent=HOL_RIFT_NAMES[w.rift]+" · 전체 시야";
 w.units.forEach(u=>{
  const el=document.querySelector(`[data-live-player="${u.side}-${u.i}"]`);if(!el)return;
  el.classList.toggle("is-dead",!w.alive(u));el.querySelector(".hol-live-death").textContent=w.alive(u)?"":Math.max(0,u.deadUntil-w.time);
  el.querySelector(".hol-live-kda").textContent=`${w.K[u.side][u.i]}/${w.D[u.side][u.i]}/${w.A[u.side][u.i]}`;el.querySelector(".hol-live-kda").title=`킬 ${w.K[u.side][u.i]} · 데스 ${w.D[u.side][u.i]} · 어시스트 ${w.A[u.side][u.i]}`;
  el.querySelector(".hol-live-hp i").style.width=`${Math.max(0,u.hp/u.maxHp*100)}%`;
 });
}
function holCombatMarkup(event,units){
 const safe=fmSafeText,killer=units.find(u=>u.side===event.side&&u.i===event.killer),victim=units.find(u=>u.side!==event.side&&u.i===event.victim);
 const participant=(unit,label)=>`<div class="hol-kill-participant ${label==="킬"?"is-killer":"is-victim"}"><small>${label}</small><img src="${safe(unit?.champion?.img||DD_PLACEHOLDER)}" alt="${safe(unit?.champion?.name||"")}" onerror="ddImgFix(this)"><span><strong>${safe(unit?.name||"선수")}</strong><small>${safe(unit?.champion?.name||unit?.pos||"")}</small></span></div>`;
 const assists=(event.assists||[]).map(i=>units.find(u=>u.side===event.side&&u.i===i)).filter(Boolean);
 return `<div class="hol-kill-duel">${participant(killer,"킬")}<span class="hol-kill-versus" aria-hidden="true">⚔</span>${participant(victim,"데스")}</div><div class="hol-kill-assists"><b>${assists.length?"어시스트":"단독 처치"}</b>${assists.map(u=>`<span><img src="${safe(u.champion?.img||DD_PLACEHOLDER)}" alt="" onerror="ddImgFix(this)">${safe(u.name)}</span>`).join("")}</div>`;
}
function holRenderLiveFeed(session,reset=false){
 const w=session.world,feed=$("liveFeed"),safe=fmSafeText;if(!feed)return;
 if(!reset&&session.shown===w.events.length)return;
 if(reset){feed.replaceChildren();session.shown=0;}
 const events=w.events.slice(session.shown);session.shown=w.events.length;
 for(const event of events){
  if(event.kind==="respawn")continue;
  const type=["soul","rift"].includes(event.kind)?"objective":event.kind==="towerkill"?"kill":event.kind==="inhibitor"?"tower":event.kind;
  if(session.filter!=="all"&&type!==session.filter)continue;
  const row=document.createElement("article");row.className="hol-live-event";
  row.dataset.color=event.side===null?"neutral":w.mapSide(event.side)?"red":"blue";
  const label=event.first?"퍼스트 블러드":({kill:"챔피언 처치",towerkill:"포탑 처형",respawn:"부활",objective:"오브젝트 확보",soul:"드래곤의 영혼",tower:"포탑 파괴",inhibitor:"억제기 파괴",inhibitorRespawn:"억제기 재생",rift:"원소 협곡 변화",nexus:"넥서스 파괴",start:"경기 시작"}[event.kind]||"경기 진행");
  let content=safe(event.text);
  if(event.kind==="kill"){
   content=holCombatMarkup(event,w.units);
  }
  row.innerHTML=`<div class="hol-live-event-meta"><time>${holLiveClock(event.second)}</time><strong>${label}</strong>${event.side!==null?`<span>${safe(w.teams[event.side])}</span>`:""}</div><div class="hol-live-event-content">${content}</div>`;feed.append(row);
 }
 $("liveEventCount").textContent=`${w.events.filter(event=>event.kind!=="respawn").length}개 이벤트`;
 if(session.follow)feed.scrollTop=feed.scrollHeight;
}
function holDrawLiveMap(session,fraction){
 const canvas=$("liveMap");if(!canvas)return;
 const c=canvas.getContext("2d"),w=session.world,s=canvas.width/100,colors=["#63a6ff","#ff657c"];
 c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,100,100);
 const texture=holRiftImage(HOL_RIFT_DATA.textures[w.rift]);
 c.fillStyle="#081716";c.fillRect(0,0,100,100);
 if(texture?.complete&&texture.naturalWidth)c.drawImage(texture,0,0,100,100);
 c.textAlign="center";c.textBaseline="middle";
 for(const nexus of w.nexuses){
  if(nexus.hp<=0)continue;holRiftDrawIcon(c,"icon_ui_nexus_minimap_v2",nexus.x,nexus.y,5,w.mapSide(nexus.side));
 }
 for(const camp of w.camps){
  if(camp.upAt<=w.time)holRiftDrawIcon(c,camp.icon||"smallcamp",camp.x,camp.y,3.1);
  else{c.fillStyle="#091815bb";c.beginPath();c.arc(camp.x,camp.y,1.7,0,Math.PI*2);c.fill();c.fillStyle="#dfd7b4";c.font="1.7px sans-serif";c.fillText(Math.ceil(camp.upAt-w.time),camp.x,camp.y);}
 }
 for(const tower of w.towers){
  if(tower.hp<=0){c.fillStyle="#444a45";c.fillRect(tower.x-.5,tower.y-.5,1,1);continue;}
  holRiftDrawIcon(c,"tower",tower.x,tower.y,3.6,tower.side);
  if(tower.hp<tower.maxHp){c.fillStyle="#111e24";c.fillRect(tower.x-2,tower.y+2,4,.6);c.fillStyle=colors[tower.side];c.fillRect(tower.x-2,tower.y+2,4*tower.hp/tower.maxHp,.6);}
 }
 for(const inhibitor of w.inhibitors){
  if(inhibitor.hp>0)holRiftDrawIcon(c,"icon_ui_inhibitor_minimap_v2",inhibitor.x,inhibitor.y,3.6,inhibitor.side);
  else{c.fillStyle="#edd6a4";c.font="1.6px sans-serif";c.fillText(Math.ceil(inhibitor.upAt-w.time),inhibitor.x,inhibitor.y);}
 }
 for(const o of w.objectives){
  const active=o.upAt<=w.time;
  if(active){const icon=o.kind==="dragon"?"dragon_"+o.element:o.kind==="elder"?"dragon_elder":o.kind==="grubs"?"grub":o.kind==="herald"?"riftherald":"baron";holRiftDrawIcon(c,icon,o.x,o.y,6);}
  else{c.fillStyle="#0b1f20cc";c.beginPath();c.arc(o.x,o.y,2.8,0,Math.PI*2);c.fill();c.fillStyle="#e4d3ae";c.font="bold 1.9px sans-serif";c.fillText(holLiveClock(o.upAt-w.time),o.x,o.y);}
  if(active&&o.hp<o.maxHp){c.fillStyle="#eed394";c.fillRect(o.x-3,o.y+3.7,6*o.hp/o.maxHp,.65);}
 }
 for(const minion of w.minions){c.fillStyle=colors[w.mapSide(minion.side)];c.beginPath();c.arc(minion.x,minion.y,.4,0,Math.PI*2);c.fill();}
 const recent=w.events.filter(e=>e.kind==="kill"&&w.time-e.second<8);
 for(const e of recent){c.strokeStyle=colors[w.mapSide(e.side)];c.lineWidth=.5;c.beginPath();c.arc(e.x,e.y,3+(w.time-e.second)/2,0,Math.PI*2);c.stroke();}
 for(const u of w.units){
  if(!w.alive(u))continue;
  const x=u.previous.x+(u.x-u.previous.x)*Math.max(0,Math.min(1,fraction)),y=u.previous.y+(u.y-u.previous.y)*Math.max(0,Math.min(1,fraction));
  c.fillStyle="#0c1922";c.beginPath();c.arc(x,y,2.45,0,Math.PI*2);c.fill();
  c.save();c.beginPath();c.arc(x,y,2.1,0,Math.PI*2);c.clip();
  if(u.image?.complete&&u.image.naturalWidth)c.drawImage(u.image,x-2.1,y-2.1,4.2,4.2);
  else{c.fillStyle=colors[w.mapSide(u.side)];c.fillRect(x-2,y-2,4,4);c.fillStyle="#fff";c.font="bold 1.5px sans-serif";c.fillText(u.pos,x,y);}
  c.restore();c.strokeStyle=colors[w.mapSide(u.side)];c.lineWidth=.45;c.beginPath();c.arc(x,y,2.3,0,Math.PI*2);c.stroke();
  c.fillStyle="#0c1922";c.fillRect(x-2.3,y+2.9,4.6,.7);c.fillStyle=u.recall?"#e3c982":"#7ce0ad";c.fillRect(x-2.3,y+2.9,4.6*u.hp/u.maxHp,.7);
 }
}
