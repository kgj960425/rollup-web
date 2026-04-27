import clsx from 'clsx'

/**
 * 페이지네이션.
 *
 * 표시 패턴:
 *   [< 이전]  1  2  ... [3]  4  5  ... 10  [다음 >]
 *
 * siblingCount: 현재 페이지 양옆 표시 개수
 */
export default function Pagination({
  currentPage,
  totalPages,
  onChange,
  siblingCount = 1,
  className,
}) {
  if (totalPages <= 1) return null

  const pages = buildPageList(currentPage, totalPages, siblingCount)
  const canPrev = currentPage > 1
  const canNext = currentPage < totalPages

  return (
    <nav
      role="navigation"
      aria-label="페이지네이션"
      className={clsx('flex items-center gap-1', className)}
    >
      <PageBtn
        disabled={!canPrev}
        onClick={() => onChange?.(currentPage - 1)}
        aria-label="이전 페이지"
      >
        ‹
      </PageBtn>

      {pages.map((p, idx) =>
        p === '...' ? (
          <span
            key={`dots-${idx}`}
            className="px-2 text-text-tertiary"
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <PageBtn
            key={p}
            active={p === currentPage}
            onClick={() => onChange?.(p)}
            aria-current={p === currentPage ? 'page' : undefined}
            aria-label={`${p}페이지`}
          >
            {p}
          </PageBtn>
        )
      )}

      <PageBtn
        disabled={!canNext}
        onClick={() => onChange?.(currentPage + 1)}
        aria-label="다음 페이지"
      >
        ›
      </PageBtn>
    </nav>
  )
}

function PageBtn({ active, disabled, onClick, children, ...props }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        'min-w-[2rem] h-8 px-2 rounded-md text-sm font-medium transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        active
          ? 'bg-accent text-accent-text'
          : 'text-text-primary hover:bg-bg-tertiary'
      )}
      {...props}
    >
      {children}
    </button>
  )
}

function buildPageList(current, total, sibling) {
  const range = (start, end) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i)

  // 표시할 칸 수: first + last + current + siblings*2 + dots*2
  const minSlots = 5 + sibling * 2

  if (total <= minSlots) return range(1, total)

  const leftSibling = Math.max(current - sibling, 1)
  const rightSibling = Math.min(current + sibling, total)

  const showLeftDots = leftSibling > 2
  const showRightDots = rightSibling < total - 1

  if (!showLeftDots && showRightDots) {
    const left = range(1, 3 + sibling * 2)
    return [...left, '...', total]
  }
  if (showLeftDots && !showRightDots) {
    const right = range(total - (2 + sibling * 2), total)
    return [1, '...', ...right]
  }
  // 양쪽 dots
  const middle = range(leftSibling, rightSibling)
  return [1, '...', ...middle, '...', total]
}
