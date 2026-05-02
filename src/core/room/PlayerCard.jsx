import { motion } from 'framer-motion'
import clsx from 'clsx'
import { Avatar, Badge } from '../../components'

/**
 * 대기실의 참가자 카드.
 *
 * Props:
 * - player: { user_id, seat, ready, profile: { nickname, avatar_url } }
 * - isHost: 이 사람이 호스트인가
 * - isMe: 이 사람이 본인인가
 * - showReady: 준비 상태 표시 여부 (게임 진행 중에는 숨김)
 */
export default function PlayerCard({ player, isHost, isMe, showReady = true }) {
  const nickname = player.profile?.nickname || '?'
  const avatarUrl = player.profile?.avatar_url

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={clsx(
        'rounded-lg p-3 flex items-center gap-3 border transition-colors',
        isMe
          ? 'bg-bg-tertiary border-accent/30'
          : 'bg-bg-secondary border-border-subtle'
      )}
    >
      <Avatar
        name={nickname}
        src={avatarUrl}
        size="md"
        status="online"
        ring={isMe}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium truncate">{nickname}</span>
          {isMe && (
            <span className="text-xs text-text-tertiary">(나)</span>
          )}
          {isHost && (
            <Badge variant="warning" size="sm">
              호스트
            </Badge>
          )}
        </div>
        {showReady && (
          <div className="text-xs mt-0.5">
            {player.ready ? (
              <span className="text-success font-medium">✓ 준비됨</span>
            ) : (
              <span className="text-text-tertiary">⏳ 준비 중</span>
            )}
          </div>
        )}
      </div>
    </motion.div>
  )
}

/**
 * 빈 자리 카드 (점선 테두리).
 */
export function EmptySeat() {
  return (
    <div
      className={clsx(
        'rounded-lg p-3 flex items-center justify-center min-h-[60px]',
        'border-2 border-dashed border-border-default text-text-tertiary text-sm'
      )}
    >
      + 빈 자리
    </div>
  )
}
