import { forwardRef } from 'react'
import { motion } from 'framer-motion'
import clsx from 'clsx'
import Spinner from './Spinner'

const variantClasses = {
  primary: 'bg-accent text-accent-text hover:bg-accent-hover',
  secondary:
    'bg-bg-secondary text-text-primary border border-border-default hover:bg-bg-tertiary',
  ghost: 'text-text-primary hover:bg-bg-tertiary',
  danger: 'bg-danger text-white hover:opacity-90',
}

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
}

/**
 * 기본 버튼.
 */
const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    icon,
    iconRight,
    fullWidth = false,
    className,
    children,
    type = 'button',
    onClick,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      whileTap={!isDisabled ? { scale: 0.98 } : undefined}
      disabled={isDisabled}
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? <Spinner size="sm" color="current" /> : icon}
      {children}
      {iconRight}
    </motion.button>
  )
})

export default Button
