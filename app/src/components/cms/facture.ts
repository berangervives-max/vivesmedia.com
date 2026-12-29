import type { Facture, FactureLigne } from '@/types'
export const ETATS_FACTURE: Record<Facture['statut'], string> = { brouillon: 'Brouillon', envoyee: 'Envoyée', payee: 'Payée', en_retard: 'En retard', annulee: 'Annulée' }
export type FactureSaisie = Omit<Facture, 'id' | 'created_at' | 'updated_at'>
/** Une facture envoyée dont l'échéance est passée est en retard, même si personne n'a changé son statut. */
export const enRetard = (f: Facture) => f.statut === 'en_retard' || (f.statut === 'envoyee' && !!f.date_echeance && f.date_echeance.slice(0, 10) < new Date().toISOString().slice(0, 10))
const arrondi = (n: number) => Math.round(n * 100) / 100
export function totaux(lignes: FactureLigne[], remise: number, tva: number) {
  const ht = arrondi(lignes.reduce((s, l) => s + l.quantite * l.prix_unitaire, 0) * (1 - remise / 100)), t = arrondi(ht * tva / 100)
  return { montant_ht: ht, montant_tva: t, montant_ttc: arrondi(ht + t) }
}
function reglages(): Record<string, string> { try { return JSON.parse(localStorage.getItem('vivesmedia-cms-settings') || '{}') } catch { return {} } }
export function nouvelle(factures: Facture[]): FactureSaisie {
  const r = reglages(), prefixe = r.prefixeFacture || `VM-${new Date().getFullYear()}-`
  const nums = factures.filter(f => f.numero?.startsWith(prefixe)).map(f => parseInt(f.numero.slice(prefixe.length), 10) || 0)
  return {
    numero: `${prefixe}${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`, client_nom: '', client_email: '', client_adresse: '', client_siret: '',
    date_emission: new Date().toISOString().slice(0, 10), date_echeance: new Date(Date.now() + (Number(r.delaiPaiement) || 30) * 864e5).toISOString().slice(0, 10),
    lignes: [{ description: '', quantite: 1, prix_unitaire: 0 }], remise: 0, tva_taux: 0, stripe_payment_link: '', montant_ht: 0, montant_tva: 0, montant_ttc: 0, statut: 'brouillon', notes: '',
  }
}
