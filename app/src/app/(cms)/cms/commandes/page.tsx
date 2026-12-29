'use client'
import { useCallback, useEffect, useState } from 'react'
import { commandesService } from '@/services/supabase.service'
import type { Commande } from '@/types'
import { Btn, Chargement, Chiffres, Erreur, Etat, Ligne, Tete, Vide, euro, jour } from '@/components/cms/ui'

const ETATS: Record<string, string> = { en_attente: 'En attente', paye: 'Payé', rembourse: 'Remboursé', annule: 'Annulé' }
const STRIPE: Record<string, string> = { succeeded: 'Payé', pending: 'En cours', failed: 'Refusé' }
type Stripe = { disponible: number; enRoute: number; paiements: { id: string; montant: number; statut: string; client: string; date: string; description: string }[] }

export default function PaiementsPage() {
  const [liste, setListe] = useState<Commande[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [stripe, setStripe] = useState<Stripe | null | false>(null)
  const charger = useCallback(() => commandesService.getAll().then(l => { setListe(l); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger(); fetch('/api/cms/stripe').then(r => r.ok ? r.json() : Promise.reject()).then(setStripe).catch(() => setStripe(false)) }, [charger])
  const paye = (liste || []).filter(c => c.statut === 'paye').reduce((s, c) => s + Number(c.montant), 0)
  return (
    <>
      <Tete titre="Paiements" actions={<Btn v="contour" externe href="https://dashboard.stripe.com">Ouvrir Stripe</Btn>}>Les paiements par carte passés sur le site.</Tete>
      {erreur ? <Erreur quoi="Les paiements" onRetry={charger} /> : !liste ? <Chargement /> : <>
        <Chiffres items={[{ v: euro(paye), l: 'Encaissé sur le site' }, ...(stripe ? [{ v: euro(stripe.disponible), l: 'Disponible chez Stripe' }, { v: euro(stripe.enRoute), l: 'En route vers la banque' }] : [])]} />
        {stripe === false && <p className="bo-note" role="status" style={{ marginBottom: 32 }}>Stripe n’a pas répondu : le solde n’est pas affiché. La clé se vérifie sur Vercel.</p>}
        {!liste.length ? <Vide titre="Aucun paiement pour le moment." /> : <div className="bo-liste">{liste.map(c => <Ligne key={c.id} titre={c.client_nom || c.client_email || 'Client inconnu'} sous={c.service || c.client_email} milieu={<><strong className="bo-montant">{euro(c.montant)}</strong><span>{jour(c.created_at)}</span></>} etat={<Etat>{ETATS[c.statut] || c.statut}</Etat>} />)}</div>}
        {stripe && stripe.paiements.length > 0 && <section className="bo-section"><h2>Derniers paiements chez Stripe</h2><div className="bo-liste">{stripe.paiements.map(p => <Ligne key={p.id} titre={p.client === '—' ? 'Client inconnu' : p.client} sous={p.description} milieu={<><strong className="bo-montant">{euro(p.montant)}</strong><span>{jour(p.date)}</span></>} etat={<Etat>{STRIPE[p.statut] || p.statut}</Etat>} />)}</div></section>}
      </>}
    </>
  )
}
