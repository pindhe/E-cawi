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

export async function downloadDonationsReport(format: 'excel' | 'pdf'): Promise<void> {
  const path = format === 'excel' ? '/admin/export/excel/' : '/admin/export/pdf/'
  const { data } = await api.get<Blob>(path, { responseType: 'blob' })
  const url = window.URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = format === 'excel' ? 'ilacaawi_donations.xlsx' : 'ilacaawi_donations.pdf'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}
