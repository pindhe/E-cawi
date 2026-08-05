import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { ComponentType } from 'react'
import {
  UsersIcon,
  MegaphoneIcon,
  BanknotesIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  ShieldExclamationIcon,
  PlusIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { getDashboardStats } from '../../services/adminService'
import { formatCurrency, formatDate, getImageUrl, cn } from '../../lib/utils'
import { useAuth } from '../../contexts/AuthContext'

const statusLabels: Record<string, string> = {
  pending: 'Waiting',
  approved: 'Approved',
  rejected: 'Cancelled',
  closed: 'Closed',
}

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: getDashboardStats,
    refetchInterval: 30000,
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-700" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
      </div>
    )
  }

  const pending = data?.pending_campaigns ?? 0
  const monthlyData = data?.monthly_donations ?? []
  const maxMonthly = Math.max(...monthlyData.map(m => m.total), 1)

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-primary-dark p-6 sm:p-8 text-white shadow-xl"
      >
        <div className="relative z-10">
          <p className="text-sm text-white/70 mb-1">ilacaawi Admin Console</p>
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">
            Welcome back, {user?.full_name?.split(' ')[0] ?? 'Admin'}
          </h2>
          <p className="text-white/80 text-sm sm:text-base max-w-xl">
            Monitor campaigns, users, and donations across the platform.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            {pending > 0 && (
              <Link to="/admin/campaigns?status=pending">
                <Button size="sm" className="bg-white text-primary hover:bg-white/90">
                  <ClockIcon className="h-4 w-4 mr-1.5" />
                  {pending} waiting for review
                </Button>
              </Link>
            )}
            <Link to="/admin/campaigns/create">
              <Button size="sm" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <PlusIcon className="h-4 w-4 mr-1.5" />
                Create Campaign
              </Button>
            </Link>
            <Link to="/admin/users">
              <Button size="sm" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <UsersIcon className="h-4 w-4 mr-1.5" />
                Manage Users
              </Button>
            </Link>
          </div>
        </div>
        <div className="absolute -right-8 -top-8 h-48 w-48 rounded-full bg-primary/20 blur-2xl" />
        <div className="absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-white/5 blur-2xl" />
      </motion.div>

      {/* Pending alert */}
      {pending > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-800/50 dark:bg-amber-950/30">
          <div className="flex items-center gap-3">
            <ClockIcon className="h-5 w-5 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-900 dark:text-amber-100">
              <strong>{pending}</strong> campaign{pending === 1 ? '' : 's'} need your approval before going live.
            </p>
          </div>
          <Link to="/admin/campaigns?status=pending" className="shrink-0 text-sm font-semibold text-amber-700 hover:underline dark:text-amber-300">
            Review now
          </Link>
        </div>
      )}

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={BanknotesIcon}
          label="Total Raised"
          value={formatCurrency(data?.total_raised ?? 0)}
          sub={data?.today_revenue ? `${formatCurrency(data.today_revenue)} today` : undefined}
          color="primary"
          delay={0}
        />
        <KpiCard
          icon={UsersIcon}
          label="Total Users"
          value={String(data?.total_users ?? 0)}
          sub={`${data?.verified_users ?? 0} verified`}
          color="blue"
          delay={0.05}
          link="/admin/users"
        />
        <KpiCard
          icon={MegaphoneIcon}
          label="Active Campaigns"
          value={String(data?.approved_campaigns ?? 0)}
          sub={`${data?.total_campaigns ?? 0} total`}
          color="green"
          delay={0.1}
          link="/admin/campaigns?status=approved"
        />
        <KpiCard
          icon={ClockIcon}
          label="Pending Review"
          value={String(pending)}
          sub={pending > 0 ? 'Action required' : 'All clear'}
          color="orange"
          delay={0.15}
          link="/admin/campaigns?status=pending"
          highlight={pending > 0}
        />
      </div>

      {/* Revenue row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <MiniStat label="Today's Revenue" value={formatCurrency(data?.today_revenue ?? 0)} />
        <MiniStat label="This Month" value={formatCurrency(data?.monthly_revenue ?? 0)} />
        <MiniStat label="This Year" value={formatCurrency(data?.yearly_revenue ?? 0)} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent campaigns */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-bold text-gray-900 dark:text-white">Recent Campaigns</h2>
              <p className="text-xs text-gray-500 mt-0.5">Latest submissions and updates</p>
            </div>
            <Link to="/admin/campaigns" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
              View all <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
          {data?.recent_campaigns && data.recent_campaigns.length > 0 ? (
            <div className="overflow-x-auto -mx-2">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs text-gray-500">
                    <th className="pb-3 pl-2 font-medium">Campaign</th>
                    <th className="pb-3 font-medium hidden sm:table-cell">Owner</th>
                    <th className="pb-3 font-medium hidden md:table-cell">Raised</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {data.recent_campaigns.slice(0, 8).map(c => (
                    <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors">
                      <td className="py-3 pl-2">
                        <Link
                          to={c.status === 'pending' ? '/admin/campaigns?status=pending' : `/campaigns/${c.slug}`}
                          className="flex items-center gap-3 group"
                        >
                          <img
                            src={getImageUrl(c.cover_image)}
                            alt=""
                            className="h-10 w-10 rounded-lg object-cover shrink-0"
                          />
                          <span className="font-medium text-gray-900 dark:text-white group-hover:text-primary truncate max-w-[160px] sm:max-w-xs">
                            {c.title}
                          </span>
                        </Link>
                      </td>
                      <td className="py-3 text-gray-500 hidden sm:table-cell">{c.owner.full_name}</td>
                      <td className="py-3 font-medium hidden md:table-cell">{formatCurrency(c.raised_amount)}</td>
                      <td className="py-3">
                        <Badge variant={c.status === 'approved' ? 'success' : c.status === 'pending' ? 'accent' : c.status === 'rejected' ? 'danger' : 'default'}>
                          {statusLabels[c.status] ?? c.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8 text-sm">No campaigns yet</p>
          )}
        </Card>

        {/* Side stats */}
        <div className="space-y-5">
          <Card>
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Platform Summary</h3>
            <dl className="space-y-3 text-sm">
              <SummaryRow label="Total Donations" value={String(data?.total_donations ?? 0)} />
              <SummaryRow label="Completed Payments" value={String(data?.completed_payments ?? 0)} />
              <SummaryRow label="Pending Payments" value={String(data?.pending_payments ?? 0)} />
              <SummaryRow label="Cancelled Campaigns" value={String(data?.rejected_campaigns ?? 0)} />
              <SummaryRow label="Open Reports" value={String(data?.total_reports ?? 0)} highlight={!!data?.total_reports} />
            </dl>
          </Card>

          {monthlyData.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <ArrowTrendingUpIcon className="h-5 w-5 text-primary" />
                <h3 className="font-bold text-gray-900 dark:text-white">Donations Trend</h3>
              </div>
              <div className="flex items-end gap-1.5 h-24">
                {monthlyData.slice(-6).map(m => (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className="w-full rounded-t bg-primary/80 min-h-[4px] transition-all"
                      style={{ height: `${Math.max(8, (m.total / maxMonthly) * 100)}%` }}
                      title={`${m.month}: ${formatCurrency(m.total)}`}
                    />
                    <span className="text-[10px] text-gray-400 truncate w-full text-center">
                      {m.month.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {(data?.total_reports ?? 0) > 0 && (
            <Card className="border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20">
              <div className="flex gap-3">
                <ShieldExclamationIcon className="h-6 w-6 text-red-500 shrink-0" />
                <div>
                  <p className="font-semibold text-sm text-red-800 dark:text-red-200">
                    {data?.total_reports} open report{(data?.total_reports ?? 0) === 1 ? '' : 's'}
                  </p>
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">Review flagged campaigns in the admin panel.</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Recent payments */}
      {data?.recent_payments && data.recent_payments.length > 0 && (
        <Card>
          <h2 className="font-bold text-gray-900 dark:text-white mb-4">Recent Payments</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs text-gray-500">
                  <th className="pb-3 font-medium">Reference</th>
                  <th className="pb-3 font-medium">Provider</th>
                  <th className="pb-3 font-medium">Amount</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium hidden sm:table-cell">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {data.recent_payments.slice(0, 6).map(p => (
                  <tr key={p.id}>
                    <td className="py-2.5 font-mono text-xs">{p.reference?.slice(0, 12)}…</td>
                    <td className="py-2.5 capitalize">{p.provider_display ?? p.provider}</td>
                    <td className="py-2.5 font-semibold text-primary">{formatCurrency(p.amount)}</td>
                    <td className="py-2.5">
                      <Badge variant={p.status === 'paid' ? 'success' : p.status === 'failed' ? 'danger' : 'accent'}>
                        {p.status_display ?? p.status}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-gray-500 hidden sm:table-cell">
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

function KpiCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  delay,
  link,
  highlight,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  value: string
  sub?: string
  color: 'primary' | 'blue' | 'green' | 'orange'
  delay: number
  link?: string
  highlight?: boolean
}) {
  const colors = {
    primary: 'bg-primary/10 text-primary',
    blue: 'bg-blue-500/10 text-blue-600',
    green: 'bg-emerald-500/10 text-emerald-600',
    orange: 'bg-orange-500/10 text-orange-600',
  }

  const card = (
    <Card className={cn(highlight && 'ring-2 ring-orange-400/50', link && 'hover:shadow-md transition-shadow cursor-pointer')}>
      <div className={cn('inline-flex rounded-xl p-2.5 mb-3', colors[color])}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </Card>
  )

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      {link ? <Link to={link}>{card}</Link> : card}
    </motion.div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="text-center sm:text-left">
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
    </Card>
  )
}

function SummaryRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-gray-500">{label}</dt>
      <dd className={cn('font-semibold', highlight ? 'text-red-500' : 'text-gray-900 dark:text-white')}>{value}</dd>
    </div>
  )
}
