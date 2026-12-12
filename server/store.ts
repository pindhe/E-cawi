import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'

export interface StoredUser {
  id: number
  email: string
  username: string
  passwordHash: string
  first_name: string
  last_name: string
  avatar?: string
  bio?: string
  phone?: string
  role: 'user' | 'campaign_owner' | 'admin'
  status: 'active' | 'suspended' | 'banned'
  is_verified: boolean
  email_verified: boolean
  city?: string
  zaad_number?: string
  edahab_number?: string
  bank_account?: string
  sms_notifications: boolean
  email_notifications: boolean
  has_password: boolean
  google_id?: string
  created_at: string
  updated_at: string
}

export interface StoredCategory {
  id: number
  name: string
  name_so: string
  slug: string
  icon: string
  description: string
  is_active: boolean
}

export interface StoredCampaign {
  id: number
  title: string
  slug: string
  description: string
  story: string
  goal_amount: number
  raised_amount: number
  deadline: string
  location: string
  city: string
  cover_image?: string
  category_id: number
  owner_id: number
  status: 'pending' | 'approved' | 'rejected' | 'closed'
  rejection_reason?: string
  is_verified: boolean
  is_emergency: boolean
  is_featured: boolean
  donor_count: number
  phone_number?: string
  zaad_number?: string
  edahab_number?: string
  bank_account?: string
  national_id?: string
  hospital_letter?: string
  view_count: number
  created_at: string
  updated_at: string
  gallery: Array<{ id: number; image: string; caption?: string; order: number }>
  documents: Array<{ id: number; file: string; title: string; uploaded_at: string }>
  updates: Array<{ id: number; title: string; content: string; created_at: string }>
  comments: Array<{ id: number; user_id: number; content: string; created_at: string }>
}

export interface StoredDonation {
  id: string
  campaign_id: number
  donor_id?: number
  donor_name: string
  donor_email: string
  donor_phone?: string
  amount: number
  payment_method: 'stripe' | 'zaad' | 'edahab' | 'bank'
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  is_anonymous: boolean
  message?: string
  receipt_number: string
  transaction_ref?: string
  paid_at?: string
  created_at: string
}

export interface StoredPayment {
  id: string
  reference: string
  user_id?: number
  donation_id: string
  campaign_id: number
  provider: 'stripe' | 'zaad' | 'edahab' | 'bank'
  transaction_id: string
  amount: number
  currency: string
  status: 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled' | 'refunded' | 'expired'
  phone_number?: string
  email?: string
  metadata: Record<string, unknown>
  created_at: string
  updated_at: string
  paid_at?: string
}

export interface StoredNotification {
  id: number
  user_id: number
  title: string
  message: string
  type: string
  is_read: boolean
  link?: string
  created_at: string
}

export interface StoredReport {
  id: number
  campaign_id: number
  reporter_id: number
  reason: string
  is_resolved: boolean
  created_at: string
}

export interface WalletSession {
  provider: 'zaad' | 'edahab'
  phone: string
  pin_verified: boolean
  otp_verified: boolean
  otp: string | null
  pin_attempts: number
  otp_attempts: number
  expires_at: number
}

export function daysFromToday(days: number): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function daysAgoIso(days: number): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString()
}

function hoursAgoIso(hours: number): string {
  const d = new Date()
  d.setUTCHours(d.getUTCHours() - hours)
  return d.toISOString()
}

export const store = {
  nextUserId: 4,
  nextCampaignId: 7,
  nextCommentId: 3,
  nextNotificationId: 3,
  nextReportId: 1,
  nextUpdateId: 2,
  nextGalleryId: 1,

  users: [
    {
      id: 1,
      email: 'admin@caawi.so',
      username: 'admin',
      passwordHash: bcrypt.hashSync('admin123', 10),
      first_name: 'Admin',
      last_name: 'E-cawi',
      role: 'admin',
      status: 'active',
      is_verified: true,
      email_verified: true,
      city: 'Hargeisa',
      sms_notifications: true,
      email_notifications: true,
      has_password: true,
      created_at: daysAgoIso(120),
      updated_at: daysAgoIso(5),
    },
    {
      id: 2,
      email: 'owner@caawi.so',
      username: 'campaignowner',
      passwordHash: bcrypt.hashSync('owner123', 10),
      first_name: 'Ahmed',
      last_name: 'Hassan',
      role: 'campaign_owner',
      status: 'active',
      is_verified: true,
      email_verified: true,
      city: 'Hargeisa',
      bio: 'Community organizer supporting medical and educational initiatives across East Africa.',
      phone: '+252633000000',
      zaad_number: '633000000',
      sms_notifications: true,
      email_notifications: true,
      has_password: true,
      created_at: daysAgoIso(90),
      updated_at: daysAgoIso(2),
    },
    {
      id: 3,
      email: 'donor@caawi.so',
      username: 'halimadonor',
      passwordHash: bcrypt.hashSync('donor123', 10),
      first_name: 'Halima',
      last_name: 'Mohamed',
      role: 'user',
      status: 'active',
      is_verified: true,
      email_verified: true,
      city: 'Berbera',
      phone: '+252634567891',
      sms_notifications: true,
      email_notifications: true,
      has_password: true,
      created_at: daysAgoIso(60),
      updated_at: daysAgoIso(1),
    },
  ] as StoredUser[],

  categories: [
    { id: 1, name: 'Medical', name_so: 'Caafimaad', slug: 'medical', icon: 'HeartIcon', description: 'Medical treatments and urgent surgeries', is_active: true },
    { id: 2, name: 'Education', name_so: 'Waxbarasho', slug: 'education', icon: 'AcademicCapIcon', description: 'Schools, scholarships, and learning materials', is_active: true },
    { id: 3, name: 'Emergency', name_so: 'Degdeg', slug: 'emergency', icon: 'ExclamationTriangleIcon', description: 'Rapid disaster and flood relief', is_active: true },
    { id: 4, name: 'Family', name_so: 'Qoys', slug: 'family', icon: 'HomeIcon', description: 'Supporting vulnerable families', is_active: true },
    { id: 5, name: 'Mosque', name_so: 'Masaajid', slug: 'mosque', icon: 'BuildingLibraryIcon', description: 'Community mosques and centers', is_active: true },
    { id: 6, name: 'Business', name_so: 'Ganacsi', slug: 'business', icon: 'BriefcaseIcon', description: 'Small business and livelihood grants', is_active: true },
    { id: 7, name: 'Orphan', name_so: 'Agoon', slug: 'orphan', icon: 'UserGroupIcon', description: 'Care and education for orphan children', is_active: true },
    { id: 8, name: 'Community', name_so: 'Bulsho', slug: 'community', icon: 'UsersIcon', description: 'Clean water and neighborhood projects', is_active: true },
  ] as StoredCategory[],

  campaigns: [
    {
      id: 1,
      title: 'Help Fatima Get Life-Saving Surgery',
      slug: 'help-fatima-get-life-saving-surgery',
      description: 'Fatima needs urgent heart surgery that can only be performed abroad.',
      story: 'Fatima is a 12-year-old girl from Hargeisa who was diagnosed with a congenital heart defect. Her family cannot afford the $15,000 needed for surgery in India. Every donation brings her closer to a healthy life.',
      goal_amount: 15000,
      raised_amount: 8750,
      deadline: daysFromToday(30),
      location: 'Hargeisa General Hospital',
      city: 'Hargeisa',
      category_id: 1,
      owner_id: 2,
      status: 'approved',
      is_verified: true,
      is_emergency: true,
      is_featured: true,
      donor_count: 15,
      phone_number: '+252633000000',
      zaad_number: '633000000',
      view_count: 428,
      created_at: daysAgoIso(14),
      updated_at: daysAgoIso(1),
      gallery: [],
      documents: [],
      updates: [
        {
          id: 1,
          title: 'Hospital referral paperwork verified',
          content: 'Thank you to everyone who has donated so far. Medical travel documents are now ready as we close in on our surgery goal.',
          created_at: daysAgoIso(3),
        },
      ],
      comments: [
        {
          id: 1,
          user_id: 3,
          content: 'Wishing Fatima a swift and complete recovery. Shared with our family in Hargeisa!',
          created_at: daysAgoIso(2),
        },
      ],
    },
    {
      id: 2,
      title: 'Rebuild Al-Nur Primary School',
      slug: 'rebuild-al-nur-primary-school',
      description: 'Help us rebuild a primary school destroyed by floods.',
      story: 'Al-Nur Primary School served 300 students before devastating floods destroyed the building. We need to rebuild classrooms, provide desks, and restore hope for these children.',
      goal_amount: 25000,
      raised_amount: 12300,
      deadline: daysFromToday(35),
      location: 'Burao',
      city: 'Burao',
      category_id: 2,
      owner_id: 2,
      status: 'approved',
      is_verified: true,
      is_emergency: false,
      is_featured: true,
      donor_count: 20,
      phone_number: '+252633000000',
      zaad_number: '633000000',
      view_count: 315,
      created_at: daysAgoIso(12),
      updated_at: daysAgoIso(2),
      gallery: [],
      documents: [],
      updates: [],
      comments: [],
    },
    {
      id: 3,
      title: 'Support Orphan Children in Berbera',
      slug: 'support-orphan-children-in-berbera',
      description: 'Providing food, clothing, and education for 45 orphan children.',
      story: 'The Berbera Orphanage cares for 45 children who have lost their parents. Your donation provides meals, school supplies, and a safe home.',
      goal_amount: 8000,
      raised_amount: 4200,
      deadline: daysFromToday(40),
      location: 'Berbera Orphanage',
      city: 'Berbera',
      category_id: 7,
      owner_id: 2,
      status: 'approved',
      is_verified: true,
      is_emergency: false,
      is_featured: false,
      donor_count: 25,
      phone_number: '+252633000000',
      zaad_number: '633000000',
      view_count: 260,
      created_at: daysAgoIso(10),
      updated_at: daysAgoIso(2),
      gallery: [],
      documents: [],
      updates: [],
      comments: [],
    },
    {
      id: 4,
      title: 'New Mosque for Borama Community',
      slug: 'new-mosque-for-borama-community',
      description: 'Building a new mosque to serve 500 worshippers.',
      story: 'The growing Borama community needs a new mosque. This project will provide a place of worship, community gatherings, and Islamic education.',
      goal_amount: 50000,
      raised_amount: 28500,
      deadline: daysFromToday(45),
      location: 'Borama',
      city: 'Borama',
      category_id: 5,
      owner_id: 2,
      status: 'approved',
      is_verified: true,
      is_emergency: false,
      is_featured: false,
      donor_count: 30,
      phone_number: '+252633000000',
      zaad_number: '633000000',
      view_count: 512,
      created_at: daysAgoIso(8),
      updated_at: daysAgoIso(1),
      gallery: [],
      documents: [],
      updates: [],
      comments: [],
    },
    {
      id: 5,
      title: 'Emergency Flood Relief - Gabiley',
      slug: 'emergency-flood-relief-gabiley',
      description: 'Urgent relief for families affected by recent flooding.',
      story: 'Heavy rains have displaced over 200 families in Gabiley. We need immediate funds for food, shelter, and clean water.',
      goal_amount: 10000,
      raised_amount: 6500,
      deadline: daysFromToday(50),
      location: 'Gabiley',
      city: 'Gabiley',
      category_id: 3,
      owner_id: 2,
      status: 'approved',
      is_verified: true,
      is_emergency: true,
      is_featured: false,
      donor_count: 35,
      phone_number: '+252633000000',
      zaad_number: '633000000',
      view_count: 390,
      created_at: daysAgoIso(5),
      updated_at: daysAgoIso(1),
      gallery: [],
      documents: [],
      updates: [],
      comments: [],
    },
    {
      id: 6,
      title: 'Start a Tailoring Business for Widows',
      slug: 'start-a-tailoring-business-for-widows',
      description: 'Empowering 10 widows with sewing machines and training.',
      story: 'This micro-business initiative will provide 10 widows with sewing machines, fabric, and business training to become self-sufficient.',
      goal_amount: 5000,
      raised_amount: 1800,
      deadline: daysFromToday(55),
      location: 'Hargeisa',
      city: 'Hargeisa',
      category_id: 6,
      owner_id: 2,
      status: 'approved',
      is_verified: false,
      is_emergency: false,
      is_featured: false,
      donor_count: 40,
      phone_number: '+252633000000',
      zaad_number: '633000000',
      view_count: 194,
      created_at: daysAgoIso(3),
      updated_at: daysAgoIso(1),
      gallery: [],
      documents: [],
      updates: [],
      comments: [],
    },
  ] as StoredCampaign[],

  favorites: new Set<string>(), // `${userId}:${campaignId}`

  donations: [
    {
      id: 'don-seed-1',
      campaign_id: 1,
      donor_id: 3,
      donor_name: 'Halima Mohamed',
      donor_email: 'donor@caawi.so',
      donor_phone: '+252634567891',
      amount: 150,
      payment_method: 'zaad',
      status: 'completed',
      is_anonymous: false,
      message: 'May Allah grant Fatima a swift and complete recovery.',
      receipt_number: 'CAW-2026-0001',
      transaction_ref: 'ZAAD-SEED-001',
      paid_at: hoursAgoIso(2),
      created_at: hoursAgoIso(2),
    },
    {
      id: 'don-seed-3',
      campaign_id: 1,
      donor_name: 'Abdirahman Warsame',
      donor_email: 'abdi.w@example.com',
      amount: 300,
      payment_method: 'stripe',
      status: 'completed',
      is_anonymous: false,
      message: 'Sending prayers and strength from the diaspora in London. Stay strong, Fatima!',
      receipt_number: 'CAW-2026-0003',
      transaction_ref: 'pi_seed_003',
      paid_at: hoursAgoIso(6),
      created_at: hoursAgoIso(6),
    },
    {
      id: 'don-seed-4',
      campaign_id: 1,
      donor_name: 'Fadumo Ismail',
      donor_email: 'fadumo@example.com',
      amount: 75,
      payment_method: 'edahab',
      status: 'completed',
      is_anonymous: false,
      message: 'Shared with my family in Hargeisa so we reach the surgery target soon.',
      receipt_number: 'CAW-2026-0004',
      transaction_ref: 'EDAHAB-SEED-004',
      paid_at: daysAgoIso(1),
      created_at: daysAgoIso(1),
    },
    {
      id: 'don-seed-5',
      campaign_id: 1,
      donor_name: 'Anonymous',
      donor_email: 'supporter@example.com',
      amount: 500,
      payment_method: 'bank',
      status: 'completed',
      is_anonymous: true,
      message: 'Allah ha caafiyo. Wishing the family peace and healing.',
      receipt_number: 'CAW-2026-0005',
      transaction_ref: 'BANK-SEED-005',
      paid_at: daysAgoIso(2),
      created_at: daysAgoIso(2),
    },
    {
      id: 'don-seed-2',
      campaign_id: 2,
      donor_id: 3,
      donor_name: 'Halima Mohamed',
      donor_email: 'donor@caawi.so',
      amount: 250,
      payment_method: 'stripe',
      status: 'completed',
      is_anonymous: false,
      message: 'Education is the future for every child in Burao!',
      receipt_number: 'CAW-2026-0002',
      transaction_ref: 'pi_seed_002',
      paid_at: hoursAgoIso(4),
      created_at: hoursAgoIso(4),
    },
    {
      id: 'don-seed-6',
      campaign_id: 2,
      donor_name: 'Mustafe Jama',
      donor_email: 'mustafe@example.com',
      amount: 120,
      payment_method: 'zaad',
      status: 'completed',
      is_anonymous: false,
      message: 'Hope these desks and roof repairs bring students back to class quickly.',
      receipt_number: 'CAW-2026-0006',
      transaction_ref: 'ZAAD-SEED-006',
      paid_at: daysAgoIso(1),
      created_at: daysAgoIso(1),
    },
    {
      id: 'don-seed-7',
      campaign_id: 3,
      donor_name: 'Khadra Duale',
      donor_email: 'khadra@example.com',
      amount: 100,
      payment_method: 'edahab',
      status: 'completed',
      is_anonymous: false,
      message: 'Every orphan child deserves warm meals and books. Barakallahu feekum.',
      receipt_number: 'CAW-2026-0007',
      transaction_ref: 'EDAHAB-SEED-007',
      paid_at: hoursAgoIso(5),
      created_at: hoursAgoIso(5),
    },
    {
      id: 'don-seed-8',
      campaign_id: 3,
      donor_name: 'Anonymous',
      donor_email: 'anon3@example.com',
      amount: 200,
      payment_method: 'stripe',
      status: 'completed',
      is_anonymous: true,
      message: 'Keep caring for the children in Berbera — proud to support.',
      receipt_number: 'CAW-2026-0008',
      transaction_ref: 'pi_seed_008',
      paid_at: daysAgoIso(2),
      created_at: daysAgoIso(2),
    },
    {
      id: 'don-seed-9',
      campaign_id: 4,
      donor_name: 'Yusuf Ali',
      donor_email: 'yusuf@example.com',
      amount: 400,
      payment_method: 'bank',
      status: 'completed',
      is_anonymous: false,
      message: 'Sadaqah jariyah for the Borama community. May this masjid serve generations.',
      receipt_number: 'CAW-2026-0009',
      transaction_ref: 'BANK-SEED-009',
      paid_at: hoursAgoIso(3),
      created_at: hoursAgoIso(3),
    },
    {
      id: 'don-seed-10',
      campaign_id: 5,
      donor_name: 'Hodan Farah',
      donor_email: 'hodan@example.com',
      amount: 180,
      payment_method: 'zaad',
      status: 'completed',
      is_anonymous: false,
      message: 'Standing with families in Gabiley during this flood emergency.',
      receipt_number: 'CAW-2026-0010',
      transaction_ref: 'ZAAD-SEED-010',
      paid_at: hoursAgoIso(1),
      created_at: hoursAgoIso(1),
    },
    {
      id: 'don-seed-11',
      campaign_id: 6,
      donor_name: 'Sahra Nur',
      donor_email: 'sahra@example.com',
      amount: 90,
      payment_method: 'edahab',
      status: 'completed',
      is_anonymous: false,
      message: 'Empowering mothers with skills builds an entire neighborhood!',
      receipt_number: 'CAW-2026-0011',
      transaction_ref: 'EDAHAB-SEED-011',
      paid_at: hoursAgoIso(8),
      created_at: hoursAgoIso(8),
    },
  ] as StoredDonation[],

  payments: [
    {
      id: 'pay-seed-1',
      reference: 'PAY-SEED-0001',
      user_id: 3,
      donation_id: 'don-seed-1',
      campaign_id: 1,
      provider: 'zaad',
      transaction_id: 'ZAAD-SEED-001',
      amount: 150,
      currency: 'USD',
      status: 'paid',
      phone_number: '634567891',
      email: 'donor@caawi.so',
      metadata: { campaign_id: 1, campaign_title: 'Help Fatima Get Life-Saving Surgery' },
      created_at: daysAgoIso(4),
      updated_at: daysAgoIso(4),
      paid_at: daysAgoIso(4),
    },
    {
      id: 'pay-seed-2',
      reference: 'PAY-SEED-0002',
      user_id: 3,
      donation_id: 'don-seed-2',
      campaign_id: 2,
      provider: 'stripe',
      transaction_id: 'pi_seed_002',
      amount: 250,
      currency: 'USD',
      status: 'paid',
      email: 'donor@caawi.so',
      metadata: { campaign_id: 2, campaign_title: 'Rebuild Al-Nur Primary School' },
      created_at: daysAgoIso(2),
      updated_at: daysAgoIso(2),
      paid_at: daysAgoIso(2),
    },
  ] as StoredPayment[],

  notifications: [
    {
      id: 1,
      user_id: 2,
      title: 'Campaign Approved',
      message: 'Your campaign "Help Fatima Get Life-Saving Surgery" is live and verified.',
      type: 'campaign',
      is_read: false,
      link: '/campaigns/help-fatima-get-life-saving-surgery',
      created_at: daysAgoIso(3),
    },
    {
      id: 2,
      user_id: 3,
      title: 'Donation Receipt Ready',
      message: 'Thank you for supporting Help Fatima Get Life-Saving Surgery ($150).',
      type: 'donation',
      is_read: false,
      link: '/campaigns/help-fatima-get-life-saving-surgery',
      created_at: daysAgoIso(2),
    },
  ] as StoredNotification[],

  reports: [] as StoredReport[],
  newsletterEmails: new Set<string>(),
  contactSubmissions: [] as Array<{ name: string; email: string; subject: string; message: string; created_at: string }>,
  walletSessions: new Map<string, WalletSession>(),
  passwordResetTokens: new Map<string, { email: string; expires_at: number }>(),

  content: {
    settings: {
      support_email: 'kharash420@gmail.com',
      support_phone: '+252 63 456 7890',
      office_address: 'Hargeisa, East Africa',
      office_label: 'E-cawi Headquarters',
      support_hours_weekdays: 'Saturday – Thursday, 8:00 AM – 6:00 PM',
      support_hours_friday: 'Friday — Closed',
      response_time: 'We reply within 24 hours',
      privacy_updated: '2026-03-01',
      terms_updated: '2026-03-01',
      about_tagline: "East Africa's trusted crowdfunding platform — connecting generous hearts with people who need help.",
      about_mission: 'E-cawi makes fundraising accessible, transparent, and safe for communities across East Africa.',
      facebook_url: 'https://facebook.com',
      twitter_url: 'https://x.com',
      instagram_url: 'https://instagram.com',
      telegram_url: 'https://t.me',
      inquiry_types: [
        'General Inquiry',
        'Campaign Support',
        'Donation Issue',
        'Account Help',
        'Partnership',
        'Press & Media',
      ],
    },
    faq: [
      {
        id: 'general',
        title: 'General',
        items: [
          {
            id: 'what-is-e-cawi',
            question: 'What is E-cawi?',
            answer: "E-cawi is East Africa's trusted crowdfunding platform. We connect people who need financial help with donors who want to support medical, education, emergency, family, mosque, business, orphan, and community causes.",
          },
          {
            id: 'platform-fees',
            question: 'Does E-cawi charge platform fees?',
            answer: 'No. E-cawi charges zero platform fees. 100% of your donation goes directly to the campaign you support. Payment providers may apply their own transaction fees.',
          },
          {
            id: 'mobile',
            question: 'Is E-cawi available on mobile?',
            answer: 'Yes. E-cawi works on any modern phone browser. You can search campaigns, donate with ZAAD or eDahab, and manage your account from your mobile device.',
          },
        ],
      },
      {
        id: 'campaigns',
        title: 'Campaigns',
        items: [
          {
            id: 'create-campaign',
            question: 'How do I create a campaign?',
            answer: 'Register an account, click "Start a Campaign", fill in your story, goal, deadline, and upload supporting documents. Submit for review — our team typically approves campaigns within 24–48 hours.',
          },
          {
            id: 'verification',
            question: 'How are campaigns verified?',
            answer: 'Our admin team reviews each submission. Medical campaigns may require hospital letters and National ID. Verified campaigns display a badge so donors know the case has been checked.',
          },
          {
            id: 'approval-time',
            question: 'How long does campaign approval take?',
            answer: "Most campaigns are reviewed within 24–48 hours. Emergency campaigns are prioritized. You'll receive a notification once your campaign is approved or if changes are needed.",
          },
        ],
      },
      {
        id: 'donations',
        title: 'Donations',
        items: [
          {
            id: 'payment-methods',
            question: 'What payment methods are accepted?',
            answer: 'We support ZAAD, eDahab, Premier Wallet, and bank transfer — all popular payment methods in East Africa. Choose your preferred method at checkout.',
          },
          {
            id: 'anonymous',
            question: 'Can I donate anonymously?',
            answer: 'Yes. When making a donation, check the "Donate Anonymously" option. Your name will not appear publicly on the campaign page.',
          },
          {
            id: 'refunds',
            question: 'Can I get a refund?',
            answer: 'Donations are generally final. If a campaign is found to be fraudulent after investigation, we work with payment providers on refund procedures. Contact support@e-cawi.so for assistance.',
          },
        ],
      },
      {
        id: 'account',
        title: 'Account & Security',
        items: [
          {
            id: 'account-security',
            question: 'How is my data protected?',
            answer: 'We use JWT authentication, encrypted connections (HTTPS), and secure password storage. We never share your personal data with third parties without consent.',
          },
          {
            id: 'reset-password',
            question: 'I forgot my password. What do I do?',
            answer: 'Click "Forgot Password" on the login page, enter your email, and follow the reset link sent to your inbox.',
          },
        ],
      },
    ],
    help: [
      {
        slug: 'getting-started',
        title: 'Getting Started',
        summary: 'Create your account, verify your email, and explore the platform.',
        tag: 'Beginner',
        icon: 'rocket',
        link_href: '',
        link_action: '',
        body: 'Welcome to E-cawi! Start by creating a free account with your name, email, and phone number.\n\nOnce registered, browse campaigns on the home page or search by category — medical, education, emergency, and more.\n\nYou can donate as a guest or logged-in user. Logged-in users can track donations, save campaigns, and create their own fundraisers.\n\nVisit the FAQ for quick answers, or contact support if you need personal assistance.',
      },
      {
        slug: 'creating-campaigns',
        title: 'Creating Campaigns',
        summary: 'Write your story, set a goal, upload documents, and submit for review.',
        tag: 'Campaign Owner',
        icon: 'megaphone',
        link_href: '',
        link_action: 'createCampaign',
        body: 'Click "Start a Campaign" from the navigation menu. You will need a compelling title, category, goal amount, deadline, and location.\n\nWrite an honest story explaining who you are helping and how funds will be used. Upload a cover photo and any verification documents (National ID, hospital letter, etc.).\n\nAfter submission, our team reviews your campaign within 24–48 hours. Emergency campaigns are prioritized. You will receive a notification when approved.\n\nOnce live, share your campaign link on WhatsApp, Facebook, and Telegram to reach donors in your network.',
      },
      {
        slug: 'making-donations',
        title: 'Making Donations',
        summary: 'Browse campaigns, choose an amount, and pay with ZAAD, eDahab, or bank.',
        tag: 'Donor',
        icon: 'heart',
        link_href: '',
        link_action: '',
        body: 'Find a campaign you want to support and click "Donate Now." Choose a preset amount or enter a custom one.\n\nSelect your payment method: ZAAD, eDahab, bank transfer, or card. For mobile wallets, enter your phone number and confirm with your PIN and OTP.\n\nGuest donors must provide name and email for a receipt. Logged-in users can toggle email and SMS notifications in Settings.\n\nAfter payment, download your invoice from the thank-you page. 100% of your donation goes to the campaign.',
      },
      {
        slug: 'payment-methods',
        title: 'Payment Methods',
        summary: 'Learn about ZAAD, eDahab, Premier Wallet, and bank transfer options.',
        tag: 'Payments',
        icon: 'credit',
        link_href: '',
        link_action: '',
        body: 'E-cawi supports the payment methods most used in East Africa:\n\n• ZAAD — Enter your number, confirm PIN, then OTP to complete payment.\n• eDahab — Same secure mobile wallet flow as ZAAD.\n• Bank transfer — Use the provided account details and enter your transfer reference.\n• Card — Pay securely via Stripe for international donors.\n\nAll payments are encrypted. You receive an email/SMS confirmation and can download a PDF receipt after donating.',
      },
      {
        slug: 'verification',
        title: 'Verification Process',
        summary: 'Understand how we review and verify campaigns for donor trust.',
        tag: 'Trust & Safety',
        icon: 'shield',
        link_href: '',
        link_action: '',
        body: 'Every campaign on E-cawi goes through admin review before donations open.\n\nWe check the story for clarity and authenticity, verify documents when provided, and flag suspicious activity. Verified campaigns display a badge on their page.\n\nMedical campaigns often require hospital letters and National ID. We may request additional information before approval.\n\nIf you see a campaign that looks fraudulent, use the Report button on the campaign page. Our team investigates every report.',
      },
      {
        slug: 'account-settings',
        title: 'Account Settings',
        summary: 'Update your profile, password, notification preferences, and more.',
        tag: 'Account',
        icon: 'cog',
        link_href: '',
        link_action: '',
        body: 'Go to Settings from the user menu to manage your account.\n\nUpdate your profile photo, name, phone, city, and bio. Change your password anytime for security.\n\nToggle email and SMS notifications for donation confirmations and campaign updates.\n\nIf you forgot your password, use "Forgot Password" on the login page to reset via email.',
      },
    ],
    blog: [
      {
        slug: 'crowdfunding-changing-east-africa',
        title: 'How Crowdfunding is Changing East Africa',
        excerpt: 'From medical emergencies to school rebuilds, discover how community fundraising is transforming lives across Hargeisa, Burao, Berbera, and beyond.',
        category: 'Impact',
        featured: true,
        read_time: '5 min read',
        published_at: '2026-03-01',
        cover_image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800&q=80&auto=format&fit=crop',
        content_paragraphs: [
          'Crowdfunding has emerged as a powerful tool for communities across East Africa. When traditional funding falls short, platforms like E-cawi enable neighbors, diaspora communities, and strangers to come together for a common cause.',
          'From emergency medical bills to school fees and mosque renovations, verified campaigns give donors confidence that their contributions reach real people with real needs.',
          "What makes East Africa's crowdfunding unique is the deep sense of community obligation — deeqqa and wadajir — that drives people to give even when they themselves have limited means.",
          'As E-cawi grows, we remain committed to verification, transparency, and local payment methods so every donation reaches those who need it most.',
        ],
      },
      {
        slug: 'successful-campaign-tips',
        title: '7 Tips for a Successful Campaign',
        excerpt: 'Learn proven strategies for writing compelling stories, setting realistic goals, and keeping donors engaged throughout your fundraiser.',
        category: 'Tips',
        featured: false,
        read_time: '4 min read',
        published_at: '2026-02-15',
        cover_image: 'https://images.unsplash.com/photo-1532629345422-7515f3d4bb93?w=800&q=80&auto=format&fit=crop',
        content_paragraphs: [
          'Start with a clear, honest story. Donors connect with real people — share who you are helping and why it matters now.',
          'Set a realistic goal backed by quotes or estimates when possible. Medical and education campaigns with documents tend to perform better.',
          'Add a strong cover photo and update your campaign weekly. Progress posts keep donors engaged and encourage sharing.',
          'Share on WhatsApp, Facebook, and Telegram. Most East Africa donations come through personal networks.',
          'Thank every donor publicly (unless anonymous) and post milestone updates at 25%, 50%, and 100% funded.',
        ],
      },
      {
        slug: 'meet-top-donors',
        title: 'Meet Our Top Donors of 2026',
        excerpt: 'Celebrating the generous individuals and families who have made the biggest impact in our community this year.',
        category: 'Community',
        featured: false,
        read_time: '3 min read',
        published_at: '2026-02-01',
        cover_image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&q=80&auto=format&fit=crop',
        content_paragraphs: [
          'Every month, E-cawi donors prove that compassion knows no bounds. From students giving small amounts from their allowance to business owners sponsoring entire campaigns, our community continues to inspire.',
          'Top donors often say the same thing: they give because someone they trust shared a campaign, and the verification badge gave them confidence.',
          'Thank you to everyone who has donated, shared a campaign, or simply spread the word about E-cawi.',
        ],
      },
      {
        slug: 'zaad-edahab-integration',
        title: 'Donating with ZAAD & eDahab: A Complete Guide',
        excerpt: "Step-by-step instructions for making secure mobile money donations on E-cawi using East Africa's most popular payment services.",
        category: 'News',
        featured: false,
        read_time: '6 min read',
        published_at: '2026-01-20',
        cover_image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80&auto=format&fit=crop',
        content_paragraphs: [
          'ZAAD and eDahab are the most widely used mobile money services in East Africa. E-cawi integrates both so you can donate in seconds from your phone.',
          'On the donate page, select your preferred wallet, enter your number, and confirm the OTP sent to your device. Your receipt is emailed instantly.',
          'If you encounter payment issues, contact support@e-cawi.so with your transaction reference.',
        ],
      },
    ],
    legal: {
      privacy: {
        page: 'privacy',
        last_updated: '2026-03-01',
        sections: [
          { id: 'introduction', title: 'Introduction', content: '<p>At E-cawi ("we," "us," or "our"), we are committed to protecting your privacy. This Privacy Policy describes how we handle personal information when you use our website, mobile services, and crowdfunding platform at e-cawi.so.</p><p>By using E-cawi, you agree to the collection and use of information in accordance with this policy.</p>' },
          { id: 'collect', title: 'Information We Collect', content: '<p>We collect information you provide directly to us, including:</p><ul><li><strong>Account data:</strong> name, email, phone number, password, city, and profile photo</li><li><strong>Campaign data:</strong> story, goal amount, documents, National ID, hospital letters</li><li><strong>Donation data:</strong> amount, payment method, optional message, and receipt details</li><li><strong>Communications:</strong> messages you send to our support team</li></ul><p>We also automatically collect usage data such as IP address, browser type, pages visited, and device information.</p>' },
          { id: 'use', title: 'How We Use Your Information', content: '<p>We use your information to:</p><ul><li>Process donations and send receipts</li><li>Review and verify campaigns</li><li>Send notifications about your account, campaigns, and donations</li><li>Improve platform security and prevent fraud</li><li>Respond to support requests</li><li>Comply with legal obligations</li></ul>' },
          { id: 'sharing', title: 'Information Sharing', content: '<p>We do not sell your personal information. We may share data with payment processors, service providers, and legal authorities when required by law.</p><p>Campaign information you choose to make public is visible to all platform visitors.</p>' },
          { id: 'security', title: 'Data Security', content: '<p>We implement industry-standard security measures including JWT authentication, HTTPS encryption, password hashing, and admin review workflows for campaign verification.</p>' },
          { id: 'cookies', title: 'Cookies & Tracking', content: '<p>We use essential cookies to keep you logged in and remember your theme preferences. We do not use third-party advertising cookies.</p>' },
          { id: 'rights', title: 'Your Rights', content: '<p>You may access, update, or request deletion of your personal information. Contact privacy@e-cawi.so to exercise these rights.</p>' },
          { id: 'contact', title: 'Contact Us', content: '<p>For privacy-related questions, contact privacy@e-cawi.so or visit our Help Center.</p>' },
        ],
      },
      terms: {
        page: 'terms',
        last_updated: '2026-03-01',
        sections: [
          { id: 'agreement', title: 'Agreement to Terms', content: '<p>Welcome to E-cawi. These Terms of Service govern your access to and use of the E-cawi crowdfunding platform, website, and related services.</p>' },
          { id: 'eligibility', title: 'Eligibility', content: '<p>To use E-cawi, you must be at least 18 years old (or have parental consent), provide accurate registration information, and comply with local fundraising regulations in East Africa.</p>' },
          { id: 'campaigns', title: 'Campaign Guidelines', content: '<p>All campaign owners must provide truthful descriptions, upload required documents, use funds for the stated purpose, and post regular updates. E-cawi may approve, reject, pause, or remove campaigns that violate these guidelines.</p>' },
          { id: 'donations', title: 'Donations & Payments', content: '<p>Donations made through E-cawi are generally final and non-refundable, except where a campaign is determined to be fraudulent following investigation.</p>' },
          { id: 'fees', title: 'Fees', content: '<p>E-cawi charges <strong>zero platform fees</strong>. 100% of donations go to the campaign. Payment providers may charge transaction fees independent of E-cawi.</p>' },
          { id: 'prohibited', title: 'Prohibited Conduct', content: '<p>Users may not create fake campaigns, impersonate others, use the platform for illegal activities, harass users, or attempt to circumvent security measures.</p>' },
          { id: 'termination', title: 'Account Termination', content: '<p>We may suspend or terminate accounts that violate these Terms. You may delete your account at any time through settings.</p>' },
          { id: 'liability', title: 'Limitation of Liability', content: '<p>E-cawi provides a platform connecting donors and campaign owners. We do not guarantee campaign outcomes or the accuracy of campaign claims.</p>' },
          { id: 'contact', title: 'Contact', content: '<p>Questions about these Terms? Contact legal@e-cawi.so or visit our Help Center.</p>' },
        ],
      },
    },
  },
}

export function serializeUser(user: StoredUser) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    first_name: user.first_name,
    last_name: user.last_name,
    full_name: `${user.first_name} ${user.last_name}`.trim() || user.email,
    avatar: user.avatar,
    bio: user.bio ?? '',
    phone: user.phone ?? '',
    role: user.role,
    status: user.status,
    is_verified: user.is_verified,
    email_verified: user.email_verified,
    city: user.city ?? '',
    zaad_number: user.zaad_number ?? '',
    edahab_number: user.edahab_number ?? '',
    bank_account: user.bank_account ?? '',
    sms_notifications: user.sms_notifications,
    email_notifications: user.email_notifications,
    has_password: user.has_password,
    created_at: user.created_at,
    updated_at: user.updated_at,
  }
}

export function serializeUserPublic(user: StoredUser, includeExtra = false) {
  const base = {
    id: user.id,
    full_name: `${user.first_name} ${user.last_name}`.trim() || user.email,
    avatar: user.avatar,
    city: user.city ?? '',
    is_verified: user.is_verified,
  }
  if (!includeExtra) return base
  return {
    ...base,
    bio: user.bio ?? '',
    created_at: user.created_at,
    campaign_count: store.campaigns.filter(c => c.owner_id === user.id && c.status === 'approved').length,
  }
}

function getDateTodayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

function computeCampaignDates(deadline: string) {
  const todayStr = getDateTodayStr()
  const todayMs = new Date(`${todayStr}T00:00:00Z`).getTime()
  const deadlineMs = new Date(`${deadline}T00:00:00Z`).getTime()
  const diffDays = Math.ceil((deadlineMs - todayMs) / 86400000)
  const graceEndMs = deadlineMs + 86400000
  const isExpired = todayMs > deadlineMs
  const isInGrace = todayMs > deadlineMs && todayMs <= graceEndMs
  const graceRemaining = isInGrace ? Math.max(0, Math.ceil((graceEndMs - todayMs) / 86400000)) : 0
  return {
    days_left: Math.max(0, diffDays),
    is_expired: isExpired,
    is_in_grace_period: isInGrace,
    grace_days_remaining: graceRemaining,
    is_publicly_visible_date: todayMs <= graceEndMs,
  }
}

export function serializeCampaign(campaign: StoredCampaign, viewerId?: number, detail = false) {
  const category = store.categories.find(c => c.id === campaign.category_id) ?? store.categories[0]
  const owner = store.users.find(u => u.id === campaign.owner_id) ?? store.users[1]
  const dateInfo = computeCampaignDates(campaign.deadline)
  const progress_percentage = campaign.goal_amount > 0
    ? Math.min(100, Math.round((campaign.raised_amount / campaign.goal_amount) * 100))
    : 0
  const remaining_amount = Math.max(0, campaign.goal_amount - campaign.raised_amount)

  const base = {
    id: campaign.id,
    title: campaign.title,
    slug: campaign.slug,
    description: campaign.description,
    category,
    owner: serializeUserPublic(owner, detail),
    goal_amount: campaign.goal_amount,
    raised_amount: campaign.raised_amount,
    remaining_amount,
    progress_percentage,
    deadline: campaign.deadline,
    days_left: dateInfo.days_left,
    location: campaign.location,
    city: campaign.city,
    cover_image: campaign.cover_image,
    status: campaign.status,
    is_verified: campaign.is_verified,
    is_emergency: campaign.is_emergency,
    is_featured: campaign.is_featured,
    donor_count: campaign.donor_count,
    created_at: campaign.created_at,
    is_favorited: viewerId ? store.favorites.has(`${viewerId}:${campaign.id}`) : false,
    is_expired: dateInfo.is_expired,
    is_in_grace_period: dateInfo.is_in_grace_period,
    grace_days_remaining: dateInfo.grace_days_remaining,
  }

  if (!detail) return base

  return {
    ...base,
    story: campaign.story,
    gallery: campaign.gallery,
    documents: campaign.documents,
    updates: campaign.updates,
    comments: campaign.comments.map(c => {
      const commentUser = store.users.find(u => u.id === c.user_id) ?? store.users[0]
      return {
        id: c.id,
        user: serializeUserPublic(commentUser),
        content: c.content,
        created_at: c.created_at,
      }
    }),
    phone_number: campaign.phone_number,
    zaad_number: campaign.zaad_number,
    edahab_number: campaign.edahab_number,
    bank_account: campaign.bank_account,
    national_id: campaign.national_id,
    hospital_letter: campaign.hospital_letter,
    view_count: campaign.view_count,
    updated_at: campaign.updated_at,
  }
}

export function serializePayment(p: StoredPayment) {
  const providerDisplayMap: Record<string, string> = {
    stripe: 'Stripe Card',
    zaad: 'ZAAD',
    edahab: 'eDahab',
    bank: 'Bank Transfer',
  }
  const statusDisplayMap: Record<string, string> = {
    pending: 'Pending',
    processing: 'Processing',
    paid: 'Paid',
    failed: 'Failed',
    cancelled: 'Cancelled',
    refunded: 'Refunded',
    expired: 'Expired',
  }
  return {
    id: p.id,
    reference: p.reference,
    provider: p.provider,
    provider_display: providerDisplayMap[p.provider] ?? p.provider,
    transaction_id: p.transaction_id,
    amount: p.amount,
    currency: p.currency,
    status: p.status,
    status_display: statusDisplayMap[p.status] ?? p.status,
    phone_number: p.phone_number,
    email: p.email,
    metadata: p.metadata,
    created_at: p.created_at,
    updated_at: p.updated_at,
    paid_at: p.paid_at,
  }
}

export function serializeDonation(d: StoredDonation) {
  const campaign = store.campaigns.find(c => c.id === d.campaign_id)
  const donor = d.donor_id ? store.users.find(u => u.id === d.donor_id) : undefined
  return {
    id: d.id,
    campaign: campaign ? serializeCampaign(campaign) : null,
    donor: donor && !d.is_anonymous ? serializeUserPublic(donor) : undefined,
    donor_display_name: d.is_anonymous ? 'Anonymous' : d.donor_name,
    amount: d.amount,
    payment_method: d.payment_method,
    status: d.status,
    is_anonymous: d.is_anonymous,
    message: d.message,
    receipt_number: d.receipt_number,
    created_at: d.created_at,
  }
}

export function createCompletedOrPendingCheckout(params: {
  campaignId: number
  amount: number
  provider: 'stripe' | 'zaad' | 'edahab' | 'bank'
  customerName: string
  customerEmail: string
  customerPhone?: string
  isAnonymous?: boolean
  message?: string
  transferReference?: string
  userId?: number
  markPaidImmediately?: boolean
}) {
  const campaign = store.campaigns.find(c => c.id === params.campaignId && c.status === 'approved')
  if (!campaign) {
    throw new Error('Campaign not found or not approved')
  }
  const nowIso = new Date().toISOString()
  const donationId = `don-${crypto.randomUUID().slice(0, 8)}`
  const paymentId = `pay-${crypto.randomUUID().slice(0, 8)}`
  const receiptNumber = `CAW-${new Date().getFullYear()}-${String(store.donations.length + 1).padStart(4, '0')}`
  const reference = `PAY-${crypto.randomBytes(4).toString('hex').toUpperCase()}`
  const txId = `${params.provider.toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`

  const isPaid = Boolean(params.markPaidImmediately)
  const donation: StoredDonation = {
    id: donationId,
    campaign_id: campaign.id,
    donor_id: params.userId,
    donor_name: params.customerName || 'Guest Donor',
    donor_email: params.customerEmail || 'guest@e-cawi.so',
    donor_phone: params.customerPhone,
    amount: params.amount,
    payment_method: params.provider,
    status: isPaid ? 'completed' : 'pending',
    is_anonymous: Boolean(params.isAnonymous),
    message: params.message ?? '',
    receipt_number: receiptNumber,
    transaction_ref: params.transferReference || txId,
    paid_at: isPaid ? nowIso : undefined,
    created_at: nowIso,
  }

  const payment: StoredPayment = {
    id: paymentId,
    reference,
    user_id: params.userId,
    donation_id: donationId,
    campaign_id: campaign.id,
    provider: params.provider,
    transaction_id: txId,
    amount: params.amount,
    currency: 'USD',
    status: isPaid ? 'paid' : 'processing',
    phone_number: params.customerPhone,
    email: params.customerEmail,
    metadata: {
      campaign_id: campaign.id,
      campaign_title: campaign.title,
      transfer_reference: params.transferReference ?? '',
    },
    created_at: nowIso,
    updated_at: nowIso,
    paid_at: isPaid ? nowIso : undefined,
  }

  store.donations.unshift(donation)
  store.payments.unshift(payment)

  if (isPaid) {
    campaign.raised_amount += params.amount
    campaign.donor_count += 1
    campaign.updated_at = nowIso
    store.notifications.unshift({
      id: store.nextNotificationId++,
      user_id: campaign.owner_id,
      title: 'New Donation Received',
      message: `${params.isAnonymous ? 'Anonymous' : donation.donor_name} donated $${params.amount} to "${campaign.title}".`,
      type: 'donation',
      is_read: false,
      link: `/campaigns/${campaign.slug}`,
      created_at: nowIso,
    })
  }

  return { donation, payment, campaign }
}

export function completePaymentByReference(reference: string) {
  const payment = store.payments.find(p => p.reference === reference)
  if (!payment) return null
  if (payment.status === 'paid') return payment

  const nowIso = new Date().toISOString()
  payment.status = 'paid'
  payment.paid_at = nowIso
  payment.updated_at = nowIso

  const donation = store.donations.find(d => d.id === payment.donation_id)
  if (donation && donation.status !== 'completed') {
    donation.status = 'completed'
    donation.paid_at = nowIso
    const campaign = store.campaigns.find(c => c.id === donation.campaign_id)
    if (campaign) {
      campaign.raised_amount += donation.amount
      campaign.donor_count += 1
      campaign.updated_at = nowIso
      store.notifications.unshift({
        id: store.nextNotificationId++,
        user_id: campaign.owner_id,
        title: 'New Donation Received',
        message: `${donation.is_anonymous ? 'Anonymous' : donation.donor_name} donated $${donation.amount} to "${campaign.title}".`,
        type: 'donation',
        is_read: false,
        link: `/campaigns/${campaign.slug}`,
        created_at: nowIso,
      })
    }
  }
  return payment
}
