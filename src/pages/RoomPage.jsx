import { useNavigate, useParams } from 'react-router-dom'
import { Button, Spinner } from '../components'
import { useAuth } from '../core/auth/useAuth'
import GameHeader from '../core/layout/GameHeader'
import { useRoom } from '../core/room/useRoom'
import { getGameMeta } from '../games-registry'
import RoomFinishedView from './room/RoomFinishedView'
import RoomGameView from './room/RoomGameView'
import RoomWaitingView from './room/RoomWaitingView'

/**
 * 룸 페이지 진입점.
 *
 * status에 따라 분기:
 * - waiting → RoomWaitingView (대기실)
 * - playing → RoomGameView (게임 진행)
 * - finished → RoomFinishedView (결과)
 */
export default function RoomPage() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const { room, loading, error } = useRoom(roomId, user?.id)

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error || !room) {
    return (
      <div className="max-w-md mx-auto px-6 py-12 text-center">
        <h1 className="text-xl font-bold mb-2">룸을 열 수 없습니다</h1>
        <p className="text-text-secondary mb-6">{error || '알 수 없는 오류'}</p>
        <Button onClick={() => navigate('/')}>로비로</Button>
      </div>
    )
  }

  const meta = getGameMeta(room.game_type)

  // 상태별 헤더 부제
  const subtitle =
    room.status === 'playing'
      ? '진행 중'
      : room.status === 'finished'
      ? '종료됨'
      : '대기 중'

  return (
    <div>
      <GameHeader
        gameTitle={meta?.name || room.game_type}
        roomName={`#${room.id.slice(0, 6)}`}
        subtitle={subtitle}
        onLeave={() => navigate('/')}
      />

      {room.status === 'waiting' && (
        <RoomWaitingView
          room={room}
          currentUserId={user.id}
          onLeft={() => navigate('/')}
        />
      )}

      {room.status === 'playing' && (
        <RoomGameView room={room} currentUserId={user.id} />
      )}

      {room.status === 'finished' && (
        <RoomFinishedView room={room} currentUserId={user.id} />
      )}
    </div>
  )
}
