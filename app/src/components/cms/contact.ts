// Lecture d'une fiche contact. Les colonnes dédiées passent d'abord ; quand elles sont vides
// ou pas encore créées, l'information est relue dans les notes (données publiques importées).
import type { Client } from '@/types'

export type Contact = Client & {
  ville?: string | null; code_postal?: string | null; site_web?: string | null; siren?: string | null
  dirigeant?: string | null; fonction?: string | null; origine?: string | null
  contacte_pour?: 'emploi' | 'vives_media' | 'les_deux' | null; potentiel?: number | null
  prochaine_action?: string | null; prochaine_action_le?: string | null; dernier_contact_le?: string | null
}
export const POUR: Record<string, string> = { emploi: 'Emploi', vives_media: 'Vives Media', les_deux: 'Emploi et Vives Media' }
export const STATUTS: Record<Client['statut'], string> = { prospect: 'Prospect', actif: 'Client', pause: 'En pause', termine: 'Terminé' }
/** Les colonnes ajoutées pour la prospection existent-elles dans la base ? */
export const colonnes = (c?: object | null) => !!c && 'prochaine_action' in c

const LEGAL_FORMS = /\b(SARLU|SARL|SASU|SAS|EURL|EIRL|EI|SNC|SCIC|SCI|SCM|SELARL|SELAS|SCOP|GAEC|SCEA|SA|ETS|ETABLISSEMENTS?|MICRO[\s-]?ENTREPRISE|AUTO[\s-]?ENTREPRENEUR)\b\.?/gi
const SMALL_WORDS = new Set(['de', 'du', 'des', 'le', 'la', 'les', 'et', 'd', 'l', 'à', 'au', 'aux', 'en', 'sur'])

export function cleanCompany(raw: string): string {
  let s = (raw || '').trim()
  if (!s) return ''
  s = s.replace(/\([^)]*\)/g, ' ').replace(LEGAL_FORMS, ' ').replace(/\s{2,}/g, ' ').trim()
  const letters = s.replace(/[^A-Za-zÀ-ÿ]/g, '')
  // Open data tout en MAJUSCULES → Title Case (en gardant les mots de liaison en minuscule)
  if (letters && letters === letters.toUpperCase()) {
    s = s.toLowerCase().split(/\s+/).map((w, i) =>
      i > 0 && SMALL_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)
    ).join(' ')
  }
  return s.trim()
}

// Prénom du dirigeant pour personnaliser l'accroche (heuristique INSEE : le prénom
// n'est pas en MAJUSCULES, contrairement au NOM). Retourne '' si rien d'exploitable.
export function firstNameOf(dirigeant: string): string {
  const parts = (dirigeant || '').replace(/\b(M\.?|Mme\.?|Mr\.?|Monsieur|Madame|Dr\.?)\b/gi, '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return ''
  const pick = parts.find(p => p && p !== p.toUpperCase()) || parts[parts.length - 1]
  if (pick.length < 2) return ''
  return pick.charAt(0).toUpperCase() + pick.slice(1).toLowerCase()
}

// Email personnalisé stocké dans les notes (marqueur). S'il existe, il remplace le 1er contact générique.
function parseCustomEmail(notes?: string): { subject: string; body: string } | null {
  const n = notes || ''
  const MARK = '==== EMAIL PERSONNALISÉ ===='
  const i = n.indexOf(MARK)
  if (i === -1) return null
  const block = n.slice(i + MARK.length).trim()
  const m = block.match(/^Objet\s*:\s*(.+)$/m)
  if (!m) return null
  const subject = m[1].trim()
  const body = block.slice(block.indexOf(m[0]) + m[0].length).trim()
  if (!body) return null
  return { subject, body }
}


const NAF_LABELS: Record<string, string> = {
  '56.10A': 'Restauration traditionnelle', '56.10C': 'Restauration rapide', '10.71C': 'Boulangerie-pâtisserie', '56.21Z': 'Traiteur', '47.25Z': 'Caviste', '47.22Z': 'Boucherie',
  '96.02A': 'Coiffure', '96.02B': 'Soins de beauté', '86.90E': 'Ostéopathie', '86.90D': 'Kinésithérapie', '86.23Z': 'Dentiste',
  '43.22A': 'Plomberie / chauffage', '43.21A': 'Électricité', '43.32A': 'Menuiserie', '25.12Z': 'Menuiserie métal', '47.52A': 'Bricolage', '47.52B': 'Bricolage', '43.34Z': 'Peinture', '43.33Z': 'Carrelage', '81.30Z': 'Paysagiste',
  '47.76Z': 'Fleuriste', '47.78A': 'Opticien', '45.20A': 'Entretien auto', '45.11Z': 'Vente auto', '68.31Z': 'Agence immobilière', '74.20Z': 'Photographe', '93.13Z': 'Salle de sport', '85.53Z': 'Auto-école', '71.11Z': 'Architecte',
}

export const normTel = (t?: string | null) => (t || '').replace(/[\s.\-]/g, '').replace(/^(\+|00)33/, '0')
export const estMobile = (t?: string | null) => /^0[67]/.test(normTel(t))
export const telLisible = (t?: string | null) => { const n = normTel(t); return /^0\d{9}$/.test(n) ? n.replace(/(\d\d)(?=\d)/g, '$1 ') : (t || '') }

export function lire(c: Contact) {
  const n = c.notes || ''
  const g = (re: RegExp) => (n.match(re) || [])[1]?.trim() || ''
  let site = c.site_web || g(/·\s*ENRICHI[^·]*site\s+(https?:\/\/\S+)/i) || g(/site\s+(https?:\/\/[^\s·\]]+)/i) || g(/site\s+([a-z0-9.-]+\.[a-z]{2,})/i)
  if (site && !site.startsWith('http')) site = `https://${site}`
  const eff = g(/effectif\s+(\S+?)(?:\s·|$)/i)
  const autreMobile = g(/Mobile[:\s]+(0[67](?:[\s.\-]?\d{2}){4})/i)
  const autreFixe = g(/Fixe[:\s]+(0[1-9](?:[\s.\-]?\d{2}){4})/i)
  const naf = g(/NAF\s+([0-9.A-Z]+)/i)
  const nb = g(/score\s+(\d+)\/10/i)
  const envois = [...n.matchAll(/(?:EMAIL|SMS) ENVOYÉ le (\d{2})\/(\d{2})\/(\d{4})/g)].map(m => `${m[3]}-${m[2]}-${m[1]}`).sort()
  return {
    entreprise: cleanCompany(c.entreprise || c.nom) || c.nom,
    ville: c.ville || g(/·\s*([^·]+?)\s*\(\d{5}\)/), cp: c.code_postal || g(/\((\d{5})\)/),
    site, sansSite: !site && /site=aucun|site=invalide/i.test(n),
    siren: c.siren || g(/SIREN\s+(\d{9})/i),
    dirigeant: c.dirigeant || g(/dirigeant\s+([^·]+?)(?:\s·|$)/i) || g(/·\s*dir\.\s*([^·\]]+?)(?:\s*\(|·|\])/i),
    activite: NAF_LABELS[naf] || c.secteur || '', creation: g(/créé\s+(\d{4})/i),
    effectif: eff && !['NN', '?'].includes(eff) ? eff : '',
    ca: g(/CA\s+\d{4}\s+([\d\s.  ]+?)\s*€/i), caAn: g(/CA\s+(\d{4})\s/i),
    /** 1 à 3. L'ancienne note sur 10 est ramenée sur 3. */
    potentiel: c.potentiel || (nb ? (+nb >= 8 ? 3 : +nb >= 5 ? 2 : 1) : 0),
    canal: g(/reco=([A-Z]+)/),
    mobile: estMobile(c.telephone) ? c.telephone! : autreMobile,
    fixe: c.telephone && !estMobile(c.telephone) ? c.telephone : autreFixe,
    contacte: envois.length > 0 || /(EMAIL|SMS) ENVOYÉ/.test(n) || !!c.dernier_contact_le,
    dernier: c.dernier_contact_le || envois[envois.length - 1] || '',
    audit: g(/AUDIT [\d/]+: (\d+\/100)/),
  }
}
export const POTENTIEL = ['', 'Faible', 'Moyen', 'Fort']

// Notes saisies à la main, sans les données importées ni les repères techniques (conservés dans la base).
export const notesLisibles = (n?: string) => (n || '').split('==== EMAIL PERSONNALISÉ ====')[0]
  .replace(/\[(ENVOI_PROGRAMME|clean|STRICT|DESC|ENRICHI)[^\]]*\]/gi, '').replace(/·\s*(?=(·|$))/g, '').trim()

function emailPrepare(notes?: string) {
  const bloc = (notes || '').split('==== EMAIL PERSONNALISÉ ====')[1]?.trim()
  const m = bloc?.match(/^Objet\s*:\s*(.+)$/m)
  if (!bloc || !m) return null
  const corps = bloc.slice(bloc.indexOf(m[0]) + m[0].length).trim()
  return corps ? { objet: m[1].trim(), corps } : null
}

const SIGNATURE = '\n\nBonne journée,\nBéranger Vives\nvivesmedia.com'
export type Modele = { k: string; label: string; objet: string; corps: string }
/** Modèles d'email : courts, une seule question, aucun prix ni chiffre non sourcé. */
export function modeles(c: Contact): Modele[] {
  const i = lire(c), e = i.entreprise, lieu = i.ville ? ` à ${i.ville}` : ''
  const prenom = firstNameOf(i.dirigeant), bonjour = prenom ? `Bonjour ${prenom},` : 'Bonjour,'
  const pret = emailPrepare(c.notes)
  return [
    pret ? { k: 'contact', label: 'Premier contact, préparé', objet: pret.objet, corps: pret.corps }
      : i.site ? { k: 'contact', label: 'Premier contact', objet: `Le site de ${e} sur mobile`, corps: `${bonjour}\n\nJe vous écris au sujet du site de ${e}${lieu}. Sur un téléphone, quelques détails suffisent à faire repartir un visiteur avant qu’il vous contacte.\n\nJe crée et je refais des sites pour les entreprises (vivesmedia.com), pensés d’abord pour le mobile et la recherche locale.\n\nVoulez-vous que je vous montre en 10 minutes ce qui peut être amélioré ?${SIGNATURE}` }
        : { k: 'contact', label: 'Premier contact', objet: `${e} sur Google`, corps: `${bonjour}\n\n${i.sansSite ? `J’ai cherché ${e}${lieu} sur Google et je n’ai pas trouvé votre site.` : `Je vous écris au sujet de la présence de ${e}${lieu} sur Google.`}\n\nJe crée des sites pour les entreprises (vivesmedia.com), avec le référencement local et la fiche Google, pour que vos clients vous trouvent et vous contactent.\n\nVoulez-vous que je vous montre ce que cela donnerait pour ${e} ?${SIGNATURE}` },
    { k: 'relance', label: 'Relance', objet: `Re : ${e}`, corps: `${bonjour}\n\nJe reviens vers vous au sujet de mon message précédent. Aucun souci si ce n’est pas le moment.\n\nSi le sujet vous intéresse, répondez-moi simplement « oui » et je vous envoie mes idées.${SIGNATURE}` },
    { k: 'rdv', label: 'Proposer un rendez-vous', objet: `15 minutes pour ${e} ?`, corps: `${bonjour}\n\nJe vous propose un échange de 15 minutes : je vous montre deux ou trois choses simples pour que ${e} reçoive plus de demandes par son site et par Google.\n\nQuel créneau vous arrange ?${SIGNATURE}` },
    { k: 'gmb', label: 'Fiche Google', objet: `La fiche Google de ${e}`, corps: `${bonjour}\n\nQuand quelqu’un cherche votre métier${lieu} sur Google, la fiche et les avis pèsent dans son choix. J’aide les entreprises à y apparaître correctement.\n\nEst-ce un sujet pour ${e} en ce moment ?${SIGNATURE}` },
  ]
}
export function modeleAnalyse(c: Contact, points: string[]): Modele {
  const i = lire(c), prenom = firstNameOf(i.dirigeant), s = points.length > 1 ? 's' : ''
  return { k: 'audit', label: 'D’après l’analyse', objet: `${points.length} point${s} à améliorer sur le site de ${i.entreprise}`,
    corps: `${prenom ? `Bonjour ${prenom},` : 'Bonjour,'}\n\nJ’ai regardé le site de ${i.entreprise}${i.ville ? ` à ${i.ville}` : ''} en détail. J’ai relevé ${points.length} point${s} à améliorer :\n\n${points.map((p, n) => `${n + 1}. ${p.replace(/ — /g, ', ')}`).join('\n')}\n\nVoulez-vous que je vous montre comment les corriger en 10 minutes ?${SIGNATURE}` }
}
export const smsPropose = (c: Contact) => { const i = lire(c); return `Bonjour, Béranger de vivesmedia.com. Je crée des sites pour les entreprises${i.ville ? ` de ${i.ville}` : ''}. Seriez-vous ouvert à un échange rapide ?` }

const CHOIX: Record<string, string> = { rappel: 'Demande de rappel', 'non-defini': 'Pas encore défini' }
/** Les choix du formulaire arrivent en identifiants (« site-vitrine ») : on les écrit en clair. */
export const enClair = (v?: string | null) => !v ? '' : CHOIX[v] || (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) ? v[0].toUpperCase() + v.slice(1).replace(/-/g, ' ') : v)
