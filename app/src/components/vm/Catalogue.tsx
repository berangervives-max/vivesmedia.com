import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { Besoin } from '@/data/offres-data'
import { net } from './texte'

/** Toutes les offres, rangées par situation : ce que l’on reçoit, le prix, le délai et la façon de commander. */
export default function Catalogue({ besoins }: { besoins: Besoin[] }) {
  return (
    <>
      <nav className="rp-n" aria-label="Votre situation"><div className="vm-w">{besoins.map(b => <a key={b.id} href={`#${b.id}`}>{b.court}</a>)}</div></nav>
      {besoins.map(b => (
        <section key={b.id} id={b.id} className="ct">
          <div className="vm-w">
            <div className="ct-t"><h2>{net(b.nom)}</h2><p>{net(b.texte)}</p></div>
            <ul>
              {b.offres.map(o => (
                <li key={o.id}>
                  <Link href={o.href}>
                    <div><h3>{net(o.nom)}</h3><p>{net(o.recoit)}</p></div>
                    <dl>
                      <div><dt>Prix</dt><dd className="ct-p">{net(o.prix)}</dd></div>
                      <div><dt>Délai</dt><dd>{net(o.delai)}</dd></div>
                      <div><dt>Commande</dt><dd>{o.enLigne ? 'Paiement en ligne' : 'Sur devis gratuit'}</dd></div>
                    </dl>
                    <ArrowRight aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </>
  )
}

/** Les deux façons de commander, étape par étape. */
export function Commander() {
  const voies = [
    { titre: 'Vous payez en ligne', pour: 'Diagnostic, suivi, fiches, publicités, guides, formation et maintenance.', pas: ['Vous réglez par carte sur la page de l’offre', 'La facture arrive par email', 'Un guide s’ouvre tout de suite. Pour le reste, je vous écris pour démarrer'] },
    { titre: 'Vous demandez un devis', pour: 'Sites, reprise de pages, parcours email, tableau de bord et automatisation.', pas: ['Vous décrivez votre besoin en deux minutes', 'Le devis arrive sous 24 h, 48 h pour une automatisation', 'Le travail commence après votre accord et l’acompte'] },
  ]
  return (
    <section className="vm-s vm-gris">
      <div className="vm-w">
        <div className="vm-tete"><h2>Comment commander</h2><p>Le prix est connu avant de commencer. Vous parlez à une seule personne du début à la fin.</p></div>
        <div className="cm">{voies.map(v => <article key={v.titre}><h3>{v.titre}</h3><p>{net(v.pour)}</p><ol>{v.pas.map(x => <li key={x}>{net(x)}</li>)}</ol></article>)}</div>
      </div>
    </section>
  )
}
