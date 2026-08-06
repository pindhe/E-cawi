import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import type { ComponentType } from 'react'
import {
  ChartBarIcon,
  BanknotesIcon,
  UsersIcon,
  MegaphoneIcon,
  ArrowTrendingUpIcon,
  CreditCardIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { ExportReportButtonsLabeled } from '@/components/admin/ExportReportButtons'
import { getDashboardStats } from '@/services/adminService'
import { formatCurrency, formatDate, cn } from '@/lib/utils'

export default function AdminReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: getDashboardStats,
    refetchInterval: 30000,
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-700" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      </div>
    )
  }

  const monthlyDonations = data?.monthly_donations ?? []
  const paymentMethods = data?.payment_methods ?? []
  const maxMonthly = Math.max(...monthlyDonations.map(m => m.total), 1)
  const maxProvider = Math.max(...paymentMethods.map(p => p.total), 1)
  const avgDonation = data?.total_donations
    ? (data.total_raised / data.total_donations)
    : 0

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ChartBarIcon className="h-4 w-4" />
              Analytics & Reports
            </div>
            <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">Platform Analytics</h2>
            <p className="mt-1 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
              Track donations, campaigns, and payment activity. Export full donation data as Excel or PDF.
            </p>
          </div>
          <ExportReportButtonsLabeled />
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={BanknotesIcon} label="Total Raised" value={formatCurrency(data?.total_raised ?? 0)} tone="primary" />
        <MetricCard icon={CheckCircleIcon} label="Completed Donations" value={String(data?.total_donations ?? 0)} sub={`Avg ${formatCurrency(avgDonation)}`} tone="green" />
        <MetricCard icon={MegaphoneIcon} label="Active Campaigns" value={String(data?.approved_campaigns ?? 0)} sub={`${data?.total_campaigns ?? 0} total`} tone="blue" />
        <MetricCard icon={UsersIcon} label="Total Users" value={String(data?.total_users ?? 0)} sub={`${data?.verified_users ?? 0} verified`} tone="orange" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-5 flex items-center gap-2">
            <ArrowTrendingUpIcon className="h-5 w-5 text-primary" />
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Monthly Donations</h3>
              <p className="text-xs text-gray-500">Amount raised per month</p>
            </div>
          </div>
          {monthlyDonations.length > 0 ? (
            <div className="flex h-40 items-end gap-2">
              {monthlyDonations.slice(-8).map(m => (
                <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[10px] font-medium text-gray-500">{formatCurrency(m.total)}</span>
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-primary to-primary/60"
                    style={{ height: `${Math.max(12, (m.total / maxMonthly) * 100)}%` }}
                    title={`${m.month}: ${formatCurrency(m.total)} (${m.count} donations)`}
                  />
                  <span className="text-[10px] text-gray-400">{m.month.slice(5)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-gray-500">No donation data yet.</p>
          )}
        </Card>

        <Card>
          <div className="mb-5 flex items-center gap-2">
            <CreditCardIcon className="h-5 w-5 text-primary" />
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Payment Methods</h3>
              <p className="text-xs text-gray-500">Revenue by provider</p>
            </div>
          </div>
          {paymentMethods.length > 0 ? (
            <div className="space-y-4">
              {paymentMethods.map(method => (
                <div key={method.provider}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium capitalize text-gray-900 dark:text-white">{method.provider}</span>
                    <span className="text-gray-500">{formatCurrency(method.total)} · {method.count} txns</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div
                      className="h-full rounded-full bg-secondary"
                      style={{ width: `${Math.max(8, (method.total / maxProvider) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-gray-500">No payment breakdown yet.</p>
          )}
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <MiniStat label="Today" value={formatCurrency(data?.today_revenue ?? 0)} />
        <MiniStat label="This Month" value={formatCurrency(data?.monthly_revenue ?? 0)} />
        <MiniStat label="This Year" value={formatCurrency(data?.yearly_revenue ?? 0)} />
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">Campaign Status Breakdown</h3>
            <p className="text-xs text-gray-500">Current pipeline overview</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="accent">{data?.pending_campaigns ?? 0} waiting</Badge>
            <Badge variant="success">{data?.approved_campaigns ?? 0} approved</Badge>
            <Badge variant="danger">{data?.rejected_campaigns ?? 0} cancelled</Badge>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <PipelineStat icon={ClockIcon} label="Pending Review" value={data?.pending_campaigns ?? 0} color="text-amber-600" />
          <PipelineStat icon={CheckCircleIcon} label="Live Campaigns" value={data?.approved_campaigns ?? 0} color="text-emerald-600" />
          <PipelineStat icon={MegaphoneIcon} label="All Campaigns" value={data?.total_campaigns ?? 0} color="text-primary" />
        </div>
      </Card>

      {data?.recent_payments && data.recent_payments.length > 0 && (
        <Card>
          <h3 className="mb-4 font-bold text-gray-900 dark:text-white">Recent Donation Activity</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs text-gray-500 dark:border-gray-800">
                  <th className="pb-3 font-medium">Reference</th>
                  <th className="pb-3 font-medium">Method</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium hidden sm:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {data.recent_payments.slice(0, 8).map(p => (
                  <tr key={p.id}>
                    <td className="py-2.5 font-mono text-xs">{p.reference?.slice(0, 14)}</td>
                    <td className="py-2.5 capitalize">{p.provider_display ?? p.provider}</td>
                    <td className="py-2.5 font-semibold text-primary">{formatCurrency(p.amount)}</td>
                    <td className="py-2.5">
                      <Badge variant={p.status === 'paid' ? 'success' : p.status === 'failed' ? 'danger' : 'accent'}>
                        {p.status_display ?? p.status}
                      </Badge>
                    </td>
                    <td className="hidden py-2.5 text-gray-500 sm:table-cell">
                      {formatDate(p.created_at, 'en-US', { month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}

function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  value: string
  sub?: string
  tone: 'primary' | 'green' | 'blue' | 'orange'
}) {
  const tones = {
    primary: 'bg-primary/10 text-primary',
    green: 'bg-emerald-500/10 text-emerald-600',
    blue: 'bg-blue-500/10 text-blue-600',
    orange: 'bg-orange-500/10 text-orange-600',
  }

  return (
    <Card>
      <div className={cn('inline-flex rounded-xl p-2.5', tones[tone])}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="mt-1 text-xs text-gray-400">{sub}</p>}
    </Card>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="text-center">
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">{value}</p>
    </Card>
  )
}

function PipelineStat({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  value: number
  color: string
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-800/50">
      <div className="flex items-center gap-2">
        <Icon className={cn('h-5 w-5', color)} />
        <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  )
}
