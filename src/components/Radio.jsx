import { useId, createContext, useContext } from 'react'
import clsx from 'clsx'

const RadioGroupContext = createContext(null)

/**
 * 라디오 그룹.
 *
 * 사용:
 *   <RadioGroup value={mode} onChange={setMode} name="mode">
 *     <Radio value="single">싱글</Radio>
 *     <Radio value="multi">멀티</Radio>
 *   </RadioGroup>
 */
export function RadioGroup({ value, onChange, name, disabled = false, className, children }) {
  const generatedName = useId()
  return (
    <RadioGroupContext.Provider
      value={{ value, onChange, name: name || generatedName, disabled }}
    >
      <div role="radiogroup" className={clsx('flex flex-col gap-2', className)}>
        {children}
      </div>
    </RadioGroupContext.Provider>
  )
}

/**
 * 라디오 항목. RadioGroup 안에서 사용.
 */
export default function Radio({
  value,
  label,
  disabled: disabledProp = false,
  className,
  children,
}) {
  const ctx = useContext(RadioGroupContext)
  if (!ctx) {
    throw new Error('Radio는 RadioGroup 안에서 사용해야 합니다.')
  }
  const { value: groupValue, onChange, name, disabled: groupDisabled } = ctx
  const disabled = disabledProp || groupDisabled
  const checked = groupValue === value

  return (
    <label
      className={clsx(
        'inline-flex items-center gap-2',
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        className
      )}
    >
      <span className="relative inline-flex items-center justify-center">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={() => onChange?.(value)}
          className="peer sr-only"
        />
        <span
          className={clsx(
            'w-4 h-4 rounded-full border transition-colors',
            'peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2',
            checked
              ? 'border-accent border-[5px] bg-bg-elevated'
              : 'bg-bg-elevated border-border-default'
          )}
        />
      </span>
      {(label || children) && (
        <span className="text-sm text-text-primary">{label || children}</span>
      )}
    </label>
  )
}
