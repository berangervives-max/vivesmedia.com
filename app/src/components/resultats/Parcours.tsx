'use client'
import { useState } from 'react'
import { ArrowUpRight, Clock, Download, Mail, MessageSquare, Phone, Star, UserRound } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'

const S = [
  { nom: 'Demande de devis', pas: [[Mail, 'Il demande un devis', 'Sur votre site'], [Clock, 'Il reçoit une confirmation', 'Tout de suite'], [Phone, 'Vous êtes prévenu', 'Pour le rappeler'], [UserRound, 'La suite est notée', 'Dans son dossier']] },
  { nom: 'Devis sans réponse', pas: [[Clock, 'Il ne répond pas', 'Après une semaine'], [Mail, 'Une relance courte', 'Une seule question'], [MessageSquare, 'Toujours rien', 'Trois semaines'], [Clock, 'Dernière relance', 'Puis on arrête']] },
  { nom: 'Guide téléchargé', pas: [[Download, 'Il télécharge un guide', 'Sur votre site'], [Mail, 'Il le reçoit par email', 'Tout de suite'], [ArrowUpRight, 'Il clique', 'Le sujet l’intéresse'], [UserRound, 'La suite arrive', 'Selon son besoin']] },
  { nom: 'Après la livraison', pas: [[Clock, 'Le travail est terminé', 'Dix jours après'], [Star, 'Son avis est demandé', 'Par email'], [MessageSquare, 'Il répond', 'Vous le lisez'], [Phone, 'Note basse', 'Vous le rappelez']] },
] as const

/** Une situation à la fois : le chemin s’allume étape par étape. */
export default function Parcours() {
  const [i, setI] = useState(0)
  const s = S[i]
  return (
    <Arrivee className="r-pc">
      <div className="r-pc-b" role="group" aria-label="Choisir une situation">{S.map((x, n) => <button key={x.nom} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{x.nom}</button>)}</div>
      <ol key={i}>
        {s.pas.map(([I, t, d], n) => <li key={t} style={{ '--k-n': n } as React.CSSProperties}><i aria-hidden="true"><I /></i><b>{t}</b><span>{d}</span></li>)}
      </ol>
      <p>Exemple</p>
    </Arrivee>
  )
}
