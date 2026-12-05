# 함께 자라기 커뮤니티 홈

https://informatics-hub.github.io 에 배포되는 선생님용 홈 화면입니다. GitHub Pages가 `main` 브랜치의 루트를 그대로 배포합니다(빌드 없음).

| 경로 | 내용 |
|---|---|
| `/` (`index.html`) | 홈 대시보드: 함께하는 선생님 수, 최근 가입, 지역별 참여, 최근 수업자료, 커뮤니티 학교의 정보 교육과정, 에이전트 안내 |
| `/agent/` | 에이전트 시작 안내: 선생님이 AI 에이전트에 붙여 넣을 문구 |
| `/assets/common.css`, `common.js` | 세 사이트가 함께 쓰는 머리글·바닥글 |
| `/assets/card.js` | 가입 축하 카드(1080×1350) |
| `/assets/dugeun.png` | 두근이 캐릭터 (저작권자 송석리, CC BY-NC-SA 4.0) |

같은 주소 아래의 다른 사이트:

- `/hub/` 수업자료: [informatics-hub/hub](https://github.com/informatics-hub/hub)
- `/school-calendar/` 교육과정 현황·커뮤니티 학교 지도: [informatics-hub/school-calendar](https://github.com/informatics-hub/school-calendar)

홈 화면은 `/hub/catalog.json`, `/school-calendar/data/profiles/info.json`, 등록 서버의 공개 집계(`/school-calendar/config.js`의 `REGISTER_API`)를 읽습니다. 머리글 메뉴를 바꾸면 세 저장소의 머리글(이 저장소의 HTML, hub의 `scripts/garden.py`의 `shell`, school-calendar의 `web/*.html`)을 함께 고칩니다.
