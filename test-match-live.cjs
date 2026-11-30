// Run: node test-match-live.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
for(const script of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(script[1]);
const context=vm.createContext({console,Math:Object.create(Math)});
let seed=17;
context.Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
vm.runInContext(`
 const POS=['TOP','JUG','MID','ADC','SUP'];
 const INGAME_PHASES=['earlyLane','firstObjective','objectiveTrade','midLane','objectiveControl','lateGame'].map(key=>({key,roles:{TOP:.2,JUG:.2,MID:.2,ADC:.2,SUP:.2}}));
 function buildInGamePhaseStats(p){return Object.fromEntries(INGAME_PHASES.map(x=>[x.key,p?.r||85]));}
 function teamPower(){return 90;}function teamRating(){return 85;}
 function buildEnemyMatchRoster(){return POS.map((pos,i)=>({n:'Enemy'+i,r:85,pos}));}
 function resolveSixPhaseFlow(){const r=Object.fromEntries(INGAME_PHASES.map(x=>[x.key,85]));return {mine:r,theirs:r,report:[],phaseEdge:0};}
 function draftPaceProfile(){return {};}
 function normalizeChampionId(id){return id;}function opponentRosterForDraft(){return POS.map((p,i)=>'Enemy'+i);}
 function playerOvr(){return 85;}
 const state={club:'Our Team',roster:POS.map((pos,i)=>({n:'Player'+i,pos,r:90})),currentDraft:{side:'blue'}};
`,context);
vm.runInContext(fs.readFileSync('match-live.js','utf8'),context);
const start=html.indexOf('function simulateMatch(m){');
const end=html.indexOf('const ARENA_BG_URL=',start);
vm.runInContext(html.slice(start,end),context);
const output=vm.runInContext(`(()=>{
 const m={opponent:'Enemy Team',bo:1},w=new HolLiveWorld(36),it=simulateMatchSteps(m,w);
 let next=it.next();const startX=w.units[0].x;let steps=1;
 while(!next.done){next=it.next();steps++;if(steps>12000)throw new Error('Match did not end');}
 return {w,result:next.value,steps,startX};
})()`,context);
assert.ok(output.w.time>=1200&&output.w.time<7200);
assert.equal(output.steps,output.w.time+1);
assert.ok(output.w.nexuses[output.w.winner^1].hp<=0,'Victory requires actual nexus destruction');
assert.ok(output.w.towers.filter(t=>t.side===output.w.mapSide(output.w.winner^1)&&t.lane===1).every(t=>t.hp<=0),'Nexus must remain protected by defending towers');
assert.equal(output.result.kills,output.result.playerRows.reduce((s,r)=>s+r.k,0));
assert.equal(output.result.deaths,output.result.opponentRows.reduce((s,r)=>s+r.k,0)+output.w.events.filter(e=>e.kind==='towerkill'&&e.side===1).length);
assert.equal(output.result.playerRows.reduce((s,r)=>s+r.d,0),output.result.deaths);
assert.ok(output.w.units.some(u=>u.x!==output.startX),'Champions must move');
assert.ok(output.w.events.some(e=>e.kind==='kill'),'Combat must resolve during simulation');
assert.ok(output.w.events.some(e=>e.kind==='objective'),'Objectives must resolve during simulation');
assert.ok(output.w.events.some(e=>e.kind==='tower'),'Pushed lanes must destroy towers');
assert.ok(output.w.units.some(u=>u.cs>0),'Minions/camps must produce farm');
assert.ok(output.w.units.every(u=>u.x>=0&&u.x<=100&&u.y>=0&&u.y<=100));
assert.ok(output.w.minions.length<200,'Dead waves must be removed');
assert.equal(output.w.events.at(-1).kind,'nexus');
const series=vm.runInContext(`holLiveSeriesResult([${JSON.stringify(output.result)},${JSON.stringify(output.result)}],{opponent:'Enemy Team'})`,context);
assert.equal(series.playerRows[0].games,2);
assert.equal(series.kills,output.result.kills*2);
assert.equal(series.playerRows[0].k,output.result.playerRows[0].k*2);
assert.equal(series.sets.length,2);
const red=vm.runInContext(`(()=>{state.currentDraft.side='red';const w=new HolLiveWorld(36),it=simulateMatchSteps({opponent:'Enemy Team',bo:1},w);it.next();return {home:w.home(0),side:w.mapSide(0)};})()`,context);
assert.equal(red.home.x,91);assert.equal(red.side,1);
assert.throws(()=>vm.runInContext(`(()=>{const w=new HolLiveWorld(),it=simulateMatchSteps({opponent:'Enemy Team',bo:1},w);it.next();w.finish();})()`,context),/넥서스/,'No result may be decided before a nexus falls');
const respawn=vm.runInContext(`(()=>{
 const w=new HolLiveWorld(),it=simulateMatchSteps({opponent:'Enemy Team',bo:1},w);it.next();
 const killer=w.units[0],victim=w.units[5];w.time=100;w.kill(victim,killer);
 const killed={hp:victim.hp,kills:w.k[0],deaths:w.D[1][0]};w.step(victim.deadUntil);
 return {killed,hp:victim.hp,maxHp:victim.maxHp,respawned:w.events.some(e=>e.kind==='respawn'&&e.side===1)};
})()`,context);
assert.equal(respawn.killed.hp,0);assert.equal(respawn.killed.kills,1);assert.equal(respawn.killed.deaths,1);
assert.ok(respawn.hp>0&&respawn.hp<=respawn.maxHp&&respawn.respawned,'Dead champion must return after its respawn timer');
const offline=vm.runInContext(`simulateMatch({opponent:'Enemy Team',bo:1})`,context);
assert.ok(typeof offline.win==='boolean'&&offline.duration>=20,'Offline/quick simulation must still work');
const statsStart=html.indexOf('function applyPlayerMatchStats(r){');
vm.runInContext(html.slice(statsStart,html.indexOf('function applyMatchResult(r){',statsStart)),context);
context.seriesResult=series;
const stats=vm.runInContext(`(()=>{state.roster.forEach(p=>p.stats={games:0,w:0,l:0,k:0,d:0,a:0,rating:0,mvp:0});applyPlayerMatchStats(seriesResult);return state.roster.map(p=>p.stats);})()`,context);
assert.equal(stats[0].games,2);
assert.equal(stats[0].k,series.playerRows[0].k);
assert.equal(stats[0].rating,series.playerRows[0].rating*2);
assert.equal(stats[0].w+stats[0].l,2);
console.log(JSON.stringify({status:'PASS',steps:output.steps,kills:[output.result.kills,output.result.deaths],objectives:output.w.events.filter(e=>e.kind==='objective').length,towers:output.w.towers.filter(t=>t.hp<=0).length,events:output.w.events.length,series:series.score}));
