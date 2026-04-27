import clsx from 'clsx'

const variantClasses = {
  text: 'rounded h-4',
  rect: 'rounded-lg',
  circle: 'rounded-full',
}

/**
 * 콘텐츠 로딩 중 placeholder.
 *
 * 사용:
 *   <Skeleton variant="text" width="80%" />
 *   <Skeleton variant="circle" width={40} height={40} />
 */
export default function Skeleton({
  variant = 'text',
  width,
  height,
  className,
  style,
  ...props
}) {
  const sizeStyle = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    ...style,
  }

  return (
    <div
      aria-hidden="true"
      style={sizeStyle}
      className={clsx(
        'bg-bg-tertiary skeleton-shimmer',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  )
}
