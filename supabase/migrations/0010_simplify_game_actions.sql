-- ============================================================================
-- game_actions 스키마 단순화
-- 작성: Step 6.4 진행 중 발견
-- 문제: 0001_init.sql의 game_actions가 게임마다 다를 필드 (turn_number, action_type)
--      를 컬럼으로 빼서 일반화 어려움
-- 해결: 모든 액션 데이터는 action JSONB 안에 두고, 컬럼은 식별/집계용 최소만
-- ============================================================================

-- 1. user_id 컬럼 추가 (player_id 명칭과 충돌 안 나도록 신규 추가)
alter table game_actions
    add column if not exists user_id uuid references profiles(id);

-- 2. action 컬럼 추가 (jsonb)
alter table game_actions
    add column if not exists action jsonb;

-- 3. 기존 데이터 마이그레이션 (있다면)
-- player_id → user_id, payload+action_type+turn_number → action
update game_actions
set user_id = player_id,
    action = jsonb_build_object(
        'type', action_type,
        'turn_number', turn_number,
        'payload', payload
    )
where user_id is null;

-- 4. user_id NOT NULL로
alter table game_actions
    alter column user_id set not null;

-- 5. action NOT NULL로
alter table game_actions
    alter column action set not null;

-- 6. 기존 컬럼 제거
alter table game_actions drop column if exists player_id;
alter table game_actions drop column if exists turn_number;
alter table game_actions drop column if exists action_type;
alter table game_actions drop column if exists payload;

-- 7. 기존 인덱스 정리 (turn_number 의존했음)
drop index if exists idx_game_actions_room_turn;
-- room_created 인덱스는 유지 (room_id, created_at)

-- ============================================================================
-- 결과 스키마
-- ============================================================================
-- game_actions (
--   id bigserial PK,
--   room_id uuid NOT NULL,
--   user_id uuid NOT NULL,
--   action jsonb NOT NULL,    -- 게임별 액션 데이터 (type, payload 등)
--   created_at timestamptz
-- )
