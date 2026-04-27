import { forwardRef } from 'react'
import clsx from 'clsx'

const variantClasses = {
  default: 'bg-bg-secondary',
  elevated: 'bg-bg-elevated shadow-md',
  outlined: 'bg-bg-primary border border-border-default',
}

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}

/**
 * 콘텐츠 컨테이너.
 * onClick 있으면 hover 효과 + cursor-pointer.
 */
const Card = forwardRef(function Card(
  {
    variant = 'default',
    padding = 'md',
    onClick,
    className,
    children,
    ...props
  },
  ref
) {
  const interactive = !!onClick

  return (
    <div
      ref={ref}
      onClick={onClick}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick?.(e)
              }
            }
          : undefined
      }
      className={clsx(
        'rounded-lg transition-all',
        variantClasses[variant],
        paddingClasses[padding],
        interactive &&
          'cursor-pointer hover:bg-bg-tertiary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
})

export default Card
