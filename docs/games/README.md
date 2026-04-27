# 게임 설계 문서

각 게임의 룰 / 데이터 / 구현 방안.

## v1 개발 대상

| 문서 | 게임 | 인원 | 시간 | 복잡도 |
|---|---|---|---|---|
| [yacht.md](./yacht.md) | 요트 다이스 | 2-8 | 20-40분 | 1.2 |
| [lexio.md](./lexio.md) | 렉시오 | 4 | 20분 | 1.5 |
| [splendor.md](./splendor.md) | 스플렌더 | 2-4 | 30분 | 1.81 |
| [splendor-pokemon.md](./splendor-pokemon.md) | 스플렌더: 포켓몬 | 2-4 | 30분 | 1.8 |
| [splendor-duel.md](./splendor-duel.md) | 스플렌더 대결 | 2 | 30분 | 1.95 |

## 향후 개발 (설계만)

| 문서 | 게임 | 인원 | 시간 | 복잡도 |
|---|---|---|---|---|
| [seven-wonders.md](./seven-wonders.md) | 7 원더스 (2판) | 3-7 | 30분 | 2.32 |
| [seven-wonders-duel.md](./seven-wonders-duel.md) | 7 원더스 대결 | 2 | 30분 | 2.23 |
| [white-castle.md](./white-castle.md) | 백로성 | 1-4 | 80분 | 3.04 |
| [dominion.md](./dominion.md) | 도미니언 | 2-4 | 30분 | 2.36 |
| [heart-of-crown.md](./heart-of-crown.md) | 하트 오브 크라운 | 2-4 | 45분 | 2.5 |
| [castles-of-burgundy.md](./castles-of-burgundy.md) | 버건디의 성 | 2-4 | 30-90분 | 3.0 |
| [puerto-rico.md](./puerto-rico.md) | 푸에르토리코 | 3-5 | 90-150분 | 3.27 |
| [agricola.md](./agricola.md) | 아그리콜라 | 1-5 | 30-150분 | 3.62 |
| [feast-for-odin.md](./feast-for-odin.md) | 오딘을 위하여 | 1-4 | 30-120분 | 3.85 |
| [brass-birmingham.md](./brass-birmingham.md) | 브라스: 버밍엄 | 2-4 | 60-120분 | 3.93 |

## 문서 표준 구조

각 게임 문서는 다음 섹션을 포함:

1. **개요** — 인원, 시간, 복잡도, 구현 난이도
2. **룰 요약** — 핵심 규칙
3. **컴포넌트** — 카드, 토큰 등 게임 구성 요소
4. **게임 흐름** — 셋업 → 턴 진행 → 종료
5. **상태 모델 (state shape)** — JSONB 구조
6. **액션 정의** — 액션 타입, payload
7. **점수 계산**
8. **UI 구성** — 화면 레이아웃
9. **구현 포인트** — 까다로운 부분
10. **확장팩** (해당 시)
