import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Prix } from './Accueil'
import './tarifs.css'

// Tous les services et tous les prix, au même endroit et sous le même nom que leur page.
export default function Tarifs({ prix }: { prix: Prix }) {
  const familles: { titre: string; quoi: string; lignes: [string, string, string][] }[] = [
    { titre: 'Construire', quoi: 'Votre site internet', lignes: [
      ['Site vitrine', `dès ${prix.vitrine}`, '/services/site-vitrine'],
      ['Site catalogue', `dès ${prix.catalogue}`, '/services/site-catalogue'],
      ['Site e-commerce', `dès ${prix.ecommerce}`, '/services/site-ecommerce'],
      ['Maintenance', 'dès 55 €/mois', '/services/maintenance'],
      ['Audit de site', '490 €', '/services/diagnostic'],
    ] },
    { titre: 'Rendre visible', quoi: 'Google et les assistants IA', lignes: [
      ['Suivi GEO', '490 €/mois', '/services/seo'],
      ['Reprise de 10 pages', '1 490 €', '/services/reprise-de-pages'],
      ['Audit GEO ou audit Google', '490 €', '/contact?sujet=audit'],
      ['Réglage de votre fiche', '290 €', '/services/guides'],
      ['Guides à suivre vous-même', '49 €, les 4 : 149 €', '/services/guides'],
    ] },
    { titre: 'Automatiser', quoi: 'Votre suivi commercial et vos données', lignes: [
      ['Parcours email', '2 400 €', '/services/parcours-email'],
      ['Automatisation', 'dès 800 €', '/services/crm-automatisation'],
      ['Tableau de bord', '1 900 €', '/services/tableau-de-bord'],
      ['Connecteur IA', 'dès 2 900 €', '/services/connecteur-ia'],
      ['Formation à l’IA', 'dès 290 €', '/services/formation-ia'],
    ] },
  ]
  return (
    <section id="tarifs" className="ta" aria-labelledby="ta-t">
      <h2 id="ta-t">Tous les services et tous les prix</h2>
      <div className="ta-g">
        {familles.map(f => (
          <div key={f.titre} className="ta-f">
            <h3>{f.titre}<small>{f.quoi}</small></h3>
            <ul>{f.lignes.map(([nom, p, href]) => <li key={nom}><Link href={href}><span>{nom}</span><b>{p}</b><ArrowRight aria-hidden /></Link></li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  )
}
