import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { getUsers, userAction } from '../../services/adminService'

export default function AdminUsersPage() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => getUsers(),
  })

  const actionMutation = useMutation({
    mutationFn: ({ pk, action }: { pk: number | string; action: string }) => userAction(pk, action),
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success(`User ${action} successful`)
    },
    onError: () => toast.error('Action failed'),
  })

  if (isLoading) return <div className="animate-pulse h-40 bg-gray-200 dark:bg-gray-700 rounded-xl" />

  const users = data?.results ?? []

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Manage Users</h1>
      <div className="space-y-3">
        {users.map(u => (
          <Card key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold">{u.full_name || `${u.first_name} ${u.last_name}`.trim()}</h3>
              <p className="text-sm text-gray-500">{u.email}</p>
              <div className="flex gap-2 mt-1 flex-wrap">
                <Badge variant="primary">{u.role}</Badge>
                {u.status && <Badge variant={u.status === 'active' ? 'success' : 'danger'}>{u.status}</Badge>}
                {u.is_verified && <Badge variant="success">Verified</Badge>}
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              {!u.is_verified && (
                <Button size="sm" variant="secondary" onClick={() => actionMutation.mutate({ pk: u.id, action: 'verify' })} isLoading={actionMutation.isPending}>
                  Verify
                </Button>
              )}
              {u.status !== 'suspended' && (
                <Button size="sm" variant="outline" onClick={() => actionMutation.mutate({ pk: u.id, action: 'suspend' })} isLoading={actionMutation.isPending}>
                  Suspend
                </Button>
              )}
              {u.status !== 'active' && (
                <Button size="sm" onClick={() => actionMutation.mutate({ pk: u.id, action: 'activate' })} isLoading={actionMutation.isPending}>
                  Activate
                </Button>
              )}
              <Button size="sm" variant="danger" onClick={() => actionMutation.mutate({ pk: u.id, action: 'ban' })} isLoading={actionMutation.isPending}>
                Ban
              </Button>
            </div>
          </Card>
        ))}
        {!users.length && <p className="text-gray-500 text-center py-8">No users found</p>}
      </div>
    </div>
  )
}
