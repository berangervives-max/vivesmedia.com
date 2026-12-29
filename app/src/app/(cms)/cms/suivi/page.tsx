'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Chargement, Chiffres, Erreur, Etat, Ligne, Onglets, Tete, Vide, moment } from '@/components/cms/ui'

type Evt = { id: string; type: string; payload: { to?: string; subject?: string; kind?: string; link?: string; note?: string; at?: string; scheduled?: boolean } | null; created_at: string; client: { id: string; nom: string; secteur?: string } | null }
const ACTE: Record<string, string> = { prospect_email: 'Email envoyé', email_open: 'Email ouvert', email_click: 'Lien cliqué', email_bounce: 'Adresse refusée', prospect_call: 'Appel', prospect_sms: 'SMS', prospect_whatsapp: 'WhatsApp' }
type Vue = 'tous' | 'prospect_email' | 'email_open' | 'email_click' | 'tel' | 'email_bounce'
const TEL = ['prospect_call', 'prospect_sms', 'prospect_whatsapp']

export default function SuiviPage() {
  const [evts, setEvts] = useState<Evt[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [vue, setVue] = useState<Vue>('tous')
  const [q, setQ] = useState('')
  const [n, setN] = useState(60)
  const charger = useCallback(() => { fetch('/api/cms/prospect-activity?feed=1').then(r => { if (!r.ok) throw 0; return r.json() }).then(d => { setEvts(d.events || []); setErreur(false) }).catch(() => setErreur(true)) }, [])
  useEffect(() => { charger() }, [charger])
  const dans = (e: Evt, v: Vue) => v === 'tous' || (v === 'tel' ? TEL.includes(e.type) : e.type === v)
  const c = (v: Vue) => (evts || []).filter(e => dans(e, v)).length
  const nom = (e: Evt) => e.client?.nom || e.payload?.to || 'Contact supprimé'
  const vues = (evts || []).filter(e => dans(e, vue) && (!q || nom(e).toLowerCase().includes(q.toLowerCase())))
  return (
    <>
      <Tete titre="Suivi des échanges">Qui a été contacté, moment, et ce qui a été ouvert.</Tete>
      {erreur ? <Erreur quoi="Les échanges" onRetry={charger} /> : !evts ? <Chargement /> : <>
        <Chiffres items={[{ v: c('prospect_email'), l: 'Emails envoyés' }, { v: c('email_open'), l: 'Ouvertures' }, { v: c('email_click'), l: 'Clics' }, { v: c('tel'), l: 'Appels et messages' }]} />
        <div className="bo-filtres"><input className="bo-in" type="search" aria-label="Chercher un contact" placeholder="Nom ou email" value={q} onChange={e => setQ(e.target.value)} /></div>
        <Onglets label="Filtrer les échanges" value={vue} onChange={v => { setVue(v); setN(60) }} items={[{ k: 'tous', l: 'Tout' }, { k: 'prospect_email', l: 'Envoyés' }, { k: 'email_open', l: 'Ouverts' }, { k: 'email_click', l: 'Clics' }, { k: 'tel', l: 'Appels et messages' }, { k: 'email_bounce', l: 'Adresses refusées' }]} />
        {!vues.length ? <Vide titre="Aucun échange ici.">Vos emails, appels et messages s’ajoutent automatiquement.</Vide> : <div className="bo-liste">{vues.slice(0, n).map(e => {
          const le = e.payload?.at || e.created_at, futur = !!e.payload?.scheduled && new Date(le).getTime() > Date.now()
          return <Ligne key={e.id} href={e.client ? `/cms/clients/${e.client.id}` : undefined} titre={nom(e)} sous={e.client?.secteur}
            milieu={<><strong>{futur ? 'Email programmé' : ACTE[e.type] || 'Échange'}</strong><span>{e.payload?.subject || e.payload?.note || e.payload?.link || ''}</span></>}
            etat={<Etat>{moment(le)}</Etat>} fin={e.client ? <Link href={`/cms/clients/${e.client.id}`} tabIndex={-1} aria-hidden>Ouvrir</Link> : null} />
        })}</div>}
        {vues.length > n && <div className="bo-pages"><span>{n} sur {vues.length}</span><button type="button" className="bo-btn bo-btn-texte" onClick={() => setN(n + 60)}>Afficher la suite</button></div>}
      </>}
    </>
  )
}
