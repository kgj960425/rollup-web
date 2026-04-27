import { useState, cloneElement, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'

const sideClasses = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
  left: 'right-full top-1/2 -translate-y-1/2 mr-1.5',
  right: 'left-full top-1/2 -translate-y-1/2 ml-1.5',
}

const motionInitial = {
  top: { opacity: 0, y: 4 },
  bottom: { opacity: 0, y: -4 },
  left: { opacity: 0, x: 4 },
  right: { opacity: 0, x: -4 },
}

/**
 * 호버 시 작은 설명.
 *
 * 사용:
 *   <Tooltip content="저장 (Ctrl+S)">
 *     <button>저장</button>
 *   </Tooltip>
 */
export default function Tooltip({
  content,
  side = 'top',
  delay = 300,
  children,
  className,
}) {
  const [open, setOpen] = useState(false)
  const timerRef = useRef(null)

  const show = () => {
    timerRef.current = setTimeout(() => setOpen(true), delay)
  }
  const hide = () => {
    clearTimeout(timerRef.current)
    setOpen(false)
  }

  if (!content) return children

  // children에 이벤트 핸들러 주입
  const child = cloneElement(children, {
    onMouseEnter: (e) => {
      children.props.onMouseEnter?.(e)
      show()
    },
    onMouseLeave: (e) => {
      children.props.onMouseLeave?.(e)
      hide()
    },
    onFocus: (e) => {
      children.props.onFocus?.(e)
      show()
    },
    onBlur: (e) => {
      children.props.onBlur?.(e)
      hide()
    },
  })

  return (
    <span className="relative inline-flex">
      {child}
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            initial={motionInitial[side]}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={motionInitial[side]}
            transition={{ duration: 0.15 }}
            className={clsx(
              'absolute z-50 px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap pointer-events-none',
              'bg-text-primary text-bg-primary shadow-md',
              sideClasses[side],
              className
            )}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
