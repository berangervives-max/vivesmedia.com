'use client'
import { useState } from 'react'
import { clientsService } from '@/services/supabase.service'
import type { Client } from '@/types'
import { Btn, Champ, message, toast } from './ui'
import { POTENTIEL, POUR, STATUTS, colonnes, normTel, type Contact } from './contact'

const VIDE = { nom: '', entreprise: '', email: '', telephone: '', secteur: '', statut: 'prospect', notes: '' }
const EXTRA = ['ville', 'code_postal', 'site_web', 'siren', 'dirigeant', 'fonction', 'origine', 'contacte_pour', 'potentiel', 'prochaine_action', 'prochaine_action_le'] as const

/** Création et modification d'une fiche. Les champs de prospection n'apparaissent que si la base les connaît. */
export default function ContactForm({ contact, etendu, onFini, onAnnuler }: { contact?: Contact; etendu?: boolean; onFini: (c: Contact) => void; onAnnuler: () => void }) {
  const plus = etendu ?? colonnes(contact)
  const [f, setF] = useState<Record<string, string>>(() => {
    const o: Record<string, string> = { ...VIDE }
    for (const k of [...Object.keys(VIDE), ...(plus ? EXTRA : [])]) o[k] = String((contact as unknown as Record<string, unknown>)?.[k] ?? o[k] ?? '')
    if (plus) o.prochaine_action_le = o.prochaine_action_le.slice(0, 10)
    return o
  })
  const [err, setErr] = useState<Record<string, string>>({})
  const [envoi, setEnvoi] = useState(false)
  const champ = (k: string) => ({ value: f[k], 'aria-invalid': !!err[k] || undefined, className: 'bo-in', onChange: (e: { target: { value: string } }) => { setF(p => ({ ...p, [k]: e.target.value })); setErr(p => ({ ...p, [k]: '' })) } })

  const enregistrer = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const e: Record<string, string> = {}
    if (!f.nom.trim() && !f.entreprise.trim()) e.entreprise = 'Indiquez l’entreprise ou le nom du contact.'
    if (f.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) e.email = 'Cette adresse n’est pas complète.'
    if (f.telephone.trim() && !/^\+?\d{9,15}$/.test(normTel(f.telephone))) e.telephone = 'Ce numéro n’est pas complet.'
    if (f.siren?.trim() && !/^\d{9}$/.test(f.siren.replace(/\s/g, ''))) e.siren = 'Le SIREN compte 9 chiffres.'
    if (Object.keys(e).length) { setErr(e); return }
    setEnvoi(true)
    try {
      const base = { nom: f.nom.trim() || f.entreprise.trim(), entreprise: f.entreprise.trim(), email: f.email.trim(), telephone: f.telephone.trim(), secteur: f.secteur.trim(), statut: f.statut as Client['statut'], notes: f.notes }
      const suite = plus ? Object.fromEntries(EXTRA.map(k => [k, k === 'potentiel' ? Number(f[k]) || null : k === 'siren' ? f[k].replace(/\s/g, '') || null : f[k].trim() || null])) : {}
      const donnees = { ...base, ...suite }
      const r = contact ? await clientsService.update(contact.id, donnees) : await clientsService.create(donnees)
      toast.success(contact ? 'Fiche enregistrée.' : 'Contact ajouté.')
      onFini(r as Contact)
    } catch (x) { toast.error(message(x)); setEnvoi(false) }
  }

  return (
    <form className="bo-form" onSubmit={enregistrer} noValidate>
      <Champ label="Entreprise" erreur={err.entreprise}><input {...champ('entreprise')} autoFocus /></Champ>
      <Champ label="Nom du contact"><input {...champ('nom')} /></Champ>
      <Champ label="Email" erreur={err.email}><input type="email" inputMode="email" {...champ('email')} /></Champ>
      <Champ label="Téléphone" erreur={err.telephone}><input type="tel" {...champ('telephone')} /></Champ>
      <Champ label="Métier"><input {...champ('secteur')} /></Champ>
      <Champ label="Statut"><select {...champ('statut')}>{Object.entries(STATUTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Champ>
      {plus && <>
        <Champ label="Ville"><input {...champ('ville')} /></Champ>
        <Champ label="Code postal"><input inputMode="numeric" {...champ('code_postal')} /></Champ>
        <Champ label="Site"><input inputMode="url" {...champ('site_web')} /></Champ>
        <Champ label="SIREN" erreur={err.siren}><input inputMode="numeric" {...champ('siren')} /></Champ>
        <Champ label="Dirigeant"><input {...champ('dirigeant')} /></Champ>
        <Champ label="Fonction du contact"><input {...champ('fonction')} /></Champ>
        <Champ label="Origine du contact"><input {...champ('origine')} /></Champ>
        <Champ label="Contacté pour"><select {...champ('contacte_pour')}><option value="">Non précisé</option>{Object.entries(POUR).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Champ>
        <Champ label="Prochaine action"><input {...champ('prochaine_action')} /></Champ>
        <Champ label="À faire le"><input type="date" {...champ('prochaine_action_le')} /></Champ>
        <Champ label="Potentiel"><select {...champ('potentiel')}><option value="">Non évalué</option>{[3, 2, 1].map(n => <option key={n} value={n}>{POTENTIEL[n]}</option>)}</select></Champ>
      </>}
      <Champ label="Notes" large><textarea rows={7} {...champ('notes')} /></Champ>
      <div className="bo-form-pied"><Btn type="submit" disabled={envoi}>{envoi ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" onClick={onAnnuler}>Annuler</Btn></div>
    </form>
  )
}
