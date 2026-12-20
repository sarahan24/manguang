// 관리자 권한과 로그인 화면
function requireAdmin() {
  if (restoring) {
    alert("데이터 복원이 진행 중입니다.");
    return false;
  }
  if (window.arenaCloud?.isAdmin()) return true;
  alert("관리자 로그인 후 이용할 수 있습니다.");
  openModal("loginModal");
  return false;
}
function changeAdminKey() {
  alert("이제 관리자 키 대신 Firebase 이메일 로그인으로 관리합니다.");
}
function removeAdminKey() {
  alert("Firebase 관리자 계정으로 로그인 여부를 관리합니다.");
}
window.arenaSetAuthUI = (isAdmin, email) => {
  let st = $("authStatus"),
    out = $("logoutBtn");
  if (st) st.textContent = isAdmin ? `관리자 로그인: ${email}` : "로그아웃 상태";
  if (out) out.style.display = isAdmin ? "inline-block" : "none";
  ["addPlayerBtn", "addMatchBtn", "createTierBtn"].forEach((id) => {
    let el = $(id);
    if (el) el.style.display = isAdmin ? "inline-block" : "none";
  });
  if (!isAdmin && document.getElementById("admin").classList.contains("active")) {
    switchTab("players");
  }
  renderPlayers();
  renderMatches();
  renderTierListUI();
};
async function arenaLogin() {
  let email = $("adminEmail").value.trim(),
    password = $("adminPassword").value;
  $("loginError").textContent = "";
  try {
    if (!window.arenaCloud) throw Error("Firebase 연결을 확인해 주세요.");
    await window.arenaCloud.login(email, password);
    closeModal("loginModal");
    switchTab("admin");
  } catch (e) {
    $("loginError").textContent = "로그인 실패: " + e.message;
  } finally {
    $("adminPassword").value = "";
  }
}
async function arenaLogout() {
  try {
    await window.arenaCloud.logout();
    alert("로그아웃했습니다.");
  } catch (e) {
    alert("로그아웃 실패: " + e.message);
  }
}
