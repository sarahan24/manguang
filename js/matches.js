// 경기 기록과 통계
function openMatch() {
  if (!requireAdmin()) return;
  let opts = players
    .map((p) => `<option value="${p.id}">${esc(p.name)} (${p.role})</option>`)
    .join("");
  $("mBlue").innerHTML = opts;
  $("mRed").innerHTML = opts;
  const now = new Date();
  $("mDate").value = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 10);
  $("mNote").value = "";
  openModal("matchModal");
}
function selectedValues(id) {
  return [...$(id).selectedOptions].map((o) => +o.value);
}
function saveMatch() {
  if (!requireAdmin()) return;
  let blue = selectedValues("mBlue"),
    red = selectedValues("mRed");
  if (!blue.length || !red.length) return alert("양 팀에 선수를 한 명 이상 선택해 주세요.");
  if (blue.some((x) => red.includes(x)))
    return alert("한 선수가 양 팀에 중복으로 들어갈 수 없습니다.");
  let winner = $("mWinner").value;
  matches.unshift({
    id: Date.now(),
    date: $("mDate").value,
    note: $("mNote").value,
    blue,
    red,
    winner,
  });
  blue.forEach((id) => {
    let p = players.find((x) => x.id === id);
    p[winner === "blue" ? "wins" : "losses"]++;
  });
  red.forEach((id) => {
    let p = players.find((x) => x.id === id);
    p[winner === "red" ? "wins" : "losses"]++;
  });
  persist();
  closeModal("matchModal");
  renderPlayers();
  renderMatches();
}
function renderMatches() {
  let total = matches.length,
    w = matches.filter((m) => m.winner === "blue").length;
  $("matchStats").innerHTML = [
    ["등록 경기", total + "경기"],
    ["블루팀 승리", w + "회"],
    ["레드팀 승리", total - w + "회"],
    ["참가 선수", players.length + "명"],
  ]
    .map((x) => `<div class="stat-card"><small>${x[0]}</small><strong>${x[1]}</strong></div>`)
    .join("");
  $("matchList").innerHTML = matches.length
    ? `<table class="table"><thead><tr><th>날짜</th><th>블루팀</th><th>레드팀</th><th>승리</th><th>메모</th><th></th></tr></thead><tbody>${matches.map((m) => `<tr><td>${esc(m.date)}</td><td>${m.blue.map((id) => esc(players.find((p) => p.id === id)?.name || "삭제된 선수")).join(", ")}</td><td>${m.red.map((id) => esc(players.find((p) => p.id === id)?.name || "삭제된 선수")).join(", ")}</td><td><b style="color:var(--green)">${m.winner === "blue" ? "블루팀" : "레드팀"}</b></td><td>${esc(m.note)}</td><td>${window.arenaCloud?.isAdmin() ? `<button class="small-btn danger" onclick="deleteMatch(${m.id})">삭제</button>` : ""}</td></tr>`).join("")}</tbody></table>`
    : '<div class="empty">아직 기록된 경기가 없습니다.</div>';
}
function deleteMatch(id) {
  if (!requireAdmin()) return;
  let m = matches.find((x) => x.id === id);
  if (!m || !confirm("경기 기록을 삭제하고 전적에 반영된 승패도 되돌릴까요?")) return;
  m.blue.forEach((id) => {
    let p = players.find((x) => x.id === id);
    if (p)
      p[m.winner === "blue" ? "wins" : "losses"] = Math.max(
        0,
        p[m.winner === "blue" ? "wins" : "losses"] - 1,
      );
  });
  m.red.forEach((id) => {
    let p = players.find((x) => x.id === id);
    if (p)
      p[m.winner === "red" ? "wins" : "losses"] = Math.max(
        0,
        p[m.winner === "red" ? "wins" : "losses"] - 1,
      );
  });
  matches = matches.filter((x) => x.id !== id);
  persist();
  renderMatches();
  renderPlayers();
}
