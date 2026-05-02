import { supabase } from '../../lib/supabase'
import { apiRequest } from '../../lib/api'
import { sendSystemMessage } from '../chat/chat-actions'
import { getGameMeta, getDefaultOptions } from '../../games-registry'

/**
 * 룸 관련 DB 액션.
 *
 * 모든 함수는 { ok: true, ... } 또는 { ok: false, error: string } 형태로 반환.
 *
 * 시스템 메시지 발행 (Step 5.5):
 * - createRoom 끝, joinRoom 끝, leaveRoom 시작 (DELETE 전), startGame 끝
 *
 * Step 6.3 변경: startGame은 더 이상 클라이언트가 rooms.status를 직접 UPDATE 안 함.
 *               백엔드 POST /api/games/start 호출로 전환.
 */

// ============================================================================
// 헬퍼
// ============================================================================

function dbErrorMessage(error, fallback = '오류가 발생했습니다') {
  if (!error) return null
  console.error('[room-actions] DB 에러:', error)

  if (error.code === '23505') {
    return '이미 존재하는 항목입니다'
  }
  if (error.code === '42501' || error.message?.includes('row-level security')) {
    return '권한이 없습니다'
  }
  return error.message || fallback
}

async function getNickname(userId) {
  if (!userId) return '?'
  const { data } = await supabase
    .from('profiles')
    .select('nickname')
    .eq('id', userId)
    .maybeSingle()
  return data?.nickname || '?'
}

async function emitSystemMessage({ roomId, userId, content, event }) {
  try {
    const result = await sendSystemMessage({ roomId, userId, content, event })
    if (!result.ok) {
      console.warn('[room-actions] 시스템 메시지 발행 실패:', result.error)
    }
  } catch (err) {
    console.warn('[room-actions] 시스템 메시지 예외:', err)
  }
}

// ============================================================================
// 룸 생성
// ============================================================================

export async function createRoom({ gameType, maxPlayers, options = {}, hostId }) {
  const meta = getGameMeta(gameType)
  if (!meta) return { ok: false, error: '알 수 없는 게임입니다' }
  if (meta.status !== 'available') return { ok: false, error: '아직 지원하지 않는 게임입니다' }
  if (maxPlayers < meta.minPlayers || maxPlayers > meta.maxPlayers) {
    return {
      ok: false,
      error: `${meta.name}은 ${meta.minPlayers}-${meta.maxPlayers}명만 가능합니다`,
    }
  }
  if (!hostId) return { ok: false, error: '로그인이 필요합니다' }

  const fullOptions = { ...getDefaultOptions(gameType), ...options }

  const { data: roomData, error: roomError } = await supabase
    .from('rooms')
    .insert({
      game_type: gameType,
      game_options: fullOptions,
      status: 'waiting',
      host_id: hostId,
      max_players: maxPlayers,
    })
    .select()
    .single()

  if (roomError || !roomData) {
    return { ok: false, error: dbErrorMessage(roomError, '룸 생성 실패') }
  }

  const { error: playerError } = await supabase.from('room_players').insert({
    room_id: roomData.id,
    user_id: hostId,
    seat: 0,
    ready: false,
  })

  if (playerError) {
    await supabase.from('rooms').delete().eq('id', roomData.id)
    return { ok: false, error: dbErrorMessage(playerError, '호스트 입장 실패') }
  }

  const nickname = await getNickname(hostId)
  await emitSystemMessage({
    roomId: roomData.id,
    userId: hostId,
    content: `${nickname}님이 룸을 만들었습니다`,
    event: 'room-create',
  })

  return { ok: true, roomId: roomData.id }
}

// ============================================================================
// 룸 입장
// ============================================================================

export async function joinRoom({ roomId, userId }) {
  if (!roomId || !userId) {
    return { ok: false, error: '잘못된 요청입니다' }
  }

  const { data: existing } = await supabase
    .from('room_players')
    .select('user_id, seat')
    .eq('room_id', roomId)
    .eq('user_id', userId)
    .maybeSingle()

  if (existing) {
    return { ok: true, alreadyMember: true }
  }

  const { data: room, error: roomError } = await supabase
    .from('rooms')
    .select('*')
    .eq('id', roomId)
    .maybeSingle()

  if (roomError) return { ok: false, error: dbErrorMessage(roomError, '룸 조회 실패') }
  if (!room) return { ok: false, error: '존재하지 않는 룸입니다' }
  if (room.status === 'finished') return { ok: false, error: '종료된 룸입니다' }
  if (room.status === 'playing') return { ok: false, error: '게임이 이미 시작되었습니다' }

  const MAX_TRIES = 3
  let inserted = false
  for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
    const { data: players, error: playersError } = await supabase
      .from('room_players')
      .select('user_id, seat')
      .eq('room_id', roomId)

    if (playersError) {
      return { ok: false, error: dbErrorMessage(playersError) }
    }

    if ((players || []).some((p) => p.user_id === userId)) {
      return { ok: true, alreadyMember: true }
    }

    if ((players?.length ?? 0) >= room.max_players) {
      return { ok: false, error: '만석입니다' }
    }

    const usedSeats = new Set((players || []).map((p) => p.seat))
    let mySeat = -1
    for (let s = 0; s < room.max_players; s++) {
      if (!usedSeats.has(s)) {
        mySeat = s
        break
      }
    }
    if (mySeat === -1) return { ok: false, error: '빈 자리가 없습니다' }

    const { error: insertError } = await supabase.from('room_players').insert({
      room_id: roomId,
      user_id: userId,
      seat: mySeat,
      ready: false,
    })

    if (!insertError) {
      inserted = true
      break
    }

    if (insertError.code === '23505') {
      const { data: recheck } = await supabase
        .from('room_players')
        .select('user_id')
        .eq('room_id', roomId)
        .eq('user_id', userId)
        .maybeSingle()

      if (recheck) {
        return { ok: true, alreadyMember: true }
      }
      continue
    }

    return { ok: false, error: dbErrorMessage(insertError, '입장 실패') }
  }

  if (!inserted) {
    return { ok: false, error: '입장에 실패했습니다. 다시 시도해주세요' }
  }

  const nickname = await getNickname(userId)
  await emitSystemMessage({
    roomId,
    userId,
    content: `${nickname}님이 입장했습니다`,
    event: 'join',
  })

  return { ok: true, alreadyMember: false }
}

// ============================================================================
// 룸 나가기
// ============================================================================

export async function leaveRoom({ roomId, userId }) {
  if (!roomId || !userId) return { ok: false, error: '잘못된 요청입니다' }

  const { data: room } = await supabase
    .from('rooms')
    .select('host_id')
    .eq('id', roomId)
    .maybeSingle()

  const wasHost = room?.host_id === userId

  const nickname = await getNickname(userId)
  await emitSystemMessage({
    roomId,
    userId,
    content: `${nickname}님이 나갔습니다`,
    event: 'leave',
  })

  const { error: deleteError } = await supabase
    .from('room_players')
    .delete()
    .eq('room_id', roomId)
    .eq('user_id', userId)

  if (deleteError) {
    return { ok: false, error: dbErrorMessage(deleteError, '나가기 실패') }
  }

  if (wasHost) {
    const { error: rpcError } = await supabase.rpc('transfer_host', {
      p_room_id: roomId,
    })

    if (rpcError) {
      console.warn('[leaveRoom] transfer_host RPC 실패:', rpcError)
    }

    const { data: stillExists } = await supabase
      .from('rooms')
      .select('id')
      .eq('id', roomId)
      .maybeSingle()

    return { ok: true, wasHost: true, roomDeleted: !stillExists }
  }

  return { ok: true, wasHost: false, roomDeleted: false }
}

// ============================================================================
// 준비 토글
// ============================================================================

export async function toggleReady({ roomId, userId, ready }) {
  if (!roomId || !userId) return { ok: false, error: '잘못된 요청입니다' }

  const { error } = await supabase
    .from('room_players')
    .update({ ready })
    .eq('room_id', roomId)
    .eq('user_id', userId)

  if (error) return { ok: false, error: dbErrorMessage(error, '상태 변경 실패') }

  return { ok: true, ready }
}

// ============================================================================
// 게임 시작 (백엔드 API 호출)
// ============================================================================

/**
 * 게임 시작.
 *
 * Step 6.3 변경:
 *   - 이전: rooms.status = 'playing' 직접 UPDATE
 *   - 신규: POST /api/games/start 호출
 *           백엔드가 룰 엔진 init_state + game_states INSERT + status UPDATE
 *
 * 시스템 메시지는 백엔드 호출 성공 후 클라이언트가 발행 (RLS는 본인 명의 INSERT만 허용).
 */
export async function startGame({ roomId, userId }) {
  if (!roomId || !userId) return { ok: false, error: '잘못된 요청입니다' }

  const result = await apiRequest('/api/games/start', {
    method: 'POST',
    body: { room_id: roomId },
  })

  if (!result.ok) {
    return { ok: false, error: result.error || '게임 시작 실패' }
  }

  // 시스템 메시지 (Realtime이 status='playing' 변화를 모든 클라이언트에 알리기 전에 발행)
  await emitSystemMessage({
    roomId,
    userId,
    content: '게임이 시작됩니다',
    event: 'game-start',
  })

  return { ok: true }
}

// ============================================================================
// 조회 헬퍼
// ============================================================================

export async function fetchActiveRooms() {
  const { data, error } = await supabase
    .from('rooms')
    .select(
      `
      id, game_type, game_options, status, host_id, max_players, created_at,
      players:room_players(
        user_id, seat, ready,
        profile:profiles(id, nickname, avatar_url)
      )
      `
    )
    .in('status', ['waiting', 'playing'])
    .order('created_at', { ascending: false })

  if (error) return { ok: false, error: dbErrorMessage(error, '룸 목록 조회 실패') }
  return { ok: true, rooms: data || [] }
}

export async function fetchRoom(roomId) {
  const { data, error } = await supabase
    .from('rooms')
    .select(
      `
      id, game_type, game_options, status, host_id, max_players, created_at,
      players:room_players(
        user_id, seat, ready, joined_at,
        profile:profiles(id, nickname, avatar_url)
      )
      `
    )
    .eq('id', roomId)
    .maybeSingle()

  if (error) return { ok: false, error: dbErrorMessage(error, '룸 조회 실패') }
  if (!data) return { ok: false, error: '존재하지 않는 룸입니다' }

  return { ok: true, room: data }
}
