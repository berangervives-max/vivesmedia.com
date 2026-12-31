import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'
import { Eventail, Priorites, Recherche, Suivi } from '@/components/vm/Visuels'
import { net } from '@/components/vm/texte'
import { avecPrixDuJour, BESOINS } from '@/data/offres-data'

/** Quatre situations, trois offres au plus. Le reste est sur /services. */
const CARTES = [
  { id: 'site', visuel: <Eventail />, offres: ['site-vitrine', 'site-catalogue', 'site-ecommerce'] },
  { id: 'commencer', visuel: <Priorites />, offres: ['diagnostic'] },
  { id: 'trouve', visuel: <Recherche />, offres: ['reprise-de-pages', 'seo', 'fiches'] },
  { id: 'automatiser', visuel: <Suivi />, offres: ['parcours-email', 'crm-automatisation', 'tableau-de-bord'] },
]

export default function Besoins({ offres }: { offres: { slug: string; prix: string }[] }) {
  const besoins = avecPrixDuJour(BESOINS, offres)
  return (
    <section id="services" className="be be-n">
      <h2 className="be-h">Quel est votre besoin&nbsp;?</h2>
      {CARTES.map(c => {
        const b = besoins.find(x => x.id === c.id)!
        return (
          <Arrivee as="article" key={c.id} className="be-c">
            <div className="be-t">
              <h3>{net(b.nom)}</h3>
              <p>{net(b.texte)}</p>
              <ul>{b.offres.filter(o => c.offres.includes(o.id)).map(o => <li key={o.id}><Link href={o.href}><b>{net(o.nom)}<small>{net(o.delai)}</small></b><span>{net(o.prix)}</span><ArrowRight aria-hidden /></Link></li>)}</ul>
            </div>
            <div className="be-v">{c.visuel}</div>
          </Arrivee>
        )
      })}
      <div className="be-x">
        <p>Vous préférez le faire vous-même&nbsp;? <Link href="/services/guides">Les guides</Link> coûtent 49&nbsp;€ et <Link href="/services/formation-ia">la formation à l’IA</Link> commence à 290&nbsp;€.</p>
        <Link href="/services" className="vm-btn vm-btn-l">Voir toutes les offres <ArrowRight aria-hidden /></Link>
      </div>
    </section>
  )
}
