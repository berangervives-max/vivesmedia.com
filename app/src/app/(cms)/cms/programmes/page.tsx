'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Btn, Champ, Chargement, Erreur, Etat, Ligne, Tete, Vide, confirmer, message, moment, pluriel, toast, versChamp, versIso } from '@/components/cms/ui'

type Envoi = { prospectId: string; nom?: string; entreprise?: string; id: string; when: string; to: string; statut: string; statutReel?: string | null }
const ETATS: Record<string, string> = { scheduled: 'Programmé', sent: 'Envoyé', delivered: 'Reçu', delivery_delayed: 'Retardé', opened: 'Ouvert', clicked: 'Lien cliqué', bounced: 'Adresse refusée', complained: 'Signalé indésirable', canceled: 'Annulé' }
const etat = (e: Envoi) => ETATS[e.statutReel || ''] || (e.statut === 'annulé' ? 'Annulé' : e.statut === 'envoyé' ? 'Envoyé' : 'Programmé')
const aVenir = (e: Envoi) => (e.statutReel ? e.statutReel === 'scheduled' : e.statut === 'programmé')

export default function ProgrammesPage() {
  const [liste, setListe] = useState<Envoi[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [edit, setEdit] = useState<{ id: string; when: string } | null>(null)
  const [occupe, setOccupe] = useState(false)
  const charger = useCallback(() => fetch('/api/cms/scheduled').then(r => { if (!r.ok) throw 0; return r.json() }).then(d => { setListe(d.items || []); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger() }, [charger])
  const agir = async (corps: Record<string, unknown>, ok: string) => {
    setOccupe(true)
    try {
      const r = await fetch('/api/cms/scheduled', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'La modification a échoué. L’envoi n’a pas changé.')
      setEdit(null); toast.success(ok); await charger()
    } catch (e) { toast.error(message(e)) } finally { setOccupe(false) }
  }
  const annuler = async (e: Envoi) => { if (await confirmer({ titre: 'Annuler cet envoi ?', texte: `L’email prévu pour ${e.entreprise || e.nom || e.to} ne partira pas.`, action: 'Annuler l’envoi', danger: true })) agir({ action: 'cancel', prospectId: e.prospectId, id: e.id }, 'Envoi annulé.') }
  const venir = (liste || []).filter(aVenir), passes = (liste || []).filter(e => !aVenir(e)).reverse()
  return (
    <>
      <Tete titre="Envois programmés">{liste ? (venir.length ? `${pluriel(venir.length, 'email')} ${venir.length > 1 ? 'vont' : 'va'} partir. Vous pouvez changer la date ou annuler jusqu’à l’envoi.` : 'Pour programmer un email, ouvrez la fiche d’un contact.') : null}</Tete>
      {erreur ? <Erreur quoi="Les envois" onRetry={charger} /> : !liste ? <Chargement /> : <>
        {venir.length ? <div className="bo-liste">{venir.map(e => (
          <div key={e.id} className="bo-ligne bo-ligne-lead">
            <div style={{ minWidth: 0 }}><Link className="bo-lien" href={`/cms/clients/${e.prospectId}`}>{e.entreprise || e.nom || e.to}</Link><div className="bo-l-sous">{e.to}</div></div>
            {edit?.id === e.id ? (
              <form className="bo-rang bo-deplace" onSubmit={x => { x.preventDefault(); agir({ action: 'reschedule', prospectId: e.prospectId, id: e.id, when: versIso(edit.when) }, 'Nouvelle date enregistrée.') }}>
                <Champ label="Nouvelle date"><input className="bo-in" type="datetime-local" required min={versChamp(new Date().toISOString())} value={edit.when} onChange={x => setEdit({ id: e.id, when: x.target.value })} /></Champ>
                <Btn type="submit" disabled={occupe}>Enregistrer</Btn><Btn v="texte" onClick={() => setEdit(null)}>Fermer</Btn>
              </form>
            ) : <><Etat>{moment(e.when)}</Etat><div className="bo-rang"><Btn v="texte" disabled={occupe} onClick={() => setEdit({ id: e.id, when: versChamp(e.when) })}>Changer la date</Btn><Btn v="texte" disabled={occupe} onClick={() => annuler(e)}>Annuler l’envoi</Btn></div></>}
          </div>
        ))}</div> : <Vide titre="Aucun envoi programmé." />}
        {passes.length > 0 && <section className="bo-section"><h2>Déjà traités</h2><div className="bo-liste">{passes.map(e => <Ligne key={e.id} href={`/cms/clients/${e.prospectId}`} titre={e.entreprise || e.nom || e.to} sous={e.to} milieu={moment(e.when)} etat={<Etat>{etat(e)}</Etat>} />)}</div></section>}
      </>}
    </>
  )
}
