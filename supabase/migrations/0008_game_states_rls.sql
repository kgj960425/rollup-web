-- ============================================================================
-- game_states 쓰기는 service_role만 (백엔드 전용)
-- 작성: Step 6.3
-- 목적: 클라이언트가 game_states를 직접 수정하지 못하게 차단.
--      모든 변경은 백엔드 API를 통해 service_role 키로만 가능.
--      service_role 키는 RLS 우회하므로 별도 정책 없이 동작함.
--
-- 동작:
-- - SELECT: 룸 멤버는 가능 (이미 0003에서 정의)
-- - INSERT/UPDATE/DELETE: 일반 사용자 정책 없음 → RLS가 자동으로 거부
-- - service_role: RLS 우회 → 백엔드만 쓰기 가능
-- ============================================================================

-- 명시적으로 INSERT/UPDATE/DELETE 정책이 없는 상태인지 확인 (있으면 삭제)
drop policy if exists game_states_insert_anyone on game_states;
drop policy if exists game_states_update_anyone on game_states;
drop policy if exists game_states_delete_anyone on game_states;

-- game_actions도 동일하게 처리 (Step 6.4에서 사용)
drop policy if exists game_actions_insert_anyone on game_actions;
drop policy if exists game_actions_update_anyone on game_actions;
drop policy if exists game_actions_delete_anyone on game_actions;

-- ============================================================================
-- 검증
-- ============================================================================
-- 1. 일반 사용자 (anon / authenticated 키): game_states INSERT 시도 → 거부
-- 2. service_role 키: INSERT/UPDATE 가능
-- 3. 멤버: SELECT 가능 (조회는 그대로 동작)
