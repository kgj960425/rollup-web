-- ============================================================================
-- Rollup 초기 스키마
-- 작성: Step 0
-- 참고: docs/architecture/data-model.md
-- ============================================================================

-- 1. profiles
-- ----------------------------------------------------------------------------
create table if not exists profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    nickname text not null unique,
    avatar_url text,
    coins int not null default 0,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_nickname on profiles(nickname);


-- 2. rooms
-- ----------------------------------------------------------------------------
create table if not exists rooms (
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

create index if not exists idx_rooms_status on rooms(status);
create index if not exists idx_rooms_game_type on rooms(game_type);
create index if not exists idx_rooms_created_at on rooms(created_at desc);


-- 3. room_players
-- ----------------------------------------------------------------------------
create table if not exists room_players (
    room_id uuid not null references rooms(id) on delete cascade,
    user_id uuid not null references profiles(id),
    seat int not null,
    ready boolean not null default false,
    joined_at timestamptz not null default now(),
    left_at timestamptz,

    primary key (room_id, user_id),
    unique (room_id, seat)
);

create index if not exists idx_room_players_user on room_players(user_id);


-- 4. game_states
-- ----------------------------------------------------------------------------
create table if not exists game_states (
    room_id uuid primary key references rooms(id) on delete cascade,
    state jsonb not null,
    turn_number int not null default 0,
    current_player_seat int not null default 0,
    seed bigint not null,
    phase text not null default 'setup',
    updated_at timestamptz not null default now(),

    constraint phase_valid check (phase in ('setup', 'playing', 'scoring', 'finished'))
);


-- 5. game_actions (액션 로그)
-- ----------------------------------------------------------------------------
create table if not exists game_actions (
    id bigserial primary key,
    room_id uuid not null references rooms(id) on delete cascade,
    player_id uuid not null references profiles(id),
    turn_number int not null,
    action_type text not null,
    payload jsonb not null,
    created_at timestamptz not null default now()
);

create index if not exists idx_game_actions_room_turn on game_actions(room_id, turn_number);
create index if not exists idx_game_actions_room_created on game_actions(room_id, created_at);


-- 6. game_turn_snapshots (히스토리 상세용)
-- ----------------------------------------------------------------------------
create table if not exists game_turn_snapshots (
    room_id uuid not null references rooms(id) on delete cascade,
    turn_number int not null,
    state jsonb not null,
    created_at timestamptz not null default now(),

    primary key (room_id, turn_number)
);


-- 7. chat_messages
-- ----------------------------------------------------------------------------
create table if not exists chat_messages (
    id bigserial primary key,
    room_id uuid not null references rooms(id) on delete cascade,
    user_id uuid references profiles(id),
    type text not null default 'text',
    content text not null,
    metadata jsonb default '{}'::jsonb,
    created_at timestamptz not null default now(),

    constraint type_valid check (type in ('text', 'gif', 'emoji', 'system'))
);

create index if not exists idx_chat_room_created on chat_messages(room_id, created_at);


-- 8. game_results
-- ----------------------------------------------------------------------------
create table if not exists game_results (
    id uuid primary key default gen_random_uuid(),
    room_id uuid not null references rooms(id),
    game_type text not null,
    winner_id uuid references profiles(id),
    scores jsonb not null,
    coin_rewards jsonb not null default '{}'::jsonb,
    duration_seconds int not null,
    finished_at timestamptz not null default now()
);

create index if not exists idx_results_winner on game_results(winner_id);
create index if not exists idx_results_game_type on game_results(game_type);
create index if not exists idx_results_finished_at on game_results(finished_at desc);


-- 9. coin_transactions
-- ----------------------------------------------------------------------------
create table if not exists coin_transactions (
    id bigserial primary key,
    user_id uuid not null references profiles(id),
    amount int not null,
    reason text not null,
    reference_id uuid,
    metadata jsonb default '{}'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists idx_coin_tx_user on coin_transactions(user_id, created_at desc);


-- 10. add_coins RPC (atomic 코인 증감)
-- ----------------------------------------------------------------------------
create or replace function add_coins(p_user_id uuid, p_amount int)
returns void
language plpgsql
security definer
as $$
begin
    update profiles set coins = coins + p_amount where id = p_user_id;
end;
$$;


-- 11. transfer_host RPC (호스트 자동 이양)
-- ----------------------------------------------------------------------------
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
    where room_id = p_room_id and left_at is null
    order by joined_at asc
    limit 1;

    if v_new_host is null then
        delete from rooms where id = p_room_id;
    else
        update rooms set host_id = v_new_host where id = p_room_id;
    end if;
end;
$$;


-- 12. updated_at 자동 갱신 트리거
-- ----------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on profiles;
create trigger trg_profiles_updated_at
    before update on profiles
    for each row execute function set_updated_at();

drop trigger if exists trg_game_states_updated_at on game_states;
create trigger trg_game_states_updated_at
    before update on game_states
    for each row execute function set_updated_at();
