import { createClient, createServiceClient } from '@/lib/supabase'
import type { Client, Devis, Facture, Commande, Article, Service, Temoignage, Newsletter, Lead, Realisation, SocialPost, SocialMesure, SocialAbonnes, Proposal } from '@/types'
import type { RealisationData } from '@/data/realisations-data'

// ── PROPOSITIONS À VALIDER (cockpit) ────────────────────────────
export const proposalsService = {
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('proposals').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Proposal[]
  },
  async update(id: string, payload: Partial<Proposal>) {
    const sb = createClient()
    const { data, error } = await sb.from('proposals').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as Proposal
  },
  async delete(id: string) {
    const sb = createClient()
    const { error } = await sb.from('proposals').delete().eq('id', id)
    if (error) throw error
  },
}

// ── RÉSEAUX SOCIAUX (calendrier éditorial) ──────────────────────
export const socialPostsService = {
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('social_posts').select('*').order('date_prevue', { ascending: true, nullsFirst: false }).order('created_at', { ascending: false })
    if (error) throw error
    return data as SocialPost[]
  },
  async create(payload: Omit<SocialPost, 'id' | 'created_at' | 'updated_at'>) {
    const sb = createClient()
    const { data, error } = await sb.from('social_posts').insert(payload).select().single()
    if (error) throw error
    return data as SocialPost
  },
  async update(id: string, payload: Partial<SocialPost>) {
    const sb = createClient()
    const { data, error } = await sb.from('social_posts').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as SocialPost
  },
  async delete(id: string) {
    const sb = createClient()
    const { error } = await sb.from('social_posts').delete().eq('id', id)
    if (error) throw error
  },
}

export const socialMesuresService = {
  async getAll() {
    const sb = createClient()
    let tout: SocialMesure[] = []
    for (let de = 0; ; de += 1000) {
      const { data, error } = await sb.from('social_mesures').select('*').order('releve_le', { ascending: true }).order('id', { ascending: true }).range(de, de + 999)
      if (error) throw error
      tout = tout.concat((data || []) as SocialMesure[])
      if (!data || data.length < 1000) break
    }
    return tout
  },
  async enregistrer(lignes: Omit<SocialMesure, 'id'>[]) {
    const { error } = await createClient().from('social_mesures').upsert(lignes, { onConflict: 'post_id,releve_le' })
    if (error) throw error
  },
  async abonnes() {
    const { data, error } = await createClient().from('social_abonnes').select('*').order('releve_le', { ascending: true })
    if (error) throw error
    return data as SocialAbonnes[]
  },
  async noterAbonnes(l: SocialAbonnes) {
    const { error } = await createClient().from('social_abonnes').upsert(l, { onConflict: 'reseau,releve_le' })
    if (error) throw error
  },
}

// ── CLIENTS ──────────────────────────────────────────────────
export const clientsService = {
  async getAll() {
    const sb = createClient()
    // Pagination : Supabase plafonne à 1000 lignes/requête → on boucle pour tout récupérer.
    let all: Client[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await sb.from('site_clients').select('*').order('created_at', { ascending: false }).range(from, from + 999)
      if (error) throw error
      all = all.concat((data || []) as Client[])
      if (!data || data.length < 1000) break
    }
    return all
  },
  async create(payload: Omit<Client, 'id' | 'created_at' | 'updated_at'>) {
    const sb = createClient()
    const { data, error } = await sb.from('site_clients').insert(payload).select().single()
    if (error) throw error
    return data as Client
  },
  async update(id: string, payload: Partial<Client>) {
    const sb = createClient()
    const { data, error } = await sb.from('site_clients').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as Client
  },
  async delete(id: string) {
    const sb = createClient()
    const { error } = await sb.from('site_clients').delete().eq('id', id)
    if (error) throw error
  },
}

// ── DEVIS ─────────────────────────────────────────────────────
export const devisService = {
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('devis').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Devis[]
  },
  async create(payload: Omit<Devis, 'id' | 'created_at' | 'updated_at'>) {
    const sb = createServiceClient()
    const { data, error } = await sb.from('devis').insert(payload).select().single()
    if (error) throw error
    return data as Devis
  },
  async update(id: string, payload: Partial<Devis>) {
    const sb = createClient()
    const { data, error } = await sb.from('devis').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as Devis
  },
  async delete(id: string) {
    const sb = createClient()
    const { error } = await sb.from('devis').delete().eq('id', id)
    if (error) throw error
  },
}

// ── FACTURES ──────────────────────────────────────────────────
export const facturesService = {
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('factures').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Facture[]
  },
  async create(payload: Omit<Facture, 'id' | 'created_at' | 'updated_at'>) {
    const sb = createClient()
    const { data, error } = await sb.from('factures').insert(payload).select().single()
    if (error) throw error
    return data as Facture
  },
  async update(id: string, payload: Partial<Facture>) {
    const sb = createClient()
    const { data, error } = await sb.from('factures').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as Facture
  },
  async delete(id: string) {
    const sb = createClient()
    const { error } = await sb.from('factures').delete().eq('id', id)
    if (error) throw error
  },
}

// ── COMMANDES ─────────────────────────────────────────────────
export const commandesService = {
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('commandes').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Commande[]
  },
  async existsBySession(sessionId: string) {
    const sb = createServiceClient()
    const { data } = await sb.from('commandes').select('id').eq('stripe_session_id', sessionId).limit(1).maybeSingle()
    return !!data
  },
  async create(payload: Omit<Commande, 'id' | 'created_at' | 'updated_at'>) {
    const sb = createServiceClient()
    const { data, error } = await sb.from('commandes').insert(payload).select().single()
    if (error) throw error
    return data as Commande
  },
  async update(id: string, payload: Partial<Commande>) {
    const sb = createClient()
    const { data, error } = await sb.from('commandes').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as Commande
  },
}

// ── ARTICLES ──────────────────────────────────────────────────
export const articlesService = {
  async getPublished(limit = 20) {
    const sb = createClient()
    // Drip : un article ne devient visible qu'à partir de sa date_pub (programmation)
    const today = new Date().toISOString().slice(0, 10)
    const { data, error } = await sb.from('articles').select('*').eq('publie', true).lte('date_pub', today).order('date_pub', { ascending: false }).limit(limit)
    if (error) throw error
    return data as Article[]
  },
  async getBySlug(slug: string) {
    const sb = createClient()
    // Un article programmé (date_pub future) reste inaccessible jusqu'au jour J
    const today = new Date().toISOString().slice(0, 10)
    const { data, error } = await sb.from('articles').select('*').eq('slug', slug).eq('publie', true).lte('date_pub', today).single()
    if (error) return null
    return data as Article
  },
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('articles').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Article[]
  },
  async create(payload: Omit<Article, 'id' | 'created_at' | 'updated_at'>) {
    const sb = createClient()
    const { data, error } = await sb.from('articles').insert(payload).select().single()
    if (error) throw error
    return data as Article
  },
  async update(id: string, payload: Partial<Article>) {
    const sb = createClient()
    const { data, error } = await sb.from('articles').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as Article
  },
  async delete(id: string) {
    const sb = createClient()
    const { error } = await sb.from('articles').delete().eq('id', id)
    if (error) throw error
  },
}

// ── REALISATIONS ──────────────────────────────────────────────
export const realisationsService = {
  async getPublished() {
    const sb = createClient()
    const { data, error } = await sb.from('site_realisations').select('*').eq('publie', true).order('ordre', { ascending: true }).order('created_at', { ascending: false })
    if (error) throw error
    return data as Realisation[]
  },
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('site_realisations').select('*').order('ordre', { ascending: true }).order('created_at', { ascending: false })
    if (error) throw error
    return data as Realisation[]
  },
  async getBySlug(slug: string) {
    const sb = createClient()
    const { data, error } = await sb.from('site_realisations').select('*').eq('slug', slug).eq('publie', true).single()
    if (error) return null
    return data as Realisation
  },
  async create(payload: Omit<Realisation, 'id' | 'created_at' | 'updated_at'>) {
    const sb = createClient()
    const { data, error } = await sb.from('site_realisations').insert(payload).select().single()
    if (error) throw error
    return data as Realisation
  },
  async update(id: string, payload: Partial<Realisation>) {
    const sb = createClient()
    const { data, error } = await sb.from('site_realisations').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as Realisation
  },
  async delete(id: string) {
    const sb = createClient()
    const { error } = await sb.from('site_realisations').delete().eq('id', id)
    if (error) throw error
  },
}

/** Convertit une ligne DB en RealisationData (forme attendue par les pages publiques). */
export function dbToRealisationData(r: Realisation): RealisationData {
  return {
    slug: r.slug,
    name: r.name,
    type: r.type || '',
    year: r.year || '',
    tags: r.tags || [],
    heroImage: r.hero_image || '',
    liveUrl: r.live_url || undefined,
    intro: r.intro || '',
    context: { client: r.context_client || '', problem: r.context_problem || '' },
    solution: r.solution || [],
    results: r.results || [],
    gallery: r.gallery || [],
    stack: r.stack || [],
    services: r.services || [],
  }
}

/** Réalisations publiées en base, mappées en RealisationData. Tolérant aux erreurs (DB vide / non migrée). */
export async function getPublishedRealisationsData(): Promise<RealisationData[]> {
  try {
    const rows = await realisationsService.getPublished()
    return rows.map(dbToRealisationData)
  } catch {
    return []
  }
}

// ── SERVICES ──────────────────────────────────────────────────
export const servicesService = {
  async getActive(categorie?: string) {
    const sb = createClient()
    let q = sb.from('site_services').select('*').eq('actif', true).order('ordre')
    if (categorie) q = q.eq('categorie', categorie)
    const { data, error } = await q
    if (error) throw error
    return data as Service[]
  },
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('site_services').select('*').order('ordre')
    if (error) throw error
    return data as Service[]
  },
  async create(payload: Omit<Service, 'id' | 'created_at' | 'updated_at'>) {
    const sb = createClient()
    const { data, error } = await sb.from('site_services').insert(payload).select().single()
    if (error) throw error
    return data as Service
  },
  async update(id: string, payload: Partial<Service>) {
    const sb = createClient()
    const { data, error } = await sb.from('site_services').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as Service
  },
  async delete(id: string) {
    const sb = createClient()
    const { error } = await sb.from('site_services').delete().eq('id', id)
    if (error) throw error
  },
}

// ── TEMOIGNAGES ───────────────────────────────────────────────
export const temoignagesService = {
  async getActive(limit = 10) {
    const sb = createClient()
    const { data, error } = await sb.from('temoignages').select('*').eq('actif', true).limit(limit)
    if (error) throw error
    return data as Temoignage[]
  },
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('temoignages').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Temoignage[]
  },
  async create(payload: Omit<Temoignage, 'id' | 'created_at'>) {
    const sb = createClient()
    const { data, error } = await sb.from('temoignages').insert(payload).select().single()
    if (error) throw error
    return data as Temoignage
  },
  async update(id: string, payload: Partial<Temoignage>) {
    const sb = createClient()
    const { data, error } = await sb.from('temoignages').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data as Temoignage
  },
  async delete(id: string) {
    const sb = createClient()
    const { error } = await sb.from('temoignages').delete().eq('id', id)
    if (error) throw error
  },
}

// ── CRM : dossier client 360° ─────────────────────────────────
// Relie devis / factures / commandes à un client par l'email (clé commune,
// insensible à la casse). 100% additif : aucune table ni schéma modifié.
export type ClientDossier = { devis: Devis[]; factures: Facture[]; commandes: Commande[] }

export const crmService = {
  async getDossier(email: string): Promise<ClientDossier> {
    const e = (email || '').trim()
    if (!e) return { devis: [], factures: [], commandes: [] }
    const sb = createClient()
    const [d, f, c] = await Promise.all([
      sb.from('devis').select('*').ilike('email', e).order('created_at', { ascending: false }),
      sb.from('factures').select('*').ilike('client_email', e).order('created_at', { ascending: false }),
      sb.from('commandes').select('*').ilike('client_email', e).order('created_at', { ascending: false }),
    ])
    return {
      devis: (d.data ?? []) as Devis[],
      factures: (f.data ?? []) as Facture[],
      commandes: (c.data ?? []) as Commande[],
    }
  },
}

// ── NEWSLETTER ────────────────────────────────────────────────
// ── LEADS (capture rapide accueil, B14) ─────────────────────────
export const leadsService = {
  // Capture atomique via la fonction Postgres try_capture_lead (voir
  // supabase/leads.sql) : une seule ligne par email (normalisé trim+lower côté
  // SQL), ré-écrite seulement si la précédente a plus de 10 minutes. Le
  // insert/update et la décision anti-doublon se font dans la même requête
  // SQL — pas de fenêtre de course entre un "vérifier" et un "écrire" côté
  // application. Renvoie true seulement si l'appelant doit notifier.
  async capture(email: string, source: string = 'accueil'): Promise<boolean> {
    const sb = createServiceClient()
    const { data, error } = await sb.rpc('try_capture_lead', { p_email: email, p_source: source })
    if (error) throw error
    return data === true
  },
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('leads').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Lead[]
  },
}

export const newsletterService = {
  /** true si l'adresse vient d'être ajoutée ou réactivée. */
  async subscribe(email: string): Promise<boolean> {
    const sb = createServiceClient()
    const { data: deja } = await sb.from('newsletter').select('actif').eq('email', email).maybeSingle()
    if (deja?.actif) return false
    const { error } = await sb.from('newsletter').upsert({ email, actif: true }, { onConflict: 'email' })
    if (error) throw error
    return true
  },
  async getAll() {
    const sb = createClient()
    const { data, error } = await sb.from('newsletter').select('*').order('date_inscription', { ascending: false })
    if (error) throw error
    return data as Newsletter[]
  },
  async unsubscribe(email: string) {
    const sb = createServiceClient()
    const { error } = await sb.from('newsletter').update({ actif: false }).eq('email', email)
    if (error) throw error
  },
}
