import { useEffect } from 'react'

interface SEOHeadProps {
  title?: string
  description?: string
  image?: string
  url?: string
}

function upsertMeta(name: string, content: string, property = false) {
  const attr = property ? 'property' : 'name'
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.content = content
}

export default function SEOHead({
  title = 'ilacaawi - East Africa Crowdfunding',
  description = 'East Africa\'s trusted crowdfunding platform. Support medical, education, emergency, and community causes.',
  image = '/og-image.png',
  url = 'https://caawi.so',
}: SEOHeadProps) {
  const fullTitle = title.includes('ilacaawi') ? title : `${title} | ilacaawi`

  useEffect(() => {
    document.title = fullTitle
    upsertMeta('description', description)
    upsertMeta('og:title', fullTitle, true)
    upsertMeta('og:description', description, true)
    upsertMeta('og:image', image, true)
    upsertMeta('og:url', url, true)
    upsertMeta('og:type', 'website', true)
    upsertMeta('twitter:card', 'summary_large_image')
    upsertMeta('twitter:title', fullTitle)
    upsertMeta('twitter:description', description)
    upsertMeta('twitter:image', image)

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url
  }, [fullTitle, description, image, url])

  return null
}
