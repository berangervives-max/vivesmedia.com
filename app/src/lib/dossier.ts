import 'server-only'
// Accès signé au portfolio et au dossier détaillé.
// 1) /portfolio : signature courte (30 jours). 2) /portfolio/dossier : engagement complet (7 jours).
// Le dossier n'est présent dans le dépôt que CHIFFRÉ (src/data/dossier-chiffre.ts).
// La clé privée n'est jamais écrite : elle est dérivée, côté serveur, de
// SUPABASE_SERVICE_ROLE_KEY. Si cette clé change, il faut rechiffrer le dossier
// avec la nouvelle clé publique (/portfolio/dossier/cle).
import {
  createDecipheriv, createHash, createHmac, createPrivateKey, createPublicKey,
  diffieHellman, hkdfSync, randomUUID, timingSafeEqual,
} from 'node:crypto'
import { createAdminSupabase } from '@/lib/supabase-admin'
import { DOSSIER_CHIFFRE } from '@/data/dossier-chiffre'

export type Niveau = 'portfolio' | 'dossier'
export const COOKIES = { portfolio: 'pf_acces', dossier: 'pf_dossier' } as const
export const JOURS = { portfolio: 30, dossier: 7 } as const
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
export function dechiffrer(contenu: string): Buffer {
  const b = Buffer.from(contenu, 'base64')
  const eph = b.subarray(0, 44)
  const partage = diffieHellman({
    privateKey: clePrivee(),
    publicKey: createPublicKey({ key: eph, format: 'der', type: 'spki' }),
  })
  const cle = Buffer.from(hkdfSync('sha256', partage, eph, 'portfolio-dossier', 32))
  const d = createDecipheriv('aes-256-gcm', cle, b.subarray(44, 56))
  d.setAuthTag(b.subarray(56, 72))
  return Buffer.concat([d.update(b.subarray(72)), d.final()])
}
export const ouvrirDossier = () => dechiffrer(DOSSIER_CHIFFRE).toString('utf8')

export type Visiteur = { id: string; nom: string; email: string; entreprise: string; date: string; niveau: Niveau }

export function creerJeton(v: Visiteur): string {
  const corps = Buffer.from(JSON.stringify(v)).toString('base64url')
  return `${corps}.${createHmac('sha256', derive('cookie')).update(corps).digest('base64url')}`
}

export function lireJeton(jeton: string | undefined, niveau: Niveau): Visiteur | null {
  const [corps, sig] = (jeton || '').split('.')
  if (!corps || !sig) return null
  const attendu = createHmac('sha256', derive('cookie')).update(corps).digest()
  const recu = Buffer.from(sig, 'base64url')
  if (recu.length !== attendu.length || !timingSafeEqual(recu, attendu)) return null
  try {
    const v = JSON.parse(Buffer.from(corps, 'base64url').toString('utf8')) as Visiteur
    return v.id && v.niveau === niveau && Date.now() - Date.parse(v.date) < JOURS[niveau] * 864e5 ? v : null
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
/** Engagement court, signé à l'entrée du portfolio. */
export const ENGAGEMENT_ENTREE = [
  'Je consulte ce portfolio pour étudier la candidature de Béranger Vivès. Je ne copie pas et ne diffuse pas son contenu, sauf aux personnes qui participent à ce recrutement.',
]
const TEXTES = { portfolio: ENGAGEMENT_ENTREE, dossier: ENGAGEMENT } as const

export type Signature = { nom: string; email: string; entreprise: string; signature: string; trace: string }
export type Preuve = Signature & {
  id: string; date: string; empreinte: string; niveau: Niveau
  statut: 'signe' | 'demande'; versionTexte: string; texte: string[]
}

/** Tracé dessiné : uniquement des commandes M, Q, L et des nombres, jamais autre chose. */
export const nettoyerTrace = (t: string) => (/^M[MLQ0-9 -]{20,24000}$/.test(t) ? t : '')

const seau = () => createAdminSupabase().storage.from(BUCKET)

async function ecrire(chemin: string, valeur: unknown, upsert = false) {
  const envoyer = () => seau().upload(chemin, Buffer.from(JSON.stringify(valeur, null, 2)), { contentType: 'application/json', upsert })
  let { error } = await envoyer()
  if (error) {
    await createAdminSupabase().storage.createBucket(BUCKET, { public: false })
    ;({ error } = await envoyer())
  }
  if (error) throw error
}

async function lireJson<T>(chemin: string): Promise<T | null> {
  const { data, error } = await seau().download(chemin)
  if (error || !data) return null
  try { return JSON.parse(await data.text()) as T } catch { return null }
}

/** Conserve la preuve AVANT d'ouvrir l'accès : si l'écriture échoue, pas d'accès. */
export async function garderSignature(s: Signature, niveau: Niveau, statut: 'signe' | 'demande'): Promise<Preuve> {
  const texte = [...TEXTES[niveau]]
  const preuve: Preuve = {
    ...s, id: randomUUID(), date: new Date().toISOString(), niveau, statut, versionTexte: VERSION_TEXTE, texte,
    empreinte: createHash('sha256').update(texte.join('\n')).digest('hex'),
  }
  await ecrire(`${preuve.date.slice(0, 10)}/${preuve.id}.json`, preuve)
  return preuve
}

export const lirePreuve = (v: Visiteur) => lireJson<Preuve>(`${v.date.slice(0, 10)}/${v.id}.json`)

// ── Suivi des accès : annoncé clairement sur la page de signature ──
export type Suivi = {
  id: string; nom: string; email: string; entreprise: string; niveau: Niveau
  ouvertures: { page: string; date: string }[]; message?: string; alerte?: string
}
const cheminSuivi = (id: string) => `suivi/${id}.json`
const nouveau = (v: Visiteur): Suivi => ({ id: v.id, nom: v.nom, email: v.email, entreprise: v.entreprise, niveau: v.niveau, ouvertures: [] })

/** Note l'ouverture d'une page (une fois par heure et par page). N'empêche jamais la lecture. */
export async function noterOuverture(v: Visiteur, page: string) {
  try {
    const s = (await lireJson<Suivi>(cheminSuivi(v.id))) ?? nouveau(v)
    const der = s.ouvertures.filter(o => o.page === page).at(-1)
    if (der && Date.now() - Date.parse(der.date) < 36e5) return
    s.ouvertures = [...s.ouvertures, { page, date: new Date().toISOString() }].slice(-60)
    await ecrire(cheminSuivi(v.id), s, true)
  } catch (e) { console.error('[portfolio] ouverture non notée', e) }
}

export async function noterMessage(v: Visiteur) {
  const s = (await lireJson<Suivi>(cheminSuivi(v.id))) ?? nouveau(v)
  await ecrire(cheminSuivi(v.id), { ...s, message: new Date().toISOString() }, true)
}

const DELAI_ALERTE = 3 * 864e5
export type Silencieux = Pick<Suivi, 'nom' | 'email' | 'entreprise' | 'ouvertures'>

/** Personnes qui ont consulté depuis trois jours, sans message et sans alerte déjà envoyée. */
export async function visiteursSilencieux(): Promise<{ personnes: Silencieux[]; marquer: () => Promise<void> }> {
  const tous: Suivi[] = []
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await seau().list('suivi', { limit: 100, offset })
    if (error) throw error
    const lus = await Promise.all((data ?? []).map(f => lireJson<Suivi>(`suivi/${f.name}`)))
    tous.push(...lus.filter((x): x is Suivi => !!x))
    if ((data ?? []).length < 100) break
  }
  const parEmail = new Map<string, Suivi[]>()
  for (const s of tous) parEmail.set(s.email, [...(parEmail.get(s.email) ?? []), s])
  const retenus = [...parEmail.values()].filter(l =>
    l.every(s => !s.message && !s.alerte) && l.some(s => s.ouvertures.length) &&
    Math.min(...l.flatMap(s => s.ouvertures.map(o => Date.parse(o.date)))) < Date.now() - DELAI_ALERTE)
  return {
    personnes: retenus.map(l => ({
      nom: l[0].nom, email: l[0].email, entreprise: l[0].entreprise,
      ouvertures: l.flatMap(s => s.ouvertures).sort((a, b) => a.date.localeCompare(b.date)),
    })),
    marquer: async () => {
      await Promise.all(retenus.flat().map(s => ecrire(cheminSuivi(s.id), { ...s, alerte: new Date().toISOString() }, true)))
    },
  }
}

/** Efface les signatures et les suivis de plus de deux ans, comme annoncé au lecteur. */
export async function purger() {
  const limite = new Date(Date.now() - 731 * 864e5).toISOString().slice(0, 10)
  const { data } = await seau().list('', { limit: 100, sortBy: { column: 'name', order: 'asc' } })
  for (const d of (data ?? []).filter(x => /^\d{4}-\d\d-\d\d$/.test(x.name) && x.name < limite)) {
    const { data: f } = await seau().list(d.name, { limit: 1000 })
    const noms = (f ?? []).map(x => x.name)
    if (noms.length) await seau().remove(noms.flatMap(n => [`${d.name}/${n}`, `suivi/${n}`]))
  }
  const { data: c } = await seau().list('clics', { limit: 1000 })
  const vieux = (c ?? []).filter(f => f.updated_at && f.updated_at.slice(0, 10) < limite).map(f => `clics/${f.name}`)
  if (vieux.length) await seau().remove(vieux)
}

// Messageries personnelles : on demande une adresse professionnelle pour le dossier.
const PERSO = /^(gmail|googlemail|outlook|hotmail|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|gmx|orange|wanadoo|free|sfr|neuf|laposte|bbox|numericable|yopmail|mailinator)\.[a-z.]+$/
// Demande transmise à Béranger, sans ouverture automatique.
const A_VALIDER = /(^|\.)(saint-gobain|placo|knauf|rockwool|isover)[a-z-]*\.[a-z.]+$/
const NOMS_A_VALIDER = /saintgobain|\bplaco\b|placoplatre|knauf|rockwool|isover/
const sansAccent = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const domaine = (email: string) => email.split('@')[1] || ''
export const estPerso = (email: string) => PERSO.test(domaine(email))
export const aValider = (email: string, entreprise: string) =>
  A_VALIDER.test(domaine(email)) || NOMS_A_VALIDER.test(sansAccent(entreprise).replace(/saint[ -]gobain/g, 'saintgobain'))
