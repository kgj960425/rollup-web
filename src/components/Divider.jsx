import clsx from 'clsx'

/**
 * 구분선.
 *
 * 사용:
 *   <Divider />
 *   <Divider label="또는" />
 *   <Divider orientation="vertical" />
 */
export default function Divider({
  orientation = 'horizontal',
  label,
  className,
}) {
  if (orientation === 'vertical') {
    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={clsx('w-px h-full bg-border-default self-stretch', className)}
      />
    )
  }

  if (label) {
    return (
      <div
        role="separator"
        className={clsx('flex items-center gap-3 text-xs text-text-tertiary', className)}
      >
        <span className="flex-1 h-px bg-border-default" />
        <span className="uppercase tracking-wider">{label}</span>
        <span className="flex-1 h-px bg-border-default" />
      </div>
    )
  }

  return (
    <hr
      role="separator"
      className={clsx('border-0 h-px bg-border-default', className)}
    />
  )
}
