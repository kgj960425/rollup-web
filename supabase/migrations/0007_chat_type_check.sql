-- ============================================================================
-- chat_messages.type CHECK 제약 갱신
-- 작성: Step 5.4 진행 중 발견
-- 문제: 0001_init.sql의 type_valid CHECK 제약이 'sound'를 허용 안 함
-- 해결: 'text', 'sound', 'system'만 허용 (v1 사용 타입에 맞게 단순화)
--      향후 'sticker', 'image' 등 추가 시 이 제약을 또 갱신
-- ============================================================================

-- 기존 CHECK 제약 삭제
alter table chat_messages drop constraint if exists type_valid;

-- 갱신된 CHECK: v1 타입에 맞게
alter table chat_messages add constraint type_valid
    check (type in ('text', 'sound', 'system'));

-- ============================================================================
-- 검증
-- ============================================================================
-- 1. INSERT type='sound' → 성공
-- 2. INSERT type='text' → 성공
-- 3. INSERT type='system' → 성공
-- 4. INSERT type='gif' 등 → 실패 (현재 사용 안 함)
