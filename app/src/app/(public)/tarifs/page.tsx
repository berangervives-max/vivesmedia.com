import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { BESOINS } from '@/data/offres-data'
import { tarifsFaq } from '@/data/tarifs-data'
import { faqSchema } from '@/lib/schema'
import JsonLd from '@/components/seo/JsonLd'
import TrackView from '@/components/analytics/TrackView'
import { Ouverture, Questions } from '@/components/vm/Blocs'
import { net } from '@/components/vm/texte'
import { getOffres } from '@/components/vm/offres'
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

const COMPARATIF: [string, string | boolean, string | boolean, string | boolean][] = [
  ['Pages ou produits', '5 pages', '250 produits', '50 produits'],
  ['Demande de devis en ligne', true, true, true],
  ['Recherche par filtres et fiches PDF', false, true, false],
  ['Paiement en ligne', false, false, true],
  ['Suivi des stocks', false, false, true],
  ['Hébergement offert la première année', true, true, false],
  ['Délai', 'Environ 3 semaines', 'Fixé dans le devis', 'Fixé dans le devis'],
]

export default async function TarifsPage() {
  const offres = await getOffres()
  return (
    <>
      <TrackView event="pricing_viewed" />
      <JsonLd data={faqSchema(tarifsFaq)} />
      <Ouverture titre="Tous les prix, avant de m’appeler" texte="Les sites d’abord, puis les missions à la carte. Vous savez combien vous payez, et quand." />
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
          <div className="vm-tete"><h2>Les autres missions</h2><p>Avec ou sans site créé par moi. Chaque ligne dit combien vous payez, et quand.</p></div>
          {BESOINS.map(x => x.id === 'site' ? { ...x, court: 'Garder un site à jour', offres: x.offres.filter(o => o.id === 'maintenance') } : x).map(x => (
            <div key={x.id} className="ta-g">
              <h3>{x.court}</h3>
              <ul className="vm-liste ta">
                {x.offres.map(o => <li key={o.id}><Link href={o.href}><b>{net(o.nom)}</b><span>{net(o.reglement)}</span><strong>{net(o.prix)}</strong><ArrowRight aria-hidden /></Link></li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <Questions titre="Les questions sur le prix" items={tarifsFaq} />
      <CtaSection sansPhoto titre="Parlons de votre projet" />
    </>
  )
}
