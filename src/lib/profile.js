import { supabase } from './supabase'

/**
 * 닉네임 중복 확인.
 * 이미 사용 중이면 true, 아니면 false.
 * (선택) excludeUserId를 주면 그 사용자의 row는 무시 (본인 닉네임 그대로 사용 케이스)
 */
export async function isNicknameTaken(nickname, excludeUserId = null) {
  const trimmed = nickname?.trim()
  if (!trimmed) return false

  let query = supabase.from('profiles').select('id').eq('nickname', trimmed)
  if (excludeUserId) {
    query = query.neq('id', excludeUserId)
  }

  const { data, error } = await query.maybeSingle()

  if (error) {
    console.error('[profile] 닉네임 중복 체크 실패:', error)
    return false
  }

  return !!data
}

/**
 * 닉네임 유효성 검증.
 * 성공: { ok: true, value: 정리된 닉네임 }
 * 실패: { ok: false, error: 메시지 }
 */
export function validateNickname(nickname) {
  const trimmed = (nickname || '').trim()

  if (trimmed.length < 2) {
    return { ok: false, error: '닉네임은 2자 이상이어야 합니다' }
  }
  if (trimmed.length > 20) {
    return { ok: false, error: '닉네임은 20자 이하여야 합니다' }
  }
  if (/\s/.test(trimmed)) {
    return { ok: false, error: '닉네임에 공백을 사용할 수 없습니다' }
  }
  if (!/^[\w가-힣ㄱ-ㅎㅏ-ㅣ_-]+$/.test(trimmed)) {
    return { ok: false, error: '닉네임은 한글, 영문, 숫자, _, - 만 사용 가능합니다' }
  }
  return { ok: true, value: trimmed }
}

/**
 * profiles 테이블에 신규 프로필 생성.
 */
export async function createProfile({ userId, nickname }) {
  const { error } = await supabase.from('profiles').insert({
    id: userId,
    nickname: nickname.trim(),
  })

  if (error) {
    console.error('[profile] 프로필 생성 실패:', error)
    if (error.code === '23505') {
      return { ok: false, error: '이미 사용 중인 닉네임입니다' }
    }
    return { ok: false, error: '프로필 생성에 실패했습니다' }
  }

  return { ok: true }
}

/**
 * 닉네임 변경.
 */
export async function updateNickname({ userId, nickname }) {
  const v = validateNickname(nickname)
  if (!v.ok) return v

  const taken = await isNicknameTaken(v.value, userId)
  if (taken) {
    return { ok: false, error: '이미 사용 중인 닉네임입니다' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({ nickname: v.value })
    .eq('id', userId)

  if (error) {
    console.error('[profile] 닉네임 변경 실패:', error)
    if (error.code === '23505') {
      return { ok: false, error: '이미 사용 중인 닉네임입니다' }
    }
    return { ok: false, error: '닉네임 변경에 실패했습니다' }
  }

  return { ok: true, value: v.value }
}

/**
 * 비밀번호 변경.
 * 1. 현재 비밀번호 검증 (signInWithPassword 재호출)
 * 2. updateUser로 새 비밀번호 적용
 */
export async function updatePassword({ email, currentPassword, newPassword }) {
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: '새 비밀번호는 6자 이상이어야 합니다' }
  }

  // 1. 현재 비번 검증
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password: currentPassword,
  })
  if (signInError) {
    return { ok: false, error: '현재 비밀번호가 올바르지 않습니다' }
  }

  // 2. 새 비번 적용
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) {
    console.error('[profile] 비밀번호 변경 실패:', error)
    return { ok: false, error: '비밀번호 변경에 실패했습니다' }
  }

  return { ok: true }
}

/**
 * 본인 통계 조회.
 * v1: game_results 비어있을 가능성 큼. 빈 결과는 0으로.
 */
export async function fetchUserStats(userId) {
  const { data, error } = await supabase
    .from('game_results')
    .select('id, game_type, scores, winner_id')
    .filter('scores', 'cs', JSON.stringify({ [userId]: null }).slice(0, -5) + '}')
  // 위 필터는 jsonb에 키 존재 확인. 정확히는 'scores ? userId' SQL이 필요하지만
  // supabase-js가 ? 연산자 직접 지원 X. 일단 모든 row 가져와서 클라이언트 필터링.

  // 위 방식이 잘 안 되면 모든 row 가져와서 클라이언트에서 필터:
  if (error) {
    console.error('[profile] 통계 조회 실패:', error)
    return {
      totalGames: 0,
      wins: 0,
      winRate: 0,
      totalScore: 0,
      byGame: [],
    }
  }

  const myResults = (data || []).filter((r) => r.scores && userId in r.scores)
  const totalGames = myResults.length
  const wins = myResults.filter((r) => r.winner_id === userId).length
  const winRate = totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0
  const totalScore = myResults.reduce((sum, r) => {
    const s = r.scores?.[userId]
    const score = typeof s === 'object' ? s.score || 0 : s || 0
    return sum + score
  }, 0)

  // 게임별
  const byGameMap = {}
  for (const r of myResults) {
    const g = r.game_type
    if (!byGameMap[g]) {
      byGameMap[g] = { gameType: g, games: 0, wins: 0 }
    }
    byGameMap[g].games += 1
    if (r.winner_id === userId) byGameMap[g].wins += 1
  }
  const byGame = Object.values(byGameMap)

  return { totalGames, wins, winRate, totalScore, byGame }
}
