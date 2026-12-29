import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Factory } from 'lucide-react'
import { Ouverture } from '@/components/vm/Blocs'
import CtaSection from '@/components/home/CtaSection'

export const metadata: Metadata = {
  title: 'Béranger Vivès, créateur de sites internet à Avignon',
  description: 'Béranger Vivès, fondateur de Vives Media à Avignon. Expert marketing digital (Bac+5), passé par l’e-commerce moto, auto et nautisme : sites, référencement, publicité et automatisation.',
  alternates: { canonical: 'https://vivesmedia.com/a-propos' },
}

const L = '/images/about/logos/'
const PARCOURS = [
  { quand: '2019 à 2021', titre: 'Idelca', texte: 'BTS Négociation et digitalisation de la relation client. J’y apprends la vente et l’écoute.', logo: L + 'idelca.jpg' },
  { quand: '2021 à 2022', titre: 'Hurier Moto', texte: 'Réseaux sociaux, stratégie et créations graphiques d’une concession moto à Cavaillon.', logo: L + 'hurier-moto.jpg' },
  { quand: '2022 à 2023', titre: 'Ducati, à Avignon', texte: 'Site, annonces, photos et vidéos de la concession, satisfaction des clients.', logo: L + 'ducati.png' },
  { quand: '2023 à 2025', titre: 'Matos Import', texte: 'Boutique en ligne PrestaShop de matériel nautique : site, campagnes, emails et événements.', logo: L + 'matos-import.png' },
  { quand: 'Depuis 2026', titre: 'Groupe industriel', texte: 'En parallèle de l’agence : référencement, HubSpot, Power BI, parcours client et connecteur IA.', logo: '' },
  { quand: 'Depuis 2025', titre: 'Vives Media', texte: 'Je mets ce que j’ai appris en entreprise au service des artisans, des commerces et des marques.', logo: '/images/vm/logo-nuit.svg' },
]
const O = '/images/vm/outils/'
const OUTILS = [
  { titre: 'Sites et boutiques', logos: [['Figma', O + 'figma.svg'], ['Shopify', '/images/logos/shopify.svg'], ['PrestaShop', O + 'prestashop.svg'], ['WordPress', O + 'wordpress.svg'], ['Webflow', '/images/logos/webflow.svg'], ['Framer', '/images/logos/framer.svg']] },
  { titre: 'Référencement et publicité', logos: [['Search Console', O + 'search-console.svg'], ['Analytics', O + 'analytics.svg'], ['Google Ads', '/images/logos/google-ads.svg'], ['Hotjar', O + 'hotjar.svg']] },
  { titre: 'Clients et automatisation', logos: [['HubSpot', O + 'hubspot.svg'], ['n8n', L + 'n8n.svg'], ['ChatGPT', O + 'chatgpt.svg'], ['Claude', O + 'claude.svg']] },
]
const DIPLOMES = [
  ['2025', 'Expert marketing digital', 'MyDigitalSchool Montpellier, titre RNCP de niveau 7 (Bac+5)'],
  ['2023', 'Bachelor marketing digital', 'MyDigitalSchool, titre RNCP de niveau 6'],
  ['2021', 'BTS NDRC', 'Idelca, diplôme d’État de niveau 5'],
]

export default function AProposPage() {
  return (
    <>
      <Ouverture
        titre="Béranger Vivès"
        texte="Je conçois, j’écris et je développe des sites internet à Avignon. Je viens du marketing et de l’e-commerce, donc je pense d’abord à ce que votre site doit vous rapporter."
        visuel={<div className="vm-ouv-b"><Image quality={90} src="/images/vm/beranger.webp" alt="Portrait de Béranger Vivès" width={1000} height={1250} priority sizes="(max-width: 900px) 70vw, 40vw" /></div>}
      >
        <div className="vm-cta"><Link href="/contact" className="vm-btn">Me parler de votre projet <ArrowRight aria-hidden /></Link><a href="https://www.linkedin.com/in/b%C3%A9ranger-viv%C3%A8s-3397b61aa/" target="_blank" rel="noopener noreferrer" className="vm-btn vm-btn-l">LinkedIn</a></div>
      </Ouverture>

      <section className="vm-s">
        <div className="vm-w">
          <div className="vm-tete"><h2>J’ai travaillé côté client avant de travailler pour vous</h2></div>
          <ol className="vm-pas vm-pas-l">
            {PARCOURS.map(p => <li key={p.titre}><span className="vm-pas-i">{p.logo ? <Image quality={90} src={p.logo} alt="" width={160} height={80} unoptimized={p.logo.endsWith('.svg')} /> : <Factory aria-hidden strokeWidth={1.4} />}</span><b>{p.quand}</b><h3>{p.titre}</h3><p>{p.texte}</p></li>)}
          </ol>
          <p className="ap-r"><Link href="/resultats" className="vm-btn">Voir mes résultats en entreprise <ArrowRight aria-hidden /></Link></p>
        </div>
      </section>

      <section className="vm-s vm-gris">
        <div className="vm-w">
          <div className="vm-tete"><h2>Les outils que j’utilise</h2><p>Je choisis l’outil selon votre projet et ce que vous voulez pouvoir modifier vous-même.</p></div>
          <div className="vm-outils">
            {OUTILS.map(g => <div key={g.titre}><h3>{g.titre}</h3><ul>{g.logos.map(([n, src]) => <li key={n}><Image quality={90} src={src} alt="" width={32} height={32} unoptimized />{n}</li>)}</ul></div>)}
          </div>
        </div>
      </section>

      <section className="vm-s">
        <div className="vm-w">
          <div className="vm-tete"><h2>Mes diplômes</h2><p><a className="vm-lien" href="https://www.francecompetences.fr/recherche/rncp/41809" target="_blank" rel="noopener noreferrer">Vérifier le titre RNCP 41809</a></p></div>
          <ul className="vm-liste vm-dip">{DIPLOMES.map(([a, t, d]) => <li key={t}><div><strong>{a}</strong><b>{t}</b><span>{d}</span></div></li>)}</ul>
        </div>
      </section>
      <CtaSection sansPhoto />
    </>
  )
}
