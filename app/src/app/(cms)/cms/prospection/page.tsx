'use client'
import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import type { Envoi, Reglages } from '@/lib/prospection-regles'
import { Btn, Champ, Chargement, Erreur, Etat, Ligne, Onglets, Tete, Vide, confirmer, jour, message, pluriel, toast } from '@/components/cms/ui'

type Ligne_ = Envoi & { erreur?: string | null; client: { id: string; nom: string; entreprise?: string | null; ville?: string | null; dirigeant?: string | null; constat?: string | null; verifie_le?: string | null; source_contact?: string | null; repondu_le?: string | null; ne_pas_contacter?: boolean } | null }
type Vue = 'a_valider' | 'valide' | 'envoye' | 'annule'
type Saisie = Pick<Envoi, 'destinataire' | 'objet' | 'texte' | 'date_prevue'>
const ETAPE = { premier: 'Premier email', relance: 'Relance' }
const qui = (e: Ligne_) => e.client?.entreprise || e.client?.nom || e.destinataire
/** Une vérification de la boîte de réception vaut deux jours (voir prospection-regles). */
const recent = (iso: string | null) => !!iso && Date.now() - new Date(iso).getTime() < 2 * 864e5
const vueDe = (e: Ligne_): Vue => (e.statut === 'erreur' ? 'a_valider' : e.statut === 'en_cours' ? 'valide' : e.statut as Vue)

export default function ProspectionPage() {
  const [d, setD] = useState<{ reglages: Reglages; envois: Ligne_[] } | null>(null)
  const [panne, setPanne] = useState(false)
  const [vue, setVue] = useState<Vue>('a_valider')
  const [edit, setEdit] = useState<{ id: string; f: Saisie } | null>(null)
  const [occupe, setOccupe] = useState('')
  const charger = useCallback(() => fetch('/api/cms/prospection').then(async r => { if (!r.ok) throw 0; setD(await r.json()); setPanne(false) }).catch(() => setPanne(true)), [])
  useEffect(() => { charger() }, [charger])

  const agir = async (corps: object, ok: string, id = 'tout') => {
    setOccupe(id)
    try {
      const r = await fetch('/api/cms/prospection', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'L’action n’a pas abouti.')
      toast.success(ok)
    } catch (e) { toast.error(message(e)) } finally { await charger(); setOccupe('') }
  }
  // Ce qui est affiché est renvoyé tel quel : un texte modifié entre-temps ne peut pas partir.
  const valider = async (e: Ligne_) => { if (await confirmer({ titre: 'Valider cet email ?', texte: `Il partira à ${e.destinataire} à partir du ${jour(e.date_prevue)}${d?.reglages.envois_actifs ? '' : ', une fois les envois autorisés'}.`, action: 'Valider l’email' })) agir({ action: 'valider', id: e.id, destinataire: e.destinataire, objet: e.objet, texte: e.texte, date_prevue: e.date_prevue }, 'Email validé.', e.id) }
  const ecarter = async (e: Ligne_) => { if (await confirmer({ titre: 'Ne pas envoyer cet email ?', texte: `L’email à ${qui(e)} sera écarté.`, action: 'Ne pas envoyer', danger: true })) agir({ action: 'annuler', id: e.id }, 'Email écarté.', e.id) }
  const oppose = async (e: Ligne_) => { if (await confirmer({ titre: `Ne plus contacter ${qui(e)} ?`, texte: 'Aucun email de prospection ne partira plus vers ce contact.', action: 'Ne plus contacter', danger: true })) agir({ action: 'opposition', id: e.client_id }, 'Contact retiré de la prospection.', e.id) }
  const interrupteur = async () => {
    if (!d) return
    if (d.reglages.envois_actifs) return agir({ action: 'desactiver' }, 'Envois arrêtés.')
    if (await confirmer({ titre: 'Autoriser les envois ?', texte: `Les emails validés partiront à leur date, ${d.reglages.max_par_jour} par jour au plus, du lundi au vendredi. Les autres attendront votre validation.`, action: 'Autoriser les envois' })) agir({ action: 'activer' }, 'Envois autorisés.')
  }
  const enregistrer = async () => {
    if (!edit) return
    setOccupe(edit.id)
    try {
      const { data, error } = await createClient().from('prospection_envois').update(edit.f).eq('id', edit.id).select('id')
      if (error) throw error
      if (!data?.length) throw new Error('Cet email n’a pas été modifié. Rechargez la page.')
      setEdit(null); setVue('a_valider'); toast.success('Texte enregistré. Il reste à le valider.'); await charger()
    } catch (e) { toast.error(message(e)) } finally { setOccupe('') }
  }

  const envois = d?.envois || [], n = (v: Vue) => envois.filter(e => vueDe(e) === v).length, vus = envois.filter(e => vueDe(e) === vue)
  const actifs = d?.reglages.envois_actifs
  return (
    <>
      <Tete titre="Prospection" actions={d && <Btn v="contour" onClick={interrupteur} disabled={occupe === 'tout'}>{actifs ? 'Arrêter les envois' : 'Autoriser les envois'}</Btn>}>{d && (actifs ? `Les emails validés partent à leur date, ${d.reglages.max_par_jour} par jour au plus.` : 'Les envois sont arrêtés. Vous pouvez relire et valider, rien ne part.')}</Tete>
      {panne ? <Erreur quoi="Les emails" onRetry={charger} /> : !d ? <Chargement /> : <>
        <Onglets label="Filtrer" value={vue} onChange={v => { setVue(v); setEdit(null) }} items={[{ k: 'a_valider', l: 'À valider', n: n('a_valider') }, { k: 'valide', l: 'Validés', n: n('valide') }, { k: 'envoye', l: 'Envoyés', n: n('envoye') }, { k: 'annule', l: 'Écartés', n: n('annule') }]} />
        {!vus.length ? <Vide titre={vue === 'a_valider' ? 'Aucun email à relire.' : 'Rien ici pour l’instant.'} /> : vue === 'envoye' || vue === 'annule' ? (
          <div className="bo-liste">{vus.map(e => <Ligne key={e.id} href={`/cms/clients/${e.client_id}`} titre={qui(e)} sous={e.destinataire} milieu={<><strong>{e.objet}</strong><span>{ETAPE[e.etape]}{e.envoye_le ? `, ${jour(e.envoye_le)}` : ''}</span></>}
            etat={e.client?.ne_pas_contacter ? 'Ne plus contacter' : e.client?.repondu_le ? 'A répondu' : e.envoye_le ? 'Sans réponse' : 'Écarté'}
            fin={e.envoye_le && !e.client?.repondu_le && !e.client?.ne_pas_contacter ? <button type="button" disabled={occupe === e.id} onClick={() => agir({ action: 'a_repondu', id: e.client_id }, 'Réponse notée, la relance est annulée.', e.id)}>A répondu</button> : ''} />)}</div>
        ) : vus.map(e => {
          const f = edit?.id === e.id ? edit.f : null, poser = (c: Partial<Saisie>) => setEdit(p => p && { ...p, f: { ...p.f, ...c } })
          const premier = envois.find(x => x.client_id === e.client_id && x.etape === 'premier')
          return (
            <article key={e.id} className="bo-courrier">
              <div>
                <Etat du={vue === 'a_valider'}>{ETAPE[e.etape]}</Etat>
                <h2>{qui(e)}</h2>
                <p>{[e.client?.dirigeant, e.client?.ville].filter(Boolean).join(', ')}</p>
                {e.client?.constat && <p>{e.client.constat}{e.client.verifie_le ? ` Vérifié le ${jour(e.client.verifie_le)}.` : ''}</p>}
                {e.client?.source_contact && <p>Adresse trouvée ici : {e.client.source_contact}</p>}
                <Btn v="texte" href={`/cms/clients/${e.client_id}`}>Voir la fiche</Btn>
              </div>
              {f ? <form className="bo-pile" onSubmit={x => { x.preventDefault(); enregistrer() }}>
                <Champ label="Destinataire"><input className="bo-in" type="email" required value={f.destinataire} onChange={x => poser({ destinataire: x.target.value })} /></Champ>
                <Champ label="Objet"><input className="bo-in" required value={f.objet} onChange={x => poser({ objet: x.target.value })} /></Champ>
                <Champ label="Texte"><textarea className="bo-in" required rows={12} value={f.texte} onChange={x => poser({ texte: x.target.value })} /></Champ>
                <Champ label="Date d’envoi"><input className="bo-in" type="date" required value={f.date_prevue || ''} onChange={x => poser({ date_prevue: x.target.value })} /></Champ>
                <div className="bo-rang"><Btn type="submit" disabled={occupe === e.id}>{occupe === e.id ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" onClick={() => setEdit(null)}>Annuler</Btn></div>
              </form> : <div>
                <dl><div><dt>À</dt><dd>{e.destinataire}</dd></div><div><dt>Objet</dt><dd>{e.objet}</dd></div><div><dt>Envoi</dt><dd>{e.date_prevue ? `À partir du ${jour(e.date_prevue)}` : 'Date à choisir'}</dd></div></dl>
                <p className="bo-message">{e.texte}</p>
                {e.erreur && <p className="bo-alerte" role="alert">Le dernier envoi a échoué. {e.erreur}</p>}
                <div className="bo-rang">
                  {vue === 'a_valider' && (e.date_prevue ? <Btn disabled={occupe === e.id} onClick={() => valider(e)}>Valider l’email</Btn> : <Btn onClick={() => setEdit({ id: e.id, f: { destinataire: e.destinataire, objet: e.objet, texte: e.texte, date_prevue: '' } })}>Choisir une date</Btn>)}
                  {vue === 'valide' && e.etape === 'relance' && premier?.statut === 'envoye' && (recent(e.reponses_verifiees_le) ? <span className="bo-note">Boîte de réception vérifiée le {jour(e.reponses_verifiees_le!)}</span> : <Btn disabled={occupe === e.id} onClick={() => agir({ action: 'reponses_verifiees', id: e.id }, 'Vérification notée, valable deux jours.', e.id)}>J’ai vérifié, pas de réponse</Btn>)}
                  {e.statut !== 'en_cours' && <><Btn v="texte" onClick={() => setEdit({ id: e.id, f: { destinataire: e.destinataire, objet: e.objet, texte: e.texte, date_prevue: e.date_prevue } })}>Modifier</Btn><Btn v="texte" disabled={occupe === e.id} onClick={() => ecarter(e)}>Ne pas envoyer</Btn><Btn v="texte" disabled={occupe === e.id} onClick={() => oppose(e)}>Ne plus contacter</Btn></>}
                </div>
              </div>}
            </article>
          )
        })}
        {vue === 'a_valider' && vus.length > 1 && <p className="bo-note" style={{ paddingTop: 24 }}>{pluriel(vus.length, 'email')} à relire, un par un.</p>}
      </>}
    </>
  )
}
