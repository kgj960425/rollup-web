import { useContext } from 'react'
import { AuthContext } from './AuthProvider'

/**
 * 어디서든 인증 상태를 사용:
 *
 *   const { user, profile, loading } = useAuth()
 *   if (loading) return <Spinner />
 *   if (!user) return <Navigate to="/login" />
 */
export function useAuth() {
  return useContext(AuthContext)
}
