# 푸에르토리코 (Puerto Rico)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 3-5명 |
| 플레이 시간 | 90-150분 |
| 복잡도 | 3.27 |
| 구현 난이도 | 상 |
| 진행 상태 | 설계만 |

식민지 운영 게임의 고전. 매 라운드 역할을 골라 그 행동을 모두가 수행하지만, 고른 사람만 추가 보너스.

---

## 2. 룰 요약

### 2.1 역할 (Roles)

총 7가지 역할 (인원수에 따라 6 또는 7):

| 역할 | 행동 | 추가 보너스 |
|---|---|---|
| 정착민 (Settler) | 농장 타일 1장 받기 | 채석장 가능 |
| 시장 (Mayor) | 식민지인 추가 + 분배 | 식민지인 1명 더 |
| 건축가 (Builder) | 건물 구매 | 1코인 할인 |
| 농부 (Craftsman) | 농장 가동 (작물 생산) | 추가 작물 1개 |
| 상인 (Trader) | 작물 판매 | 1코인 추가 |
| 선장 (Captain) | 배에 작물 출하 | 추가 1점 |
| 금광 (Prospector) | 1코인 받기 | (혼자만 받음) |

(인원수별 역할 수 다름)

### 2.2 라운드 구조

라운드 = 모든 플레이어가 한 번씩 역할 선택. 시계방향.
- 시작 플레이어부터 역할 선택 → 본인 → 시계방향 모두 그 행동
- 다음 플레이어가 다른 역할 선택 → ...
- 모두 한 번씩 선택하면 라운드 종료
- 안 고른 역할에 1코인씩 추가 (다음 라운드 보너스)

### 2.3 농장 / 작물

작물 5종: 옥수수, 인디고, 설탕, 커피, 담배.
- 옥수수: 가공 시설 불필요
- 나머지: 가공소(인디고염색소, 설탕정제소 등) 필요

### 2.4 식민지인 / 노동력

식민지인이 농장 / 가공소에 배치되어야 가동.

### 2.5 건물

도시에 건물 짓기. 효과 다양:
- 큰 건물: 게임 끝 점수
- 작은 건물: 즉시 / 영구 효과

### 2.6 출하

선장 행동 시 작물을 배에 실어 점수.
- 같은 작물끼리만 한 배
- 더 많이 실으면 점수 큼

### 2.7 게임 종료

3가지 중 하나 만족:
- 식민지인 더미 비움
- 빅토리 포인트 토큰 다 분배
- 누군가 도시(건물 슬롯) 다 채움

가장 점수 높은 자 승리. 점수 = 출하 점수 + 건물 점수 + 큰 건물 보너스.

---

## 3. 컴포넌트

### 3.1 역할 카드

```js
const ROLES = [
  { id: 'settler', name: '정착민', bonus: { type: 'quarry' } },
  { id: 'mayor', name: '시장', bonus: { type: 'extra_colonist' } },
  // ...
]
```

### 3.2 농장 타일

```js
const PLANTATION_TYPES = ['corn', 'indigo', 'sugar', 'tobacco', 'coffee', 'quarry']
```

### 3.3 건물

```js
const BUILDINGS = [
  // 작은 건물 (1슬롯)
  { id: 'small_indigo_plant', cost: 1, slots: 1, type: 'production', produces: 'indigo' },
  { id: 'small_market', cost: 1, slots: 1, type: 'small_market', effect: { type: 'sell_bonus', amount: 1 } },
  
  // 큰 건물 (1슬롯)
  { id: 'guild_hall', cost: 10, slots: 1, type: 'big_building', endGameBonus: 'production' },
  // ...
]
```

---

## 4. 상태 모델

```js
{
  round: 1,
  
  roles: [
    { id: 'settler', coinBonus: 0, takenBy: null },
    // ...
  ],
  currentRole: null,
  
  startPlayer: 0,
  currentSeat: 0,
  
  supplies: {
    plantationDeck: 50,
    plantationVisible: [/* */],
    quarriesAvailable: 8,
    colonistShip: 4,
    colonistsRemaining: 75,
    coinPool: 100,
    
    cropsRemaining: { corn: 10, indigo: 11, sugar: 11, tobacco: 9, coffee: 9 },
    ships: [
      { capacity: 4, currentCrop: null, count: 0 },
      { capacity: 5, currentCrop: null, count: 0 },
      { capacity: 6, currentCrop: null, count: 0 }
    ],
    tradingHouse: [/* 최대 4 작물 */],
    
    buildingsAvailable: { /* id: count */ }
  },
  
  players: [
    {
      seat: 0,
      coins: 2,
      vp: 0,
      
      plantations: [/* 12 슬롯, 각 { type, colonist } */],
      buildings: [/* 12 슬롯, 각 { id, colonists } */],
      colonistsAvailable: 0,  // 미배치
      
      crops: { corn: 0, indigo: 0, sugar: 0, tobacco: 0, coffee: 0 }
    }
  ],
  
  winner: null
}
```

---

## 5. 액션

### CHOOSE_ROLE

```js
{
  type: 'CHOOSE_ROLE',
  payload: { roleId: 'builder' }
}
```

### ROLE_ACTIONS

각 역할마다 다른 액션. 예:

#### BUILDER
```js
{
  type: 'BUILD',
  payload: { buildingId: 'small_indigo_plant', useQuarryDiscount: 0 }
}
```

#### SETTLER
```js
{
  type: 'TAKE_PLANTATION',
  payload: { plantationType: 'corn', useQuarry: false }
}
```

#### CAPTAIN (강제 출하)
```js
{
  type: 'SHIP_CROP',
  payload: { shipIndex: 0, cropType: 'corn', amount: 3 }
}
```

#### MAYOR (식민지인 분배)
```js
{
  type: 'DISTRIBUTE_COLONISTS',
  payload: { distribution: { 'plantation_0': 1, 'building_2': 2 } }
}
```

### END_ROLE_ACTION

본인 행동 끝, 다음 플레이어로.

---

## 6. 구현 포인트

### 6.1 라운드 시스템

```
시작 플레이어가 역할 선택
  → 모든 플레이어가 그 역할 행동 (시작자부터 시계방향, 시작자만 보너스)
  → 다음 플레이어가 다른 역할 선택
  → ...
  → 모두 한 번씩 선택했으면 라운드 종료
```

### 6.2 강제 출하 (선장 역할)

선장 역할 시 모든 플레이어가 강제로 출하:
- 가능하면 반드시 출하
- 출하 못 하면 작물 보관 (창고 슬롯 1개 + 보관 가능 종류 별도 룰)

### 6.3 채석장 / 농장

- 채석장은 정착민 액션 보너스로 받음 (max 1개씩)
- 채석장은 건물 짓기 비용 할인 (1코인)

### 6.4 건물 효과

큰 건물 효과는 게임 종료 시 보너스. 그 외 건물은 즉시 / 영구.

---

## 7. UI 구성

```
┌─────────────────────────────────────────────┐
│ 라운드 4  현재 역할: 건축가                  │
│ 가용 역할: [정착민+1] [시장] [농부+2] [상인]  │
├─────────────────────────────────────────────┤
│ 자원: 식민지인 3 / 작물 더미 / 배 / 거래소   │
├─────────────────────────────────────────────┤
│ [상대 1: 도시 + 농장]                         │
│ [상대 2: 도시 + 농장]                         │
├─────────────────────────────────────────────┤
│ [본인 영역]                                   │
│ ┌────────┐  ┌────────┐                      │
│ │ 농장 12 │  │ 도시 12 │                      │
│ │ 슬롯    │  │ 슬롯    │                      │
│ └────────┘  └────────┘                      │
│ 코인:5 점수:8                                 │
└─────────────────────────────────────────────┘
```

---

## 8. 개발 체크리스트

- [ ] 역할 카드 + 보너스
- [ ] 농장 / 채석장 시스템
- [ ] 건물 데이터 + 효과
- [ ] 식민지인 시스템 (배치, 추가)
- [ ] 5종 작물 + 가공소
- [ ] 출하 / 거래소
- [ ] 라운드 진행 (역할 순환)
- [ ] 강제 행동 (선장)
- [ ] 게임 종료 3 조건
- [ ] 점수 계산 (출하 + 건물 + 큰 건물)
- [ ] UI: 농장 / 도시 / 자원
- [ ] 3-5인 동기화

---

## 9. 참고

푸에르토리코는 인종 / 식민지 표현 논란이 있어 새 판본은 테마를 변경. 본 구현은 메커니즘 위주로 다루며 시각적 표현은 중립적으로.
