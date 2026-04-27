import { forwardRef, useId } from 'react'
import clsx from 'clsx'

/**
 * 드롭다운 선택. 기본 <select> 사용 (단순함).
 *
 * options: { value, label }[]
 */
const Select = forwardRef(function Select(
  {
    value,
    onChange,
    options = [],
    label,
    placeholder,
    error,
    helperText,
    disabled = false,
    fullWidth = true,
    className,
    id: idProp,
    ...props
  },
  ref
) {
  const generatedId = useId()
  const id = idProp || generatedId
  const helperId = `${id}-helper`

  return (
    <div className={clsx(fullWidth && 'w-full', className)}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-text-primary mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={id}
          value={value ?? ''}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={helperText || error ? helperId : undefined}
          className={clsx(
            'w-full appearance-none rounded-lg bg-bg-elevated text-text-primary',
            'border transition-colors outline-none cursor-pointer',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'pl-3 pr-9 py-2',
            error
              ? 'border-danger focus:ring-1 focus:ring-danger'
              : 'border-border-default focus:border-accent focus:ring-1 focus:ring-accent'
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {/* chevron */}
        <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-tertiary text-xs">
          ▾
        </span>
      </div>
      {(error || helperText) && (
        <p
          id={helperId}
          className={clsx(
            'mt-1.5 text-sm',
            error ? 'text-danger' : 'text-text-secondary'
          )}
        >
          {error || helperText}
        </p>
      )}
    </div>
  )
})

export default Select
