# 도미니언 (Dominion)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 2-4명 |
| 플레이 시간 | 30분 |
| 복잡도 | 2.36 |
| 구현 난이도 | 상 (확장 포함 시 최상) |
| 진행 상태 | 설계만 |

덱빌딩 장르의 원조. 매 턴 본인 덱을 발전시키며, 점수 카드를 모아 최고 점수자가 승리.

---

## 2. 룰 요약

### 2.1 시작 덱

각자 시작 덱 10장:
- 동전(코퍼) 7장
- 영지(에스테이트) 3장

매 턴 시작 시 5장 드로우.

### 2.2 턴 구조 (3 단계)

1. **액션 단계**: 손에서 액션 카드 1장 사용 (기본). 카드가 +Action 주면 더 사용 가능.
2. **구매 단계**: 코인을 합산해서 카드 구매 (기본 1번).
3. **정리 단계**: 사용한 카드 + 손패 + 구매한 카드를 모두 버린 더미로. 5장 드로우.

### 2.3 카드 종류

| 종류 | 설명 |
|---|---|
| 트레저 | 코퍼(1), 실버(3), 골드(6), 플래티넘(11) |
| 빅토리 | 영지(1점), 공작(3점), 속주(6점), 식민지(10점), 정원(=총 카드/10), 저주(-1점) |
| 액션 | 효과 다양. 마을, 시장, 광산, 마녀 등 |
| 액션-어택 | 다른 플레이어에게 영향 (마녀, 도적 등) |
| 액션-반응 | 어택 방어 (해자 등) |
| 액션-기간 | 효과가 다음 턴까지 |

### 2.4 게임 종료

- 속주 더미가 비거나
- 더미 3개가 비면 게임 종료
- 점수가 가장 높은 사람 승리

### 2.5 왕국 (Kingdom)

매 게임마다 액션 카드 10종을 골라 사용. 룰북 추천 셋 또는 무작위.

---

## 3. 카드 데이터

### 기본 카드 (필수)

```js
const TREASURES = [
  { id: 'copper', cost: 0, type: 'treasure', value: 1 },
  { id: 'silver', cost: 3, type: 'treasure', value: 2 },
  { id: 'gold', cost: 6, type: 'treasure', value: 3 }
]

const VICTORIES = [
  { id: 'estate', cost: 2, type: 'victory', points: 1 },
  { id: 'duchy', cost: 5, type: 'victory', points: 3 },
  { id: 'province', cost: 8, type: 'victory', points: 6 },
  { id: 'curse', cost: 0, type: 'victory', points: -1 }
]
```

### 본판 액션 카드 (25종)

```js
const KINGDOM_BASE = [
  {
    id: 'village',
    cost: 3,
    type: 'action',
    name: '마을',
    text: '+1 카드, +2 액션',
    effects: [
      { type: 'draw', amount: 1 },
      { type: 'gain_action', amount: 2 }
    ]
  },
  {
    id: 'smithy',
    cost: 4,
    type: 'action',
    name: '대장간',
    effects: [{ type: 'draw', amount: 3 }]
  },
  {
    id: 'market',
    cost: 5,
    type: 'action',
    name: '시장',
    effects: [
      { type: 'draw', amount: 1 },
      { type: 'gain_action', amount: 1 },
      { type: 'gain_buy', amount: 1 },
      { type: 'gain_coin', amount: 1 }
    ]
  },
  // ... 25종 정도
]
```

### 효과 시스템

핵심: 카드 효과를 함수로 정의. 새 카드 추가 시 효과만 작성.

```js
// games/dominion/effects.js
export const effectHandlers = {
  draw: (state, player, payload) => { /* +N 카드 */ },
  gain_action: (state, player, payload) => { /* +N 액션 */ },
  gain_buy: (state, player, payload) => { /* +N 구매 */ },
  gain_coin: (state, player, payload) => { /* +N 코인 */ },
  gain_card: (state, player, payload) => { /* 비용 X 이하 카드 1장 */ },
  trash_from_hand: (state, player, payload) => { /* 손에서 폐기 */ },
  attack_curse: (state, target, payload) => { /* 저주 부여 */ },
  reveal_until: (state, player, payload) => { /* 조건 만족까지 공개 */ },
  // ...
}
```

복잡한 카드 (예: 도서관 - 손패 7장 될 때까지 드로우, 액션은 옆에 두기)는 별도 함수로 처리.

---

## 4. 상태 모델

```js
{
  phase: 'playing' | 'finished',
  
  // 공급 더미
  supply: {
    copper: { count: 60, card: { ... } },
    silver: { count: 40, card: { ... } },
    province: { count: 12, card: { ... } },
    village: { count: 10, card: { ... } },
    // ... 왕국 10종
  },
  trashPile: [],
  
  players: [
    {
      seat: 0,
      deck: [/* card id 배열 */],
      hand: [/* */],
      discard: [/* */],
      inPlay: [/* 이번 턴 사용 중 카드 */],
      
      actionsRemaining: 1,
      buysRemaining: 1,
      coinsRemaining: 0,
      
      duration: [/* 다음 턴까지 영향 카드 */]
    }
  ],
  
  currentSeat: 0,
  turnPhase: 'action' | 'buy' | 'cleanup',
  
  // 어택 / 반응 처리
  pendingResolution: null,
  
  winner: null
}
```

---

## 5. 액션

### PLAY_ACTION

```js
{
  type: 'PLAY_ACTION',
  payload: { cardId: 'village_3', choices: {} }
}
```

### BUY_CARD

```js
{
  type: 'BUY_CARD',
  payload: { supplyCardId: 'silver' }
}
```

### END_PHASE

```js
{
  type: 'END_PHASE'  // 액션 → 구매 → 정리
}
```

### RESOLVE_CHOICE (사용자 선택 필요한 경우)

```js
{
  type: 'RESOLVE_CHOICE',
  payload: { choiceId: '...', selection: ['copper', 'estate'] }
}
```

---

## 6. 구현 포인트

### 6.1 효과 시스템 추상화

도미니언의 핵심 어려움. 카드 효과가 매우 다양:
- 단순 효과 (+카드, +액션, +코인)
- 선택 효과 (트래시할 카드 선택)
- 어택 효과 (모든 상대에게)
- 반응 (어택 받았을 때 해자 공개)
- 조건 효과 (덱이 비면 ...)
- 다음 턴 영향 (지속 카드)

설계:
```js
// 효과 타입을 데이터로 표현
{
  id: 'witch',
  effects: [
    { type: 'draw', amount: 2 },
    { type: 'attack', target: 'others', effect: { type: 'gain_card', card: 'curse' } }
  ]
}

// 처리는 효과 핸들러가
function applyEffect(state, player, effect) {
  return effectHandlers[effect.type](state, player, effect)
}
```

복잡한 카드는 효과 데이터만으로 표현 어려움 → 카드별 함수도 허용:
```js
{
  id: 'library',
  customHandler: (state, player) => { /* 도서관 로직 */ }
}
```

### 6.2 비공개 정보

손패는 비공개. v1 단순화 방안 (공개 state)에서 v2 분리 테이블로 전환 필수.

### 6.3 어택 / 반응 처리

마녀(어택) → 다른 플레이어가 해자(반응) 가지고 있는지 확인 → 있으면 무효.

처리 큐:
```
1. 어택 카드 사용
2. 각 상대에 대해:
   a. 반응 카드 보유 확인 (해자 등)
   b. 반응 사용 여부 묻기
   c. 무효이면 패스, 아니면 어택 적용
```

### 6.4 게임 종료 판정

매 구매 후:
```js
function checkEnd(state) {
  if (state.supply.province.count === 0) return true
  const empty = Object.values(state.supply).filter(s => s.count === 0).length
  return empty >= 3
}
```

---

## 7. UI 구성

```
┌────────────────────────────────────────────┐
│  공급 더미 (왕국 + 기본)                      │
│  [코퍼60] [실버40] [골드30]                   │
│  [영지][공작][속주][저주]                     │
│  [마을][대장간][시장][...]                    │
├────────────────────────────────────────────┤
│  [상대 영역들]                                │
│  덱: 12 / 버린덤: 5 / 손: 5장                 │
├────────────────────────────────────────────┤
│  본인 영역                                    │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━                  │
│  사용 중: [village] [smithy]                  │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━                  │
│  손패: [card][card][card][card][card]        │
│                                                │
│  액션:1 구매:1 코인:3                         │
│  [페이즈 종료]                                 │
└────────────────────────────────────────────┘
```

---

## 8. 확장팩

본판만으로도 작업량 큼. 확장은 본판 안정화 + 효과 시스템 검증 후.

| 확장 | 핵심 추가 요소 |
|---|---|
| 음모 (Intrigue) | 빅토리-액션 하이브리드, 선택 효과 |
| 해변 (Seaside) | 지속 카드 (다음 턴까지) |
| 연금술 (Alchemy) | 새 자원 'Potion' |
| 번영 (Prosperity) | 플래티넘 / 식민지, 빅토리 토큰 |
| 수확 (Harvest / Cornucopia) | 다양한 카드 종류 |
| 모험 (Adventures) | 영구 토큰 |
| 길드 (Guilds) | 코인 토큰 |
| 제국 (Empires) | 빚, 랜드마크 |
| 야간 (Nocturne) | Night 페이즈 |
| 약탈 (Plunder) | 플래티넘 변형 |
| 르네상스 (Renaissance) | 프로젝트 |
| 동맹 (Allies) | 리에종 |
| 기지 (Menagerie) | 이벤트 |
| 번창 (Prosperity 2판) | 갱신 |

각 확장은:
- 카드 데이터 추가 (`cards/expansions/[확장명].js`)
- 새 효과 타입 추가 (필요 시)
- 새 메커니즘 (지속, 빚 등) → state 확장

확장 1개 추가에 1-2주 소요 예상.

---

## 9. 개발 체크리스트 (본판)

- [ ] 기본 카드 데이터 (트레저 / 빅토리)
- [ ] 본판 액션 카드 25종 데이터
- [ ] 효과 시스템 추상화
- [ ] 카드 효과 핸들러
- [ ] 덱 / 손 / 버린 더미 / 사용중 관리
- [ ] 셔플 (덱 비면 버린덤 셔플해서 새 덱)
- [ ] 3 페이즈 진행
- [ ] 어택 / 반응 처리
- [ ] 게임 종료 판정
- [ ] 점수 계산 (정원 카드 등 특수)
- [ ] UI: 공급, 손패, 본인 정보
- [ ] 비공개 손패 처리
- [ ] 2-4인 동기화
