'use client'
import { useCallback, useEffect, useState } from 'react'
import { Btn, Chargement, Erreur, Etat, Ligne, Tete, Vide, pluriel, toast } from '@/components/cms/ui'
import { lireReglages } from '@/components/cms/reglages'

type Rdv = { id: string; title: string; start: string; end?: string; allDay: boolean; location?: string; hangoutLink?: string; htmlLink?: string }
type Reponse = { ok: true; events: Rdv[] } | { ok: false; reason: 'no_sa' | 'forbidden' | 'error'; saEmail?: string }

const nomJour = (iso: string) => {
  const n = Math.round((new Date(iso).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5)
  const d = new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  return n === 0 ? `Aujourd’hui, ${d}` : n === 1 ? `Demain, ${d}` : d[0].toUpperCase() + d.slice(1)
}
const h = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

export default function AgendaPage() {
  const [r, setR] = useState<Reponse | null>(null)
  const [liens, setLiens] = useState({ reservation: '', nouveau: '' })
  const charger = useCallback(() => { fetch('/api/cms/agenda').then(x => x.json()).then(setR).catch(() => setR({ ok: false, reason: 'error' })) }, [])
  useEffect(() => { charger(); const s = lireReglages(); setLiens({ reservation: s.calendlyUrl, nouveau: s.googleAgendaUrl }) }, [charger])
  const copier = async (t: string, ok: string) => { try { await navigator.clipboard.writeText(t); toast.success(ok) } catch { toast.error('La copie a été bloquée par le navigateur.') } }

  const jours = r?.ok ? r.events.reduce<Record<string, Rdv[]>>((a, e) => { (a[nomJour(e.start)] ??= []).push(e); return a }, {}) : {}
  return (
    <>
      <Tete titre="Agenda" actions={liens.nouveau && <><Btn externe href={liens.nouveau}>Créer un rendez-vous</Btn>{liens.reservation && <Btn v="contour" onClick={() => copier(liens.reservation, 'Lien de réservation copié.')}>Copier le lien de réservation</Btn>}</>}>
        {r?.ok ? (r.events.length ? `${pluriel(r.events.length, 'rendez-vous', 'rendez-vous')} à venir.` : 'Aucun rendez-vous à venir.') : null}
      </Tete>
      {!r ? <Chargement /> : r.ok ? (r.events.length ? Object.entries(jours).map(([j, evs]) => (
        <section key={j} className="bo-jour"><h2>{j}</h2><div className="bo-liste">{evs.map(e => (
          <Ligne key={e.id} titre={e.title} sous={e.location} etat={<Etat>{e.allDay ? 'Journée entière' : `${h(e.start)}${e.end ? ` à ${h(e.end)}` : ''}`}</Etat>}
            fin={e.hangoutLink ? <a href={e.hangoutLink} target="_blank" rel="noopener noreferrer">Rejoindre</a> : e.htmlLink ? <a href={e.htmlLink} target="_blank" rel="noopener noreferrer">Ouvrir</a> : null} />
        ))}</div></section>
      )) : <Vide titre="Votre agenda est libre.">Les rendez-vous pris depuis le site et ceux que vous créez dans Google Agenda s’affichent ici.</Vide>)
        : r.reason === 'error' ? <Erreur quoi="Les rendez-vous" onRetry={charger} /> : (
          <Vide titre="Google Agenda n’est pas encore partagé avec le back-office." action={<div className="bo-rang" style={{ marginTop: 20 }}>{r.saEmail && <Btn className="sans-marge" onClick={() => copier(r.saEmail!, 'Adresse copiée.')}>Copier l’adresse à ajouter</Btn>}<Btn v="contour" externe href="https://calendar.google.com/calendar/r/settings">Ouvrir les réglages Google</Btn><Btn v="texte" onClick={charger}>Vérifier de nouveau</Btn></div>}>
            Dans les réglages de Google Agenda, ouvrez votre agenda, puis « Partager avec des personnes ». Ajoutez l’adresse copiée avec le droit « Voir tous les détails ». Vos rendez-vous apparaîtront ici.
          </Vide>
        )}
    </>
  )
}
