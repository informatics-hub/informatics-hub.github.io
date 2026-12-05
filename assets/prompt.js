// 에이전트에게 붙여 넣을 안내 문구. 홈과 에이전트 페이지가 함께 사용한다.
window.AGENT_PROMPT = "https://github.com/informatics-hub/hub 의 AGENTS.md를 끝까지 읽고 함께 자라기 커뮤니티를 처음 이용하는 저에게 사용법을 안내해 주세요. 커뮤니티를 두 문장으로 소개한 뒤 제가 가르치는 학교급과 관심 있는 수업을 묻고, 제 수업에 맞는 자료를 찾아 주세요. 스타, 좋아요, 댓글, 이슈, PR처럼 제 GitHub 계정으로 남기는 일은 대상과 내용을 먼저 보여 주고 제 동의를 받아 주세요.";
window.copyText = async function (text, btn, done = "복사했습니다") {
  // 두 번 빨리 눌러도 원래 글자를 잃지 않게 처음 글자를 data 속성에 둔다
  if (!btn.dataset.label) btn.dataset.label = btn.textContent;
  let ok = false;
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) { ok = false; }
  if (!ok) {
    // 클립보드 API가 막힌 브라우저(일부 휴대폰 앱 안 브라우저 등): 화면 밖 글상자를 골라 복사한다
    const t = document.createElement("textarea");
    t.value = text; t.setAttribute("readonly", ""); t.contentEditable = "true";
    t.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px";
    document.body.appendChild(t);
    const r = document.createRange(); r.selectNodeContents(t);
    const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    t.select(); t.setSelectionRange(0, text.length);
    try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    t.remove(); sel.removeAllRanges();
  }
  // 그래도 막히면 문구가 선택된 입력 창을 띄워 직접 복사하게 한다
  if (!ok) { try { window.prompt("아래 문구를 길게 눌러(또는 Ctrl+C로) 복사하세요.", text); } catch (e3) { /* 창을 띄울 수 없는 환경 */ } }
  btn.textContent = ok ? done : "직접 복사해 주세요";
  btn.classList.toggle("done", ok);
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.textContent = btn.dataset.label; btn.classList.remove("done"); }, ok ? 2200 : 4000);
};
