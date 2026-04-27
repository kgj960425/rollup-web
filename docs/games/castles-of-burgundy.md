# 버건디의 성 (The Castles of Burgundy)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 2-4명 |
| 플레이 시간 | 30-90분 |
| 복잡도 | 3.0 |
| 구현 난이도 | 상 |
| 진행 상태 | 설계만 |

주사위 2개로 보드 타일을 영지에 배치해 발전시키는 게임. 5 라운드 × 5 턴.

---

## 2. 룰 요약

### 2.1 영지 보드

각자 개인 보드. 다양한 모양(헥스 그리드)으로 구성된 영지.
- 6가지 색 영역
- 각 영역에 타일을 채워야 함

영지 보드는 여러 종류 (개인보드 1~9). 게임 시작 시 본인 보드 1장 선택.

### 2.2 중앙 보드

5 라운드, 라운드당 5 턴. 라운드마다 새 타일이 중앙에 셋업.

중앙 보드 영역:
- 6 색깔별 타일 (에코, 동물, 건물, 지식, 도시, 운송)
- 검은 타일 (광물)
- 시장 (운송)

### 2.3 턴 액션

각 플레이어 턴 시작 시 주사위 2개 굴림. 4가지 행동 중 2번 (각 주사위로 1번씩):

| 행동 | 주사위 사용 |
|---|---|
| 중앙에서 타일을 본인 임시영역으로 | 주사위 눈 = 그 타일 영역 번호 |
| 임시영역 타일을 본인 영지에 배치 | 주사위 눈 = 영지 위치 번호 |
| 광물 2개 거래 (중앙 시장) | 주사위 눈 무관 |
| 노동자 2개 받기 | 주사위 눈 무관 |

### 2.4 노동자

노동자 1명 = 주사위 눈 1 변경 가능.

### 2.5 타일 종류 / 효과

| 색 | 효과 |
|---|---|
| 초록 (목초지) | 동물 타일 - 수익 점수 |
| 노랑 (지식) | 영구 효과 |
| 빨강 (건물) | 즉시 효과 (추가 행동 등) |
| 파랑 (선박) | 출하, 운송 보너스 |
| 회색 (도시) | 점수 + 인접 도시 보너스 |
| 검정 (광물) | 거래 자원 |

### 2.6 영지 채우기

같은 색 영역을 모두 채우면 즉시 점수 + 보너스.

### 2.7 게임 종료 / 점수

5 라운드 후:
- 시작 점수 (각 영역 채울 때 즉시 받은 점수)
- 동물 / 도시 / 지식 보너스
- 광물 / 노동자 잔여 (소량)
- 가장 높은 점수자 승리

---

## 3. 컴포넌트

### 3.1 영지 보드

```js
const ESTATE_BOARDS = [
  {
    id: 'estate_1',
    cells: [
      { id: 'c01', region: 1, color: 'green', neighbors: ['c02', 'c03'] },
      { id: 'c02', region: 1, color: 'green', neighbors: ['c01', 'c04'] },
      // ...
    ]
  },
  // ...
]
```

### 3.2 타일 데이터

```js
const TILES = [
  { id: 'animal_sheep', color: 'green', dieValue: 3, type: 'animal', subtype: 'sheep' },
  { id: 'building_carpenter', color: 'red', dieValue: 4, type: 'building', effect: 'free_action' },
  // ...
]
```

### 3.3 중앙 보드 라운드 셋업

매 라운드 시작 시 6 영역에 무작위 타일 배치:
- 영역 2~6에 인원수에 따라 다수의 타일
- 시장 영역도 타일 배치

---

## 4. 상태 모델

```js
{
  round: 1-5,
  turn: 1-5,
  
  centralBoard: {
    regions: {
      2: [/* tile id 배열 */],
      3: [],
      4: [],
      5: [],
      6: [],
      market: []
    }
  },
  
  players: [
    {
      seat: 0,
      estateBoardId: 'estate_3',
      placedTiles: { /* cellId: tileId */ },
      tempArea: [/* 임시 보관 (최대 3) */],
      minerals: 0,
      workers: 0,
      shipped: 0,
      points: 0,
      
      // 매턴 새로 굴림
      dice: [3, 5],
      diceUsed: [false, false]
    }
  ],
  
  currentSeat: 0,
  winner: null
}
```

---

## 5. 액션

### ROLL_DICE (자동, 턴 시작 시)

### USE_DIE_TAKE_TILE

```js
{
  type: 'USE_DIE_TAKE_TILE',
  payload: {
    dieIndex: 0,           // 0 또는 1
    tileId: 'animal_001',
    region: 3,
    workersUsed: 0
  }
}
```

### USE_DIE_PLACE_TILE

```js
{
  type: 'USE_DIE_PLACE_TILE',
  payload: {
    dieIndex: 0,
    tileId: 'animal_001',
    cellId: 'c12',
    workersUsed: 0
  }
}
```

### USE_DIE_TRADE_MINERAL

```js
{
  type: 'USE_DIE_TRADE_MINERAL',
  payload: { dieIndex: 0 }
}
```

### USE_DIE_GAIN_WORKERS

```js
{
  type: 'USE_DIE_GAIN_WORKERS',
  payload: { dieIndex: 0 }
}
```

---

## 6. 구현 포인트

### 6.1 헥스 그리드

영지 보드는 헥스 (육각형) 그리드. 인접 셀 / 영역 판정.

```js
function getRegionCells(boardId, regionId) {
  return ESTATE_BOARDS[boardId].cells.filter(c => c.region === regionId)
}

function isRegionComplete(player, regionId) {
  const cells = getRegionCells(player.estateBoardId, regionId)
  return cells.every(c => player.placedTiles[c.id])
}
```

### 6.2 영역 완성 보너스

영역 완성 즉시:
- 영역 크기에 따른 점수
- 라운드별 추가 보너스 (매 라운드 트랙)

### 6.3 타일 효과

- 빨간 타일: 즉시 추가 행동 (다양함)
- 노란 타일: 영구 보너스 (점수 추가, 자원 변환 등)
- 파란 타일: 출하 (광물 → 점수)
- 회색 타일: 도시 - 인접 다른 도시 색 모두 다르면 큰 점수

### 6.4 결정론 주사위

```js
function rollDice(seed, round, turn, seat) {
  const rng = seedrandom(`${seed}_${round}_${turn}_${seat}`)
  return [Math.floor(rng() * 6) + 1, Math.floor(rng() * 6) + 1]
}
```

---

## 7. UI 구성

```
┌────────────────────────────────────────────┐
│ 라운드 2/5  턴 3/5                         │
├────────────────────────────────────────────┤
│           [중앙 보드]                       │
│  영역2: [t][t][t]                           │
│  영역3: [t][t]                              │
│  영역4: [t][t][t]                           │
│  영역5: [t]                                 │
│  영역6: [t][t][t]                           │
│  시장:  [t][t]                              │
├────────────────────────────────────────────┤
│ 본인 주사위: [3][5]  노동자: 2 광물: 4      │
│ 임시: [t][t]                                 │
├────────────────────────────────────────────┤
│           [본인 영지 (헥스)]                 │
│  ⬡ ⬡ ⬡ ⬡                                   │
│ ⬡ ⬡ ⬡ ⬡ ⬡                                  │
│  ⬡ ⬡ ⬡ ⬡                                   │
└────────────────────────────────────────────┘
```

헥스 SVG로 구현. 각 셀에 타일 색 표시, 영역별 테두리.

---

## 8. 개발 체크리스트

- [ ] 영지 보드 데이터 (헥스 그리드)
- [ ] 타일 데이터 (색별 효과)
- [ ] 라운드별 중앙 보드 셋업 (결정론)
- [ ] 주사위 시스템
- [ ] 노동자 / 주사위 변경
- [ ] 4가지 행동
- [ ] 영역 완성 판정 / 보너스
- [ ] 타일 효과 (즉시 / 영구 / 출하)
- [ ] 점수 계산
- [ ] UI: 헥스 그리드, 중앙 보드, 주사위
- [ ] 2-4인 동기화

확장팩 (선택지):
- 다양한 영지 보드 추가본
- 새 타일 종류
