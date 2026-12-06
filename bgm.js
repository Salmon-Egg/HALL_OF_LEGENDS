/* HALL OF LEGENDS 배경음악
   - 화면(장면)별 곡: TRACKS에 파일만 추가하면 됨. 곡이 없는 장면은 조용히 페이드아웃.
   - 브라우저 정책상 첫 클릭/터치 뒤에만 재생.
   - 음소거·볼륨은 localStorage(hol-bgm)에 저장.
   - 파일은 해당 장면에 처음 들어갈 때만 받음(서비스워커 프리캐시 X).
   - 반복은 끝나기 직전 같은 곡(목록이면 다음 무작위 곡)을 겹쳐 틀어 끊김 없이 이어붙임.
   - iOS는 audio.volume이 안 먹어서 Web Audio GainNode로 볼륨/페이드 처리. */
(function(){
"use strict";
const TRACKS={
 draft:"assets/audio/bgm-draft-v1.m4a",     // 밴픽 진행: Prelude To Battle (사용자 제공, 3분 컷)
 setresult:"assets/audio/bgm-setresult-v1.m4a", // 다전제 중간 세트 결과 화면: Curiosity (Match 1 Recap, 사용자 제공)
 decider:"assets/audio/bgm-decider-v1.m4a", // 다전제 5세트(2:2 동률) 밴픽 진행 전용: Silver Scrapes (사용자 제공, NCS)
 pickdone:"assets/audio/bgm-pickdone-v1.m4a", // 밴픽 확정(라인 배정·밴픽 완료): Crossroads (사용자 제공)
 live:"assets/audio/bgm-live-v1.m4a",        // 실시간 경기: Summoner's Rift (사용자 제공, 3분 7초)
 // 시작화면·메인(홈 등 나머지 화면): 여러 곡을 무작위 순서로 계속 재생
 menu:["assets/audio/bgm-menu1-v1.m4a","assets/audio/bgm-menu2-v1.m4a","assets/audio/bgm-menu3-v1.m4a","assets/audio/bgm-menu4-v1.m4a","assets/audio/bgm-menu5-v1.m4a","assets/audio/bgm-menu6-v1.m4a","assets/audio/bgm-menu7-v1.m4a"]
 ,result:"assets/audio/bgm-result-v1.m4a"     // 경기 결과(평점·골드 그래프): We Are Stars (사용자 제공)
};
const NAMES={"bgm-menu1-v1.m4a":"Awakening Legends","bgm-menu2-v1.m4a":"Legends Reborn","bgm-menu3-v1.m4a":"Faster Than a Bullet","bgm-menu4-v1.m4a":"Lights, Chaos and Karma","bgm-menu5-v1.m4a":"2021 LCK Ending - Greatest Weakness","bgm-menu6-v1.m4a":"2022 LCK Ending","bgm-menu7-v1.m4a":"2022 LCK Opening","bgm-draft-v1.m4a":"Prelude To Battle","bgm-pickdone-v1.m4a":"Crossroads","bgm-live-v1.m4a":"Summoner's Rift","bgm-result-v1.m4a":"We Are Stars","bgm-decider-v1.m4a":"Silver Scrapes","bgm-setresult-v1.m4a":"Curiosity"};
const trackName=src=>NAMES[String(src||"").split("/").pop()]||"";
let onTrack=()=>{};
const FADE=1.2;        // 장면 전환 페이드(초)
const LOOP_XF=2.5;     // 반복 시 겹치는 시간(초)
const KEY="hol-bgm";
let cfg={muted:false,vol:.55};
try{Object.assign(cfg,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem(KEY,JSON.stringify(cfg))}catch(e){}};

let ctx=null,master=null,unlocked=false,scene="menu",want=null;
const voices=[]; // {key(장면),src,el,gain,node,level}
const queues={};
// 게임 처음 켰을 때 첫 곡 고정(이후는 무작위): 시작화면 = Legends Reborn
const FIRST={menu:"assets/audio/bgm-menu2-v1.m4a"};
function nextSrc(key){const t=TRACKS[key];if(!Array.isArray(t))return t;let q=queues[key];
 if(!q&&FIRST[key]&&t.includes(FIRST[key])){const rest=t.filter(x=>x!==FIRST[key]);for(let i=rest.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}queues[key]={list:rest,last:FIRST[key]};return FIRST[key]}if(!q||!q.list.length){const last=q&&q.last;const list=t.slice();for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}if(list.length>1&&list[0]===last)list.push(list.shift());q=queues[key]={list,last}}q.last=q.list.shift();return q.last}

/* 재생 채널(audio 요소) 3개를 첫 클릭 때 미리 "잠금 해제"해 두고 계속 재사용.
   iOS 사파리는 클릭 순간에 play()한 요소만 나중에 소리를 낼 수 있어서, 새 Audio를 그때그때 만들면 밴픽처럼
   클릭 없이 바뀌는 화면에서 무음이 됨. */
const SILENT="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const chans=[];
// audio.volume이 먹는 브라우저(크롬·사파리 데스크톱·안드로이드)는 Web Audio 없이 그냥 재생. iOS만 볼륨용으로 Web Audio 사용.
// 최신 iOS는 volume 값을 읽으면 바꾼 값이 나오지만 실제 소리는 안 바뀜 → iOS는 무조건 Web Audio로.
const VOL_OK=!IOS&&(()=>{try{const a=new Audio();a.volume=.5;return Math.abs(a.volume-.5)<.01}catch(e){return false}})();
function setupCtx(){
 if(ctx||!(window.AudioContext||window.webkitAudioContext))return;
 // iOS: 무음 스위치가 켜져 있으면 Web Audio 소리가 꺼짐. audioSession(사파리 16.4+)이 없으면 Web Audio를 쓰지 않음.
 try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
 if(VOL_OK||(IOS&&!navigator.audioSession))return;
 try{ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.connect(ctx.destination);ctx.onstatechange=()=>{if(ctx&&ctx.state==="running")rerouteLive()};applyMaster(true)}catch(e){ctx=null;master=null}
}
function makeChans(){
 if(chans.length)return;
 for(let i=0;i<3;i++){const el=new Audio();el.preload="none";el.setAttribute("playsinline","");const c={el,busy:false,gain:null};
  chans.push(c)}
}
function unlockChans(){ // 클릭 순간마다 아직 안 풀린 채널을 무음으로 한 번 재생해 둠
 chans.forEach(c=>{if(c.ok||c.busy)return;try{c.el.src=SILENT;const p=c.el.play();if(p&&p.then)p.then(()=>{c.ok=true;if(!c.busy)c.el.pause()}).catch(()=>{})}catch(e){}})
}
function route(c){ // Web Audio 연결(볼륨·페이드가 iOS에서도 되게). 컨텍스트가 실제로 돌 때만.
 if(c.gain||!ctx||ctx.state!=="running")return;
 try{const n=ctx.createMediaElementSource(c.el);c.gain=ctx.createGain();c.gain.gain.value=0;n.connect(c.gain);c.gain.connect(master)}catch(e){c.gain=null;window.__bgmErr=String(e&&e.name||e).slice(0,40)}
}
/* 첫 탭 때는 컨텍스트가 아직 suspended라 첫 곡이 Web Audio 없이 재생됨 → iOS에선 그 곡이 끝날 때까지 볼륨이 안 먹었음.
   컨텍스트가 running이 되는 순간 이미 재생 중인 채널도 GainNode로 옮겨서 바로 볼륨이 먹게 함. */
function rerouteLive(){
 if(!ctx||ctx.state!=="running")return;
 chans.forEach(c=>{if(c.gain)return;route(c);if(!c.gain)return;const v=voices.find(x=>x.c===c&&!x.dead);if(v){clearInterval(v.iv);c.gain.gain.value=v.level;v.el.volume=1}});
 applyMaster(true);
}
function dbg(){const d=document.getElementById("holBgmDbg");if(!d)return;if(!/bgmdebug/.test(location.search)){d.hidden=true;return}d.hidden=false;const vs=voices.filter(v=>!v.dead);d.textContent="진단: "+(VOL_OK?"el":master?"wa":"none")+" · ctx "+(ctx?ctx.state:"없음")+" · 연결 "+chans.filter(c=>c.gain).length+"/"+chans.length+" · 재생 "+vs.filter(v=>v.c.gain).length+"/"+vs.length+(window.__bgmErr?" · 오류 "+window.__bgmErr:"")}
function masterLevel(){return cfg.muted?0:Math.max(0,Math.min(1,cfg.vol))}
function applyMaster(now){
 if(master){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(masterLevel(),t,now?0.001:0.08)}
 voices.forEach(v=>{if(!v.c.gain){clearInterval(v.iv);v.el.volume=Math.max(0,Math.min(1,v.level*masterLevel()))}});
}
function makeVoice(key){
 makeChans();
 let c=chans.find(x=>!x.busy);
 if(!c){const old=voices[0];kill(old);c=old.c}
 c.busy=true;route(c);
 const src=nextSrc(key),el=c.el;
 const v={key,src,el,c,level:0,loopStarted:false,dead:false};
 if(c.gain){c.gain.gain.cancelScheduledValues(0);c.gain.gain.value=0;el.volume=1}else el.volume=0;
 el.loop=false;el.preload="auto";el.src=src;
 v.onTime=()=>{
  if(v.dead||v.loopStarted||!el.duration||!isFinite(el.duration))return;
  if(el.duration-el.currentTime<=LOOP_XF&&want===v.key){v.loopStarted=true;startVoice(v.key,LOOP_XF*0.8);fadeTo(v,0,LOOP_XF,true)}
 };
 v.onEnd=()=>{if(!v.dead&&!v.loopStarted&&want===v.key){v.loopStarted=true;startVoice(v.key,0.05)}kill(v)};
 el.addEventListener("timeupdate",v.onTime);el.addEventListener("ended",v.onEnd);
 voices.push(v);return v;
}
function fadeTo(v,level,sec,thenKill){
 v.level=level;
 if(v.c.gain){const t=ctx.currentTime,g=v.c.gain.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(level,t+Math.max(.02,sec))}
 else if(!VOL_OK){if(level<=0){clearTimeout(v.kt);if(thenKill)kill(v);else v.el.pause();return}}
 else{const from=v.el.volume,to=Math.max(0,Math.min(1,level*masterLevel())),t0=performance.now();clearInterval(v.iv);v.iv=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/(sec*1000));v.el.volume=from+(to-from)*k;if(k>=1)clearInterval(v.iv)},40)}
 clearTimeout(v.kt);if(thenKill)v.kt=setTimeout(()=>kill(v),sec*1000+80);
}
function kill(v){
 if(!v||v.dead)return;v.dead=true;clearInterval(v.iv);clearTimeout(v.kt);
 const el=v.el;el.removeEventListener("timeupdate",v.onTime);el.removeEventListener("ended",v.onEnd);
 try{el.pause()}catch(e){}
 if(v.c.gain){try{v.c.gain.gain.cancelScheduledValues(0);v.c.gain.gain.value=0}catch(e){}}
 v.c.busy=false;
 const i=voices.indexOf(v);if(i>=0)voices.splice(i,1);
}
function tryPlay(v){const p=v.el.play();if(p&&p.catch)p.catch(()=>{v.blocked=true})}
function startVoice(key,fadeIn){
 const v=makeVoice(key);tryPlay(v);
 fadeTo(v,1,fadeIn,false);onTrack();return v;
}
function live(){return voices.filter(v=>!v.dead&&v.level>0)}
function sync(){
 want=(unlocked&&!cfg.muted&&!document.hidden)?(TRACKS[scene]?scene:null):null;
 live().forEach(v=>{if(v.key!==want)fadeTo(v,0,FADE,true)});
 if(want&&!live().some(v=>v.key===want))startVoice(want,FADE);
}

/* 장면 판별: 경기 모달(matchOverlay)의 data-mode를 봄 */
function detect(){
 const ov=document.getElementById("matchOverlay"),md=document.getElementById("matchModal");
 if(ov&&md&&!ov.classList.contains("hidden")){
  const m=md.dataset.mode;
  if(m==="draft"){if(document.querySelector("#draftMain .hol-pc"))return"pickdone";return isDecider()?"decider":"draft"}if(m==="live")return"live";if(m==="result"){const bc=document.querySelector("#matchBody .hol-bc");return bc&&bc.dataset.decider?"decider":bc&&bc.classList.contains("is-set-result")?"setresult":"result"}
 }
 return"menu";
}
/* 5세트는 BO5에서 2:2일 때만 열림 → 밴픽 세트 번호가 5면 결승 세트 */
function isDecider(){try{return typeof activeDraft!=="undefined"&&!!activeDraft&&activeDraft.seriesGame===5}catch(e){return false}}
let st=0;
function onDom(){place();if(st)return;st=setTimeout(()=>{st=0;const s=detect();if(s!==scene){scene=s;sync()}place()},250)}
/* 경기 모달이 열려 있으면 모달 머리(닫기 버튼 옆)에, 아니면 메뉴 곡이 있을 때만 화면 왼쪽 아래에 띄움 */
function place(){const box=document.getElementById("holBgm");if(!box)return;const ov=document.getElementById("matchOverlay"),head=document.querySelector("#matchModal .modal-head");const open=ov&&head&&!ov.classList.contains("hidden");
 if(open){if(box.parentNode!==head){const close=head.querySelector("#closeMatch");head.insertBefore(box,close||null)}box.classList.add("in-head");box.hidden=false}
 else{if(box.parentNode!==document.body)document.body.appendChild(box);box.classList.remove("in-head");box.hidden=!TRACKS.menu}}
function watch(){
 const ov=document.getElementById("matchOverlay"),md=document.getElementById("matchModal");
 if(!ov||!md)return setTimeout(watch,500);
 const mo=new MutationObserver(onDom);
 mo.observe(ov,{attributes:true,attributeFilter:["class"]});mo.observe(md,{attributes:true,attributeFilter:["data-mode"]});
 const body=document.getElementById("matchBody");if(body)new MutationObserver(()=>{if(scene!=="live")onDom()}).observe(body,{childList:true,subtree:true});
 onDom();
}

/* 다음 곡(목록 곡인 화면에서만: 시작화면·메인) */
function skip(){
 if(!want||!Array.isArray(TRACKS[want]))return;
 live().forEach(v=>{if(v.key===want)fadeTo(v,0,.5,true)});startVoice(want,.5);
}
function nowPlaying(){const v=live().filter(v=>v.key===want).pop();return v?trackName(v.src):""}
/* 클릭/터치/키 입력마다: 오디오 잠금 해제, 막혔던 재생 재시도(한 번 막혀도 다음 클릭에 다시 나오게) */
function kick(){
 const first=!unlocked;unlocked=true;setupCtx();makeChans();unlockChans();
 if(ctx&&ctx.state!=="running")ctx.resume().then(rerouteLive).catch(()=>{});
 voices.forEach(v=>{if(!v.dead&&v.level>0&&v.el.paused&&want===v.key)tryPlay(v)});
 if(first||want!==((!cfg.muted&&!document.hidden&&TRACKS[scene])?scene:null))sync();
}
["pointerdown","pointerup","click","touchend","keydown"].forEach(t=>addEventListener(t,kick,{capture:true,passive:true}));
document.addEventListener("visibilitychange",()=>{if(ctx&&!document.hidden&&ctx.state==="suspended")ctx.resume().catch(()=>{});sync()});

/* UI: 떠 있는 작은 버튼 + 볼륨 팝오버 */
function ui(){
 const css=document.createElement("style");css.id="hol-bgm-style";
 css.textContent=`#holBgm{position:fixed;left:calc(10px + env(safe-area-inset-left));bottom:calc(10px + env(safe-area-inset-bottom));z-index:60;font:600 12px/1 inherit}
#holBgmBtn{width:38px!important;height:38px!important;min-height:0!important;border-radius:50%!important;border:1px solid #d8dce2!important;background:rgba(255,255,255,.94)!important;color:#303640!important;box-shadow:0 4px 12px rgba(30,38,50,.14)!important;display:grid!important;place-items:center;padding:0!important;cursor:pointer}
#holBgmBtn svg{width:18px;height:18px}
#holBgm.off #holBgmBtn{color:#9aa3af}
#holBgmPop{position:absolute;z-index:70;font-size:12px;left:0;bottom:46px;background:#fff;border:1px solid #d8dce2;border-radius:12px;box-shadow:0 8px 24px rgba(30,38,50,.18);padding:10px 12px;display:flex;align-items:center;gap:10px;white-space:nowrap;color:#303640}
#holBgmPop[hidden]{display:none}
#holBgmPop{flex-wrap:wrap;width:min(280px,calc(100vw - 24px));max-width:min(280px,calc(100vw - 24px));box-sizing:border-box}#holBgmPop>span{flex:0 0 auto}#holBgmPop #holBgmMute{flex:0 0 48px!important;width:48px!important;text-align:center;padding:6px 0!important}#holBgmPop #holBgmNext{flex:0 0 auto!important}#holBgmNow small{flex:1 1 auto;min-width:0;display:block}#holBgmNow small>span{display:inline-block;white-space:nowrap}#holBgmNow small.mq>span{padding-right:32px;animation:holBgmMq var(--mqd,8s) linear infinite}@keyframes holBgmMq{0%,12%{transform:translateX(0)}88%,100%{transform:translateX(var(--mqx,0))}}#holBgmDbg{flex:1 0 100%;font-size:10px;color:#9aa3af;white-space:normal}#holBgmDbg[hidden]{display:none}
#holBgmNow{flex-basis:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;border-top:1px solid #eceef1;padding-top:8px}
#holBgmNow[hidden]{display:none}
#holBgmNow small{color:#6b7380;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#holBgmWarn{flex:1 0 100%;font-size:11px;line-height:1.35;color:#737780}#holBgmWarn[hidden]{display:none}#holBgmPop input{width:auto;flex:1 1 0;min-width:0;accent-color:#b3262f}
#holBgmPop button{border:1px solid #d8dce2!important;background:#f5f5f3!important;border-radius:8px!important;padding:6px 10px!important;font:inherit;font-size:12px!important;color:#303640!important;cursor:pointer;min-height:0!important;box-shadow:none!important;width:auto!important}
#holBgm[hidden]{display:none}
#holBgm.in-head{position:relative!important;left:auto!important;bottom:auto!important;top:auto!important;right:auto!important;z-index:5;margin-left:auto;margin-right:10px;flex:0 0 auto}
#holBgm.in-head #holBgmBtn{width:34px!important;height:34px!important;background:rgba(255,255,255,.08)!important;border-color:rgba(255,255,255,.22)!important;color:#e8ecf2!important;box-shadow:none!important}
#holBgm.in-head.off #holBgmBtn{color:#7d8796!important}
#matchModal[data-mode=result] #holBgm.in-head #holBgmBtn{background:#fff!important;border-color:#d8dce2!important;color:#303640!important}
#matchModal[data-mode=result] #holBgm.in-head.off #holBgmBtn{color:#9aa3af!important}
#holBgm.in-head #holBgmPop{bottom:auto;top:42px;left:auto;right:0}
body.has-side-nav #holBgm{left:calc(10px + env(safe-area-inset-left))}
@media (max-width:1199px){#holBgm{bottom:auto;top:calc(10px + env(safe-area-inset-top));left:auto;right:calc(10px + env(safe-area-inset-right))}#holBgm #holBgmBtn{width:34px!important;height:34px!important}#holBgm:not(.in-head) #holBgmPop{bottom:auto;top:42px;left:auto;right:0}}`;
 document.head.appendChild(css);
 const on=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
 const off=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><path d="M3 3l18 18"/></svg>`;
 const box=document.createElement("div");box.id="holBgm";
 box.innerHTML=`<div id="holBgmPop" hidden><span>배경음악</span><input type="range" min="0" max="100" step="1" aria-label="배경음악 볼륨"><button type="button" id="holBgmMute"></button><small id="holBgmDbg" hidden></small><small id="holBgmWarn" hidden>이 브라우저는 음악 볼륨 조절을 지원하지 않아요. 휴대폰 볼륨 버튼이나 끄기를 써 주세요.</small><div id="holBgmNow"><small></small><button type="button" id="holBgmNext" aria-label="다음 곡">다음 곡 ⏭</button></div></div><button type="button" id="holBgmBtn" aria-haspopup="true" aria-expanded="false"></button>`;
 document.body.appendChild(box);
 const btn=box.querySelector("#holBgmBtn"),pop=box.querySelector("#holBgmPop"),rng=pop.querySelector("input"),mute=pop.querySelector("#holBgmMute"),now=pop.querySelector("#holBgmNow"),nowT=now.querySelector("small"),next=pop.querySelector("#holBgmNext");
 const paintNow=()=>{const list=Array.isArray(TRACKS[scene]);now.hidden=!list||!want;const t=nowPlaying()?"♪ "+nowPlaying():"";nowT.classList.remove("mq");nowT.innerHTML="";const sp=document.createElement("span");sp.textContent=t;nowT.appendChild(sp);requestAnimationFrame(()=>{const over=sp.scrollWidth-nowT.clientWidth;if(over>2){nowT.style.setProperty("--mqx",-(over+4)+"px");nowT.style.setProperty("--mqd",Math.max(5,over/18+3)+"s");nowT.classList.add("mq")}});dbg()};onTrack=()=>setTimeout(paintNow,0);
 next.addEventListener("click",e=>{e.stopPropagation();skip();paintNow()});
 const paint=()=>{const isOff=cfg.muted||cfg.vol<=0;box.classList.toggle("off",isOff);btn.innerHTML=isOff?off:on;btn.setAttribute("aria-label",isOff?"배경음악 꺼짐":"배경음악 켜짐");mute.textContent=cfg.muted?"켜기":"끄기";rng.value=Math.round(cfg.vol*100);const w=box.querySelector("#holBgmWarn");if(w)w.hidden=VOL_OK||!!master||!unlocked;dbg()};
 paint();place();
 btn.addEventListener("click",e=>{e.stopPropagation();paintNow();pop.hidden=!pop.hidden;btn.setAttribute("aria-expanded",String(!pop.hidden))});
 mute.addEventListener("click",()=>{cfg.muted=!cfg.muted;if(!cfg.muted&&cfg.vol<=0)cfg.vol=.55;saveCfg();paint();applyMaster();sync()});
 rng.addEventListener("input",()=>{if(!ctx)setupCtx();if(ctx&&ctx.state!=="running")ctx.resume().then(rerouteLive).catch(()=>{});else rerouteLive();cfg.vol=rng.value/100;if(cfg.vol>0&&cfg.muted)cfg.muted=false;saveCfg();paint();applyMaster();sync()});
 document.addEventListener("click",e=>{if(!pop.hidden&&!box.contains(e.target)){pop.hidden=true;btn.setAttribute("aria-expanded","false")}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>{ui();watch()});else{ui();watch()}
window.holBgm={skip,get scene(){return scene},get voices(){return voices.map(v=>({src:v.src,t:+v.el.currentTime.toFixed(1),lvl:v.level,paused:v.el.paused,webaudio:!!v.c.gain,_el:v.el}))},get ctx(){return ctx&&ctx.state},get mode(){return VOL_OK?"element":master?"webaudio":"none"},get audioSession(){return !!navigator.audioSession},get cfg(){return cfg},tracks:TRACKS};
})();
