// 등록 축하 카드. 1080×1350(4:5) 캔버스에 그리고, 그 그림을 그대로 미리보기·저장·공유에 사용한다.
// 사용: WelcomeCard.open({ no: "0027", sido: "서울특별시", kind: "고", sidoRank: 5, kindRank: 18, joined: "2026-12-04" })
// 카드에는 학교 이름, 임용·전입연도, 모임 코드를 넣지 않는다.
(function () {
  const W = 1080, H = 1350, X = 72, R = W - 72;
  const C = { bg: "#faf7ef", leaf: "#e1edc9", leaf2: "#a9cd7d", green: "#17432e", ink: "#19271f", sub: "#5a6a60", line: "#c9d3c4", seed: "#efd9c6" };
  const FONT = '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
  const KIND = { 고: "고등학교", 중: "중학교" };
  const f = (w, px) => `${w} ${px}px ${FONT}`;
  const ord = (n) => (n === 1 ? "첫 번째" : `${n}번째`);
  const dot = (s) => String(s || "").replaceAll("-", ".");
  const here = document.currentScript ? new URL(".", document.currentScript.src).href : "/assets/";

  const imgs = {};
  const load = (name) => (imgs[name] ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = here + name; }));
  const art = () => load("dugeun.png");
  async function fonts() {
    if (!document.fonts) return;
    try { await Promise.all([800, 750, 700, 600, 500].map((w) => document.fonts.load(f(w, 40), "등록축하No.0123"))); } catch (e) { /* 기본 글꼴로 그린다 */ }
  }
  function text(ctx, s, x, y, font, color, align = "left", ls = 0) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    if ("letterSpacing" in ctx) ctx.letterSpacing = ls + "px";
    ctx.fillText(s, x, y);
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    return ctx.measureText(s).width;
  }
  function sparkle(ctx, x, y, r, color) {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.28 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  async function draw(canvas, rec) {
    await fonts();
    const [pic, tv] = await Promise.all([art(), load("tinkervis.png?v=fly2")]);
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const n = Number(rec.no), contrib = rec.type === "contrib", founder = !contrib && n === 0;
    // 바탕
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(1000, -10, 250, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.seed; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(-40, 1330, 190, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    // 머리
    text(ctx, "함께 자라기 커뮤니티", X, 112, f(700, 36), C.ink, "left", -0.5);
    text(ctx, contrib ? "첫 기여 기념" : founder ? "시작 기념" : "등록 기념", R, 110, f(600, 28), C.green, "right");
    // 인사
    text(ctx, contrib ? "첫 기여를 축하합니다" : founder ? "커뮤니티의 시작" : "등록을 축하합니다", X, 262, f(800, 70), C.ink, "left", -2);
    text(ctx, contrib ? `@${rec.login} 선생님은 ${ord(n)} 기여자입니다.` : founder ? "함께 자라기를 시작한 운영자입니다." : `선생님은 ${ord(n)}로 함께하셨습니다.`, X, 326, f(500, 37), C.sub, "left", -0.5);
    // 번호
    text(ctx, contrib ? "기여자 번호" : "등록 번호", X, 438, f(650, 30), C.green);
    const nw = text(ctx, "No.", X, 610, f(650, 52), C.green);
    text(ctx, String(rec.no).padStart(4, "0"), X + nw + 14, 610, f(800, 190), C.green, "left", -7);
    // 두근이: 뒤에 연두 원, 발밑 그림자, 반짝이
    const cx = 875, cy = 520;
    ctx.fillStyle = "#fff"; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(cx, cy, 150, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(23,67,46,.10)"; ctx.beginPath(); ctx.ellipse(cx, cy + 176, 104, 16, 0, 0, Math.PI * 2); ctx.fill();
    if (pic) { const w = 286, h = (pic.height / pic.width) * w; ctx.imageSmoothingQuality = "high"; ctx.drawImage(pic, cx - w / 2, cy + 180 - h, w, h); }
    sparkle(ctx, 722, 392, 22, C.leaf2); sparkle(ctx, 1030, 600, 11, C.leaf2); sparkle(ctx, 700, 620, 10, "#e8a87c");
    // 팅커비스: 두근이 오른쪽 위에 떠 있다
    if (tv) { const tw = 100, th = (tv.height / tv.width) * tw; ctx.drawImage(tv, 652, 332, tw, th); }   // 두근이 왼쪽 머리 옆, 위쪽 높이를 맞춘다
    // 순서
    const gap = 20, bw = (R - X - gap) / 2;
    const sido = rec.sido || "";
    const rows = contrib ? [["첫 기여", dot(rec.first)], ["기여한 곳", rec.where || "커뮤니티"]] : founder
      ? [["역할", "운영자"], ["함께하는 지역", sido]]
      : [[`${sido}에서`, ord(rec.sidoRank || 1)], [`전국 ${KIND[rec.kind] || "학교"} 선생님 중`, ord(rec.kindRank || 1)]];
    rows.forEach(([a, b], i) => {
      const bx = X + i * (bw + gap);
      ctx.fillStyle = C.leaf; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, 776, bw, 186, 30); else ctx.rect(bx, 776, bw, 186);
      ctx.fill();
      text(ctx, a, bx + 36, 842, f(600, 31), C.green, "left", -0.3);
      text(ctx, b, bx + 36, 924, f(800, 62), C.ink, "left", -1.5);
    });
    // 부탁 문구
    text(ctx, "AI 에이전트와 함께하는 함께 자라기 커뮤니티에서", X, 1062, f(500, 37), C.ink, "left", -0.6);
    text(ctx, "앞으로도 많은 기여 부탁드릴게요", X, 1120, f(700, 37), C.ink, "left", -0.6);
    // 바닥
    ctx.fillStyle = C.line; ctx.fillRect(X, 1206, R - X, 2);
    text(ctx, contrib ? `첫 기여일 ${dot(rec.first)}` : `등록일 ${dot(rec.joined)}`, X, 1262, f(600, 27), C.sub);
    text(ctx, "informatic-hub.github.io", R, 1262, f(650, 27), C.green, "right");
    return canvas;
  }

  // ---------- 창 ----------
  let box = null;
  function shell() {
    if (box) return box;
    box = document.createElement("div");
    box.className = "wc-wrap"; box.hidden = true;
    box.innerHTML = `<div class="wc-dim"></div><div class="wc-panel" role="dialog" aria-modal="true" aria-labelledby="wcTitle">
      <button class="wc-x" type="button" aria-label="닫기">✕</button>
      <div class="wc-head"><h2 id="wcTitle"></h2><p></p></div>
      <img class="wc-img" alt="">
      <div class="wc-act"><button type="button" class="wc-save" disabled>카드를 그리는 중입니다</button><button type="button" class="wc-share" disabled>공유하기</button></div>
      <a class="wc-open" target="_blank" rel="noopener" hidden>새 창에서 이미지 열기</a>
      <p class="wc-note"></p></div>`;
    document.body.appendChild(box);
    const close = () => { box.hidden = true; document.documentElement.style.overflow = ""; };
    box.querySelector(".wc-dim").onclick = close; box.querySelector(".wc-x").onclick = close;
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) close(); });
    return box;
  }

  async function open(rec, opts = {}) {
    const el = shell(), no = String(rec.no).padStart(4, "0"), contrib = rec.type === "contrib", founder = !contrib && Number(rec.no) === 0;
    el.querySelector("#wcTitle").textContent = contrib ? "첫 기여를 축하합니다" : opts.fresh ? (founder ? "커뮤니티를 열었습니다" : "등록을 축하합니다") : "내 등록 카드";
    el.querySelector(".wc-head p").textContent = opts.fresh ? "이 카드를 저장해서 다른 선생님께 자랑해 주세요." : "언제든 다시 저장하고 공유할 수 있습니다.";
    el.querySelector(".wc-note").innerHTML = contrib ? "GitHub 기여 기록으로 만든 카드입니다. 기여자 번호는 처음 기여한 순서입니다."
      : `등록 내용을 고칠 때는 등록 번호 <b>${no}</b>와 등록한 학교 이름이 필요합니다. 카드를 저장해 두면 번호를 잊지 않습니다.`;
    const im = el.querySelector(".wc-img");
    im.alt = contrib ? `함께 자라기 커뮤니티 첫 기여 카드, ${rec.login} 선생님, ${ord(Number(rec.no))} 기여자` : founder ? `함께 자라기 커뮤니티 등록 번호 ${no}, 커뮤니티의 시작` : `함께 자라기 커뮤니티 등록 번호 ${no}, ${rec.sido}에서 ${ord(rec.sidoRank)}, 전국 ${KIND[rec.kind] || ""} 선생님 중 ${ord(rec.kindRank)}`;
    im.removeAttribute("src");
    el.hidden = false; document.documentElement.style.overflow = "hidden";
    const save = el.querySelector(".wc-save"), share = el.querySelector(".wc-share"), openA = el.querySelector(".wc-open");
    save.disabled = share.disabled = true; save.textContent = "카드를 그리는 중입니다"; share.textContent = "공유하기"; openA.hidden = true;
    const cv = await draw(document.createElement("canvas"), rec);
    im.src = cv.toDataURL("image/png");
    const blob = await new Promise((ok) => cv.toBlob(ok, "image/png"));
    const name = contrib ? `함께자라기-첫기여-${rec.login}.png` : `함께자라기-No${no}.png`;
    const file = new File([blob], name, { type: "image/png" });
    const url = URL.createObjectURL(blob);
    // 아이폰·아이패드는 파일 내려받기가 사진 앱으로 가지 않으므로 공유 창의 '이미지 저장'을 사용한다
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const canFile = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    const done = (b, t) => { const o = b.textContent; b.textContent = t; b.classList.add("ok"); setTimeout(() => { b.textContent = o; b.classList.remove("ok"); }, 2400); };
    save.textContent = ios && canFile ? "사진 앱에 저장" : "이미지로 저장";
    save.disabled = share.disabled = false;
    openA.href = url; openA.hidden = false;
    save.onclick = async () => {
      if (ios && canFile) { try { await navigator.share({ files: [file] }); } catch (e) { /* 닫음 */ } return; }
      const a = document.createElement("a"); a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      done(save, "저장했습니다");
    };
    const text = "AI 에이전트와 함께하는 정보 선생님 오픈소스 커뮤니티, 함께 자라기에 함께했습니다. https://informatic-hub.github.io";
    share.onclick = async () => {
      try {
        if (canFile) await navigator.share({ files: [file], text });
        else if (navigator.share) await navigator.share({ title: "함께 자라기 커뮤니티", text });
        else { await navigator.clipboard.writeText(text); done(share, "소개 문구를 복사했습니다"); }
      } catch (e) { /* 공유를 닫은 경우 */ }
    };
    el.querySelector(".wc-x").focus();
  }

  window.WelcomeCard = { draw, open };
})();
