import { forwardRef, useId } from 'react'
import clsx from 'clsx'

/**
 * 멀티라인 입력.
 * onChange는 값(string)을 받음.
 */
const Textarea = forwardRef(function Textarea(
  {
    value,
    onChange,
    label,
    placeholder,
    error,
    helperText,
    rows = 3,
    disabled = false,
    noResize = false,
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
      <textarea
        ref={ref}
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        aria-invalid={!!error}
        aria-describedby={helperText || error ? helperId : undefined}
        className={clsx(
          'w-full rounded-lg bg-bg-elevated text-text-primary',
          'border transition-colors outline-none',
          'placeholder:text-text-tertiary',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'px-3 py-2',
          noResize ? 'resize-none' : 'resize-y',
          error
            ? 'border-danger focus:ring-1 focus:ring-danger'
            : 'border-border-default focus:border-accent focus:ring-1 focus:ring-accent'
        )}
        {...props}
      />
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

export default Textarea
