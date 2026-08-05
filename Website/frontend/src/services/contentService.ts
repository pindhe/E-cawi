import api from '@/lib/api'
import type {
  BlogPostDetail,
  BlogPostSummary,
  ContactFormData,
  FAQCategory,
  HelpArticle,
  HelpArticleSummary,
  LegalPage,
  SiteSettings,
} from '@/types'

export async function getSiteSettings(): Promise<SiteSettings> {
  const { data } = await api.get<SiteSettings>('/content/settings/')
  return data
}

export async function getFAQ(): Promise<FAQCategory[]> {
  const { data } = await api.get<FAQCategory[]>('/content/faq/')
  return data
}

export async function getHelpArticles(): Promise<HelpArticleSummary[]> {
  const { data } = await api.get<HelpArticleSummary[]>('/content/help/')
  return data
}

export async function getHelpArticle(slug: string): Promise<HelpArticle> {
  const { data } = await api.get<HelpArticle>(`/content/help/${slug}/`)
  return data
}

export async function getBlogPosts(category?: string): Promise<BlogPostSummary[]> {
  const params = category && category !== 'All' ? { category } : undefined
  const { data } = await api.get<BlogPostSummary[]>('/content/blog/', { params })
  return data
}

export async function getBlogPost(slug: string): Promise<BlogPostDetail> {
  const { data } = await api.get<BlogPostDetail>(`/content/blog/${slug}/`)
  return data
}

export async function getLegalPage(page: 'privacy' | 'terms'): Promise<LegalPage> {
  const { data } = await api.get<LegalPage>(`/content/legal/${page}/`)
  return data
}

export async function submitContact(form: ContactFormData): Promise<{ message: string }> {
  const { data } = await api.post<{ message: string }>('/content/contact/', form)
  return data
}
