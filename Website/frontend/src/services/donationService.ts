import api from '@/lib/api'
import type { DonateData, Donation, PaginatedResponse, TopDonor } from '@/types'

export async function createDonation(donationData: DonateData): Promise<Donation> {
  const { data } = await api.post<Donation>('/donations/', donationData)
  return data
}

export async function getCampaignDonations(slug: string): Promise<PaginatedResponse<Donation>> {
  const { data } = await api.get<PaginatedResponse<Donation>>(`/donations/campaign/${slug}/`)
  return data
}

export async function getTopDonors(slug: string): Promise<TopDonor[]> {
  const { data } = await api.get<TopDonor[]>(`/donations/campaign/${slug}/top-donors/`)
  return data
}

export async function getDonationHistory(page = 1): Promise<PaginatedResponse<Donation>> {
  const { data } = await api.get<PaginatedResponse<Donation>>('/donations/history/', { params: { page } })
  return data
}
