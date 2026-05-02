import clsx from 'clsx'
import { motion } from 'framer-motion'
import { getSound } from './sound-data'
import { useSoundPlayer } from './useSoundPlayer'

/**
 * 사운드 메시지 말풍선.
 *
 * - 본인: 우측, 액센트 배경
 * - 타인: 좌측, 회색 배경, 닉네임 위에
 * - 사운드 아이콘 + 이름 + ▶ 재생 버튼
 *
 * Props:
 * - message: { id, metadata: {soundId}, created_at, profile: {nickname} }
 * - isMe
 * - showName
 * - showTime
 */
export default function SoundMessage({ message, isMe, showName = true, showTime = true }) {
  const soundId = message.metadata?.soundId
  const meta = getSound(soundId)
  const nickname = message.profile?.nickname || '?'
  const time = formatTime(message.created_at)

  const { play } = useSoundPlayer()

  const handleReplay = () => {
    if (soundId) play(soundId)
  }

  if (!meta) {
    // 알 수 없는 사운드 (sound-data에서 제거된 경우)
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className={clsx('flex flex-col', isMe ? 'items-end' : 'items-start')}
    >
      {/* 닉네임 (타인) */}
      {!isMe && showName && (
        <div className="text-xs text-text-secondary mb-0.5 px-1">
          {nickname}
        </div>
      )}

      {/* 말풍선 + 시간 */}
      <div
        className={clsx(
          'flex items-end gap-1 max-w-[85%]',
          isMe && 'flex-row-reverse'
        )}
      >
        <button
          onClick={handleReplay}
          className={clsx(
            'flex items-center gap-2 rounded-2xl px-3 py-2 text-sm transition-colors',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
            isMe
              ? 'bg-accent text-white rounded-br-md hover:bg-accent-hover'
              : 'bg-bg-tertiary text-text-primary rounded-bl-md hover:bg-bg-secondary'
          )}
          title="다시 재생"
        >
          <span className="text-lg leading-none">{meta.icon}</span>
          <span className="font-medium">{meta.name}</span>
          <span className="text-xs opacity-70">▶</span>
        </button>

        {showTime && (
          <span className="text-[10px] text-text-tertiary flex-shrink-0 mb-0.5">
            {time}
          </span>
        )}
      </div>
    </motion.div>
  )
}

function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}
