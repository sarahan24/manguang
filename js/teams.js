// 참가자 선택과 팀 자동 편성
let chosen = new Set();
function renderTeamPool() {
  $("teamPool").innerHTML =
    players
      .map(
        (p) =>
          `<label class="chip" style="cursor:pointer"><input type="checkbox" ${chosen.has(p.id) ? "checked" : ""} onchange="toggleChosen(${p.id},this.checked)"> ${esc(p.name)} · ${p.score.toFixed(0)}</label>`,
      )
      .join("") || "선수가 없습니다.";
}
function toggleChosen(id, v) {
  v ? chosen.add(id) : chosen.delete(id);
}
function autoBalance() {
  let list = players.filter((p) => chosen.has(p.id));
  if (list.length < 2) return alert("최소 2명의 참가자를 선택해 주세요.");
  if (list.length > 10) return alert("한 팀당 최대 5명, 총 10명까지 구성할 수 있습니다.");
  let a = [],
    b = [];
  if ($("teamMode").value === "random") {
    list.sort(() => Math.random() - 0.5);
    list.forEach((p, i) => (i % 2 ? a : b).push(p));
  } else {
    list.sort((x, y) => y.score - x.score);
    const limit = Math.ceil(list.length / 2);
    list.forEach((p) => {
      let sa = a.reduce((s, x) => s + x.score, 0),
        sb = b.reduce((s, x) => s + x.score, 0);
      if (b.length === limit || (a.length < limit && sa <= sb)) a.push(p);
      else b.push(p);
    });
  }
  renderTeams(a, b);
}
function renderTeams(a, b) {
  let avg = (x) => (x.length ? (x.reduce((s, p) => s + p.score, 0) / x.length).toFixed(1) : "0.0");
  $("teamResult").innerHTML = [
    ["블루팀", a],
    ["레드팀", b],
  ]
    .map(
      ([name, arr]) =>
        `<div class="team-box"><h3>${name} <span class="muted">${avg(arr)}점 평균</span></h3>${arr.map((p) => `<div class="team-member"><span>${esc(p.name)} <small class="muted">${p.role}</small></span><b>${p.score.toFixed(1)}</b></div>`).join("")}</div>`,
    )
    .join("");
}
