import { useMemo, useState, type ComponentType } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { MagnifyingGlassIcon, UsersIcon } from '@heroicons/react/24/outline'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { getUsers, userAction } from '../../services/adminService'
import { formatDate, getImageUrl, cn } from '../../lib/utils'
import type { User } from '../../types'

export default function AdminUsersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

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

  const users = data?.results ?? []

  const filtered = useMemo(() => {
    return users.filter(u => {
      const name = u.full_name || `${u.first_name} ${u.last_name}`.trim()
      const q = search.toLowerCase()
      const matchesSearch = !q || name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      const matchesRole = !roleFilter || u.role === roleFilter
      const matchesStatus = !statusFilter || u.status === statusFilter
      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, search, roleFilter, statusFilter])

  const stats = useMemo(() => ({
    total: users.length,
    verified: users.filter(u => u.is_verified).length,
    admins: users.filter(u => u.role === 'admin').length,
    suspended: users.filter(u => u.status === 'suspended' || u.status === 'banned').length,
  }), [users])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-700" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatChip icon={UsersIcon} label="Total Users" value={stats.total} />
        <StatChip label="Verified" value={stats.verified} color="text-emerald-600" />
        <StatChip label="Admins" value={stats.admins} color="text-primary" />
        <StatChip label="Suspended/Banned" value={stats.suspended} color="text-red-500" />
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            options={[
              { value: '', label: 'All roles' },
              { value: 'user', label: 'User' },
              { value: 'campaign_owner', label: 'Campaign Owner' },
              { value: 'admin', label: 'Admin' },
            ]}
            value={roleFilter}
            onChange={e => setRoleFilter(e.target.value)}
            className="sm:w-40"
          />
          <Select
            options={[
              { value: '', label: 'All statuses' },
              { value: 'active', label: 'Active' },
              { value: 'suspended', label: 'Suspended' },
              { value: 'banned', label: 'Banned' },
            ]}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="sm:w-40"
          />
        </div>

        <p className="text-xs text-gray-500 mb-4">
          Showing {filtered.length} of {users.length} users
        </p>

        <div className="space-y-3">
          {filtered.map(u => (
            <UserRow key={u.id} user={u} onAction={(action) => actionMutation.mutate({ pk: u.id, action })} loading={actionMutation.isPending} />
          ))}
          {!filtered.length && (
            <p className="text-gray-500 text-center py-12 text-sm">No users match your filters</p>
          )}
        </div>
      </Card>
    </div>
  )
}

function StatChip({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon?: ComponentType<{ className?: string }>
  label: string
  value: number
  color?: string
}) {
  return (
    <Card className="text-center sm:text-left">
      {Icon && <Icon className={cn('h-5 w-5 mb-2 mx-auto sm:mx-0', color ?? 'text-gray-400')} />}
      <p className={cn('text-2xl font-bold', color ?? 'text-gray-900 dark:text-white')}>{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </Card>
  )
}

function UserRow({
  user: u,
  onAction,
  loading,
}: {
  user: User
  onAction: (action: string) => void
  loading: boolean
}) {
  const name = u.full_name || `${u.first_name} ${u.last_name}`.trim()
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-gray-100 dark:border-gray-800 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
      <div className="flex items-center gap-4 min-w-0">
        {u.avatar ? (
          <img src={getImageUrl(u.avatar)} alt="" className="h-12 w-12 rounded-full object-cover shrink-0 ring-2 ring-primary/10" />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="font-semibold truncate">{name}</h3>
          <p className="text-sm text-gray-500 truncate">{u.email}</p>
          <div className="flex gap-2 mt-1.5 flex-wrap">
            <Badge variant="primary">{u.role.replace('_', ' ')}</Badge>
            {u.status && (
              <Badge variant={u.status === 'active' ? 'success' : 'danger'}>{u.status}</Badge>
            )}
            {u.is_verified && <Badge variant="success">Verified</Badge>}
          </div>
          {u.created_at && (
            <p className="text-xs text-gray-400 mt-1">Joined {formatDate(u.created_at, 'en-US', { month: 'short', year: 'numeric' })}</p>
          )}
        </div>
      </div>
      <div className="flex gap-2 flex-wrap shrink-0">
        {!u.is_verified && u.role !== 'admin' && (
          <Button size="sm" variant="secondary" onClick={() => onAction('verify')} isLoading={loading}>
            Verify
          </Button>
        )}
        {u.status === 'active' && u.role !== 'admin' && (
          <Button size="sm" variant="outline" onClick={() => onAction('suspend')} isLoading={loading}>
            Suspend
          </Button>
        )}
        {u.status !== 'active' && u.role !== 'admin' && (
          <Button size="sm" onClick={() => onAction('activate')} isLoading={loading}>
            Activate
          </Button>
        )}
        {u.role !== 'admin' && u.status !== 'banned' && (
          <Button size="sm" variant="danger" onClick={() => onAction('ban')} isLoading={loading}>
            Ban
          </Button>
        )}
      </div>
    </div>
  )
}
