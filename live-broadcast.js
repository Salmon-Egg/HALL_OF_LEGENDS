/* 경기 화면 중계 보강: 실시간 골드 차이 그래프 + 스코어보드(KDA·CS·딜량·골드·아이템).
   match-live.js 의 holRenderLiveStats 를 감싸서 그린다. 시뮬레이션 값은 읽기만 한다. */
(function(){
 if(typeof holRenderLiveStats!=="function")return;
 const safe=s=>typeof fmSafeText==="function"?fmSafeText(s):String(s??"");
 const kText=n=>Math.abs(n)>=1000?(n/1000).toFixed(1)+"K":String(Math.round(n));

 // 선수별 골드는 시뮬레이션에 없어서 CS·킬·어시스트·시간으로 나눈 뒤 팀 골드 합에 맞춘다.
 function playerGold(w,side){
  const units=w.units.filter(u=>u.side===side);
  const raw=units.map(u=>500+u.cs*21+w.K[side][u.i]*300+w.A[side][u.i]*50+w.time*2);
  const sum=raw.reduce((a,b)=>a+b,0)||1;
  return raw.map(g=>g/sum*w.gold[side]);
 }
 // 완성 아이템 수: 시작 아이템(500) 이후 약 2,800골드마다 하나, 최대 6칸.
 function itemSlots(gold){
  const spent=Math.max(0,gold-500),full=Math.min(6,Math.floor(spent/2800)),part=full<6&&spent%2800>=1400?1:0;
  return Array.from({length:6},(_,i)=>`<i class="${i<full?"is-full":i<full+part?"is-part":""}"></i>`).join("");
 }

 function ensure(session){
  const panel=document.querySelector("#matchModal .hol-live-feed-panel");if(!panel)return null;
  if(panel.__lbSession===session)return panel;
  if(!panel.querySelector(".hol-lb-graph")){
   const head=panel.querySelector(".hol-live-section-head");
   const tabs=document.createElement("div");tabs.className="hol-lb-tabs";tabs.setAttribute("role","group");tabs.setAttribute("aria-label","오른쪽 패널 보기");
   tabs.innerHTML=`<button type="button" data-lb-tab="feed" aria-pressed="true">타임라인</button><button type="button" data-lb-tab="board" aria-pressed="false">스코어보드</button>`;
   head.querySelector("h3")?.replaceWith(tabs);
   // 그래프는 탭과 상관없이 항상 위에 둔다.
   head.insertAdjacentHTML("afterend",`<section class="hol-lb-graph" aria-label="골드 차이 그래프"><header><b>골드 차이</b><span class="hol-lb-now"></span></header><div class="hol-lb-svg"></div></section>`);
   panel.insertAdjacentHTML("beforeend",`<section class="hol-lb-board" hidden aria-label="스코어보드"></section>`);
   tabs.addEventListener("click",e=>{
    const b=e.target.closest("[data-lb-tab]");if(!b)return;
    const board=b.dataset.lbTab==="board";
    tabs.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
    panel.classList.toggle("is-board",board);panel.querySelector(".hol-lb-board").hidden=!board;
    if(board&&panel.__lbSession)drawBoard(panel.__lbSession);
   });
  }
  panel.__lbSession=session;session._lbGraphAt=-1;session._lbBoardAt=-1;
  return panel;
 }

 function drawGraph(session){
  const w=session.world,panel=document.querySelector("#matchModal .hol-live-feed-panel");if(!panel)return;
  const box=panel.querySelector(".hol-lb-svg"),now=panel.querySelector(".hol-lb-now");if(!box)return;
  const diff=w.gold[0]-w.gold[1];
  // 그래프 점은 분당 기록 + 현재 값. 우리 팀이 위쪽.
  const minute=w.time/60,points=w.goldHistory.map((v,i)=>[i,v]);points.push([Math.max(minute,points.length?points.at(-1)[0]:0),diff]);
  const W=320,H=84,mid=H/2,span=Math.max(10,Math.ceil(minute/5)*5),peak=Math.max(2000,...points.map(p=>Math.abs(p[1]))),top=Math.ceil(peak/1000)*1000;
  const x=m=>m/span*W,y=v=>mid-v/top*(mid-4);
  const line=points.map(([m,v])=>`${x(m).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const lastX=x(points.at(-1)[0]).toFixed(1),area=`0,${mid} ${line} ${lastX},${mid}`;
  const ticks=[];for(let t=5;t<span;t+=5)ticks.push(`<line x1="${x(t)}" y1="0" x2="${x(t)}" y2="${H}"/>`);
  const ours=w.mapSide(0)?"red":"blue",theirs=ours==="red"?"blue":"red",id="lbclip"+(session._lbId||(session._lbId=Math.floor(Math.random()*1e6)));
  box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="분당 골드 차이. 현재 ${diff>=0?w.teams[0]:w.teams[1]} ${kText(Math.abs(diff))} 우세"><defs><clipPath id="${id}u"><rect x="0" y="0" width="${W}" height="${mid}"/></clipPath><clipPath id="${id}d"><rect x="0" y="${mid}" width="${W}" height="${mid}"/></clipPath></defs><g class="grid">${ticks.join("")}</g><line class="zero" x1="0" y1="${mid}" x2="${W}" y2="${mid}"/><polygon class="c-${ours}" clip-path="url(#${id}u)" points="${area}"/><polygon class="c-${theirs}" clip-path="url(#${id}d)" points="${area}"/><polyline class="edge" points="${line}"/><circle class="dot" cx="${lastX}" cy="${y(diff).toFixed(1)}" r="2.6"/></svg><span class="cap top">+${kText(top)}</span><span class="cap bottom">−${kText(top)}</span><span class="cap end">${span}분</span>`;
  const lead=diff===0?"동률":`${safe(w.teams[diff>0?0:1])} +${kText(Math.abs(diff))}`;
  now.textContent=lead;now.dataset.color=diff===0?"neutral":(diff>0?ours:theirs);
 }

 function drawBoard(session){
  const w=session.world,el=document.querySelector("#matchModal .hol-lb-board");if(!el||el.hidden)return;
  const maxDmg=Math.max(1,...w.units.map(u=>u.damage));
  // 블루 팀이 위.
  const order=[0,1].sort((a,b)=>w.mapSide(a)-w.mapSide(b));
  el.innerHTML=order.map(side=>{
   const gold=playerGold(w,side),color=w.mapSide(side)?"red":"blue",units=w.units.filter(u=>u.side===side);
   const k=w.K[side].reduce((a,b)=>a+b,0),d=w.D[side].reduce((a,b)=>a+b,0),a=w.A[side].reduce((a,b)=>a+b,0);
   return `<div class="hol-lb-team" data-color="${color}"><header><strong>${safe(w.teams[side])}</strong><span>${k} / ${d} / ${a}</span><b>${kText(w.gold[side])}</b></header><table><thead><tr><th scope="col">선수</th><th scope="col">KDA</th><th scope="col">CS</th><th scope="col">딜량</th><th scope="col" title="CS·킬로 추정한 선수 골드와 완성 아이템">아이템</th></tr></thead><tbody>${units.map((u,n)=>`<tr class="${w.alive(u)?"":"is-dead"}"><td><div class="hol-lb-player"><img src="${safe(u.champion?.img||(typeof DD_PLACEHOLDER!=="undefined"?DD_PLACEHOLDER:""))}" alt="" onerror="typeof ddImgFix==='function'&&ddImgFix(this)"><span><strong>${safe(u.name)}</strong><small>${safe(u.champion?.name||u.pos)}</small></span></div></td><td class="kda">${w.K[side][u.i]}/${w.D[side][u.i]}/${w.A[side][u.i]}</td><td class="num">${u.cs}</td><td class="dmg"><span>${kText(u.damage)}</span><i style="--w:${(u.damage/maxDmg*100).toFixed(1)}%"></i></td><td class="items"><div title="추정 골드 ${kText(gold[n])}">${itemSlots(gold[n])}</div><small>${kText(gold[n])}</small></td></tr>`).join("")}</tbody></table></div>`;
  }).join("");
 }

 const base=holRenderLiveStats;
 holRenderLiveStats=function(session){
  base.apply(this,arguments);
  try{
   const w=session?.world;if(!w||!ensure(session))return;
   if(session._lbWorld!==w){session._lbWorld=w;session._lbGraphAt=-1;session._lbBoardAt=-1;}
   // 그래프는 게임 시간 5초, 스코어보드는 2초마다 다시 그린다(4배속에서도 가볍게).
   const g=Math.floor(w.time/5);if(g!==session._lbGraphAt){session._lbGraphAt=g;drawGraph(session);}
   const b=Math.floor(w.time/2);if(b!==session._lbBoardAt){session._lbBoardAt=b;drawBoard(session);}
  }catch(error){console.error("live-broadcast",error);}
 };
})();
