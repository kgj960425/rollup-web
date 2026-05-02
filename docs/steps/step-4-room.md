# Step 4: 룸 시스템 가이드

전체 단계: [implementation-plan.md](../implementation-plan.md)
와이어프레임: [lobby.md](../ui/wireframes/lobby.md), [room-waiting.md](../ui/wireframes/room-waiting.md) (작성 예정)
관련 아키텍처: [auth-room.md](../architecture/auth-room.md), [sync-strategy.md](../architecture/sync-strategy.md)

---

## 1. 목표

- 로비에서 활성 룸 목록 실시간 표시
- 룸 만들기 / 입장 / 퇴장
- 대기실에서 참가자 표시 / 준비 토글
- 호스트 자동 이양 (호스트 나가면 다음 사람)
- 게임 시작 버튼 (호스트만, 실제 시작은 Step 6에서)

**완료 기준**: 두 브라우저 창에서 같이 룸을 만들고 입장하면 양쪽에 실시간 반영. 호스트가 시작 버튼 누르면 게임 화면 placeholder로 전환.

채팅은 다음 Step 5에서 추가. 이번엔 채팅 영역 자리만 비워둠.

---

## 2. 작업 분할 (5개 서브 스텝)

큰 단계라서 5개로 쪼개서 진행. 각 서브 스텝마다 **동작 가능한 중간 상태**로 끝나도록 분할.

| 서브 | 이름 | 예상 시간 | 동작 가능 상태 |
|---|---|---|---|
| 4.1 | 게임 메타 데이터 + 기본 작업 | 1-2시간 | 게임 카탈로그 데이터 사용 가능 |
| 4.2 | 룸 액션 + 로비 페이지 | 3-4시간 | 룸 만들기, 로비에서 목록 표시 |
| 4.3 | 룸 입장 + 대기실 기본 | 3-4시간 | 룸에 입장해서 대기실 화면 표시 |
| 4.4 | Realtime 동기화 | 2-3시간 | 다른 사람 입장/퇴장 실시간 반영 |
| 4.5 | 호스트 자동 이양 + 시작 버튼 | 1-2시간 | 호스트 변경, 시작 클릭 → 게임 화면 placeholder |

각 서브 스텝 완료 후 K가 동작 확인 → 다음 진행. 막히는 부분 있으면 그 서브 스텝에서 디버깅.

---

## 3. 서브 스텝별 상세

### 서브 스텝 4.1: 게임 메타 데이터

**목표**: 모든 게임의 메타 정보를 한 곳에 정의. 이후 모든 작업에서 이 데이터 참조.

**파일**:
| 파일 | 내용 |
|---|---|
| `src/games-registry.js` | 15개 게임 메타 (id, name, minPlayers, maxPlayers, status, options 등) |

**메타 구조**:
```js
{
  id: 'yacht',
  name: '요트 다이스',
  englishName: 'Yacht Dice',
  icon: '🎲',
  minPlayers: 2,
  maxPlayers: 8,
  estimatedMinutes: '20-40',
  complexity: 1.2,
  genres: ['dice'],
  status: 'available',  // 'available' | 'planned'
  options: [
    // 게임별 옵션 (확장팩 등). v1엔 거의 없음
  ],
  shortDescription: '주사위 5개로 12라운드 동안 점수표를 채우는 게임',
}
```

**동작 가능 상태**: 콘솔에서 `getGameMeta('yacht')` 호출로 데이터 확인 가능.

---

### 서브 스텝 4.2: 룸 액션 + 로비 페이지

**목표**: 룸 만들기, 로비에서 룸 목록 표시. Realtime은 아직 없음 (수동 새로고침).

**파일**:
| 파일 | 내용 |
|---|---|
| `src/core/room/room-actions.js` | createRoom, joinRoom, leaveRoom, toggleReady |
| `src/core/room/RoomCard.jsx` | 로비의 룸 카드 |
| `src/core/room/CreateRoomModal.jsx` | 룸 만들기 모달 |
| `src/pages/LobbyPage.jsx` | 로비 페이지 |
| `src/App.jsx` | `/lobby`를 LobbyPage로 연결, `/`도 LobbyPage로 변경 |

**핵심 함수**:
```js
// room-actions.js
async function createRoom({ gameType, maxPlayers, options, hostId, name? }) {
  // 1. rooms INSERT
  // 2. room_players INSERT (host로)
  // 3. 시스템 메시지 (Step 5에서 추가)
  // 4. 새 룸 ID 반환
}

async function joinRoom({ roomId, userId }) {
  // 1. 빈 자리 (seat) 찾기
  // 2. room_players INSERT
}

async function leaveRoom({ roomId, userId }) {
  // 1. room_players DELETE
  // 2. 호스트 이탈 시 transfer_host RPC (서브 4.5에서)
}

async function toggleReady({ roomId, userId, ready }) {
  // room_players UPDATE
}
```

**룸 만들기 모달**:
- 게임 선택 (Select) → 인원 선택 (Radio, 게임에 따라 동적) → 룸 이름 (선택, Input) → 생성
- 생성 직후 자동으로 `/room/:id` 이동

**로비 페이지**:
- 상단: "로비" 제목 + 새 룸 만들기 버튼
- 룸 카드 그리드 (rooms 테이블에서 status='waiting' 또는 'playing' 조회)
- 빈 상태: EmptyState
- 4.4 (Realtime) 전까지는 새로고침으로만 갱신

**동작 가능 상태**:
- 로비에서 새 룸 만들기 → 모달 → 생성 → DB에 row 추가
- 새로고침하면 룸 카드 보임
- 룸 카드 클릭 시 `/room/:id` 이동 (페이지는 다음 서브에서)

---

### 서브 스텝 4.3: 룸 입장 + 대기실 기본

**목표**: 룸에 입장하면 대기실 화면 표시. 참가자 카드, 게임 옵션, 준비 토글.

**파일**:
| 파일 | 내용 |
|---|---|
| `src/core/room/PlayerCard.jsx` | 참가자 카드 (아바타, 닉네임, 호스트 배지, 준비 상태) |
| `src/pages/RoomPage.jsx` | 룸 페이지 (status에 따라 분기: waiting / playing) |
| `src/pages/room/RoomWaitingView.jsx` | 대기실 뷰 |
| `src/App.jsx` | `/room/:roomId` 라우트 추가 |

**핵심 흐름**:
- URL: `/room/:roomId`
- 진입 시 rooms + room_players 조회
- 본인이 멤버가 아니면 자동 입장 (joinRoom)
- 만석이면 에러 → 로비로
- 대기실 화면 렌더

**대기실 화면**:
```
┌────────────────────────────────────────┐
│ 헤더: 게임 헤더 (← 나가기 / 게임명 / 닉네임) │
├────────────────────────────────────────┤
│ ┌─참가자 (3/4)─┐  ┌─채팅 (Step 5)─┐  │
│ │ 카드 1       │  │ (placeholder)  │  │
│ │ 카드 2       │  │                │  │
│ │ 카드 3       │  │                │  │
│ │ + 빈 자리    │  │                │  │
│ │              │  │                │  │
│ │ 게임 옵션    │  │                │  │
│ │              │  │                │  │
│ │ [준비] [시작]│  │                │  │
│ └──────────────┘  └────────────────┘  │
└────────────────────────────────────────┘
```

**참가자 카드**:
- 아바타 + 닉네임 + 호스트 배지 + 준비 상태
- 본인이면 "(나)" 표시

**채팅 영역**:
- placeholder ("채팅은 Step 5에서 구현")

**동작 가능 상태**:
- 로비에서 룸 클릭 → 대기실 화면 진입
- 참가자 카드에 본인 표시
- 준비 버튼 클릭 → DB ready 컬럼 토글
- 나가기 버튼 → 로비로 (room_players 삭제)

---

### 서브 스텝 4.4: Realtime 동기화

**목표**: 다른 사람의 입장/퇴장/준비 상태 변화가 즉시 반영.

**파일**:
| 파일 | 내용 |
|---|---|
| `src/core/room/useLobby.js` | 로비 룸 목록 Realtime 구독 |
| `src/core/room/useRoom.js` | 단일 룸 Realtime 구독 (room + room_players) |

**Realtime 채널**:
```js
// useLobby
supabase
  .channel('lobby')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms' }, ...)
  .subscribe()

// useRoom
supabase
  .channel(`room:${roomId}`)
  .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` }, ...)
  .on('postgres_changes', { event: '*', schema: 'public', table: 'room_players', filter: `room_id=eq.${roomId}` }, ...)
  .subscribe()
```

**동작 가능 상태**:
- 두 브라우저 창 (시크릿 창 활용)으로 다른 계정 로그인
- A가 룸 만들기 → B의 로비에서 즉시 표시
- B가 룸 입장 → A의 대기실에서 즉시 표시
- B가 준비 클릭 → A 화면에서 즉시 반영
- B가 나가기 → A 화면에서 카드 사라짐

---

### 서브 스텝 4.5: 호스트 자동 이양 + 시작 버튼

**목표**: 호스트가 나가면 다음 사람이 자동으로 호스트. 시작 버튼은 호스트만, 모두 준비 시 활성.

**파일**:
| 파일 | 내용 |
|---|---|
| `src/core/room/room-actions.js` | leaveRoom 보강 (transfer_host RPC 호출) |
| `src/pages/room/RoomWaitingView.jsx` | 시작 버튼 + 호스트 권한 체크 |

**호스트 이양 흐름**:
```
호스트 leaveRoom 호출
  ↓
1. room_players DELETE
  ↓
2. transfer_host RPC 호출 (이미 0001_init.sql에 정의됨)
  - 가장 먼저 입장한 다른 멤버에게 host_id 이양
  - 아무도 없으면 룸 삭제
  ↓
Realtime → 모든 클라이언트 갱신 (새 호스트 표시)
```

**시작 버튼**:
- 호스트만 보임
- 모두 ready 상태일 때만 활성
- 비활성 시 tooltip: "모든 참가자가 준비해야 시작할 수 있습니다"
- 클릭 시: rooms.status = 'playing' UPDATE
- (게임 시작 흐름은 Step 6에서 백엔드 호출 추가)

**게임 화면 전환**:
- rooms.status가 'playing'으로 바뀌면 모든 클라이언트가 자동으로 게임 뷰로 전환
- 게임 뷰는 v1에서는 placeholder ("요트 다이스 게임 화면" 텍스트)
- RoomPage에서 status에 따라 RoomWaitingView 또는 RoomGameView 분기

**동작 가능 상태**:
- 호스트가 나가면 다른 사람이 자동 호스트
- 호스트만 시작 버튼 보임
- 모두 준비 → 호스트 시작 → 모두 게임 화면으로 전환 (placeholder)

---

## 4. 의존성 그래프

```
4.1 게임 메타
  ↓
4.2 룸 액션 + 로비
  ↓
4.3 룸 입장 + 대기실 (수동 새로고침)
  ↓
4.4 Realtime
  ↓
4.5 호스트 이양 + 시작
```

각 단계는 이전 단계 완성 가정. 순서대로 진행.

---

## 5. RLS 검증 (이미 적용됨)

`0002_rls.sql`로 이미 적용된 정책:

- `rooms_select_all`: 모든 인증 사용자 SELECT
- `rooms_insert_as_host`: 본인이 host_id인 경우만 INSERT
- `rooms_update_host_only`: 호스트만 UPDATE
- `room_players_select_member`: 본인 또는 같은 룸 멤버만 SELECT
- `room_players_insert_self`: 본인 user_id로만 INSERT
- `room_players_update_self`: 본인 row만 UPDATE
- `room_players_delete_self`: 본인 row만 DELETE

**주의**: 호스트가 다른 멤버를 강퇴하려면 service_role 필요. v1에서는 호스트 강퇴 미구현 (v2).

---

## 6. RPC 활용

### transfer_host(p_room_id uuid)

이미 0001_init.sql에 정의됨. SECURITY DEFINER로 권한 우회.

```js
await supabase.rpc('transfer_host', { p_room_id: roomId })
```

호스트가 leaveRoom 호출 시 자동 트리거.

---

## 7. 데이터 모델 활용

### rooms 테이블
```sql
id, game_type, game_options, status, host_id, max_players, created_at, finished_at
```

- `status`: 'waiting' / 'playing' / 'finished'
- `game_options`: JSONB. 룸 만들 때 정한 옵션 (확장팩 등)

### room_players 테이블
```sql
room_id, user_id, seat, ready, joined_at, left_at
```

- 복합 PK: (room_id, user_id)
- (room_id, seat) UNIQUE
- v1에서는 left_at 사용 안 함 (그냥 DELETE). v2에 활용.

---

## 8. UI 와이어프레임 참고

### 로비
```
┌──────────────────────────────────────────────────────┐
│ Rollup  [로비*][도감][히스토리][상점]   💰  👤 ▼    │
├──────────────────────────────────────────────────────┤
│ 로비                              [+ 새 룸 만들기]   │
│                                                       │
│ 필터: [전체] [요트] [렉시오] [스플렌더]              │
│                                                       │
│ ┌──────────────────────────────────────────────┐    │
│ │ 🎲 요트 다이스        ●대기중   2/4명          │    │
│ │ #1번방                                          │    │
│ │ 호스트: 김길동                                  │    │
│ │                                    [입장]      │    │
│ └──────────────────────────────────────────────┘    │
│                                                       │
│ ┌──────────────────────────────────────────────┐    │
│ │ 💎 스플렌더          🟢진행중   4/4명          │    │
│ │ ...                              [잠김]        │    │
│ └──────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────┘
```

### 대기실
```
┌──────────────────────────────────────────────────────┐
│ [← 나가기] 요트 다이스 #1번방              👤김길동  │
├──────────────────────────────────────────────────────┤
│ ┌─참가자 (2/4)─────┐  ┌─채팅 (Step 5)──┐         │
│ │ ★ 김길동(나)     │  │                │         │
│ │   [✓ 준비됨]    │  │  Step 5에서      │         │
│ │ 박철수           │  │  추가 예정       │         │
│ │   [⏳ 준비 중]   │  │                │         │
│ │ + 빈 자리        │  │                │         │
│ │ + 빈 자리        │  │                │         │
│ │                  │  │                │         │
│ │ ───────         │  │                │         │
│ │ 게임 옵션         │  │                │         │
│ │                  │  │                │         │
│ │ [✓준비] [▶시작] │  │                │         │
│ └──────────────────┘  └────────────────┘         │
└──────────────────────────────────────────────────────┘
```

---

## 9. 트러블슈팅 예상

| 상황 | 대응 |
|---|---|
| RLS로 INSERT 거부 | host_id가 auth.uid()와 일치하는지 확인 |
| Realtime 이벤트 안 옴 | publication에 테이블 등록 확인. supabase Dashboard에서 |
| 두 명이 동시에 같은 seat 입장 | unique 제약으로 한 명만 성공. 실패 측에 다시 시도 |
| 룸 입장 후 새로고침 시 무한 입장 시도 | 본인이 이미 멤버인지 먼저 체크 |
| 호스트 이양 RPC 실행 권한 | RPC가 SECURITY DEFINER이므로 OK. service_role 불필요 |

---

## 10. 작업 분담

| 항목 | 담당 |
|---|---|
| 가이드 문서 (이 문서) | Claude |
| 각 서브 스텝 코드 작성 | Claude |
| 서브 스텝마다 동작 확인 | K |
| 두 브라우저 창 테스트 (Realtime) | K |

---

## 11. 시작 시점 결정

각 서브 스텝 시작 전 K가 "다음 진행" 의사 표시 → Claude가 코드 작성 → K가 테스트 → 통과하면 다음 서브로.

**현재 상태**: 가이드만 작성 완료. 4.1부터 시작 대기.

---

## 12. 다음 단계

Step 5: 채팅 (텍스트 + 인앱 이모지 피커)
- ChatPanel을 대기실 / 게임 화면 우측에 추가
- Step 4에서 비워둔 채팅 영역 채움
