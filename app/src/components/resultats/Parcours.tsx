'use client'
import { useState } from 'react'
import { ArrowUpRight, Clock, Download, Mail, MessageSquare, Phone, Star, UserRound } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'

const S = [
  { nom: 'Document téléchargé', etat: 'En service', pas: [[Download, 'Il télécharge un document', 'Sur le site'], [Mail, 'Il le reçoit par email', 'Tout de suite'], [ArrowUpRight, 'Il clique', 'Le sujet l’intéresse'], [UserRound, 'La suite arrive', 'Choisie selon son métier']] },
  { nom: 'Sans nouvelles', etat: 'En service', pas: [[Clock, 'Il ne répond plus', 'Repéré dans la base'], [Mail, 'Un email l’invite à revenir', 'Par petits groupes'], [MessageSquare, 'Toujours rien', 'Aucune ouverture'], [Clock, 'Dernière relance, puis pause', 'La base reste saine']] },
  { nom: 'Échantillon demandé', etat: 'Parcours conçu', pas: [[Download, 'Il demande un échantillon', 'Sur le site'], [Mail, 'Je prends son avis', 'Dix jours après'], [MessageSquare, 'Il répond', 'Il a un projet'], [Phone, 'Le commercial appelle', 'Prévenu tout de suite']] },
  { nom: 'Appel à l’assistance', etat: 'Parcours conçu', pas: [[Phone, 'Il pose une question', 'Au téléphone'], [Mail, 'Son avis est demandé', 'Une fois traité'], [Star, 'Il met une note basse', 'Le signal d’alerte'], [Phone, 'On le rappelle', 'Avant qu’il parte']] },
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
      <p>{s.etat}</p>
    </Arrivee>
  )
}
