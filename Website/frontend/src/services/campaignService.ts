import api from '@/lib/api'
import type { Campaign, CampaignComment, CampaignFilters, Category, LocationOption, PaginatedResponse, PublicStats } from '@/types'

export async function getCampaigns(filters?: CampaignFilters): Promise<PaginatedResponse<Campaign>> {
  const { data } = await api.get<PaginatedResponse<Campaign>>('/campaigns/', { params: filters })
  return data
}

export async function getCampaign(slug: string): Promise<Campaign> {
  const { data } = await api.get<Campaign>(`/campaigns/${slug}/`)
  return data
}

export async function createCampaign(formData: FormData): Promise<Campaign> {
  const { data } = await api.post<Campaign>('/campaigns/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function deleteCampaign(slug: string): Promise<void> {
  await api.delete(`/campaigns/${slug}/`)
}

export interface UpdateCampaignPayload {
  title?: string
  category?: number
  goal_amount?: number
  deadline?: string
  location?: string
  city?: string
  description?: string
  story?: string
  is_emergency?: boolean
}

export async function updateCampaign(slug: string, payload: UpdateCampaignPayload): Promise<Campaign> {
  const { data } = await api.patch<Campaign>(`/campaigns/${slug}/`, payload)
  return data
}

export async function getCategories(): Promise<Category[]> {
  const { data } = await api.get<Category[]>('/campaigns/categories/')
  return data
}

export async function getLocations(): Promise<LocationOption[]> {
  const { data } = await api.get<LocationOption[]>('/campaigns/locations/')
  return data
}

export async function getPublicStats(): Promise<PublicStats> {
  const { data } = await api.get<PublicStats>('/campaigns/stats/')
  return data
}

export async function getMyCampaigns(page = 1): Promise<PaginatedResponse<Campaign>> {
  const { data } = await api.get<PaginatedResponse<Campaign>>('/campaigns/my_campaigns/', { params: { page } })
  return data
}

export async function getFavorites(page = 1): Promise<PaginatedResponse<Campaign>> {
  const { data } = await api.get<PaginatedResponse<Campaign>>('/campaigns/favorites/', { params: { page } })
  return data
}

export async function toggleFavorite(slug: string): Promise<{ favorited: boolean }> {
  const { data } = await api.post<{ favorited: boolean }>(`/campaigns/${slug}/favorite/`)
  return data
}

export async function addComment(slug: string, content: string): Promise<CampaignComment> {
  const { data } = await api.post<CampaignComment>(`/campaigns/${slug}/comment/`, { content })
  return data
}

export async function reportCampaign(slug: string, reason: string): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>(`/campaigns/${slug}/report/`, { reason })
  return data
}

export async function getAdminCampaigns(page = 1, status?: string): Promise<PaginatedResponse<Campaign>> {
  const { data } = await api.get<PaginatedResponse<Campaign>>('/admin/campaigns/', {
    params: { page, status, page_size: 500 },
  })
  return data
}

export async function approveCampaign(slug: string): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>(`/campaigns/${slug}/approve/`)
  return data
}

export async function rejectCampaign(slug: string, reason?: string): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>(`/campaigns/${slug}/reject/`, { reason })
  return data
}

export async function updateCampaignStatus(
  slug: string,
  status: Campaign['status'],
  reason?: string,
): Promise<{ message: string; status: Campaign['status'] }> {
  const { data } = await api.post<{ message: string; status: Campaign['status'] }>(
    `/campaigns/${slug}/set-status/`,
    { status, reason },
  )
  return data
}
