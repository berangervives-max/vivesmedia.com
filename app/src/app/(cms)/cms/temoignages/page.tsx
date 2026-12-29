'use client'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { temoignagesService } from '@/services/supabase.service'
import type { Temoignage } from '@/types'
import { lireReglages } from '@/components/cms/reglages'
import { Btn, Champ, Chargement, Erreur, Etat, Ligne, Tete, Vide, confirmer, message, pluriel, toast } from '@/components/cms/ui'
import { Coche, Retour } from '@/components/cms/contenu'

type Saisie = Omit<Temoignage, 'id' | 'created_at'>
const NEUF: Saisie = { nom: '', entreprise: '', texte: '', note: 5, actif: false }

export default function TemoignagesPage() {
  const [liste, setListe] = useState<Temoignage[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [edit, setEdit] = useState<{ id: string | null; f: Saisie } | null>(null)
  const [occupe, setOccupe] = useState(false)
  const charger = useCallback(() => temoignagesService.getAll().then(l => { setListe(l); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger() }, [charger])

  const demander = () => {
    const url = lireReglages().googleReviewUrl
    if (!url) { toast.error('Ajoutez d’abord votre lien d’avis Google dans les réglages.'); return }
    const corps = `Bonjour,\n\nVotre site est en ligne depuis quelque temps. Si vous en êtes satisfait, un avis Google m’aiderait beaucoup :\n${url}\n\nMerci,\nBéranger Vives\nvivesmedia.com`
    window.location.href = `mailto:?subject=${encodeURIComponent('Votre avis sur notre collaboration')}&body=${encodeURIComponent(corps)}`
  }
  const enregistrer = async (e: FormEvent) => {
    e.preventDefault(); if (!edit) return; setOccupe(true)
    try { if (edit.id) await temoignagesService.update(edit.id, edit.f); else await temoignagesService.create(edit.f); setEdit(null); toast.success('Témoignage enregistré.'); charger() } catch (x) { toast.error(message(x)) } finally { setOccupe(false) }
  }
  const supprimer = async (id: string, nom: string) => { if (!(await confirmer({ titre: 'Supprimer ce témoignage ?', texte: `Celui de ${nom} sera effacé définitivement.`, action: 'Supprimer', danger: true }))) return; try { await temoignagesService.delete(id); toast.success('Témoignage supprimé.'); setEdit(null); charger() } catch (x) { toast.error(message(x)) } }

  if (edit) {
    const { f } = edit, poser = (c: Partial<Saisie>) => setEdit(p => p && { ...p, f: { ...p.f, ...c } })
    return (
      <>
        <Retour onClick={() => setEdit(null)}>Témoignages</Retour>
        <Tete titre={edit.id ? 'Modifier le témoignage' : 'Ajouter un témoignage'} />
        <form onSubmit={enregistrer} className="bo-form">
          <Champ label="Nom"><input className="bo-in" required value={f.nom} onChange={e => poser({ nom: e.target.value })} /></Champ>
          <Champ label="Entreprise"><input className="bo-in" value={f.entreprise} onChange={e => poser({ entreprise: e.target.value })} /></Champ>
          <Champ label="Texte" aide="Les mots exacts du client" large><textarea className="bo-in" required rows={5} value={f.texte} onChange={e => poser({ texte: e.target.value })} /></Champ>
          <Champ label="Note"><select className="bo-in" value={f.note} onChange={e => poser({ note: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} sur 5</option>)}</select></Champ>
          <div className="large"><Coche checked={f.actif} onChange={v => poser({ actif: v })}>Visible sur le site</Coche></div>
          <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" onClick={() => setEdit(null)}>Annuler</Btn>{edit.id && <Btn v="texte" onClick={() => supprimer(edit.id!, f.nom)}>Supprimer</Btn>}</div>
        </form>
      </>
    )
  }
  return (
    <>
      <Tete titre="Témoignages" actions={<><Btn onClick={() => { window.scrollTo(0, 0); setEdit({ id: null, f: { ...NEUF } }) }}>Ajouter un témoignage</Btn><Btn v="contour" onClick={demander}>Demander un avis</Btn></>}>{liste ? `${pluriel(liste.filter(t => t.actif).length, 'témoignage')} sur le site.` : null}</Tete>
      {erreur ? <Erreur quoi="Les témoignages" onRetry={charger} /> : !liste ? <Chargement /> : liste.length ? <div className="bo-liste">{liste.map(t => (
        <Ligne key={t.id} onClick={() => setEdit({ id: t.id, f: { nom: t.nom, entreprise: t.entreprise || '', texte: t.texte, note: t.note, actif: t.actif } })} titre={t.nom} sous={t.entreprise} milieu={<><strong>{t.note} sur 5</strong><span>{t.texte}</span></>} etat={<Etat>{t.actif ? 'En ligne' : 'Masqué'}</Etat>} fin={<button type="button" onClick={() => setEdit({ id: t.id, f: { nom: t.nom, entreprise: t.entreprise || '', texte: t.texte, note: t.note, actif: t.actif } })}>Modifier</button>} />
      ))}</div> : <Vide titre="Aucun témoignage.">Demandez un avis à un client après la mise en ligne de son site.</Vide>}
    </>
  )
}
