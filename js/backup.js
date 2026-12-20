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
function validateBackup(data) {
  function check(valid) {
    if (!valid) throw Error("백업 데이터 형식이 올바르지 않습니다.");
  }
  const record = (value) => value && typeof value === "object" && !Array.isArray(value);
  const validId = (id) => Number.isSafeInteger(id) && id > 0;
  const text = (value) => typeof value === "string";
  const role = (value) => text(value) && Object.hasOwn(defaultWeights, value);
  function checkRows(rows) {
    check(Array.isArray(rows) && rows.every((row) => record(row) && validId(row.id)));
    check(new Set(rows.map((row) => row.id)).size === rows.length);
  }
  function checkMetrics(metrics, max) {
    check(record(metrics));
    for (const key of Object.keys(metricNames)) {
      const value = metrics[key];
      check(Number.isFinite(value) && value >= 0 && value <= max);
    }
  }
  function checkProfile(profile) {
    check(record(profile));
    checkMetrics(profile.metrics, 10);
    for (const key of ["champions", "strengths", "weaknesses"]) {
      const list = profile[key] ?? [];
      check(Array.isArray(list) && list.every(text));
    }
    for (const key of ["style", "bio", "game", "avatar", "rank", "tagline", "archetype"])
      check(profile[key] == null || text(profile[key]));
  }

  check(record(data));
  checkRows(data.players);
  checkRows(data.matches);
  for (const p of data.players) {
    check(text(p.name) && p.name.trim() && role(p.role) && (!p.subRole || role(p.subRole)));
    check([p.wins, p.losses].every((n) => Number.isSafeInteger(n) && n >= 0));
    checkProfile(p);
    check(record(p.roleData ?? {}));
    for (const [key, profile] of Object.entries(p.roleData ?? {})) {
      check(role(key));
      checkProfile(profile);
    }
    ensureRoleData(p);
  }
  for (const match of data.matches) {
    check(["blue", "red"].includes(match.winner));
    check([match.blue, match.red].every((team) => Array.isArray(team) && team.length && team.every(validId)));
    const ids = [...match.blue, ...match.red];
    check(new Set(ids).size === ids.length);
    check(text(match.date) && text(match.note ?? ""));
  }
  data.weights ??= structuredClone(defaultWeights);
  check(record(data.weights) && Object.keys(data.weights).every(role));
  for (const key of Object.keys(defaultWeights)) {
    checkMetrics(data.weights[key], 100);
    const sum = Object.keys(metricNames).reduce((total, k) => total + data.weights[key][k], 0);
    check(Math.abs(sum - 100) < 0.001);
  }
  data.tiers ??= structuredClone(tiers);
  const { S, A, B, C } = data.tiers;
  check([S, A, B, C].every(Number.isFinite) && 100 >= S && S > A && A > B && B > C && C >= 0);
  data.tierLists ??= [];
  checkRows(data.tierLists);
  for (const list of data.tierLists) {
    check(text(list.name) && record(list.entries));
    for (const [key, rank] of Object.entries(list.entries))
      check(String(+key) === key && validId(+key) && ["S", "A", "B", "C", "D"].includes(rank));
  }
  if (data.feedback !== undefined) {
    check(record(data.feedback));
    for (const [key, items] of Object.entries(data.feedback)) {
      check(validId(+key) && String(+key) === key && Array.isArray(items));
      for (const item of items) {
        check(record(item) && text(item.author) && text(item.text) && text(item.date ?? ""));
        check(Number.isInteger(item.rating) && item.rating >= 1 && item.rating <= 5);
        item.playerId = key;
      }
    }
  }
  return data;
}

let restoring = false;
async function restoreData(data) {
  if (restoring || !requireAdmin()) return;
  const { players, matches, weights, tiers, tierLists, feedback: restored } = data;
  const main = { players, matches, weights, tiers, tierLists };
  const scope = restored ? "공식 데이터와 온라인 피드백 전체" : "공식 데이터";
  if (!confirm(scope + "를 교체합니다. 계속할까요?")) return;
  restoring = true;
  try {
    await window.arenaCloud.saveMain(main, restored && Object.values(restored).flat());
    chosen.clear();
    $("teamResult").innerHTML = "";
    window.arenaApplyMainData(main);
    alert("데이터를 복원했습니다.");
  } catch (error) {
    alert("복원 오류: " + error.message);
  } finally {
    restoring = false;
  }
}

async function importData(event) {
  if (!requireAdmin()) return;
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  try {
    const data = validateBackup(JSON.parse(await file.text()));
    await restoreData(data);
  } catch (error) {
    alert("백업 파일을 읽을 수 없습니다. " + error.message);
  }
}

function resetData() {
  return restoreData({
    players: structuredClone(defaultPlayers),
    matches: [],
    weights: structuredClone(defaultWeights),
    tiers: { S: 90, A: 80, B: 70, C: 60 },
    feedback: {},
    tierLists: [],
  });
}
