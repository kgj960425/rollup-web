import { useEffect, useRef } from 'react'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { SOUNDS } from './sound-data'

/**
 * 사운드 효과음 피커.
 *
 * - 단일 목록 (10개)
 * - 클릭 시 onPickAndPlay(soundId) 호출 → 즉시 미리듣기 + 채팅 메시지로 전송
 * - 외부 클릭 / ESC로 닫힘
 *
 * Props:
 * - onPickAndPlay: (soundId: string) => void
 * - onClose: () => void
 * - anchorRef: 외부 클릭 감지 시 무시할 ref
 */
export default function SoundPicker({ onPickAndPlay, onClose, anchorRef }) {
  const containerRef = useRef(null)

  // 외부 클릭 감지
  useEffect(() => {
    const handleClick = (e) => {
      if (!containerRef.current) return
      if (containerRef.current.contains(e.target)) return
      if (anchorRef?.current && anchorRef.current.contains(e.target)) return
      onClose?.()
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onClose, anchorRef])

  // ESC로 닫기
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.15 }}
      className={clsx(
        'absolute bottom-full right-0 mb-2 z-20',
        'w-64 max-h-80 flex flex-col',
        'bg-bg-primary border border-border-default rounded-lg shadow-lg'
      )}
    >
      {/* 헤더 */}
      <div className="px-3 py-2 border-b border-border-subtle flex-shrink-0">
        <div className="text-sm font-medium">사운드 효과음</div>
        <div className="text-[11px] text-text-tertiary mt-0.5">
          클릭 시 즉시 전송 + 재생
        </div>
      </div>

      {/* 목록 */}
      <div className="flex-1 overflow-y-auto p-1 min-h-0">
        {SOUNDS.map((s) => (
          <button
            key={s.id}
            onClick={() => onPickAndPlay?.(s.id)}
            className={clsx(
              'w-full flex items-center gap-3 px-3 py-2 rounded text-left',
              'hover:bg-bg-tertiary transition-colors',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent'
            )}
          >
            <span className="text-xl">{s.icon}</span>
            <span className="text-sm text-text-primary">{s.name}</span>
          </button>
        ))}
      </div>
    </motion.div>
  )
}
