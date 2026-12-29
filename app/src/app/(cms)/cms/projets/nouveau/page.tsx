'use client'
import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Btn, Champ, Tete, message, toast } from '@/components/cms/ui'

const CHAMPS = [['name', 'Nom du contact', 'text', true], ['email', 'Email', 'email', true], ['company', 'Entreprise', 'text', false], ['phone', 'Téléphone', 'tel', false], ['projectName', 'Nom du projet', 'text', true]] as const

export default function NouvelEspacePage() {
  const router = useRouter()
  const [f, setF] = useState({ name: '', email: '', company: '', phone: '', projectName: '' })
  const [occupe, setOccupe] = useState(false)
  async function creer(e: FormEvent) {
    e.preventDefault(); setOccupe(true)
    try {
      const r = await fetch('/api/cms/invite', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
      const d = await r.json(); if (!r.ok) throw new Error(d.error || 'L’espace n’a pas été créé.')
      if (d.emailSent) toast.success('Espace créé, invitation envoyée.'); else toast.error('Espace créé, mais l’email d’invitation n’est pas parti.')
      router.push(d.project?.id ? `/cms/projets/${d.project.id}` : '/cms/projets')
    } catch (x) { toast.error(message(x)) } finally { setOccupe(false) }
  }
  return (
    <>
      <Tete titre="Ouvrir un espace client" retour={{ href: '/cms/projets', label: 'Projets' }}>Le client reçoit un email avec un lien pour entrer dans son espace.</Tete>
      <form onSubmit={creer} className="bo-form">
        {CHAMPS.map(([k, l, type, requis]) => <Champ key={k} label={l} aide={requis ? undefined : 'Facultatif'} large={k === 'projectName'}><input className="bo-in" type={type} required={requis} value={f[k]} onChange={e => setF(p => ({ ...p, [k]: e.target.value }))} /></Champ>)}
        <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Création…' : 'Créer et inviter le client'}</Btn><Btn v="texte" href="/cms/projets">Annuler</Btn></div>
      </form>
    </>
  )
}
