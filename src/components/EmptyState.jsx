import clsx from 'clsx'

/**
 * 빈 상태 안내.
 *
 * 사용:
 *   <EmptyState
 *     icon="📭"
 *     title="히스토리가 없습니다"
 *     description="첫 게임을 시작해보세요"
 *     action={<Button onClick={...}>로비로</Button>}
 *   />
 */
export default function EmptyState({
  icon,
  title,
  description,
  action,
  size = 'md',
  className,
}) {
  const sizeClasses = {
    sm: { padding: 'py-8', icon: 'text-3xl', title: 'text-base' },
    md: { padding: 'py-12', icon: 'text-5xl', title: 'text-lg' },
    lg: { padding: 'py-20', icon: 'text-6xl', title: 'text-xl' },
  }
  const s = sizeClasses[size]

  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center text-center',
        s.padding,
        className
      )}
    >
      {icon && (
        <div className={clsx('mb-3 text-text-tertiary', s.icon)}>{icon}</div>
      )}
      {title && (
        <h3 className={clsx('font-semibold text-text-primary mb-1', s.title)}>
          {title}
        </h3>
      )}
      {description && (
        <p className="text-sm text-text-secondary max-w-sm mb-4">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
