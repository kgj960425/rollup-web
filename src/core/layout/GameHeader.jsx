import { useNavigate } from 'react-router-dom'
import { Avatar, Button } from '../../components'
import { useAuth } from '../auth/useAuth'

/**
 * 게임 진행 중 헤더.
 * 메인 네비를 숨기고 룸 / 게임 정보 표시.
 *
 * ┌──────────────────────────────────────────────────────────────────┐
 * │ [← 룸 나가기]   요트 다이스 #4번방   라운드 7/12   👤김길동       │
 * └──────────────────────────────────────────────────────────────────┘
 *
 * Props:
 * - gameTitle: "요트 다이스" 등
 * - roomName: "#4번방" 또는 "친구들과 한판"
 * - subtitle: "라운드 7/12" 등 (선택)
 * - onLeave: 나가기 버튼 클릭 콜백
 *
 * 실제 사용은 Step 7 (요트 다이스) 부터.
 */
export default function GameHeader({
  gameTitle,
  roomName,
  subtitle,
  onLeave,
}) {
  const navigate = useNavigate()
  const { user, profile } = useAuth()

  const nickname = profile?.nickname || user?.email?.split('@')[0] || '사용자'

  const handleLeave = () => {
    if (onLeave) {
      onLeave()
    } else {
      // 기본: 로비로
      navigate('/')
    }
  }

  return (
    <header className="border-b border-border-default bg-bg-primary sticky top-0 z-30">
      <div className="max-w-screen-2xl mx-auto px-6 py-3 flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLeave}
          icon="←"
        >
          나가기
        </Button>

        <div className="flex-1 min-w-0">
          <div className="text-sm flex items-center gap-2 truncate">
            {gameTitle && <span className="font-semibold">{gameTitle}</span>}
            {roomName && (
              <span className="text-text-secondary truncate">{roomName}</span>
            )}
            {subtitle && (
              <>
                <span className="text-text-tertiary">·</span>
                <span className="text-text-secondary">{subtitle}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Avatar name={nickname} status="online" size="sm" />
          <span className="text-sm font-medium hidden sm:inline">
            {nickname}
          </span>
        </div>
      </div>
    </header>
  )
}
