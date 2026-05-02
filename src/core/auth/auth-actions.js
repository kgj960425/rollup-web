import { supabase } from '../../lib/supabase'
import { createProfile } from '../../lib/profile'

/**
 * 사용자 친화 에러 메시지로 변환.
 */
function authErrorMessage(error) {
  if (!error) return null
  const msg = error.message || ''

  if (msg.includes('Invalid login credentials')) {
    return '이메일 또는 비밀번호가 올바르지 않습니다'
  }
  if (msg.includes('User already registered')) {
    return '이미 가입된 이메일입니다'
  }
  if (msg.includes('Password should be at least')) {
    return '비밀번호는 6자 이상이어야 합니다'
  }
  if (msg.includes('Email not confirmed')) {
    return '이메일 인증이 필요합니다'
  }
  if (msg.includes('Email rate limit exceeded')) {
    return '잠시 후 다시 시도해주세요'
  }
  return msg || '오류가 발생했습니다'
}

/**
 * 로그인.
 * 성공 시: { ok: true }
 * 실패 시: { ok: false, error: string }
 */
export async function signIn({ email, password }) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    return { ok: false, error: authErrorMessage(error) }
  }
  return { ok: true }
}

/**
 * 회원가입.
 * 1. supabase.auth.signUp
 * 2. profiles INSERT (id, nickname)
 *
 * 성공 시: { ok: true }
 * 실패 시: { ok: false, error: string }
 *
 * 주의: signUp 호출 시 Supabase가 즉시 SIGNED_IN 이벤트를 발생시키므로
 * AuthProvider가 profile을 미리 조회해버림 (그 시점엔 INSERT 전이라 null).
 * 따라서 INSERT 후 호출자가 refreshProfile()을 명시적으로 호출해야 함.
 */
export async function signUp({ email, password, nickname }) {
  // 1. Auth 가입
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) {
    return { ok: false, error: authErrorMessage(error) }
  }

  const userId = data?.user?.id
  if (!userId) {
    return { ok: false, error: '가입 처리에 실패했습니다' }
  }

  // 2. profile 생성
  const profileResult = await createProfile({ userId, nickname })
  if (!profileResult.ok) {
    // 프로필 생성 실패 시 auth 사용자도 정리해야 하지만,
    // anon key로는 auth.users를 삭제할 수 없음.
    // 일단 signOut만 하고 사용자에게 안내.
    await supabase.auth.signOut()
    return { ok: false, error: profileResult.error }
  }

  return { ok: true }
}

/**
 * 로그아웃.
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) {
    return { ok: false, error: authErrorMessage(error) }
  }
  return { ok: true }
}
