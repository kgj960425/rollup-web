import { motion } from 'framer-motion'
import { Avatar, Badge, Button } from '../../components'
import { getGameMeta } from '../../games-registry'

/**
 * 로비의 룸 카드.
 *
 * Props:
 * - room: { id, game_type, status, host_id, max_players, players[] }
 * - onJoin: (roomId) => void
 * - currentUserId: 본인 user.id (이미 입장한 룸 표시용)
 */
export default function RoomCard({ room, onJoin, currentUserId }) {
  const meta = getGameMeta(room.game_type)
  const players = room.players || []
  const playerCount = players.length

  const host = players.find((p) => p.user_id === room.host_id)
  const isMember = players.some((p) => p.user_id === currentUserId)
  const isFull = playerCount >= room.max_players
  const isPlaying = room.status === 'playing'

  // 다른 참가자들 (호스트 제외)
  const otherPlayers = players
    .filter((p) => p.user_id !== room.host_id)
    .map((p) => p.profile?.nickname || '?')

  // 입장 버튼 상태
  let buttonLabel = '입장'
  let buttonDisabled = false
  let buttonVariant = 'primary'

  if (isMember) {
    buttonLabel = '다시 입장'
    buttonVariant = 'secondary'
  } else if (isPlaying) {
    buttonLabel = '진행 중'
    buttonDisabled = true
    buttonVariant = 'ghost'
  } else if (isFull) {
    buttonLabel = '만석'
    buttonDisabled = true
    buttonVariant = 'ghost'
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="bg-bg-secondary rounded-lg p-4 transition-colors hover:bg-bg-tertiary"
    >
      <div className="flex items-start gap-4">
        {/* 좌측 아이콘 */}
        <div className="text-3xl flex-shrink-0">{meta?.icon || '🎮'}</div>

        {/* 가운데 정보 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-semibold truncate">
              {meta?.name || room.game_type}
            </h3>
            {isPlaying ? (
              <Badge variant="warning">진행 중</Badge>
            ) : (
              <Badge variant="success">대기 중</Badge>
            )}
            <span className="text-sm text-text-secondary ml-auto">
              {playerCount}/{room.max_players}명
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <span>호스트:</span>
            {host?.profile ? (
              <>
                <Avatar
                  name={host.profile.nickname}
                  src={host.profile.avatar_url}
                  size="xs"
                />
                <span>{host.profile.nickname}</span>
              </>
            ) : (
              <span>?</span>
            )}
          </div>

          {otherPlayers.length > 0 && (
            <div className="mt-1 text-xs text-text-tertiary truncate">
              참가: {otherPlayers.join(', ')}
            </div>
          )}
        </div>

        {/* 우측 버튼 */}
        <div className="flex-shrink-0 self-center">
          <Button
            variant={buttonVariant}
            size="sm"
            disabled={buttonDisabled}
            onClick={() => onJoin?.(room.id)}
          >
            {buttonLabel}
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
