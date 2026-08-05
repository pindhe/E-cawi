import type { User } from '@/types'

export function isAdminUser(user: User | null | undefined): boolean {
  return user?.role === 'admin'
}

/** @deprecated Regular users no longer have a dashboard — use `/` */
export function getRoleDashboardPath(user: User | null | undefined): string {
  return isAdminUser(user) ? '/admin' : '/'
}

/** Where to send the user after login/register. Regular users land on home. */
export function getPostLoginPath(user: User | null | undefined, from?: string): string {
  if (from && from !== '/login' && from !== '/register') return from
  return isAdminUser(user) ? '/admin' : '/'
}

export function getRoleLabel(user: User | null | undefined): string {
  if (!user) return 'Guest'
  if (isAdminUser(user)) return 'Admin'
  return 'User'
}
