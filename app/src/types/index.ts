export type ClientStatut = 'prospect' | 'actif' | 'pause' | 'termine'
export type DevisStatut = 'nouveau' | 'contacte' | 'en_cours' | 'accepte' | 'refuse'
export type FactureStatut = 'brouillon' | 'envoyee' | 'payee' | 'en_retard' | 'annulee'
export type CommandeStatut = 'en_attente' | 'paye' | 'rembourse' | 'annule'

export interface Client {
  id: string
  nom: string
  email: string
  telephone?: string
  entreprise?: string
  secteur?: string
  statut: ClientStatut
  notes?: string
  stripe_customer_id?: string
  created_at: string
  updated_at: string
}

export interface Devis {
  id: string
  nom: string
  email: string
  telephone?: string
  service?: string
  budget?: string
  message?: string
  statut: DevisStatut
  lu: boolean
  created_at: string
  updated_at: string
}

export interface FactureLigne {
  description: string
  quantite: number
  prix_unitaire: number
}

export interface Facture {
  id: string
  numero: string
  client_nom: string
  client_email?: string
  client_adresse?: string
  client_siret?: string
  date_emission: string
  date_echeance?: string
  lignes: FactureLigne[]
  remise: number
  tva_taux: number
  montant_ht: number
  montant_tva: number
  montant_ttc: number
  statut: FactureStatut
  notes?: string
  stripe_payment_link?: string
  created_at: string
  updated_at: string
}

export interface Commande {
  id: string
  client_nom?: string
  client_email?: string
  service?: string
  montant: number
  statut: CommandeStatut
  stripe_session_id?: string
  stripe_payment_intent?: string
  created_at: string
  updated_at: string
}

export interface Article {
  id: string
  titre: string
  slug: string
  extrait?: string
  contenu?: string
  categorie?: string
  tags?: string
  date_pub?: string
  publie: boolean
  image_url?: string
  meta_title?: string
  meta_desc?: string
  created_at: string
  updated_at: string
}

export interface Service {
  id: string
  nom: string
  description?: string
  prix: number
  prix_mensuel?: number
  stripe_link?: string
  stripe_price_id?: string
  categorie?: string
  actif: boolean
  image_url?: string
  ordre: number
  created_at: string
  updated_at: string
}

export interface RealisationSolution { title: string; desc: string }
export interface RealisationResult { value: string; label: string }
export interface RealisationGalleryItem { src: string; caption: string; mobile?: boolean; rationale?: string; before?: string }
export interface RealisationServiceLink { label: string; href: string }

export interface Realisation {
  id: string
  slug: string
  name: string
  type?: string
  year?: string
  tags: string[]
  hero_image?: string
  live_url?: string
  intro?: string
  context_client?: string
  context_problem?: string
  solution: RealisationSolution[]
  results: RealisationResult[]
  gallery: RealisationGalleryItem[]
  stack: string[]
  services: RealisationServiceLink[]
  publie: boolean
  ordre: number
  created_at: string
  updated_at: string
}

export interface Temoignage {
  id: string
  nom: string
  entreprise?: string
  texte: string
  note: number
  actif: boolean
  created_at: string
}

export type ProposalType = 'post_social' | 'email' | 'campagne' | 'visuel' | 'veille' | 'autre'
export type ProposalStatut = 'a_valider' | 'valide' | 'refuse'
export interface Proposal {
  id: string
  type: ProposalType
  titre: string
  recherche: string      // ce que l'agent a cherché / compris (+ sources)
  contenu: string        // le contenu proposé (légende, texte email, action…)
  visuel_url: string
  ton: string            // ton choisi + pourquoi (conversion + SEO)
  retombees: string      // retombées estimées, sourcées et proratées
  cible_url: string      // lien vers l'onglet d'exécution
  statut: ProposalStatut
  modif_demandee: string // modif dictée/écrite par Béranger
  source: string         // quel agent / automatisation a proposé
  created_at: string
  updated_at: string
}

export type SocialPlateforme = 'linkedin' | 'instagram'
export type SocialFormat = 'carrousel' | 'reel' | 'reel_grille' | 'post' | 'story' | 'story_alaune' | 'video'
export type SocialStatut = 'idee' | 'a_valider' | 'planifie' | 'publie'
export interface SocialPost {
  id: string
  plateforme: SocialPlateforme
  format: SocialFormat
  titre: string
  legende: string
  hashtags: string
  lien: string
  visuel_url: string
  visuels: string[]
  date_prevue: string | null
  heure: string
  statut: SocialStatut
  cle?: string | null
  externe_id?: string | null
  url_publiee?: string | null
  created_at: string
  updated_at: string
}

/** Totaux d'un post depuis sa publication, relevés un jour donné. */
export interface SocialMesure {
  id: string
  post_id: string
  releve_le: string
  vues: number | null
  portee: number | null
  clics: number | null
  reactions: number | null
  commentaires: number | null
  partages: number | null
  enregistrements: number | null
  abonnes: number | null
  visites_profil: number | null
  /** Total donné par LinkedIn quand le fichier ne détaille pas réactions, commentaires et partages. */
  interactions: number | null
  source: 'instagram' | 'export_linkedin' | 'saisie'
}
export interface SocialAbonnes { reseau: SocialPlateforme; releve_le: string; abonnes: number }

export interface Newsletter {
  id: string
  email: string
  actif: boolean
  date_inscription: string
}

export interface Lead {
  id: string
  email: string
  source: string
  statut: 'nouveau' | 'contacte' | 'sans_suite'
  created_at: string
  last_seen_at: string
}
