import 'server-only'
// Accès aux guides achetés. La preuve d'achat est la commande Stripe elle-même :
// pas de compte à créer, pas de mot de passe. Un remboursement ferme l'accès.
import { gunzipSync } from 'node:zlib'
import Stripe from 'stripe'
import { dechiffrer } from '@/lib/dossier'

export const OFFRE_GUIDE = 'guide-fiche-chatgpt'
export const OFFRE_PACK = 'pack-guides'

/** Un guide par adresse : /guide/<cle>. Pas de « ads » ni « publicite » dans l'adresse : les bloqueurs la refusent. Les pages chiffrées ne sont chargées qu'à l'ouverture. */
export const GUIDES = {
  'fiche-chatgpt': { offre: OFFRE_GUIDE, nom: 'Fiche ChatGPT', logo: 'chatgpt', ou: 'Ouvrez-le avec le navigateur où vous utilisez ChatGPT.', page: () => import('@/data/guide-fiche-chatgpt-chiffre') },
  'fiche-google': { offre: 'guide-fiche-google', nom: 'Fiche Google avec Gemini', logo: 'google', ou: 'Ouvrez-le avec le navigateur où vous utilisez votre compte Google.', page: () => import('@/data/guide-fiche-google-chiffre') },
  'campagne-google': { offre: 'guide-google-ads', nom: 'Google Ads avec Gemini', logo: 'google', ou: 'Ouvrez-le avec le navigateur où vous utilisez votre compte Google.', page: () => import('@/data/guide-google-ads-chiffre') },
  'campagne-chatgpt': { offre: 'guide-publicite-chatgpt', nom: 'Publicité dans ChatGPT', logo: 'chatgpt', ou: 'Ouvrez-le avec le navigateur où vous utilisez ChatGPT.', page: () => import('@/data/guide-publicite-chatgpt-chiffre') },
} as const
export type CleGuide = keyof typeof GUIDES
export const estGuide = (cle: string): cle is CleGuide => Object.hasOwn(GUIDES, cle)

/** Les guides compris dans une offre : un seul, les quatre pour le pack, aucun pour le reste. */
export function guidesDe(offre: string | null | undefined): CleGuide[] {
  const cles = Object.keys(GUIDES) as CleGuide[]
  return offre === OFFRE_PACK ? cles : cles.filter(c => GUIDES[c].offre === offre)
}

export const lienGuide = (origine: string, commande: string, telecharger = false, cle: CleGuide = 'fiche-chatgpt') =>
  `${origine}/guide/${cle}?commande=${encodeURIComponent(commande)}${telecharger ? '&telecharger=1' : ''}`

export type Acces = { etat: 'ouvert'; email: string; site: string; offre: string; guides: CleGuide[] } | { etat: 'attente' | 'refuse' }

/** Avec une clé, vérifie aussi que la commande comprend ce guide. */
export async function verifierCommande(commande: string | null | undefined, cle?: CleGuide): Promise<Acces> {
  if (!commande || !/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(commande)) return { etat: 'refuse' }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  let s: Stripe.Checkout.Session
  try {
    s = await stripe.checkout.sessions.retrieve(commande, { expand: ['payment_intent.latest_charge'] })
  } catch (err) {
    if (err instanceof Stripe.errors.StripeInvalidRequestError) return { etat: 'refuse' }
    throw err
  }
  const offre = s.metadata?.service ?? ''
  const guides = guidesDe(offre)
  if (!guides.length || (cle && !guides.includes(cle))) return { etat: 'refuse' }
  if (s.payment_status === 'unpaid') return { etat: s.status === 'complete' ? 'attente' : 'refuse' }
  const pi = typeof s.payment_intent === 'object' ? s.payment_intent : null
  const debit = pi && typeof pi.latest_charge === 'object' ? pi.latest_charge : null
  if (debit?.refunded) return { etat: 'refuse' }
  return { etat: 'ouvert', email: s.customer_details?.email ?? '', site: s.metadata?.site ?? '', offre, guides }
}

const pages = new Map<CleGuide, string>()
/** Le guide, avec le site de l'acheteur déjà rempli et son email en bas de page. */
export async function guidePour(cle: CleGuide, a: { email: string; site: string }): Promise<string> {
  let page = pages.get(cle)
  if (!page) { page = gunzipSync(dechiffrer((await GUIDES[cle].page()).GUIDE_CHIFFRE)).toString('utf8'); pages.set(cle, page) }
  const pre = JSON.stringify({ site: a.site, email: a.email }).replace(/</g, '\\u003c')
  return page.replace('/*PRE*/', () => `window.PRE=${pre}`)
}
