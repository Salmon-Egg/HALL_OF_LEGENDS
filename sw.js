const CACHE_NAME="hol-v5-77-aimarket";
const CORE=["./","./index.html","./game-base.css","./game.css","./game.js","./sponsors.js","./career-systems.js","./match-live.js","./match-live.css","./live-broadcast.js","./live-broadcast.css","./live-highlight.js","./live-highlight.css","./mobile-ui.css","./mobile-ui.js","./menu-tour.css","./menu-tour.js","./locker-talk.css","./locker-talk-data.js","./locker-talk-situ.js","./locker-talk.js","./team-champ-stats.css","./team-champ-stats.js","./meta-patch.css","./meta-patch.js","./transfer-market.css","./player-persona.js","./transfer-market.js","./season-awards.css","./season-awards.js","./coach-system.css","./coach-data.js","./coach-system.js","./hol-calendar.js","./team-identity.js","./manager-name.js","./academy-data.js","./academy.js","./ai-career.js","./ai-career.css","./scrim-match.js","./club-ops.js","./club-ops.css","./home-next.js","./stove-view-guard.js","./home-next.css","./rift-map.js","./assets/riot-map11/map-data.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png"];
// 이미지는 첫 방문에 한꺼번에 받지 않고, 화면에서 처음 쓸 때 아래 fetch 핸들러가 캐시합니다.
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("hol-")&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// HTML(페이지 이동)과 JS/CSS/manifest는 네트워크 우선: 배포 후 CACHE_NAME을 안 올려도 최신 버전을 받음. 오프라인이면 캐시로 대체.
// 이미지 등 나머지 정적 파일은 기존처럼 캐시 우선.
function holPut(r,res){if(res&&res.ok){const cp=res.clone();caches.open(CACHE_NAME).then(cache=>cache.put(r,cp))}return res}
function holNetworkFirst(r,isPage){return fetch(r,{cache:"no-cache"}).then(res=>holPut(r,res)).catch(()=>caches.match(r).then(c=>c||(isPage?caches.match("./index.html"):undefined)).then(c=>c||Response.error()))}
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
// 배경음악(오디오)은 서비스워커가 건드리지 않음: 브라우저가 Range 요청으로 필요한 만큼만 받게 둠(캐시 용량·iOS 재생 문제 방지).
if(/\.(?:m4a|mp3|ogg|opus|wav|aac)$/i.test(u.pathname))return;
const isPage=r.mode==="navigate"||r.destination==="document";
if(isPage||/\.(?:html|js|css|webmanifest)$/i.test(u.pathname)){e.respondWith(holNetworkFirst(r,isPage));return}
e.respondWith(caches.match(r).then(c=>c||fetch(r).then(res=>holPut(r,res)).catch(()=>caches.match("./index.html"))))});
