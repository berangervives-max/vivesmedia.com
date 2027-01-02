/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import Arrivee from './Arrivee'
import './outils.css'

// Les outils réellement utilisés sur les projets : aucun logo de client ni de partenariat.
const OUTILS = [['wordpress', 'WordPress'], ['shopify', 'Shopify'], ['prestashop', 'PrestaShop'], ['stripe', 'Stripe'], ['google', 'Google'], ['search-console', 'Search Console'],
  ['analytics', 'Analytics'], ['meta', 'Meta Ads'], ['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['n8n', 'n8n'], ['make', 'Make']]

export default function Outils() {
  return (
    <section className="ot" aria-labelledby="ot-t">
      <div className="vm-w">
        <h2 id="ot-t">Les outils avec lesquels je travaille</h2>
        <Arrivee className="ot-a" seuil={0.2}>
          <ul>{OUTILS.map(([f, nom], i) => <li key={f} style={{ ['--i' as string]: i }}><img src={`/images/vm/outils/${f}.svg`} alt="" width={34} height={34} loading="lazy" /><span>{nom}</span></li>)}</ul>
        </Arrivee>
      </div>
    </section>
  )
}
