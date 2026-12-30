import 'server-only'
// Accès au guide acheté. La preuve d'achat est la commande Stripe elle-même :
// pas de compte à créer, pas de mot de passe. Un remboursement ferme l'accès.
import { gunzipSync } from 'node:zlib'
import Stripe from 'stripe'
import { dechiffrer } from '@/lib/dossier'
import { GUIDE_CHIFFRE } from '@/data/guide-fiche-chatgpt-chiffre'

export const OFFRE_GUIDE = 'guide-fiche-chatgpt'
export const lienGuide = (origine: string, commande: string, telecharger = false) =>
  `${origine}/guide/fiche-chatgpt?commande=${encodeURIComponent(commande)}${telecharger ? '&telecharger=1' : ''}`

export type Acces = { etat: 'ouvert'; email: string; site: string } | { etat: 'attente' | 'refuse' }

export async function verifierCommande(commande: string | null | undefined): Promise<Acces> {
  if (!commande || !/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(commande)) return { etat: 'refuse' }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  let s: Stripe.Checkout.Session
  try {
    s = await stripe.checkout.sessions.retrieve(commande, { expand: ['payment_intent.latest_charge'] })
  } catch (err) {
    if (err instanceof Stripe.errors.StripeInvalidRequestError) return { etat: 'refuse' }
    throw err
  }
  if (s.metadata?.service !== OFFRE_GUIDE) return { etat: 'refuse' }
  if (s.payment_status === 'unpaid') return { etat: s.status === 'complete' ? 'attente' : 'refuse' }
  const pi = typeof s.payment_intent === 'object' ? s.payment_intent : null
  const debit = pi && typeof pi.latest_charge === 'object' ? pi.latest_charge : null
  if (debit?.refunded) return { etat: 'refuse' }
  return { etat: 'ouvert', email: s.customer_details?.email ?? '', site: s.metadata?.site ?? '' }
}

let page: string | null = null
/** Le guide, avec le site de l'acheteur déjà rempli et son email en bas de page. */
export function guidePour(a: { email: string; site: string }): string {
  page ??= gunzipSync(dechiffrer(GUIDE_CHIFFRE)).toString('utf8')
  const pre = JSON.stringify({ site: a.site, email: a.email }).replace(/</g, '\\u003c')
  return page.replace('/*PRE*/', () => `window.PRE=${pre}`)
}
