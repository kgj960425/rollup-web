import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'
import { Spinner } from '../../components'

/**
 * 보호 라우트.
 * - 세션 로딩 중: 스피너
 * - 비로그인: /login으로 리다이렉트 (직전 경로 state로 전달 → 로그인 후 복귀)
 * - 로그인됨: 자식 라우트 렌더
 *
 * 사용:
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/" element={<HomePage />} />
 *   </Route>
 */
export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!user) {
    // 직전 경로 state로 전달 → 로그인 후 그 페이지로 복귀 가능
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <Outlet />
}

/**
 * 공개 전용 라우트 (로그인 / 회원가입 페이지).
 * 이미 로그인되어 있으면 / 로 리다이렉트.
 */
export function PublicOnlyRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
