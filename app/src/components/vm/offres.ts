import type { Offre } from '@/components/home/PrixSection'
import { creationFormules } from '@/data/tarifs-data'
import { getLivePrices, applyLivePrices } from '@/lib/services-live'

const OFFRES: Omit<Offre, 'prix'>[] = [
  { slug: 'site-vitrine', titre: 'Site vitrine', pour: 'Présenter votre activité et recevoir des demandes', mois: '89 €/mois', acompte: '490 €', inclus: ['5 pages sur mesure', 'Référencement local', 'Hébergement offert la première année', 'Formation à la prise en main'] },
  { slug: 'site-catalogue', titre: 'Site catalogue', pour: 'Montrer toute une gamme, sans vente en ligne', mois: '119 €/mois', acompte: '640 €', inclus: ['Jusqu’à 250 produits', 'Recherche par filtres', 'Fiches techniques en PDF', 'Demande de devis par produit'] },
  { slug: 'site-ecommerce', titre: 'Site e-commerce', pour: 'Vendre et encaisser en ligne', mois: '149 €/mois', acompte: '790 €', inclus: ['Paiement par carte et PayPal', 'Jusqu’à 50 produits', 'Stocks et commandes', '6 mois d’assistance'] },
]

/** Les prix suivent le catalogue du back-office, avec les valeurs de tarifs-data en secours. */
export async function getOffres(): Promise<Offre[]> {
  const formules = applyLivePrices(creationFormules, await getLivePrices())
  return OFFRES.map(o => ({ ...o, prix: (formules.find(f => f.slug === o.slug)?.price ?? '').replace(/\s*€/, '\u00a0€') }))
}
