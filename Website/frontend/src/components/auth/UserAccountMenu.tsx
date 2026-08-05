import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRightOnRectangleIcon,
  ChevronDownIcon,
  Cog6ToothIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  UserCircleIcon,
} from '@heroicons/react/24/outline'
import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { getRoleDashboardPath, isAdminUser } from '@/lib/authUtils'
import { cn } from '@/lib/utils'

interface UserAccountMenuProps {
  variant?: 'header' | 'auth'
  onNavigate?: () => void
}

export default function UserAccountMenu({ variant = 'header', onNavigate }: UserAccountMenuProps) {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  if (!user) return null

  const initials = user.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : user.first_name?.[0]?.toUpperCase() ?? 'U'

  const dashboardPath = getRoleDashboardPath(user)
  const admin = isAdminUser(user)

  const menuItems = admin
    ? [
        { to: '/admin', label: t('nav.admin'), icon: ShieldCheckIcon },
        { to: '/dashboard/settings', label: t('dashboard.settings'), icon: Cog6ToothIcon },
      ]
    : [
        { to: dashboardPath, label: t('nav.dashboard'), icon: Squares2X2Icon },
        { to: '/dashboard', label: t('dashboard.profile'), icon: UserCircleIcon },
        { to: '/dashboard/settings', label: t('dashboard.settings'), icon: Cog6ToothIcon },
      ]

  const close = () => {
    setOpen(false)
    onNavigate?.()
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className={cn(
          'flex items-center gap-2 transition-colors',
          variant === 'header'
            ? 'pl-1.5 pr-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800'
            : 'rounded-xl border border-gray-200 px-3 py-2 hover:border-primary dark:border-gray-700',
        )}
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
          {initials}
        </div>
        <span className={cn(
          'text-sm font-medium text-gray-700 dark:text-gray-200 max-w-[120px] truncate',
          variant === 'auth' && 'hidden sm:inline',
        )}>
          {user.full_name || user.first_name}
        </span>
        <ChevronDownIcon className={cn('h-4 w-4 text-gray-400 transition-transform', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-gray-200/80 bg-white py-1.5 shadow-xl dark:border-gray-700/80 dark:bg-gray-900"
            >
              <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
                <p className="truncate text-sm font-semibold">{user.full_name}</p>
                <p className="truncate text-xs text-gray-500">{user.email}</p>
                <p className="mt-1 text-xs font-medium text-primary">{admin ? 'Administrator' : 'Member'}</p>
              </div>
              {menuItems.map(item => (
                <Link
                  key={item.to + item.label}
                  to={item.to}
                  onClick={close}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  <item.icon className="h-4 w-4 text-gray-400" />
                  {item.label}
                </Link>
              ))}
              <div className="mt-1 border-t border-gray-100 pt-1 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => { logout(); close() }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <ArrowRightOnRectangleIcon className="h-4 w-4" />
                  {t('nav.logout')}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
