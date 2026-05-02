-- ============================================================================
-- room_players SELECT 정책 완화
-- 작성: Step 4.4 진행 중 발견
-- 문제: friend1이 test1234가 있는 룸에 입장 시도 시 RLS로 다른 멤버가 안 보여서
--      빈 seat 판정이 잘못됨 → 이미 차지된 seat에 INSERT 시도 → 23505 에러
-- 해결: room_players SELECT는 인증된 사용자 전체 허용. 민감 정보 없음.
-- ============================================================================

-- 기존 정책 삭제
drop policy if exists room_players_select_member on room_players;

-- 모든 인증 사용자가 모든 room_players row를 볼 수 있음
create policy room_players_select_all on room_players
    for select to authenticated using (true);

-- ============================================================================
-- 검증
-- ============================================================================
-- 이 마이그레이션 실행 후:
-- 1. friend1이 test1234가 있는 룸의 room_players 조회 → test1234 row 보임
-- 2. friend1 입장 시 빈 seat 판정 정확 → INSERT 성공
-- 3. game_states / game_actions / chat_messages 등 민감 정보 RLS는 그대로 유지됨
