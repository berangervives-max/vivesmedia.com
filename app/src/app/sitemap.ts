import { MetadataRoute } from 'next'
import { articlesService } from '@/services/supabase.service'
import { getProjets } from '@/lib/projets-live'
import { CITY_SLUGS } from '@/lib/cities-data'
import { SERVICES_DATA } from '@/data/services-data'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = 'https://vivesmedia.com'
  const now = new Date()

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/services`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/freelance-web-vaucluse`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/services/guides`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/services/fiche-chatgpt`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/tarifs`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/realisations`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/methode`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/resultats`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${base}/a-propos`, lastModified: now, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/mentions-legales`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/cgv`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/divulgation`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${base}/politique-confidentialite`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]

  const cityPages: MetadataRoute.Sitemap = CITY_SLUGS.map(slug => ({
    url: `${base}/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }))

  const servicePages: MetadataRoute.Sitemap = SERVICES_DATA.map(({ slug }) => ({
    url: `${base}/services/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }))

  let articlePages: MetadataRoute.Sitemap = []
  try {
    const articles = await articlesService.getPublished(100)
    articlePages = articles.map(a => ({
      url: `${base}/blog/${a.slug}`,
      lastModified: new Date(a.updated_at),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))
  } catch {}

  // Pages détail des réalisations (statiques + back-office)
  const realisationPages: MetadataRoute.Sitemap = (await getProjets()).map(({ slug }) => ({
    url: `${base}/realisations/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [...staticPages, ...servicePages, ...cityPages, ...articlePages, ...realisationPages]
}
