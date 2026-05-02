-- ============================================================================
-- game_states 스키마 단순화
-- 작성: Step 6.3 진행 중 발견
-- 문제: 0001_init.sql의 game_states에 게임마다 다를 필드 (turn_number,
--      current_player_seat, seed, phase) 가 컬럼으로 빠져있어 게임 일반화 어려움
-- 해결: 모든 게임 상태는 state JSONB 안에 두고, DB 컬럼은 낙관적 락용 version만
--
-- 백업: 기존 데이터를 state JSONB에 합쳐서 보존 (현재 dev 환경이라 데이터 없겠지만 안전 차원)
-- ============================================================================

-- 1. version 컬럼 추가 (낙관적 락용)
alter table game_states
    add column if not exists version integer not null default 1;

-- 2. 기존 컬럼들의 값을 state JSONB에 병합 (이미 있으면 무시)
update game_states
set state = state
    || jsonb_build_object(
        'turn_number', turn_number,
        'current_player_seat', current_player_seat,
        'seed', seed,
        'phase', phase
    )
where state is not null;

-- 3. 기존 컬럼 + 제약 제거
alter table game_states drop constraint if exists phase_valid;
alter table game_states drop column if exists turn_number;
alter table game_states drop column if exists current_player_seat;
alter table game_states drop column if exists seed;
alter table game_states drop column if exists phase;

-- ============================================================================
-- 결과 스키마
-- ============================================================================
-- game_states (
--   room_id uuid PK,
--   state jsonb NOT NULL,        -- 게임 전체 상태 (게임마다 구조 다름)
--   version int NOT NULL DEFAULT 1,
--   updated_at timestamptz
-- )
--
-- 검증:
-- 1. SELECT * FROM information_schema.columns WHERE table_name = 'game_states';
-- 2. version 컬럼 존재
-- 3. turn_number 등 기존 컬럼 없음
