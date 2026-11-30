/* Live match: shared player ratings and result builder; decisions resolve as the clock advances. */
const HOL_LANES=[[[9,91],[9,22],[22,9],[91,9]],[[9,91],[91,9]],[[9,91],[78,91],[91,78],[91,9]]];
const holLiveDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function holLanePoint(lane,progress){
 const points=HOL_LANES[lane],lengths=points.slice(1).map((p,i)=>Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
 let distance=Math.max(0,Math.min(1,progress))*lengths.reduce((a,b)=>a+b,0);
 for(let i=0;i<lengths.length;i++){
  if(distance<=lengths[i]||i===lengths.length-1){const f=distance/lengths[i];return {x:points[i][0]+(points[i+1][0]-points[i][0])*f,y:points[i][1]+(points[i+1][1]-points[i][1])*f};}
  distance-=lengths[i];
 }
}
function holLiveMove(unit,target,speed){
 const distance=holLiveDistance(unit,target),f=Math.min(1,speed/(distance||1));
 unit.x+=(target.x-unit.x)*f;unit.y+=(target.y-unit.y)*f;
}
function holLiveChampImage(champion){
 const image=new Image();
 image.onload=()=>{if(holLiveSession?.world)holDrawLiveMap(holLiveSession,1);};
 image.onerror=()=>{image.onerror=null;image.src=DD_PLACEHOLDER;};
 image.src=champion?.img||DD_PLACEHOLDER;return image;
}
class HolLiveWorld{
 constructor(duration=34+Math.floor(Math.random()*7)){this.duration=duration;this.time=0;this.gold=[2500,2500];this.dragons=[0,0];this.minions=[];this.events=[];this.firstBlood=false;this.winner=null;this.buffs=[0,0];}
 bind(data){
  Object.assign(this,data);this.ourSide=this.draft.side==="red"?1:0;
  this.units=[this.myRoster,this.enemyRoster].flatMap((roster,side)=>POS.map((pos,i)=>{
   const p=roster[i]||{n:pos,r:80},champion=(side?this.draft.theirs:this.draft.ours)?.[i];
   const stats=buildInGamePhaseStats(p,pos),base=this.base*(side?-1:1);
   const strength=Math.max(.65,Math.min(1.5,1+((p.r||85)-85)/110+base/70));
   const home=this.home(side),maxHp=pos==="TOP"||pos==="JUG"?1100:900;
   return {...home,previous:{...home},side,i,pos,name:p.n,champion,stats,strength,maxHp,hp:maxHp,deadUntil:0,recall:0,lane:i===0?0:i===2?1:2,damage:0,cs:0,image:typeof Image==="function"?holLiveChampImage(champion):null};
  }));
  this.towers=[0,1].flatMap(side=>[0,1,2].flatMap(lane=>[.13,.24,.36].map((p,tier)=>({...holLanePoint(lane,side?1-p:p),side,lane,tier,hp:2800,maxHp:2800}))).concat([0,1].map(i=>({...holLanePoint(1,side?.96:.04),x:(side?88:12)+i*3,y:(side?12:88)+i*3,side,lane:1,tier:-1,hp:3600,maxHp:3600}))));
  const camps=[[22,69,"블루",300],[34,77,"두꺼비",120],[27,52,"늑대",120],[48,74,"칼날부리",120],[58,82,"레드",300],[70,83,"돌거북",120]];
  this.camps=[0,1].flatMap(side=>camps.map(([x,y,name,respawn])=>({x:side?100-x:x,y:side?100-y:y,name,side,respawn,upAt:90,hp:600,maxHp:600})));
  this.objectives=[{x:66,y:65,name:"드래곤",kind:"dragon",upAt:300,hp:3000,maxHp:3000,respawn:300},{x:34,y:35,name:"공허 유충",kind:"grubs",upAt:360,hp:2000,maxHp:2000,respawn:240}];
  this.nexuses=[0,1].map(side=>({...this.home(side),side,hp:5000,maxHp:5000}));
  this.emit("start",null,"양 팀이 협곡에 진입했습니다.");
 }
 home(side){return (side^this.ourSide)?{x:91,y:9}:{x:9,y:91};}
 mapSide(side){return side^this.ourSide;}
 emit(kind,side,text,extra={}){this.events.push({minute:this.time/60,second:this.time,kind,side,text,...extra});}
 alive(unit){return unit.hp>0;}
 towerProtected(tower){
  if(tower.tier===-1)return [0,1,2].every(lane=>this.towers.some(t=>t.side===tower.side&&t.lane===lane&&t.tier===0&&t.hp>0));
  return this.towers.some(t=>t.side===tower.side&&t.lane===tower.lane&&t.tier>tower.tier&&t.hp>0);
 }
 focus(){
  return this.objectives.filter(o=>o.upAt<=this.time+35&&o.upAt!==Infinity).sort((a,b)=>a.upAt-b.upAt)[0];
 }
 target(unit){
  const home=this.home(unit.side),focus=this.focus(),phase=this.time/60;
  if(unit.recall)return home;
  if(this.time>=this.duration*60-180){
   const enemyMapSide=this.mapSide(unit.side)^1;
   const tower=this.towers.filter(t=>t.side===enemyMapSide&&t.lane===1&&t.hp>0).sort((a,b)=>b.tier-a.tier)[0];
   return tower||this.nexuses[unit.side^1];
  }
  const rotate=unit.pos==="JUG"||unit.pos==="SUP"||unit.pos==="MID"||focus?.kind==="dragon"&&unit.pos==="ADC"||phase>=20&&this.time%240<100;
  if(focus&&rotate){
   return {x:focus.x+(this.mapSide(unit.side)?4:-4)+(unit.i%2)*2,y:focus.y+(this.mapSide(unit.side)?-4:4)};
  }
  if(unit.pos==="JUG"){
   const camps=this.camps.filter(c=>c.side===this.mapSide(unit.side)&&c.upAt<=this.time+12).sort((a,b)=>holLiveDistance(unit,a)-holLiveDistance(unit,b));
   if(camps.length)return camps[0];
   const ally=this.units.find(u=>u.side===unit.side&&u.i===2);return ally||home;
  }
  const waves=this.minions.filter(m=>m.side===unit.side&&m.lane===unit.lane);
  const direction=this.mapSide(unit.side)?-1:1;
  const front=waves.length?waves.reduce((a,b)=>direction*a.progress>direction*b.progress?a:b).progress:(direction>0?.42:.58);
  const progress=Math.max(.03,Math.min(.97,front-direction*.005));
  return holLanePoint(unit.lane,progress);
 }
 kill(victim,killer){
  victim.hp=0;victim.deadUntil=this.time+Math.min(80,12+Math.floor(this.time/45));victim.recall=0;
  this.K[killer.side][killer.i]++;this.D[victim.side][victim.i]++;this.k[killer.side]++;
  this.gold[killer.side]+=this.firstBlood?300:400;
  this.units.filter(u=>u.side===killer.side&&u!==killer&&this.alive(u)&&holLiveDistance(u,victim)<15).forEach(u=>{this.A[u.side][u.i]++;this.gold[u.side]+=50;});
  this.emit("kill",killer.side,`${killer.name} → ${victim.name}`,{killer:killer.i,victim:victim.i,first:!this.firstBlood,x:victim.x,y:victim.y});
  this.firstBlood=true;
 }
 step(time){
  this.time=time;this.units.forEach(u=>{u.previous={x:u.x,y:u.y};});
  if(this.winner!==null)return;
  if(time===65||time>65&&(time-65)%30===0){
   for(const side of [0,1])for(const lane of [0,1,2])for(let i=0;i<3;i++){
    const progress=this.mapSide(side)?1-i*.008:i*.008;
    this.minions.push({...holLanePoint(lane,progress),side,lane,progress,hp:280+Math.floor(time/300)*20,born:time});
   }
  }
  this.gold[0]+=10;this.gold[1]+=10;
  const turn=time%2?this.units:[...this.units].reverse();
  for(const u of turn){
   if(!this.alive(u)){
    if(time>=u.deadUntil){Object.assign(u,this.home(u.side));u.hp=u.maxHp;this.emit("respawn",u.side,`${u.name} 부활`,{player:u.i});}
    continue;
   }
   if(u.hp<u.maxHp*.20&&!u.recall)u.recall=time+8;
   if(u.recall){if(time>=u.recall){Object.assign(u,this.home(u.side));u.hp=u.maxHp;u.recall=0;}continue;}
   const enemy=this.units.filter(v=>v.side!==u.side&&this.alive(v)&&holLiveDistance(u,v)<16).sort((a,b)=>holLiveDistance(u,a)-holLiveDistance(u,b))[0];
   if(enemy){
    if(holLiveDistance(u,enemy)>6){holLiveMove(u,enemy,1.4);continue;}
    u.recall=0;const phase=INGAME_PHASES[Math.min(5,time<300?0:time<600?1:time<840?2:time<1200?3:time<1800?4:5)].key;
    const items=1+this.gold[u.side]/22000;
    const damage=(12+Math.random()*12)*u.strength*items*(u.stats[phase]||80)/85*(this.buffs[u.side]>time?1.18:1);
    enemy.hp-=damage;u.damage+=damage;if(enemy.hp<=0)this.kill(enemy,u);
   }else{
    holLiveMove(u,this.target(u),1.4+(u.pos==="JUG"?.15:0));u.hp=Math.min(u.maxHp,u.hp+2);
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
    if(!blocked)enemyTower.hp-=7*(this.buffs[minion.side]>time?1.5:1);
   }
   else{minion.progress+=(this.mapSide(minion.side)?-1:1)*.006;Object.assign(minion,holLanePoint(minion.lane,minion.progress));}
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
   else if(enemies.length){enemies[0].hp-=95;if(enemies[0].hp<=0){const victim=enemies[0];victim.hp=0;victim.deadUntil=time+30;this.D[victim.side][victim.i]++;this.emit("towerkill",enemySide^1,`${victim.name} 포탑에 처형`,{player:victim.i});}}
   if(!blocked)tower.hp-=enemies.reduce((sum,u)=>sum+45*u.strength*(1+this.gold[u.side]/22000)*(wave?1:.4),0);
   // ponytail: base towers represent inhibitors; add separate respawnable inhibitors for a detailed siege model.
   if(blocked)tower.hp=Math.max(1,tower.hp);
   if(tower.hp<=0){tower.destroyed=true;this.gold[enemySide]+=550;this.emit("tower",enemySide,"포탑 파괴",{x:tower.x,y:tower.y});}
  }
  for(const nexus of this.nexuses){
   const side=nexus.side^1;
   const defended=this.towers.some(t=>t.side===this.mapSide(nexus.side)&&t.hp>0&&t.tier===-1);
   if(defended)continue;
   const attackers=this.units.filter(u=>u.side===side&&this.alive(u)&&!u.recall&&holLiveDistance(u,nexus)<8);
   nexus.hp-=attackers.reduce((sum,u)=>sum+65*u.strength,0);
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
   this.emit("objective",side,`${o.name} 처치`,{objective:o.kind,x:o.x,y:o.y});
   if(o.kind==="dragon"){
    this.dragons[side]++;
    if(this.dragons[side]===4){this.emit("soul",side,"드래곤의 영혼 획득");o.kind="elder";o.name="장로 드래곤";o.respawn=360;o.maxHp=5000;}
   }else if(o.kind==="baron"||o.kind==="elder")this.buffs[side]=time+180;
   if(o.kind==="grubs"){o.kind="herald";o.name="협곡의 전령";o.upAt=Math.max(840,time+180);o.maxHp=3500;}
   else if(o.kind==="herald"){o.kind="baron";o.name="내셔 남작";o.upAt=Math.max(1200,time+180);o.respawn=360;o.maxHp=5500;}
   else o.upAt=time+o.respawn;
   o.hp=o.maxHp;
  }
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
 const playerRows=aggregate("playerRows"),opponentRows=aggregate("opponentRows"),mvp=playerRows.reduce((a,b)=>a.rating>=b.rating?a:b);
 return {...last,win:wins>losses,score:m.playoff?`${wins}-${losses}`:`${wins} : ${losses}`,duration:results.reduce((sum,r)=>sum+r.duration,0),playerRows,opponentRows,mvp,series:results.length>1,sets:results.map((r,i)=>({set:i+1,win:r.win,duration:r.duration,kills:r.kills,deaths:r.deaths})),kills:results.reduce((v,r)=>v+r.kills,0),deaths:results.reduce((v,r)=>v+r.deaths,0),gold:results.reduce((v,r)=>v+r.gold,0),lines:results.flatMap((r,i)=>r.lines.map(line=>`${i+1}세트 · ${line}`)),opponent:m.opponent};
}

let holLiveSession=null;
function showLiveMatch(m){
 if(holLiveSession)return;
 const body=$("matchBody"),modal=$("matchModal");
 if(!body||!modal)return;
 matchBusy=true;setModalMode("live");$("matchOverlay").classList.remove("hidden");$("closeMatch").classList.add("hidden");
 $("matchModalTitle").textContent=m.label||"경기 진행";
 const target=Math.floor((m.playoff?5:m.bo||1)/2)+1;
 const session=holLiveSession={m,target,results:[],speed:1,paused:false,elapsed:0,last:0,shown:0,frame:0,world:null,iterator:null,done:false};
 modal.setAttribute("role","dialog");modal.setAttribute("aria-modal","true");modal.setAttribute("aria-labelledby","matchModalTitle");
 const trapFocus=event=>{
  if(event.key!=="Tab")return;
  const controls=[...body.querySelectorAll("button:not(:disabled)")].filter(button=>button.offsetParent!==null);
  const first=controls[0],last=controls.at(-1);if(!first)return;
  if(!body.contains(document.activeElement)||event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 };
 document.addEventListener("keydown",trapFocus);
 session.cleanup=()=>document.removeEventListener("keydown",trapFocus);
 const safe=fmSafeText;
 body.innerHTML=`<section class="hol-live" aria-label="경기 생중계"><header class="hol-live-scoreboard"><div class="hol-live-team" id="liveOurTeam"><span>우리 팀</span><strong>${safe(state.club)}</strong><b id="liveOurKills">0</b><small id="liveOurStats">2.5K · 포탑 0 · 용 0</small></div><div class="hol-live-center"><span id="liveSetScore">1세트 · 0 : 0</span><strong id="liveClock">00:00</strong><small id="liveStage">협곡 진입</small></div><div class="hol-live-team" id="liveTheirTeam"><span>상대 팀</span><strong>${safe(m.opponent)}</strong><b id="liveTheirKills">0</b><small id="liveTheirStats">2.5K · 포탑 0 · 용 0</small></div></header><div class="hol-live-controls"><span id="liveRemaining">세트 진행 0:00 · 기본 약 2분</span><div class="hol-live-playback"><button type="button" id="livePause" aria-pressed="false">일시정지</button><div class="hol-live-speeds" aria-label="경기 배속">${[1,1.5,2].map(speed=>`<button type="button" data-live-speed="${speed}" aria-pressed="${speed===1}">${speed}배속</button>`).join("")}</div></div></div><div class="hol-live-progress" aria-hidden="true"><i id="liveProgress"></i></div><div class="hol-live-lineups"><div id="liveOurLineup"></div><div id="liveTheirLineup"></div></div><div class="hol-live-grid"><div class="hol-live-map-panel"><div class="hol-live-section-head"><h3>소환사의 협곡</h3><span id="liveMapStatus">양 팀 전체 시야</span></div><canvas id="liveMap" width="960" height="960" role="img" aria-label="챔피언, 미니언, 정글 몬스터와 포탑의 실시간 위치"></canvas><div class="hol-live-map-key"><span><i class="blue"></i>블루 팀</span><span><i class="red"></i>레드 팀</span><span><i class="camp"></i>정글 캠프</span><span>◆ 주요 오브젝트</span></div></div><aside class="hol-live-feed-panel"><div class="hol-live-section-head"><h3>경기 타임라인</h3><span id="liveEventCount">0개 이벤트</span></div><div class="hol-live-filters" aria-label="이벤트 필터">${[["all","전체"],["kill","킬"],["objective","오브젝트"],["tower","포탑"]].map(([key,label])=>`<button type="button" data-live-filter="${key}" aria-pressed="${key==="all"}">${label}</button>`).join("")}</div><div id="liveFeed" class="hol-live-feed" role="log" aria-label="경기 이벤트" aria-live="polite" aria-relevant="additions"></div><button type="button" id="liveFollow" hidden>최신 이벤트 보기</button></aside></div><p class="hol-live-announcement" id="liveAnnouncement" role="status" aria-live="polite"></p></section>`;
 const colors=state.currentDraft?.side==="red"?["red","blue"]:["blue","red"];
 $("liveOurTeam").dataset.color=colors[0];$("liveTheirTeam").dataset.color=colors[1];
 session.filter="all";session.follow=true;
 $("liveFeed").addEventListener("scroll",()=>{const el=$("liveFeed");session.follow=el.scrollHeight-el.scrollTop-el.clientHeight<50;$("liveFollow").hidden=session.follow;});
 $("liveFollow").onclick=()=>{session.follow=true;$("liveFeed").scrollTop=$("liveFeed").scrollHeight;$("liveFollow").hidden=true;};
 body.querySelectorAll("[data-live-speed]").forEach(button=>button.onclick=()=>{session.speed=Number(button.dataset.liveSpeed);body.querySelectorAll("[data-live-speed]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));});
 $("livePause").onclick=()=>{session.paused=!session.paused;$("livePause").textContent=session.paused?"계속 진행":"일시정지";$("livePause").setAttribute("aria-pressed",String(session.paused));};
 body.querySelectorAll("[data-live-filter]").forEach(button=>button.onclick=()=>{session.filter=button.dataset.liveFilter;body.querySelectorAll("[data-live-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));holRenderLiveFeed(session,true);});
 const fail=error=>{
  console.error("Live match simulation error",error);session.paused=true;$("livePause").disabled=true;
  $("liveAnnouncement").textContent="경기 진행 중 오류가 발생했습니다. 아래 버튼으로 같은 경기를 다시 시작하세요.";
  const retry=document.createElement("button");retry.textContent="경기 다시 시작";retry.onclick=()=>{cancelAnimationFrame(session.frame);session.cleanup();holLiveSession=null;showLiveMatch(m);};$("liveAnnouncement").append(retry);retry.focus();
 };
 const startSet=()=>{
  session.world=new HolLiveWorld();session.iterator=simulateMatchSteps({...m,bo:1,playoff:false},session.world);
  session.next=session.iterator.next();session.elapsed=0;session.shown=0;session.follow=true;session.filter=session.filter||"all";
  $("liveFeed").replaceChildren();$("liveAnnouncement").textContent="";
  const wins=session.results.filter(r=>r.win).length;
  $("liveSetScore").textContent=`${session.results.length+1}세트 · ${wins} : ${session.results.length-wins}`;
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
   $("liveAnnouncement").textContent=`${result.win?state.club:m.opponent} ${session.results.length}세트 승리. 다음 세트를 시작합니다.`;
   session.between=2;session.nextSet=startSet;return;
  }
  session.done=true;cancelAnimationFrame(session.frame);session.cleanup();holLiveSession=null;
  try{showMatchResult(m,holLiveSeriesResult(session.results,m));}
  catch(error){console.error("Live match result render error",error);showEmergencyMatchResult(m,holLiveSeriesResult(session.results,m));}
  ($("resultContinue")||$("emergencyContinue"))?.focus();
 };
 const tick=now=>{
  if(holLiveSession!==session||session.done)return;
  // Do not simulate a hidden tab in one burst on return; its game clock rests with the viewer.
  const dt=session.last?Math.min(.1,(now-session.last)/1000):0;session.last=now;
  if(!session.paused&&!document.hidden){
   if(session.between>0){session.between-=dt*session.speed;if(session.between<=0){try{session.nextSet();}catch(error){fail(error);}}}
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
  $(`live${label}Stats`).textContent=`${(w.gold[side]/1000).toFixed(1)}K · 포탑 ${towers} · 용 ${w.dragons[side]}`;
 });
 w.units.forEach(u=>{
  const el=document.querySelector(`[data-live-player="${u.side}-${u.i}"]`);if(!el)return;
  el.classList.toggle("is-dead",!w.alive(u));el.querySelector(".hol-live-death").textContent=w.alive(u)?"":Math.max(0,u.deadUntil-w.time);
  el.querySelector(".hol-live-kda").textContent=`${w.K[u.side][u.i]}/${w.D[u.side][u.i]}/${w.A[u.side][u.i]}`;
  el.querySelector(".hol-live-hp i").style.width=`${Math.max(0,u.hp/u.maxHp*100)}%`;
 });
}
function holRenderLiveFeed(session,reset=false){
 const w=session.world,feed=$("liveFeed"),safe=fmSafeText;if(!feed)return;
 if(!reset&&session.shown===w.events.length)return;
 if(reset){feed.replaceChildren();session.shown=0;}
 const events=w.events.slice(session.shown);session.shown=w.events.length;
 for(const event of events){
  if(event.kind==="respawn")continue;
  const type=event.kind==="soul"?"objective":event.kind==="towerkill"?"kill":event.kind;
  if(session.filter!=="all"&&type!==session.filter)continue;
  const row=document.createElement("article");row.className="hol-live-event";
  row.dataset.color=event.side===null?"neutral":w.mapSide(event.side)?"red":"blue";
  const label=event.first?"퍼스트 블러드":({kill:"챔피언 처치",towerkill:"포탑 처형",respawn:"부활",objective:"오브젝트 확보",soul:"드래곤의 영혼",tower:"포탑 파괴",nexus:"넥서스 파괴",start:"경기 시작"}[event.kind]||"경기 진행");
  let content=safe(event.text);
  if(event.kind==="kill"){
   const killer=w.units.find(u=>u.side===event.side&&u.i===event.killer),victim=w.units.find(u=>u.side!==event.side&&u.i===event.victim);
   content=`<span class="hol-live-event-player"><img src="${safe(killer.champion?.img||DD_PLACEHOLDER)}" alt="" onerror="ddImgFix(this)"><b>${safe(killer.name)}</b></span><span class="hol-live-kill-label">처치</span><span class="hol-live-event-player"><img src="${safe(victim.champion?.img||DD_PLACEHOLDER)}" alt="" onerror="ddImgFix(this)"><b>${safe(victim.name)}</b></span>`;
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
 c.fillStyle="#11252c";c.fillRect(0,0,100,100);
 c.strokeStyle="#29474a";c.lineWidth=12;c.lineCap="round";
 for(const points of HOL_LANES){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
 c.strokeStyle="#244753";c.lineWidth=10;c.beginPath();c.moveTo(13,13);c.bezierCurveTo(42,25,58,75,87,87);c.stroke();
 const terrain=[[19,37,5,12],[39,57,9,4],[42,19,11,4],[64,26,10,5],[76,49,4,10],[53,81,9,4],[18,58,4,7],[81,37,4,7]];
 for(const [x,y,rx,ry]of terrain){c.fillStyle="#0b1b22";c.beginPath();c.ellipse(x,y,rx,ry,-.6,0,Math.PI*2);c.fill();c.strokeStyle="#34504b";c.lineWidth=.35;c.stroke();}
 c.textAlign="center";c.textBaseline="middle";
 for(const side of [0,1]){
  const home=w.home(side);c.fillStyle=colors[w.mapSide(side)]+"33";c.beginPath();c.arc(home.x,home.y,8,0,Math.PI*2);c.fill();
  c.fillStyle=w.nexuses[side].hp<=0?"#435252":colors[w.mapSide(side)];c.beginPath();c.moveTo(home.x,home.y-3);c.lineTo(home.x+3,home.y);c.lineTo(home.x,home.y+3);c.lineTo(home.x-3,home.y);c.closePath();c.fill();
 }
 for(const camp of w.camps){
  c.fillStyle=camp.upAt>w.time?"#4a5b5b":"#dfc796";c.beginPath();c.arc(camp.x,camp.y,camp.upAt>w.time?.65:1.15,0,Math.PI*2);c.fill();
  if(camp.upAt>w.time){c.fillStyle="#9daeb1";c.font="1.7px sans-serif";c.fillText(Math.ceil(camp.upAt-w.time),camp.x,camp.y+2.3);}
 }
 for(const tower of w.towers){
  c.fillStyle=tower.hp<=0?"#435252":colors[tower.side];const size=tower.hp<=0?.7:1.4;c.fillRect(tower.x-size,tower.y-size,size*2,size*2);
  if(tower.hp>0&&tower.hp<tower.maxHp){c.fillStyle="#111e24";c.fillRect(tower.x-2,tower.y+2,4,.5);c.fillStyle=colors[tower.side];c.fillRect(tower.x-2,tower.y+2,4*tower.hp/tower.maxHp,.5);}
 }
 for(const o of w.objectives){
  const active=o.upAt<=w.time;c.fillStyle=active?"#f4d48b":"#2c4047";c.beginPath();c.arc(o.x,o.y,3,0,Math.PI*2);c.fill();
  c.fillStyle=active?"#1c292e":"#9aadb4";c.font="bold 2.5px sans-serif";c.fillText(active?({dragon:"용",elder:"장로",grubs:"유충",herald:"전령",baron:"바론"}[o.kind]):Math.ceil(o.upAt-w.time),o.x,o.y);
  if(active&&o.hp<o.maxHp){c.fillStyle="#f4d48b";c.fillRect(o.x-3,o.y+4,6*o.hp/o.maxHp,.65);}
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
