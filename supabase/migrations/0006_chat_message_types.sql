-- ============================================================================
-- chat_messages INSERT 정책의 type 허용 목록 갱신
-- 작성: Step 5.1
-- 변경 이유: v1에 'sound', 'system' 타입 추가
-- ============================================================================

-- 기존 정책 삭제
drop policy if exists chat_insert_member on chat_messages;

-- 갱신된 정책: text, sound, system 허용
-- v1에서 system 메시지는 클라이언트가 본인 명의(user_id=auth.uid())로 INSERT
-- 즉, 본인이 일으킨 사건(입장/퇴장/시작 등)에 대해서만 시스템 메시지 발행 가능
-- v2에서 SECURITY DEFINER RPC로 전환 검토
create policy chat_insert_member on chat_messages
    for insert with check (
        user_id = auth.uid()
        and type in ('text', 'sound', 'system')
        and is_room_member(room_id, auth.uid())
    );

-- ============================================================================
-- 검증
-- ============================================================================
-- 1. 텍스트 메시지 INSERT (type='text') → 성공
-- 2. 사운드 메시지 INSERT (type='sound', metadata={soundId: 'applause'}) → 성공
-- 3. 시스템 메시지 INSERT (type='system') → 성공 (본인 명의)
-- 4. 비멤버가 INSERT 시도 → 실패
-- 5. type 'gif' 등 다른 값 → 실패
