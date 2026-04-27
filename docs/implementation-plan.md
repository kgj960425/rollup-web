# 실제 페이지 구현 계획

설계 문서를 바탕으로 실제 페이지 / 기능을 단계적으로 구현하는 로드맵.

---

## 1. 구현 단계 개요

총 **10단계**. 의존성 순서대로 진행. 각 단계 완료 시 동작 가능한 상태가 되도록 분할.

| 단계 | 이름 | 예상 기간 | 핵심 결과물 |
|---|---|---|---|
| 0 | 인프라 셋업 | 2-3일 | Supabase 프로젝트, .env, 클라이언트 |
| 1 | 인증 + 라우팅 | 3-5일 | 로그인 / 회원가입 / 보호 라우트 |
| 2 | 공통 레이아웃 | 2-3일 | AppHeader, ProtectedRoute, 페이지 셸 |
| 3 | 프로필 + 설정 | 3-4일 | /profile, /settings |
| 4 | 룸 시스템 | 5-7일 | /lobby, 룸 만들기 / 입장 |
| 5 | 채팅 | 4-5일 | 텍스트 + 시스템 메시지 |
| 6 | 게임 인프라 | 5-7일 | 룸 → 게임 화면 전환, 백엔드 연결 |
| 7 | 첫 게임 (요트 다이스) | 5-7일 | 실제 플레이 가능 |
| 8 | 히스토리 + 코인 | 3-5일 | 결과 저장, /history, 코인 분배 |
| 9 | 게임 도감 + 추가 게임 | 7-10일 | /games, 렉시오 / 스플렌더 시리즈 |
| 10 | 안정화 / 배포 | 3-5일 | Render + Firebase Hosting 배포 |

총 예상 기간: **6-9주** (혼자 / 주말 위주 기준 더 길어질 수 있음)

---

## 2. 단계별 상세

### Step 0: 인프라 셋업

**목표**: 외부 서비스 연결 준비. 코드 작성 없이 환경만.

| 작업 | 비고 |
|---|---|
| Supabase 프로젝트 생성 | 무료 티어, 서울 리전 |
| profiles / rooms / room_players / game_states / game_actions / chat_messages / game_results 테이블 SQL 실행 | `architecture/data-model.md` 참고 |
| RLS 정책 적용 | 같은 문서 참고 |
| Realtime 활성화 | 위 6개 테이블 |
| Auth 설정 | 이메일 / 비밀번호 활성화, 자동 확인 OFF |
| Storage 버킷 (옵션) | 아바타 업로드용. v2에서 사용 |
| `.env` 작성 | VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, VITE_API_BASE_URL |
| `src/lib/supabase.js` | 클라이언트 인스턴스 |

**완료 기준**: `supabase.from('profiles').select('*')` 호출이 (빈 배열) 응답.

상세 가이드: [steps/step-0-setup.md](./steps/step-0-setup.md)

---

### Step 1: 인증 + 라우팅

**목표**: 회원가입 / 로그인 / 로그아웃. 로그인 안 한 사용자는 보호 페이지 접근 차단.

**관련 와이어프레임**:
- `wireframes/login.md`
- `wireframes/signup.md`

**작업 항목**:

| 작업 | 파일 |
|---|---|
| AuthProvider | `src/core/auth/AuthProvider.jsx` |
| useAuth 훅 | `src/core/auth/useAuth.js` |
| ProtectedRoute | `src/core/auth/ProtectedRoute.jsx` |
| LoginPage | `src/pages/LoginPage.jsx` |
| SignupPage | `src/pages/SignupPage.jsx` |
| 닉네임 중복 체크 함수 | `src/lib/profile.js` |
| 라우터 설정 | `src/App.jsx` (BrowserRouter + Routes) |

**완료 기준**:
- 회원가입 → 닉네임 입력 → profiles INSERT → 자동 로그인
- 로그인 → 임시 홈("로그인됨") 화면
- 로그아웃 → /login 리다이렉트
- 로그인 안 한 상태로 / 접근 시 /login 자동 리다이렉트

---

### Step 2: 공통 레이아웃

**목표**: 모든 보호 페이지에 공통 적용되는 헤더 + 라우트 셸.

**관련 와이어프레임**:
- `wireframes/README.md` (글로벌 헤더 정의)

**작업 항목**:

| 작업 | 파일 |
|---|---|
| AppHeader | `src/core/layout/AppHeader.jsx` (메뉴 + 코인 + 프로필 드롭다운) |
| AppLayout | `src/core/layout/AppLayout.jsx` (헤더 + Outlet) |
| GameHeader | `src/core/layout/GameHeader.jsx` (게임 진행 중) |
| 라우트 정리 | `/` 임시 홈 화면 (룸 목록 placeholder) |
| 404 페이지 | `src/pages/NotFoundPage.jsx` |

**완료 기준**:
- 로그인 후 어떤 페이지든 헤더가 보임
- 헤더에서 다른 페이지 이동 가능
- 프로필 드롭다운에서 로그아웃 가능

---

### Step 3: 프로필 + 설정

**목표**: 본인 정보 보기 / 수정. 환경 설정.

**관련 와이어프레임**:
- `wireframes/profile.md`
- `wireframes/settings.md`

**작업 항목**:

| 작업 | 파일 |
|---|---|
| ProfilePage | `src/pages/ProfilePage.jsx` |
| 통계 탭 | profiles + game_results 조회 |
| 프로필 수정 탭 | 닉네임 변경, blur 시 중복 체크 |
| 계정 탭 | 비밀번호 변경 모달, 로그아웃, 계정 삭제 |
| SettingsPage | `src/pages/SettingsPage.jsx` |
| 설정 카드 4개 | 화면 / 알림 / 게임 / 채팅 |
| useSettingsStore | `src/core/store/settings-store.js` (Zustand persist) |

**완료 기준**:
- 닉네임 변경 가능
- 비밀번호 변경 가능
- 설정 변경 시 즉시 반영 + 새로고침해도 유지
- 계정 통계 표시

---

### Step 4: 룸 시스템

**목표**: 룸 생성 / 입장 / 대기실. 게임은 아직 시작 안 함.

**관련 와이어프레임**:
- `wireframes/lobby.md`
- `wireframes/room-waiting.md`

**관련 아키텍처**:
- `architecture/auth-room.md`
- `architecture/sync-strategy.md` (Realtime 구독)

**작업 항목**:

| 작업 | 파일 |
|---|---|
| LobbyPage | `src/pages/LobbyPage.jsx` |
| 룸 카드 | `src/core/room/RoomCard.jsx` |
| 룸 만들기 모달 | `src/core/room/CreateRoomModal.jsx` |
| RoomPage (대기실) | `src/pages/RoomPage.jsx` (status에 따라 분기) |
| 참가자 카드 | `src/core/room/PlayerCard.jsx` |
| useRoom 훅 | `src/core/room/useRoom.js` (Realtime 구독) |
| room-actions.js | 생성 / 입장 / 퇴장 / 준비 / 호스트 이양 |
| 게임 메타 정적 데이터 | `src/games-registry.js` (15개 게임 메타만) |

**완료 기준**:
- 로비에서 룸 목록 실시간 표시
- 룸 만들기 모달에서 게임 / 인원 / 옵션 선택 후 생성
- 친구가 입장하면 실시간 반영
- 호스트 이탈 시 자동 이양
- 모두 준비 + 호스트가 시작 누르면 (다음 단계에서 처리)

---

### Step 5: 채팅

**목표**: 룸 안에서 텍스트 + OS 기본 이모지 채팅.

**관련 아키텍처**:
- `architecture/chat-system.md`

**작업 항목**:

| 작업 | 파일 |
|---|---|
| ChatPanel | `src/core/chat/ChatPanel.jsx` |
| MessageList | `src/core/chat/MessageList.jsx` |
| MessageInput | `src/core/chat/MessageInput.jsx` |
| TextMessage | `src/core/chat/TextMessage.jsx` |
| SystemMessage | `src/core/chat/SystemMessage.jsx` |
| useChat 훅 | `src/core/chat/useChat.js` (Realtime 구독) |
| 시스템 메시지 발행 | 입장 / 퇴장 / 호스트 변경 시 |

**완료 기준**:
- 대기실에서 채팅 가능
- 다른 사람 메시지 실시간 수신
- 시스템 메시지 (입장 / 퇴장)

---

### Step 6: 게임 인프라

**목표**: 룸 → 게임 화면 전환. 백엔드 연결. 게임 룰은 다음 단계.

**관련 아키텍처**:
- `architecture/backend.md`
- `architecture/sync-strategy.md`

**작업 항목**:

| 작업 | 파일 |
|---|---|
| GameRunner | `src/core/game/GameRunner.jsx` (게임 종류별 컴포넌트 라우팅) |
| useGameState 훅 | `src/core/game/useGameState.js` (Realtime + 백엔드 호출) |
| game-api.js | `src/lib/game-api.js` (백엔드 fetch 래퍼) |
| 백엔드 인증 헤더 자동 첨부 | Supabase 세션 토큰 |
| 백엔드 배포 (Render) | `rollup_v2-core` GitHub 푸시 + Render 연결 |
| 게임 시작 흐름 | 호스트 시작 → POST /games/start → game_states 생성 → 모두 게임 화면 전환 |
| 비공개 정보 조회 | GET /games/private/{room_id} |
| 게임 종료 모달 | `src/core/game/GameEndModal.jsx` |

**완료 기준**:
- 호스트 "시작" 클릭 → 백엔드 호출 → 모두 게임 화면으로 자동 전환
- 게임 화면에 placeholder ("요트 다이스 게임 화면" 텍스트)
- 백엔드 배포되어 https URL 응답

---

### Step 7: 첫 게임 (요트 다이스)

**목표**: 실제로 플레이 가능한 첫 게임.

**관련 와이어프레임**:
- `wireframes/room-game.md` (공통)
- `wireframes/game-screens/yacht.md` (작성 예정)

**관련 게임 문서**:
- `games/yacht.md` (룰 / UI)
- `rollup_v2-core/docs/games/yacht.md` (서버 구현)

**작업 항목**:

#### 백엔드 (rollup_v2-core)

| 작업 | 파일 |
|---|---|
| 점수 계산 | `app/games/yacht/scoring.py` |
| 주사위 굴림 (결정론) | `app/games/yacht/dice.py` |
| 초기 상태 | `app/games/yacht/state.py` |
| 룰 검증 / 적용 | `app/games/yacht/rules.py` |
| 등록 | `app/games/registry.py` |
| 단위 테스트 | `tests/test_yacht.py` |

#### 프론트 (rollup_v2-web)

| 작업 | 파일 |
|---|---|
| YachtGame 메인 | `src/games/yacht/Game.jsx` |
| DiceTray (주사위 5개) | `src/games/yacht/components/DiceTray.jsx` |
| Die (개별 주사위) | `src/games/yacht/components/Die.jsx` |
| ScoreSheet (점수표) | `src/games/yacht/components/ScoreSheet.jsx` |
| RollControls (다시 굴리기 버튼) | `src/games/yacht/components/RollControls.jsx` |
| 액션 디스패처 | `src/games/yacht/actions.js` |
| 등록 | `src/games-registry.js` |
| 다인원 (8명) UI 처리 | 점수표 가로 스크롤 또는 펼치기 |
| 본인 차례 알림 | 사운드 / Toast |

**완료 기준**:
- 2-8명이 실제로 플레이 가능
- 주사위 굴림 / KEEP / 다시 굴리기 / 점수 기록 동작
- 12라운드 후 자동 종료 + 결과 모달
- 모든 인원 동기화 정상

---

### Step 8: 히스토리 + 코인

**목표**: 게임 결과 저장. 본인 기록 조회. 코인 분배.

**관련 와이어프레임**:
- `wireframes/history.md`
- `wireframes/history-detail.md`

**관련 아키텍처**:
- `ui/history-system.md`
- `ui/coin-system.md`

**작업 항목**:

#### DB

| 작업 | 비고 |
|---|---|
| profiles에 coins 컬럼 추가 | (이미 0001_init.sql에서 생성됨) |
| coin_transactions 테이블 추가 | (이미 0001_init.sql에서 생성됨) |
| game_turn_snapshots 테이블 추가 | (이미 0001_init.sql에서 생성됨) |
| add_coins RPC | (이미 0001_init.sql에서 생성됨) |

#### 백엔드

| 작업 | 파일 |
|---|---|
| 게임 종료 시 game_results INSERT | `app/services/game_service.py` |
| 코인 분배 | `app/services/coin_service.py` |
| 매 턴 snapshot 저장 | apply_action 직후 |

#### 프론트

| 작업 | 파일 |
|---|---|
| HistoryPage | `src/pages/HistoryPage.jsx` |
| HistoryDetailPage | `src/pages/HistoryDetailPage.jsx` |
| 액션 텍스트 변환 | `src/games/yacht/describeAction.js` |
| 스냅샷 렌더링 | `src/games/yacht/HistorySnapshot.jsx` |
| 헤더 코인 표시 | AppHeader에 통합 |
| 게임 종료 모달에 코인 보상 표시 | |

**완료 기준**:
- 게임 종료 → game_results 저장 + 코인 분배
- /history에서 본인 게임 목록 표시
- /history/:id 에서 턴별 기록 + 펼치기
- 헤더에 코인 실시간 표시

---

### Step 9: 게임 도감 + 추가 게임

**목표**: /games 페이지. 렉시오, 스플렌더 시리즈 추가.

**관련 와이어프레임**:
- `wireframes/games-catalog.md`
- `wireframes/game-detail.md`

**작업 항목**:

#### 페이지

| 작업 | 파일 |
|---|---|
| GamesCatalogPage | `src/pages/GamesCatalogPage.jsx` |
| GameDetailPage | `src/pages/GameDetailPage.jsx` |
| 룰 / 컴포넌트 / 내 전적 / 확장 탭 | |
| 게임별 RulesPanel 컴포넌트 | `src/games/[gameId]/RulesPanel.jsx` |

#### 게임 추가 (각 1-2주)

| 게임 | 작업 |
|---|---|
| 렉시오 | 백엔드 룰 + 프론트 UI (4인 손패, 필드, 조합 자동 감지) |
| 스플렌더 본판 | 카드 데이터 + 백엔드 + 프론트 |
| 스플렌더 포켓몬 | 코어 추출 + 카드 데이터 교체 |
| 스플렌더 대결 | 5×5 그리드 + 즉시 승리 + 특권 |

각 게임마다:
- `wireframes/game-screens/[gameId].md` 작성
- 백엔드 모듈
- 프론트 컴포넌트
- 단위 테스트
- 통합 테스트 (실제 플레이)

**완료 기준**:
- 5개 게임 모두 플레이 가능
- 도감에서 게임 정보 표시 + 룸 만들기 진입
- 게임 상세에서 본인 전적 표시

---

### Step 10: 안정화 / 배포

**목표**: 친구들에게 공유 가능한 상태.

**작업 항목**:

#### 안정화

| 작업 | 비고 |
|---|---|
| 끊김 / 재접속 처리 | game_states 재조회 |
| 호스트 이탈 처리 | 자동 이양 검증 |
| 게임 진행 중 새 입장자 처리 | v1: 차단 |
| 에러 처리 강화 | ErrorBoundary 활용 |
| Sentry 연동 (옵션) | 에러 모니터링 |
| 사운드 효과 (옵션) | 카드 / 주사위 |
| 튜토리얼 모달 (옵션) | 첫 플레이 시 |

#### 배포

| 작업 | 비고 |
|---|---|
| 백엔드 Render 배포 | render.yaml 사용 |
| 프론트 Firebase Hosting | `firebase init hosting` + `firebase deploy` |
| 환경별 .env | 프로덕션 키 |
| 도메인 (옵션) | 무료 도메인 사용 시 .web.app |
| Supabase 환경변수 업데이트 | ALLOWED_ORIGINS에 프로덕션 도메인 추가 |

#### 친구 초대

| 작업 | 비고 |
|---|---|
| 친구 5명 가입 | 초대 메시지 + URL 공유 |
| 첫 플레이 (요트 다이스) | 피드백 수집 |
| 주말 정기 게임 운영 시작 | |

**완료 기준**:
- https://rollup-v2-web.web.app 접속 가능
- 친구가 가입 / 룸 입장 / 게임 가능
- 끊김 / 새 메시지 / 결과 저장 모두 정상

---

## 3. 단계별 의존성 그래프

```
Step 0 (인프라)
  ↓
Step 1 (인증)
  ↓
Step 2 (레이아웃)
  ↓
  ├──→ Step 3 (프로필/설정)
  ↓
Step 4 (룸 시스템)
  ↓
Step 5 (채팅)
  ↓
Step 6 (게임 인프라)
  ↓
Step 7 (요트 다이스)  ← 첫 동작 가능 시점
  ↓
Step 8 (히스토리 + 코인)
  ↓
Step 9 (도감 + 게임 추가)
  ↓
Step 10 (배포)
```

병렬 가능:
- Step 3은 Step 4 / 5와 병렬 진행 가능
- Step 9의 게임 추가는 한 게임씩 순차 또는 병렬
- 백엔드 작업은 프론트와 병렬 (한 사람이면 교차 진행)

---

## 4. 산출물 (md 파일)

### 4.1 프론트 (rollup_v2-web/docs/)

이미 작성됨:

| 분류 | 파일 수 | 비고 |
|---|---|---|
| 메인 | 3 | README.md, plan.md, implementation-plan.md |
| 아키텍처 | 7 | data-model, sync-strategy, folder-structure, auth-room, chat-system, feedback-effects, backend |
| UI | 5 | design-system, components, info-architecture, history-system, coin-system |
| 단계별 | 1+ | step-0-setup.md (이후 단계별로 추가) |
| 게임 | 1 인덱스 + 15 게임 | README + 각 게임 |
| 가이드 | 1 | tailwind-framer-guide |

작성 예정:

| 분류 | 파일 |
|---|---|
| UI | `wireframes/` 폴더 + 페이지별 (12개) |
| UI | `interactions.md` (애니메이션 패턴) |
| UI | `wireframes/game-screens/yacht.md` |
| UI | `wireframes/game-screens/lexio.md` |
| UI | `wireframes/game-screens/splendor.md` |
| UI | `wireframes/game-screens/splendor-pokemon.md` |
| UI | `wireframes/game-screens/splendor-duel.md` |
| 단계별 | `step-1-auth-routing.md` 외 9개 |

### 4.2 백엔드 (rollup_v2-core/docs/)

이미 작성됨:

| 파일 | 비고 |
|---|---|
| README.md | |
| plan.md | |
| api-spec.md | |
| games/README.md | |
| games/yacht.md | |
| games/lexio.md | |
| games/splendor.md | |
| games/splendor-pokemon.md | |
| games/splendor-duel.md | |

작성 예정 (필요 시):

| 파일 | 비고 |
|---|---|
| `deploy-notes.md` | Render 배포 트러블슈팅 |
| `troubleshooting.md` | 자주 발생하는 문제 |
| `api-changelog.md` | API 변경 이력 |

---

## 5. 시작 순서 권장

### A. "최소 동작" 우선

빠르게 동작 가능한 상태 만들기 (친구 한 명과 테스트하며 진행).

```
Step 0 → 1 → 2 → 4 (룸만, 채팅 없이) → 6 → 7 (요트)
        → 5 (채팅 추가) → 8 → 10 (배포)
        → 9 (게임 추가는 배포 후 천천히)
```

### B. "완성도 우선"

모든 기능 다 만들고 나서 배포.

```
Step 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10
```

**A 권장**. 친구들과 빨리 테스트하면서 피드백 받는 게 더 좋습니다.

---

## 6. 위험 / 주의사항

| 단계 | 위험 |
|---|---|
| Step 0 | Supabase 무료 티어 제약 (500MB DB, 5GB 전송 / 월) |
| Step 1 | 회원가입 이메일 인증 정책 (기본 ON, 친구만이면 OFF) |
| Step 4 | Realtime 구독 끊김 시 재연결 로직 필요 |
| Step 6 | Render 콜드 스타트 (15분 슬립 후 첫 요청 1분) — 게임 시작 직전 깨우기 |
| Step 7 | 결정론 주사위 검증 (백엔드 / 프론트 시드 일치) |
| Step 9 | 카드 데이터 입력 (스플렌더 100+ 카드) — 시간 많이 듦 |
| Step 10 | 환경변수 분리 (개발 / 프로덕션) |

---

## 7. 진행 추적

각 단계 완료 시 `plan.md`의 마일스톤 갱신.

```markdown
## 13. 핵심 마일스톤

| 시점 | 목표 | 상태 |
|---|---|---|
| 1주 | 로그인 + 룸 입장 가능 | ☐ |
| 3주 | 채팅 동작 | ☐ |
| 4주 | 요트 다이스 첫 플레이 | ☐ |
| ... | | |
```

체크박스 갱신하면서 진행.
