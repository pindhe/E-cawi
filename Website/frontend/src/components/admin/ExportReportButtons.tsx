import { useState } from 'react'
import { TableCellsIcon, DocumentTextIcon } from '@heroicons/react/24/outline'
import toast from 'react-hot-toast'
import { downloadDonationsReport } from '@/services/adminService'
import { cn } from '@/lib/utils'

type ExportFormat = 'excel' | 'pdf'
type ButtonSize = 'sm' | 'md'

interface ExportReportButtonsProps {
  size?: ButtonSize
  layout?: 'row' | 'stack'
  className?: string
}

const config = {
  excel: {
    label: 'Export Donations (Excel)',
    shortLabel: 'Excel',
    icon: TableCellsIcon,
    idle: 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-white border-emerald-500/30',
    loading: 'bg-emerald-500/25 text-emerald-300 border-emerald-500/40',
  },
  pdf: {
    label: 'Export Donations (PDF)',
    shortLabel: 'PDF',
    icon: DocumentTextIcon,
    idle: 'bg-rose-500/15 text-rose-400 hover:bg-rose-500 hover:text-white border-rose-500/30',
    loading: 'bg-rose-500/25 text-rose-300 border-rose-500/40',
  },
} as const

export default function ExportReportButtons({
  size = 'sm',
  layout = 'row',
  className,
}: ExportReportButtonsProps) {
  const [loading, setLoading] = useState<ExportFormat | null>(null)

  const handleExport = async (format: ExportFormat) => {
    if (loading) return
    setLoading(format)
    try {
      await downloadDonationsReport(format)
      toast.success(format === 'excel' ? 'Excel report downloaded' : 'PDF report downloaded')
    } catch {
      toast.error('Failed to download report')
    } finally {
      setLoading(null)
    }
  }

  const sizeClass = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'
  const iconClass = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'

  return (
    <div className={cn(
      layout === 'row' ? 'flex items-center gap-2' : 'flex flex-col gap-2',
      className,
    )}>
      {(Object.keys(config) as ExportFormat[]).map(format => {
        const item = config[format]
        const Icon = item.icon
        const isLoading = loading === format

        return (
          <button
            key={format}
            type="button"
            title={item.label}
            aria-label={item.label}
            disabled={!!loading}
            onClick={() => { void handleExport(format) }}
            className={cn(
              'inline-flex items-center justify-center rounded-xl border transition-all',
              sizeClass,
              isLoading ? item.loading : item.idle,
              loading && loading !== format && 'opacity-40',
            )}
          >
            {isLoading ? (
              <span className={cn('animate-spin rounded-full border-2 border-current border-t-transparent', size === 'sm' ? 'h-4 w-4' : 'h-5 w-5')} />
            ) : (
              <Icon className={iconClass} />
            )}
          </button>
        )
      })}
    </div>
  )
}

export function ExportReportButtonsLabeled({ className }: { className?: string }) {
  const [loading, setLoading] = useState<ExportFormat | null>(null)

  const handleExport = async (format: ExportFormat) => {
    if (loading) return
    setLoading(format)
    try {
      await downloadDonationsReport(format)
      toast.success(format === 'excel' ? 'Excel report downloaded' : 'PDF report downloaded')
    } catch {
      toast.error('Failed to download report')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className={cn('flex flex-wrap gap-3', className)}>
      {(Object.keys(config) as ExportFormat[]).map(format => {
        const item = config[format]
        const Icon = item.icon
        const isLoading = loading === format

        return (
          <button
            key={format}
            type="button"
            disabled={!!loading}
            onClick={() => { void handleExport(format) }}
            className={cn(
              'inline-flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all',
              isLoading ? item.loading : item.idle,
              loading && loading !== format && 'opacity-40',
            )}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/10">
              {isLoading ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <Icon className="h-5 w-5" />
              )}
            </span>
            <span>
              <span className="block text-sm font-semibold">{item.shortLabel} Report</span>
              <span className="block text-xs opacity-80">
                {format === 'excel' ? 'Spreadsheet with all donation rows' : 'Print-ready summary document'}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
