export interface User {
  id: number | string
  email: string
  username?: string
  first_name: string
  last_name: string
  full_name?: string
  avatar?: string
  bio?: string
  phone?: string
  role: 'user' | 'campaign_owner' | 'admin'
  status?: 'active' | 'suspended' | 'banned'
  is_verified: boolean
  email_verified?: boolean
  city?: string
  zaad_number?: string
  edahab_number?: string
  bank_account?: string
  created_at: string
  updated_at?: string
}

export interface UserPublic {
  id: number | string
  full_name: string
  avatar?: string
  city?: string
  is_verified: boolean
}

export interface Category {
  id: number | string
  name: string
  name_so?: string
  slug: string
  icon?: string
  description?: string
  campaign_count?: number
}

export type CampaignStatus = 'pending' | 'approved' | 'rejected' | 'closed'

export interface CampaignImage {
  id: number | string
  image: string
  caption?: string
  order: number
}

export interface CampaignDocument {
  id: number | string
  file: string
  title: string
  uploaded_at: string
}

export interface CampaignUpdate {
  id: number | string
  title: string
  content: string
  created_at: string
}

export interface CampaignComment {
  id: number | string
  user: UserPublic
  content: string
  created_at: string
}

export interface Campaign {
  id: number | string
  title: string
  slug: string
  description: string
  story?: string
  goal_amount: number
  raised_amount: number
  remaining_amount: number
  progress_percentage: number
  days_left: number
  deadline: string
  location: string
  city?: string
  cover_image?: string
  category: Category
  owner: UserPublic
  status: CampaignStatus
  is_verified: boolean
  is_emergency: boolean
  is_featured: boolean
  donor_count: number
  is_favorited?: boolean
  gallery?: CampaignImage[]
  documents?: CampaignDocument[]
  updates?: CampaignUpdate[]
  comments?: CampaignComment[]
  national_id?: string
  hospital_letter?: string
  phone_number?: string
  zaad_number?: string
  edahab_number?: string
  bank_account?: string
  view_count?: number
  created_at: string
  updated_at?: string
}

export type DonationStatus = 'pending' | 'completed' | 'failed' | 'refunded'

export type PaymentMethod = 'stripe' | 'zaad' | 'edahab' | 'bank'

export interface Donation {
  id: string
  campaign: Campaign
  donor?: UserPublic
  donor_display_name?: string
  amount: number
  payment_method: PaymentMethod
  status: DonationStatus
  is_anonymous: boolean
  message?: string
  receipt_number?: string
  created_at: string
}

export interface TopDonor {
  name: string
  avatar?: string | null
  total: number
}

export interface Notification {
  id: number | string
  title: string
  message: string
  type: string
  is_read: boolean
  link?: string
  created_at: string
}

export interface PaginatedResponse<T> {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  password_confirm: string
  first_name: string
  last_name: string
}

export interface CampaignFilters {
  search?: string
  category?: string
  status?: CampaignStatus
  city?: string
  verified?: boolean
  emergency?: boolean
  featured?: boolean
  section?: 'featured' | 'trending' | 'newest' | 'verified' | 'emergency'
  ordering?: string
  page?: number
  page_size?: number
}

export interface PublicStats {
  total_campaigns: number
  total_raised: number
  total_donors: number
  total_cities: number
}

export interface DonateData {
  campaign_id: number | string
  amount: number
  message?: string
  is_anonymous?: boolean
  payment_method: PaymentMethod
  customer_name?: string
  customer_email?: string
  customer_phone?: string
  transfer_reference?: string
  success_url?: string
  cancel_url?: string
  use_payment_gateway?: boolean
}

export interface DonationPaymentResult {
  payment_id?: string
  reference?: string
  order_number?: string
  donation_id?: string
  transaction_id?: string
  client_secret?: string
  checkout_url?: string
  status?: string
  message?: string
  requires_action?: boolean
}

export interface DonationWithPayment extends Donation {
  payment?: DonationPaymentResult
}

export interface DashboardStats {
  total_users: number
  verified_users: number
  total_campaigns: number
  pending_campaigns: number
  approved_campaigns: number
  rejected_campaigns: number
  total_donations: number
  total_raised: number
  total_reports: number
  recent_campaigns?: Campaign[]
  monthly_donations?: Array<{ month: string; total: number; count: number }>
}
