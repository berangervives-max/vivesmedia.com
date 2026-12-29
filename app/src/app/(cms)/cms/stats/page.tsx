'use client'
import { useCallback, useEffect, useState } from 'react'
import { commandesService, devisService, facturesService, newsletterService } from '@/services/supabase.service'
import type { Commande, Devis, Facture, Newsletter } from '@/types'
import { enClair } from '@/components/cms/contact'
import { Chargement, Chiffres, Erreur, Tete, euro, pluriel } from '@/components/cms/ui'

const OUTILS = [
  ['Google Search Console', 'Positions et clics sur Google', 'https://search.google.com/search-console'],
  ['PostHog', 'Navigation des visiteurs', 'https://eu.posthog.com'],
  ['Stripe', 'Paiements et abonnements', 'https://dashboard.stripe.com'],
  ['Resend', 'Emails envoyés', 'https://resend.com/emails'],
  ['Supabase', 'Base de données', 'https://supabase.com/dashboard'],
  ['Vercel', 'Mises en ligne', 'https://vercel.com/dashboard'],
]
const ETAPES: [Devis['statut'], string][] = [['nouveau', 'À traiter'], ['contacte', 'Contactées'], ['en_cours', 'En cours'], ['accepte', 'Acceptées'], ['refuse', 'Refusées']]
const cle = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`

function Jauges({ items }: { items: [string, number][] }) {
  const max = Math.max(...items.map(i => i[1]), 1)
  return <div className="bo-jauges">{items.map(([l, n]) => <div key={l}><span>{l}</span><span><i style={{ width: n ? `${(n / max) * 100}%` : 0, minWidth: n ? undefined : 0 }} /></span><b>{n}</b></div>)}</div>
}

export default function ActivitePage() {
  const [b, setB] = useState<{ d: Devis[]; f: Facture[]; c: Commande[]; n: Newsletter[] } | null>(null)
  const [erreur, setErreur] = useState(false)
  const charger = useCallback(() => { Promise.all([devisService.getAll(), facturesService.getAll(), commandesService.getAll(), newsletterService.getAll()]).then(([d, f, c, n]) => { setB({ d, f, c, n }); setErreur(false) }).catch(() => setErreur(true)) }, [])
  useEffect(() => { charger() }, [charger])
  if (erreur || !b) return <><Tete titre="Activité" />{erreur ? <Erreur onRetry={charger} /> : <Chargement />}</>

  const auj = new Date()
  const mois = Array.from({ length: 12 }, (_, i) => new Date(auj.getFullYear(), auj.getMonth() - 11 + i, 1)).map(d => {
    const k = cle(d), ici = (iso: string) => cle(new Date(iso)) === k
    return { l: d.toLocaleDateString('fr-FR', { month: 'short' }), long: d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }), v: Math.round(b.f.filter(f => f.statut === 'payee' && ici(f.created_at)).reduce((s, f) => s + Number(f.montant_ttc), 0) + b.c.filter(c => c.statut === 'paye' && ici(c.created_at)).reduce((s, c) => s + Number(c.montant), 0)) }
  })
  const total = mois.reduce((s, m) => s + m.v, 0), max = Math.max(...mois.map(m => m.v), 1)
  const oui = b.d.filter(d => d.statut === 'accepte').length, tranchees = oui + b.d.filter(d => d.statut === 'refuse').length
  const ce = b.d.filter(d => cle(new Date(d.created_at)) === cle(auj)).length
  const parService = Object.entries(b.d.reduce<Record<string, number>>((a, d) => { const k = enClair(d.service) || 'Non précisé'; a[k] = (a[k] || 0) + 1; return a }, {})).sort((x, y) => y[1] - x[1]).slice(0, 6) as [string, number][]
  const meilleur = mois.reduce((a, m) => (m.v > a.v ? m : a))

  return (
    <>
      <Tete titre="Activité">Factures payées, paiements en ligne et demandes reçues, sur les douze derniers mois.</Tete>
      <Chiffres items={[{ v: euro(total), l: 'Encaissé en 12 mois' }, { v: ce, l: 'Demandes ce mois-ci' }, { v: tranchees ? `${Math.round(oui / tranchees * 100)} %` : 'Aucune', l: tranchees ? `Demandes acceptées, sur ${tranchees}` : 'Demande acceptée ou refusée' }, { v: b.n.filter(x => x.actif).length, l: 'Abonnés à la newsletter' }]} />
      <section>
        <h2>{total ? `Votre meilleur mois : ${meilleur.long}, ${euro(meilleur.v)}` : 'Aucun encaissement sur douze mois'}</h2>
        <div className="bo-barres douze" role="img" aria-label={mois.map(m => `${m.long} : ${euro(m.v)}`).join(', ')} style={{ marginTop: 24 }}>{mois.map((m, i) => <div key={i}><b>{m.v ? euro(m.v) : ''}</b><i style={{ height: `${(m.v / max) * 74}%` }} /><span>{m.l}</span></div>)}</div>
      </section>
      <div className="bo-duo egal" style={{ marginTop: 56 }}>
        <section><h2>Où en sont les demandes</h2><Jauges items={ETAPES.map(([k, l]) => [l, b.d.filter(d => d.statut === k).length])} /></section>
        <section><h2>Ce qui est demandé</h2>{parService.length ? <Jauges items={parService} /> : <p className="bo-note">Aucune demande pour l’instant.</p>}</section>
      </div>
      <section className="bo-section"><h2>Vos autres outils</h2><p className="bo-note" style={{ marginBottom: 14 }}>{pluriel(OUTILS.length, 'accès direct', 'accès directs')}, dans un nouvel onglet.</p>
        <ul className="bo-outils">{OUTILS.map(([n, d, h]) => <li key={n}><a href={h} target="_blank" rel="noopener noreferrer"><strong>{n}</strong><span>{d}</span></a></li>)}</ul></section>
    </>
  )
}
