import { Link, useLocation } from 'react-router-dom'
import { QuestionMarkCircleIcon } from '@heroicons/react/24/outline'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { shouldShowMobileBottomNav } from '@/components/layout/MobileBottomNav'

export default function HelpCenterFab() {
  const location = useLocation()
  const { isAuthenticated, isLoading } = useAuth()

  const hideOnPage = /\/donate$/.test(location.pathname) || location.pathname === '/help'
  if (hideOnPage) return null

  const hasCreateFab = !isLoading && isAuthenticated
  const isCampaignDetail =
    /^\/campaigns\/[^/]+$/.test(location.pathname) && location.pathname !== '/campaigns/create'
  const hasBottomMobileBar = shouldShowMobileBottomNav(location.pathname) || isCampaignDetail

  return (
    <Link
      to="/help"
      aria-label="Help Center"
      title="Help Center"
      className={cn(
        'group fixed z-40 flex h-12 w-12 items-center justify-center rounded-2xl',
        'right-[max(1rem,env(safe-area-inset-right))] md:right-6',
        hasBottomMobileBar
          ? 'bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+4rem)]'
          : 'bottom-[max(1rem,env(safe-area-inset-bottom))]',
        hasCreateFab ? 'md:bottom-[5.75rem]' : 'md:bottom-6',
        'bg-[#F4CE4C] text-slate-950 shadow-lg shadow-slate-950/15 ring-1 ring-black/5',
        'transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#ecc231] hover:shadow-xl active:scale-95',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
      )}
    >
      <QuestionMarkCircleIcon className="h-6 w-6" strokeWidth={2} />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 dark:bg-slate-800 sm:block">
        Help Center
      </span>
    </Link>
  )
}
