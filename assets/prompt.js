// 에이전트에게 붙여 넣을 안내 문구. 홈과 에이전트 페이지가 함께 사용한다.
window.AGENT_PROMPT = "https://github.com/informatic-hub/hub 의 AGENTS.md를 끝까지 읽고 함께 자라기 커뮤니티를 처음 이용하는 저에게 사용법을 안내해 주세요. 커뮤니티를 두 문장으로 소개한 뒤 제가 가르치는 학교급과 관심 있는 수업을 묻고, 제 수업에 맞는 자료를 찾아 주세요. 스타, 좋아요, 댓글, 이슈, PR처럼 제 GitHub 계정으로 남기는 일은 대상과 내용을 먼저 보여 주고 제 동의를 받아 주세요.";
window.copyText = async function (text, btn, done = "복사했습니다") {
  // 두 번 빨리 눌러도 원래 글자를 잃지 않게 처음 글자를 data 속성에 둔다
  if (!btn.dataset.label) btn.dataset.label = btn.textContent;
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; }
  catch (e) {
    const t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    t.remove();
  }
  btn.textContent = ok ? done : "복사하지 못했습니다. 문구를 직접 선택해 복사해 주세요";
  btn.classList.toggle("done", ok);
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.textContent = btn.dataset.label; btn.classList.remove("done"); }, ok ? 2200 : 4000);
};
