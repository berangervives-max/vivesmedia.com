import 'server-only'
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import type { createServiceClient } from '@/lib/supabase'
import type { SocialPost } from '@/types'
import { retrouver, type Chiffre, type Compte } from '@/lib/social-mesures'

// Relevé quotidien du compte Instagram (API officielle, compte professionnel, lecture seule).
// Docs : developers.facebook.com/docs/instagram-platform (Instagram Login).

type Sb = ReturnType<typeof createServiceClient>
const API = process.env.INSTAGRAM_API_URL || 'https://graph.instagram.com'
const V = 'v26.0'
const JOUR = 864e5

const cle = () => { const s = process.env.SUPABASE_SERVICE_ROLE_KEY; if (!s) throw new Error('Clé serveur absente'); return createHash('sha256').update(`reseaux:${s}`).digest() }
const fermer = (t: string) => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', cle(), iv); const d = Buffer.concat([c.update(t, 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), d]).toString('base64') }
const lire = (t: string) => { const b = Buffer.from(t, 'base64'), d = createDecipheriv('aes-256-gcm', cle(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8') }

class ErreurInstagram extends Error { constructor(m: string, public code?: number) { super(m) } }
async function appel<T>(chemin: string, jeton: string, p: Record<string, string> = {}): Promise<T> {
  // Le jeton voyage dans l'en-tête, jamais dans l'adresse (sauf renouvellement, imposé par Meta).
  const r = await fetch(`${API}/${chemin}?${new URLSearchParams(p)}`, { headers: { Authorization: `Bearer ${jeton}` }, cache: 'no-store', signal: AbortSignal.timeout(15000) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok || j.error) throw new ErreurInstagram(j.error?.code === 190 ? 'Instagram refuse l’accès : le jeton est expiré ou incorrect.' : 'Instagram n’a pas répondu correctement.', j.error?.code)
  return j as T
}

type Moi = { user_id: string; username: string; followers_count?: number }
type Media = { id: string; caption?: string; media_type: string; media_product_type?: string; permalink?: string; timestamp: string; like_count?: number; comments_count?: number }
const moi = (j: string) => appel<Moi>(`${V}/me`, j, { fields: 'user_id,username,followers_count' })

export async function connecter(sb: Sb, jeton: string) {
  const m = await moi(jeton)
  const { error } = await sb.from('social_connexions').upsert({ reseau: 'instagram', jeton: fermer(jeton), expire_le: new Date(Date.now() + 60 * JOUR).toISOString(), renouvele_le: new Date().toISOString(), compte: m.username, erreur: null }, { onConflict: 'reseau' })
  if (error) throw new Error(error.message)
}

const MESURES: Record<string, string> = {
  FEED: 'views,reach,saved,shares,follows,profile_visits',
  REELS: 'views,reach,saved,shares',
  STORY: 'views,reach,shares,replies,follows,profile_visits,link_clicks',
}
const NOMS: Record<string, Compte> = { views: 'vues', reach: 'portee', saved: 'enregistrements', shares: 'partages', follows: 'abonnes', profile_visits: 'visites_profil', link_clicks: 'clics', replies: 'commentaires' }

async function mesurer(m: Media, jeton: string): Promise<Chiffre> {
  const genre = m.media_product_type || 'FEED', c: Chiffre = {}
  if (genre !== 'STORY') { c.reactions = m.like_count ?? null; c.commentaires = m.comments_count ?? null }
  type I = { data: { name: string; values?: { value: number }[]; total_value?: { value: number } }[] }
  const demander = (metric: string) => appel<I>(`${V}/${m.id}/insights`, jeton, { metric })
  // Une seule mesure indisponible fait échouer toute la demande : on retente alors avec l'essentiel.
  const r = await demander(MESURES[genre] || MESURES.FEED).catch(e => { if (e.code === 190) throw e; return demander('views,reach').catch(() => ({ data: [] }) as I) })
  for (const d of r.data) { const k = NOMS[d.name], v = d.total_value?.value ?? d.values?.[0]?.value; if (k && typeof v === 'number') c[k] = v }
  return c
}

const paris = (iso: string) => { const [d, h] = new Date(iso).toLocaleString('sv-SE', { timeZone: 'Europe/Paris' }).split(' '); return { d, h: h.slice(0, 5) } }

/** Relève les posts récents et les stories en cours. Renvoie null si aucun compte n'est relié. */
export async function relever(sb: Sb): Promise<{ posts: number; nouveaux: number } | null> {
  const { data: cx } = await sb.from('social_connexions').select('*').eq('reseau', 'instagram').maybeSingle()
  if (!cx) return null
  const noter = (x: Record<string, unknown>) => sb.from('social_connexions').update(x).eq('reseau', 'instagram')
  try {
    let jeton = lire(cx.jeton)
    // Le jeton vaut 60 jours et se renouvelle après 24 h : une fois par semaine suffit.
    if (Date.now() - +new Date(cx.renouvele_le) > 7 * JOUR) {
      const n = await appel<{ access_token: string; expires_in: number }>('refresh_access_token', jeton, { grant_type: 'ig_refresh_token', access_token: jeton })
      jeton = n.access_token
      await noter({ jeton: fermer(jeton), expire_le: new Date(Date.now() + n.expires_in * 1000).toISOString(), renouvele_le: new Date().toISOString() })
    }
    const jour = paris(new Date().toISOString()).d
    const champs = 'id,caption,media_type,media_product_type,permalink,timestamp'
    const [m, fil, stories] = await Promise.all([
      moi(jeton),
      appel<{ data: Media[] }>(`${V}/me/media`, jeton, { fields: `${champs},like_count,comments_count`, limit: '50' }),
      appel<{ data: Media[] }>(`${V}/me/stories`, jeton, { fields: champs }).catch(() => ({ data: [] as Media[] })),
    ])
    if (typeof m.followers_count === 'number') await sb.from('social_abonnes').upsert({ reseau: 'instagram', releve_le: jour, abonnes: m.followers_count }, { onConflict: 'reseau,releve_le' })

    const { data: lus, error } = await sb.from('social_posts').select('*').eq('plateforme', 'instagram')
    if (error) throw new Error(error.message)
    const posts = lus as SocialPost[]
    const total = new Map<string, Chiffre>()
    let nouveaux = 0
    const medias = [...fil.data, ...stories.data.map(s => ({ ...s, media_product_type: 'STORY' }))]
    for (let i = 0; i < medias.length; i += 6) {
      const lot = medias.slice(i, i + 6), chiffres = await Promise.all(lot.map(x => mesurer(x, jeton)))
      for (let k = 0; k < lot.length; k++) {
        const x = lot[k], q = paris(x.timestamp), story = x.media_product_type === 'STORY'
        // Une story compte plusieurs écrans publiés le même jour : ils sont réunis en une seule ligne.
        let p = story ? posts.find(s => s.format.startsWith('story') && s.date_prevue === q.d) : retrouver(posts, 'instagram', { externe_id: x.id, texte: x.caption || '' })
        if (!p) {
          const { data, error: e } = await sb.from('social_posts').insert({ plateforme: 'instagram', format: story ? 'story' : x.media_product_type === 'REELS' ? 'reel_grille' : x.media_type === 'CAROUSEL_ALBUM' ? 'carrousel' : 'post', titre: (x.caption || '').split('\n')[0].slice(0, 90) || (story ? 'Story sans texte' : 'Post sans texte'), legende: x.caption || '', date_prevue: q.d, heure: q.h, statut: 'publie', externe_id: x.id, url_publiee: x.permalink || null }).select().single()
          if (e) throw new Error(e.message)
          p = data as SocialPost; posts.push(p); nouveaux++
        } else if (p.statut !== 'publie' || !p.externe_id) {
          const maj = { legende: x.caption || p.legende, statut: 'publie' as const, externe_id: p.externe_id || x.id, url_publiee: x.permalink || p.url_publiee || null, ...(story ? {} : { date_prevue: q.d, heure: q.h }) }
          await sb.from('social_posts').update(maj).eq('id', p.id); Object.assign(p, maj)
        }
        const t = total.get(p.id) || {}
        for (const [c, v] of Object.entries(chiffres[k]) as [Compte, number | null][]) if (v !== null) t[c] = c === 'portee' ? Math.max(t[c] || 0, v) : (t[c] || 0) + v
        total.set(p.id, t)
      }
    }
    const VIDE = { vues: null, portee: null, clics: null, reactions: null, commentaires: null, partages: null, enregistrements: null, abonnes: null, visites_profil: null, interactions: null }
    const lignes = [...total].filter(([, c]) => Object.keys(c).length).map(([post_id, c]) => ({ post_id, releve_le: jour, ...VIDE, ...c, source: 'instagram' }))
    if (lignes.length) { const { error: e } = await sb.from('social_mesures').upsert(lignes, { onConflict: 'post_id,releve_le' }); if (e) throw new Error(e.message) }
    await noter({ releve_le: new Date().toISOString(), erreur: null, compte: m.username })
    return { posts: lignes.length, nouveaux }
  } catch (e) {
    const texte = e instanceof Error ? e.message : 'Relevé impossible.'
    await noter({ erreur: texte })
    // `deja` : la panne était déjà signalée, inutile de renvoyer un email chaque matin.
    throw Object.assign(new Error(texte), { deja: cx.erreur === texte })
  }
}
