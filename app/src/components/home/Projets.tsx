import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const E = '/images/vm/ecrans/'
const PROJETS = [
  { slug: 'vives-reports', nom: 'Vives Reports', texte: 'Guide touristique à Rome', image: `${E}vives-reports.webp` },
  { slug: 'yannis-amielh', nom: 'Yannis Amielh', texte: 'Book d’un mannequin', image: `${E}yannis.webp` },
  { slug: 'cadence', nom: 'Cadence', texte: 'Studio de sport, concept', image: `${E}cadence.webp` },
]

/** Un simple aperçu : trois sites sur une rangée, à faire glisser sur téléphone. Le détail est sur /realisations. */
export default function Projets() {
  return (
    <section className="pj" aria-labelledby="pj-titre">
      <div className="vm-w">
        <h2 id="pj-titre">Quelques sites réalisés</h2>
        <ul className="pj-g">
          {PROJETS.map(p => (
            <li key={p.slug}>
              <Link href={`/realisations/${p.slug}`}>
                <span className="pj-i"><Image src={p.image} alt={`Page d’accueil du site ${p.nom}`} width={1440} height={900} sizes="(max-width: 900px) 74vw, 440px" quality={90} /></span>
                <h3>{p.nom}<ArrowRight aria-hidden /></h3>
                <p>{p.texte}</p>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/realisations" className="vm-btn vm-btn-l pj-t">Voir tous les projets <ArrowRight aria-hidden /></Link>
      </div>
    </section>
  )
}
