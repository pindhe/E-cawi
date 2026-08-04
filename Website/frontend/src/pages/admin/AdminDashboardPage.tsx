import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import { getDashboardStats } from '../../services/adminService'
import { formatCurrency } from '../../lib/utils'

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-stats'], queryFn: getDashboardStats })

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl" />
        ))}
      </div>
    )
  }

  const stats = [
    { label: 'Total Users', value: data?.total_users ?? 0, color: 'text-secondary' },
    { label: 'Verified Users', value: data?.verified_users ?? 0, color: 'text-blue-500' },
    { label: 'Total Campaigns', value: data?.total_campaigns ?? 0, color: 'text-accent' },
    { label: 'Pending Campaigns', value: data?.pending_campaigns ?? 0, color: 'text-orange-500' },
    { label: 'Approved Campaigns', value: data?.approved_campaigns ?? 0, color: 'text-primary' },
    { label: 'Rejected Campaigns', value: data?.rejected_campaigns ?? 0, color: 'text-red-500' },
    { label: 'Total Donations', value: data?.total_donations ?? 0, color: 'text-purple-500' },
    { label: 'Total Raised', value: formatCurrency(data?.total_raised ?? 0), color: 'text-primary' },
    { label: 'Open Reports', value: data?.total_reports ?? 0, color: 'text-red-600' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </Card>
          </motion.div>
        ))}
      </div>
      {data?.recent_campaigns && data.recent_campaigns.length > 0 && (
        <Card>
          <h2 className="font-semibold mb-4">Recent Campaigns</h2>
          <div className="space-y-3">
            {data.recent_campaigns.map(c => (
              <div key={c.id} className="flex items-center justify-between gap-4">
                <div>
                  <Link to={`/campaigns/${c.slug}`} className="font-medium hover:text-primary">{c.title}</Link>
                  <p className="text-sm text-gray-500">{c.owner.full_name}</p>
                </div>
                <Badge variant={c.status === 'approved' ? 'success' : c.status === 'pending' ? 'accent' : 'default'}>
                  {c.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
