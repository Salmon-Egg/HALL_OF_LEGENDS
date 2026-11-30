// Generate an isolated browser integration check and preview: node scripts/preview-match.cjs draft|live|result
// Serve .match-preview.html with the project's browser/screenshot tool; it never saves a career.
const fs=require('node:fs');
const path=require('node:path');
const screen=process.argv[2]||'live';
if(!['draft','live','result'].includes(screen))throw new Error('Expected draft, live or result');
const root=path.resolve(__dirname,'..');
const boot=`<script>
document.addEventListener('DOMContentLoaded',()=>{
 const assert=(condition,message)=>{if(!condition)throw new Error('BROWSER CHECK: '+message);};
 try{
  const style=document.createElement('style');style.textContent='html,body{height:100vh!important;min-height:100vh!important;max-height:100vh!important;overflow:hidden!important}body>:not(#matchOverlay):not(script):not(style):not(link){display:none!important}';document.head.append(style);
  const names=['Zeus','Canyon','Faker','Uzi','Mata'];
  state={club:'HALL OF LEGENDS',league:'LCK',season:2027,phase:0,round:0,record:{w:0,l:0},results:[],roster:POS.map((pos,i)=>({...PLAYERS[pos].find(p=>p.n===names[i]),pos}))};
  document.getElementById('updateNotice')?.remove();
  const match={opponent:'T1',label:'스프링 정규시즌',bo:3};
  const makeDraft=()=>{
   setModalMode('draft');document.getElementById('matchOverlay').classList.remove('hidden');document.getElementById('matchModalTitle').textContent='CHAMPION SELECT';
   document.getElementById('matchBody').innerHTML='<div id="draftMain"></div>';
   activeDraft={match,actions:DRAFT_ACTIONS.map(x=>({...x})),index:0,bans:{blue:[],red:[]},picks:{blue:[],red:[]},used:[],champions:DRAFT_CHAMPIONS.slice(),side:'blue'};
   renderDraft();return activeDraft;
  };
  const draft=makeDraft();
  assert(document.querySelector('#champGrid button').getBoundingClientRect().height>=64&&document.querySelector('#champGrid img').getBoundingClientRect().height>=40,'champion tiles retain readable dimensions');
  const first=document.querySelector('#champGrid button:not(:disabled)');first.click();
  assert(draft.index===0&&draft.pending,'selection must not lock in immediately');
  document.getElementById('draftConfirm').click();assert(draft.index===1&&draft.used.length===1,'lock-in advances exactly once');
  while(draft.index<draft.actions.length){
   const action=draft.actions[draft.index];
   if(action.side!==draft.side){aiDraftTurn();continue;}
   const candidate=chooseDraftCandidate(draft,action.side,action.kind);assert(candidate,'valid candidate');
   const button=document.querySelector('#champGrid [data-champ="'+CSS.escape(candidate.id)+'"]');
   assert(button&&!button.disabled,'candidate visible');button.click();document.getElementById('draftConfirm').click();
  }
  assert(draft.used.length===20&&new Set(draft.used).size===20,'twenty unique picks and bans');
  assert(document.querySelectorAll('.role-assign').length===5,'manual role assignment remains available');
  document.getElementById('confirmRoleAssignment').click();
  assert(document.getElementById('draftStartMatch'),'lineup confirmation reaches match');
  const nativeFrame=requestAnimationFrame,nativeCancel=cancelAnimationFrame,nativeDraw=holDrawLiveMap,nativeResult=showMatchResult;
  let queue=new Map(),serial=0,now=100,captured=null;
  window.requestAnimationFrame=fn=>{queue.set(++serial,fn);return serial;};window.cancelAnimationFrame=id=>queue.delete(id);
  holDrawLiveMap=()=>{};showMatchResult=(m,r)=>{captured=r;};
  const pump=()=>{now+=100;const batch=[...queue.values()];queue.clear();batch.forEach(fn=>fn(now));};
  document.getElementById('draftStartMatch').click();
  const session=holLiveSession;assert(session&&session.target===2,'draft starts a BO3 live series');pump();
  const speed=document.querySelector('[data-live-speed="1.5"]');assert(speed.closest('.modal-head'),'playback buttons are upper right');speed.click();
  const elapsed=session.elapsed;pump();assert(Math.abs(session.elapsed-elapsed-.15)<.001,'1.5 speed works after toolbar move');
  document.getElementById('livePause').click();const paused=session.elapsed;pump();assert(session.elapsed===paused,'pause stops simulation');document.getElementById('livePause').click();
  document.querySelector('[data-live-speed="2"]').click();let frames=0;
  while(holLiveSession&&frames++<12000)pump();
  assert(!holLiveSession&&captured&&captured.sets.length>=2&&captured.sets.length<=3,'series reaches result through actual nexus destruction');
  assert(captured.playerRows.every(row=>row.games===captured.sets.length),'set statistics aggregate');
  showMatchResult=nativeResult;holDrawLiveMap=nativeDraw;window.requestAnimationFrame=nativeFrame;window.cancelAnimationFrame=nativeCancel;
  nativeResult(match,captured);document.getElementById('matchOutcomeSplash')?.remove();
  assert(!matchBusy&&document.querySelectorAll('.hol-result-team tbody tr').length===10,'readable result renders both rosters');
  assert(document.getElementById('resultContinue')&&state.results.length===0,'career remains unapplied until Continue');
  assert(document.getElementById('resultContinue').closest('.modal-head'),'Continue stays visible in result header');
  const originalApply=applyMatchResult,originalRender=renderDashboard,originalShow=show;let applied=0;
  applyMatchResult=result=>{assert(result===captured,'save receives the completed series');applied++;};renderDashboard=()=>{};show=()=>{};
  document.getElementById('resultContinue').click();assert(applied===1&&document.getElementById('matchOverlay').classList.contains('hidden'),'Continue applies once and returns to the dashboard');
  applyMatchResult=originalApply;renderDashboard=originalRender;show=originalShow;
  document.getElementById('matchOverlay').classList.remove('hidden');nativeResult(match,captured);document.getElementById('matchOutcomeSplash')?.remove();
  if(${JSON.stringify(screen)}==='draft'){
   const d=makeDraft();
   while(d.index<10){const action=d.actions[d.index];if(action.side!==d.side)aiDraftTurn();else{const champion=chooseDraftCandidate(d,action.side,action.kind);chooseDraftChamp(champion.id);}}
   const input=document.getElementById('draftSearch');input.value='아리';input.dispatchEvent(new Event('input',{bubbles:true}));
   assert(document.querySelectorAll('#champGrid button').length>0&&[...document.querySelectorAll('#champGrid button')].every(b=>b.textContent.includes('아리')),'Korean search works');
   input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-draft-role="MID"]').click();
   assert(document.querySelectorAll('#champGrid [data-champ]').length>0&&[...document.querySelectorAll('#champGrid [data-champ]')].every(b=>championRoleHints(b.dataset.champ).includes('MID')),'role filter combines with search');
   document.querySelector('[data-draft-role="ALL"]').click();
   const candidate=document.querySelector('#champGrid button:not(:disabled)');candidate.click();assert(d.index===10,'preview never skips lock-in');
  }else if(${JSON.stringify(screen)}==='live'){
   showLiveMatch(match);const s=holLiveSession;document.getElementById('livePause').click();
   while(s.world.time<1100&&!s.next.done)s.next=s.iterator.next();s.elapsed=s.world.time/(s.world.duration*60)*120;
   holRenderLiveStats(s);holRenderLiveFeed(s);holDrawLiveMap(s,1);
   assert(document.getElementById('liveGoldDiff').textContent.includes('골드'),'gold difference visible');
   assert(document.querySelector('.hol-kill-assists'),'assists displayed');
   document.querySelector('[data-live-filter="kill"]').click();
   assert([...document.querySelectorAll('.hol-live-event-meta strong')].every(x=>/처치|블러드|처형/.test(x.textContent)),'kill filter');document.querySelector('[data-live-filter="all"]').click();
   const controls=[...document.querySelectorAll('#matchModal button:not(:disabled)')].filter(b=>b.offsetParent!==null),a=controls[0],b=controls.at(-1);
   a.focus();a.dispatchEvent(new KeyboardEvent('keydown',{key:'Tab',shiftKey:true,bubbles:true,cancelable:true}));assert(document.activeElement===b,'focus trap includes toolbar');
   b.dispatchEvent(new KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true}));assert(document.activeElement===a,'forward focus wraps');
  }
  const spill=[...document.querySelectorAll('.hol-live button,.hol-live-map-panel,.hol-live-feed-panel,.hol-result-team,.hol-draft-team,.hol-draft-center')].filter(el=>el.offsetParent!==null).filter(el=>{const r=el.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5;});
  assert(!spill.length,'no horizontal overflow at '+innerWidth+'px');
  document.getElementById('matchModal').scrollTop=0;
  document.documentElement.dataset.ready='true';document.documentElement.dataset.browserCheck='PASS';console.log('MATCH_BROWSER_CHECK_PASS');
 }catch(error){
  document.documentElement.dataset.ready='error';document.body.insertAdjacentHTML('beforeend','<pre style="position:fixed;inset:0;z-index:999999;overflow:auto;padding:20px;background:#fff;color:#b00020;white-space:pre-wrap">'+String(error.stack).replace(/</g,'&lt;')+'</pre>');throw error;
 }
});
</script>`;
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/@import url\("https:\/\/cdn\.jsdelivr[^;]+;/g,'').replace('</body></html>',boot+'</body></html>');
fs.writeFileSync(path.join(root,'.match-preview.html'),html);
console.log('Generated .match-preview.html ('+screen+'); open over HTTP for browser checks.');
