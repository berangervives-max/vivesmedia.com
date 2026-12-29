// node --experimental-strip-types scripts/test-prospection.mts
import assert from 'node:assert/strict'
import { raisonBlocage, type Envoi, type Fiche } from '../src/lib/prospection-regles.ts'

const now = new Date('2027-01-12T09:00:00Z') // mardi
const r = { envois_actifs: true, max_par_jour: 3, delai_relance_jours: 7 }
const e: Envoi = { id: 'e', client_id: 'c', etape: 'premier', destinataire: 'a@exemple.test', objet: 'o', texte: 't', date_prevue: '2027-01-12', statut: 'valide', feu_vert_le: '2027-01-10T00:00:00Z', reponses_verifiees_le: null, envoye_le: null }
const f: Fiche = { id: 'c', nom: 'n', entreprise: null, email: 'A@exemple.test', statut: 'prospect', repondu_le: null, ne_pas_contacter: false, contacte_pour: null }
const parti: Envoi = { ...e, statut: 'envoye', envoye_le: '2027-01-05T09:00:00Z' }
const rel: Envoi = { ...e, etape: 'relance', reponses_verifiees_le: '2027-01-11T09:00:00Z' }

const cas: [string, string | null, string | null][] = [
  ['tout en règle', raisonBlocage(e, f, undefined, r, now), null],
  ['interrupteur éteint', raisonBlocage(e, f, undefined, { ...r, envois_actifs: false }, now), 'envois désactivés'],
  ['sans feu vert', raisonBlocage({ ...e, feu_vert_le: null }, f, undefined, r, now), 'pas de feu vert'],
  ['à valider', raisonBlocage({ ...e, statut: 'a_valider' }, f, undefined, r, now), 'pas de feu vert'],
  ['date future', raisonBlocage({ ...e, date_prevue: '2027-01-13' }, f, undefined, r, now), 'date non atteinte'],
  ['samedi', raisonBlocage(e, f, undefined, r, new Date('2027-01-16T09:00:00Z')), 'week-end'],
  ['fiche absente', raisonBlocage(e, undefined, undefined, r, now), 'fiche introuvable'],
  ['opposition', raisonBlocage(e, { ...f, ne_pas_contacter: true }, undefined, r, now), 'ne souhaite plus être contacté'],
  ['devenu client', raisonBlocage(e, { ...f, statut: 'actif' }, undefined, r, now), 'n\'est plus un prospect'],
  ['a répondu', raisonBlocage(rel, { ...f, repondu_le: '2027-01-08T00:00:00Z' }, parti, r, now), 'a déjà répondu'],
  ['adresse changée', raisonBlocage(e, { ...f, email: 'b@exemple.test' }, undefined, r, now), 'l\'adresse de la fiche a changé'],
  ['relance en règle', raisonBlocage(rel, f, parti, r, now), null],
  ['relance sans premier envoi', raisonBlocage(rel, f, e, r, now), 'premier email pas encore envoyé'],
  ['relance trop tôt', raisonBlocage(rel, f, { ...parti, envoye_le: '2027-01-06T09:00:00Z' }, r, now), 'relance trop tôt'],
  ['réponses non vérifiées', raisonBlocage({ ...rel, reponses_verifiees_le: null }, f, parti, r, now), 'réponses à vérifier avant de relancer'],
  ['contrôle périmé', raisonBlocage({ ...rel, reponses_verifiees_le: '2027-01-09T09:00:00Z' }, f, parti, r, now), 'réponses à vérifier avant de relancer'],
]
for (const [nom, obtenu, attendu] of cas) assert.equal(obtenu, attendu, nom)
console.log(`${cas.length} règles vérifiées`)
