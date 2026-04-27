import clsx from 'clsx'

/**
 * 선택 / 제거 가능한 라벨.
 *
 * 사용:
 *   <Chip selected={isOn} onClick={toggle}>장르: 카드</Chip>
 *   <Chip onRemove={() => removeTag('foo')}>foo</Chip>
 */
export default function Chip({
  selected = false,
  onClick,
  onRemove,
  disabled = false,
  size = 'md',
  className,
  children,
}) {
  const interactive = !!onClick && !disabled

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-sm px-3 py-1 gap-1.5',
  }

  return (
    <span
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={interactive ? onClick : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick?.()
              }
            }
          : undefined
      }
      className={clsx(
        'inline-flex items-center rounded-full font-medium transition-colors whitespace-nowrap',
        sizeClasses[size],
        selected
          ? 'bg-accent text-accent-text border border-accent'
          : 'bg-bg-secondary text-text-primary border border-border-default',
        interactive && [
          'cursor-pointer',
          selected ? 'hover:bg-accent-hover' : 'hover:bg-bg-tertiary',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        ],
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {children}
      {onRemove && !disabled && (
        <button
          type="button"
          aria-label="제거"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
          className={clsx(
            'inline-flex items-center justify-center w-4 h-4 rounded-full transition-colors',
            selected ? 'hover:bg-white/20' : 'hover:bg-bg-tertiary text-text-secondary'
          )}
        >
          ✕
        </button>
      )}
    </span>
  )
}
