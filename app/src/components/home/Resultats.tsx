/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Compteur from '@/components/resultats/Compteur'
import Parcours from '@/components/resultats/Parcours'
import { Barres, Connecteur, Pages, Rapport } from '@/components/resultats/Schemas'

const Suite = ({ a, children }: { a: string; children: React.ReactNode }) => <Link href={`/resultats#${a}`} className="rs-l">{children}<ArrowRight aria-hidden /></Link>

/** Ce que ses actions ont changé en entreprise : un résultat, un schéma par case. */
const OFFRES = [['reprise-de-pages', 'Reprise de 10 pages', '1 490 €'], ['parcours-email', 'Parcours email', '2 400 €'], ['tableau-de-bord', 'Tableau de bord', '1 900 €'], ['connecteur-ia', 'Connecteur IA', 'dès 2 900 €']]

export default function Resultats() {
  return (
    <>
      <i data-repere aria-hidden="true" />
      <section className="rs">
        <div className="vm-w">
          <div className="rs-h">
            <h2>Des résultats mesurés, pas des promesses</h2>
            <p>En parallèle de Vives Media, je travaille au marketing d’un groupe industriel. Voici ce que mes actions y ont changé.</p>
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
            <article className="rs-c">
              <div><h3>Parcours client</h3><p>Chaque réaction déclenche la bonne suite. Choisissez une situation.</p></div>
              <Parcours />
              <Suite a="parcours">Comment je les dessine</Suite>
            </article>
            <article className="rs-d">
              <h3>Power BI</h3><p>Quatre outils réunis dans un rapport que l’équipe lit sans moi.</p>
              <Rapport />
              <Suite a="power-bi">Les questions posées</Suite>
            </article>
            <article className="rs-e">
              <div><h3>Connecteur IA</h3><p>Les assistants IA répondent avec les données exactes de la marque, source à l’appui.</p><Suite a="connecteur">Comment il fonctionne</Suite></div>
              <Connecteur />
            </article>
          </div>
          <div className="rs-o">
            <div><h3>Le même travail pour vous</h3><p>Quatre missions, chacune avec son prix. Vous hésitez ? Le <Link href="/services/diagnostic">diagnostic à 490&nbsp;€</Link> dit par où commencer.</p></div>
            <ul>{OFFRES.map(([s, t, p]) => <li key={s}><Link href={`/services/${s}`}><b>{t}</b><span>{p.replace(/ (?=€|\d{3})/g, '\u00a0')}</span><ArrowRight aria-hidden /></Link></li>)}</ul>
          </div>
        </div>
      </section>
    </>
  )
}
