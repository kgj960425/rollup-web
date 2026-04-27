import clsx from 'clsx'

const sizeClasses = {
  xs: 'w-5 h-5 text-[10px]',
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
}

const statusColor = {
  online: 'bg-success',
  offline: 'bg-text-tertiary',
  away: 'bg-warning',
}

const FALLBACK_COLORS = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-amber-500',
  'bg-cyan-500',
  'bg-rose-500',
  'bg-emerald-500',
]

function colorFromName(name = '') {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash + name.charCodeAt(i)) | 0
  }
  return FALLBACK_COLORS[Math.abs(hash) % FALLBACK_COLORS.length]
}

/**
 * 프로필 이미지 / 이니셜.
 */
export default function Avatar({
  src,
  name = '',
  size = 'md',
  status,
  ring = false,
  className,
}) {
  const initial = name.trim().charAt(0).toUpperCase() || '?'
  const bgColor = src ? '' : colorFromName(name)

  return (
    <div className={clsx('relative inline-block', className)}>
      <div
        className={clsx(
          'rounded-full overflow-hidden flex items-center justify-center font-semibold text-white select-none',
          sizeClasses[size],
          bgColor,
          ring && 'ring-2 ring-accent ring-offset-2 ring-offset-bg-primary'
        )}
        title={name}
      >
        {src ? (
          <img src={src} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </div>
      {status && (
        <span
          className={clsx(
            'absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-bg-primary',
            statusColor[status]
          )}
          aria-label={status}
        />
      )}
    </div>
  )
}
