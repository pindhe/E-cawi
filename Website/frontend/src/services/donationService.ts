import type { QueryClient } from '@tanstack/react-query'
import api from '@/lib/api'
import { calculateProgress } from '@/lib/utils'
import type { Campaign, DonateData, Donation, DonationWithPayment, PaginatedResponse, TopDonor } from '@/types'

export async function createDonation(donationData: DonateData): Promise<DonationWithPayment> {
  const { data } = await api.post<DonationWithPayment>('/donations/', {
    ...donationData,
    use_payment_gateway: true,
  })
  return data
}

/** Optimistically bump raised amount & donor count in the React Query cache */
export function applyDonationToCampaignCache(
  queryClient: QueryClient,
  slug: string,
  amount: number,
) {
  queryClient.setQueryData<Campaign>(['campaign', slug], old => {
    if (!old) return old
    const raised_amount = Number(old.raised_amount) + amount
    return {
      ...old,
      raised_amount,
      donor_count: old.donor_count + 1,
      remaining_amount: Math.max(0, old.goal_amount - raised_amount),
      progress_percentage: calculateProgress(raised_amount, old.goal_amount),
    }
  })
}

/** Refresh campaign stats everywhere after a successful donation */
export async function refreshCampaignAfterDonation(
  queryClient: QueryClient,
  slug: string,
  amount?: number,
) {
  if (amount != null && amount > 0) {
    applyDonationToCampaignCache(queryClient, slug, amount)
  }
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: ['campaign', slug] }),
    queryClient.invalidateQueries({ queryKey: ['campaign-donations', slug] }),
    queryClient.invalidateQueries({ queryKey: ['campaign-top-donors', slug] }),
    queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
    queryClient.invalidateQueries({ queryKey: ['public-stats'] }),
  ])
}

export async function getCampaignDonations(slug: string, limit = 50): Promise<Donation[]> {
  const { data } = await api.get<Donation[]>(`/donations/campaign/${slug}/`, { params: { limit } })
  return data
}

export async function getCampaignTopDonors(slug: string): Promise<TopDonor[]> {
  const { data } = await api.get<TopDonor[]>(`/donations/campaign/${slug}/top-donors/`)
  return data
}

export async function getDonationHistory(page = 1): Promise<PaginatedResponse<Donation>> {
  const { data } = await api.get<PaginatedResponse<Donation>>('/donations/history/', { params: { page } })
  return data
}
