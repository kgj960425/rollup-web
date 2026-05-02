import { NavLink, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { Avatar, Dropdown, toast } from '../../components'
import { useAuth } from '../auth/useAuth'
import { signOut } from '../auth/auth-actions'

const NAV_ITEMS = [
  { to: '/lobby', label: '로비' },
  { to: '/games', label: '도감' },
  { to: '/history', label: '히스토리' },
  { to: '/shop', label: '상점' },
]

/**
 * 글로벌 헤더 (로그인 상태 전용).
 * 와이어프레임: docs/ui/wireframes/README.md
 *
 * ┌────────────────────────────────────────────────────────────┐
 * │ Rollup  [로비][도감][히스토리][상점]    💰120  👤김길동 ▼  │
 * └────────────────────────────────────────────────────────────┘
 */
export default function AppHeader() {
  const navigate = useNavigate()
  const { user, profile } = useAuth()

  const nickname = profile?.nickname || user?.email?.split('@')[0] || '사용자'
  const coins = profile?.coins ?? 0

  const handleLogout = async () => {
    const result = await signOut()
    if (!result.ok) {
      toast.error(result.error)
    } else {
      toast.success('로그아웃되었습니다')
    }
    // ProtectedRoute가 자동 리다이렉트
  }

  return (
    <header className="border-b border-border-default bg-bg-primary sticky top-0 z-30">
      <div className="max-w-screen-2xl mx-auto px-6 py-3 flex items-center gap-6">
        {/* 로고 */}
        <button
          onClick={() => navigate('/')}
          className="font-bold text-xl flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded px-1"
        >
          Rollup
        </button>

        {/* 메인 네비 */}
        <nav className="flex items-center gap-1 flex-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  isActive
                    ? 'bg-bg-tertiary text-text-primary'
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* 우측: 코인 + 프로필 */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <div
            className="text-sm font-medium text-text-secondary"
            title={`보유 코인: ${coins}`}
          >
            💰 {coins}
          </div>

          <Dropdown
            trigger={
              <button className="flex items-center gap-2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2">
                <Avatar name={nickname} status="online" size="md" />
                <span className="text-sm font-medium pr-1 hidden sm:inline">
                  {nickname}
                </span>
              </button>
            }
            items={[
              {
                label: '내 정보',
                icon: '👤',
                onClick: () => navigate('/profile'),
              },
              {
                label: '설정',
                icon: '⚙️',
                onClick: () => navigate('/settings'),
              },
              { divider: true },
              {
                label: '로그아웃',
                icon: '↩',
                danger: true,
                onClick: handleLogout,
              },
            ]}
          />
        </div>
      </div>
    </header>
  )
}
