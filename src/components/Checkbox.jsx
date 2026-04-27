import { useId } from 'react'
import clsx from 'clsx'

/**
 * 체크박스. label 클릭으로도 토글 가능.
 */
export default function Checkbox({
  checked = false,
  onChange,
  label,
  disabled = false,
  className,
  id: idProp,
}) {
  const generatedId = useId()
  const id = idProp || generatedId

  return (
    <label
      htmlFor={id}
      className={clsx(
        'inline-flex items-center gap-2',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        className
      )}
    >
      <span className="relative inline-flex items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className={clsx(
            'w-4 h-4 rounded border transition-colors',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2',
            checked
              ? 'bg-accent border-accent'
              : 'bg-bg-elevated border-border-default'
          )}
        />
        {checked && (
          <svg
            className="absolute w-3 h-3 text-white pointer-events-none"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 8.5 6.5 12 13 4" />
          </svg>
        )}
      </span>
      {label && <span className="text-sm text-text-primary">{label}</span>}
    </label>
  )
}
