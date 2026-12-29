// Projets affichés sur le site : la base (back-office /cms) garde la main sur la liste et l'ordre.
// Pour les projets déjà connus du code, les textes relus dans realisations-data.ts priment,
// sauf si la fiche a été modifiée dans le back-office après la refonte.
import { REALISATIONS_DATA, getRealisationBySlug, type RealisationData } from '@/data/realisations-data'
import { realisationsService, dbToRealisationData } from '@/services/supabase.service'
import { STATUT } from '@/components/vm/texte'

const REFONTE = '2026-12-31'
/** Sans capture du vrai site : à remettre quand une image existera. */
const MASQUES = ['wood-design']
/** Concepts maison, absents de la base. */
const CONCEPTS = ['cadence', 'sesame-informatique']

type Ligne = Parameters<typeof dbToRealisationData>[0]
const fusion = (r: Ligne): RealisationData => {
  const code = getRealisationBySlug(r.slug)
  if (!code) return dbToRealisationData(r)
  return r.updated_at > REFONTE ? { ...code, ...dbToRealisationData(r) } : code
}

const rang = (slug: string) => (STATUT[slug] === 'Site client' ? 0 : STATUT[slug] === 'Concept' ? 1 : 2)

/** Sites clients d'abord, puis concepts, puis le reste. */
export async function getProjets(): Promise<RealisationData[]> {
  const rows = await realisationsService.getPublished().catch(() => [])
  const base = rows.length ? rows.map(fusion) : REALISATIONS_DATA
  const manquants = REALISATIONS_DATA.filter(r => CONCEPTS.includes(r.slug) && !base.some(b => b.slug === r.slug))
  return [...base, ...manquants].filter(r => !MASQUES.includes(r.slug)).sort((a, b) => rang(a.slug) - rang(b.slug))
}

export async function getProjet(slug: string): Promise<RealisationData | undefined> {
  if (MASQUES.includes(slug)) return undefined
  const row = await realisationsService.getBySlug(slug).catch(() => null)
  return row ? fusion(row) : getRealisationBySlug(slug)
}
