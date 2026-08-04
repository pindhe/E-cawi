import { Navigate, Outlet, Link, useLocation } from 'react-router-dom'
import {
  ChartBarIcon, UsersIcon, MegaphoneIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '@/contexts/AuthContext'

const links = [
  { to: '/admin', icon: ChartBarIcon, label: 'Dashboard', exact: true },
  { to: '/admin/campaigns', icon: MegaphoneIcon, label: 'Campaigns' },
  { to: '/admin/users', icon: UsersIcon, label: 'Users' },
]

export default function AdminLayout() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return null
  if (!user || user.role !== 'admin') return <Navigate to="/" />

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid lg:grid-cols-5 gap-8">
        <aside>
          <nav className="glass-card p-4 space-y-1 sticky top-24">
            <h2 className="font-bold text-lg mb-4 px-4">Admin Panel</h2>
            {links.map(link => {
              const active = link.exact ? location.pathname === link.to : location.pathname.startsWith(link.to)
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-colors ${
                    active ? 'bg-primary text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <link.icon className="w-5 h-5" />
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </aside>
        <div className="lg:col-span-4"><Outlet /></div>
      </div>
    </div>
  )
}
