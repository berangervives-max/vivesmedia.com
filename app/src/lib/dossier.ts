import 'server-only'
// Dossier détaillé du portfolio, lisible seulement après signature d'un engagement
// de confidentialité. Le dépôt étant public, le contenu n'y figure que CHIFFRÉ
// (src/data/dossier-chiffre.ts). La clé privée n'est jamais écrite : elle est
// dérivée, côté serveur, de SUPABASE_SERVICE_ROLE_KEY. Si cette clé change, il faut
// rechiffrer le dossier avec la nouvelle clé publique (/portfolio/dossier/cle).
import {
  createDecipheriv, createHash, createHmac, createPrivateKey, createPublicKey,
  diffieHellman, hkdfSync, randomUUID, timingSafeEqual,
} from 'node:crypto'
import { createAdminSupabase } from '@/lib/supabase-admin'
import { DOSSIER_CHIFFRE } from '@/data/dossier-chiffre'

export const COOKIE = 'pf_dossier'
export const DUREE_JOURS = 7
const BUCKET = 'portfolio-signatures'

function derive(usage: string): Buffer {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!secret) throw new Error('Clé serveur absente')
  return createHmac('sha256', secret).update(`portfolio-dossier:${usage}:v1`).digest()
}

function clePrivee() {
  // En-tête PKCS#8 d'une clé X25519, suivi des 32 octets dérivés.
  const der = Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), derive('x25519')])
  return createPrivateKey({ key: der, format: 'der', type: 'pkcs8' })
}

export function clePublique(): string {
  return createPublicKey(clePrivee()).export({ format: 'der', type: 'spki' }).toString('base64')
}

/** Format : clé éphémère (44) | iv (12) | tag (16) | données. */
export function ouvrirDossier(): string {
  const b = Buffer.from(DOSSIER_CHIFFRE, 'base64')
  const eph = b.subarray(0, 44)
  const partage = diffieHellman({
    privateKey: clePrivee(),
    publicKey: createPublicKey({ key: eph, format: 'der', type: 'spki' }),
  })
  const cle = Buffer.from(hkdfSync('sha256', partage, eph, 'portfolio-dossier', 32))
  const d = createDecipheriv('aes-256-gcm', cle, b.subarray(44, 56))
  d.setAuthTag(b.subarray(56, 72))
  return Buffer.concat([d.update(b.subarray(72)), d.final()]).toString('utf8')
}

export type Visiteur = { nom: string; entreprise: string; date: string }

export function creerJeton(v: Visiteur): string {
  const corps = Buffer.from(JSON.stringify(v)).toString('base64url')
  return `${corps}.${createHmac('sha256', derive('cookie')).update(corps).digest('base64url')}`
}

export function lireJeton(jeton?: string): Visiteur | null {
  const [corps, sig] = (jeton || '').split('.')
  if (!corps || !sig) return null
  const attendu = createHmac('sha256', derive('cookie')).update(corps).digest()
  const recu = Buffer.from(sig, 'base64url')
  if (recu.length !== attendu.length || !timingSafeEqual(recu, attendu)) return null
  try {
    const v = JSON.parse(Buffer.from(corps, 'base64url').toString('utf8')) as Visiteur
    return Date.now() - Date.parse(v.date) < DUREE_JOURS * 864e5 ? v : null
  } catch { return null }
}

export const VERSION_TEXTE = '2026-12-29'
export const ENGAGEMENT = [
  'Ce dossier présente des travaux, des méthodes et des résultats de Béranger Vivès. Je les traite comme confidentiels.',
  'Je les consulte uniquement pour étudier sa candidature.',
  'Je ne les copie pas, ne les capture pas et ne les diffuse pas. Je peux en parler aux personnes qui participent à ce recrutement, si elles respectent aussi cet engagement.',
  'Je ne réutilise ni les méthodes ni les contenus sans son accord écrit.',
  'Cet engagement dure deux ans. Il ne concerne pas ce qui est déjà public. Il est soumis au droit français.',
]

export type Signature = { nom: string; email: string; entreprise: string; signature: string }

/** Conserve la preuve AVANT d'ouvrir l'accès : si l'écriture échoue, pas d'accès. */
export async function garderSignature(s: Signature, statut: 'signe' | 'demande'): Promise<{ id: string; date: string; empreinte: string }> {
  const date = new Date().toISOString()
  const id = randomUUID()
  const empreinte = createHash('sha256').update(ENGAGEMENT.join('\n')).digest('hex')
  const corps = JSON.stringify({ id, date, statut, ...s, versionTexte: VERSION_TEXTE, texte: ENGAGEMENT, empreinte }, null, 2)
  const chemin = `${date.slice(0, 10)}/${id}.json`
  const store = createAdminSupabase().storage
  const envoyer = () => store.from(BUCKET).upload(chemin, Buffer.from(corps), { contentType: 'application/json' })
  let { error } = await envoyer()
  if (error) {
    await store.createBucket(BUCKET, { public: false })
    ;({ error } = await envoyer())
  }
  if (error) throw error
  return { id, date, empreinte }
}

// Messageries personnelles : on demande une adresse professionnelle.
const PERSO = /^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|gmx|orange|wanadoo|free|sfr|neuf|laposte|bbox|numericable|yopmail|mailinator)\.[a-z.]+$/
// Demande transmise à Béranger, sans ouverture automatique.
const A_VALIDER = /(^|\.)(saint-gobain|placo|knauf|rockwool|isover)\.[a-z.]+$/
export const domaine = (email: string) => email.split('@')[1] || ''
export const estPerso = (email: string) => PERSO.test(domaine(email))
export const aValider = (email: string) => A_VALIDER.test(domaine(email))
