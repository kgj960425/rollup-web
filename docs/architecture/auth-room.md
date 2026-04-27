# 인증 / 룸 시스템

---

## 1. 인증

### 1.1 방식

Supabase Auth 사용. 이메일 + 비밀번호 / 매직 링크 / OAuth 모두 지원.

v1: **이메일 + 비밀번호**만 지원. (가장 단순)

### 1.2 흐름

#### 회원가입

```
1. 이메일 + 비밀번호 입력
2. supabase.auth.signUp({ email, password })
3. 확인 메일 발송 (또는 자동 확인 - 설정에 따라)
4. 첫 로그인 시 profiles 테이블에 row 생성 (닉네임 입력)
```

#### 로그인

```
1. 이메일 + 비밀번호 입력
2. supabase.auth.signInWithPassword({ email, password })
3. 세션 토큰 저장 (자동, localStorage)
4. AuthProvider가 세션 감지하여 상태 갱신
```

### 1.3 프로필 생성

회원가입 직후 nickname이 필요. profiles 테이블에 INSERT.

```js
async function createProfile(userId, nickname) {
  const { error } = await supabase
    .from('profiles')
    .insert({ id: userId, nickname })
  return error
}
```

닉네임 중복 방지: `profiles.nickname`에 unique 제약.

### 1.4 AuthProvider

```jsx
// core/auth/AuthProvider.jsx
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_, session) => {
      setSession(session)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) {
      setProfile(null)
      return
    }
    supabase.from('profiles').select('*').eq('id', session.user.id).single()
      .then(({ data }) => setProfile(data))
  }, [session])

  return (
    <AuthContext.Provider value={{ session, profile, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
```

### 1.5 ProtectedRoute

```jsx
// core/auth/ProtectedRoute.jsx
export function ProtectedRoute() {
  const { session, loading } = useAuth()
  if (loading) return <Loading />
  if (!session) return <Navigate to="/login" />
  return <Outlet />
}
```

---

## 2. 룸 시스템

### 2.1 룸 상태

| status | 의미 |
|---|---|
| waiting | 참가자 모집 중 |
| playing | 게임 진행 중 |
| finished | 게임 종료 |

### 2.2 룸 생성

```js
async function createRoom(gameType, maxPlayers, options = {}) {
  const { data, error } = await supabase
    .from('rooms')
    .insert({
      game_type: gameType,
      max_players: maxPlayers,
      game_options: options,
      host_id: user.id
    })
    .select()
    .single()

  if (error) throw error
  
  // 호스트가 자동으로 0번 자리 차지
  await supabase.from('room_players').insert({
    room_id: data.id,
    user_id: user.id,
    seat: 0
  })
  
  return data
}
```

### 2.3 룸 입장

```js
async function joinRoom(roomId) {
  // 빈 자리 찾기
  const { data: players } = await supabase
    .from('room_players')
    .select('seat')
    .eq('room_id', roomId)
  
  const room = await getRoom(roomId)
  const taken = players.map(p => p.seat)
  let seat = 0
  while (taken.includes(seat)) seat++
  
  if (seat >= room.max_players) {
    throw new Error('자리가 없습니다')
  }
  
  await supabase.from('room_players').insert({
    room_id: roomId,
    user_id: user.id,
    seat
  })
}
```

### 2.4 룸 퇴장

게임 시작 전:
- room_players에서 row 삭제
- 호스트가 나가면 다음 사람을 호스트로 (host_id UPDATE)
- 마지막 사람이 나가면 룸 삭제

게임 진행 중:
- 일단 left_at 기록
- 게임 일시 정지 또는 강제 종료 (게임별 정책)

```js
async function leaveRoom(roomId) {
  await supabase
    .from('room_players')
    .delete()
    .match({ room_id: roomId, user_id: user.id })
}
```

### 2.5 호스트 권한 이양

호스트가 떠났을 때 자동 이양 (RPC로 트랜잭션 처리):

```sql
create or replace function transfer_host(p_room_id uuid)
returns void
language plpgsql
security definer
as $$
declare
  v_new_host uuid;
begin
  select user_id into v_new_host
  from room_players
  where room_id = p_room_id
  order by joined_at asc
  limit 1;
  
  if v_new_host is null then
    delete from rooms where id = p_room_id;
  else
    update rooms set host_id = v_new_host where id = p_room_id;
  end if;
end;
$$;
```

### 2.6 준비 토글

```js
async function toggleReady(roomId, ready) {
  await supabase
    .from('room_players')
    .update({ ready })
    .match({ room_id: roomId, user_id: user.id })
}
```

### 2.7 게임 시작

호스트만 가능. 모두 ready 상태일 때.

```js
async function startGame(roomId) {
  // 모두 준비 확인
  const { data: players } = await supabase
    .from('room_players')
    .select('ready')
    .eq('room_id', roomId)
  
  if (!players.every(p => p.ready)) {
    throw new Error('모두 준비해야 합니다')
  }
  
  // 게임 초기 상태 생성
  const room = await getRoom(roomId)
  const game = getGame(room.game_type)
  const seed = generateSeed()
  const initialState = game.initialState(players.length, seed, room.game_options)
  
  // 트랜잭션
  await supabase.from('game_states').insert({
    room_id: roomId,
    state: initialState,
    seed,
    phase: 'playing'
  })
  
  await supabase.from('rooms').update({ status: 'playing' }).eq('id', roomId)
}
```

---

## 3. UI 흐름

### 3.1 로비 (LobbyPage)

```
┌─ 로비 ──────────────────────┐
│  [내 정보] [전적] [로그아웃]  │
├─────────────────────────────┤
│  [+ 새 룸 만들기]             │
│                              │
│  진행 중인 룸                 │
│  ┌────────────────────────┐ │
│  │ 스플렌더 (2/4)         │ │
│  │ 호스트: 홍길동          │ │
│  │ [입장]                 │ │
│  └────────────────────────┘ │
│  ┌────────────────────────┐ │
│  │ 렉시오 (3/4)           │ │
│  │ 호스트: 김철수          │ │
│  │ [입장]                 │ │
│  └────────────────────────┘ │
└─────────────────────────────┘
```

### 3.2 대기실 (RoomPage, status=waiting)

```
┌─ 스플렌더 대기실 ────────────────┐
│                                  │
│  자리 1: 홍길동 (호스트) [준비됨] │
│  자리 2: 김철수         [준비됨] │
│  자리 3: 빈 자리                 │
│  자리 4: 빈 자리                 │
│                                  │
│  옵션: 도시 확장 ON              │
│                                  │
│  [준비 토글] [시작] [나가기]      │
│                                  │
│  ── 채팅 ──                      │
│  ...                             │
└──────────────────────────────────┘
```

### 3.3 게임 화면 (RoomPage, status=playing)

게임마다 다름. 각 게임 설계 문서 참고.
- 좌측 / 메인: 게임 화면
- 우측 또는 하단: 채팅 패널 (접기/펼치기)

---

## 4. 룸 정리

### 빈 룸 자동 삭제

마지막 플레이어가 떠날 때 RPC로 처리. 또는 cron으로 24시간 이상 비어 있는 waiting 룸 삭제.

### 게임 종료 후

- status를 finished로 변경
- game_results에 결과 저장
- 일정 시간 후 또는 모두 떠나면 자동 정리
