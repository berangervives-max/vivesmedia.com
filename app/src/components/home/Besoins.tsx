import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'
import { Eventail, Priorites, Recherche, Suivi } from '@/components/vm/Visuels'

const SITE = { nom: 'Créer un site', texte: 'Dessiné pour votre activité, facile à modifier, il transforme la visite en demande.', visuel: <Eventail />, services: [['site-vitrine', 'Site vitrine', 'dès 1 800 €'], ['site-catalogue', 'Site catalogue', 'dès 2 740 €'], ['site-ecommerce', 'Site e-commerce', 'dès 3 840 €'], ['maintenance', 'Maintenance', 'dès 55 €/mois']] }
const DEBUT = { nom: 'Savoir par où commencer', texte: 'Vous avez déjà un site ? Je cherche où vous perdez des demandes. Vous repartez avec cinq actions, dans l’ordre.', visuel: <Priorites />, services: [['diagnostic', 'Diagnostic', '490 €, déduits ensuite']] }
const SUITE = [
  { nom: 'Être trouvé', texte: 'Vos clients cherchent sur Google et demandent conseil aux IA. Vous devez être dans la réponse.', visuel: <Recherche />, services: [['reprise-de-pages', 'Reprise de 10 pages', '1 490 €'], ['seo', 'Suivi Google et IA', '490 €/mois'], ['fiche-chatgpt', 'Fiche ChatGPT', 'dès 49 €'], ['connecteur-ia', 'Connecteur IA', 'dès 2 900 €']] },
  { nom: 'Suivre et relancer', texte: 'Chaque demande reçoit une suite, et vos chiffres tiennent sur trois pages.', visuel: <Suivi />, services: [['parcours-email', 'Parcours email', '2 400 €'], ['tableau-de-bord', 'Tableau de bord', '1 900 €'], ['crm-automatisation', 'Automatisation', 'Sur devis'], ['formation-ia', 'Formation à l’IA', 'dès 290 €']] },
]

export default function Besoins({ sansTitre = false }: { sansTitre?: boolean }) {
  // L’accueil vend d’abord le site ; la page Services s’ouvre sur le diagnostic.
  const besoins = sansTitre ? [DEBUT, SITE, ...SUITE] : [SITE, DEBUT, ...SUITE]
  return (
    <section id="services" className={`be ${sansTitre ? 'be-n' : ''}`}>
      <h2 className={sansTitre ? 'sr-only' : 'be-h'}>De quoi votre entreprise a besoin&nbsp;?</h2>
      {besoins.map(b => (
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
