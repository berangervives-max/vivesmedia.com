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

const APRES = [
  { slug: 'seo', nom: 'Référencement Google', texte: 'Analyse du site, corrections, articles et rapport chaque mois.', prix: '274 €/mois' },
  { slug: 'visibilite-ia', nom: 'Visibilité dans les IA', texte: 'Relevé de vos citations, contenus faciles à citer et suivi mensuel.', prix: '490 €/mois' },
  { slug: 'video-contenu-ia', nom: 'Vidéos et contenus', texte: 'Au moins huit vidéos courtes par mois, avec les textes et le calendrier.', prix: 'dès 490 €/mois' },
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
      <Ouverture titre="Combien coûte votre site ?" texte="Un prix de départ par type de site, en une fois ou par mois. Le devis fixe le prix final avant de commencer." />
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
          <div className="vm-tete"><h2>Après la mise en ligne, si vous le voulez</h2><p>Ces services sont facultatifs et se prennent séparément.</p></div>
          <ul className="vm-liste">
            {APRES.map(s => (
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
