// 선수 검색, 프로필과 레이더 차트
function renderOverview() {
  let avg = players.length ? players.reduce((a, p) => a + p.score, 0) / players.length : 0;
  let wr = players.reduce((a, p) => a + p.wins, 0),
    games = players.reduce((a, p) => a + p.wins + p.losses, 0);
  $("overview").innerHTML = [
    ["등록 선수", players.length + "명"],
    ["평균 평가 점수", avg.toFixed(1)],
    ["누적 경기", matches.length + "경기"],
    ["전체 승률", games ? Math.round((wr / games) * 100) + "%" : "-"],
  ]
    .map((x) => `<div class="stat-card"><small>${x[0]}</small><strong>${x[1]}</strong></div>`)
    .join("");
}
function renderPlayers() {
  refreshScores();
  let q = $("search").value.toLowerCase(),
    r = $("roleFilter").value,
    t = $("tierFilter").value;
  let arr = players
    .filter(
      (p) =>
        (p.name + " " + p.game).toLowerCase().includes(q) &&
        (!r || p.role === r) &&
        (!t || tier(p.score) === t),
    )
    .sort((a, b) => b.score - a.score);
  $("countLabel").textContent = arr.length + "명";
  $("playerList").innerHTML = arr.length
    ? arr
        .map(
          (p) =>
            `<div class="player-row ${selectedId === p.id ? "selected" : ""}" onclick="selectPlayer(${p.id})"><div><b>${esc(p.name)}</b><small>${esc(p.game || "게임 닉네임 미등록")}</small></div><div><span class="tier ${tier(p.score)}">${tier(p.score)}</span></div><div class="hide-mobile">${p.role}</div><div><b>${p.score.toFixed(1)}</b><small>평가 점수</small></div><div>›</div></div>`,
        )
        .join("")
    : `<div class="empty">조건에 맞는 선수가 없습니다.</div>`;
  renderOverview();
  if (selectedId && !players.some((p) => p.id === selectedId)) selectedId = players[0]?.id ?? null;
  renderProfile();
}
function selectPlayer(id) {
  selectedId = id;
  renderPlayers();
}
function radar(p) {
  let keys = Object.keys(metricNames),
    cx = 150,
    cy = 130,
    R = 91;
  let pts = (scale) =>
    keys.map((k, i) => {
      let a = -Math.PI / 2 + (i * 2 * Math.PI) / 6;
      return [cx + Math.cos(a) * R * scale, cy + Math.sin(a) * R * scale];
    });
  let poly = pts(1)
    .map((x) => x.join(","))
    .join(" ");
  let data = keys
    .map((k, i) => {
      let a = -Math.PI / 2 + (i * 2 * Math.PI) / 6,
        v = (p.metrics[k] || 0) / 10;
      return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v].join(",");
    })
    .join(" ");
  return `<svg class="radar" viewBox="0 0 300 260">${[0.25, 0.5, 0.75, 1]
    .map(
      (s) =>
        `<polygon points="${pts(s)
          .map((x) => x.join(","))
          .join(" ")}" fill="none" stroke="#555" stroke-width="1"/>`,
    )
    .join("")}${keys
    .map((k, i) => {
      let a = -Math.PI / 2 + (i * 2 * Math.PI) / 6;
      return `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * R}" y2="${cy + Math.sin(a) * R}" stroke="#555"/><text x="${cx + Math.cos(a) * 112}" y="${cy + Math.sin(a) * 112 + 4}" fill="#aeb4b7" font-size="10" text-anchor="middle">${metricLabel(p.role, k)}</text>`;
    })
    .join("")}<polygon points="${data}" fill="#e9873b55" stroke="#ef8b43" stroke-width="2"/>${keys
    .map((k, i) => {
      let a = -Math.PI / 2 + (i * 2 * Math.PI) / 6;
      return `<circle cx="${cx + (Math.cos(a) * R * (p.metrics[k] || 0)) / 10}" cy="${cy + (Math.sin(a) * R * (p.metrics[k] || 0)) / 10}" r="3" fill="#f2a05e"/>`;
    })
    .join("")}</svg>`;
}
function renderProfile() {
  let p = players.find((x) => x.id === selectedId);
  if (!p) {
    $("profile").innerHTML = '<div class="empty">선수를 선택하면 상세 프로필이 표시됩니다.</div>';
    return;
  }
  let total = p.wins + p.losses,
    wr = total ? Math.round((p.wins / total) * 100) : 0;
  let chips = (a) =>
    (a || []).map((x) => `<span class="profile-pill">${esc(x)}</span>`).join("") ||
    '<span class="muted">등록된 정보 없음</span>';
  $("profile").innerHTML =
    `<div class="profile-top"><div class="avatar">${p.avatar ? `<img src="${esc(p.avatar)}" style="width:100%;height:100%;object-fit:cover;border-radius:50%" onerror="this.remove()">` : "♟"}</div><div><div class="player-name">${esc(p.name)} <span class="tier ${tier(p.score)}">${tier(p.score)}</span></div><div class="muted">${p.role}${p.subRole ? " · " + esc(p.subRole) : ""} · ${esc(p.game || "게임 닉네임 미등록")}</div><div class="chips" style="margin-top:6px"><span class="chip">${esc(p.rank || "랭크 미등록")}</span><span class="chip">${esc(p.style || "밸런스형")}</span></div></div></div><div class="score-big">${p.score.toFixed(1)} <small>/ 100점</small></div><div class="muted" style="font-size:12px">주 포지션(${esc(p.role)}) 기준 평가 · 부 포지션 점수는 아래에서 별도 확인</div><div class="radar-wrap">${radar(p)}</div><div class="metric-list">${Object.keys(
      metricNames,
    )
      .map(
        (k) =>
          `<div class="metric"><span>${metricLabel(p.role, k)}</span><strong>${p.metrics[k]}<small style="font-size:11px;color:#92999e"> / 10</small></strong></div>`,
      )
      .join(
        "",
      )}</div><div class="profile-section"><h3>경기 성적</h3><div class="two-col"><div class="metric"><span>승률</span><strong>${total ? wr + "%" : "-"}</strong></div><div class="metric"><span>전적</span><strong>${p.wins}승 ${p.losses}패</strong></div></div></div><div class="profile-section"><h3>선수 소개</h3><div class="profile-highlight"><div class="profile-value">${esc(p.tagline || p.archetype || "소개 문구가 등록되지 않았습니다.")}</div>${p.archetype ? `<div class="muted" style="font-size:11px;margin-top:5px">${esc(p.archetype)}</div>` : ""}</div>${p.bio ? `<p class="profile-copy">${esc(p.bio)}</p>` : '<p class="muted" style="font-size:12px">상세 소개가 등록되지 않았습니다.</p>'}</div><div class="profile-section"><h3>포지션별 정보 및 평가</h3>${[
      p.role,
      p.subRole,
    ]
      .filter(Boolean)
      .map((r, i) => {
        let d = ensureRoleData(p)[r],
          score =
            (() => {
              let w = weights[r] || weights.미드;
              return Object.keys(metricNames).reduce(
                (a, k) => a + (+d.metrics[k] || 0) * (+w[k] || 0),
                0,
              );
            })() / 10;
        return `<div class="panel panel-pad" style="margin:10px 0"><div class="panel-title">${i === 0 ? "주 포지션" : "부 포지션"} · ${esc(r)} <span class="tier ${tier(score)}">${tier(score)}</span></div><div class="muted" style="margin-bottom:8px">${score.toFixed(1)} / 100점 · ${esc(d.style || "밸런스형")}</div><div class="metric-list">${Object.keys(
          metricNames,
        )
          .map(
            (k) =>
              `<div class="metric"><span>${metricLabel(r, k)}</span><strong>${+d.metrics[k] || 0}<small style="font-size:11px;color:#92999e"> / 10</small></strong></div>`,
          )
          .join(
            "",
          )}</div><div style="margin-top:10px"><b style="font-size:12px">주력 챔피언</b><div class="chips" style="margin-top:5px">${(d.champions || []).map((c) => `<span class="chip">${esc(c)}</span>`).join("") || '<span class="muted">등록된 챔피언 없음</span>'}</div></div>${d.bio ? `<p class="profile-copy">${esc(d.bio)}</p>` : ""}</div>`;
      })
      .join(
        "",
      )}</div><div class="profile-section"><h3>주요 강점</h3><div>${chips(p.strengths)}</div></div><div class="profile-section"><h3>보완할 점</h3><div>${chips(p.weaknesses)}</div></div><div class="profile-section" style="margin-top:18px;border-top:1px solid var(--line);padding-top:15px"><h3>커뮤니티 피드백 <span id="feedbackCount" class="muted">· ${(feedback[p.id] || []).length}개</span></h3><div class="notice">함께 플레이한 사람들의 평가와 의견을 남겨주세요. 구체적인 경기 상황을 바탕으로 작성해 주세요.</div><div class="form-grid"><div class="field"><label>작성자 닉네임</label><input id="feedbackAuthor" maxlength="24" placeholder="내전 닉네임"></div><div class="field"><label>종합 평가</label><select id="feedbackRating"><option value="5">★★★★★ · 매우 좋음</option><option value="4">★★★★☆ · 좋음</option><option value="3">★★★☆☆ · 보통</option><option value="2">★★☆☆☆ · 아쉬움</option><option value="1">★☆☆☆☆ · 개선 필요</option></select></div></div><div class="field"><label>피드백 내용</label><textarea id="feedbackText" maxlength="500" placeholder="장점, 개선점, 구체적인 경기 상황을 적어주세요. (최대 500자)"></textarea></div><div class="actions"><button class="primary" onclick="addFeedback(${p.id})">평가 등록</button></div><div id="feedbackList">${renderFeedback(p.id)}</div></div>${window.arenaCloud?.isAdmin() ? `<button class="ghost" style="margin-top:18px" onclick="openPlayer(${p.id})">프로필 수정</button>` : ""}`;
}
