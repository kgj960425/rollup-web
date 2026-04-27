# 렉시오 (Lexio)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 4명 (전용) |
| 플레이 시간 | 20분 |
| 복잡도 (BGG weight) | 1.5 |
| 구현 난이도 | 하 |
| 진행 상태 | v1 개발 대상 |

홀덤 핸드 + 빅투 / 대부호 (President) 류의 카드 셰딩 게임. 손패를 가장 먼저 비우는 사람이 승리.

---

## 2. 룰 요약

### 카드 구성
- 숫자 1 ~ 15
- 4가지 슈트 (또는 색)
- 총 60장 (= 4명 × 15장)
- 각 카드는 숫자와 슈트로 강도 비교

### 카드 강도
- 숫자 우선 비교 (큰 숫자 강함)
- 같은 숫자면 슈트 비교 (정해진 순서)

### 게임 시작
- 60장 모두 셔플
- 각자 15장씩 받음
- 다이아몬드 1번 카드를 가진 사람부터 시작 (또는 최약 카드 보유자)

### 턴 진행
1. 시작 플레이어가 카드 조합을 냄 (선)
2. 다음 플레이어부터 시계방향:
   - 같은 종류, 더 강한 조합으로 누르거나
   - 패스
3. 한 바퀴 돌아 모두 패스하면, 마지막으로 낸 사람이 새 선
4. 손패가 0이 된 첫 사람이 라운드 승리

### 합법 조합

| 조합 | 매수 | 비교 |
|---|---|---|
| 싱글 | 1 | 숫자 / 슈트 |
| 페어 | 2 | 같은 숫자 2장. 더 큰 숫자가 강함 |
| 트리플 | 3 | 같은 숫자 3장 |
| 스트레이트 | 5 | 연속 숫자 (다른 슈트 OK), 끝 숫자가 큰 게 강함 |
| 플러시 | 5 | 같은 슈트 5장. 슈트 우선, 숫자 합산 |
| 풀하우스 | 5 | 트리플 + 페어. 트리플 숫자가 큰 게 강함 |
| 포카드 + 1장 | 5 | 같은 숫자 4장 + 아무거나 1장 |
| 스트레이트 플러시 | 5 | 같은 슈트 연속 5장 |

조합 타입이 다르면 비교 불가 (단, 5장 조합끼리는 강한 조합이 약한 조합 누름: 풀하우스 < 포카드 < 스트레이트 플러시)

### 승점 / 라운드 (변형)

여러 라운드 반복 시:
- 1등이 끝났을 때, 남은 손패 수만큼 나머지 플레이어 감점
- 2번 카드를 손에 쥔 채 끝나면 더블 감점 (등 변형 룰)

v1: **단판** 우선 구현. 라운드 시스템은 향후.

---

## 3. 컴포넌트

```js
// games/lexio/cards/base.js
export const SUITS = ['black', 'red', 'yellow', 'green']  // 강도 순
export const SUIT_RANK = { black: 0, red: 1, yellow: 2, green: 3 }

export function buildDeck() {
  const cards = []
  for (let num = 1; num <= 15; num++) {
    for (const suit of SUITS) {
      cards.push({
        id: `${suit}_${num}`,
        number: num,
        suit
      })
    }
  }
  return cards
}
```

---

## 4. 게임 흐름

```
[Setup]
  - 덱 셔플 (시드)
  - 4명에게 15장씩 분배
  - 가장 약한 카드 (검은 1) 가진 사람이 시작
  - phase = 'playing'

[Turn]
  - 현재 플레이어:
    - 새 선이면: 임의 합법 조합 내거나 패스 불가
    - 누르는 입장이면: 같은 종류 / 더 강한 조합 또는 패스
  - 조합 검증
  - state.field = 마지막 낸 조합
  - 손패에서 카드 제거
  - 손패 0이면: 게임 종료

[End]
  - 1등 결정
  - 결과 저장
```

---

## 5. 상태 모델

### state shape (game_states.state)

```js
{
  phase: 'playing' | 'finished',
  players: [
    {
      seat: 0,
      hand: [/* card 객체 배열 */],   // 비공개 (각자만 보임)
      handCount: 15                  // 공개용
    },
    // ...
  ],
  field: {
    type: 'single' | 'pair' | 'triple' | 'straight' | 'flush' | 'fullhouse' | 'fourcard' | 'sf' | null,
    cards: [/* card 객체 */],
    playedBy: 0
  } | null,
  currentSeat: 0,
  passedSeats: [/* int 배열 */],     // 이번 라운드에 패스한 자리
  isNewLead: true,                   // 새 선 여부
  winner: null
}
```

비공개 hand 처리: v1에서는 단순화 위해 전체 hand를 state에 두고 클라이언트에서 본인 것만 보이게. (보안 약함, 향후 개선)

---

## 6. 액션 정의

### PLAY_CARDS

```js
{
  type: 'PLAY_CARDS',
  payload: {
    cardIds: ['black_5', 'red_5'],  // 선택한 카드 ID
    comboType: 'pair'
  }
}
```

검증:
1. 현재 차례인지
2. 본인 손에 그 카드들이 있는지
3. 조합 타입이 맞는지
4. (새 선 아닌 경우) 필드 조합과 같은 타입이고 더 강한지

### PASS

```js
{
  type: 'PASS',
  payload: {}
}
```

검증:
1. 현재 차례인지
2. 새 선이면 패스 불가

---

## 7. 점수 계산

v1 단판:
- 손패 0이 된 첫 사람: 1등
- 나머지: 손패 수가 적은 순

```js
// scoring.js
export function calculateScore(state) {
  const sorted = [...state.players].sort((a, b) => a.handCount - b.handCount)
  return sorted.map((p, idx) => ({
    seat: p.seat,
    rank: idx + 1,
    remainingCards: p.handCount,
    score: -p.handCount  // 음수 점수, 0이 최고
  }))
}
```

---

## 8. UI 구성

```
┌─────────────────────────────────────────────┐
│              [상대 2 (15장)]                 │
├─────────────────────────────────────────────┤
│ [상대 1 │       필드 영역        │ 상대 3]  │
│ (15장)  │  현재 조합: 페어 5     │ (15장)   │
│         │  [♠5] [♥5]            │          │
├─────────────────────────────────────────────┤
│              내 손패 (15장)                  │
│  [선택된 카드 강조]                          │
│                                              │
│  [내기] [패스]                               │
└─────────────────────────────────────────────┘
                                    ┌────────┐
                                    │ 채팅   │
                                    │ ...    │
                                    └────────┘
```

- 손패: 가로 정렬, 클릭하면 선택/해제 (위로 살짝 올라감)
- 선택한 카드들로 가능한 조합 자동 판정 → "내기" 버튼 활성화
- 다른 플레이어 손패: 카드 뒷면 + 매수만 표시
- 차례 표시: 현재 플레이어 외곽에 펄스 애니메이션
- 패스 표시: 패스한 플레이어 위에 "PASS" 마크

---

## 9. 구현 포인트

### 9.1 조합 판정

```js
// rules.js
export function detectCombo(cards) {
  if (cards.length === 1) return 'single'
  if (cards.length === 2 && cards[0].number === cards[1].number) return 'pair'
  if (cards.length === 3 && allSameNumber(cards)) return 'triple'
  if (cards.length === 5) {
    if (isFourCard(cards)) return 'fourcard'
    if (isStraightFlush(cards)) return 'sf'
    if (isFullHouse(cards)) return 'fullhouse'
    if (isFlush(cards)) return 'flush'
    if (isStraight(cards)) return 'straight'
  }
  return null
}
```

### 9.2 강도 비교

```js
export function compareCombos(a, b) {
  // 5장 조합끼리는 타입 우선
  const FIVE_RANK = { straight: 1, flush: 2, fullhouse: 3, fourcard: 4, sf: 5 }
  if (a.cards.length === 5 && b.cards.length === 5) {
    if (FIVE_RANK[a.type] !== FIVE_RANK[b.type]) {
      return FIVE_RANK[a.type] - FIVE_RANK[b.type]
    }
  }
  
  // 같은 타입이면 대표 카드 비교
  return compareRepCard(a) - compareRepCard(b)
}

function compareRepCard(combo) {
  // 페어/트리플/포카드: 숫자
  // 스트레이트: 끝 숫자 * 4 + 끝 슈트
  // 플러시: 슈트 * 100 + 숫자 합
  // 풀하우스: 트리플 숫자
  // 싱글: 숫자 * 4 + 슈트
  // ...
}
```

### 9.3 결정론 셔플

`lib/shuffle.js`의 시드 기반 셔플 사용. game_states.seed에 저장.

### 9.4 본인 손패 정렬

기본은 숫자 → 슈트 순. 사용자가 드래그로 재정렬 가능 (Framer Motion drag).

---

## 10. 확장팩

렉시오 확장팩 룰 조사 필요. 본판 안정화 후 추가.

알려진 확장 요소 (조사 후 확정):
- 추가 카드 종류 (조커 등)
- 변형 조합

---

## 11. 개발 체크리스트

- [ ] 카드 데이터 정의
- [ ] 덱 빌드 + 결정론 셔플
- [ ] 조합 판정 함수
- [ ] 강도 비교 함수
- [ ] 액션 검증
- [ ] state 전이 함수
- [ ] UI: 손패, 필드, 다른 플레이어
- [ ] 카드 선택 UX (클릭 토글)
- [ ] 자동 조합 감지 → 내기 버튼 활성화
- [ ] 패스 처리, 새 선 전환
- [ ] 게임 종료 / 결과 화면
- [ ] 4인 동기화 테스트
