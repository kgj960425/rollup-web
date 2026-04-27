import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-3xl',
  xl: 'max-w-5xl',
}

/**
 * 모달 다이얼로그.
 *
 * - ESC 키로 닫기
 * - 오버레이 클릭으로 닫기 (closeOnOverlay)
 * - body scroll lock
 */
export default function Modal({
  open,
  onClose,
  title,
  size = 'md',
  closeOnOverlay = true,
  showCloseButton = true,
  footer,
  children,
}) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', handleKey)

    // body scroll lock
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* 오버레이 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/50"
            onClick={() => closeOnOverlay && onClose?.()}
          />

          {/* 컨테이너 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? 'modal-title' : undefined}
            className={clsx(
              'relative w-full bg-bg-elevated rounded-2xl shadow-lg overflow-hidden',
              sizeClasses[size]
            )}
          >
            {/* 헤더 */}
            {(title || showCloseButton) && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
                {title && (
                  <h2 id="modal-title" className="text-lg font-semibold text-text-primary">
                    {title}
                  </h2>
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

            {/* 본문 */}
            <div className="px-6 py-5">{children}</div>

            {/* 푸터 */}
            {footer && (
              <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border-subtle bg-bg-secondary">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
