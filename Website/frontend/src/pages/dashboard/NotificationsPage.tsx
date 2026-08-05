import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  BellIcon,
  CheckCircleIcon,
  HeartIcon,
  MegaphoneIcon,
  XCircleIcon,
  FlagIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import SEOHead from '@/components/layout/SEOHead'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { getNotifications, markAsRead, markAllAsRead } from '../../services/notificationService'
import { formatRelativeTime, cn } from '../../lib/utils'
import type { Notification } from '../../types'
import type { ComponentType, SVGProps } from 'react'

const typeConfig: Record<string, { icon: ComponentType<SVGProps<SVGSVGElement>>; variant: 'success' | 'accent' | 'danger' | 'primary' | 'default' }> = {
  campaign_approved: { icon: CheckCircleIcon, variant: 'success' },
  campaign_rejected: { icon: XCircleIcon, variant: 'danger' },
  donation_received: { icon: HeartIcon, variant: 'primary' },
  goal_reached: { icon: SparklesIcon, variant: 'accent' },
  campaign_closed: { icon: FlagIcon, variant: 'default' },
  general: { icon: MegaphoneIcon, variant: 'default' },
}

function getTypeConfig(type: string) {
  return typeConfig[type] ?? { icon: BellIcon, variant: 'default' as const }
}

function formatTypeLabel(type: string) {
  return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

function NotificationItem({
  notification,
  onMarkRead,
  isMarking,
}: {
  notification: Notification
  onMarkRead: (id: number | string) => void
  isMarking: boolean
}) {
  const { icon: Icon, variant } = getTypeConfig(notification.type)

  return (
    <Card
      padding="lg"
      className={cn(
        'transition-all',
        !notification.is_read && 'border-l-4 border-l-primary bg-primary/[0.02] dark:bg-primary/5',
      )}
    >
      <div className="flex gap-4">
        <div className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
          variant === 'success' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
          variant === 'danger' && 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
          variant === 'primary' && 'bg-primary/10 text-primary',
          variant === 'accent' && 'bg-accent/10 text-accent',
          variant === 'default' && 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
        )}>
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">{notification.title}</h3>
              {!notification.is_read && (
                <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />
              )}
            </div>
            <span className="shrink-0 text-xs text-gray-400">{formatRelativeTime(notification.created_at)}</span>
          </div>

          <Badge variant={variant} className="mt-2">
            {formatTypeLabel(notification.type)}
          </Badge>

          <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            {notification.message}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            {notification.link && (
              <Link
                to={notification.link}
                className="text-sm font-medium text-primary hover:underline"
              >
                View details →
              </Link>
            )}
            {!notification.is_read && (
              <button
                type="button"
                onClick={() => onMarkRead(notification.id)}
                disabled={isMarking}
                className="text-sm font-medium text-gray-500 transition hover:text-primary disabled:opacity-50"
              >
                Mark as read
              </button>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

export default function NotificationsPage() {
  const queryClient = useQueryClient()
  const { data: notifications = [], isLoading, isError } = useQuery({
    queryKey: ['notifications'],
    queryFn: getNotifications,
  })

  const unreadCount = notifications.filter(n => !n.is_read).length

  const markAllMutation = useMutation({
    mutationFn: markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] })
      toast.success('All notifications marked as read')
    },
    onError: () => toast.error('Failed to mark notifications as read'),
  })

  const markReadMutation = useMutation({
    mutationFn: markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-unread'] })
    },
    onError: () => toast.error('Failed to mark as read'),
  })

  return (
    <>
      <SEOHead title="Notifications" />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10">
                <BellIcon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Notifications</h1>
                {unreadCount > 0 && (
                  <p className="text-sm text-primary font-medium">{unreadCount} unread</p>
                )}
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Updates about your campaigns, donations, and account activity.
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllMutation.mutate()}
              isLoading={markAllMutation.isPending}
            >
              Mark all as read
            </Button>
          )}
        </div>

        {isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-gray-200 dark:bg-gray-700" />
            ))}
          </div>
        )}

        {isError && (
          <Card padding="lg" className="text-center">
            <p className="text-gray-600 dark:text-gray-400">Could not load notifications. Please try again later.</p>
          </Card>
        )}

        {!isLoading && !isError && (
          <div className="space-y-3">
            {notifications.map(n => (
              <NotificationItem
                key={n.id}
                notification={n}
                onMarkRead={id => markReadMutation.mutate(id)}
                isMarking={markReadMutation.isPending}
              />
            ))}
            {!notifications.length && (
              <Card padding="lg" className="py-16 text-center">
                <BellIcon className="mx-auto h-12 w-12 text-gray-300 dark:text-gray-600" />
                <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">No notifications yet</h3>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  When your campaigns are approved, you receive donations, or admins send updates, they will appear here.
                </p>
                <Link to="/my-campaigns" className="mt-6 inline-block">
                  <Button variant="outline" size="sm">View My Campaigns</Button>
                </Link>
              </Card>
            )}
          </div>
        )}
      </div>
    </>
  )
}
