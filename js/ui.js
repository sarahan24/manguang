// 탭, 모달과 공통 화면 함수
function $(id) {
  return document.getElementById(id);
}
function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}
function switchTab(tab) {
  // if (tab === "admin" && !window.arenaCloud?.isAdmin()) {
  //   openModal("loginModal");
  //   return;
  // }
  document.querySelectorAll(".section").forEach((x) => x.classList.toggle("active", x.id === tab));
  document
    .querySelectorAll("nav button")
    .forEach((x) => x.classList.toggle("active", x.dataset.tab === tab));
  if (tab === "admin") renderAdmin();
  if (tab === "teams") renderTeamPool();
  if (tab === "matches") renderMatches();
  if (tab === "tierlists") renderTierListUI();
}
function openModal(id) {
  $(id).classList.add("show");
}
function closeModal(id) {
  $(id).classList.remove("show");
}
