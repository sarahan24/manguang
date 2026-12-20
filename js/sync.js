// 온라인 데이터 반영과 업로드
window.arenaGetMainData = () => ({ players, matches, weights, tiers, tierLists });
window.arenaApplyMainData = (d) => {
  if (!d) return;
  players = Array.isArray(d.players) ? d.players : [];
  matches = Array.isArray(d.matches) ? d.matches : [];
  weights = d.weights || structuredClone(defaultWeights);
  tiers = d.tiers || { S: 90, A: 80, B: 70, C: 60 };
  tierLists = Array.isArray(d.tierLists) ? d.tierLists : [];
  players.forEach(ensureRoleData);
  selectedId = players[0]?.id ?? null;
  persistLocalOnly();
  renderPlayers();
  renderMatches();
  renderTierListUI();
  renderAdmin();
};
window.arenaApplyFeedback = (items) => {
  feedback = {};
  items.forEach((x) => {
    let k = String(x.playerId);
    (feedback[k] = feedback[k] || []).push(x);
  });
  localStorage.setItem("arena_feedback", JSON.stringify(feedback));
  if (selectedId != null && $("feedbackList")) {
    $("feedbackList").innerHTML = renderFeedback(selectedId);
    $("feedbackCount").textContent = "· " + (feedback[selectedId]?.length || 0) + "개";
  }
};
async function uploadLocalDataToCloud() {
  if (!requireAdmin()) return;
  if (
    !confirm(
      "현재 이 브라우저의 선수·경기·평가·티어리스트 데이터를 온라인 데이터로 업로드할까요? 이미 온라인 데이터가 있다면 덮어쓰게 됩니다. 먼저 JSON 백업을 권장합니다.",
    )
  )
    return;
  try {
    await window.arenaCloud.saveMain(window.arenaGetMainData());
    alert("온라인 데이터 업로드 완료!");
  } catch (e) {
    alert("온라인 데이터 업로드 실패: " + e.message);
  }
}
