# 데이터 모델

Supabase 기반 테이블 / RLS / 인덱스 설계.

---

## 1. 테이블 일람

| 테이블 | 용도 | 비고 |
|---|---|---|
| `auth.users` | Supabase Auth 기본 | 직접 손대지 않음 |
| `profiles` | 사용자 프로필 | users 1:1 |
| `rooms` | 게임 룸 | |
| `room_players` | 룸 참가자 | rooms 1:N |
| `game_states` | 게임 진행 상태 | rooms 1:1, JSONB |
| `game_actions` | 액션 로그 | 디버그/리플레이 |
| `chat_messages` | 채팅 | |
| `game_results` | 게임 결과 히스토리 | |

---

## 2. DDL (Postgres)

### 2.1 profiles

```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null unique,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_nickname on profiles(nickname);
```

### 2.2 rooms

```sql
create table rooms (
  id uuid primary key default gen_random_uuid(),
  game_type text not null,
  game_options jsonb not null default '{}'::jsonb,
  status text not null default 'waiting',
  host_id uuid not null references profiles(id),
  max_players int not null,
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  
  constraint status_valid check (status in ('waiting', 'playing', 'finished'))
);

create index idx_rooms_status on rooms(status);
create index idx_rooms_game_type on rooms(game_type);
create index idx_rooms_created_at on rooms(created_at desc);
```

`game_options` 예시:
```json
{
  "expansions": ["cities", "trading_posts"],
  "victory_score": 15,
  "time_limit_seconds": 60
}
```

### 2.3 room_players

```sql
create table room_players (
  room_id uuid not null references rooms(id) on delete cascade,
  user_id uuid not null references profiles(id),
  seat int not null,
  ready boolean not null default false,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  
  primary key (room_id, user_id),
  unique (room_id, seat)
);

create index idx_room_players_user on room_players(user_id);
```

### 2.4 game_states

```sql
create table game_states (
  room_id uuid primary key references rooms(id) on delete cascade,
  state jsonb not null,
  turn_number int not null default 0,
  current_player_seat int not null default 0,
  seed bigint not null,
  phase text not null default 'setup',
  updated_at timestamptz not null default now(),
  
  constraint phase_valid check (phase in ('setup', 'playing', 'scoring', 'finished'))
);
```

state는 게임마다 다른 구조. 각 게임 설계 문서 참고.

### 2.5 game_actions

```sql
create table game_actions (
  id bigserial primary key,
  room_id uuid not null references rooms(id) on delete cascade,
  player_id uuid not null references profiles(id),
  turn_number int not null,
  action_type text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

create index idx_game_actions_room_turn on game_actions(room_id, turn_number);
create index idx_game_actions_room_created on game_actions(room_id, created_at);
```

### 2.6 chat_messages

```sql
create table chat_messages (
  id bigserial primary key,
  room_id uuid not null references rooms(id) on delete cascade,
  user_id uuid references profiles(id),
  type text not null default 'text',
  content text not null,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  
  constraint type_valid check (type in ('text', 'gif', 'emoji', 'system'))
);

create index idx_chat_room_created on chat_messages(room_id, created_at);
```

`metadata` 예시 (GIF):
```json
{
  "tenor_id": "12345",
  "preview_url": "...",
  "width": 320,
  "height": 240
}
```

### 2.7 game_results

```sql
create table game_results (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references rooms(id),
  game_type text not null,
  winner_id uuid references profiles(id),
  scores jsonb not null,
  duration_seconds int not null,
  finished_at timestamptz not null default now()
);

create index idx_results_winner on game_results(winner_id);
create index idx_results_game_type on game_results(game_type);
create index idx_results_finished_at on game_results(finished_at desc);
```

`scores` 예시:
```json
{
  "user_id_1": { "score": 15, "rank": 1 },
  "user_id_2": { "score": 12, "rank": 2 }
}
```

---

## 3. Row Level Security (RLS)

### 3.1 활성화

```sql
alter table profiles enable row level security;
alter table rooms enable row level security;
alter table room_players enable row level security;
alter table game_states enable row level security;
alter table game_actions enable row level security;
alter table chat_messages enable row level security;
alter table game_results enable row level security;
```

### 3.2 정책

#### profiles
```sql
create policy "프로필 모두 조회 가능"
  on profiles for select using (true);

create policy "본인 프로필만 수정"
  on profiles for update using (auth.uid() = id);

create policy "본인 프로필만 생성"
  on profiles for insert with check (auth.uid() = id);
```

#### rooms
```sql
create policy "룸 모두 조회 가능"
  on rooms for select using (true);

create policy "로그인 사용자 룸 생성"
  on rooms for insert with check (auth.uid() = host_id);

create policy "호스트만 룸 수정"
  on rooms for update using (auth.uid() = host_id);
```

#### room_players
```sql
create policy "룸 참가자 조회 가능"
  on room_players for select 
  using (
    auth.uid() = user_id 
    or exists (
      select 1 from room_players rp 
      where rp.room_id = room_players.room_id 
      and rp.user_id = auth.uid()
    )
  );

create policy "본인 참가만 생성"
  on room_players for insert 
  with check (auth.uid() = user_id);

create policy "본인 참가만 수정/삭제"
  on room_players for update 
  using (auth.uid() = user_id);
```

#### game_states
```sql
create policy "룸 참가자만 게임 상태 조회"
  on game_states for select
  using (
    exists (
      select 1 from room_players 
      where room_id = game_states.room_id 
      and user_id = auth.uid()
    )
  );
```

쓰기는 서버 함수(Edge Function 또는 RPC)로 제한. 직접 INSERT/UPDATE 권한 안 줌.

#### chat_messages
```sql
create policy "룸 참가자만 채팅 조회"
  on chat_messages for select
  using (
    exists (
      select 1 from room_players 
      where room_id = chat_messages.room_id 
      and user_id = auth.uid()
    )
  );

create policy "룸 참가자만 채팅 작성"
  on chat_messages for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from room_players 
      where room_id = chat_messages.room_id 
      and user_id = auth.uid()
    )
  );
```

---

## 4. 비공개 정보 처리

### 손패 같은 비공개 데이터

방안 A: `state.players[seat].hand`에 모두 저장하고 클라이언트에서 본인 손패만 보이도록 필터.
- 단점: 다른 클라이언트가 직접 DB 조회 시 노출 가능

방안 B (권장): 두 개의 state로 분리
- `game_states.state`: 공개 정보 (필드, 더미, 점수)
- `game_player_states` 테이블: 비공개 정보 (각자의 손패)

```sql
create table game_player_states (
  room_id uuid not null references rooms(id) on delete cascade,
  user_id uuid not null references profiles(id),
  state jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create policy "본인 손패만 조회"
  on game_player_states for select
  using (auth.uid() = user_id);
```

v1에서는 단순화를 위해 방안 A로 시작. 나중에 비공개 정보 게임(도미니언 등) 도입 시 방안 B로 전환.

---

## 5. Realtime 구독 대상

| 테이블 | 구독 이벤트 | 용도 |
|---|---|---|
| rooms | UPDATE | 게임 시작 / 종료 알림 |
| room_players | INSERT, DELETE | 참가자 입퇴장 |
| game_states | UPDATE | 게임 상태 변화 |
| game_actions | INSERT | 액션 발생 |
| chat_messages | INSERT | 새 채팅 |

각 테이블에 대해:
```sql
alter publication supabase_realtime add table rooms;
alter publication supabase_realtime add table room_players;
alter publication supabase_realtime add table game_states;
alter publication supabase_realtime add table game_actions;
alter publication supabase_realtime add table chat_messages;
```

---

## 6. 마이그레이션 전략

- 초기 스키마는 단일 SQL 파일 (`supabase/migrations/0001_init.sql`)
- 게임 추가 시에는 보통 스키마 변경 불필요 (state JSONB 활용)
- 비공개 정보 게임 도입 시 `game_player_states` 추가 마이그레이션
- 컬럼 추가는 nullable 또는 default 값으로 (호환성)

---

## 7. 정리 작업

### 오래된 룸 정리
```sql
-- 1주일 지난 finished 룸 삭제
delete from rooms 
where status = 'finished' 
and finished_at < now() - interval '7 days';
```

### 오래된 액션 로그 정리
```sql
-- 30일 지난 액션 로그 삭제
delete from game_actions 
where created_at < now() - interval '30 days';
```

cron job 또는 수동 실행. v1에서는 신경 안 써도 됨 (사용량 적음).
