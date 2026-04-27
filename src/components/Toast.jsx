import { create } from 'zustand'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { useEffect } from 'react'

/**
 * Toast 시스템.
 *
 * 사용:
 *   import { toast } from '@/components/Toast'
 *   toast.success('저장되었습니다')
 *   toast.error('오류가 발생했습니다')
 *
 * App에서:
 *   <ToastContainer />
 */

const useToastStore = create((set) => ({
  toasts: [],
  add: (t) =>
    set((s) => ({ toasts: [...s.toasts, { id: Date.now() + Math.random(), ...t }] })),
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

const variantStyles = {
  success: 'border-l-success',
  error: 'border-l-danger',
  warning: 'border-l-warning',
  info: 'border-l-info',
}

const variantIcon = {
  success: '✓',
  error: '✕',
  warning: '!',
  info: 'i',
}

export const toast = {
  success: (message, opts) =>
    useToastStore.getState().add({ message, variant: 'success', ...opts }),
  error: (message, opts) =>
    useToastStore.getState().add({ message, variant: 'error', ...opts }),
  warning: (message, opts) =>
    useToastStore.getState().add({ message, variant: 'warning', ...opts }),
  info: (message, opts) =>
    useToastStore.getState().add({ message, variant: 'info', ...opts }),
}

/**
 * App 루트에 한 번 렌더.
 */
export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts)

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </div>
  )
}

function ToastItem({ toast: t }) {
  const remove = useToastStore((s) => s.remove)
  const duration = t.duration ?? 3000

  useEffect(() => {
    const id = setTimeout(() => remove(t.id), duration)
    return () => clearTimeout(id)
  }, [t.id, duration, remove])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 50 }}
      transition={{ duration: 0.2 }}
      role={t.variant === 'error' ? 'alert' : 'status'}
      className={clsx(
        'pointer-events-auto min-w-[260px] max-w-md bg-bg-elevated rounded-lg shadow-lg border-l-4',
        'flex items-start gap-3 px-4 py-3',
        variantStyles[t.variant]
      )}
    >
      <div
        className={clsx(
          'flex-shrink-0 w-5 h-5 mt-0.5 rounded-full inline-flex items-center justify-center text-xs font-bold text-white',
          {
            success: 'bg-success',
            error: 'bg-danger',
            warning: 'bg-warning',
            info: 'bg-info',
          }[t.variant]
        )}
      >
        {variantIcon[t.variant]}
      </div>
      <div className="flex-1 text-sm text-text-primary">{t.message}</div>
      <button
        type="button"
        onClick={() => remove(t.id)}
        aria-label="닫기"
        className="flex-shrink-0 text-text-tertiary hover:text-text-primary transition-colors"
      >
        ✕
      </button>
    </motion.div>
  )
}
