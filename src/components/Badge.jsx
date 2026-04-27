import clsx from 'clsx'

const variantClasses = {
  default: 'bg-bg-tertiary text-text-secondary',
  accent: 'bg-accent/15 text-accent',
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-danger/15 text-danger',
  info: 'bg-info/15 text-info',
}

const sizeClasses = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-1',
}

/**
 * 라벨 / 태그 (작고 정적).
 * 클릭 가능한 칩이 필요하면 Chip 사용.
 */
export default function Badge({
  variant = 'default',
  size = 'sm',
  className,
  children,
  ...props
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
