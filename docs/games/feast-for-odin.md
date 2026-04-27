# 오딘을 위하여 (A Feast for Odin)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 1-4명 |
| 플레이 시간 | 30-120분 |
| 복잡도 | 3.85 |
| 구현 난이도 | 최상 |
| 진행 상태 | 설계만 |

바이킹 테마 일꾼놓기 + 타일 퍼즐. 농장 / 영지 보드를 타일로 채우면서 점수.

---

## 2. 룰 요약

### 2.1 라운드 / 일꾼

7 라운드. 라운드별 가족 추가.

각 액션 칸 1번만 사용 가능 (인원에 따라 일부 다중 사용).

### 2.2 액션 칸 (60+ 종)

| 카테고리 | 예시 |
|---|---|
| 자원 획득 | 사냥, 어업, 채굴 |
| 자원 변환 | 양털 → 옷감 |
| 거래 | 시장, 직업소개소 |
| 농장 작업 | 들판, 동물 |
| 약탈 | 단거리 / 장거리 |
| 식민지 개척 | 그린란드, 뉴펀들랜드 |
| 카드 / 무기 |

### 2.3 타일 / 보드

각 플레이어:
- 메인 보드 (영지) - 1점 칸 / -1점 칸 / 표지석
- 농장 보드
- 식민지 보드 (그린란드 등 별도)

타일 종류:
- 자원 (음식 / 가죽 / 광물 등)
- 도구 / 무기
- 가축

타일을 보드의 빈 칸에 배치. 일부 칸은 마이너스 점수 (덮으면 점수 회복), 일부는 플러스 점수.

### 2.4 식민지

배 + 자원 충족 시 그린란드 또는 페로 / 아이슬란드 / 뉴펀들랜드 식민지.

### 2.5 부양

매 라운드 끝 가족 부양 (음식 토큰 일부 소비).

### 2.6 점수

게임 끝:
- 보드 위 점수 칸 합 (+ 가산, - 차감)
- 식민지 점수
- 카드 / 도구 점수
- 미사용 칸 페널티

---

## 3. 컴포넌트

### 3.1 액션 칸

```js
const ACTION_SPACES = [
  {
    id: 'whaling',
    name: '고래 사냥',
    requirements: { weapon: 6 },
    cost: {},
    effects: [/* 음식 + 기름 */]
  },
  // ~60+개
]
```

### 3.2 타일

```js
const TILES = [
  { id: 'silver', size: { w: 1, h: 1 }, score: 1, value: 'silver' },
  { id: 'wool', size: { w: 1, h: 2 }, value: 'wool', upgrade: 'cloth' },
  { id: 'fish', size: { w: 2, h: 1 }, value: 'fish' }
]
```

타일은 사각형 (1×1 ~ 2×4 다양).

### 3.3 보드 그리드

```js
const MAIN_BOARD = {
  cells: [
    { id: 'm00', x: 0, y: 0, points: -1 },
    { id: 'm01', x: 1, y: 0, points: -1 },
    { id: 'm02', x: 2, y: 0, points: 0 },
    // ...
  ]
}
```

---

## 4. 게임 흐름 / 상태 모델

```js
{
  round: 1-7,
  
  actionSpaces: [
    { id: 'whaling', occupiedBy: null }
  ],
  
  players: [
    {
      seat: 0,
      familyMembers: 3,
      mainBoard: { /* 셀별 점유 타일 */ },
      farmBoard: { /* */ },
      colonies: ['greenland'],
      
      tiles: [/* 손에 든 미배치 타일 */],
      occupations: [],
      weapons: [/* 무기 6 8 10 */],
      ships: [/* 배 */],
      
      points: 0
    }
  ],
  
  startPlayer: 0,
  currentSeat: 0
}
```

---

## 5. 액션

### PLACE_WORKER

```js
{
  type: 'PLACE_WORKER',
  payload: {
    actionSpaceId: 'whaling',
    weaponUsed: 'weapon_8',
    choices: {/* */}
  }
}
```

### PLACE_TILE

```js
{
  type: 'PLACE_TILE',
  payload: {
    tileId: 'silver_3',
    boardId: 'main',
    cellId: 'm12',
    rotation: 0
  }
}
```

### UPGRADE_TILE (양털 → 옷감 등)

### EMIGRATE_TO_COLONY

---

## 6. 구현 포인트

### 6.1 타일 배치 검증

타일 + 회전 + 위치가 보드에 맞는지:
- 모든 셀이 빈 셀인지
- 보드 범위 안인지
- 일부 타일은 특정 셀에서 시작 강제 (해안 인접 등)

```js
function canPlaceTile(board, tile, x, y, rotation) {
  const cells = getCellsForTile(tile, x, y, rotation)
  return cells.every(c => isInBoard(c) && !board.placedAt[c.id])
}
```

### 6.2 60+ 액션 효과

각 액션 데이터화 어려운 게 많음. 함수형으로:

```js
const actionHandlers = {
  whaling: (state, player, choices) => { /* */ },
  raiding: (state, player, choices) => { /* */ },
  // ...
}
```

### 6.3 자원 / 타일 변환

양털 → 옷감, 우유 → 치즈 같은 업그레이드. 시나리오 다양.

### 6.4 식민지 개척

조건 (배 + 자원) 충족 시 식민지 보드 획득. 식민지에도 타일 배치.

### 6.5 점수 계산

각 보드의 점수 칸 합 / 차. 미사용 칸 -1.

---

## 7. UI 구성

매우 복잡. 메인 보드 + 농장 보드 + 식민지 보드 + 액션 칸 + 손패.

탭 / 줌 인터페이스 고려:
- 액션 칸 전체 보기
- 본인 보드 줌
- 손패 / 자원

---

## 8. 개발 작업량

아그리콜라보다 더 큰 작업. 타일 퍼즐 + 액션 다양성. 단일 게임에 수개월.

권장: 가장 마지막 단계. 다른 일꾼놓기 / 효과 시스템이 검증된 뒤.

---

## 9. 개발 체크리스트

- [ ] 액션 칸 데이터 (60+)
- [ ] 타일 데이터 (수십 종, 다양한 크기)
- [ ] 보드 그리드 (메인, 농장, 식민지)
- [ ] 타일 배치 검증 + 회전
- [ ] 액션 효과 핸들러
- [ ] 자원 / 타일 변환
- [ ] 무기 시스템
- [ ] 식민지 개척
- [ ] 부양 단계
- [ ] 점수 계산
- [ ] UI: 보드 줌, 액션 칸, 타일 손패
- [ ] 1-4인 동기화
