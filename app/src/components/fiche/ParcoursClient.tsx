import Image from 'next/image'
import { ArrowUp, ShoppingBag } from 'lucide-react'
import { Logo } from './Logo'

const P = '/images/vm/fiche/'
const QUESTION = 'Je cherche un vase en grès fait main, livré en France. Où l’acheter ?'
const TEMPS = [
  { t: 'Il pose sa question', x: 'Votre client décrit son besoin avec ses mots. Il ne connaît pas votre nom.' },
  { t: 'ChatGPT cite des entreprises', x: 'Il choisit lui-même lesquelles. Rien ne garantit votre place.' },
  { t: 'Il ouvre votre fiche', x: 'Le nom, la photo et la description : c’est la partie que vous réglez.' },
  { t: 'Il arrive sur votre site', x: 'Il commande ou il vous écrit. Vous pouvez compter ces visites.' },
]

/** Le trajet d’un client, joué par le défilement : une seule fenêtre, quatre temps. */
export default function ParcoursClient() {
  return (
    <section className="fj" data-p="fixe" aria-label="Le parcours d’un client dans ChatGPT">
      <div className="fj-s">
        <div className="vm-w">
          <ol className="fj-t">
            {TEMPS.map((e, i) => <li key={e.t} style={{ '--i': i } as React.CSSProperties}><span>{i + 1} sur 4</span><h2>{e.t}</h2><p>{e.x}</p></li>)}
          </ol>
          <div className="fj-f" aria-hidden="true">
            <p className="fj-b"><Logo n="chatgpt" t={24} />ChatGPT</p>
            <div className="fj-1"><b>Que cherchez-vous ?</b>{[...QUESTION].map((c, i) => <span key={i} style={{ '--n': i / QUESTION.length } as React.CSSProperties}>{c}</span>)}<i><ArrowUp /></i></div>
            <div className="fj-2">
              <p><Logo n="chatgpt" t={26} /><span>Voici trois ateliers qui vendent leurs pièces en ligne et livrent en France.</span></p>
              <ul>
                {[['gres', 'Atelier Lune', 'Vases et tasses en grès, tournés à la main'], ['tasses', 'Maison Orme', 'Petites séries en grès clair'], ['assiettes', 'Terre & Table', 'Vaisselle émaillée']].map(([p, n, d]) => (
                  <li key={n}><span><Image quality={90} src={`${P}${p}.webp`} alt="" width={900} height={600} sizes="(max-width: 900px) 40vw, 20vw" /></span><b>{n}</b><em>{d}</em></li>
                ))}
              </ul>
            </div>
            <div className="fj-3">
              <div><Image quality={90} src={`${P}gres.webp`} alt="" width={1600} height={1200} sizes="(max-width: 900px) 90vw, 50vw" /></div>
              <div><b>Atelier Lune</b><span>atelier-lune.fr</span><p>Vases et tasses en grès, tournés à la main dans notre atelier. Livraison partout en France.</p><p className="fj-w">Site web<i /></p></div>
            </div>
            <div className="fj-4">
              <p><i /><i /><i /><span>atelier-lune.fr</span></p>
              <div><Image quality={90} src={`${P}vase.webp`} alt="" width={1400} height={2100} sizes="(max-width: 900px) 90vw, 32vw" /><div><b>Vase Lune</b><span>Grès blanc, 28 cm</span><strong>89&nbsp;€</strong><p>Ajouter au panier<ShoppingBag /></p></div></div>
            </div>
          </div>
          <ul className="fj-m">
            <li><Logo n="chatgpt" t={22} /><span><b>Mentions et clics</b>Statistiques de la fiche</span></li>
            <li><Logo n="analytics" t={22} /><span><b>Visites venues des IA</b>Google Analytics</span></li>
          </ul>
          <p className="fj-n">Exemple. Entreprises inventées.</p>
        </div>
      </div>
    </section>
  )
}
