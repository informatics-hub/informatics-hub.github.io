// 홈: 선생님 대시보드, 에이전트 안내·방명록(/hub/guestbook.json), 회원 현황. 등록 집계(Apps Script), 수업자료(/hub/catalog.json), 회원 학교 정보 교육과정(/school-calendar/data/profiles/info.json)
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SHORT = { 서울특별시: "서울", 부산광역시: "부산", 대구광역시: "대구", 인천광역시: "인천", 전남광주통합특별시: "전남광주", 광주광역시: "광주", 전라남도: "전남",
    대전광역시: "대전", 울산광역시: "울산", 세종특별자치시: "세종", 경기도: "경기", 강원특별자치도: "강원", 충청북도: "충북", 충청남도: "충남",
    전북특별자치도: "전북", 경상북도: "경북", 경상남도: "경남", 제주특별자치도: "제주" };
  const short = (s) => SHORT[s] || s;
  const KIND = { 고: "고등학교", 중: "중학교" };
  const TYPE = { news: "소식", tool: "도구", tip: "팁", app: "앱", lesson: "수업 사례", assessment: "수행평가", external: "외부 자료", concept: "개념" };
  const md = (s) => { const [, m, d] = String(s).split("-"); return m ? `${Number(m)}.${Number(d)}` : ""; };
  const pad = (n) => String(n).padStart(4, "0");


  // 에이전트 안내 문구와 방명록
  $("#promptText").textContent = window.AGENT_PROMPT;
  $("#copyPrompt").onclick = (e) => window.copyText(window.AGENT_PROMPT, e.currentTarget);
  window.Guestbook.render($("#guestbook"), { limit: 4 });
  window.Contributors.render($("#contribList"));

  let me = null;
  try { me = JSON.parse(localStorage.getItem("member") || "null"); } catch (e) { /* 없음 */ }
  if (me && me.no != null) {
    $("#ctaJoin").textContent = `내 등록 카드 보기 · No.${pad(me.no)}`;
    $("#ctaJoin").href = "#";
    $("#ctaJoin").onclick = (e) => { e.preventDefault(); window.WelcomeCard.open({ ...me, sido: me.joinSido || me.sido, kind: me.joinKind || me.kind }); };
    $("#ticket").innerHTML = `<small>나의 등록 번호</small><b>No.<span>${pad(me.no)}</span></b>`;
  }

  // 등록 집계
  (async () => {
    try {
      const d = await (await fetch(window.REGISTER_API)).json();
      if (!d.ok) throw new Error();
      $("#sT").textContent = d.total.toLocaleString();
      $("#sS").textContent = (d.schools || []).length.toLocaleString();
      if (!(me && me.no != null)) $("#nextNo").textContent = pad(d.next ?? d.total);
      const rec = d.recent || [];
      $("#recent").innerHTML = rec.length
        ? rec.map(([day, sido, kind], i) => `<li${i === 0 ? ' class="new"' : ""}><i></i><span><b>${esc(short(sido))}</b> ${esc(KIND[kind] || "")} 선생님이 함께했습니다</span><time>${md(day)}</time></li>`).join("")
        : `<li class="muted">아직 등록한 선생님이 없습니다. 지금 등록하면 첫 번호를 받습니다.</li>`;
      const rows = [...(d.sido || [])].sort((a, b) => b.n - a.n);
      const max = Math.max(1, ...rows.map((r) => r.n));
      $("#sidoBars").innerHTML = rows.length
        ? rows.map((r) => `<div><span>${esc(short(r.sido))}</span><i><em style="width:${(r.n / max) * 100}%"></em></i><b>${r.n}</b></div>`).join("")
        : `<p class="muted">등록한 선생님의 지역이 여기에 모입니다.</p>`;
      const k = d.kinds || {};
      $("#mT").textContent = `${d.total.toLocaleString()}명`;
      $("#mS").textContent = `${(d.schools || []).length.toLocaleString()}곳`;
      $("#mR").textContent = `${rows.length}개 시도`;
      $("#mK").textContent = `${k["고"] || 0} · ${k["중"] || 0}`;
    } catch (e) {
      $("#sT").textContent = "-"; $("#sS").textContent = "-";
      ["#mT", "#mS", "#mR", "#mK"].forEach((q) => { $(q).textContent = "-"; });
      $("#recent").innerHTML = `<li class="muted">집계를 불러오지 못했습니다. 잠시 뒤 새로고침해 주세요.</li>`;
      $("#sidoBars").innerHTML = "";
    }
  })();

  // 수업자료
  (async () => {
    try {
      const c = await (await fetch("/hub/catalog.json")).json();
      const list = (c.notes || []).filter((n) => n.status === "active");
      $("#sR").textContent = list.length;
      const top = list.sort((a, b) => (b.updated > a.updated ? 1 : b.updated < a.updated ? -1 : (b.likes + b.used) - (a.likes + a.used))).slice(0, 4);
      $("#notes").innerHTML = top.map((n) => `<a class="h-note" href="/hub/n/${encodeURIComponent(n.id)}.html">`
        + `<span class="h-tag">${esc(TYPE[n.type] || n.type)}</span><b>${esc(n.title)}</b><p>${esc(n.summary)}</p>`
        + `<small>${md(n.updated)} 갱신 · 좋아요 ${n.likes} · 수업에 사용 ${n.used}</small></a>`).join("");
    } catch (e) { $("#sR").textContent = "-"; $("#notes").innerHTML = `<p class="muted">자료 목록을 불러오지 못했습니다.</p>`; }
  })();

  // 다른 학교의 정보 수업
  (async () => {
    try {
      const list = await (await fetch("/school-calendar/data/profiles/info.json")).json();
      if (!list.length) { $("#info").innerHTML = `<p class="muted">커뮤니티 학교가 등록되면 그 학교의 정보 교육과정이 여기에 표시됩니다. 12월 11일까지는 보통 20분 안에, 그 뒤에는 다음 날 새벽에 반영됩니다.</p>`; return; }
      $("#info").innerHTML = list.slice(0, 8).map((s, i) => {
        // 학년 → 과목 → 학기별 [주당 시간, 듣는 반, 학급 수]. 두 학기 값이 같을 때만 한 줄로 합친다.
        const g = {};
        for (const [sem, grades] of Object.entries(s.info || {})) for (const [gr, subs] of Object.entries(grades))
          for (const [name, h, n, N] of subs) (((g[gr] ||= {})[name] ||= [])).push({ sem, h, n, N });
        const desc = (x) => `주 ${+Number(x.h).toFixed(1)}시간 · ${x.n < x.N ? `${x.N}반 중 ${x.n}반` : "모든 반"}`;
        const subLine = (name, list) => {
          const same = list.every((x) => desc(x) === desc(list[0]));
          const parts = same ? [desc(list[0]) + (list.length === 1 ? ` · ${list[0].sem}학기` : "")] : list.map((x) => `${x.sem}학기 ${desc(x)}`);
          return `<span class="sub"><b>${esc(name)}</b> ${parts.join(" / ")}</span>`;
        };
        const total = Object.values(s.classes || {}).reduce((a, b) => a + b, 0);
        const lines = Object.keys(g).sort().map((gr) => `<li><span class="gr">${gr}학년</span><span class="subs">`
          + Object.entries(g[gr]).map(([name, list]) => subLine(name, list)).join("")
          + `</span></li>`).join("");
        return `<article class="h-school"><button type="button" data-i="${i}"><b>${esc(s.name)}</b><small>${esc(short(s.sido))} ${esc(s.sigungu)} · ${total}학급</small></button>`
          + (lines ? `<ul>${lines}</ul>` : `<p class="muted">이번 기준 주의 시간표에서 정보 계열 과목을 찾지 못했습니다.</p>`) + `</article>`;
      }).join("");
      $("#info").onclick = (e) => {
        const b = e.target.closest("button[data-i]"); if (!b) return;
        const s = list[b.dataset.i];
        window.SchoolCard.open({ code: s.code, name: s.name, region: `${s.sido} ${s.sigungu}` });
      };
    } catch (e) { $("#info").innerHTML = `<p class="muted">커뮤니티 학교가 등록되면 그 학교의 정보 교육과정이 여기에 표시됩니다. 12월 11일까지는 보통 20분 안에, 그 뒤에는 다음 날 새벽에 반영됩니다.</p>`; }
  })();
})();
