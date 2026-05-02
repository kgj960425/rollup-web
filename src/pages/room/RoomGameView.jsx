import { Card, Spinner } from '../../components'
import ChatPanel from '../../core/chat/ChatPanel'
import { useGameState } from '../../core/game/useGameState'
import DummyGameBoard from '../../games/dummy/DummyGameBoard'
import { getGameMeta } from '../../games-registry'

/**
 * 게임 진행 중 뷰.
 *
 * status='playing'일 때 RoomPage가 렌더.
 *
 * - 좌측: 게임별 보드 (game_type에 따라 분기)
 * - 우측: 채팅 패널
 *
 * Props:
 * - room
 * - currentUserId
 */
export default function RoomGameView({ room, currentUserId }) {
  const { state, loading, error } = useGameState(room.id)
  const meta = getGameMeta(room.game_type)

  return (
    <div className="h-[calc(100vh-56px)] p-4 max-w-screen-xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 h-full min-h-0">
        {/* 좌측: 게임 보드 */}
        <div className="overflow-y-auto min-h-0">
          {loading ? (
            <Card padding="lg" className="flex items-center justify-center min-h-64">
              <Spinner size="lg" />
            </Card>
          ) : error ? (
            <Card padding="lg" className="text-center">
              <h2 className="font-semibold text-lg mb-2">
                게임 상태를 불러올 수 없습니다
              </h2>
              <p className="text-text-tertiary text-sm">{error}</p>
            </Card>
          ) : !state ? (
            <Card padding="lg" className="text-center">
              <p className="text-text-tertiary">게임 상태가 아직 없습니다</p>
            </Card>
          ) : (
            renderGameBoard(room, state, currentUserId)
          )}
        </div>

        {/* 우측: 채팅 */}
        <ChatPanel roomId={room.id} currentUserId={currentUserId} />
      </div>
    </div>
  )

  // 헬퍼: meta가 부르고 싶을 때 (현재는 안 씀)
  // eslint-disable-next-line no-unused-vars
  function _placeholder() {
    return meta
  }
}

/**
 * game_type에 따라 게임 보드 컴포넌트 선택.
 * Step 7+에서 'yacht', 'splendor' 등 추가.
 */
function renderGameBoard(room, state, currentUserId) {
  const props = {
    roomId: room.id,
    state,
    players: room.players || [],
    currentUserId,
  }

  switch (room.game_type) {
    case 'dummy':
      return <DummyGameBoard {...props} />
    // case 'yacht':
    //   return <YachtGameBoard {...props} />
    default:
      return (
        <Card padding="lg" className="text-center">
          <h2 className="font-semibold text-lg mb-2">
            {getGameMeta(room.game_type)?.name || room.game_type}
          </h2>
          <p className="text-text-tertiary text-sm">
            이 게임은 아직 구현되지 않았습니다
          </p>
        </Card>
      )
  }
}
