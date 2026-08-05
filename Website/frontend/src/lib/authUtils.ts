import type { User } from '@/types'

export function isAdminUser(user: User | null | undefined): boolean {
  return user?.role === 'admin'
}

export function getRoleDashboardPath(user: User | null | undefined): string {
  return isAdminUser(user) ? '/admin' : '/dashboard'
}

export function getRoleLabel(user: User | null | undefined): string {
  if (!user) return 'Guest'
  if (isAdminUser(user)) return 'Admin'
  return 'User'
}
