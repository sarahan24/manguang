# 만남의광장 내전 티어표

브라우저에서 index.html을 열면 됩니다. 별도 빌드가 필요 없습니다.
온라인 기능은 인터넷 연결이 필요하며 원본과 같은 Firebase 프로젝트를 사용합니다.
관리자로 저장하거나 피드백을 등록하면 실제 서버에 반영될 수 있습니다.

## 파일 안내

- `index.html` — 화면 구조와 파일 로딩 순서
- `css/base.css` — 색상, 기본 요소와 레이아웃
- `css/components.css` — 선수 카드, 표, 입력 폼과 모달
- `css/responsive.css` — 모바일 화면
- `js/defaults.js` — 예시 선수, 평가 항목과 기본 가중치
- `js/state.js` — 공유 상태와 저장
- `js/scoring.js` — 포지션별 점수와 티어 계산
- `js/ui.js` — 탭, 모달과 공통 화면 함수
- `js/players.js` — 선수 검색, 프로필과 레이더 차트
- `js/feedback.js` — 피드백 표시와 등록
- `js/auth.js` — 관리자 권한과 로그인 화면
- `js/player-editor.js` — 선수 등록, 수정과 삭제
- `js/evaluation.js` — 선수 평가, 티어 기준과 가중치 설정
- `js/matches.js` — 경기 기록과 통계
- `js/teams.js` — 참가자 선택과 팀 자동 편성
- `js/tier-lists.js` — 주제별 티어리스트 관리
- `js/backup.js` — 데이터 내보내기, 가져오기와 초기화
- `js/sync.js` — 온라인 데이터 반영과 업로드
- `js/main.js` — 메뉴 연결과 초기 화면 표시
- `js/firebase.js` — Firebase 연결, 인증과 실시간 구독

스크립트는 전역 상태와 함수를 공유합니다. index.html의 로딩 순서를 유지하세요.
Firebase SDK는 firebase.js에서 동적으로 불러옵니다.

[원본 저장소](https://github.com/sarahan24/manguang)
