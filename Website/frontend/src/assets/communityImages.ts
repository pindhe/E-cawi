import togetherHeart from '@/assets/images/0b6e44e3818b677da338d8457564d7a4.jpg'
import unityHands from '@/assets/images/b902c6f227c1db0b15f1c90d56502b05.jpg'
import strongerTogether from '@/assets/images/14c45f77225500dbddf329ed05df5206.jpg'
import communitySlide from '@/assets/images/6c8aef8c8a6ec56e8bb6a59f828bb107.jpg'
import marketingHeroBg from '@/assets/images/8c9541889745b1ef2023a846bec4566c.jpg'
import heroCommunityImpact from '@/assets/images/hero_community_impact_1797076727956.jpg'
import heroSchoolHope from '@/assets/images/hero_school_hope_1797076727541.jpg'

export interface CommunityBgSlide {
  url: string
  alt: string
  caption?: string
}

export const COMMUNITY_BG_SLIDES: CommunityBgSlide[] = [
  {
    url: heroCommunityImpact,
    alt: 'Doctors and community leaders supporting families at Hargeisa Community Health Center',
    caption: 'Medical & family relief across Hargeisa',
  },
  {
    url: heroSchoolHope,
    alt: 'Primary school students smiling inside a newly rebuilt classroom',
    caption: 'Rebuilding classrooms and community schools',
  },
  { url: unityHands, alt: 'Community solidarity and support' },
  { url: strongerTogether, alt: 'Stronger together for local causes' },
]

export const HERO_FEATURE_IMAGE = heroCommunityImpact
export const HERO_EDUCATION_IMAGE = heroSchoolHope
export const COMMUNITY_BG_PRIMARY = togetherHeart

/** Hero background for About, FAQ, Help, Blog, Privacy, Terms, Contact */
export const MARKETING_HERO_BG = marketingHeroBg

/** Category / campaign fallback images */
export const CATEGORY_HERO_IMAGES: Record<string, string> = {
  medical: heroCommunityImpact,
  education: heroSchoolHope,
  emergency: strongerTogether,
  family: togetherHeart,
  mosque: unityHands,
  business: strongerTogether,
  orphan: heroSchoolHope,
  community: communitySlide,
}

export const DEFAULT_CAMPAIGN_HERO = communitySlide
