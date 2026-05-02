import { Outlet } from 'react-router-dom'
import AppHeader from './AppHeader'

/**
 * 보호 페이지 공통 레이아웃.
 * AppHeader + 자식 라우트.
 *
 * 사용:
 *   <Route element={<ProtectedRoute />}>
 *     <Route element={<AppLayout />}>
 *       <Route path="/" element={<HomePage />} />
 *       <Route path="/lobby" element={<LobbyPage />} />
 *     </Route>
 *   </Route>
 */
export default function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-bg-primary text-text-primary">
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
