import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { BRANCHES } from './branches'
import './chemin.css'

/** En bas d’une page d’offre : les seules pages de la même branche, et le retour au plan complet. */
export default function Voisins({ ici }: { ici: string }) {
  const b = BRANCHES.find(x => x.liens.some(l => l.href === ici))
  return (
    <nav className="vo" aria-label="Offres liées">
      <div className="vm-w">
        <p>{b ? <>Dans la branche <b>{b.nom}</b></> : 'Aller plus loin'}</p>
        <ul>
          {b?.liens.filter(l => l.href !== ici).map(l => <li key={l.href}><Link href={l.href}>{l.nom}<ArrowRight aria-hidden /></Link></li>)}
          <li><Link href="/services" className="vo-t">Toutes les offres<ArrowRight aria-hidden /></Link></li>
        </ul>
      </div>
    </nav>
  )
}
