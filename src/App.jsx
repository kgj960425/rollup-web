import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorBoundary, ToastContainer } from './components'
import { AuthProvider } from './core/auth/AuthProvider'
import ProtectedRoute, { PublicOnlyRoute } from './core/auth/ProtectedRoute'
import AppLayout from './core/layout/AppLayout'

import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import HomePage from './pages/HomePage'
import LobbyPage from './pages/LobbyPage'
import RoomPage from './pages/RoomPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* 공개 (이미 로그인이면 / 로 리다이렉트) */}
            <Route element={<PublicOnlyRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
            </Route>

            {/* 보호 라우트 */}
            <Route element={<ProtectedRoute />}>
              {/* 글로벌 헤더가 있는 페이지들 */}
              <Route element={<AppLayout />}>
                <Route path="/" element={<LobbyPage />} />
                <Route path="/lobby" element={<LobbyPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />

                {/* placeholder: Step 8+ 에서 실제 페이지로 교체 */}
                <Route path="/games" element={<HomePage />} />
                <Route path="/history" element={<HomePage />} />
                <Route path="/shop" element={<HomePage />} />
              </Route>

              {/* 룸 페이지: 자체 GameHeader 사용 (AppLayout 밖) */}
              <Route path="/room/:roomId" element={<RoomPage />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <ToastContainer />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
