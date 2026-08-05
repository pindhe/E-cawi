import togetherHeart from '@/assets/images/0b6e44e3818b677da338d8457564d7a4.jpg'
import unityHands from '@/assets/images/b902c6f227c1db0b15f1c90d56502b05.jpg'
import strongerTogether from '@/assets/images/14c45f77225500dbddf329ed05df5206.jpg'
import communitySlide from '@/assets/images/6c8aef8c8a6ec56e8bb6a59f828bb107.jpg'
import marketingHeroBg from '@/assets/images/8c9541889745b1ef2023a846bec4566c.jpg'

export interface CommunityBgSlide {
  url: string
  alt: string
}

export const COMMUNITY_BG_SLIDES: CommunityBgSlide[] = [
  { url: togetherHeart, alt: 'Together we can do great things' },
  { url: unityHands, alt: 'Alone we can do so little; together we can do much' },
  { url: strongerTogether, alt: 'Stronger together' },
  { url: communitySlide, alt: 'Community support and giving' },
]

export const COMMUNITY_BG_PRIMARY = togetherHeart

/** Hero background for About, FAQ, Help, Blog, Privacy, Terms, Contact */
export const MARKETING_HERO_BG = marketingHeroBg

/** Category / campaign fallback images */
export const CATEGORY_HERO_IMAGES: Record<string, string> = {
  medical: unityHands,
  education: togetherHeart,
  emergency: strongerTogether,
  family: togetherHeart,
  mosque: unityHands,
  business: strongerTogether,
  orphan: togetherHeart,
  community: communitySlide,
}

export const DEFAULT_CAMPAIGN_HERO = communitySlide
