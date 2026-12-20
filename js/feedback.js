// 피드백 표시와 등록
function renderFeedback(playerId) {
  let list = feedback[playerId] || [];
  if (!list.length)
    return '<div class="empty">아직 등록된 피드백이 없습니다. 첫 평가를 남겨보세요.</div>';
  let avg = list.reduce((a, x) => a + (+x.rating || 0), 0) / list.length;
  return (
    `<div class="metric" style="margin:10px 0"><span>커뮤니티 평균 평가</span><strong>${avg.toFixed(1)} / 5 <small style="font-size:11px;color:var(--muted)">· ${list.length}개 평가</small></strong></div>` +
    list
      .slice()
      .reverse()
      .map(
        (f) =>
          `<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${esc(f.author)}</b><span style="color:var(--gold)">${"★".repeat(f.rating)}${"☆".repeat(5 - f.rating)}</span></div><div class="muted" style="font-size:11px;margin:3px 0 7px">${esc(f.date || "날짜 미상")}</div><div style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(f.text)}</div></div>`,
      )
      .join("")
  );
}
async function addFeedback(playerId) {
  let author = $("feedbackAuthor")?.value.trim(),
    body = $("feedbackText")?.value.trim(),
    rating = +$("feedbackRating")?.value || 0;
  if (!author) return alert("작성자 닉네임을 입력해 주세요.");
  if (!body) return alert("피드백 내용을 입력해 주세요.");
  if (!window.arenaCloud) return alert("온라인 연결을 준비 중입니다. 잠시 후 다시 시도해 주세요.");
  try {
    await window.arenaCloud.submitFeedback({
      playerId: String(playerId),
      author,
      rating,
      text: body,
      date: new Date().toLocaleString("ko-KR"),
    });
    if (selectedId === playerId && $("feedbackText")?.value.trim() === body) $("feedbackText").value = "";
    alert("피드백을 등록했습니다.");
  } catch (e) {
    alert("피드백 등록 실패: " + e.message);
  }
}
