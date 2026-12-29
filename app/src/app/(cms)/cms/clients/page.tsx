'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { clientsService } from '@/services/supabase.service'
import { Btn, Chargement, Erreur, Etat, Ligne, Onglets, Tete, Vide, confirmer, ilYA, message, pluriel, toast } from '@/components/cms/ui'
import { STATUTS, lire, normTel, telLisible, type Contact } from '@/components/cms/contact'

type Vue = 'a_contacter' | 'contactes' | 'clients' | 'sans' | 'tous'
const PAR_PAGE = 40
const CANAUX: Record<string, string> = { SMS: 'Conseillé par SMS', EMAIL: 'Conseillé par email', RECHERCHE: 'À rechercher', DROP: 'À écarter' }

export default function ContactsPage() {
  const [liste, setListe] = useState<Contact[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [vue, setVue] = useState<Vue>('a_contacter')
  const [q, setQ] = useState('')
  const [secteur, setSecteur] = useState('')
  const [canal, setCanal] = useState('')
  const [tri, setTri] = useState<'potentiel' | 'recent' | 'nom'>('potentiel')
  const [page, setPage] = useState(0)
  const [choix, setChoix] = useState<Set<string> | null>(null)

  const charger = useCallback(() => clientsService.getAll().then(l => { setListe(l); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger(); if (new URLSearchParams(location.search).get('vue') === 'sans') setVue('sans') }, [charger])

  const lus = useMemo(() => (liste || []).map(c => {
    const i = lire(c), joignable = !!(c.email || c.telephone)
    const v: Vue = c.statut !== 'prospect' ? 'clients' : i.contacte ? 'contactes' : joignable ? 'a_contacter' : 'sans'
    const du = !!c.prochaine_action_le && c.prochaine_action_le.slice(0, 10) <= new Date().toISOString().slice(0, 10)
    return { c, i, v, du, texte: [c.nom, c.entreprise, c.email, c.telephone, i.ville, c.secteur, i.dirigeant].join(' ').toLowerCase() }
  }), [liste])
  const n = (v: Vue) => lus.filter(x => x.v === v).length
  const secteurs = useMemo(() => [...new Set(lus.map(x => x.c.secteur).filter(Boolean))].sort() as string[], [lus])
  const canaux = useMemo(() => [...new Set(lus.map(x => x.i.canal).filter(k => CANAUX[k]))], [lus])

  const filtres = useMemo(() => lus
    .filter(x => (vue === 'tous' || x.v === vue || !!q.trim()) && (!secteur || x.c.secteur === secteur) && (!canal || x.i.canal === canal) && x.texte.includes(q.trim().toLowerCase()))
    .sort((a, b) => Number(b.du) - Number(a.du) || (tri === 'nom' ? a.i.entreprise.localeCompare(b.i.entreprise) : tri === 'potentiel' ? b.i.potentiel - a.i.potentiel : 0) || (b.c.created_at || '').localeCompare(a.c.created_at || '')),
    [lus, vue, q, secteur, canal, tri])
  const pages = Math.max(1, Math.ceil(filtres.length / PAR_PAGE)), p = Math.min(page, pages - 1)
  const vers = (f: () => void) => { f(); setPage(0) }

  const supprimer = async () => {
    if (!choix?.size || !(await confirmer({ titre: `Supprimer ${pluriel(choix.size, 'fiche')} ?`, texte: 'Les fiches et leurs notes seront effacées définitivement.', action: 'Supprimer', danger: true }))) return
    let ko = 0
    for (const id of choix) await clientsService.delete(id).catch(e => { ko++; console.error(message(e)) })
    if (ko) toast.error(`${pluriel(ko, 'fiche')} non supprimée(s).`)
    else toast.success('Fiches supprimées.')
    setChoix(null); charger()
  }

  return (
    <>
      <Tete titre="Contacts" actions={choix ? <>
        <Btn v="danger" disabled={!choix.size} onClick={supprimer}>Supprimer{choix.size ? ` (${choix.size})` : ''}</Btn><Btn v="texte" onClick={() => setChoix(null)}>Annuler</Btn>
      </> : <><Btn href="/cms/clients/nouveau">Ajouter un contact</Btn>{!!liste?.length && <Btn v="texte" onClick={() => setChoix(new Set())}>Sélectionner</Btn>}</>} />
      {erreur ? <Erreur quoi="Les contacts" onRetry={charger} /> : !liste ? <Chargement /> : <>
        <div className="bo-filtres">
          <input type="search" className="bo-in" value={q} onChange={e => vers(() => setQ(e.target.value))} placeholder="Nom, ville, email, téléphone" aria-label="Rechercher un contact" />
          <select className="bo-in" value={secteur} onChange={e => vers(() => setSecteur(e.target.value))} aria-label="Métier"><option value="">Tous les métiers</option>{secteurs.map(s => <option key={s}>{s}</option>)}</select>
          {canaux.length > 0 && <select className="bo-in" value={canal} onChange={e => vers(() => setCanal(e.target.value))} aria-label="Canal conseillé"><option value="">Tous les canaux</option>{canaux.map(k => <option key={k} value={k}>{CANAUX[k]}</option>)}</select>}
          <select className="bo-in" value={tri} onChange={e => vers(() => setTri(e.target.value as typeof tri))} aria-label="Trier"><option value="potentiel">Par potentiel</option><option value="recent">Par date</option><option value="nom">Par nom</option></select>
        </div>
        {q.trim() ? <p className="bo-note" role="status" style={{ padding: '12px 0', borderBottom: '1px solid var(--cms-border)', maxWidth: 'none' }}>{pluriel(filtres.length, 'résultat')} dans toute la base</p>
          : <Onglets label="Filtrer les contacts" value={vue} onChange={k => vers(() => setVue(k))} items={[{ k: 'a_contacter', l: 'À contacter', n: n('a_contacter') }, { k: 'contactes', l: 'Contactés', n: n('contactes') }, { k: 'clients', l: 'Clients', n: n('clients') }, { k: 'sans', l: 'Sans coordonnées', n: n('sans') }, { k: 'tous', l: 'Tous', n: lus.length }]} />}
        {!filtres.length ? <Vide titre={liste.length ? 'Aucun contact ici.' : 'Aucun contact pour le moment.'}>{liste.length ? 'Changez de filtre ou de recherche.' : 'Les demandes reçues par le site peuvent être ajoutées aux contacts en un clic.'}</Vide> : (
          <div className="bo-liste" style={{ borderTop: 0 }}>
            {filtres.slice(p * PAR_PAGE, (p + 1) * PAR_PAGE).map(({ c, i, v, du }) => {
              const titre = i.entreprise, coche = choix?.has(c.id)
              return <Ligne key={c.id}
                href={choix ? undefined : `/cms/clients/${c.id}`}
                onClick={choix ? () => setChoix(s => { const t = new Set(s); if (!t.delete(c.id)) t.add(c.id); return t }) : undefined}
                titre={choix ? <><input type="checkbox" readOnly checked={!!coche} tabIndex={-1} aria-label={coche ? 'Sélectionné' : 'Non sélectionné'} style={{ marginRight: 12, accentColor: '#141414' }} />{titre}</> : titre}
                sous={[c.secteur && c.secteur[0].toUpperCase() + c.secteur.slice(1), i.ville].filter(Boolean).join(', ') || 'Métier et ville à compléter'}
                milieu={<>{c.email && <strong>{c.email}</strong>}{c.telephone && <span>{telLisible(c.telephone)}</span>}{!c.email && !c.telephone && 'Aucune coordonnée'}</>}
                etat={du ? <Etat du>{c.prochaine_action || 'À relancer'}</Etat> : <Etat>{v === 'clients' ? STATUTS[c.statut] : v === 'contactes' ? (i.dernier ? `Contacté ${ilYA(i.dernier)}` : 'Contacté') : v === 'a_contacter' ? 'Pas encore contacté' : 'À compléter'}</Etat>}
                fin={choix ? null : c.email ? <a href={`/cms/clients/${c.id}?ecrire=1`}>Écrire</a> : c.telephone ? <a href={`tel:${normTel(c.telephone)}`}>Appeler</a> : <a href={`/cms/clients/${c.id}?modifier=1`}>Compléter</a>} />
            })}
          </div>
        )}
        {pages > 1 && <div className="bo-pages"><span>Page {p + 1} sur {pages}</span><div><Btn v="texte" disabled={!p} onClick={() => { setPage(p - 1); scrollTo(0, 0) }}>Précédente</Btn><Btn v="texte" disabled={p >= pages - 1} onClick={() => { setPage(p + 1); scrollTo(0, 0) }}>Suivante</Btn></div></div>}
      </>}
    </>
  )
}
