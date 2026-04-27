import { motion } from 'framer-motion'
import clsx from 'clsx'

/**
 * 탭 네비게이션.
 *
 * tabs: { value, label, content?, disabled? }[]
 *
 * controlled (value + onChange) 또는 uncontrolled (defaultValue) 사용 가능.
 *
 * 사용 1: content를 tabs에 포함
 *   <Tabs tabs={[
 *     { value: 'rules', label: '룰', content: <RulesPanel /> },
 *     { value: 'history', label: '기록', content: <HistoryPanel /> },
 *   ]} />
 *
 * 사용 2: 탭 헤더만 사용 (외부에서 콘텐츠 렌더)
 *   <Tabs value={tab} onChange={setTab} tabs={[...]} hideContent />
 */
export default function Tabs({
  value,
  onChange,
  tabs = [],
  variant = 'underline', // 'underline' | 'pills'
  fullWidth = false,
  hideContent = false,
  className,
}) {
  const activeTab = tabs.find((t) => t.value === value) || tabs[0]

  return (
    <div className={className}>
      <div
        role="tablist"
        className={clsx(
          'flex gap-1',
          variant === 'underline' && 'border-b border-border-default',
          variant === 'pills' && 'p-1 bg-bg-secondary rounded-lg',
          fullWidth && 'w-full'
        )}
      >
        {tabs.map((tab) => {
          const isActive = tab.value === value
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              disabled={tab.disabled}
              onClick={() => onChange?.(tab.value)}
              className={clsx(
                'relative px-4 py-2 text-sm font-medium transition-colors outline-none',
                'focus-visible:ring-2 focus-visible:ring-accent rounded',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                fullWidth && 'flex-1',

                variant === 'underline' && [
                  '-mb-px',
                  isActive
                    ? 'text-accent'
                    : 'text-text-secondary hover:text-text-primary',
                ],

                variant === 'pills' && [
                  isActive
                    ? 'bg-bg-elevated text-text-primary shadow-sm'
                    : 'text-text-secondary hover:text-text-primary',
                  'rounded-md',
                ]
              )}
            >
              {tab.label}
              {variant === 'underline' && isActive && (
                <motion.span
                  layoutId="tab-underline"
                  className="absolute left-0 right-0 -bottom-px h-0.5 bg-accent"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </div>

      {!hideContent && activeTab?.content && (
        <div role="tabpanel" className="pt-4">
          {activeTab.content}
        </div>
      )}
    </div>
  )
}
