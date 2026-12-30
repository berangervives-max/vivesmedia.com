// Catalogue des offres ACHETABLES en self-service (Stripe Checkout).
// Source de vérité côté serveur : le client ne peut pas falsifier le prix.
// Les projets sur-mesure (sites, CRM, catalogue) restent en DEVIS (pas ici).

export type BuyableOffer = {
  slug: string
  name: string
  amountCents: number
  mode: 'payment' | 'subscription' // paiement unique vs abonnement mensuel
  page?: string // page de vente, si elle n’est pas /services/<slug>
  retiree?: boolean // plus vendue, mais reconnue pour les commandes déjà passées
}

export const CHECKOUT_CATALOG: Record<string, BuyableOffer> = {
  diagnostic: {
    slug: 'diagnostic',
    name: 'Diagnostic — vivesmedia.com',
    amountCents: 49000,
    mode: 'payment',
  },
  maintenance: {
    slug: 'maintenance',
    name: 'Maintenance mensuelle — vivesmedia.com',
    amountCents: 5500,
    mode: 'subscription',
  },
  seo: {
    slug: 'seo',
    name: 'Suivi Google et IA — vivesmedia.com',
    amountCents: 49000,
    mode: 'subscription',
  },
  'visibilite-ia': {
    slug: 'visibilite-ia',
    name: 'Visibilité IA (AEO/GEO) — vivesmedia.com',
    amountCents: 49000,
    mode: 'subscription',
    retiree: true,
  },
  'video-contenu-ia': {
    slug: 'video-contenu-ia',
    name: 'Vidéo & Contenu IA — vivesmedia.com',
    amountCents: 49000,
    mode: 'subscription',
    retiree: true,
  },
  'guide-fiche-chatgpt': {
    slug: 'guide-fiche-chatgpt',
    name: 'Guide « Votre fiche dans ChatGPT » — vivesmedia.com',
    amountCents: 4900,
    mode: 'payment',
    page: '/services/fiche-chatgpt',
  },
  'fiche-chatgpt': {
    slug: 'fiche-chatgpt',
    name: 'Fiche ChatGPT mise en place — vivesmedia.com',
    amountCents: 29000,
    mode: 'payment',
  },
  'formation-ia': {
    slug: 'formation-ia',
    name: 'Formation IA (session individuelle 2h) — vivesmedia.com',
    amountCents: 29000,
    mode: 'payment',
  },
}

/** Offre en vente aujourd’hui. */
export function getBuyableOffer(slug: string): BuyableOffer | null {
  const o = CHECKOUT_CATALOG[slug]
  return o && !o.retiree ? o : null
}

/** Offre déjà vendue un jour, retirée ou non : pour reconnaître un paiement reçu. */
export function getKnownOffer(slug: string): BuyableOffer | null {
  return CHECKOUT_CATALOG[slug] ?? null
}

export function isBuyable(slug: string): boolean {
  return getBuyableOffer(slug) !== null
}
