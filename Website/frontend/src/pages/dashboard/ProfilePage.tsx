import { useAuth } from '@/contexts/AuthContext'
import Card from '@/components/ui/Card'
import Badge from '@/components/ui/Badge'
import { getInitials, formatDate } from '@/lib/utils'

export default function ProfilePage() {
  const { user } = useAuth()
  if (!user) return null

  const displayName = user.full_name ?? `${user.first_name} ${user.last_name}`

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Profile</h1>
      <Card>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold text-primary">
            {getInitials(user.first_name, user.last_name)}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{displayName}</h2>
            <p className="text-gray-500">{user.email}</p>
            <div className="flex gap-2 mt-2">
              <Badge variant="primary">{user.role.replace('_', ' ')}</Badge>
              {user.is_verified && <Badge variant="success">Verified</Badge>}
              {user.email_verified && <Badge variant="secondary">Email Verified</Badge>}
            </div>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Phone:</span> {user.phone || 'N/A'}</div>
          <div><span className="text-gray-500">City:</span> {user.city || 'N/A'}</div>
          <div><span className="text-gray-500">Member since:</span> {formatDate(user.created_at)}</div>
        </div>
      </Card>
    </div>
  )
}
