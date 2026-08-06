import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  className?: string
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export default function ProgressBar({ value, className, showLabel = false, size = 'md' }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const heights = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5', xl: 'h-3' }

  return (
    <div className={cn('w-full min-w-0', className)}>
      {showLabel && (
        <div className="mb-1 flex justify-between text-xs md:text-sm">
          <span className="text-gray-500">Progress</span>
          <span className="font-semibold text-primary">{clamped}%</span>
        </div>
      )}
      <div
        className={cn(
          'w-full overflow-hidden rounded-full bg-gray-200/90 dark:bg-gray-700/80',
          heights[size],
        )}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-700 ease-out',
            clamped > 0
              ? 'bg-gradient-to-r from-primary via-primary to-secondary shadow-[0_0_8px_rgba(229,57,53,0.35)]'
              : 'w-0 bg-transparent',
          )}
          style={{ width: clamped > 0 ? `${Math.max(clamped, 2)}%` : '0%' }}
        />
      </div>
    </div>
  )
}
