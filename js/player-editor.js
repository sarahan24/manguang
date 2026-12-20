// 선수 등록, 수정과 삭제
function previewAvatarUrl() {
  let url = $("pAvatarUrl").value.trim();
  pendingAvatar = url;
  if (!url) {
    $("avatarPreview").textContent = "이미지의 직접 주소(URL)를 입력하면 미리보기가 표시됩니다.";
    return;
  }
  if (!/^https?:\/\//i.test(url)) {
    pendingAvatar = "";
    $("avatarPreview").textContent =
      "http:// 또는 https://로 시작하는 이미지 주소를 입력해 주세요.";
    return;
  }
  $("avatarPreview").innerHTML =
    `<img src="${esc(url)}" referrerpolicy="no-referrer" style="width:72px;height:72px;object-fit:cover;border-radius:10px" onerror="this.outerHTML='<span class=muted>이미지를 불러오지 못했습니다. 직접 이미지 주소인지 확인해 주세요.</span>'"> <span>이미지 미리보기</span>`;
}
function clearAvatar() {
  pendingAvatar = "";
  $("pAvatarUrl").value = "";
  $("avatarPreview").textContent = "프로필 이미지가 제거됩니다.";
}
function openPlayer(id) {
  if (!requireAdmin()) return;
  editingId = id ?? null;
  let p = players.find((x) => x.id === id);
  $("playerModalTitle").textContent = p ? "선수 프로필 수정" : "선수 프로필 등록";
  $("pName").value = p?.name || "";
  $("pRole").value = p?.role || "탑";
  $("pSubRole").value = p?.subRole || "";
  $("pGame").value = p?.game || "";
  $("pRank").value = p?.rank || "";
  $("pAvatarUrl").value = p?.avatar || "";
  pendingAvatar = p?.avatar || "";
  if (p?.avatar) previewAvatarUrl();
  else $("avatarPreview").textContent = "이미지의 직접 주소(URL)를 입력하면 미리보기가 표시됩니다.";
  $("pStyle").value = p?.style || "밸런스형";
  $("pArchetype").value = p?.archetype || "";
  $("pStrengths").value = (p?.strengths || []).join(", ");
  $("pWeaknesses").value = (p?.weaknesses || []).join(", ");
  $("pChampions").value = (p?.champions || []).join(", ");
  $("pTagline").value = p?.tagline || "";
  $("pBio").value = p?.bio || "";
  $("deletePlayerBtn").style.display = p ? "inline-block" : "none";
  openModal("playerModal");
}
function savePlayer() {
  if (!requireAdmin()) return;
  let name = $("pName").value.trim();
  if (!name) return alert("닉네임을 입력해 주세요.");
  if ($("pRole").value === $("pSubRole").value)
    return alert("주 포지션과 부 포지션을 다르게 선택해 주세요.");
  let avatarUrl = $("pAvatarUrl").value.trim();
  if (avatarUrl && !/^https?:\/\//i.test(avatarUrl))
    return alert("프로필 이미지 주소는 http:// 또는 https://로 시작해야 합니다.");
  pendingAvatar = avatarUrl;
  let p = players.find((x) => x.id === editingId);
  if (!p) {
    p = {
      id: Date.now(),
      wins: 0,
      losses: 0,
      metrics: { lane: 5, fight: 5, pool: 5, macro: 5, vision: 5, comms: 5 },
      champions: [],
    };
    players.push(p);
  }
  let split = (id) =>
    $(id)
      .value.split(",")
      .map((x) => x.trim())
      .filter(Boolean);
  Object.assign(p, {
    name,
    role: $("pRole").value,
    subRole: $("pSubRole").value,
    game: $("pGame").value.trim(),
    rank: $("pRank").value.trim(),
    avatar: pendingAvatar,
    style: $("pStyle").value,
    archetype: $("pArchetype").value.trim(),
    strengths: split("pStrengths"),
    weaknesses: split("pWeaknesses"),
    champions: split("pChampions"),
    tagline: $("pTagline").value.trim(),
    bio: $("pBio").value.trim(),
  });
  const { champions, style, bio } = p;
  const primary = ensureRoleData(p)[p.role];
  Object.assign(primary, { champions, style, bio });
  ensureRoleData(p);
  persist();
  selectedId = p.id;
  closeModal("playerModal");
  renderPlayers();
  renderAdmin();
}
function deletePlayer() {
  if (!requireAdmin()) return;
  if (!confirm("이 선수를 삭제할까요?")) return;
  players = players.filter((p) => p.id !== editingId);
  for (const list of tierLists) delete list.entries?.[editingId];
  chosen.delete(editingId);
  selectedId = players[0]?.id ?? null;
  persist();
  closeModal("playerModal");
  renderPlayers();
  renderAdmin();
}
