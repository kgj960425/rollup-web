import { createContext, useEffect, useState, useCallback, useRef } from 'react'
import { supabase } from '../../lib/supabase'

/**
 * 전역 인증 상태 컨텍스트.
 *
 * value:
 * - session: Supabase 세션 (null이면 비로그인)
 * - user: 현재 사용자 (auth.users) - session?.user
 * - profile: profiles 테이블 row (닉네임, 코인 등) - 없으면 null
 * - loading: 초기 세션 복원 중
 * - refreshProfile: profile 재조회
 */
export const AuthContext = createContext({
  session: null,
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
})

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // 마지막으로 처리한 세션의 access_token (중복 이벤트 방어)
  const lastTokenRef = useRef(null)

  // profile 조회 (실패해도 null 반환, throw 안 함)
  const fetchProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null)
      return
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()
      if (error) {
        console.error('[Auth] profile 조회 실패:', error)
        setProfile(null)
      } else {
        setProfile(data)
      }
    } catch (err) {
      console.error('[Auth] profile 조회 예외:', err)
      setProfile(null)
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    if (session?.user?.id) {
      await fetchProfile(session.user.id)
    }
  }, [session, fetchProfile])

  // 초기 세션 복원 + 세션 변경 구독
  useEffect(() => {
    let mounted = true

    const init = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()
        if (error) {
          console.error('[Auth] getSession 에러:', error)
        }
        if (!mounted) return

        const initialSession = data?.session ?? null
        lastTokenRef.current = initialSession?.access_token ?? null
        setSession(initialSession)
        if (initialSession?.user) {
          await fetchProfile(initialSession.user.id)
        }
      } catch (err) {
        console.error('[Auth] 초기화 예외:', err)
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    init()

    // 세션 변경 구독
    //
    // ⚠️ Supabase JS는 SIGNED_IN, INITIAL_SESSION, TOKEN_REFRESHED 등을 짧은 시간에
    // 여러 번 발생시킬 수 있음. 같은 token이면 무시해서 setState 폭주를 방지.
    // (이 폭주가 useRoom의 useEffect를 여러 번 재실행시켜 race condition 유발)
    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, newSession) => {
        if (!mounted) return

        const newToken = newSession?.access_token ?? null
        if (newToken === lastTokenRef.current) {
          // 같은 토큰 → 무시
          console.log('[Auth] 이벤트:', event, '(중복, 무시)')
          return
        }

        console.log('[Auth] 이벤트:', event, !!newSession)
        lastTokenRef.current = newToken
        setSession(newSession)

        if (newSession?.user) {
          // 콜백 안 await 금지 → setTimeout으로 다음 tick
          setTimeout(() => {
            if (mounted) fetchProfile(newSession.user.id)
          }, 0)
        } else {
          setProfile(null)
        }
      }
    )

    return () => {
      mounted = false
      subscription?.subscription?.unsubscribe()
    }
  }, [fetchProfile])

  const value = {
    session,
    user: session?.user || null,
    profile,
    loading,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
