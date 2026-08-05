import api from '@/lib/api'
import type { Notification, PaginatedResponse } from '@/types'

export async function getNotifications(): Promise<Notification[]> {
  const { data } = await api.get<PaginatedResponse<Notification> | Notification[]>('/notifications/', {
    params: { page_size: 50 },
  })
  if (Array.isArray(data)) return data
  return data.results ?? []
}

export async function markAsRead(id: number | string): Promise<void> {
  await api.post(`/notifications/${id}/read/`)
}

export async function markAllAsRead(): Promise<void> {
  await api.post('/notifications/mark-read/')
}

export async function getUnreadCount(): Promise<number> {
  const { data } = await api.get<{ count: number }>('/notifications/unread-count/')
  return data.count
}
