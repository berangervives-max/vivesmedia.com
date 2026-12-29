import 'server-only'
import crypto from 'crypto'
import { SITE } from '@/lib/email-gabarit'

// Lien de désinscription signé : l'adresse est scellée, personne ne peut désinscrire quelqu'un d'autre.
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.CRON_SECRET || ''
const signer = (p: string) => crypto.createHmac('sha256', SECRET).update(`desinscription:${p}`).digest('base64url')

export function lienDesinscription(email: string) {
  const p = Buffer.from(email.trim().toLowerCase()).toString('base64url')
  const jeton = `${p}.${signer(p)}`
  return { page: `${SITE}/desinscription?j=${jeton}`, unClic: `${SITE}/api/newsletter/desinscription?j=${jeton}` }
}

export function lireJeton(jeton: unknown): string | null {
  const [p, s] = String(jeton ?? '').split('.')
  if (!SECRET || !p || !s) return null
  const a = Buffer.from(s), b = Buffer.from(signer(p))
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? Buffer.from(p, 'base64url').toString() : null
}

/** En-têtes que Gmail et Yahoo lisent pour afficher leur propre bouton « Se désabonner ». */
export const entetesDesinscription = (email: string) => ({
  'List-Unsubscribe': `<${lienDesinscription(email).unClic}>`,
  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
})
