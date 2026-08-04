import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { getNotifications, markAsRead, markAllAsRead } from '../../services/notificationService'
import { formatRelativeTime } from '../../lib/utils'

export default function NotificationsPage() {
  const queryClient = useQueryClient()
  const { data: notifications, isLoading } = useQuery({ queryKey: ['notifications'], queryFn: getNotifications })

  const markAllMutation = useMutation({
    mutationFn: markAllAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const markReadMutation = useMutation({
    mutationFn: markAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  })

  if (isLoading) return <div className="animate-pulse h-40 bg-gray-200 dark:bg-gray-700 rounded-xl" />

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <Button variant="ghost" size="sm" onClick={() => markAllMutation.mutate()} isLoading={markAllMutation.isPending}>Mark all read</Button>
      </div>
      <div className="space-y-3">
        {notifications?.map(n => (
          <Card key={n.id} className={!n.is_read ? 'border-l-4 border-primary' : ''}>
            <div className="flex justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold">{n.title}</h3>
                  <Badge variant="default">{n.type}</Badge>
                </div>
                <p className="text-sm text-gray-500">{n.message}</p>
                {n.link && <Link to={n.link} className="text-sm text-primary hover:underline mt-1 inline-block">View details</Link>}
              </div>
              <div className="flex flex-col items-end gap-2">
                <span className="text-xs text-gray-400 whitespace-nowrap">{formatRelativeTime(n.created_at)}</span>
                {!n.is_read && <Button variant="ghost" size="sm" onClick={() => markReadMutation.mutate(n.id)}>Mark read</Button>}
              </div>
            </div>
          </Card>
        ))}
        {!notifications?.length && <p className="text-gray-500 text-center py-8">No notifications</p>}
      </div>
    </div>
  )
}
