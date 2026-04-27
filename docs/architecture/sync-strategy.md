# 동기화 전략

실시간 멀티플레이 게임의 상태 동기화 설계.

---

## 1. 핵심 원칙

| 원칙 | 의미 |
|---|---|
| 단일 진실 원천 | DB의 game_states가 유일한 정답 |
| 결정론 | 같은 시드 + 같은 액션 = 같은 결과 |
| Optimistic UI | 액션 즉시 화면 반영, 서버 확인 후 확정 |
| 클라이언트 불신 | 서버에서 모든 룰 검증 |

---

## 2. 동기화 흐름

### 2.1 기본 흐름

```
[Player A]                [Supabase]                [Player B, C, ...]
    |                         |                            |
    |--- 액션 시도 ----------->|                            |
    |                         |                            |
    |  (Optimistic UI 갱신)    |                            |
    |                         |                            |
    |                  [RPC: 룰 검증]                       |
    |                  [game_states UPDATE]                |
    |                  [game_actions INSERT]               |
    |                         |                            |
    |<-- 결과 응답 ------------|--- Realtime 이벤트 ------->|
    |                         |                            |
    |  (확정 또는 롤백)         |              (UI 갱신)      |
```

### 2.2 액션 처리 단계

1. **클라이언트 1차 검증** — 빠른 UX 위해 명백한 위반 차단
2. **Optimistic 적용** — 즉시 UI 반영
3. **RPC 호출** — `play_action(room_id, action_type, payload)`
4. **서버 검증** — 게임 룰 엔진으로 합법성 판정
5. **상태 갱신** — game_states UPDATE + game_actions INSERT (트랜잭션)
6. **브로드캐스트** — Supabase Realtime이 자동으로 다른 클라이언트에 전파
7. **롤백** — 거절되면 클라이언트 상태 복원

---

## 3. 결정론 셔플

### 3.1 시드 기반 셔플

룸 시작 시 호스트가 시드 생성하여 game_states.seed에 저장.

```js
// 모든 클라이언트가 동일한 알고리즘 사용
import seedrandom from 'seedrandom'

function shuffle(array, seed) {
  const rng = seedrandom(seed)
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
```

### 3.2 시드 생성

```js
// 호스트만 실행
const seed = Date.now() ^ (Math.random() * 0xFFFFFFFF | 0)
```

### 3.3 셔플 시점

- 게임 시작 시 (덱 셔플)
- 도미니언처럼 게임 중 셔플 필요 시 → seed + turn_number 조합

```js
const turnSeed = `${seed}_${turnNumber}_${actionId}`
```

---

## 4. Optimistic UI

### 4.1 패턴

```js
// Zustand 스토어 예시
const useGameStore = create((set) => ({
  state: null,
  pendingAction: null,

  applyOptimistic: (action) => {
    set(s => ({
      state: applyActionLocally(s.state, action),
      pendingAction: action
    }))
  },

  confirmAction: () => set({ pendingAction: null }),

  rollback: (serverState) => {
    set({ state: serverState, pendingAction: null })
  }
}))
```

### 4.2 충돌 해결

서버가 거절하거나 다른 플레이어 액션이 먼저 도착한 경우:
- 서버 응답 또는 Realtime UPDATE를 신뢰
- 클라이언트 로컬 변경 폐기

---

## 5. Realtime 채널 구조

### 5.1 채널 분리

| 채널 | 용도 |
|---|---|
| `lobby` | 룸 목록, 신규 룸 생성 |
| `room:{room_id}` | 특정 룸 내 모든 이벤트 |

### 5.2 룸 채널 구독

```js
const channel = supabase
  .channel(`room:${roomId}`)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'room_players',
    filter: `room_id=eq.${roomId}`
  }, handlePlayerChange)
  .on('postgres_changes', {
    event: 'UPDATE',
    schema: 'public',
    table: 'game_states',
    filter: `room_id=eq.${roomId}`
  }, handleStateUpdate)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'game_actions',
    filter: `room_id=eq.${roomId}`
  }, handleActionLog)
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'chat_messages',
    filter: `room_id=eq.${roomId}`
  }, handleChatMessage)
  .subscribe()
```

### 5.3 Presence (선택)

플레이어 온라인 상태:
```js
channel.track({
  user_id: userId,
  online_at: new Date().toISOString()
})
```

---

## 6. 룰 엔진 (서버 측)

### 6.1 RPC 함수 구조

```sql
create or replace function play_action(
  p_room_id uuid,
  p_action_type text,
  p_payload jsonb
) returns jsonb
language plpgsql
security definer
as $$
declare
  v_state jsonb;
  v_user_id uuid;
  v_seat int;
begin
  v_user_id := auth.uid();
  
  -- 참가자 확인
  select seat into v_seat
  from room_players
  where room_id = p_room_id and user_id = v_user_id;
  
  if v_seat is null then
    raise exception '룸 참가자가 아닙니다';
  end if;
  
  -- 현재 상태
  select state into v_state
  from game_states
  where room_id = p_room_id;
  
  -- 룰 검증 (게임별 함수 호출)
  -- 상태 갱신
  -- ...
  
  return v_state;
end;
$$;
```

### 6.2 한계와 대안

Postgres 함수에서 복잡한 룰 검증은 어려움.

**대안 1**: Supabase Edge Functions (Deno + TS)
- 게임 로직을 TS로 작성
- DB 트랜잭션 활용 가능
- v1 권장 방식

**대안 2**: 호스트 권위 (간이)
- 호스트 클라이언트가 룰 검증
- 결과만 DB에 기록
- 친구들끼리만 쓰는 환경이라 v1 초기엔 충분

v1: 호스트 권위 → 안정화 후 Edge Functions 전환 검토.

---

## 7. 비공개 정보 동기화

### 손패 같은 비공개 정보

방안 A (v1): 전체 state에 포함, 클라이언트 필터
- DB에 모든 손패 저장
- 클라이언트가 본인 seat의 손패만 표시
- 보안 약함 (개발자 도구로 다른 손패 조회 가능)

방안 B (안정화 후): 분리 테이블 + RLS
- `game_player_states`에 본인 손패만 조회 가능
- 공개 상태와 비공개 상태 별도 동기화
- 도미니언, 7원더스 같은 비공개 정보 중요 게임에 적용

---

## 8. 끊김 / 재접속

### 8.1 재접속 흐름

1. 클라이언트가 채널 끊김 감지
2. game_states 재조회 (현재 상태 복원)
3. 마지막으로 본 turn_number 이후의 game_actions 조회 (놓친 것)
4. 채널 재구독

### 8.2 호스트 이탈

호스트가 떠나면:
- `room_players` 중 가장 먼저 들어온 사람을 새 호스트로
- `rooms.host_id` UPDATE
- 시스템 메시지로 채팅에 알림

```sql
update rooms set host_id = (
  select user_id from room_players
  where room_id = rooms.id and left_at is null
  order by joined_at asc limit 1
)
where id = $1 and host_id = $2;
```

---

## 9. 동시 액션 처리

### 9.1 직렬화

DB 트랜잭션이 자동으로 직렬화. 두 액션이 동시에 와도 한 번에 하나씩 처리.

### 9.2 동시 드래프트 (7원더스 등)

모든 플레이어가 동시에 카드 선택하는 게임:
- 각 플레이어가 선택을 제출 → `game_actions`에 'commit_choice'로 INSERT
- 모든 플레이어가 commit하면 → 호스트 또는 서버가 일괄 적용
- 적용 후 다음 라운드로

---

## 10. 디버깅 / 리플레이

### 액션 로그 활용

`game_actions` 테이블의 모든 액션을 순서대로 재생하면 게임 재현 가능.

```js
// 리플레이 함수 예시
async function replay(roomId) {
  const actions = await supabase
    .from('game_actions')
    .select('*')
    .eq('room_id', roomId)
    .order('created_at', { ascending: true })
  
  let state = initialState(seed)
  for (const action of actions.data) {
    state = applyAction(state, action)
  }
  return state
}
```

상태가 깨졌을 때 디버깅에 유용.
