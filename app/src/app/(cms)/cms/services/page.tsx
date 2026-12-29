'use client'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { commandesService, devisService, servicesService } from '@/services/supabase.service'
import type { Commande, Devis, Service } from '@/types'
import { enClair } from '@/components/cms/contact'
import { Btn, Champ, Chargement, Erreur, Etat, Ligne, Tete, Vide, confirmer, euro, message, pluriel, toast } from '@/components/cms/ui'
import { Coche, Retour } from '@/components/cms/contenu'

type Saisie = Omit<Service, 'id' | 'created_at' | 'updated_at'>
const NEUF: Saisie = { nom: '', description: '', prix: 0, prix_mensuel: 0, stripe_link: '', stripe_price_id: '', categorie: '', actif: true, image_url: '', ordre: 0 }

export default function OffresPage() {
  const [b, setB] = useState<{ s: Service[]; c: Commande[]; d: Devis[] } | null>(null)
  const [erreur, setErreur] = useState(false)
  const [edit, setEdit] = useState<{ id: string | null; f: Saisie } | null>(null)
  const [occupe, setOccupe] = useState(false)
  const charger = useCallback(() => Promise.all([servicesService.getAll(), commandesService.getAll().catch(() => []), devisService.getAll().catch(() => [])]).then(([s, c, d]) => { setB({ s, c: c as Commande[], d: d as Devis[] }); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger() }, [charger])

  const ouvrir = (s?: Service) => { window.scrollTo(0, 0); setEdit({ id: s?.id ?? null, f: s ? { nom: s.nom, description: s.description || '', prix: s.prix, prix_mensuel: s.prix_mensuel || 0, stripe_link: s.stripe_link || '', stripe_price_id: s.stripe_price_id || '', categorie: s.categorie || '', actif: s.actif, image_url: s.image_url || '', ordre: s.ordre } : { ...NEUF } }) }
  const enregistrer = async (e: FormEvent) => {
    e.preventDefault(); if (!edit) return; setOccupe(true)
    try { if (edit.id) await servicesService.update(edit.id, edit.f); else await servicesService.create(edit.f); setEdit(null); toast.success('Offre enregistrée.'); charger() } catch (x) { toast.error(message(x)) } finally { setOccupe(false) }
  }
  const supprimer = async (id: string, nom: string) => { if (!(await confirmer({ titre: 'Supprimer cette offre ?', texte: `« ${nom} » sera effacée définitivement.`, action: 'Supprimer', danger: true }))) return; try { await servicesService.delete(id); toast.success('Offre supprimée.'); setEdit(null); charger() } catch (x) { toast.error(message(x)) } }

  if (edit) {
    const { f } = edit, poser = (c: Partial<Saisie>) => setEdit(p => p && { ...p, f: { ...p.f, ...c } })
    return (
      <>
        <Retour onClick={() => setEdit(null)}>Offres</Retour>
        <Tete titre={edit.id ? 'Modifier l’offre' : 'Ajouter une offre'} />
        <form onSubmit={enregistrer} className="bo-form">
          <Champ label="Nom"><input className="bo-in" required value={f.nom} onChange={e => poser({ nom: e.target.value })} /></Champ>
          <Champ label="Catégorie"><input className="bo-in" value={f.categorie} onChange={e => poser({ categorie: e.target.value })} /></Champ>
          <Champ label="Prix, en euros"><input className="bo-in" type="number" min={0} step="any" value={f.prix} onChange={e => poser({ prix: Number(e.target.value) })} /></Champ>
          <Champ label="Prix par mois, en euros" aide="0 si l’offre n’est pas un abonnement"><input className="bo-in" type="number" min={0} step="any" value={f.prix_mensuel} onChange={e => poser({ prix_mensuel: Number(e.target.value) })} /></Champ>
          <Champ label="Description" large><textarea className="bo-in" rows={4} value={f.description} onChange={e => poser({ description: e.target.value })} /></Champ>
          <Champ label="Lien de paiement Stripe"><input className="bo-in" type="url" value={f.stripe_link} onChange={e => poser({ stripe_link: e.target.value })} /></Champ>
          <Champ label="Place dans la liste"><input className="bo-in" type="number" value={f.ordre} onChange={e => poser({ ordre: Number(e.target.value) })} /></Champ>
          <Coche checked={f.actif} onChange={v => poser({ actif: v })}>Offre proposée</Coche>
          <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" onClick={() => setEdit(null)}>Annuler</Btn>{edit.id && <Btn v="texte" onClick={() => supprimer(edit.id!, f.nom)}>Supprimer</Btn>}</div>
        </form>
      </>
    )
  }
  const pareil = (a?: string, n?: string) => (enClair(a) || '').toLowerCase() === (n || '').toLowerCase()
  return (
    <>
      <Tete titre="Offres" actions={<Btn onClick={() => ouvrir()}>Ajouter une offre</Btn>}>Vos prestations, avec les demandes et les ventes en ligne reçues pour chacune.</Tete>
      {erreur ? <Erreur quoi="Les offres" onRetry={charger} /> : !b ? <Chargement /> : b.s.length ? <div className="bo-liste">{b.s.map(s => {
        const v = b.c.filter(c => c.statut === 'paye' && pareil(c.service, s.nom)), d = b.d.filter(x => pareil(x.service, s.nom)).length
        return <Ligne key={s.id} onClick={() => ouvrir(s)} titre={s.nom} sous={[Number(s.prix) ? euro(s.prix) : '', s.prix_mensuel ? `${euro(s.prix_mensuel)} par mois` : ''].filter(Boolean).join(', ') || 'Sans prix'}
          milieu={<><strong>{d ? pluriel(d, 'demande') : 'Aucune demande'}</strong><span>{v.length ? `${euro(v.reduce((t, c) => t + Number(c.montant), 0))} vendus en ligne` : ''}</span></>} etat={<Etat>{s.actif ? 'Proposée' : 'Masquée'}</Etat>} fin={<button type="button" onClick={() => ouvrir(s)}>Modifier</button>} />
      })}</div> : <Vide titre="Aucune offre dans la base." />}
    </>
  )
}
