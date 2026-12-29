'use client'
import { useState } from 'react'
import { Btn, confirmer, toast } from '@/components/cms/ui'

export default function ReviewButton({ projectId }: { projectId: string }) {
  const [etat, setEtat] = useState<'' | 'envoi' | 'parti'>('')
  async function demander() {
    if (!(await confirmer({ titre: 'Demander un avis Google ?', texte: 'Le client reçoit un email avec le lien vers votre fiche.', action: 'Envoyer l’email' }))) return
    setEtat('envoi')
    const r = await fetch(`/hub/api/admin/projects/${projectId}/review`, { method: 'POST' }).catch(() => null)
    if (r?.ok) { setEtat('parti'); toast.success('Email envoyé au client.') } else { setEtat(''); toast.error('L’email n’est pas parti.') }
  }
  return <Btn v="contour" onClick={demander} disabled={!!etat}>{etat === 'parti' ? 'Avis demandé' : etat ? 'Envoi…' : 'Demander un avis Google'}</Btn>
}
