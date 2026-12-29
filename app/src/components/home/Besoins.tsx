import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'
import { Eventail, Recherche, Suivi } from '@/components/vm/Visuels'

export const BESOINS = [
  { nom: 'Créer un site', texte: 'Dessiné pour votre activité, facile à modifier, il transforme la visite en demande.', visuel: <Eventail />, services: [['site-vitrine', 'Site vitrine', 'dès 1 800 €'], ['site-catalogue', 'Site catalogue', 'dès 2 740 €'], ['site-ecommerce', 'Site e-commerce', 'dès 3 840 €']] },
  { nom: 'Être trouvé', texte: 'Vos clients cherchent sur Google et demandent conseil aux IA. Vous devez être dans la réponse.', visuel: <Recherche />, services: [['seo', 'Référencement Google', '274 €/mois'], ['visibilite-ia', 'Visibilité dans les IA', '490 €/mois'], ['video-contenu-ia', 'Vidéos et contenus', 'dès 490 €/mois']] },
  { nom: 'Gagner du temps', texte: 'Les demandes sont triées, les devis relancés et le site entretenu pendant que vous travaillez.', visuel: <Suivi />, services: [['crm-automatisation', 'Automatisation', 'Sur devis'], ['formation-ia', 'Formation à l’IA', 'dès 290 €'], ['maintenance', 'Maintenance', 'dès 55 €/mois']] },
]

export default function Besoins({ sansTitre = false }: { sansTitre?: boolean }) {
  return (
    <section id="services" className={`be ${sansTitre ? 'be-n' : ''}`}>
      <h2 className={sansTitre ? 'sr-only' : 'be-h'}>De quoi votre entreprise a besoin&nbsp;?</h2>
      {BESOINS.map(b => (
        <Arrivee as="article" key={b.nom} className="be-c">
          <div className="be-t">
            <h3>{b.nom}</h3>
            <p>{b.texte}</p>
            <ul>{b.services.map(([s, t, p]) => <li key={s}><Link href={`/services/${s}`}><b>{t}</b><span>{p.replace(/ (?=€|\d{3})/g, '\u00a0')}</span><ArrowRight aria-hidden /></Link></li>)}</ul>
          </div>
          <div className="be-v">{b.visuel}</div>
        </Arrivee>
      ))}
    </section>
  )
}
