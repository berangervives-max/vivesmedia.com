/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Arrivee from './Arrivee'
import './chemin.css'

type Lien = { href: string; nom: string }

const BRANCHES: { nom: string; texte: string; logos: string[]; liens: Lien[] }[] = [
  { nom: 'Construire', texte: 'Un site clair pour vos clients, Google et ChatGPT.', logos: ['wordpress', 'shopify', 'prestashop'], liens: [
    { href: '/services/site-vitrine', nom: 'Site vitrine' }, { href: '/services/site-catalogue', nom: 'Site catalogue' }, { href: '/services/site-ecommerce', nom: 'Site e-commerce' }, { href: '/services/maintenance', nom: 'Maintenance' }] },
  { nom: 'Faire trouver', texte: 'Vos fiches réglées, puis un suivi chaque mois.', logos: ['google', 'chatgpt', 'gemini'], liens: [
    { href: '/services/guides', nom: 'Fiches et guides' }, { href: '/services/seo', nom: 'Suivi GEO' }, { href: '/services/reprise-de-pages', nom: 'Reprise de 10 pages' }] },
  { nom: 'Gagner du temps', texte: 'Les demandes suivies, les chiffres réunis.', logos: ['hubspot', 'analytics', 'search-console'], liens: [
    { href: '/services/parcours-email', nom: 'Parcours email' }, { href: '/services/crm-automatisation', nom: 'Automatisation' }, { href: '/services/tableau-de-bord', nom: 'Tableau de bord' }, { href: '/services/connecteur-ia', nom: 'Connecteur IA' }] },
]

/** Le plan des offres en trois branches. `ici` : adresse de la page ouverte, marquée dans sa branche. */
export default function Chemin({ ici, titre = 'Un site, puis ce qui le fait trouver' }: { ici?: string; titre?: string }) {
  return (
    <section className="ch" aria-label="Les offres et leur ordre">
      <div className="vm-w">
        <h2>{titre}</h2>
        <Arrivee className="ch-a" seuil={0.15}>
          <Link href="/services/diagnostic" className="ch-depart" aria-current={ici === '/services/diagnostic' ? 'page' : undefined}><b>Vous ne savez pas par où commencer&nbsp;?</b><span>L’audit de site <ArrowRight aria-hidden /></span></Link>
          <ol>
            {BRANCHES.map(b => (
              <li key={b.nom} data-ici={b.liens.some(l => l.href === ici) || undefined}>
                <div className="ch-logos" aria-hidden="true">{b.logos.map(l => <img key={l} src={`/images/vm/outils/${l}.svg`} alt="" width={28} height={28} />)}</div>
                <h3>{b.nom}</h3>
                <p>{b.texte}</p>
                <ul>{b.liens.map(l => <li key={l.href}><Link href={l.href} aria-current={l.href === ici ? 'page' : undefined}>{l.nom}{l.href === ici ? <em>Vous êtes ici</em> : <ArrowRight aria-hidden />}</Link></li>)}</ul>
              </li>
            ))}
          </ol>
        </Arrivee>
        <p className="ch-x">Vous préférez apprendre&nbsp;? <Link href="/services/formation-ia">La formation à l’IA</Link>. Tous les prix&nbsp;: <Link href="/services">offres et prix</Link>.</p>
      </div>
    </section>
  )
}
