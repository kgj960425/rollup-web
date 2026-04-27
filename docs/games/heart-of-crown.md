# 하트 오브 크라운 (Heart of Crown)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 2-4명 |
| 플레이 시간 | 45분 |
| 복잡도 | 2.5 |
| 구현 난이도 | 상 (확장 포함 시 최상) |
| 진행 상태 | 설계만 |

일본의 덱빌딩 게임. 도미니언 기반 + 공주 즉위 메커니즘. 자신의 공주를 즉위시키고 계승 점수 20점 확보 시 승리.

---

## 2. 룰 요약

### 2.1 도미니언 기반

손패 5장 시작, 액션-구매-정리 페이즈는 도미니언과 동일.

### 2.2 공주 즉위

각자 게임 시작 시 공주 카드 1장을 비공개로 선택.
- 공주는 손패에 포함 안 됨, 별도 영역
- 즉위 조건 만족 시 공개 즉위
- 즉위 후 본인 공주의 효과 매 턴 발동

### 2.3 영토 카드 (특수 빅토리)

영토 카드는 코인이자 점수:
- 영토1: 0코인, 1점
- 영토2: 1코인, 2점
- 영토3: 2코인, 3점

도미니언의 영지 / 공작 / 속주와 다름.

### 2.4 시민 / 액션 카드

도미니언의 액션 카드와 유사. 하지만 종류가 더 다양:
- 즉시 효과
- 공주 즉위 보조
- 상대 방해
- 영구 효과 (장소 카드 등)

### 2.5 음모 카드

랜덤 효과. 운에 따라 강한 효과 또는 약한 효과.

### 2.6 게임 종료 / 승리

본인 공주 즉위 + 계승 점수 (영토 + 카드 점수) 20점 도달 시 즉시 승리.

---

## 3. 카드 데이터

### 기본 카드

```js
const TERRITORIES = [
  { id: 'territory_1', cost: 0, type: 'territory', coin: 0, points: 1 },
  { id: 'territory_2', cost: 3, type: 'territory', coin: 1, points: 2 },
  { id: 'territory_3', cost: 6, type: 'territory', coin: 2, points: 3 }
]

const CURSES = [
  { id: 'curse', cost: 0, type: 'curse', points: -1 }
]
```

### 공주 카드

```js
const PRINCESSES = [
  {
    id: 'laetitia',
    name: '레티시아',
    accessionCost: 8,           // 즉위 비용 (코인)
    effect: { type: 'draw_extra', amount: 1 },  // 즉위 후 매턴 효과
    description: '...'
  },
  // ...
]
```

### 시민 / 액션 카드

도미니언과 유사. 효과 시스템 동일하게 활용.

---

## 4. 상태 모델

```js
{
  phase: 'playing' | 'finished',
  
  supply: {
    territory_1: { count, card },
    territory_2: { count, card },
    territory_3: { count, card },
    curse: { count, card },
    // 시민 / 액션 카드 약 10종
  },
  intriguePile: { remaining, /* 비공개 */ },
  
  players: [
    {
      seat: 0,
      princess: { id: 'laetitia', revealed: false },
      enthroned: false,
      successionScore: 0,         // 계승 점수
      
      deck: [], hand: [], discard: [], inPlay: [],
      
      actionsRemaining: 1,
      buysRemaining: 1,
      coinsRemaining: 0
    }
  ],
  
  currentSeat: 0,
  turnPhase: 'action' | 'buy' | 'cleanup',
  winner: null
}
```

---

## 5. 액션

도미니언과 거의 동일 + 즉위 액션 추가.

### ENTHRONE_PRINCESS

```js
{
  type: 'ENTHRONE_PRINCESS',
  payload: {}
}
```

검증:
- 공주 즉위 비용을 코인으로 지불 가능
- 본인 영토에 일정 영토 카드 보유 (즉위 조건)

---

## 6. 구현 포인트

### 6.1 공주 시스템

- 게임 시작 시 비공개 공주 선택 (서로 모름)
- 즉위 시점에 공개
- 즉위 후 매 턴 효과 발동

### 6.2 효과 시스템 재사용

도미니언과 동일한 효과 시스템 사용. 공주 / 음모 효과는 추가 핸들러.

```js
// 공유 코어 활용
games/dominion-core/  # 또는 games/deckbuilder-core/
games/dominion/       # 본판
games/heart-of-crown/ # 공주 메커니즘 추가
```

### 6.3 음모 카드

음모 더미에서 무작위 뽑기. 결정론 셔플.

### 6.4 즉위 조건

본판에 따르면:
- 본인 영토에 영토 카드 일정 수 이상
- 코인 8 이상 지불

조건 정확히는 룰북 확인 필요.

---

## 7. UI 구성

도미니언 UI와 유사. 단:
- 본인 공주 카드 영역 (비공개 / 공개)
- 계승 점수 카운터 (20점 도달 시 승리)
- 즉위 버튼 (조건 충족 시 활성화)

---

## 8. 확장팩

| 확장 | 핵심 추가 요소 |
|---|---|
| 페어리 가든 | 페어리 카드, 즉시 효과 |
| 비명의 학원 | 음모 변형 |
| 마법 사탕 | 새 영구 효과 |
| 기타 | 추가 공주 / 시민 카드 |

각 확장은 카드 데이터 + 새 효과 핸들러.

---

## 9. 도미니언과 코어 공유

```
games/deckbuilder-core/
├── shuffle.js
├── phases.js
├── effect-system.js
└── basic-actions.js  # draw, discard, trash 등

games/dominion/
└── (코어 + 도미니언 카드)

games/heart-of-crown/
└── (코어 + 영토 + 공주 + 시민 카드)
```

도미니언 본판 안정화 후 코어 추출 → 하트 오브 크라운 구현 시 80% 재사용.

---

## 10. 개발 체크리스트

- [ ] 도미니언 본판 완성 후 코어 추출
- [ ] 영토 카드 / 공주 카드 / 시민 카드 데이터
- [ ] 음모 카드 데이터
- [ ] 공주 비공개 선택 / 즉위 시스템
- [ ] 계승 점수 계산
- [ ] 음모 시스템 (결정론 추첨)
- [ ] 카드 효과 (도미니언 효과 시스템 활용)
- [ ] 게임 종료 / 승리 판정
- [ ] UI: 공주 영역, 즉위 버튼, 계승 점수
- [ ] 2-4인 동기화
