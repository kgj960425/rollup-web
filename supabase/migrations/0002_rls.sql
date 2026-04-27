-- ============================================================================
-- Rollup RLS 정책 + Realtime publication
-- 작성: Step 0
-- 참고: docs/architecture/data-model.md, auth-room.md, chat-system.md
-- ============================================================================

-- 모든 테이블 RLS 활성화
-- ----------------------------------------------------------------------------
alter table profiles            enable row level security;
alter table rooms               enable row level security;
alter table room_players        enable row level security;
alter table game_states         enable row level security;
alter table game_actions        enable row level security;
alter table game_turn_snapshots enable row level security;
alter table chat_messages       enable row level security;
alter table game_results        enable row level security;
alter table coin_transactions   enable row level security;


-- profiles
-- 모든 로그인 사용자는 다른 사람 프로필을 읽을 수 있음 (닉네임 표시 등)
-- 본인 프로필만 수정 가능. coins는 백엔드(service_role)만 변경 가능 (RPC 사용)
-- ----------------------------------------------------------------------------
drop policy if exists profiles_select_all on profiles;
create policy profiles_select_all on profiles
    for select using (auth.role() = 'authenticated');

drop policy if exists profiles_insert_own on profiles;
create policy profiles_insert_own on profiles
    for insert with check (auth.uid() = id);

drop policy if exists profiles_update_own on profiles;
create policy profiles_update_own on profiles
    for update using (auth.uid() = id)
    with check (auth.uid() = id);


-- rooms
-- 로그인 사용자는 모든 룸 조회 가능 (로비 표시)
-- 룸 생성 시 호스트는 본인이어야 함
-- 호스트만 룸 정보 수정 가능 (옵션 변경, 상태 변경은 백엔드가 service_role로 처리)
-- ----------------------------------------------------------------------------
drop policy if exists rooms_select_all on rooms;
create policy rooms_select_all on rooms
    for select using (auth.role() = 'authenticated');

drop policy if exists rooms_insert_as_host on rooms;
create policy rooms_insert_as_host on rooms
    for insert with check (auth.uid() = host_id);

drop policy if exists rooms_update_host_only on rooms;
create policy rooms_update_host_only on rooms
    for update using (auth.uid() = host_id);


-- room_players
-- 룸 참가자는 같은 룸의 다른 참가자를 볼 수 있음
-- 입장은 본인 user_id로만
-- 본인 정보만 수정 (ready 토글)
-- 본인은 언제든 나갈 수 있음 (DELETE)
-- ----------------------------------------------------------------------------
drop policy if exists room_players_select_member on room_players;
create policy room_players_select_member on room_players
    for select using (
        auth.role() = 'authenticated'
        and (
            user_id = auth.uid()
            or exists (
                select 1 from room_players rp2
                where rp2.room_id = room_players.room_id
                  and rp2.user_id = auth.uid()
            )
        )
    );

drop policy if exists room_players_insert_self on room_players;
create policy room_players_insert_self on room_players
    for insert with check (auth.uid() = user_id);

drop policy if exists room_players_update_self on room_players;
create policy room_players_update_self on room_players
    for update using (auth.uid() = user_id)
    with check (auth.uid() = user_id);

drop policy if exists room_players_delete_self on room_players;
create policy room_players_delete_self on room_players
    for delete using (auth.uid() = user_id);


-- game_states
-- 룸 참가자는 자신이 속한 게임의 state 조회 가능
-- 쓰기는 백엔드(service_role)만. RLS로 INSERT/UPDATE 차단
-- ----------------------------------------------------------------------------
drop policy if exists game_states_select_member on game_states;
create policy game_states_select_member on game_states
    for select using (
        exists (
            select 1 from room_players rp
            where rp.room_id = game_states.room_id
              and rp.user_id = auth.uid()
        )
    );

-- INSERT/UPDATE/DELETE 정책 없음 → service_role만 가능


-- game_actions (액션 로그)
-- 룸 참가자는 같은 룸의 액션 로그 조회 가능 (관전, 히스토리)
-- 쓰기는 백엔드만
-- ----------------------------------------------------------------------------
drop policy if exists game_actions_select_member on game_actions;
create policy game_actions_select_member on game_actions
    for select using (
        exists (
            select 1 from room_players rp
            where rp.room_id = game_actions.room_id
              and rp.user_id = auth.uid()
        )
    );


-- game_turn_snapshots (히스토리 상세용)
-- 본인이 참여했던 룸의 스냅샷만 조회 가능
-- 쓰기는 백엔드만
-- ----------------------------------------------------------------------------
drop policy if exists snapshots_select_member on game_turn_snapshots;
create policy snapshots_select_member on game_turn_snapshots
    for select using (
        exists (
            select 1 from room_players rp
            where rp.room_id = game_turn_snapshots.room_id
              and rp.user_id = auth.uid()
        )
    );


-- chat_messages
-- 룸 참가자는 같은 룸의 채팅 조회 가능
-- 룸 참가자는 본인 user_id로 채팅 입력 가능
-- 시스템 메시지(user_id NULL)는 백엔드만 입력
-- 수정/삭제 불가 (채팅 기록 보존)
-- ----------------------------------------------------------------------------
drop policy if exists chat_select_member on chat_messages;
create policy chat_select_member on chat_messages
    for select using (
        exists (
            select 1 from room_players rp
            where rp.room_id = chat_messages.room_id
              and rp.user_id = auth.uid()
        )
    );

drop policy if exists chat_insert_member on chat_messages;
create policy chat_insert_member on chat_messages
    for insert with check (
        user_id = auth.uid()
        and type in ('text', 'gif', 'emoji')
        and exists (
            select 1 from room_players rp
            where rp.room_id = chat_messages.room_id
              and rp.user_id = auth.uid()
        )
    );


-- game_results
-- 본인이 참여한 게임의 결과만 조회 가능 (히스토리 페이지용)
-- 쓰기는 백엔드만
-- ----------------------------------------------------------------------------
drop policy if exists results_select_participant on game_results;
create policy results_select_participant on game_results
    for select using (
        scores ? auth.uid()::text
    );


-- coin_transactions
-- 본인 거래 내역만 조회 가능
-- 쓰기는 백엔드만 (RPC 또는 service_role)
-- ----------------------------------------------------------------------------
drop policy if exists coin_tx_select_own on coin_transactions;
create policy coin_tx_select_own on coin_transactions
    for select using (auth.uid() = user_id);


-- ============================================================================
-- Realtime Publication
-- 실시간 구독이 필요한 테이블만 publication에 추가
-- ============================================================================
-- supabase_realtime publication은 Supabase가 기본 제공
-- 새 테이블 추가 시 명시적으로 publication에 등록해야 Realtime 동작

-- rooms (로비에서 룸 목록 실시간 갱신)
alter publication supabase_realtime add table rooms;

-- room_players (대기실에서 참가자 입장/퇴장 실시간 반영)
alter publication supabase_realtime add table room_players;

-- game_states (게임 진행 중 상태 동기화)
alter publication supabase_realtime add table game_states;

-- game_actions (액션 발생 시 모두에게 전파)
alter publication supabase_realtime add table game_actions;

-- chat_messages (실시간 채팅)
alter publication supabase_realtime add table chat_messages;

-- 코멘트:
-- profiles, game_results, coin_transactions, game_turn_snapshots는
-- 실시간 갱신 불필요 (필요 시 명시적으로 재조회)
