type ClassValue = string | number | boolean | undefined | null | ClassValue[]



export function cn(...inputs: ClassValue[]): string {

  return inputs.flat().filter((x) => typeof x === 'string' && x.length > 0).join(' ')

}



export function formatCurrency(amount: number, currency = 'USD', locale = 'en-US'): string {

  return new Intl.NumberFormat(locale, {

    style: 'currency',

    currency,

    minimumFractionDigits: 0,

    maximumFractionDigits: 0,

  }).format(amount)

}



export function formatDate(date: string | Date, locale = 'en-US', options?: Intl.DateTimeFormatOptions): string {

  return new Intl.DateTimeFormat(locale, {

    year: 'numeric',

    month: 'long',

    day: 'numeric',

    ...options,

  }).format(typeof date === 'string' ? new Date(date) : date)

}



export function formatRelativeTime(date: string | Date): string {

  const diffDays = Math.floor((Date.now() - new Date(date).getTime()) / 86400000)

  if (diffDays === 0) return 'Today'

  if (diffDays === 1) return 'Yesterday'

  if (diffDays < 7) return `${diffDays} days ago`

  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`

  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`

  return `${Math.floor(diffDays / 365)} years ago`

}



export function calculateProgress(raised: number, goal: number): number {

  if (goal <= 0) return 0

  return Math.min(Math.round((raised / goal) * 100), 100)

}



export function truncateText(text: string, maxLength: number): string {

  if (text.length <= maxLength) return text

  return text.slice(0, maxLength).trim() + '...'

}



export function getInitials(firstName: string, lastName: string): string {

  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()

}



export function slugify(text: string): string {

  return text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '')

}



export function getImageUrl(path?: string): string {

  if (!path) return togetherHeart

  if (path.startsWith('http')) return path

  return path.startsWith('/') ? path : `/media/${path}`

}



import togetherHeart from '@/assets/images/e893f5e1f16a29a258062e76d85f8615.jpg'
import unityHands from '@/assets/images/b902c6f227c1db0b15f1c90d56502b05.jpg'
import strongerTogether from '@/assets/images/14c45f77225500dbddf329ed05df5206.jpg'

const categoryHeroImages: Record<string, string> = {
  medical: unityHands,
  education: togetherHeart,
  emergency: strongerTogether,
  family: togetherHeart,
  mosque: unityHands,
  business: strongerTogether,
  orphan: togetherHeart,
  community: unityHands,
}



export function getCampaignHeroImage(campaign: { cover_image?: string; category?: { slug: string } }): string {
  if (campaign.cover_image) return getImageUrl(campaign.cover_image)
  const slug = campaign.category?.slug
  if (slug && categoryHeroImages[slug]) return categoryHeroImages[slug]
  return categoryHeroImages.community
}



export function formatCompactStat(value: number, type: 'number' | 'currency' = 'number'): string {
  if (type === 'currency') {
    if (value >= 1_000_000) {
      const millions = value / 1_000_000
      return `$${millions >= 10 ? Math.floor(millions) : millions.toFixed(1).replace(/\.0$/, '')}M+`
    }
    if (value >= 1_000) return `$${Math.floor(value / 1_000)}K+`
    return formatCurrency(value)
  }
  if (value >= 1_000) return `${Math.floor(value / 1_000)}K+`
  return `${value}+`
}



const categoryColors: Record<string, string> = {

  medical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',

  education: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',

  emergency: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',

  family: 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400',

  mosque: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',

  business: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',

  orphan: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',

  community: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',

}



export function getCategoryColor(slug: string): string {

  return categoryColors[slug] ?? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'

}



export function getDaysLeft(endDate: string): number {

  return Math.max(0, Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000))

}



export function getUserName(user: { first_name: string; last_name: string }): string {

  return `${user.first_name} ${user.last_name}`.trim()

}



export function shareCampaign(title: string, slug: string) {
  const url = `${window.location.origin}/campaigns/${slug}`
  if (navigator.share) {
    navigator.share({ title, url })
  } else {
    navigator.clipboard.writeText(url)
  }
}

export async function copyCampaignLink(slug: string): Promise<void> {

  const url = `${window.location.origin}/campaigns/${slug}`

  await navigator.clipboard.writeText(url)

}


