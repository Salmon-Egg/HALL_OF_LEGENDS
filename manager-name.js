/* 감독명(닉네임) 설정 (2026-12-05 사용자 요청)
   - "새로운 구단으로 시작하기"를 누르면 구단 창단·팀 선택 전에 감독명을 먼저 정한다.
   - 정한 이름은 커리어가 만들어질 때 state.managerName에 들어가고, 다음 새 커리어 때 입력칸에 미리 채워 둔다(localStorage).
   - 코칭스태프 탭에서 바꿀 수 있다: window.holAskManagerName(현재값, 콜백). */
(function(){
"use strict";
const KEY="hol-manager-name";
const MAX=12;
let pending=null,passing=false,oldState=null;
const clean=v=>String(v||"").replace(/[<>&"'`]/g,"").replace(/\s+/g," ").trim().slice(0,MAX);

function css(){
 if(document.getElementById("holMgrCss"))return;
 const s=document.createElement("style");s.id="holMgrCss";
 s.textContent=`
html body .hol-mgr-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(20,24,32,.55);display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(3px)}
html body .hol-mgr-card{width:min(440px,100%);background:#fff;border:1px solid #E0E2E6;border-radius:18px;padding:26px 24px 22px;box-shadow:0 18px 50px rgba(20,24,32,.25);color:#20232A;display:grid;gap:14px}
html body .hol-mgr-card small.eb{color:#c30010;font-weight:800;font-size:12px;letter-spacing:.08em}
html body .hol-mgr-card h2{margin:0;font-size:24px;font-weight:900;letter-spacing:-.02em;color:#20232A}
html body .hol-mgr-card p{margin:0;color:#737780;font-size:14px;line-height:1.5}
html body .hol-mgr-card label{display:grid;gap:6px;font-weight:800;font-size:14px}
html body .hol-mgr-card input{min-height:48px!important;font-size:18px!important;font-weight:700!important;border:1px solid #DADDE2!important;border-radius:12px!important;padding:0 14px!important;background:#fff!important;color:#20232A!important;width:100%!important;box-sizing:border-box}
html body .hol-mgr-card input:focus{outline:2px solid #c30010;outline-offset:1px;border-color:#c30010!important}
html body .hol-mgr-card .cnt{justify-self:end;color:#9A9DA4;font-size:12px;font-weight:600}
html body .hol-mgr-card .err{color:#c30010;font-size:13px;min-height:1em;font-weight:700}
html body .hol-mgr-card .acts{display:flex;gap:10px;justify-content:flex-end}
html body .hol-mgr-card .acts button{min-height:46px!important;padding:0 18px!important;border-radius:12px!important;font-size:15px!important;font-weight:800!important;width:auto!important;margin:0!important}
html body .hol-mgr-card .acts .go{background:#b3262f!important;color:#fff!important;border:0!important}
html body .hol-mgr-card .acts .no{background:#fff!important;color:#20232A!important;border:1px solid #DADDE2!important}
@media (max-width:600px){html body .hol-mgr-ov{align-items:flex-end;padding:12px 12px calc(env(safe-area-inset-bottom) + 12px)}html body .hol-mgr-card{border-radius:24px;padding:24px 20px 18px}html body .hol-mgr-card .acts button{flex:1}}`;
 document.head.appendChild(s);
}

function ask(cur,done,opts={}){
 css();
 document.querySelector(".hol-mgr-ov")?.remove();
 const ov=document.createElement("div");ov.className="hol-mgr-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","holMgrTitle");
 ov.innerHTML=`<form class="hol-mgr-card" novalidate>
  <small class="eb">${opts.rename?"MANAGER":"STEP 0 · MANAGER"}</small>
  <h2 id="holMgrTitle">${opts.rename?"감독명 바꾸기":"감독명을 정해 주세요"}</h2>
  <p>${opts.rename?"코칭스태프·기사·인터뷰에 나오는 이름이에요.":"이 구단을 이끌 감독은 바로 당신이에요. 코칭스태프·기사·인터뷰에 이 이름이 나와요."}</p>
  <label>감독명 (닉네임)<input id="holMgrInput" maxlength="${MAX}" autocomplete="off" spellcheck="false" placeholder="예: 꼬마"><span class="cnt"><b>0</b>/${MAX}</span></label>
  <div class="err" aria-live="polite"></div>
  <div class="acts"><button type="button" class="no">${opts.rename?"취소":"뒤로"}</button><button type="submit" class="go">${opts.rename?"저장":"다음 →"}</button></div>
 </form>`;
 document.body.appendChild(ov);
 const f=ov.querySelector("form"),inp=ov.querySelector("input"),cnt=ov.querySelector(".cnt b"),err=ov.querySelector(".err");
 inp.value=clean(cur);cnt.textContent=inp.value.length;
 inp.oninput=()=>{cnt.textContent=inp.value.length;err.textContent=""};
 const close=()=>{ov.remove();document.removeEventListener("keydown",esc,true)};
 const esc=e=>{if(e.key==="Escape"){e.preventDefault();close()}else if(e.key===" "&&e.target===inp){e.stopPropagation()}};
 document.addEventListener("keydown",esc,true);
 ov.querySelector(".no").onclick=close;
 f.onsubmit=e=>{e.preventDefault();const v=clean(inp.value);if(v.length<2){err.textContent="2글자 이상 입력해 주세요.";inp.focus();return}close();done(v)};
 setTimeout(()=>{inp.focus();inp.select()},30);
}
window.holAskManagerName=ask;

// 새 커리어: 구단 창단·팀 선택 전에 감독명부터
document.addEventListener("click",e=>{
 const b=e.target?.closest?.("#newCareer");if(!b||passing)return;
 e.preventDefault();e.stopImmediatePropagation();
 let saved="";try{saved=localStorage.getItem(KEY)||""}catch(_){}
 ask(saved,name=>{
  pending=name;try{oldState=typeof state!=="undefined"?state:null}catch(_){oldState=null}try{localStorage.setItem(KEY,name)}catch(_){}
  passing=true;try{b.click()}finally{passing=false}
 });
},true);
// 이어하기를 누르면 새 커리어용 이름은 버린다
document.addEventListener("click",e=>{if(e.target?.closest?.("#continueCareer"))pending=null},true);

function apply(){
 try{
  if(typeof state==="undefined"||!state||!Array.isArray(state.roster))return;
  if(pending&&state!==oldState){state.managerName=pending;pending=null;if(typeof save==="function")save()}
 }catch(e){}
}
if(typeof renderDashboard==="function"){const base=renderDashboard;renderDashboard=function(){apply();const r=base.apply(this,arguments);try{paintHome()}catch(e){}return r}}
// 홈 팀 프로필: "LCK · 2027 SEASON" 아래에 감독명
function paintHome(){
 const meta=document.getElementById("dashLeague");if(!meta)return;
 let el=document.getElementById("holMgrMeta");const n=(typeof state!=="undefined"&&state?.managerName)||"";
 if(!n){el?.remove();return}
 if(!el){el=document.createElement("div");el.id="holMgrMeta";el.className="club-meta hol-mgr-meta";meta.insertAdjacentElement("afterend",el)}
 el.textContent=`감독 ${n}`;
}
window.holManagerName=()=>{try{return state?.managerName||""}catch(e){return ""}};
})();
