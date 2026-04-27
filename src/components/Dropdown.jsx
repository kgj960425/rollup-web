import { useEffect, useRef, useState, cloneElement } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'

const alignClasses = {
  start: 'left-0',
  end: 'right-0',
}

/**
 * 메뉴 드롭다운.
 *
 * 사용:
 *   <Dropdown
 *     trigger={<Avatar name="김길동" />}
 *     items={[
 *       { label: '내 정보', onClick: () => navigate('/profile') },
 *       { label: '로그아웃', onClick: handleLogout, danger: true },
 *     ]}
 *   />
 *
 * items: { label, onClick, icon?, danger?, divider? }[]
 */
export default function Dropdown({
  trigger,
  items = [],
  align = 'end',
  className,
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  // 바깥 클릭 시 닫기
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (!containerRef.current?.contains(e.target)) setOpen(false)
    }
    const escHandler = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('keydown', escHandler)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('keydown', escHandler)
    }
  }, [open])

  // trigger에 onClick 주입
  const triggerEl = cloneElement(trigger, {
    onClick: (e) => {
      trigger.props.onClick?.(e)
      setOpen((v) => !v)
    },
    'aria-expanded': open,
    'aria-haspopup': 'menu',
  })

  return (
    <div ref={containerRef} className={clsx('relative inline-flex', className)}>
      {triggerEl}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className={clsx(
              'absolute top-full mt-2 z-40 min-w-[12rem] py-1',
              'bg-bg-elevated border border-border-default rounded-lg shadow-lg',
              alignClasses[align]
            )}
          >
            {items.map((item, idx) => {
              if (item.divider) {
                return (
                  <div
                    key={`divider-${idx}`}
                    className="my-1 h-px bg-border-subtle"
                  />
                )
              }
              return (
                <button
                  key={idx}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    item.onClick?.()
                    setOpen(false)
                  }}
                  className={clsx(
                    'w-full px-3 py-2 text-left text-sm',
                    'flex items-center gap-2 transition-colors',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    item.danger
                      ? 'text-danger hover:bg-danger/10'
                      : 'text-text-primary hover:bg-bg-tertiary'
                  )}
                >
                  {item.icon && (
                    <span className="flex-shrink-0">{item.icon}</span>
                  )}
                  <span>{item.label}</span>
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
