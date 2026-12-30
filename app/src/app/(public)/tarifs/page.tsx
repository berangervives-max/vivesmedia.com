import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { tarifsFaq } from '@/data/tarifs-data'
import { faqSchema } from '@/lib/schema'
import JsonLd from '@/components/seo/JsonLd'
import TrackView from '@/components/analytics/TrackView'
import { Ouverture, Questions } from '@/components/vm/Blocs'
import { net } from '@/components/vm/texte'
import { getOffres } from '@/components/vm/offres'
import Maintenance from '@/components/vm/Maintenance'
import PrixSection from '@/components/home/PrixSection'
import CtaSection from '@/components/home/CtaSection'

// ISR : la page reste pré-rendue mais lit le catalogue /cms/services toutes les heures.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Tarifs de création de site internet à Avignon',
  description:
    'Combien coûte un site web ? Site vitrine dès 1 800€, catalogue 2 740€, e-commerce 3 840€. Paiement unique ou abonnement dès 89€/mois. Comparatif des formules + FAQ prix. Devis gratuit 24h.',
  alternates: { canonical: 'https://vivesmedia.com/tarifs' },
}

const MISSIONS = [
  { slug: 'diagnostic', nom: 'Diagnostic', texte: 'Pages, formulaires et relances passés en revue. Cinq actions classées.', prix: '490 €' },
  { slug: 'reprise-de-pages', nom: 'Reprise de 10 pages', texte: 'Choisies avec vos données, réécrites, puis mesurées après 8 semaines.', prix: '1 490 €' },
  { slug: 'parcours-email', nom: 'Parcours email', texte: 'Trois situations dessinées, écrites et réglées dans votre outil.', prix: '2 400 €' },
  { slug: 'tableau-de-bord', nom: 'Tableau de bord', texte: 'Trois pages, trois sources, une question par page.', prix: '1 900 €' },
  { slug: 'connecteur-ia', nom: 'Connecteur IA', texte: 'Projet pilote : un assistant répond avec vos informations publiques.', prix: 'dès 2 900 €' },
  { slug: 'guides', nom: 'Guides Google et ChatGPT', texte: 'Quatre guides pour vos fiches et vos publicités : 49 € chacun, 149 € ensemble.', prix: 'dès 49 €' },
  { slug: 'fiche-chatgpt', nom: 'Fiche ChatGPT', texte: 'Un guide pour la régler vous-même à 49 €, ou je la mets en place pour 290 €.', prix: 'dès 49 €' },
  { slug: 'seo', nom: 'Suivi Google et IA', texte: 'Une page par mois, vos positions et vos citations suivies, un rapport.', prix: '490 €/mois' },
  { slug: 'crm-automatisation', nom: 'Automatisation', texte: 'Tri des demandes, devis et relances, avec vos outils reliés entre eux.', prix: 'Sur devis' },
  { slug: 'formation-ia', nom: 'Formation à l’IA', texte: 'Deux heures en visio sur vos propres tâches, avec l’enregistrement.', prix: 'dès 290 €' },
]

const COMPARATIF: [string, string | boolean, string | boolean, string | boolean][] = [
  ['Pages ou produits', '5 pages', '250 produits', '50 produits'],
  ['Demande de devis en ligne', true, true, true],
  ['Recherche par filtres et fiches PDF', false, true, false],
  ['Paiement en ligne', false, false, true],
  ['Suivi des stocks', false, false, true],
  ['Hébergement offert la première année', true, true, false],
]

export default async function TarifsPage() {
  const offres = await getOffres()
  return (
    <>
      <TrackView event="pricing_viewed" />
      <JsonLd data={faqSchema(tarifsFaq)} />
      <Ouverture titre="Tous les prix, avant de m’appeler" texte="Votre site d’abord, puis les missions qui amènent et suivent les demandes. Le devis confirme le prix avant de commencer." />
      <PrixSection offres={offres} sansTitre />
      <section className="vm-s">
        <div className="vm-w">
          <div className="vm-tete"><h2>Quel site pour votre activité ?</h2></div>
          <div className="vm-tab" role="region" aria-label="Comparatif des sites" tabIndex={0}>
            <table>
              <thead><tr><td />{offres.map(o => <th key={o.slug} scope="col">{o.titre.replace(/^Site (.)/, (_, c: string) => c.toUpperCase())}</th>)}</tr></thead>
              <tbody>
                {COMPARATIF.map(([l, ...v]) => (
                  <tr key={l}><th scope="row">{l}</th>{v.map((x, i) => <td key={i}>{typeof x === 'string' ? x : <i data-on={x}><span className="sr-only">{x ? 'Oui' : 'Non'}</span></i>}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="vm-s vm-gris">
        <div className="vm-w">
          <div className="vm-tete"><h2>Vos demandes et vos chiffres</h2><p>Des missions à la carte, avec ou sans site Vives Media. Le diagnostic est déduit de la mission suivante sous 60 jours.</p></div>
          <ul className="vm-liste">
            {MISSIONS.map(s => (
              <li key={s.slug}><Link href={`/services/${s.slug}`}><b>{s.nom}</b><span>{s.texte}</span><strong>{net(s.prix)}</strong><ArrowRight aria-hidden /></Link></li>
            ))}
          </ul>
        </div>
      </section>
      <Maintenance />
      <Questions titre="Les questions sur le prix" items={tarifsFaq} />
      <CtaSection />
    </>
  )
}
