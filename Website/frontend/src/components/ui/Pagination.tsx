interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const visible = pages.filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2 pt-8 sm:pt-10">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="inline-flex min-h-11 items-center rounded-xl border border-gray-200 px-3.5 py-2 text-sm font-medium text-gray-600 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-400"
      >
        Previous
      </button>
      <span className="px-2 text-xs font-medium text-gray-500 tabular-nums sm:hidden dark:text-gray-400">
        Page {page} of {totalPages}
      </span>
      <div className="hidden items-center gap-1.5 sm:flex">
        {visible.map((p, i) => {
          const prev = visible[i - 1]
          const showEllipsis = prev != null && p - prev > 1
          return (
            <span key={p} className="flex items-center gap-1.5">
              {showEllipsis && <span className="px-1 text-gray-400">…</span>}
              <button
                type="button"
                onClick={() => onPageChange(p)}
                className={`min-h-11 min-w-[2.75rem] rounded-xl px-3 py-2 text-sm font-medium transition tabular-nums ${
                  p === page
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'border border-gray-200 text-gray-600 hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-400'
                }`}
              >
                {p}
              </button>
            </span>
          )
        })}
      </div>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="inline-flex min-h-11 items-center rounded-xl border border-gray-200 px-3.5 py-2 text-sm font-medium text-gray-600 transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-400"
      >
        Next
      </button>
    </nav>
  )
}
