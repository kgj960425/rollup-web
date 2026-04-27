# 야추 다이스 (Yacht Dice)

## 1. 개요

| 항목 | 값 |
|---|---|
| 인원 | 2-8명 |
| 플레이 시간 | 20-40분 (인원에 따라) |
| 복잡도 (BGG weight) | 1.2 |
| 구현 난이도 | 하 |
| 진행 상태 | v1 개발 대상 |

주사위 5개를 굴려 족보를 완성하는 클래식 주사위 게임. 한국 코리아보드게임즈 발매 "요트 다이스" 기준 (2-8명).

---

## 2. 룰 요약

### 2.1 진행

총 12라운드. 각 라운드마다 모든 플레이어가 한 턴씩.
한 턴:
1. 주사위 5개 굴림 (1차)
2. 원하는 주사위는 고정(KEEP), 나머지는 다시 굴림 (2차)
3. 다시 한 번 골라 굴림 (3차)
4. 최종 결과를 점수표 12칸 중 하나에 기록 (한 칸당 한 번만 사용 가능)
5. 다음 플레이어로

12라운드 후 모든 12칸이 채워지면 게임 종료.

### 2.2 점수표 (Categories)

#### 위쪽 (Upper Section) - 6칸
| 칸 | 조건 | 점수 |
|---|---|---|
| Aces (1) | 1의 합 | 모든 1의 합 |
| Twos (2) | 2의 합 | 모든 2의 합 |
| Threes (3) | 3의 합 | 모든 3의 합 |
| Fours (4) | 4의 합 | 모든 4의 합 |
| Fives (5) | 5의 합 | 모든 5의 합 |
| Sixes (6) | 6의 합 | 모든 6의 합 |

**보너스**: 위쪽 합계 63점 이상이면 +35점

#### 아래쪽 (Lower Section) - 6칸
| 칸 | 조건 | 점수 |
|---|---|---|
| Choice | 자유 | 5개 합 |
| Four of a Kind | 같은 수 4개 이상 | 5개 합 |
| Full House | 3개 + 2개 (같은 수 5개도 인정) | 5개 합 |
| Small Straight | 4연속 (1234, 2345, 3456) | 15점 (고정) |
| Large Straight | 5연속 (12345, 23456) | 30점 (고정) |
| Yacht | 5개 모두 같은 수 | 50점 (고정) |

### 2.3 칸 사용 규칙
- 한 번 기록한 칸은 다시 못 씀
- 조건 미달 시 0점으로 기록 (의도적 0점도 가능)
- 12라운드 후 모든 칸 채워짐

### 2.4 승리
가장 높은 총점 (위쪽 + 보너스 + 아래쪽).

---

## 3. 인원별 플레이 시간

| 인원 | 예상 시간 |
|---|---|
| 2명 | ~15분 |
| 3-4명 | ~20-25분 |
| 5-6명 | ~30분 |
| 7-8명 | ~35-40분 |

인원 많을 때는 본인 차례 기다림이 길어짐. 그래도 자기 점수표에 집중하면 다른 사람 굴림 보면서 전략 짤 시간 됨.

---

## 4. 컴포넌트

### 4.1 주사위
- 6면체 5개

### 4.2 점수표
플레이어마다 12칸:
```
{
  "aces": null | int,
  "twos": null | int,
  "threes": null | int,
  "fours": null | int,
  "fives": null | int,
  "sixes": null | int,
  "choice": null | int,
  "four_kind": null | int,
  "full_house": null | int,
  "small_straight": null | int,
  "large_straight": null | int,
  "yacht": null | int
}
```

`null` = 미기록, 숫자 = 기록된 점수.

---

## 5. 게임 흐름

```
[Setup]
  - 시드 결정
  - 시작 플레이어 결정 (랜덤 또는 호스트)
  - 모든 플레이어 점수표 비어있음
  - phase = 'playing'

[Round] (총 12회)
  for each player:
    [Turn]
      - 주사위 5개 굴림 (1차) - 자동
      - 옵션: 일부 KEEP, 나머지 RE_ROLL (2차)
      - 옵션: 다시 KEEP / RE_ROLL (3차)
      - 점수표 칸 1개 선택해 기록 (CHOOSE_CATEGORY)
    - 다음 플레이어
  
  - 모든 점수표 12칸 채워지면 종료

[End]
  - 총점 계산 (위쪽 + 보너스 + 아래쪽)
  - 승자 결정
```

---

## 6. 상태 모델

```js
{
  phase: 'rolling' | 'choosing' | 'finished',
  
  round: 1,                          // 1 ~ 12
  currentSeat: 0,
  
  dice: [3, 5, 5, 1, 6],            // 현재 주사위 5개
  rollsLeft: 2,                      // 남은 굴림 횟수 (3 → 2 → 1 → 0)
  keptIndices: [1, 2],              // KEEP된 주사위 인덱스 (0~4)
  
  players: [
    {
      seat: 0,
      scoreSheet: {
        aces: null,
        twos: 6,
        threes: null,
        // ...
      },
      upperBonus: 0,        // 자동 계산 (63점 이상 시 35)
      total: 6
    }
    // ... 최대 8명
  ],
  
  winner: null
}
```

### phase 전환
- `rolling`: 굴리기 단계 (1~3차)
- `choosing`: 굴림 끝, 점수 칸 선택 대기
- `finished`: 게임 종료

---

## 7. 액션 정의

### ROLL_DICE (1차 굴림 - 턴 시작 시 자동)

게임 진행상 첫 굴림은 턴 시작 시 자동 실행. 클라이언트 별도 액션 X.

### RE_ROLL

```js
{
  type: 'RE_ROLL',
  payload: {
    keptIndices: [0, 3]   // 이 인덱스는 유지, 나머지 다시 굴림
  }
}
```

검증:
- 본인 차례
- rollsLeft > 0
- keptIndices가 유효한 인덱스 (0~4)

처리:
- keptIndices 외 주사위 다시 굴림 (시드 파생)
- rollsLeft -= 1
- rollsLeft == 0 이면 phase = 'choosing'

### CHOOSE_CATEGORY

```js
{
  type: 'CHOOSE_CATEGORY',
  payload: {
    category: 'full_house'
  }
}
```

검증:
- 본인 차례
- 해당 칸이 아직 null (미기록)

처리:
- 현재 dice 기반으로 해당 칸 점수 계산
- scoreSheet에 기록
- 위쪽 보너스 갱신
- total 갱신
- 다음 플레이어로
- 모든 칸 채워졌으면 phase = 'finished'

---

## 8. 점수 계산 함수

```js
// scoring.js

export function scoreCategory(category, dice) {
  switch (category) {
    case 'aces': return countSum(dice, 1)
    case 'twos': return countSum(dice, 2)
    case 'threes': return countSum(dice, 3)
    case 'fours': return countSum(dice, 4)
    case 'fives': return countSum(dice, 5)
    case 'sixes': return countSum(dice, 6)
    
    case 'choice': return sum(dice)
    
    case 'four_kind':
      return hasNOfAKind(dice, 4) ? sum(dice) : 0
    
    case 'full_house':
      return isFullHouse(dice) ? sum(dice) : 0
    
    case 'small_straight':
      return isSmallStraight(dice) ? 15 : 0
    
    case 'large_straight':
      return isLargeStraight(dice) ? 30 : 0
    
    case 'yacht':
      return hasNOfAKind(dice, 5) ? 50 : 0
  }
}

function countSum(dice, n) {
  return dice.filter(d => d === n).reduce((a, b) => a + b, 0)
}

function sum(dice) {
  return dice.reduce((a, b) => a + b, 0)
}

function hasNOfAKind(dice, n) {
  const counts = countByValue(dice)
  return Math.max(...Object.values(counts)) >= n
}

function isFullHouse(dice) {
  const counts = Object.values(countByValue(dice)).sort()
  return JSON.stringify(counts) === '[2,3]' || JSON.stringify(counts) === '[5]'
}

function isSmallStraight(dice) {
  const set = new Set(dice)
  const required = [
    [1, 2, 3, 4],
    [2, 3, 4, 5],
    [3, 4, 5, 6]
  ]
  return required.some(seq => seq.every(n => set.has(n)))
}

function isLargeStraight(dice) {
  const set = new Set(dice)
  return [1, 2, 3, 4, 5].every(n => set.has(n)) ||
         [2, 3, 4, 5, 6].every(n => set.has(n))
}

function countByValue(dice) {
  const counts = {}
  for (const d of dice) {
    counts[d] = (counts[d] || 0) + 1
  }
  return counts
}
```

---

## 9. UI 구성

```
┌─────────────────────────────────────────────────┐
│  요트 다이스  -  라운드 7/12                     │
├─────────────────────────────────────────────────┤
│                                                  │
│         🎲  🎲  🎲  🎲  🎲                       │
│         3   5   5   1   6                        │
│         [↑] [✓] [✓] [↑] [↑]                      │
│           keep  keep                             │
│                                                  │
│         남은 굴림: 1번                            │
│         [다시 굴리기]   [기록하기]                │
│                                                  │
├─────────────────────────────────────────────────┤
│  [내 점수표]  [상대1]  [상대2]  [상대3] ...      │
│                                                  │
│   위쪽                                           │
│   1   ___                                        │
│   2   6                                          │
│   3   ___                                        │
│   ...                                            │
│   합  6   (보너스: 0/63)                          │
│                                                  │
│   아래쪽                                          │
│   ...                                            │
│                                                  │
│   총합  6                                         │
└─────────────────────────────────────────────────┘
```

### 9.1 다인원 UI 고려사항

5명 이상일 때 점수표 가로 나열은 좁아짐. 옵션:
- 가로 스크롤
- 본인 점수표 강조 + 상대는 축약 (총점만)
- 상대 클릭 시 상세 펼침
- 인원수에 따라 자동 레이아웃

### 9.2 주사위 인터랙션
- 주사위 클릭 → KEEP 토글
- KEEP된 주사위는 시각적 강조 (위로 살짝 올라감 + 테두리)
- 다시 굴리기 버튼 활성화 (rollsLeft > 0 일 때만)

### 9.3 점수표 인터랙션
- 미기록 칸 hover 시 "이 칸에 기록하면 N점" 미리보기
- 클릭 시 확인 모달 (오기록 방지)
- 기록 후 카운트업 애니메이션

### 9.4 주사위 굴림 애니메이션
- 굴리는 동안 주사위 회전
- Framer Motion으로 0.5~1초 회전 후 결과값 표시

---

## 10. 구현 포인트

### 10.1 결정론 주사위

서버에서 미리 모든 주사위 결과 결정 → 클라이언트는 시각적 효과만.

```python
# 서버: 주사위 굴림
def roll_dice(seed: int, round: int, seat: int, roll_num: int, kept_indices: list, prev: list) -> list[int]:
    """kept_indices 외 주사위 다시 굴림. 결정론 보장."""
    derived_seed = derive_seed(seed, "yacht", round, seat, roll_num)
    rng = SeededRng(derived_seed)
    return [
        prev[i] if i in kept_indices else rng.randint(1, 6)
        for i in range(5)
    ]
```

같은 시드 + 같은 KEEP 이면 모든 클라이언트가 같은 주사위 결과.

### 10.2 굴림 횟수 관리

```
1차 굴림 (자동, rollsLeft = 3)
  → rollsLeft = 2
2차 굴림 (RE_ROLL 액션)
  → rollsLeft = 1
3차 굴림 (RE_ROLL 액션)
  → rollsLeft = 0, phase = 'choosing'
```

3차 후엔 RE_ROLL 불가. CHOOSE_CATEGORY만 가능.

### 10.3 점수 미리보기

UI에서 각 칸에 "이 주사위로 기록하면 N점" 표시. `scoreCategory()` 호출.

### 10.4 위쪽 보너스

위쪽 6칸 합산 ≥ 63 → +35점.
- 매 기록 후 자동 갱신
- UI에서 "63까지 N점 남음" 표시하면 동기 부여

### 10.5 다인원 시 라운드 시간

8명 풀 게임이면 한 라운드에 모두 굴리고 기록까지 5-7분. 12라운드 = 약 60-80분 가능. 너무 길면 실시간 보조:
- 다른 사람 차례에도 본인 점수표 미리 검토
- 자기 차례 알림 (브라우저 알림 또는 사운드)
- 시간 제한 옵션 (선택)

---

## 11. 비공개 정보 처리

요트 다이스는 **비공개 정보 없음**. 점수표 / 주사위 / 굴림 횟수 모두 공개.
구현이 가장 단순. 시스템 검증에 적합.

---

## 12. 결정론 시드 파생

매 굴림마다 다른 결과여야 함. 시드 파생 키 예시:
- `{seed}_yacht_round{N}_seat{S}_roll{R}`

예:
- 라운드 1, 자리 0, 1차 굴림: `12345_yacht_round1_seat0_roll1`
- 라운드 1, 자리 0, 2차 굴림: `12345_yacht_round1_seat0_roll2`

---

## 13. 개발 체크리스트

- [ ] 점수 계산 함수 (12 카테고리)
- [ ] 단위 테스트 (각 카테고리, 보너스, 풀하우스 변형 등)
- [ ] 결정론 주사위 굴림
- [ ] 굴림 횟수 / KEEP 관리
- [ ] 라운드 / 턴 진행
- [ ] 칸 선택 / 기록
- [ ] 위쪽 보너스 자동 계산
- [ ] 게임 종료 / 총점
- [ ] UI: 주사위 클릭 KEEP, 점수표
- [ ] 주사위 굴림 애니메이션
- [ ] 점수 미리보기 (hover)
- [ ] 다인원 UI 레이아웃 (2-8명)
- [ ] 2-8인 동기화

---

## 14. 변형 룰 (옵션, v2)

- **야추 보너스**: 두 번째 Yacht +100
- **시간 제한**: 한 턴당 N초
- **싱글 플레이**: 1인 모드 (최고점 도전)

v1은 가장 단순한 표준 룰만.
