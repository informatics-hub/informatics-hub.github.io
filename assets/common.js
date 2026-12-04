// 공통 머리글: 지금 있는 메뉴 표시, 휴대폰 메뉴 열기, 가입한 기기에서는 '가입하기'를 '내 카드'로 바꾸기.
(function () {
  const top = document.querySelector(".ch-top");
  if (!top) return;
  const path = location.pathname.replace(/index\.html$/, "");
  let best = null;
  top.querySelectorAll(".ch-nav a").forEach((a) => {
    const p = new URL(a.href, location.href).pathname.replace(/index\.html$/, "");
    if ((p === "/" ? path === "/" : path.startsWith(p)) && (!best || p.length > best.p.length)) best = { a, p };
  });
  if (best) best.a.setAttribute("aria-current", "page");
  const btn = top.querySelector(".ch-menu");
  if (btn) btn.onclick = () => { const o = top.classList.toggle("open"); btn.setAttribute("aria-expanded", String(o)); btn.textContent = o ? "닫기" : "메뉴"; };

  const join = top.querySelector(".ch-join");
  function refresh() {
    if (!join) return;
    let m = null;
    try { m = JSON.parse(localStorage.getItem("member") || "null"); } catch (e) { /* 없음 */ }
    if (m && m.no != null) {
      const no = String(m.no).padStart(4, "0");
      join.innerHTML = `내 카드 <b>No.${no}</b>`;
      join.href = "/school-calendar/members.html#mycard";
      join.setAttribute("aria-label", `내 가입 카드 보기, 가입 번호 ${no}`);
    } else {
      join.textContent = "가입하기";
      join.href = "/school-calendar/members.html#reg";
      join.removeAttribute("aria-label");
    }
  }
  // 학교 지도 페이지에서는 다시 불러오지 않고 바로 카드를 연다(members.js가 openMyCard를 둔다)
  if (join) join.addEventListener("click", (e) => {
    if (window.openMyCard && join.href.endsWith("#mycard")) { e.preventDefault(); window.openMyCard(); }
  });
  refresh();
  window.CommunityHeader = { refresh };
})();
