# Rollup 문서

전체 계획서: [plan.md](./plan.md)
실제 구현 단계: [implementation-plan.md](./implementation-plan.md)
단계별 가이드: [steps/](./steps/README.md)

## 아키텍처 (architecture/)

| 문서 | 내용 |
|---|---|
| [data-model.md](./architecture/data-model.md) | Supabase 테이블 / RLS / 인덱스 |
| [sync-strategy.md](./architecture/sync-strategy.md) | 실시간 동기화, 결정론 셔플 |
| [folder-structure.md](./architecture/folder-structure.md) | 폴더 구조, 게임 폴더 표준 |
| [auth-room.md](./architecture/auth-room.md) | 인증, 룸 시스템 |
| [chat-system.md](./architecture/chat-system.md) | 채팅, GIF, 이모지 |
| [feedback-effects.md](./architecture/feedback-effects.md) | 흔들기, 애니메이션 |
| [backend.md](./architecture/backend.md) | 백엔드 (FastAPI) 아키텍처 |

## UI 설계 (ui/)

| 문서 | 내용 |
|---|---|
| [design-system.md](./ui/design-system.md) | 컬러 / 폰트 / 간격 토큰 |
| [components.md](./ui/components.md) | 공통 컴포넌트 명세 |
| [information-architecture.md](./ui/information-architecture.md) | 메뉴, 페이지, 라우트 |
| [history-system.md](./ui/history-system.md) | 히스토리 데이터 / UI |
| [coin-system.md](./ui/coin-system.md) | 게임 화폐 |
| [wireframes/](./ui/wireframes/README.md) | 페이지별 와이어프레임 (12개) |

(작성 예정: interactions, game-screens)

## 단계별 가이드 (steps/)

| 단계 | 문서 |
|---|---|
| Step 0 | [step-0-setup.md](./steps/step-0-setup.md) |
| Step 1+ | (해당 단계 시작 시 작성) |

## 게임 (games/)

전체 인덱스: [games/README.md](./games/README.md)

### v1 개발 대상

| 문서 | 게임 |
|---|---|
| [yacht.md](./games/yacht.md) | 요트 다이스 |
| [lexio.md](./games/lexio.md) | 렉시오 |
| [splendor.md](./games/splendor.md) | 스플렌더 |
| [splendor-pokemon.md](./games/splendor-pokemon.md) | 스플렌더: 포켓몬 |
| [splendor-duel.md](./games/splendor-duel.md) | 스플렌더 대결 |

### 향후 개발 (설계만)

| 문서 | 게임 |
|---|---|
| [seven-wonders.md](./games/seven-wonders.md) | 7 원더스 (2판) |
| [seven-wonders-duel.md](./games/seven-wonders-duel.md) | 7 원더스 대결 |
| [white-castle.md](./games/white-castle.md) | 백로성 |
| [dominion.md](./games/dominion.md) | 도미니언 |
| [heart-of-crown.md](./games/heart-of-crown.md) | 하트 오브 크라운 |
| [castles-of-burgundy.md](./games/castles-of-burgundy.md) | 버건디의 성 |
| [puerto-rico.md](./games/puerto-rico.md) | 푸에르토리코 |
| [agricola.md](./games/agricola.md) | 아그리콜라 |
| [feast-for-odin.md](./games/feast-for-odin.md) | 오딘을 위하여 |
| [brass-birmingham.md](./games/brass-birmingham.md) | 브라스: 버밍엄 |

## 가이드 (guides/)

| 문서 | 내용 |
|---|---|
| [tailwind-framer-guide.md](./guides/tailwind-framer-guide.md) | Tailwind + Framer Motion |

## 백엔드

별도 레포: `rollup_v2-core` (FastAPI). `architecture/backend.md` 참고.
