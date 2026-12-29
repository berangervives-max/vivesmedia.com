import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Capture, Navigateur, Telephone } from '@/components/vm/Ecrans'

const CLIENTS = [
  { slug: 'vives-reports', nom: 'Vives Reports', url: 'vivesreports.com', classe: 'vm-pj-a', img: '/images/realisations/vivesreports-desktop.png', mob: '/images/realisations/vivesreports-mobile.png', titre: 'Un guide touristique à Rome qui reçoit ses réservations en ligne', texte: 'Site en quatre langues, articles écrits sur le terrain, fiches de visite et formulaire de réservation.' },
  { slug: 'yannis-amielh', nom: 'Yannis Amielh', url: 'yannis-portfolio-xi.vercel.app', classe: 'vm-pj-b', img: '/images/realisations/yannis-site-desktop.jpg', mob: '/images/realisations/yannis-site-mobile.jpg', titre: 'Le book d’un mannequin, pensé comme une campagne', texte: 'Photos plein écran, élément 3D et demande de booking accessible à tout moment sur téléphone.' },
]
const CONCEPTS = [
  { slug: 'marine-caro', nom: 'Marine Caro', genre: 'Architecture', img: '/images/realisations/marine-desktop.jpg' },
  { slug: 'cadence', nom: 'Cadence', genre: 'Studio de sport', img: '/images/realisations/cadence-desktop.png' },
  { slug: 'stoop', nom: 'Stoop', genre: 'Transport et logistique', img: '/images/realisations/stoop-desktop.jpg' },
  { slug: 'sesame-informatique', nom: 'Sésame Informatique', genre: 'Logiciel pour négociants', img: '/thumbnails/sesame-hero.png' },
]

export default function WorkSection() {
  return (
    <section id="work" className="vm-s">
      <div className="vm-w">
        <div className="vm-tete">
          <h2>Des sites livrés, à ouvrir et à essayer</h2>
          <p><Link href="/realisations" className="vm-lien">Toutes les réalisations <ArrowRight aria-hidden /></Link></p>
        </div>
        {CLIENTS.map(c => (
          <Link key={c.slug} href={`/realisations/${c.slug}`} className={`vm-pj ${c.classe}`}>
            <div className="vm-pj-t">
              <p className="vm-pj-n">{c.nom}<span>Site client</span></p>
              <h3>{c.titre}</h3>
              <p>{c.texte}</p>
              <span className="vm-lien">Voir le projet <ArrowRight aria-hidden /></span>
            </div>
            <div className="vm-pj-i">
              <Navigateur url={c.url}><Capture src={c.img} alt={`Le site ${c.nom} sur ordinateur`} sizes="(max-width: 900px) 90vw, 50vw" /></Navigateur>
              <Telephone><Capture src={c.mob} alt={`Le site ${c.nom} sur téléphone`} sizes="220px" /></Telephone>
            </div>
          </Link>
        ))}
        <div className="vm-cc-t"><h3>Concepts</h3><p>Des sites imaginés pour un métier, afin de montrer ce que je ferais pour le vôtre.</p></div>
        <div className="vm-cc">
          {CONCEPTS.map(c => (
            <Link key={c.slug} href={`/realisations/${c.slug}`}>
              <span className="vm-cc-i"><Image src={c.img} alt={`Concept de site ${c.nom}`} fill sizes="(max-width: 900px) 78vw, 25vw" /></span>
              <b>{c.nom}</b><span>{c.genre}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
