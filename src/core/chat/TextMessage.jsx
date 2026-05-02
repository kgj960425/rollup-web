import clsx from 'clsx'
import { motion } from 'framer-motion'

/**
 * 텍스트 메시지 말풍선 (카카오톡 스타일).
 *
 * - 본인: 우측 정렬, 액센트 배경
 * - 타인: 좌측 정렬, 회색 배경 + 닉네임 위에
 *
 * Props:
 * - message: { id, content, created_at, profile: {nickname, avatar_url} }
 * - isMe: 본인 메시지인지
 * - showName: 닉네임 표시 여부 (그룹핑 시 첫 메시지만 true)
 * - showTime: 시간 표시 여부 (그룹핑 시 마지막 메시지만 true)
 */
export default function TextMessage({ message, isMe, showName = true, showTime = true }) {
  const nickname = message.profile?.nickname || '?'
  const time = formatTime(message.created_at)

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className={clsx(
        'flex flex-col',
        isMe ? 'items-end' : 'items-start'
      )}
    >
      {/* 닉네임 (타인, 그룹의 첫 메시지) */}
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
        <div
          className={clsx(
            'rounded-2xl px-3 py-1.5 text-sm break-words whitespace-pre-wrap',
            isMe
              ? 'bg-accent text-white rounded-br-md'
              : 'bg-bg-tertiary text-text-primary rounded-bl-md'
          )}
        >
          {message.content}
        </div>

        {showTime && (
          <span className="text-[10px] text-text-tertiary flex-shrink-0 mb-0.5">
            {time}
          </span>
        )}
      </div>
    </motion.div>
  )
}

/**
 * created_at을 HH:MM 형식으로.
 */
function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}
