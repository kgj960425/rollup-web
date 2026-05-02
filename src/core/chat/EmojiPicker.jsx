import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { motion } from 'framer-motion'
import { EMOJI_CATEGORIES, POPULAR_EMOJIS } from './emoji-data'
import { useRecentEmojis } from './useRecentEmojis'

/**
 * 카카오톡 스타일 이모지 피커.
 *
 * - 5개 카테고리 (최근 / 표정 / 손동작 / 기호 / 게임)
 * - 그리드 (8열)
 * - 외부 클릭 / ESC로 닫힘
 *
 * 인터랙션:
 * - 단일 클릭 → onPick(emoji) (입력란에 추가). 피커는 닫지 않음
 * - 더블 클릭 → onPickAndSend(emoji) (즉시 전송). 피커 닫음
 *
 * 단일/더블 구분: 첫 클릭은 200ms 지연 후 동작. 그 사이 두 번째 클릭 오면 더블로 처리.
 *
 * Props:
 * - onPick: (emoji: string) => void
 * - onPickAndSend: (emoji: string) => void
 * - onClose: () => void
 * - anchorRef: 외부 클릭 감지 시 무시할 ref (😀 버튼 자체)
 */
const DOUBLE_CLICK_DELAY = 200

export default function EmojiPicker({ onPick, onPickAndSend, onClose, anchorRef }) {
  const [activeCategory, setActiveCategory] = useState('recent')
  const containerRef = useRef(null)
  const clickTimerRef = useRef(null)
  const { recent, record } = useRecentEmojis()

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

  // 언마운트 시 타이머 정리
  useEffect(() => {
    return () => {
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current)
      }
    }
  }, [])

  /**
   * 클릭 처리.
   * 첫 클릭: 200ms 지연 후 onPick 호출.
   * 그 사이 두 번째 클릭: 타이머 취소 + onPickAndSend 호출.
   */
  const handleClick = (emoji) => {
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current)
      clickTimerRef.current = null
      record(emoji)
      onPickAndSend?.(emoji)
      return
    }

    clickTimerRef.current = setTimeout(() => {
      clickTimerRef.current = null
      record(emoji)
      onPick?.(emoji)
    }, DOUBLE_CLICK_DELAY)
  }

  // 활성 카테고리의 이모지 목록
  let emojis = []
  if (activeCategory === 'recent') {
    emojis = recent.length > 0 ? recent : POPULAR_EMOJIS
  } else {
    const cat = EMOJI_CATEGORIES.find((c) => c.id === activeCategory)
    emojis = cat?.emojis ?? []
  }

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.15 }}
      className={clsx(
        'absolute bottom-full right-0 mb-2 z-20',
        'w-72 max-h-80 flex flex-col',
        'bg-bg-primary border border-border-default rounded-lg shadow-lg'
      )}
    >
      {/* 카테고리 탭 */}
      <div className="flex border-b border-border-subtle flex-shrink-0">
        {EMOJI_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={clsx(
                'flex-1 py-2 text-lg transition-colors',
                'focus:outline-none focus-visible:bg-bg-tertiary',
                isActive
                  ? 'bg-bg-tertiary border-b-2 border-accent'
                  : 'hover:bg-bg-secondary'
              )}
              title={cat.label}
            >
              {cat.icon}
            </button>
          )
        })}
      </div>

      {/* 안내 + 카테고리 라벨 */}
      <div className="px-3 py-1.5 text-[11px] text-text-tertiary flex items-center justify-between flex-shrink-0">
        <span>
          {activeCategory === 'recent' && recent.length === 0
            ? '인기 이모지'
            : EMOJI_CATEGORIES.find((c) => c.id === activeCategory)?.label}
        </span>
        <span>더블 클릭 = 즉시 전송</span>
      </div>

      {/* 이모지 그리드 */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 min-h-0">
        {emojis.length === 0 ? (
          <div className="text-center text-text-tertiary text-sm py-8">
            이모지 없음
          </div>
        ) : (
          <div className="grid grid-cols-8 gap-0.5">
            {emojis.map((emoji, i) => (
              <button
                key={`${emoji}-${i}`}
                onClick={() => handleClick(emoji)}
                className={clsx(
                  'aspect-square text-xl rounded transition-colors',
                  'hover:bg-bg-tertiary',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent'
                )}
                title="클릭=입력 / 더블클릭=즉시 전송"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
