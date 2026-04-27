import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'

const variantClasses = {
  ghost: 'text-text-primary hover:bg-bg-tertiary',
  secondary:
    'bg-bg-secondary text-text-primary border border-border-default hover:bg-bg-tertiary',
  primary: 'bg-accent text-accent-text hover:bg-accent-hover',
}

const sizeClasses = {
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
}

/**
 * 아이콘만 있는 정사각형 버튼.
 * label은 접근성 위해 필수.
 */
const IconButton = forwardRef(function IconButton(
  {
    icon,
    label,
    variant = 'ghost',
    size = 'md',
    disabled = false,
    className,
    onClick,
    ...props
  },
  ref
) {
  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      whileTap={!disabled ? { scale: 0.95 } : undefined}
      disabled={disabled}
      className={clsx(
        'inline-flex items-center justify-center rounded-lg transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {icon}
    </motion.button>
  )
})

export default IconButton
