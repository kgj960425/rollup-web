-- ============================================================================
-- transfer_host RPC 강화
-- 작성: Step 4.5 진행 중 발견
-- 문제: 호스트가 나간 후 멤버 0명이어도 룸이 자동 삭제 안 됨
-- 해결: transfer_host 함수가 멤버 수 체크 후 0명이면 룸 자체를 삭제하도록
--      그리고 멤버 있으면 다음 사람(seat 가장 작은)에게 호스트 이양
-- ============================================================================

-- 기존 함수 삭제 후 재정의
drop function if exists transfer_host(uuid);

create or replace function transfer_host(p_room_id uuid)
returns void
language plpgsql
security definer
as $$
declare
    v_next_user_id uuid;
    v_member_count integer;
begin
    -- 현재 룸의 멤버 수 확인
    select count(*) into v_member_count
    from room_players
    where room_id = p_room_id;

    if v_member_count = 0 then
        -- 멤버가 없으면 룸 자체를 삭제
        delete from rooms where id = p_room_id;
        return;
    end if;

    -- 다음 호스트 = seat 가장 작은 사람 (가장 먼저 입장한 사람)
    select user_id into v_next_user_id
    from room_players
    where room_id = p_room_id
    order by seat asc
    limit 1;

    if v_next_user_id is not null then
        update rooms
        set host_id = v_next_user_id
        where id = p_room_id;
    end if;
end;
$$;

-- ============================================================================
-- 검증
-- ============================================================================
-- 1. 호스트 나가고 다른 사람이 있는 경우 → 다음 사람이 호스트로 변경
-- 2. 마지막 사람(호스트)이 나가는 경우 → 룸 자체가 삭제됨
-- 3. cascade 설정으로 room_players 등 관련 row도 자동 삭제
