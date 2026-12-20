// 메뉴 연결과 초기 화면 표시
document
  .querySelectorAll("nav button")
  .forEach((b) => (b.onclick = () => switchTab(b.dataset.tab)));
refreshScores();
persist();
renderPlayers();
renderAdmin();
renderMatches();
renderTierListUI();
