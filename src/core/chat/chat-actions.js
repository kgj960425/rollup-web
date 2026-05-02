import { supabase } from '../../lib/supabase'

/**
 * 채팅 관련 DB 액션.
 *
 * 모든 함수는 { ok: true, ... } 또는 { ok: false, error: string } 형태로 반환.
 *
 * 메시지 종류:
 * - text: 일반 텍스트 (이모지 인라인 포함)
 * - sound: 효과음 (metadata.soundId 사용)
 * - system: 시스템 메시지 (입장/퇴장 등). v1에선 클라이언트가 본인 명의로 INSERT
 */

const MAX_TEXT_LENGTH = 500

// ============================================================================
// 헬퍼
// ============================================================================

function dbErrorMessage(error, fallback = '메시지 전송 실패') {
  if (!error) return null
  console.error('[chat-actions] DB 에러:', error)

  if (error.code === '42501' || error.message?.includes('row-level security')) {
    return '메시지를 보낼 권한이 없습니다'
  }
  return error.message || fallback
}

// ============================================================================
// 텍스트 메시지 전송
// ============================================================================

/**
 * 텍스트 메시지 전송.
 *
 * @param {object} params
 * @param {string} params.roomId
 * @param {string} params.userId
 * @param {string} params.content - 메시지 본문 (이모지 포함 가능)
 * @returns {Promise<{ok: boolean, error?: string, message?: object}>}
 */
export async function sendTextMessage({ roomId, userId, content }) {
  if (!roomId || !userId) {
    return { ok: false, error: '잘못된 요청입니다' }
  }

  const trimmed = (content || '').trim()
  if (!trimmed) {
    return { ok: false, error: '메시지 내용이 없습니다' }
  }
  if (trimmed.length > MAX_TEXT_LENGTH) {
    return { ok: false, error: `메시지는 ${MAX_TEXT_LENGTH}자 이하여야 합니다` }
  }

  const { data, error } = await supabase
    .from('chat_messages')
    .insert({
      room_id: roomId,
      user_id: userId,
      type: 'text',
      content: trimmed,
    })
    .select()
    .single()

  if (error) {
    return { ok: false, error: dbErrorMessage(error) }
  }

  return { ok: true, message: data }
}

// ============================================================================
// 사운드 메시지 전송
// ============================================================================

/**
 * 사운드 효과음 메시지 전송.
 * content는 빈 문자열, soundId는 metadata에 저장.
 *
 * @param {object} params
 * @param {string} params.roomId
 * @param {string} params.userId
 * @param {string} params.soundId - 'applause' 등 sound-data.js의 id
 * @returns {Promise<{ok: boolean, error?: string, message?: object}>}
 */
export async function sendSoundMessage({ roomId, userId, soundId }) {
  if (!roomId || !userId) {
    return { ok: false, error: '잘못된 요청입니다' }
  }
  if (!soundId) {
    return { ok: false, error: '사운드를 선택해주세요' }
  }

  const { data, error } = await supabase
    .from('chat_messages')
    .insert({
      room_id: roomId,
      user_id: userId,
      type: 'sound',
      content: '', // 사운드 메시지는 본문 없음
      metadata: { soundId },
    })
    .select()
    .single()

  if (error) {
    return { ok: false, error: dbErrorMessage(error) }
  }

  return { ok: true, message: data }
}

// ============================================================================
// 시스템 메시지 전송 (v1: 클라이언트가 본인 명의로)
// ============================================================================

/**
 * 시스템 메시지 전송 (입장/퇴장/호스트변경/시작 등).
 *
 * v1 정책: 클라이언트가 본인 명의(user_id=auth.uid())로 type='system' INSERT.
 * 즉, 본인이 일으킨 사건에 대해서만 시스템 메시지 발행 가능.
 * 위조 가능하지만 친구 5명 환경에선 충분.
 *
 * v2: SECURITY DEFINER RPC로 전환 검토.
 *
 * @param {object} params
 * @param {string} params.roomId
 * @param {string} params.userId
 * @param {string} params.content - "test1234님이 입장했습니다" 등
 * @param {string} [params.event] - 'join' | 'leave' | 'host-change' | 'game-start' (metadata.event)
 * @returns {Promise<{ok: boolean, error?: string, message?: object}>}
 */
export async function sendSystemMessage({ roomId, userId, content, event }) {
  if (!roomId || !userId) {
    return { ok: false, error: '잘못된 요청입니다' }
  }
  if (!content) {
    return { ok: false, error: '메시지 내용이 없습니다' }
  }

  const metadata = event ? { event } : {}

  const { data, error } = await supabase
    .from('chat_messages')
    .insert({
      room_id: roomId,
      user_id: userId,
      type: 'system',
      content,
      metadata,
    })
    .select()
    .single()

  if (error) {
    // 시스템 메시지 실패는 다른 액션의 부수 효과이므로,
    // 실패해도 부모 액션을 막지는 않게 호출자가 결정. 여기선 결과만 반환.
    return { ok: false, error: dbErrorMessage(error, '시스템 메시지 전송 실패') }
  }

  return { ok: true, message: data }
}

// ============================================================================
// 최근 메시지 조회
// ============================================================================

/**
 * 룸의 최근 메시지 조회.
 * useChat의 초기 로드에서 사용.
 *
 * @param {string} roomId
 * @param {number} [limit=100]
 * @returns {Promise<{ok: boolean, error?: string, messages?: object[]}>}
 *
 * 반환 messages는 시간 오름차순 (오래된 → 최신).
 */
export async function fetchRecentMessages(roomId, limit = 100) {
  if (!roomId) return { ok: false, error: '잘못된 요청입니다' }

  // 최신 N개를 받아서 다시 뒤집어 시간 오름차순으로 만듦
  const { data, error } = await supabase
    .from('chat_messages')
    .select(
      `
      id, room_id, user_id, type, content, metadata, created_at,
      profile:profiles(id, nickname, avatar_url)
      `
    )
    .eq('room_id', roomId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    return { ok: false, error: dbErrorMessage(error, '메시지 조회 실패') }
  }

  // 시간 오름차순으로 뒤집기
  const messages = (data || []).slice().reverse()
  return { ok: true, messages }
}
