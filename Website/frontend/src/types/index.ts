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
  sms_notifications?: boolean
  email_notifications?: boolean
  has_password?: boolean
  created_at: string
  updated_at?: string
}

export interface UserPublic {
  id: number | string
  full_name: string
  avatar?: string
  city?: string
  bio?: string
  is_verified: boolean
  created_at?: string
  campaign_count?: number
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
  is_expired?: boolean
  is_in_grace_period?: boolean
  grace_days_remaining?: number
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
  location?: string
  funding_status?: string
  verified?: boolean
  emergency?: boolean
  featured?: boolean
  section?: 'featured' | 'trending' | 'newest' | 'verified' | 'emergency'
  ordering?: string
  page?: number
  page_size?: number
}

export interface LocationOption {
  name: string
  count: number
}

export interface PublicStats {
  total_campaigns: number
  total_raised: number
  total_donors: number
  total_cities: number
  total_categories: number
}

export interface SiteSettings {
  support_email: string
  support_phone: string
  office_address: string
  office_label: string
  support_hours_weekdays: string
  support_hours_friday: string
  response_time: string
  privacy_updated: string | null
  terms_updated: string | null
  about_mission: string
  about_tagline: string
  facebook_url: string
  twitter_url: string
  instagram_url: string
  telegram_url: string
  inquiry_types: string[]
}

export interface FAQItem {
  id: string
  question: string
  answer: string
}

export interface FAQCategory {
  id: string
  title: string
  items: FAQItem[]
}

export interface HelpArticleSummary {
  slug: string
  title: string
  summary: string
  tag: string
  icon: string
  link_href: string
  link_action: string
}

export interface HelpArticle extends HelpArticleSummary {
  body: string
}

export interface BlogPostSummary {
  slug: string
  title: string
  excerpt: string
  category: string
  cover_image: string
  featured: boolean
  published_at: string
  read_time: string
}

export interface BlogPostDetail extends BlogPostSummary {
  content_paragraphs: string[]
}

export interface LegalSection {
  id: string
  title: string
  content: string
}

export interface LegalPage {
  page: string
  last_updated: string | null
  sections: LegalSection[]
}

export interface ContactFormData {
  name: string
  email: string
  subject: string
  message: string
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
  today_revenue?: number
  monthly_revenue?: number
  yearly_revenue?: number
  pending_payments?: number
  completed_payments?: number
  total_refunds?: number
  total_orders?: number
  recent_campaigns?: Campaign[]
  recent_payments?: Array<{
    id: string
    reference: string
    provider: string
    provider_display?: string
    amount: number
    status: string
    status_display?: string
    email?: string
    created_at: string
  }>
  monthly_donations?: Array<{ month: string; total: number; count: number }>
  payment_methods?: Array<{ provider: string; total: number; count: number }>
}
