import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Button, Card, Tooltip, toast } from '../../components'
import ChatPanel from '../../core/chat/ChatPanel'
import PlayerCard, { EmptySeat } from '../../core/room/PlayerCard'
import {
  leaveRoom,
  startGame,
  toggleReady,
} from '../../core/room/room-actions'
import { getGameMeta } from '../../games-registry'

/**
 * 대기실 뷰.
 *
 * 레이아웃:
 * - 페이지 높이를 GameHeader 빼고 꽉 차게 (calc(100vh - 헤더))
 * - 좌측: 참가자 카드 (자체 스크롤)
 * - 우측: 채팅 패널 (자체 스크롤)
 *
 * Props:
 * - room
 * - currentUserId
 * - onLeft
 */
export default function RoomWaitingView({
  room,
  currentUserId,
  onLeft,
}) {
  const [submitting, setSubmitting] = useState(false)

  const meta = getGameMeta(room.game_type)
  const players = room.players || []

  const me = players.find((p) => p.user_id === currentUserId)
  const isHost = room.host_id === currentUserId
  const allReady = players.length >= 2 && players.every((p) => p.ready)

  const sortedPlayers = useMemo(
    () => [...players].sort((a, b) => a.seat - b.seat),
    [players]
  )

  const emptySeats = Math.max(0, room.max_players - players.length)

  const handleToggleReady = async () => {
    if (!me) return
    setSubmitting(true)
    const result = await toggleReady({
      roomId: room.id,
      userId: currentUserId,
      ready: !me.ready,
    })
    setSubmitting(false)
    if (!result.ok) toast.error(result.error)
  }

  const handleLeave = async () => {
    setSubmitting(true)
    const result = await leaveRoom({
      roomId: room.id,
      userId: currentUserId,
    })
    setSubmitting(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    onLeft?.()
  }

  const handleStart = async () => {
    if (!allReady) {
      toast.warning('모든 참가자가 준비해야 시작할 수 있습니다')
      return
    }
    setSubmitting(true)
    const result = await startGame({
      roomId: room.id,
      userId: currentUserId,
    })
    setSubmitting(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success('게임을 시작합니다')
  }

  const activeOptions = meta?.options.filter((opt) => {
    const v = room.game_options?.[opt.key]
    return opt.type === 'boolean' && v === true
  })

  return (
    // GameHeader 약 56px 가정. 그 외 영역을 꽉 채움.
    <div className="h-[calc(100vh-56px)] p-4 max-w-screen-xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 h-full min-h-0">
        {/* 좌측: 참가자 + 옵션 + 액션 */}
        <Card padding="none" className="flex flex-col min-h-0">
          {/* 헤더 */}
          <div className="px-6 pt-6 pb-4 flex-shrink-0">
            <h2 className="font-semibold">
              참가자{' '}
              <span className="text-text-secondary font-normal">
                ({players.length}/{room.max_players})
              </span>
            </h2>
          </div>

          {/* 스크롤 영역 (참가자 카드 + 옵션) */}
          <div className="flex-1 overflow-y-auto px-6 pb-4 min-h-0">
            <motion.div layout className="space-y-2">
              {sortedPlayers.map((p) => (
                <PlayerCard
                  key={p.user_id}
                  player={p}
                  isHost={p.user_id === room.host_id}
                  isMe={p.user_id === currentUserId}
                  showReady
                />
              ))}
              {Array.from({ length: emptySeats }).map((_, i) => (
                <EmptySeat key={`empty-${i}`} />
              ))}
            </motion.div>

            {activeOptions && activeOptions.length > 0 && (
              <div className="mt-6 pt-4 border-t border-border-subtle">
                <h3 className="text-sm font-medium text-text-secondary mb-2">
                  게임 옵션
                </h3>
                <ul className="text-sm space-y-1">
                  {activeOptions.map((opt) => (
                    <li key={opt.key} className="flex items-center gap-2">
                      <span className="text-success">✓</span>
                      <span>{opt.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* 액션 버튼 (하단 고정) */}
          <div className="px-6 py-4 border-t border-border-subtle flex items-center gap-2 flex-wrap flex-shrink-0">
            {me && (
              <Button
                variant={me.ready ? 'secondary' : 'primary'}
                onClick={handleToggleReady}
                disabled={submitting}
              >
                {me.ready ? '✓ 준비 취소' : '준비'}
              </Button>
            )}

            {isHost && (
              <Tooltip
                content={
                  allReady
                    ? '게임 시작'
                    : '모든 참가자가 준비해야 시작할 수 있습니다'
                }
              >
                <Button
                  variant="primary"
                  onClick={handleStart}
                  disabled={!allReady || submitting}
                  icon="▶"
                >
                  시작
                </Button>
              </Tooltip>
            )}

            <div className="ml-auto">
              <Button
                variant="ghost"
                onClick={handleLeave}
                disabled={submitting}
              >
                나가기
              </Button>
            </div>
          </div>
        </Card>

        {/* 우측: 채팅 패널 */}
        <ChatPanel roomId={room.id} currentUserId={currentUserId} />
      </div>
    </div>
  )
}
