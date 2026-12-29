'use client'
import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { clientsService, devisService } from '@/services/supabase.service'
import type { Devis } from '@/types'
import { enClair, normTel, telLisible } from '@/components/cms/contact'
import { Btn, Chargement, Erreur, Etat, Infos, Tete, Vide, confirmer, ilYA, jour, message, toast } from '@/components/cms/ui'

const ETATS: Record<Devis['statut'], string> = { nouveau: 'À traiter', contacte: 'Contacté', en_cours: 'En cours', accepte: 'Accepté', refuse: 'Refusé' }

export default function DemandePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [d, setD] = useState<Devis | null | undefined>(undefined)
  const [erreur, setErreur] = useState(false)
  const [fiche, setFiche] = useState<string | null>(null)
  const [occupe, setOccupe] = useState(false)

  const charger = useCallback(async () => {
    const sb = createClient()
    const { data, error } = await sb.from('devis').select('*').eq('id', id).maybeSingle()
    setErreur(!!error); setD((data as Devis) ?? null)
    if (!data) return
    if (!data.lu) devisService.update(id, { lu: true }).catch(() => {})
    const cle = data.email ? sb.from('site_clients').select('id').ilike('email', data.email.trim()) : sb.from('site_clients').select('id').eq('telephone', data.telephone || '-')
    const { data: f } = await cle.limit(1)
    setFiche(f?.[0]?.id ?? null)
  }, [id])
  useEffect(() => { charger() }, [charger])

  if (!d) return <><Tete titre="Demande" retour={{ href: '/cms/devis', label: 'Demandes de devis' }} />{d === undefined ? <Chargement /> : erreur ? <Erreur quoi="La demande" onRetry={charger} /> : <Vide titre="Cette demande n’existe plus." action={<Btn v="contour" href="/cms/devis">Voir les demandes</Btn>} />}</>

  const statut = async (s: Devis['statut'], silence?: boolean) => { try { setD(await devisService.update(d.id, { statut: s })); if (!silence) toast.success(`Demande : ${ETATS[s].toLowerCase()}.`) } catch (e) { toast.error(message(e)) } }
  const supprimer = async () => {
    if (!(await confirmer({ titre: `Supprimer la demande de ${d.nom} ?`, texte: 'Le message et les coordonnées seront effacés définitivement.', action: 'Supprimer', danger: true }))) return
    try { await devisService.delete(d.id); toast.success('Demande supprimée.'); router.replace('/cms/devis') } catch (e) { toast.error(message(e)) }
  }
  const ajouter = async () => {
    setOccupe(true)
    try {
      const notes = [d.service && `Projet : ${enClair(d.service)}`, d.budget && `Budget : ${enClair(d.budget)}`, d.message && `Message : ${d.message}`].filter(Boolean).join('\n')
      const c = await clientsService.create({ nom: d.nom, email: d.email || '', telephone: d.telephone || '', entreprise: '', secteur: '', statut: 'prospect', notes, stripe_customer_id: '' })
      setFiche(c.id); toast.success('Ajouté aux contacts.')
    } catch (e) { toast.error(message(e)) } finally { setOccupe(false) }
  }
  const mail = `mailto:${d.email}?subject=${encodeURIComponent('Votre demande de devis, Vives Media')}&body=${encodeURIComponent(`Bonjour ${d.nom.split(' ')[0]},\n\nMerci pour votre demande${d.service ? ` (${enClair(d.service).toLowerCase()})` : ''}.\n\n\n\nBéranger Vives\nvivesmedia.com`)}`
  const contacte = () => { if (d.statut === 'nouveau') statut('contacte', true) }

  return (
    <>
      <Tete titre={d.nom} retour={{ href: '/cms/devis', label: 'Demandes de devis' }} actions={<>
        {d.email && <Btn href={mail} onClick={contacte}>Répondre par email</Btn>}
        {d.telephone && <Btn v={d.email ? 'contour' : 'encre'} href={`tel:${normTel(d.telephone)}`} onClick={contacte}>Appeler</Btn>}
      </>}>Demande reçue {ilYA(d.created_at)}</Tete>
      <div className="bo-rang" style={{ marginBottom: 32 }}>
        <select className="bo-in" style={{ width: 170 }} aria-label="Avancement de la demande" value={d.statut} onChange={e => statut(e.target.value as Devis['statut'])}>{Object.entries(ETATS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        {d.statut === 'nouveau' && <Etat du>Attend votre réponse</Etat>}
      </div>
      <div className="bo-fiche">
        <div style={{ minWidth: 0 }}>
          <h2 style={{ marginBottom: 14 }}>{enClair(d.service) || 'Projet non précisé'}</h2>
          <p className="bo-message">{d.message || 'Aucun message joint à la demande.'}</p>
          <div className="bo-rang" style={{ marginTop: 32 }}>
            {fiche ? <Btn v="contour" href={`/cms/clients/${fiche}`}>Voir la fiche contact</Btn> : <Btn v="contour" disabled={occupe} onClick={ajouter}>{occupe ? 'Ajout…' : 'Ajouter aux contacts'}</Btn>}
            <Btn v="texte" href={`/cms/factures/nouvelle?client=${encodeURIComponent(d.nom)}&email=${encodeURIComponent(d.email || '')}`}>Créer une facture</Btn>
            <Btn v="texte" onClick={supprimer}>Supprimer</Btn>
          </div>
        </div>
        <aside className="bo-cote" style={{ marginTop: 0 }}><section className="bo-coord"><h2>Coordonnées</h2><Infos items={[
          ['Email', d.email && <a href={mail}>{d.email}</a>], ['Téléphone', d.telephone && <a href={`tel:${normTel(d.telephone)}`}>{telLisible(d.telephone)}</a>],
          ['Budget', enClair(d.budget)], ['Reçue le', jour(d.created_at)],
        ]} /></section></aside>
      </div>
    </>
  )
}
