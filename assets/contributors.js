// 기여자 명단: /hub/contributors.json(조직 저장소의 커밋과 합쳐진 PR)을 읽어 보여 준다.
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const dot = (s) => String(s || "").replaceAll("-", ".");
  let data = null;
  const load = () => (data ||= fetch("/hub/contributors.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : { contributors: [] })).catch(() => ({ contributors: [] })));
  const cardOf = (c) => ({ type: "contrib", no: c.order, login: c.login, first: c.first, where: c.first_label });

  async function render(el) {
    if (!el) return;
    const list = (await load()).contributors || [];
    if (!list.length) { el.innerHTML = `<p class="muted">처음 기여한 선생님이 여기에 표시됩니다.</p>`; return; }
    el.innerHTML = list.map((c) => `<a class="ct" href="${esc(c.url)}" target="_blank" rel="noopener" title="${esc(c.login)} · 커밋 ${c.commits} · 합쳐진 PR ${c.prs}">`
      + `<img src="${esc(c.avatar)}&s=96" alt="" loading="lazy"><span><b>${esc(c.login)}</b><small>${c.order}번째 기여자 · ${dot(c.first)}</small></span></a>`).join("");
  }
  window.Contributors = { load, render, cardOf };
})();
