import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'

const sideStyles = {
  left: { initial: { x: '-100%' }, animate: { x: 0 }, side: 'left-0 top-0 bottom-0 h-full' },
  right: { initial: { x: '100%' }, animate: { x: 0 }, side: 'right-0 top-0 bottom-0 h-full' },
  top: { initial: { y: '-100%' }, animate: { y: 0 }, side: 'top-0 left-0 right-0 w-full' },
  bottom: { initial: { y: '100%' }, animate: { y: 0 }, side: 'bottom-0 left-0 right-0 w-full' },
}

/**
 * 좌/우/상/하에서 슬라이드되는 패널.
 *
 * 사용처:
 * - 채팅 패널 (게임 중 우측 슬라이드)
 * - 모바일 메뉴
 *
 * size는 가로(left/right) 또는 세로(top/bottom) 크기. 픽셀 또는 % 가능.
 */
export default function Drawer({
  open,
  onClose,
  side = 'right',
  size = '320px',
  title,
  showCloseButton = true,
  closeOnOverlay = true,
  children,
  className,
}) {
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', handler)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handler)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  const style = sideStyles[side]
  const sizeKey = side === 'left' || side === 'right' ? 'width' : 'height'
  const dimension = { [sizeKey]: size }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          {/* 오버레이 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/40"
            onClick={() => closeOnOverlay && onClose?.()}
          />

          {/* 패널 */}
          <motion.div
            initial={style.initial}
            animate={style.animate}
            exit={style.initial}
            transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
            role="dialog"
            aria-modal="true"
            style={dimension}
            className={clsx(
              'absolute bg-bg-elevated shadow-lg flex flex-col',
              style.side,
              className
            )}
          >
            {(title || showCloseButton) && (
              <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle flex-shrink-0">
                {title && (
                  <h2 className="font-semibold text-text-primary">{title}</h2>
                )}
                {showCloseButton && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="닫기"
                    className="ml-auto w-8 h-8 inline-flex items-center justify-center rounded-lg text-text-secondary hover:bg-bg-tertiary transition-colors"
                  >
                    ✕
                  </button>
                )}
              </div>
            )}
            <div className="flex-1 overflow-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
