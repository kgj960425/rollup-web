# 스플렌더 대결 (Splendor Duel)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 2명 (전용) |
| 플레이 시간 | 30분 |
| 복잡도 | 1.95 |
| 구현 난이도 | 중 |
| 진행 상태 | v1 개발 대상 |

스플렌더의 2인 전용 변형. 5×5 보석 그리드, 다중 승리 조건, 두루마리 / 특권 메커니즘 추가.

---

## 2. 룰 요약

### 2.1 보석 그리드 (5×5)

25칸 그리드에 보석을 채움.
- 5색 × 4개 = 20개
- 황금(진주) 2개 + 추가 토큰

플레이어 턴에 그리드에서 직선상 연속된 보석 1~3개를 가져옴 (가로 / 세로 / 대각선).

특수: 보석 5색 모두 다른 3개 가져오면 **특권 토큰** 1개 획득.

### 2.2 발전 카드

3 레벨 (1, 2, 3). 본판처럼 공개 4장씩.

추가 효과:
- **왕관 마크**: 카드에 그려진 왕관 1~2개. 누적해서 승리 조건.
- **특권 마크**: 즉시 특권 1개 획득
- **추가 턴 마크**: 즉시 한 턴 더
- **보석 강도 마크**: 다음 보석 가져올 때 +1

### 2.3 귀족 → 두루마리

귀족 대신 두루마리. 카드 구매 시 효과:
- 보석 1개 즉시 획득
- 특권 1개
- 추가 턴
- 등

### 2.4 특권 토큰

1개를 사용해서:
- 그리드에서 보석 1개 추가 획득 (자유 위치, 직선 제한 없음)

게임에는 총 3개. 본인이 갖거나 상대가 갖거나.

### 2.5 황금(진주)

제한적. 카드 비용에 진주가 명시됨. 다른 색 대용 불가 (본판과 다름).

### 2.6 게임 종료 / 승리

세 가지 승리 조건 중 하나 달성 시 즉시 승리:
1. **명성 20점**
2. **카드 색 한 종류 10점 이상** (예: 빨강 카드들의 점수 합 10+)
3. **왕관 10개 이상**

---

## 3. 컴포넌트

### 3.1 보석 그리드

```js
// 5×5 = 25칸
// 초기에 가방에서 무작위로 채움
const GRID_SIZE = 5

function setupGrid(seed) {
  const bag = [
    ...Array(4).fill('diamond'),
    ...Array(4).fill('sapphire'),
    ...Array(4).fill('emerald'),
    ...Array(4).fill('ruby'),
    ...Array(4).fill('onyx'),
    ...Array(2).fill('pearl'),
    ...Array(3).fill('refill')  // 또는 빈 칸
  ]
  const shuffled = shuffle(bag, seed)
  // 5x5 격자에 채움 (특정 패턴, 보통 중앙부터 나선형)
  return placeInSpiral(shuffled)
}
```

### 3.2 카드 데이터

```js
{
  id: 'd_l1_001',
  level: 1,
  color: 'diamond',
  cost: { sapphire: 2, emerald: 1, ruby: 0, onyx: 0, pearl: 0 },
  points: 0,
  effects: ['crown']  // 또는 ['privilege', 'extra_turn', 'gem_strength']
}
```

### 3.3 두루마리

```js
{
  id: 's_01',
  requires: { ruby: 3, onyx: 3 },
  effects: ['gem_diamond', 'crown']  // 다이아몬드 1개 + 왕관 1개
}
```

---

## 4. 게임 흐름

```
[Setup]
  - 가방에서 5×5 그리드 채움
  - 카드 셔플, 레벨별 4장 공개
  - 두루마리 4장 공개
  - 특권 3개 (시작 플레이어 1개 들고 시작)
  - 시작 플레이어 결정

[Turn] (한 가지 선택)
  - 보석 가져오기 (1~3개 직선)
  - 카드 예약 (+ 진주 1개)
  - 카드 구매
  - 특권 사용 (위 액션과 별개로 자유 사용 가능)

[승리 체크]
  - 매 턴 후 3가지 승리 조건 검사
  - 만족 시 즉시 게임 종료

[End]
  - 결과 기록
```

---

## 5. 상태 모델

```js
{
  phase: 'playing' | 'finished',
  
  grid: [
    /* 25칸. null 또는 'diamond' / 'sapphire' / ... */
  ],
  bag: { diamond, sapphire, emerald, ruby, onyx, pearl },  // 그리드 보충용
  
  decks: { 1: count, 2: count, 3: count },
  visible: { 1: [/* 4장 */], 2: [], 3: [] },
  scrolls: [/* 두루마리 4장 */],
  privilegesAvailable: 0,  // 미획득 특권 (테이블 위)
  
  players: [
    {
      seat: 0,
      tokens: { diamond, sapphire, emerald, ruby, onyx, pearl },
      cards: { diamond: [], sapphire: [], emerald: [], ruby: [], onyx: [] },
      reserved: [/* 최대 3 */],
      scrolls: [],
      crowns: 0,
      privileges: 0,  // 보유한 특권 토큰
      points: 0,
      colorPoints: { diamond: 0, sapphire: 0, ... }  // 색별 누적 점수
    },
    { seat: 1, ... }
  ],
  
  currentSeat: 0,
  pendingExtraTurn: false,
  winner: null,
  winCondition: null  // 'points' | 'color' | 'crowns'
}
```

---

## 6. 액션 정의

### TAKE_GEMS_LINE

```js
{
  type: 'TAKE_GEMS_LINE',
  payload: {
    cells: [12, 13, 14]  // 그리드 인덱스 (직선이어야 함)
  }
}
```

검증:
- 1~3개 셀
- 직선 (가로 / 세로 / 대각선)
- 연속 (사이에 빈 칸 없음)
- 모든 셀에 보석 존재

3색 다 다르고 정확히 3개면 특권 1개 획득. (조건 확인 필요)

### USE_PRIVILEGE

```js
{
  type: 'USE_PRIVILEGE',
  payload: {
    cell: 7
  }
}
```

검증:
- 본인 특권 1개 이상
- 셀에 보석 존재

### BUY_CARD / RESERVE_CARD

스플렌더 본판과 유사. 단, 진주는 다른 색 대용 불가.

### END_TURN

대부분 액션 후 자동. 추가 턴 효과가 있는 경우 한 번 더 진행.

---

## 7. 점수 / 승리 판정

```js
function checkWin(player) {
  if (player.points >= 20) return 'points'
  
  for (const color of COLORS) {
    if (player.colorPoints[color] >= 10) return 'color'
  }
  
  if (player.crowns >= 10) return 'crowns'
  
  return null
}
```

매 액션 후 검사. 즉시 승리 (라운드 끝까지 안 감).

---

## 8. UI 구성

```
┌──────────────────────────────────────────────┐
│  [상대 영역]                                   │
│  💎2 💙3 💚1 ❤️0 🖤2 🤍0  명성:8  왕관:3       │
│  [예약: 🂠🂠]                                  │
├──────────────────────────────────────────────┤
│  [덱3] [c] [c] [c] [c]                         │
│  [덱2] [c] [c] [c] [c]                         │
│  [덱1] [c] [c] [c] [c]                         │
│                                                │
│  두루마리: [s][s][s][s]                         │
│  특권 (미획득): ⭐⭐                              │
│                                                │
│  [5×5 보석 그리드]                              │
│  💎 💙 💚 ❤️ 🖤                                 │
│  💚 ❤️ 💎 🖤 💙                                 │
│  ...                                            │
├──────────────────────────────────────────────┤
│  [본인 영역]                                    │
│  ...                                            │
└──────────────────────────────────────────────┘
```

- 그리드: 셀 클릭으로 선택, 직선 검증해서 합법한 경우만 강조
- 카드: hover 시 비용 표시, 효과 아이콘 표시
- 특권 토큰: 본인 영역에 별도 표시, 클릭으로 사용

---

## 9. 구현 포인트

### 9.1 직선 판정

```js
function isStraightLine(cells, gridSize = 5) {
  if (cells.length < 1 || cells.length > 3) return false
  if (cells.length === 1) return true
  
  const coords = cells.map(c => ({ r: Math.floor(c / gridSize), c: c % gridSize }))
  coords.sort((a, b) => (a.r - b.r) || (a.c - b.c))
  
  // 가로
  if (coords.every(c => c.r === coords[0].r)) {
    return coords.every((c, i) => c.c === coords[0].c + i)
  }
  // 세로
  if (coords.every(c => c.c === coords[0].c)) {
    return coords.every((c, i) => c.r === coords[0].r + i)
  }
  // 대각선 ↘
  if (coords.every((c, i) => c.r === coords[0].r + i && c.c === coords[0].c + i)) return true
  // 대각선 ↗
  if (coords.every((c, i) => c.r === coords[0].r + i && c.c === coords[0].c - i)) return true
  
  return false
}
```

### 9.2 그리드 보충

특정 카드 효과로 그리드 보충 시:
- bag에서 무작위로 빈 칸에 채움
- bag이 비면 보충 불가

### 9.3 특권 토큰 흐름

- 게임 시작: 3개가 테이블 위 (privilegesAvailable = 3)
- 특정 행동 (특권 마크 카드 구매 등) 시 테이블 → 본인
- 사용 시 본인 → 테이블 (또는 상대?)
- 정확한 흐름은 룰북 확인

### 9.4 즉시 승리 처리

스플렌더 본판과 다르게 라운드 끝까지 가지 않고 **즉시 종료**. 매 액션 직후 체크.

---

## 10. 개발 체크리스트

- [ ] 카드 데이터 입력
- [ ] 두루마리 데이터 입력
- [ ] 그리드 셋업 / 시각화
- [ ] 직선 판정 함수
- [ ] 보석 가져오기 액션
- [ ] 특권 메커니즘
- [ ] 카드 효과 (왕관, 추가 턴, 보석 강도, 특권)
- [ ] 두루마리 효과
- [ ] 3가지 승리 조건 판정
- [ ] UI: 그리드, 카드, 특권, 색별 점수 표시
- [ ] 2인 동기화
