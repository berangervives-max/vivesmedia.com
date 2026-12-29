'use client'
import { useCallback, useEffect, useState } from 'react'
import { devisService } from '@/services/supabase.service'
import type { Devis } from '@/types'
import { enClair, normTel } from '@/components/cms/contact'
import { Chargement, Erreur, Etat, Ligne, Onglets, Tete, Vide, ilYA, pluriel } from '@/components/cms/ui'

type Vue = 'attente' | 'cours' | 'accepte' | 'refuse' | 'tous'
const ETATS: Record<Devis['statut'], string> = { nouveau: 'À traiter', contacte: 'Contacté', en_cours: 'En cours', accepte: 'Accepté', refuse: 'Refusé' }
const vueDe = (s: Devis['statut']): Vue => s === 'nouveau' ? 'attente' : s === 'contacte' || s === 'en_cours' ? 'cours' : s

export default function DemandesPage() {
  const [liste, setListe] = useState<Devis[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [vue, setVue] = useState<Vue>('attente')
  const [q, setQ] = useState('')
  const charger = useCallback(() => devisService.getAll().then(l => {
    setListe(l); setErreur(false)
    if (!l.some(d => d.statut === 'nouveau')) setVue('tous')
  }).catch(() => setErreur(true)), [])
  useEffect(() => { charger() }, [charger])
  const n = (v: Vue) => liste?.filter(d => vueDe(d.statut) === v).length ?? 0
  const vues = (liste || []).filter(d => q.trim() ? [d.nom, d.email, d.telephone, enClair(d.service), d.message].join(' ').toLowerCase().includes(q.trim().toLowerCase()) : vue === 'tous' || vueDe(d.statut) === vue)

  return (
    <>
      <Tete titre="Demandes de devis">{liste ? (n('attente') ? `${pluriel(n('attente'), 'demande')} à traiter.` : 'Tout est traité.') : null}</Tete>
      {erreur ? <Erreur quoi="Les demandes" onRetry={charger} /> : !liste ? <Chargement /> : <>
        {liste.length > 8 && <div className="bo-filtres"><input type="search" className="bo-in" value={q} onChange={e => setQ(e.target.value)} placeholder="Nom, email, projet" aria-label="Rechercher une demande" /></div>}
        {!q.trim() && <Onglets label="Filtrer les demandes" value={vue} onChange={setVue} items={[{ k: 'attente', l: 'À traiter', n: n('attente') }, { k: 'cours', l: 'En cours', n: n('cours') }, { k: 'accepte', l: 'Acceptées', n: n('accepte') }, { k: 'refuse', l: 'Refusées', n: n('refuse') }, { k: 'tous', l: 'Toutes', n: liste.length }]} />}
        {!vues.length ? <Vide titre="Aucune demande ici.">{liste.length ? 'Changez de filtre ou de recherche.' : 'Les demandes envoyées depuis le site arrivent sur cet écran.'}</Vide> : (
          <div className="bo-liste" style={{ borderTop: q.trim() ? undefined : 0 }}>
            {vues.map(d => <Ligne key={d.id} href={`/cms/devis/${d.id}`} titre={d.nom} sous={`Reçue ${ilYA(d.created_at)}`}
              milieu={<><strong>{enClair(d.service) || 'Projet non précisé'}</strong><span>{enClair(d.budget) || d.message}</span></>}
              etat={<Etat du={d.statut === 'nouveau'}>{ETATS[d.statut]}</Etat>}
              fin={!d.email && d.telephone ? <a href={`tel:${normTel(d.telephone)}`}>Rappeler</a> : <a href={`/cms/devis/${d.id}`}>{d.statut === 'nouveau' ? 'Répondre' : 'Ouvrir'}</a>} />)}
          </div>
        )}
      </>}
    </>
  )
}
