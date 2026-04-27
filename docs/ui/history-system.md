# 히스토리 시스템

게임 종료 후 모든 인원의 턴별 기록 조회 기능.

---

## 1. 요구사항

| 항목 | 내용 |
|---|---|
| 목록 | 내가 참여한 게임 시간순. 게임 ID, 게임 이름, 승/패, 최종 점수 |
| 상세 | 그 게임의 모든 인원 턴별 핸드 / 액션 |

---

## 2. 데이터 소스

기존 테이블 활용:

| 테이블 | 용도 |
|---|---|
| `game_results` | 목록 (게임 결과) |
| `game_actions` | 상세 (턴별 액션 로그) |
| `game_states` | 게임 진행 중 상태. 종료 시 finished 상태 보존 필요 |

### 2.1 game_results 활용 (목록)

```sql
-- 본인이 참여한 게임 목록
select 
  gr.id,
  gr.game_type,
  gr.scores,
  gr.duration_seconds,
  gr.finished_at,
  case 
    when gr.winner_id = $user_id then '승'
    else '패'
  end as result,
  (gr.scores->$user_id::text->>'score')::int as my_score
from game_results gr
where gr.scores ? $user_id::text  -- 내가 참여한 것만
order by gr.finished_at desc
limit 50;
```

### 2.2 game_actions 활용 (상세)

```sql
select 
  ga.turn_number,
  ga.player_id,
  ga.action_type,
  ga.payload,
  ga.created_at
from game_actions ga
where ga.room_id = $room_id
order by ga.turn_number, ga.created_at;
```

---

## 3. 비공개 정보 노출 문제

### 게임 중에는 비공개

진행 중인 게임에서는 손패 등 비공개 정보 보호.

### 게임 종료 후에는?

옵션 A: 모두 공개 (히스토리에서는 누구 손패도 볼 수 있음)
- 끝난 게임이라 전략적 손해 없음
- 학습 / 복기에 도움
- 권장

옵션 B: 본인 것만 공개
- 안전하지만 복기 효과 떨어짐

**v1: 옵션 A** (게임 종료 후 모두 공개)

---

## 4. 턴별 스냅샷 저장

### 문제

`game_actions`에는 액션만 있고, 그 시점의 손패 / 필드 상태는 없음. 액션을 처음부터 재생해야 복원 가능 → 비효율.

### 해결: 스냅샷 추가 저장

`game_actions`에 그 시점의 state 스냅샷 함께 저장.

#### 스키마 변경 (data-model.md 보강)

```sql
alter table game_actions add column state_snapshot jsonb;
```

또는 별도 테이블:

```sql
create table game_turn_snapshots (
  room_id uuid not null references rooms(id) on delete cascade,
  turn_number int not null,
  state jsonb not null,           -- 그 턴의 전체 상태 (손패 포함)
  created_at timestamptz not null default now(),
  primary key (room_id, turn_number)
);
```

별도 테이블이 깔끔. 게임 진행 중에는 `game_states` 사용, 종료 후 복기는 `game_turn_snapshots` 사용.

#### 저장 시점

매 턴 적용 후 백엔드에서 INSERT:

```python
# game_service.py apply_action 후
sb.table("game_turn_snapshots").insert({
    "room_id": room_id,
    "turn_number": new_turn_number,
    "state": new_state,  # 손패 포함 전체
}).execute()
```

#### 데이터 정리

스냅샷이 쌓이면 무거움. 정책:
- 게임 끝나고 30일 후 자동 삭제 (cron)
- 또는 액션만 보관, 재생 방식으로 복원 (저장 적게, CPU 더 씀)

v1: 스냅샷 저장 + 30일 정리.

---

## 5. UI 설계

### 5.1 히스토리 목록 (`/history`)

```
┌────────────────────────────────────────────────────┐
│ 히스토리                                            │
├────────────────────────────────────────────────────┤
│                                                     │
│ ┌─────────────────────────────────────────────┐   │
│ │ 스플렌더 대결                       1시간 전 │   │
│ │ 김길동(나) vs 박철수                          │   │
│ │ 결과: 승 (20점)                  [상세 보기 >]│   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ ┌─────────────────────────────────────────────┐   │
│ │ 렉시오                              어제     │   │
│ │ 4명                                          │   │
│ │ 결과: 2위                       [상세 보기 >]│   │
│ └─────────────────────────────────────────────┘   │
│                                                     │
│ ...                                                 │
│                                                     │
│ [더 보기]                                           │
└────────────────────────────────────────────────────┘
```

각 카드:
- 게임 이름 + 시간
- 참여자 (본인 강조)
- 결과 (승/패/순위)
- 본인 점수
- "상세 보기" 버튼

### 5.2 히스토리 상세 (`/history/:gameResultId`)

```
┌──────────────────────────────────────────────────────┐
│ ← 목록으로                                            │
├──────────────────────────────────────────────────────┤
│ 스플렌더 대결 #abc123                                 │
│ 2026-04-26 14:30  소요 32분                           │
├──────────────────────────────────────────────────────┤
│ 결과                                                   │
│ 1위 김길동(나) - 21점                                 │
│ 2위 박철수    - 18점                                  │
├──────────────────────────────────────────────────────┤
│ 턴별 기록                                              │
│                                                        │
│  ┌───────────────────────────────────────────────┐   │
│  │ 턴 1 - 김길동                                 │   │
│  │ 액션: 보석 가져오기 (다이아 1, 사파이어 1)    │   │
│  │ ─────────────────────────────────             │   │
│  │ 김길동 손/덱: ...                              │   │
│  │ 박철수 손/덱: ...                              │   │
│  │ 그리드: [그림]                                 │   │
│  └───────────────────────────────────────────────┘   │
│                                                        │
│  ┌───────────────────────────────────────────────┐   │
│  │ 턴 2 - 박철수                                 │   │
│  │ ...                                            │   │
│  └───────────────────────────────────────────────┘   │
│                                                        │
│  [▼ 더 보기 / 전체 펼치기]                            │
└──────────────────────────────────────────────────────┘
```

각 턴 카드:
- 턴 번호 + 누구 차례
- 액션 종류 + payload 사람 친화적 변환
- 그 시점 상태 스냅샷 (펼치기)
- 모든 인원 손패 / 보드 상태

### 5.3 펼치기 / 접기

기본은 액션만 표시. 클릭하면 상세 상태 펼침. 길어서 한 번에 모두 펼치면 무거움.

### 5.4 리플레이 모드 (옵션)

상세 화면에 "처음부터 재생" 버튼:
- 1턴부터 자동으로 한 턴씩 진행
- 속도 조절 (1배, 2배, 4배)
- v1에서는 미구현, v2 추가

---

## 6. 액션 텍스트 변환

각 게임마다 action_type / payload를 사람 친화적 문장으로:

```js
// 렉시오
function describeAction(action, player) {
  if (action.action_type === 'PLAY_CARDS') {
    return `${player.nickname}이(가) ${action.payload.comboType} 조합을 냄`
  }
  if (action.action_type === 'PASS') {
    return `${player.nickname}이(가) 패스`
  }
}

// 스플렌더
function describeAction(action, player) {
  if (action.action_type === 'TAKE_3_DIFFERENT') {
    const colors = action.payload.colors.join(', ')
    return `${player.nickname}이(가) 보석 3개 가져옴 (${colors})`
  }
  // ...
}
```

게임별 `describeAction.js` 모듈로 분리. `games/[게임명]/actionDescriptions.js`.

---

## 7. 구현 우선순위

### Phase 1: 목록만
- `/history` 페이지
- `game_results` 조회
- 카드 형태 UI

### Phase 2: 액션 로그
- `/history/:id` 페이지
- `game_actions` 조회
- 액션 텍스트 변환

### Phase 3: 스냅샷
- `game_turn_snapshots` 테이블 추가
- 백엔드에서 매 턴 저장
- 상세 화면에 핸드 / 보드 상태 표시

### Phase 4: 리플레이 (옵션)
- 자동 재생
- 속도 조절

v1은 Phase 1 + 2 우선. Phase 3은 백엔드 작업 필요해서 게임 1-2개 안정화 후 추가.

---

## 8. 게임 화폐와 연계

게임 종료 시 결과에 따라 코인 분배. game_results에 코인 변동 기록도 추가:

```sql
alter table game_results add column coin_rewards jsonb default '{}'::jsonb;
```

```json
{
  "user_id_1": 30,  // 1위
  "user_id_2": 10,  // 2위
  "user_id_3": 5
}
```

분배 로직 (예시):
- 게임 참가: 5코인
- 1위 추가: 25코인
- 게임 길이 (시간) 비례 보너스

히스토리 상세에서도 "획득 코인" 표시.
