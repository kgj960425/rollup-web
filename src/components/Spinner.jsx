import clsx from 'clsx'

const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-10 h-10 border-[3px]',
}

const colorClasses = {
  accent: 'border-accent border-t-transparent',
  current: 'border-current border-t-transparent',
}

/**
 * 로딩 스피너.
 */
export default function Spinner({ size = 'md', color = 'accent', className }) {
  return (
    <div
      role="status"
      aria-label="로딩 중"
      className={clsx(
        'inline-block rounded-full animate-spin',
        sizeClasses[size],
        colorClasses[color],
        className
      )}
    />
  )
}
