import { forwardRef, useId } from 'react'
import clsx from 'clsx'

/**
 * 텍스트 입력.
 * onChange는 값(string)을 받음 (이벤트 X).
 */
const Input = forwardRef(function Input(
  {
    value,
    onChange,
    type = 'text',
    label,
    placeholder,
    error,
    helperText,
    icon,
    disabled = false,
    autoFocus = false,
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
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-tertiary">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          id={id}
          type={type}
          value={value ?? ''}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          autoFocus={autoFocus}
          aria-invalid={!!error}
          aria-describedby={helperText || error ? helperId : undefined}
          className={clsx(
            'w-full rounded-lg bg-bg-elevated text-text-primary',
            'border transition-colors outline-none',
            'placeholder:text-text-tertiary',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            icon ? 'pl-10' : 'pl-3',
            'pr-3 py-2',
            error
              ? 'border-danger focus:ring-1 focus:ring-danger'
              : 'border-border-default focus:border-accent focus:ring-1 focus:ring-accent'
          )}
          {...props}
        />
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

export default Input
