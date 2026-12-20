// 포지션별 점수와 티어 계산
function ensureRoleData(p) {
  if (p.subRole === p.role) p.subRole = "";
  p.roleData = p.roleData || {};
  [p.role, p.subRole].filter(Boolean).forEach((r, i) => {
    if (!p.roleData[r])
      p.roleData[r] = {
        metrics:
          i === 0
            ? structuredClone(p.metrics) || { lane: 5, fight: 5, pool: 5, macro: 5, vision: 5, comms: 5 }
            : { lane: 5, fight: 5, pool: 5, macro: 5, vision: 5, comms: 5 },
        champions: i === 0 ? p.champions || [] : [],
        style: i === 0 ? p.style || "밸런스형" : "밸런스형",
        bio: i === 0 ? p.bio || "" : "",
      };
  });
  p.metrics = p.roleData[p.role].metrics;
  p.champions = p.roleData[p.role].champions;
  p.style = p.roleData[p.role].style;
  p.bio = p.roleData[p.role].bio;
  return p.roleData;
}
players.forEach(ensureRoleData);
function calc(p) {
  let d = ensureRoleData(p)[p.role],
    w = weights[p.role] || weights.미드;
  let total = Object.keys(metricNames).reduce((s, k) => s + (+d.metrics[k] || 0) * (+w[k] || 0), 0);
  return Math.round((total / 10) * 10) / 10;
}
function tier(score) {
  return score >= tiers.S
    ? "S"
    : score >= tiers.A
      ? "A"
      : score >= tiers.B
        ? "B"
        : score >= tiers.C
          ? "C"
          : "D";
}
function refreshScores() {
  players.forEach((p) => (p.score = calc(p)));
}
