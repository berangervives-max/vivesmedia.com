import type { SocialMesure, SocialPlateforme, SocialPost } from '@/types'

// Règles communes aux statistiques des posts : rapprochement, lecture de l'export LinkedIn, calculs.

export type Compte = 'vues' | 'portee' | 'clics' | 'reactions' | 'commentaires' | 'partages' | 'enregistrements' | 'abonnes' | 'visites_profil' | 'interactions'
export type Chiffre = Partial<Record<Compte, number | null>>

const plat = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const mots = (t: string) => plat(t || '').replace(/[^a-z0-9]+/g, ' ').trim()

/** Le même post, reconnu par son texte : les 45 premiers caractères suffisent à distinguer les sujets. */
export function memeTexte(p: Pick<SocialPost, 'legende' | 'titre'>, texte: string) {
  const t = mots(texte); if (!t) return false
  const l = mots(p.legende), n = Math.min(45, l.length)
  return (n >= 15 && t.slice(0, n) === l.slice(0, n)) || (t.length >= 15 && l.startsWith(t.replace(/ \w*$/, ''))) || t === mots(p.titre)
}
export function retrouver(posts: SocialPost[], reseau: SocialPlateforme, x: { externe_id?: string; texte: string; dates?: string[] }) {
  const du = posts.filter(p => p.plateforme === reseau)
  return (x.externe_id && du.find(p => p.externe_id === x.externe_id)) || du.find(p => !p.externe_id && memeTexte(p, x.texte))
    // L'export d'un profil ne donne pas le texte : le programme compte un seul post LinkedIn par jour.
    || (x.dates && du.find(p => p.cle && !p.externe_id && p.date_prevue && x.dates!.includes(p.date_prevue)))
}

export const interactions = (m?: Chiffre | null) => m ? m.interactions ?? (m.clics || 0) + (m.reactions || 0) + (m.commentaires || 0) + (m.partages || 0) + (m.enregistrements || 0) : 0
/** Interactions pour 100 vues. */
export const engagement = (m?: Chiffre | null) => m?.vues ? (interactions(m) / m.vues) * 100 : null

export function dernieres(mesures: SocialMesure[]) {
  const r = new Map<string, SocialMesure>()
  for (const m of mesures) { const a = r.get(m.post_id); if (!a || m.releve_le > a.releve_le) r.set(m.post_id, m) }
  return r
}

// ── Export « Contenu » d'une page LinkedIn (français ou anglais) ──
const COLONNES: [Compte | 'titre' | 'lien' | 'date', RegExp][] = [
  ['titre', /^(post title|update title|titre (du|de la) (post|publication|mise a jour)|titre)$/],
  ['lien', /^(post link|update link|lien (du|de la|vers le) (post|publication|mise a jour)|lien)$/],
  ['date', /^(created date|date de creation|date de publication)$/],
  ['portee', /(unique impressions|impressions uniques|membres uniques|unique viewers|membres touches)/],
  ['vues', /^(impressions|impressions \(total\)|impressions totales|total impressions)$/],
  ['clics', /^(clicks|clics)( \(total\))?$/],
  ['reactions', /^(likes|reactions|mentions j.aime|j.aime)( \(total\))?$/],
  ['commentaires', /^(comments|commentaires)( \(total\))?$/],
  ['partages', /^(reposts|shares|republications|partages)( \(total\))?$/],
  ['abonnes', /^(follows|abonnements|nouveaux abonnes|suivis|abonnes)( \(total\))?$/],
]
export type LigneExport = { titre: string; lien: string; externe_id: string; date: string | null; dates?: string[]; chiffres: Chiffre }
const nombre = (v: unknown) => { if (typeof v === 'number') return Math.round(v); const n = Number(String(v ?? '').replace(/[\s\u00a0\u202f,]/g, '')); return Number.isFinite(n) && String(v ?? '').trim() ? Math.round(n) : null }

const idPost = (lien: string) => { const m = lien.match(/(activity|share|ugcPost)[:-](\d{15,})/); return m ? `urn:li:${m[1]}:${m[2]}` : '' }

function lireDate(v: unknown, francais: boolean): string | null {
  if (typeof v === 'number' && v > 40000) return new Date((Math.floor(v) - 25569) * 864e5).toISOString().slice(0, 10)
  const iso = String(v || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (iso) return iso[0]
  const m = String(v || '').match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})/); if (!m) return null
  const a = +m[1], b = +m[2], jourDabord = a > 12 || (b <= 12 && francais)
  const [j, mo] = jourDabord ? [a, b] : [b, a]
  return mo > 12 || j > 31 ? null : `${m[3]}-${String(mo).padStart(2, '0')}-${String(j).padStart(2, '0')}`
}

/** `feuilles` : chaque feuille du classeur, en lignes et cellules. Renvoie null si ce n'est pas le bon export. */
export function lireExportLinkedIn(feuilles: unknown[][][]): LigneExport[] | null {
  for (const f of feuilles) {
    for (let i = 0; i < Math.min(f.length, 12); i++) {
      const entetes = Array.from(f[i] || [], c => plat(String(c ?? '')).replace(/\s+/g, ' ').trim())
      const ou: Partial<Record<string, number>> = {}
      for (const [k, re] of COLONNES) { const n = entetes.findIndex(e => re.test(e)); if (n >= 0) ou[k] = n }
      if (ou.titre === undefined || ou.vues === undefined) continue
      const francais = entetes.some(e => /^(titre|lien|clics|commentaires)/.test(e))
      return f.slice(i + 1).filter(l => l?.[ou.titre!] || (ou.lien !== undefined && l?.[ou.lien])).map(l => {
        const lien = ou.lien === undefined ? '' : String(l[ou.lien] ?? '')
        const chiffres: Chiffre = {}
        for (const [k] of COLONNES) if (!['titre', 'lien', 'date'].includes(k) && ou[k] !== undefined) chiffres[k as Compte] = nombre(l[ou[k]!])
        return { titre: String(l[ou.titre!] ?? ''), lien, externe_id: idPost(lien), date: ou.date === undefined ? null : lireDate(l[ou.date], francais), chiffres }
      })
    }
  }
  return null
}

/**
 * Export des statistiques d'un profil (feuille « Top posts ») : deux tableaux côte à côte, adresse, date puis
 * interactions ou impressions, sans le texte du post. On se repère aux adresses, pas aux titres traduits.
 */
export function lireExportProfil(feuilles: unknown[][][], aujourdhui: string): LigneExport[] | null {
  const posts = new Map<string, LigneExport>()
  for (const f of feuilles) f.forEach((l, i) => (l || []).forEach((c, k) => {
    const lien = String(c ?? ''), id = /linkedin\.com\//.test(lien) ? idPost(lien) : ''; if (!id) return
    const entete = f.slice(0, i).map(x => plat(String(x?.[k + 2] ?? ''))).filter(t => /[a-z]/.test(t) && !t.includes('linkedin.com')).pop() || ''
    const compte: Compte = /impression/.test(entete) ? 'vues' : 'interactions', v = nombre(l[k + 2]); if (v === null) return
    const dates = [...new Set([lireDate(l[k + 1], true), lireDate(l[k + 1], false)])].filter((d): d is string => !!d && d <= aujourdhui)
    const p = posts.get(id) || { titre: '', lien, externe_id: id, date: dates[0] || null, dates, chiffres: {} }
    p.chiffres[compte] = v; posts.set(id, p)
  }))
  const lus = [...posts.values()].filter(p => p.chiffres.vues != null)
  return lus.length ? lus : null
}

/** Adresse du site à mettre dans un post : les visites venues de ce lien sont comptées pour ce post. */
/** post-07 pour li-07 et ig-07 : le même numéro sur les deux réseaux, départagés par utm_source. */
export const campagne = (p: SocialPost) => p.cle?.replace(/^(li|ig)-/, 'post-') || p.id.slice(0, 8)
export const cleVisites = (p: SocialPost) => `${p.plateforme}:${campagne(p)}`
export function lienSuivi(p: SocialPost) {
  const base = p.lien && /^https?:\/\/([\w-]+\.)*vivesmedia\.com([/?#]|$)/.test(p.lien) ? p.lien : 'https://vivesmedia.com'
  const u = new URL(base)
  u.searchParams.set('utm_source', p.plateforme); u.searchParams.set('utm_medium', 'social'); u.searchParams.set('utm_campaign', campagne(p))
  return u.toString()
}
