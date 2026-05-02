-- ============================================================================
-- Rollup RLS 무한 재귀 수정
-- 작성: Step 4.2 진행 중 발견
-- 문제: room_players_select_member 정책이 자기 자신을 SELECT 해서 무한 재귀
-- 해결: SECURITY DEFINER 함수로 멤버십 체크
-- ============================================================================

-- 1. 멤버십 체크 함수
-- ----------------------------------------------------------------------------
-- SECURITY DEFINER로 RLS를 우회하여 직접 조회.
-- 이렇게 하면 정책 안에서 호출해도 재귀가 발생하지 않음.
--
-- 입력: 룸 ID, 사용자 ID
-- 반환: 해당 사용자가 해당 룸의 멤버이면 true
create or replace function is_room_member(p_room_id uuid, p_user_id uuid)
returns boolean
language sql
security definer
stable
as $$
    select exists (
        select 1 from room_players
        where room_id = p_room_id
          and user_id = p_user_id
    );
$$;


-- 2. room_players 정책 재정의
-- ----------------------------------------------------------------------------
-- 기존 정책 삭제 후 함수 사용 버전으로 교체
drop policy if exists room_players_select_member on room_players;

create policy room_players_select_member on room_players
    for select using (
        -- 본인 row는 무조건 보임
        user_id = auth.uid()
        -- 또는 같은 룸의 멤버인 경우 (함수로 재귀 회피)
        or is_room_member(room_id, auth.uid())
    );


-- 3. 다른 테이블의 정책도 같은 함수로 통일 (재귀는 없지만 일관성 + 성능)
-- ----------------------------------------------------------------------------

-- game_states
drop policy if exists game_states_select_member on game_states;
create policy game_states_select_member on game_states
    for select using (is_room_member(room_id, auth.uid()));

-- game_actions
drop policy if exists game_actions_select_member on game_actions;
create policy game_actions_select_member on game_actions
    for select using (is_room_member(room_id, auth.uid()));

-- game_turn_snapshots
drop policy if exists snapshots_select_member on game_turn_snapshots;
create policy snapshots_select_member on game_turn_snapshots
    for select using (is_room_member(room_id, auth.uid()));

-- chat_messages SELECT
drop policy if exists chat_select_member on chat_messages;
create policy chat_select_member on chat_messages
    for select using (is_room_member(room_id, auth.uid()));

-- chat_messages INSERT
drop policy if exists chat_insert_member on chat_messages;
create policy chat_insert_member on chat_messages
    for insert with check (
        user_id = auth.uid()
        and type in ('text', 'gif', 'emoji')
        and is_room_member(room_id, auth.uid())
    );


-- ============================================================================
-- 검증용 메모
-- ============================================================================
-- 이 마이그레이션 실행 후:
-- 1. SQL Editor에서 다음 쿼리가 에러 없이 동작해야 함:
--      select * from room_players limit 5;
-- 2. 클라이언트에서 fetchActiveRooms 호출 시 무한 재귀 에러 없음
