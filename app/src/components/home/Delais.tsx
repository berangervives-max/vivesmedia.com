'use client'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'
import './delais.css'

const ETAPES = [
  { titre: 'On parle de vos clients', duree: '1 à 2 jours', texte: 'Votre activité, vos objectifs, vos concurrents : je cherche ce qui vous fera choisir.' },
  { titre: 'Vous validez la maquette', duree: '3 à 5 jours', texte: 'Je dessine chaque page. Rien n’est développé sans votre accord.' },
  { titre: 'Je construis le site', duree: '5 à 10 jours', texte: 'Développement, animations, vitesse et référencement. Vous suivez tout sur un lien.' },
  { titre: 'Le site est en ligne', duree: '1 à 2 jours', texte: 'Je vous apprends à vous en servir et je reste disponible 30 jours.' },
]

/** Les quatre étapes posées sur une même ligne, avec leur durée réelle. */
export default function Delais() {
  return (
    <section className="ql">
      <div className="vm-w">
        <div className="ql-h">
          <h2>En ligne en trois semaines</h2>
          <p>C’est la durée habituelle d’un site vitrine, si vos textes et vos photos arrivent vite. <Link href="/methode" className="vm-lien">Ma méthode en détail <ArrowRight aria-hidden /></Link></p>
        </div>
        <Arrivee seuil={0.2} className="ql-a">
          <ol>{ETAPES.map((e, i) => (
            <li key={e.titre} style={{ ['--d' as string]: i }}>
              <span className="ql-n" aria-hidden="true">{i + 1}</span>
              <div><p className="ql-d">{e.duree}</p><h3>{e.titre}</h3><p>{e.texte}</p></div>
            </li>
          ))}</ol>
        </Arrivee>
      </div>
    </section>
  )
}
