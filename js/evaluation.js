// 선수 평가, 티어 기준과 가중치 설정
function renderAdmin() {
  let sel = $("adminPlayer");
  let old = sel.value;
  sel.innerHTML = players
    .map((p) => `<option value="${p.id}">${esc(p.name)} (${p.role})</option>`)
    .join("");
  if (players.some((p) => String(p.id) === old)) sel.value = old;
  else if (selectedId) sel.value = selectedId;
  loadAdminPlayer();
  $("tierSettings").innerHTML = Object.keys(tiers)
    .map(
      (k) =>
        `<div class="field"><label>${k} 티어 최소 점수</label><input type="number" min="0" max="100" id="tier_${k}" value="${tiers[k]}"></div>`,
    )
    .join("");
  $("weights").innerHTML = Object.keys(weights)
    .map(
      (role) =>
        `<div style="padding:12px 0;border-bottom:1px solid var(--line)"><b>${role}</b><div class="form-grid" style="margin-top:9px">${Object.keys(
          metricNames,
        )
          .map(
            (k) =>
              `<div class="field"><label>${metricLabel(role, k)} (%)</label><input type="number" min="0" max="100" id="w_${role}_${k}" value="${weights[role][k]}"></div>`,
          )
          .join("")}</div></div>`,
    )
    .join("");
}
function loadAdminPlayer() {
  let p = players.find((x) => x.id === +$("adminPlayer").value);
  if (!p) {
    $("adminForm").innerHTML = '<div class="empty">등록된 선수가 없습니다.</div>';
    return;
  }
  ensureRoleData(p);
  let roles = [p.role, p.subRole].filter(Boolean);
  let active = $("adminRole")?.value;
  if (!roles.includes(active)) active = roles[0];
  $("adminForm").innerHTML =
    `<div class="field"><label>평가할 포지션</label><select id="adminRole" onchange="loadAdminPlayer()">${roles.map((r, i) => `<option value="${esc(r)}" ${r === active ? "selected" : ""}>${i === 0 ? "주 포지션" : "부 포지션"} · ${esc(r)}</option>`).join("")}</select></div>`;
  let d = p.roleData[active];
  $("adminForm").innerHTML +=
    `<div class="field"><label>플레이 스타일</label><select id="aStyle">${["밸런스형", "공격형", "성장형", "운영형", "교전형", "지원형", "변칙형"].map((x) => `<option ${d.style === x ? "selected" : ""}>${x}</option>`).join("")}</select></div><div class="field"><label>해당 포지션 주력 챔피언 (쉼표로 구분)</label><input id="aChampions" value="${esc((d.champions || []).join(", "))}"></div><div class="field"><label>평가 메모</label><textarea id="aBio">${esc(d.bio || "")}</textarea></div><div class="form-grid">${Object.keys(
      metricNames,
    )
      .map(
        (k) =>
          `<div class="field"><label>${metricLabel(active, k)} (0~10)</label><input type="number" min="0" max="10" step=".5" id="a_${k}" value="${+d.metrics[k] || 0}"></div>`,
      )
      .join(
        "",
      )}</div><div class="notice">${active} 포지션 평가 점수: <b>${(Object.keys(metricNames).reduce((a, k) => a + (+d.metrics[k] || 0) * (+(weights[active] || weights.미드)[k] || 0), 0) / 10).toFixed(1)}점</b></div><div class="actions"><button class="primary" onclick="saveEvaluation()">${active} 평가 저장</button></div>`;
}
function saveEvaluation() {
  if (!requireAdmin()) return;
  let p = players.find((x) => x.id === +$("adminPlayer").value);
  if (!p) return;
  ensureRoleData(p);
  let role = $("adminRole").value,
    d = p.roleData[role];
  Object.keys(metricNames).forEach(
    (k) => (d.metrics[k] = Math.max(0, Math.min(10, +$("a_" + k).value || 0))),
  );
  d.champions = $("aChampions")
    .value.split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  d.style = $("aStyle").value;
  d.bio = $("aBio").value;
  if (role === p.role) {
    p.metrics = d.metrics;
    p.champions = d.champions;
    p.style = d.style;
    p.bio = d.bio;
  }
  persist();
  renderAdmin();
  renderPlayers();
  alert(role + " 포지션 평가를 저장했습니다.");
}
function saveTierSettings() {
  if (!requireAdmin()) return;
  let vals = {};
  Object.keys(tiers).forEach(
    (k) => (vals[k] = Math.max(0, Math.min(100, +$("tier_" + k).value || 0))),
  );
  if (!(vals.S > vals.A && vals.A > vals.B && vals.B > vals.C)) {
    alert("티어 기준은 S > A > B > C 순서여야 합니다.");
    return;
  }
  tiers = vals;
  persist();
  renderAdmin();
  renderPlayers();
}
function saveWeights() {
  if (!requireAdmin()) return;
  let next = {};
  Object.keys(weights).forEach((r) => {
    next[r] = {};
    Object.keys(metricNames).forEach(
      (k) => (next[r][k] = Math.max(0, +$("w_" + r + "_" + k).value || 0)),
    );
    let sum = Object.values(next[r]).reduce((a, b) => a + b, 0);
    if (sum === 0) {
      alert(r + " 가중치 합계가 0입니다.");
      throw Error("invalid weights");
    }
    Object.keys(next[r]).forEach((k) => (next[r][k] = (next[r][k] / sum) * 100));
  });
  weights = next;
  persist();
  renderAdmin();
  renderPlayers();
  alert("포지션별 가중치를 저장했습니다.");
}
