'use client'
import { useState } from 'react'
import Link from 'next/link'

export default function Desinscription({ jeton }: { jeton: string }) {
  const [etat, setEtat] = useState<'' | 'envoi' | 'ok' | 'erreur'>(jeton ? '' : 'erreur')
  const valider = async () => {
    setEtat('envoi')
    const r = await fetch(`/api/newsletter/desinscription?j=${encodeURIComponent(jeton)}`, { method: 'POST' }).catch(() => null)
    setEtat(r?.ok ? 'ok' : 'erreur')
  }
  if (etat === 'ok') return <p role="status">C’est fait, votre adresse est retirée. <Link href="/" className="vm-lien">Retour à l’accueil</Link></p>
  if (etat === 'erreur') return <p role="alert">Ce lien ne fonctionne pas. Ouvrez-le depuis le dernier email reçu, ou répondez « stop » à cet email.</p>
  return <button type="button" onClick={valider} disabled={etat === 'envoi'} className="vm-btn">{etat === 'envoi' ? 'Un instant…' : 'Confirmer ma désinscription'}</button>
}
