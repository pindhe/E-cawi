import api from '@/lib/api'
import type { DashboardStats, PaginatedResponse, User } from '@/types'

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<DashboardStats>('/admin/dashboard/')
  return data
}

export async function getUsers(page = 1): Promise<PaginatedResponse<User>> {
  const { data } = await api.get<PaginatedResponse<User>>('/admin/users/', { params: { page } })
  return data
}

export async function userAction(pk: number | string, action: string): Promise<User> {
  const { data } = await api.post<User>(`/admin/users/${pk}/action/`, { action })
  return data
}
