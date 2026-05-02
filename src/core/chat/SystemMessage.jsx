import { motion } from 'framer-motion'

/**
 * 시스템 메시지 컴포넌트.
 *
 * 입장 / 퇴장 / 시작 등 자동 발행되는 메시지.
 *
 * 디자인:
 * - 가운데 정렬
 * - 작은 회색 텍스트
 * - 양옆에 가로선 (subtle)
 * - 말풍선 없음
 *
 * Props:
 * - message: { id, content, created_at, metadata: { event } }
 */
export default function SystemMessage({ message }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="flex items-center gap-2 py-2 px-1"
    >
      <div className="flex-1 h-px bg-border-subtle" />
      <span className="text-[11px] text-text-tertiary px-1">
        {message.content}
      </span>
      <div className="flex-1 h-px bg-border-subtle" />
    </motion.div>
  )
}
