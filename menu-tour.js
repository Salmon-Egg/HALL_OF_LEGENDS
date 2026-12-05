/* V5.52 첫 플레이 메뉴 안내 투어: 사이드바(데스크톱) / 하단 탭바+전체 메뉴(모바일) 각 메뉴를 빨간 테두리로 강조하며 차례로 설명.
   한 번 보거나 건너뛰면 localStorage에 기록해 다시 뜨지 않음. 사이드바 아래 / 전체 메뉴 시트의 "메뉴 안내 다시 보기"로 재생. */
(function(){
  const KEY="hol-menu-tour-v1";
  const MOBILE_MQ="(max-width:760px) and (orientation:portrait)";
  const INFO={
    home:["홈","다음 경기, 리그 순위, 시즌 로드맵과 최근 경기를 한눈에 보는 메인 화면이에요. 경기도 여기서 바로 진행해요."],
    prepare:["경기 준비","기본 전술(운영 방향·정글 동선 등)과 밴픽 노트를 정해요. 정한 전술은 매 경기 자동 적용되고, 밴픽 노트는 자동 밴픽에 반영돼요."],
    schedule:["일정","스프링부터 MSI·서머·월즈까지 시즌 전체 경기 일정을 달력으로 확인해요."],
    roster:["선수단","우리 팀 주전 선수들의 능력치(OVR)와 상태를 보고, 선수별 육성 방향(라인전·교전·운영 등)을 정해요. 구단 로고도 여기서 바꿀 수 있어요."],
    players:["선수 데이터","전 리그·전 시즌 선수의 능력치와 대표 챔피언을 검색하는 선수 데이터베이스예요."],
    staff:["코칭스태프","처음엔 구단 기존 코치가 배정돼 있고, 시즌이 끝난 스토브리그부터 코치 시장에서 영입·재계약할 수 있어요. 능력치(밴픽·전술·육성·멘탈·분석·명성)를 확인해요. 코칭스태프는 밴픽·전술·성장에 조금씩 힘을 보태요."],
    finance:["재정","스폰서 계약, 보유 자금, 연봉·사치세와 코칭스태프 인건비 같은 고정 지출까지 구단 살림을 관리해요."],
    standings:["순위","우리 리그의 현재 순위표와 각 팀 전적을 확인해요."],
    league:["리그","LCK·LPL·LEC·LCS 등 리그별 팀과 로스터를 살펴봐요."],
    records:["기록실","우리 팀 경기 기록과 리그 전체 팀 성적이 쌓이는 곳이에요."],
    achievements:["업적","첫 승리, 연승, 우승 같은 커리어 업적을 모으는 곳이에요."]
  };
  const MAIN=["home","prepare","schedule","roster"];
  let cur=null; // {steps,i,els}

  const store={get(){try{return localStorage.getItem(KEY)}catch(e){return "1"}},set(){try{localStorage.setItem(KEY,"1")}catch(e){}}};
  const isMobile=()=>window.matchMedia(MOBILE_MQ).matches;
  const visible=el=>{if(!el)return false;const r=el.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(el).visibility!=="hidden"};
  const label=b=>(b.querySelector(".hol-tab-label")||b).textContent.trim();

  function buildSteps(){
    const inner=document.querySelector("#dock .dock-inner");if(!inner)return [];
    const tabs=[...inner.querySelectorAll("button[data-tab]")];
    const info=b=>{const d=INFO[b.dataset.tab]||[label(b),""];return {title:d[0]||label(b),text:d[1]}};
    if(isMobile()){
      const steps=tabs.filter(b=>MAIN.includes(b.dataset.tab)).map(b=>({sel:`#dock .dock-inner [data-tab="${b.dataset.tab}"]`,...info(b),sheet:false}));
      steps.push({sel:"#dock .hol-more-btn",title:"전체 메뉴",text:"아래 4개 말고 나머지 메뉴는 이 버튼을 누르면 나와요. 하나씩 볼게요.",sheet:false});
      tabs.filter(b=>!MAIN.includes(b.dataset.tab)).forEach(b=>steps.push({sel:`.hol-more-sheet [data-more-tab="${b.dataset.tab}"]`,...info(b),sheet:true}));
      steps[steps.length-1].text+=" 이 안내는 전체 메뉴 맨 아래 '메뉴 안내 다시 보기'로 언제든 다시 볼 수 있어요.";
      return steps;
    }
    const steps=tabs.filter(visible).map(b=>({sel:`#dock .dock-inner [data-tab="${b.dataset.tab}"]`,...info(b)}));
    if(steps.length)steps[steps.length-1].text+=" 이 안내는 사이드바 아래 '메뉴 안내 다시 보기'로 언제든 다시 볼 수 있어요.";
    return steps;
  }

  function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}

  function start(){
    if(cur)return;
    const steps=buildSteps();if(!steps.length)return;
    document.body.classList.remove("hol-more-open");
    const block=el("div","hol-tour-block");
    const ring=el("div","hol-tour-ring");
    const card=el("section","hol-tour-card");
    card.setAttribute("role","dialog");card.setAttribute("aria-modal","true");card.setAttribute("aria-labelledby","holTourTitle");
    card.innerHTML=`<div class="hol-tour-head"><span class="hol-tour-kicker">메뉴 안내</span><span class="hol-tour-count"></span></div><h3 id="holTourTitle" class="hol-tour-title"></h3><p class="hol-tour-text"></p><div class="hol-tour-dots"></div><div class="hol-tour-actions"><button type="button" class="hol-tour-skip">건너뛰기</button><span class="hol-tour-gap"></span><button type="button" class="hol-tour-prev">이전</button><button type="button" class="hol-tour-next">다음</button></div>`;
    document.body.classList.add("hol-tour-on");
    document.body.append(block,ring,card);
    cur={steps,i:0,els:{block,ring,card}};
    card.querySelector(".hol-tour-skip").onclick=()=>end();
    card.querySelector(".hol-tour-prev").onclick=()=>go(cur.i-1);
    card.querySelector(".hol-tour-next").onclick=()=>cur.i>=cur.steps.length-1?end():go(cur.i+1);
    block.addEventListener("click",e=>{e.stopPropagation();e.preventDefault()});
    document.addEventListener("keydown",onKey,true);
    window.addEventListener("resize",place);window.addEventListener("scroll",place,true);
    go(0);
  }

  function onKey(e){
    if(!cur)return;
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();end()}
    else if(e.key==="ArrowRight"||e.key==="Enter"){e.preventDefault();e.stopPropagation();cur.i>=cur.steps.length-1?end():go(cur.i+1)}
    else if(e.key==="ArrowLeft"){e.preventDefault();e.stopPropagation();go(cur.i-1)}
  }

  function go(i){
    if(!cur)return;
    const n=cur.steps.length;i=Math.max(0,Math.min(n-1,i));cur.i=i;
    const s=cur.steps[i],{card}=cur.els;
    document.body.classList.toggle("hol-more-open",!!s.sheet);
    card.querySelector(".hol-tour-count").textContent=`${i+1} / ${n}`;
    card.querySelector(".hol-tour-title").textContent=s.title;
    card.querySelector(".hol-tour-text").textContent=s.text;
    card.querySelector(".hol-tour-dots").innerHTML=cur.steps.map((_,k)=>`<i class="${k===i?"on":k<i?"done":""}"></i>`).join("");
    const prev=card.querySelector(".hol-tour-prev");prev.disabled=i===0;
    const next=card.querySelector(".hol-tour-next");next.textContent=i===n-1?"시작하기":"다음";
    place();
    // 시트 열림 애니메이션(.18s) 뒤 위치 다시 맞춤
    clearTimeout(cur.t);cur.t=setTimeout(place,230);
    setTimeout(()=>{if(cur)next.focus({preventScroll:true})},0);
  }

  function place(){
    if(!cur)return;
    const s=cur.steps[cur.i],{ring,card}=cur.els;
    const t=document.querySelector(s.sel);
    if(!t||!visible(t)){ring.style.opacity="0";centerCard();return}
    const r=t.getBoundingClientRect(),pad=4,vw=window.innerWidth,vh=window.innerHeight;
    ring.style.opacity="1";
    Object.assign(ring.style,{left:r.left-pad+"px",top:r.top-pad+"px",width:r.width+pad*2+"px",height:r.height+pad*2+"px",borderRadius:getComputedStyle(t).borderRadius||"12px"});
    const cw=card.offsetWidth,ch=card.offsetHeight,m=12;
    let left,top;
    if(!isMobile()&&r.right+16+cw<=vw-m){ // 데스크톱: 메뉴 오른쪽
      left=r.right+18;top=r.top+r.height/2-ch/2;
    }else{ // 모바일: 강조 영역(시트 항목이면 시트 전체) 위쪽, 공간 없으면 아래
      const a=(s.sheet&&document.querySelector(".hol-more-sheet"))?document.querySelector(".hol-more-sheet").getBoundingClientRect():r;
      left=Math.min(Math.max(m,r.left+r.width/2-cw/2),vw-cw-m);
      top=a.top-ch-14>=m?a.top-ch-14:Math.min(a.bottom+14,vh-ch-m);
    }
    top=Math.min(Math.max(m,top),vh-ch-m);
    card.style.left=Math.round(left)+"px";card.style.top=Math.round(top)+"px";
    card.classList.toggle("hol-tour-card-side",!isMobile());
  }
  function centerCard(){const {card}=cur.els;card.style.left=Math.max(12,(window.innerWidth-card.offsetWidth)/2)+"px";card.style.top=Math.max(12,(window.innerHeight-card.offsetHeight)/2)+"px"}

  function end(){
    if(!cur)return;
    const {block,ring,card}=cur.els;clearTimeout(cur.t);
    block.remove();ring.remove();card.remove();
    document.body.classList.remove("hol-tour-on","hol-more-open");
    document.removeEventListener("keydown",onKey,true);
    window.removeEventListener("resize",place);window.removeEventListener("scroll",place,true);
    cur=null;store.set();
  }

  // 다시 보기 버튼: 데스크톱 사이드바 아래 + 모바일 전체 메뉴 시트 아래
  function replay(e){if(e){e.preventDefault();e.stopPropagation()}document.body.classList.remove("hol-more-open");setTimeout(start,60)}
  const ICON='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17h.01"/></svg>';
  function ensureReplay(){
    const dock=document.getElementById("dock");
    if(dock&&!dock.querySelector(".hol-tour-replay")){const b=el("button","hol-tour-replay",`${ICON}<span>메뉴 안내 다시 보기</span>`);b.type="button";b.onclick=replay;dock.appendChild(b)}
    const sheet=document.querySelector(".hol-more-sheet");
    if(sheet&&!sheet.querySelector(".hol-tour-replay")){const b=el("button","hol-tour-replay hol-tour-replay-sheet",`${ICON}<span>메뉴 안내 다시 보기</span>`);b.type="button";b.onclick=replay;sheet.appendChild(b)}
  }

  // 첫 플레이 자동 시작: 홈(대시보드)과 메뉴가 보이고, 다른 창이 안 떠 있을 때
  function ready(){
    const dock=document.getElementById("dock"),dash=document.getElementById("dashboard");
    if(!dock||dock.classList.contains("hidden")||!dash||dash.classList.contains("hidden"))return false;
    if(document.querySelector("#matchOverlay:not(.hidden),#dockOverlay:not(.hidden),.hol-dialog-backdrop"))return false;
    const un=document.getElementById("updateNotice");if(un&&visible(un)&&getComputedStyle(un).display!=="none")return false;
    return !!document.querySelector("#dock .dock-inner button[data-tab]");
  }
  let timer=null;
  function check(){
    ensureReplay();
    if(cur||store.get()||timer)return;
    if(ready())timer=setTimeout(()=>{timer=null;if(!cur&&!store.get()&&ready())start()},900);
  }
  function init(){
    check();
    let q=false;const mo=new MutationObserver(()=>{if(cur||q)return;q=true;requestAnimationFrame(()=>{q=false;check()})});
    mo.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
  }
  window.holStartMenuTour=start;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
