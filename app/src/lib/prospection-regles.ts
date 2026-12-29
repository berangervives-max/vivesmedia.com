// Règles d'envoi de la prospection, sans dépendance : testées dans scripts/test-prospection.mts.
export const JOUR = 86_400_000
const VALIDITE_CONTROLE = 2 * JOUR

export type Envoi = {
  id: string; client_id: string; etape: 'premier' | 'relance'
  destinataire: string; objet: string; texte: string
  date_prevue: string | null; statut: string
  feu_vert_le: string | null; reponses_verifiees_le: string | null; envoye_le: string | null
}
export type Fiche = {
  id: string; nom: string; entreprise: string | null; email: string; statut: string
  repondu_le: string | null; ne_pas_contacter: boolean; contacte_pour: string | null
}
export type Reglages = { envois_actifs: boolean; max_par_jour: number; delai_relance_jours: number }

const meme = (a?: string | null, b?: string | null) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase()

/** Raison de ne pas envoyer, ou null si tout est en règle. */
export function raisonBlocage(e: Envoi, f: Fiche | undefined, premier: Envoi | undefined, r: Reglages, now: Date): string | null {
  if (!r.envois_actifs) return 'envois désactivés'
  if (e.statut !== 'valide' || !e.feu_vert_le) return 'pas de feu vert'
  if (!e.date_prevue || e.date_prevue > now.toISOString().slice(0, 10)) return 'date non atteinte'
  if (now.getUTCDay() === 0 || now.getUTCDay() === 6) return 'week-end'
  if (!f) return 'fiche introuvable'
  if (f.ne_pas_contacter) return 'ne souhaite plus être contacté'
  if (f.statut !== 'prospect') return 'n\'est plus un prospect'
  if (f.repondu_le) return 'a déjà répondu'
  if (!meme(e.destinataire, f.email)) return 'l\'adresse de la fiche a changé'
  if (e.etape === 'relance') {
    if (!premier || premier.statut !== 'envoye' || !premier.envoye_le) return 'premier email pas encore envoyé'
    if (now.getTime() - new Date(premier.envoye_le).getTime() < r.delai_relance_jours * JOUR) return 'relance trop tôt'
    if (!e.reponses_verifiees_le || now.getTime() - new Date(e.reponses_verifiees_le).getTime() > VALIDITE_CONTROLE) return 'réponses à vérifier avant de relancer'
  }
  return null
}
