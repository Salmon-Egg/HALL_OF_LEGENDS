/* V5.49 모바일 세로 UI: 알약형 하단 탭바(아이콘+라벨) + 더보기 시트. 데스크톱에서는 아이콘·버튼이 CSS로 숨겨짐. */
(function(){
  const P='fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const svg=d=>`<svg viewBox="0 0 24 24" width="22" height="22" ${P} aria-hidden="true">${d}</svg>`;
  const ICONS={
    home:svg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>'),
    prepare:svg('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1"/><path d="m9 13 2 2 4-4"/>'),
    schedule:svg('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    roster:svg('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.9 0 5 2.2 5 5.3"/>'),
    players:svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    staff:svg('<circle cx="12" cy="7.5" r="3.2"/><path d="M5.5 20c0-3.6 2.9-6.3 6.5-6.3s6.5 2.7 6.5 6.3"/><path d="M12 13.7v3.3M10.3 15.5h3.4"/>'),
    finance:svg('<circle cx="12" cy="12" r="8.5"/><path d="M8 8.5l1.6 7 2.4-5 2.4 5 1.6-7M7.5 12h9"/>'),
    standings:svg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>'),
    league:svg('<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5A3.5 3.5 0 0 1 16.5 11M12 14v3M8.5 20h7M10 17h4"/>'),
    records:svg('<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/><path d="M9 8h6"/>'),
    achievements:svg('<circle cx="12" cy="9" r="5.5"/><path d="m9 13.8-1.5 7.2L12 18.5l4.5 2.5-1.5-7.2"/>'),
    more:svg('<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>')
  };
  const MAIN=["home","prepare","schedule","roster"];
  function closeSheet(){document.body.classList.remove("hol-more-open")}
  function syncMore(){
    const btn=document.querySelector(".hol-more-btn");if(!btn)return;
    const active=document.querySelector("#dock .dock-inner [data-tab].active");
    btn.classList.toggle("active",!!active&&!MAIN.includes(active.dataset.tab));
    document.querySelectorAll(".hol-more-sheet [data-more-tab]").forEach(b=>b.classList.toggle("active",!!active&&b.dataset.moreTab===active.dataset.tab));
  }
  function build(){
    const dock=document.getElementById("dock"),inner=dock&&dock.querySelector(".dock-inner");
    if(!inner)return;
    inner.querySelectorAll("button[data-tab]").forEach(b=>{
      if(b.querySelector(".hol-tab-ico"))return;
      const label=b.textContent.trim(),ico=ICONS[b.dataset.tab]||ICONS.more;
      b.innerHTML=`<span class="hol-tab-ico">${ico}</span><span class="hol-tab-label">${label}</span>`;
      b.classList.toggle("hol-tab-main",MAIN.includes(b.dataset.tab));
      b.addEventListener("click",()=>{closeSheet();setTimeout(syncMore,0)});
    });
    if(!dock.querySelector(".hol-more-btn")){
      const more=document.createElement("button");
      more.type="button";more.className="hol-more-btn";more.setAttribute("aria-label","전체 메뉴");
      more.innerHTML=ICONS.more;
      more.onclick=e=>{e.stopPropagation();document.body.classList.toggle("hol-more-open")};
      dock.appendChild(more);
      const sheet=document.createElement("div");
      sheet.className="hol-more-sheet";sheet.setAttribute("role","menu");
      const rest=[...inner.querySelectorAll("button[data-tab]")].filter(b=>!MAIN.includes(b.dataset.tab));
      sheet.innerHTML=`<div class="hol-more-title">전체 메뉴</div><div class="hol-more-grid">${rest.map(b=>`<button type="button" role="menuitem" data-more-tab="${b.dataset.tab}">${ICONS[b.dataset.tab]||ICONS.more}<span>${b.querySelector(".hol-tab-label").textContent}</span></button>`).join("")}</div>`;
      sheet.addEventListener("click",e=>{const t=e.target.closest("[data-more-tab]");if(!t)return;const src=inner.querySelector(`[data-tab="${t.dataset.moreTab}"]`);closeSheet();src&&src.click()});
      document.body.appendChild(sheet);
      const scrim=document.createElement("div");scrim.className="hol-more-scrim";scrim.onclick=closeSheet;document.body.appendChild(scrim);
    }
    syncMore();
  }
  function init(){
    build();
    const dock=document.getElementById("dock");
    if(dock)new MutationObserver(()=>{if(dock.querySelector(".dock-inner button[data-tab]:not(:has(.hol-tab-ico))"))build();syncMore()}).observe(dock,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
    const ov=document.getElementById("dockOverlay");
    if(ov)new MutationObserver(()=>{if(ov.classList.contains("hidden")){const home=document.querySelector('#dock .dock-inner [data-tab="home"]');const act=document.querySelector("#dock .dock-inner [data-tab].active");if(home&&act&&act!==home&&document.getElementById("dashboard")&&!document.getElementById("dashboard").classList.contains("hidden")){act.classList.remove("active");home.classList.add("active")}syncMore()}}).observe(ov,{attributes:true,attributeFilter:["class"]});
    document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet()});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
