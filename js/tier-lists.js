// 주제별 티어리스트 관리
function createTierList() {
  if (!requireAdmin()) return;
  let name = prompt("티어리스트 주제를 입력해 주세요. 예: 오더 능력, 라인전, 한타 기여도");
  if (!name || !name.trim()) return;
  let item = { id: Date.now(), name: name.trim(), entries: {} };
  tierLists.push(item);
  persist();
  renderTierListUI();
  $("tierListSelect").value = String(item.id);
  renderTierList();
}
function currentTierList() {
  return tierLists.find((x) => String(x.id) === $("tierListSelect")?.value);
}
function renderTierListUI() {
  let sel = $("tierListSelect");
  if (!sel) return;
  let old = sel.value;
  sel.innerHTML = tierLists.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join("");
  if (tierLists.some((x) => String(x.id) === old)) sel.value = old;
  else if (tierLists[0]) sel.value = String(tierLists[0].id);
  renderTierList();
}
function renderTierList() {
  let board = $("tierListBoard"),
    list = currentTierList();
  if (!list) {
    board.innerHTML =
      '<div class="empty">아직 티어리스트가 없습니다. 먼저 주제를 만들어 주세요.</div>';
    return;
  }
  let levels = ["S", "A", "B", "C", "D"];
  board.innerHTML = `<div class="field"><label>선수 배치</label><div class="form-grid"><select id="tlPlayer">${players.map((p) => `<option value="${p.id}">${esc(p.name)} · ${esc(p.role)}</option>`).join("")}</select><select id="tlRank">${levels.map((x) => `<option>${x}</option>`).join("")}</select></div><div class="actions"><button class="primary" onclick="addTierEntry()">선수 추가</button></div></div>${levels
    .map(
      (rank) =>
        `<div class="team-box" style="margin:10px 0;min-height:90px;border-left:5px solid ${rank === "S" ? "#d7b36a" : rank === "A" ? "#7bbd75" : rank === "B" ? "#79add6" : rank === "C" ? "#b58bd4" : "#d47d7d"}"><h3>${rank} 티어</h3><div class="chips">${
          Object.entries(list.entries || {})
            .filter(([id, r]) => r === rank)
            .map(([id]) => {
              let p = players.find((x) => String(x.id) === id);
              return p
                ? `<span class="chip">${esc(p.name)} <button class="small-btn" onclick="removeTierEntry('${id}')">×</button></span>`
                : "";
            })
            .join("") || '<span class="muted">선수 없음</span>'
        }</div></div>`,
    )
    .join("")}`;
}
function addTierEntry() {
  if (!requireAdmin()) return;
  let l = currentTierList(),
    id = $("tlPlayer").value,
    rank = $("tlRank").value;
  if (!l || !id) return;
  l.entries = l.entries || {};
  l.entries[id] = rank;
  persist();
  renderTierList();
}
function removeTierEntry(id) {
  if (!requireAdmin()) return;
  let l = currentTierList();
  if (!l) return;
  delete l.entries[id];
  persist();
  renderTierList();
}
function renameTierList() {
  if (!requireAdmin()) return;
  let l = currentTierList();
  if (!l) return;
  let n = prompt("새 주제 이름", l.name);
  if (n && n.trim()) {
    l.name = n.trim();
    persist();
    renderTierListUI();
  }
}
function deleteTierList() {
  if (!requireAdmin()) return;
  let l = currentTierList();
  if (!l || !confirm(`'${l.name}' 티어리스트를 삭제할까요?`)) return;
  tierLists = tierLists.filter((x) => x.id !== l.id);
  persist();
  renderTierListUI();
}
