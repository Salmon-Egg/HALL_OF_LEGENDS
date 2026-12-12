/* 경기 화면 하이라이트 컷인 (시험 적용).
   퍼스트 블러드·한타·멀티킬(트리플~펜타)·바론·장로·드래곤 영혼 순간에 미니맵을 확대하고 챔피언 일러스트와 킬 로그를 크게 띄운다.
   끄는 방법: ① 경기 화면 오른쪽 위 "하이라이트" 버튼(브라우저에 기억)
             ② window.HOL_LIVE_HIGHLIGHTS=false
             ③ 완전히 빼려면 index.html 의 live-highlight.css / live-highlight.js 두 줄과 sw.js 목록에서 삭제.
   시뮬레이션은 멈추지 않는다(배속·결과 흐름에 영향 없음). */
(function(){
 if(typeof holRenderLiveFeed!=="function")return;
 const KEY="hol-live-highlight";
 const enabled=()=>window.HOL_LIVE_HIGHLIGHTS!==false&&localStorage.getItem(KEY)!=="off";
 const safe=s=>typeof fmSafeText==="function"?fmSafeText(s):String(s??"");
 const MULTI={2:"더블킬",3:"트리플킬",4:"쿼드라킬",5:"펜타킬"};
 const splash=c=>c?.id?`https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${encodeURIComponent(c.id)}_0.jpg`:"";

 function toggleButton(){
  const bar=document.querySelector("#matchModal .modal-head .hol-live-playback");if(!bar||bar.querySelector("#liveHighlightToggle"))return;
  const b=document.createElement("button");b.type="button";b.id="liveHighlightToggle";b.className="hol-hl-toggle";
  const sync=()=>{const on=localStorage.getItem(KEY)!=="off";b.setAttribute("aria-pressed",String(on));b.textContent=on?"하이라이트 켬":"하이라이트 끔";b.title="한타·펜타킬·바론 순간 확대 연출";};
  b.onclick=()=>{localStorage.setItem(KEY,localStorage.getItem(KEY)==="off"?"on":"off");sync();if(localStorage.getItem(KEY)==="off")clear();};
  sync();bar.prepend(b);
 }

 function clear(){
  document.querySelectorAll("#matchModal .hol-hl").forEach(el=>el.remove());
  document.querySelectorAll("#matchModal .hol-live-map-panel.is-hl").forEach(el=>{el.classList.remove("is-hl");el.style.removeProperty("--hl-x");el.style.removeProperty("--hl-y");});
 }

 // 장면 하나: 확대 위치, 제목, 주인공 유닛, 킬 로그.
 function play(session,scene){
  const panel=document.querySelector("#matchModal .hol-live-map-panel"),w=session.world;if(!panel)return;
  clear();
  const hero=scene.hero,color=hero?(w.mapSide(hero.side)?"red":"blue"):(w.mapSide(scene.side)?"red":"blue");
  const unit=(side,i)=>w.units.find(u=>u.side===side&&u.i===i);
  const log=(scene.kills||[]).slice(-6).map(e=>{const k=unit(e.side,e.killer),v=unit(e.side^1,e.victim);return `<li data-color="${w.mapSide(e.side)?"red":"blue"}"><img src="${safe(k?.champion?.img||"")}" alt="" onerror="this.style.visibility='hidden'"><b>${safe(k?.name||"")}</b><span aria-hidden="true">›</span><img src="${safe(v?.champion?.img||"")}" alt="" onerror="this.style.visibility='hidden'"><em>${safe(v?.name||"")}</em></li>`;}).join("");
  const art=hero?.champion?splash(hero.champion):"";
  const el=document.createElement("div");el.className="hol-hl";el.dataset.color=color;el.dataset.kind=scene.kind;el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.innerHTML=`<div class="hol-hl-art">${art?`<img src="${art}" alt="" onerror="this.remove()">`:""}${hero?.champion?.img?`<img class="hol-hl-icon" src="${safe(hero.champion.img)}" alt="" onerror="this.remove()">`:""}</div><div class="hol-hl-text"><small>${safe(holLiveClock(scene.second))} · ${safe(w.teams[scene.side])}</small><strong>${safe(scene.title)}</strong>${hero?`<p><b>${safe(hero.name)}</b> ${safe(hero.champion?.name||"")}</p>`:scene.sub?`<p>${safe(scene.sub)}</p>`:""}${log?`<ol class="hol-hl-log">${log}</ol>`:""}</div>`;
  panel.append(el);
  if(scene.x!=null){panel.style.setProperty("--hl-x",scene.x+"%");panel.style.setProperty("--hl-y",scene.y+"%");panel.classList.add("is-hl");}
  // 배속이 빠를수록 짧게: 1배속 2.6초, 4배속 1.6초.
  const ms=Math.max(1600,2600-(session.speed-1)*340);
  clearTimeout(session._hlTimer);session._hlTimer=setTimeout(()=>{if(el.isConnected){el.classList.add("is-out");setTimeout(()=>el.remove(),320);}panel.classList.remove("is-hl");},ms);
 }

 // 킬이 게임 시간 12초 안에 이어지면 하나의 교전으로 묶고, 12초 동안 킬이 없으면 교전이 끝난 것으로 본다(1배속 실제 1초 안팎).
 // 이 시뮬레이션은 킬이 흩어져 나오는 편이라 3킬 이상 교전을 한타로 본다(판당 0~2번 정도).
 function scan(session){
  const w=session.world;
  if(session._hlWorld!==w){clear();session._hlWorld=w;session._hlSeen=w.events.length;session._hlFight=null;session._hlLast=-99;return;}
  const fresh=w.events.slice(session._hlSeen);session._hlSeen=w.events.length;
  const queue=[];
  for(const e of fresh){
   // 숨긴 탭에서 돌아오는 등 한꺼번에 들어온 오래된 장면은 건너뛴다.
   if(w.time-e.second>15)continue;
   if(e.kind==="kill"){
    const f=session._hlFight;
    if(f&&!f.done&&e.second-f.end<=12){f.kills.push(e);f.end=e.second;}else session._hlFight={kills:[e],start:e.second,end:e.second};
    if(e.first)queue.push({kind:"fb",side:e.side,second:e.second,title:"퍼스트 블러드",hero:w.units.find(u=>u.side===e.side&&u.i===e.killer),x:e.x,y:e.y,kills:[e]});
   }else if(e.kind==="objective"&&(e.objective==="baron"||e.objective==="elder")){
    queue.push({kind:e.objective,side:e.side,second:e.second,title:e.objective==="baron"?"내셔 남작 처치":"장로 드래곤 처치",sub:"버프 획득 · 진격 시작",x:e.x,y:e.y,kills:session._hlFight?.kills.filter(k=>e.second-k.second<=20)});
   }else if(e.kind==="soul"){
    queue.push({kind:"soul",side:e.side,second:e.second,title:"드래곤의 영혼",sub:"영혼 획득",x:session._hlLastDragon?.x,y:session._hlLastDragon?.y});
   }
   if(e.kind==="objective"&&e.objective==="dragon")session._hlLastDragon=e;
  }
  const f=session._hlFight;
  if(f&&!f.done&&w.time-f.end>=12){
   f.done=true;
   // 교전 안에서 한 선수가 연속으로 낸 킬(멀티킬)을 센다.
   const streak={};let best=null;
   for(const k of f.kills){const key=k.side+":"+k.killer,s=streak[key];streak[key]=s&&k.second-s.at<=12?{n:s.n+1,at:k.second,e:k}:{n:1,at:k.second,e:k};if(!best||streak[key].n>best.n)best=streak[key];}
   const tally=[0,1].map(side=>f.kills.filter(k=>k.side===side).length);
   const winner=tally[0]===tally[1]?f.kills.at(-1).side:tally[0]>tally[1]?0:1;
   const last=f.kills.at(-1),cx=f.kills.reduce((a,k)=>a+k.x,0)/f.kills.length,cy=f.kills.reduce((a,k)=>a+k.y,0)/f.kills.length;
   if(best&&best.n>=3){
    const hero=w.units.find(u=>u.side===best.e.side&&u.i===best.e.killer);
    queue.push({kind:best.n>=5?"penta":"multi",side:best.e.side,second:best.e.second,title:MULTI[Math.min(5,best.n)]+"!",hero,x:best.e.x,y:best.e.y,kills:f.kills});
   }else if(f.kills.length===2&&tally[winner]===2&&f.end>=840){
    // 중반 이후 한쪽이 2킬을 내고 끝난 교전.
    const hero=w.units.find(u=>u.side===winner&&u.i===last.killer);
    queue.push({kind:"skirmish",side:winner,second:last.second,title:"교전 승리 2 : 0",hero,x:cx,y:cy,kills:f.kills});
   }else if(f.kills.length>=3){
    // 한타 MVP: 이긴 팀에서 이 교전 킬이 가장 많은 선수.
    const counts={};f.kills.filter(k=>k.side===winner).forEach(k=>counts[k.killer]=(counts[k.killer]||0)+1);
    const mvp=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
    const hero=mvp?w.units.find(u=>u.side===winner&&u.i===Number(mvp[0])):null;
    queue.push({kind:"fight",side:winner,second:last.second,title:`한타 승리 ${tally[winner]} : ${tally[winner^1]}`,hero,x:cx,y:cy,kills:f.kills});
   }
  }
  if(!queue.length)return;
  // 같은 순간에 여러 장면이면 펜타 > 바론·장로 > 멀티킬 > 한타 > 영혼·퍼스트 블러드 하나만. 직전 장면과 게임 시간 45초 안이면 펜타·바론·장로만(너무 자주 뜨지 않게).
  const rank={penta:5,baron:4,elder:4,multi:3,fight:2,soul:1,fb:1,skirmish:1},scene=queue.sort((a,b)=>rank[b.kind]-rank[a.kind])[0];
  if(w.time-session._hlLast<45&&rank[scene.kind]<4)return;
  session._hlLast=w.time;play(session,scene);
 }

 const base=holRenderLiveFeed;
 holRenderLiveFeed=function(session,reset){
  base.apply(this,arguments);
  try{
   toggleButton();
   if(!session?.world||session.done||session.between>0)return;
   if(!enabled()){session._hlWorld=null;return;}
   scan(session);
  }catch(error){console.error("live-highlight",error);}
 };
})();
