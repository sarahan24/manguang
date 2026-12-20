// 공유 상태와 저장
let players = load("arena_players", defaultPlayers),
  matches = load("arena_matches", []),
  weights = load("arena_weights", defaultWeights),
  tiers = load("arena_tiers", { S: 90, A: 80, B: 70, C: 60 }),
  feedback = load("arena_feedback", {}),
  tierLists = load("arena_tierlists", []),
  selectedId = players[0]?.id ?? null,
  editingId = null;
function load(k, d) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? structuredClone(d);
  } catch {
    return structuredClone(d);
  }
}
function persist() {
  persistLocalOnly();
  if (window.arenaCloud?.isAdmin())
    window.arenaCloud
      .saveMain(window.arenaGetMainData())
      .catch((e) => alert("온라인 저장 실패: " + e.message));
}
function persistLocalOnly() {
  localStorage.setItem("arena_tierlists", JSON.stringify(tierLists));
  localStorage.setItem("arena_players", JSON.stringify(players));
  localStorage.setItem("arena_matches", JSON.stringify(matches));
  localStorage.setItem("arena_weights", JSON.stringify(weights));
  localStorage.setItem("arena_tiers", JSON.stringify(tiers));
  localStorage.setItem("arena_feedback", JSON.stringify(feedback));
}
