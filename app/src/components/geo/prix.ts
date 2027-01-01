import type { Prix } from './Accueil'

/** Les prix des sites viennent du back-office. */
export const prixSites = (o: { slug: string; prix: string }[]): Prix => { const p = (s: string) => o.find(x => x.slug === s)?.prix ?? ''; return { vitrine: p('site-vitrine'), catalogue: p('site-catalogue'), ecommerce: p('site-ecommerce') } }
