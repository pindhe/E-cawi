import togetherHeart from '@/assets/images/e893f5e1f16a29a258062e76d85f8615.jpg'
import unityHands from '@/assets/images/b902c6f227c1db0b15f1c90d56502b05.jpg'
import strongerTogether from '@/assets/images/14c45f77225500dbddf329ed05df5206.jpg'

export interface CommunityBgSlide {
  url: string
  alt: string
}

export const COMMUNITY_BG_SLIDES: CommunityBgSlide[] = [
  { url: togetherHeart, alt: 'Together we can do great things' },
  { url: unityHands, alt: 'Alone we can do so little; together we can do much' },
  { url: strongerTogether, alt: 'Stronger together' },
]

export const COMMUNITY_BG_PRIMARY = togetherHeart
