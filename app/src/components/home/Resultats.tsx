/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Compteur from '@/components/resultats/Compteur'
import { Barres, Pages } from '@/components/resultats/Schemas'

const Suite = ({ a, children }: { a: string; children: React.ReactNode }) => <Link href={`/resultats#${a}`} className="rs-l">{children}<ArrowRight aria-hidden /></Link>

/** Les deux résultats les plus parlants. Les cinq actions sont sur /resultats. */
export default function Resultats() {
  return (
    <>
      <i data-repere aria-hidden="true" />
      <section className="rs">
        <div className="vm-w">
          <div className="rs-h">
            <h2>Des résultats mesurés, pas des promesses</h2>
            <p>En parallèle de Vives Media, je travaille au marketing d’un groupe industriel. Deux de mes actions, mesurées.</p>
          </div>
          <div className="rs-g">
            <article className="rs-a">
              <div><h3>Référencement</h3><p className="rs-n"><Compteur n={31} avant="+" apres=" %" /></p><p>de clics Google sur les pages réécrites. J’ai d’abord analysé l’existant, puis choisi où agir.</p><Suite a="analyse">L’analyse</Suite></div>
              <Pages />
            </article>
            <article className="rs-b">
              <h3><img src="/images/vm/outils/hubspot.svg" alt="" width={24} height={24} />HubSpot</h3><p className="rs-n"><Compteur n={105} avant="+" apres=" %" /></p><p>de formulaires reçus en un an.</p>
              <Barres />
              <Suite a="hubspot">Les automatisations</Suite>
            </article>
          </div>
          <p className="rs-x"><Link href="/resultats" className="vm-btn vm-btn-l">Voir les cinq actions et leurs sources <ArrowRight aria-hidden /></Link></p>
        </div>
      </section>
    </>
  )
}
