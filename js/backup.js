// 데이터 내보내기, 가져오기와 초기화
function exportData() {
  let data = { players, matches, weights, tiers, feedback, tierLists };
  let blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "arena-data-backup.json";
  a.click();
  URL.revokeObjectURL(a.href);
}
function importData(e) {
  if (!requireAdmin()) return;
  let f = e.target.files[0];
  if (!f) return;
  let reader = new FileReader();
  reader.onload = () => {
    try {
      let d = JSON.parse(reader.result);
      if (!Array.isArray(d.players) || !Array.isArray(d.matches)) throw Error();
      players = d.players;
      matches = d.matches;
      weights = d.weights || defaultWeights;
      tiers = d.tiers || tiers;
      feedback = d.feedback || {};
      tierLists = d.tierLists || [];
      persist();
      selectedId = players[0]?.id ?? null;
      renderPlayers();
      renderAdmin();
      renderMatches();
      alert("데이터를 복원했습니다.");
    } catch {
      alert("올바른 백업 파일이 아닙니다.");
    }
  };
  reader.readAsText(f);
}
function resetData() {
  if (!requireAdmin()) return;
  if (!confirm("현재 데이터를 초기 예시 데이터로 되돌릴까요?")) return;
  players = structuredClone(defaultPlayers);
  matches = [];
  weights = structuredClone(defaultWeights);
  tiers = { S: 90, A: 80, B: 70, C: 60 };
  feedback = {};
  tierLists = [];
  selectedId = players[0].id;
  persist();
  renderPlayers();
  renderAdmin();
  renderMatches();
}
