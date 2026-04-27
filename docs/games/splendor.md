# 스플렌더 (Splendor)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 2-4명 |
| 플레이 시간 | 30분 |
| 복잡도 | 1.81 |
| 구현 난이도 | 하 |
| 진행 상태 | v1 개발 대상 |

보석 토큰을 모아 발전 카드를 구매하고, 명성 점수 15점에 먼저 도달하면 승리.

---

## 2. 룰 요약

### 보석 / 토큰

5가지 색 보석 + 황금(조커):

| 색 | 영문 | 인원별 토큰 수 |
|---|---|---|
| 다이아몬드 (흰색) | diamond | 4 / 5 / 7 |
| 사파이어 (파랑) | sapphire | 4 / 5 / 7 |
| 에메랄드 (초록) | emerald | 4 / 5 / 7 |
| 루비 (빨강) | ruby | 4 / 5 / 7 |
| 오닉스 (검정) | onyx | 4 / 5 / 7 |
| 황금 (조커) | gold | 5 (고정) |

(2인 / 3인 / 4인)

### 발전 카드

3 레벨 (1, 2, 3). 각 레벨마다 더미 + 공개 4장.

각 카드:
- 비용 (보석 색별 개수)
- 보너스 (영구 1장의 보석으로 작용)
- 명성 점수 (0 ~ 5점 정도)

### 귀족 타일

게임 시작 시 (인원수 + 1)장 공개. 각각:
- 요구 보너스 (예: 다이아몬드 4 + 사파이어 4)
- 명성 점수 3점

조건 충족 시 자동으로 본인 앞에 옴.

### 턴 액션 (택 1)

| 액션 | 설명 |
|---|---|
| 다른 색 토큰 3개 | 서로 다른 색 3개 가져오기 |
| 같은 색 토큰 2개 | 그 색 더미에 4개 이상일 때만 |
| 카드 구매 | 비용 지불해서 공개 또는 예약 카드 구매 |
| 카드 예약 + 황금 | 카드 예약 (손패에 두고 구매 대기) + 황금 1개 |

### 토큰 한도

턴 종료 시 토큰 10개 초과면 초과분 반납.

### 황금

황금 1개 = 다른 색 보석 1개로 사용 가능 (구매 시).

### 보너스

구매한 카드는 본인 앞에 색별로 쌓임. 영구 보석으로 작용 (다음 구매 시 비용 차감).

### 게임 종료

누군가 명성 15점 도달 시 그 라운드 끝까지 진행 → 가장 점수 높은 사람 승리. 동점 시 산 카드 적은 사람 승리.

---

## 3. 컴포넌트

### 3.1 카드 데이터

```js
// games/splendor/cards/base.js

export const LEVEL_1 = [
  // 40장 정도. 각 카드 형태:
  // { id, level: 1, color, cost: { diamond, sapphire, emerald, ruby, onyx }, points }
  { id: 'l1_001', level: 1, color: 'diamond', cost: { sapphire: 1, emerald: 1, ruby: 1, onyx: 1 }, points: 0 },
  { id: 'l1_002', level: 1, color: 'diamond', cost: { sapphire: 1, emerald: 2, ruby: 1, onyx: 1 }, points: 0 },
  // ...
]

export const LEVEL_2 = [
  // 30장
]

export const LEVEL_3 = [
  // 20장
]

export const NOBLES = [
  // 10장
  { id: 'n_01', requires: { diamond: 4, sapphire: 4 }, points: 3 },
  // ...
]
```

전체 카드 목록은 BGG 또는 룰북에서 추출. v1 작업 시 카드 데이터 입력 필요.

### 3.2 토큰 카운트

```js
function initialTokens(playerCount) {
  const colors = playerCount === 2 ? 4 : playerCount === 3 ? 5 : 7
  return {
    diamond: colors,
    sapphire: colors,
    emerald: colors,
    ruby: colors,
    onyx: colors,
    gold: 5
  }
}
```

---

## 4. 게임 흐름

```
[Setup]
  - 카드 셔플 (시드)
  - 레벨별 4장씩 공개
  - 인원수+1 귀족 공개
  - 토큰 셋팅
  - 시작 플레이어 결정

[Turn]
  - 액션 선택 (4가지 중 1)
  - 검증 + 적용
  - 귀족 자동 획득 검사
  - 토큰 한도 (10개) 검사
  - 명성 15점 도달자 표시
  - 다음 플레이어로

[End]
  - 마지막 플레이어 턴 종료 시 점수 비교
  - 최고 점수자 승리
```

---

## 5. 상태 모델

```js
{
  phase: 'playing' | 'finished',
  
  // 공용 보드
  tokens: { diamond, sapphire, emerald, ruby, onyx, gold },
  decks: {
    1: { remaining: 36, /* 비공개 */ },
    2: { remaining: 26 },
    3: { remaining: 16 }
  },
  visible: {
    1: [/* card 객체 4장 */],
    2: [/* 4장 */],
    3: [/* 4장 */]
  },
  nobles: [/* 귀족 카드 배열 */],
  
  // 플레이어
  players: [
    {
      seat: 0,
      tokens: { diamond: 0, sapphire: 0, emerald: 0, ruby: 0, onyx: 0, gold: 0 },
      cards: { diamond: [/*card*/], sapphire: [], emerald: [], ruby: [], onyx: [] },
      reserved: [/* 최대 3장 */],
      nobles: [/* 획득 귀족 */],
      points: 0
    },
    // ...
  ],
  
  currentSeat: 0,
  finalRoundTriggered: false,
  finalRoundStartSeat: null,
  winner: null
}
```

---

## 6. 액션 정의

### TAKE_3_DIFFERENT

```js
{
  type: 'TAKE_3_DIFFERENT',
  payload: {
    colors: ['diamond', 'emerald', 'ruby']
  }
}
```

검증:
- 3가지 다른 색
- 각 색에 토큰이 1개 이상 남아있음
- 본인 토큰 합계가 가져온 후 10 이하 (또는 초과 시 다음 단계에서 반납)

### TAKE_2_SAME

```js
{
  type: 'TAKE_2_SAME',
  payload: { color: 'sapphire' }
}
```

검증:
- 그 색 토큰이 4개 이상 남아 있음

### BUY_CARD

```js
{
  type: 'BUY_CARD',
  payload: {
    source: 'visible' | 'reserved',
    cardId: 'l1_001',
    goldUsed: { sapphire: 1 }  // 어떤 색 대신 황금을 쓸지
  }
}
```

검증:
- 카드 위치 (visible 또는 본인 reserved)
- 비용 - 본인 보너스 = 실제 지불해야 할 토큰
- 본인 토큰 + 황금이 그 비용을 충당

### RESERVE_CARD

```js
{
  type: 'RESERVE_CARD',
  payload: {
    source: 'visible' | 'deck_top',
    level: 1 | 2 | 3,
    cardId: 'l1_001'  // visible인 경우만
  }
}
```

검증:
- 본인 reserved 3장 미만
- 황금이 있으면 1개 받음 (없으면 못 받음)

### RETURN_TOKENS (10개 초과 시)

```js
{
  type: 'RETURN_TOKENS',
  payload: {
    tokens: { sapphire: 1, ruby: 1 }
  }
}
```

---

## 7. 점수 계산

매 턴 카드 / 귀족 획득 시 즉시 갱신.

```js
function calculatePoints(player) {
  const cardPoints = Object.values(player.cards)
    .flat()
    .reduce((sum, c) => sum + c.points, 0)
  const noblePoints = player.nobles.reduce((sum, n) => sum + n.points, 0)
  return cardPoints + noblePoints
}
```

15점 도달 시 finalRoundTriggered = true. 현재 라운드까지 (시작 플레이어 직전까지) 마치고 종료.

---

## 8. UI 구성

```
┌─────────────────────────────────────────────────┐
│  [귀족 1] [귀족 2] [귀족 3]                      │
├─────────────────────────────────────────────────┤
│  레벨3: [덱] [card] [card] [card] [card]         │
│  레벨2: [덱] [card] [card] [card] [card]         │
│  레벨1: [덱] [card] [card] [card] [card]         │
├─────────────────────────────────────────────────┤
│  토큰: 💎4 💙5 💚5 ❤️5 🖤5 ⭐5                    │
├─────────────────────────────────────────────────┤
│  플레이어 영역 (4분할)                            │
│  ┌─ 본인 ──────────────────────────────────┐    │
│  │ 보너스: 💎2 💙1 💚3 ❤️0 🖤2              │    │
│  │ 토큰:   💎1 💙2 💚0 ❤️1 🖤0 ⭐1          │    │
│  │ 예약: [🂠] [🂠]                          │    │
│  │ 명성: 8점                                │    │
│  └──────────────────────────────────────────┘    │
└─────────────────────────────────────────────────┘
```

- 토큰: 그리드, 클릭으로 선택, 3개 다른 색 / 2개 같은 색 자동 판정
- 카드: hover 시 비용 표시, 클릭으로 선택 → "구매 / 예약" 버튼
- 본인 보너스는 색별로 카드 부채꼴 표시
- 차례 표시: 펄스
- 명성 도달 시: 컨페티 + 알림

---

## 9. 구현 포인트

### 9.1 황금 자동 사용 vs 수동

비용 부족 시 황금으로 자동 충당하면 사용성 좋음. 단, 사용자가 황금 아끼고 싶을 수도 있어서 옵션 제공:
- 자동: 부족분만큼 황금 사용
- 수동: 사용자가 황금 사용 색 선택

v1: 자동 (단순함). 향후 옵션 추가.

### 9.2 토큰 한도 처리

10개 초과 시:
- 액션 후 자동으로 "반납할 토큰 선택" 모달 띄움
- 합계가 10이 될 때까지 토큰 클릭

### 9.3 귀족 동시 획득

조건 충족 귀족이 2명 이상이면 사용자가 1명 선택. (1턴에 1명 획득 룰)

### 9.4 게임 종료 판정

- 누군가 15점 도달 → finalRoundTriggered, finalRoundStartSeat = (15점 도달한 사람 다음 사람)
- 그 후 시작 플레이어로 돌아오면 종료

---

## 10. 확장팩

| 확장 | 핵심 추가 요소 |
|---|---|
| 도시 (Cities of Splendor) | 귀족 대신 도시 - 점수 + 보너스 + 카드 조건 |
| 무역상의 길 (Trading Posts) | 구매 시 무역상 토큰 획득, 보너스 |
| 동방의 기적 (Orient) | 0레벨 카드 (특수 효과: 카드 합치기, 즉시 획득 등) |

각 확장은 카드 데이터 + 효과 함수만 추가하면 되도록 설계. 본판 안정화 후 추가.

```js
// games/splendor/cards/expansions/cities.js
export const CITIES = [/* ... */]

// games/splendor/cards/expansions/trading-posts.js
export const TRADING_POSTS = [/* ... */]

// games/splendor/cards/expansions/orient.js
export const ORIENT_LEVEL_0 = [/* ... */]
```

---

## 11. 개발 체크리스트

- [ ] 카드 데이터 입력 (레벨 1, 2, 3 + 귀족)
- [ ] 토큰 / 덱 / 보드 셋업
- [ ] 4가지 액션 검증 + 적용
- [ ] 황금 사용 로직
- [ ] 토큰 한도 처리
- [ ] 귀족 자동 획득
- [ ] 점수 계산 + 종료 조건
- [ ] UI: 보드, 카드, 토큰, 플레이어 영역
- [ ] 카드 구매 시 애니메이션 (카드 → 본인 보너스)
- [ ] 토큰 이동 애니메이션
- [ ] 2-4인 모드 동기화
