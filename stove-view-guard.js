/* 스토브리그 화면 가드: 스토브리그는 항상 홈(대시보드) 안의 '선수 영입 시장'으로 보여 준다.
   예전 전용 화면(#stove)이 그대로 뜨면(시즌 넘김 중 오류 → catch에서 show("stove") 등)
   룰렛 주전 카드 사진이 화면 높이만큼 커지고 '다음 시즌 시작' 버튼이 카드 위에 겹쳤다. */
(()=>{
 if(typeof show!=="function")return;
 const base=show;
 show=function(id,...rest){
  if(id==="stove"&&state&&typeof holSetStoveDashboard==="function"&&document.getElementById("stoveHomeMount")){
   try{state.stoveActive=true;base.call(this,"dashboard",...rest);try{renderDashboard()}catch(e){console.error("스토브리그 홈 렌더 오류",e)}holSetStoveDashboard();return}
   catch(e){console.error("스토브리그 홈 화면 전환 오류",e)}
  }
  return base.call(this,id,...rest);
 };
})();
