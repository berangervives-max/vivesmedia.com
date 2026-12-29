import Link from 'next/link'
import { maintenancePlans } from '@/data/tarifs-data'
import { net } from './texte'

/** Les trois forfaits comparés par leur contenu : la jauge montre les heures de modification et la fréquence des sauvegardes. */
const JAUGE: Record<string, { h: number; s: string; j: number }> = { Essentiel: { h: 1, s: 'chaque mois', j: 1 }, Pro: { h: 3, s: 'chaque semaine', j: 2 }, Premium: { h: 5, s: 'chaque jour', j: 3 } }

export default function Maintenance() {
  return (
    <section className="vm-s">
      <div className="vm-w">
        <div className="vm-tete"><h2>Un site à jour, sans y penser</h2><p>La maintenance est facultative et sans engagement. Vous choisissez le rythme.</p></div>
        <div className="vm-mt">
          {maintenancePlans.map(m => {
            const j = JAUGE[m.name]
            return (
              <article key={m.name}>
                <h3>{m.name}</h3>
                <p className="vm-montant">{net(m.price)}</p>
                {j && <>
                  <p>{j.h}&nbsp;h de modifications par mois</p>
                  <div className="vm-jg" aria-hidden="true">{[1, 2, 3, 4, 5].map(i => <i key={i} data-on={i <= j.h} />)}</div>
                  <p>Sauvegarde {j.s}</p>
                  <div className="vm-jg" aria-hidden="true">{[1, 2, 3].map(i => <i key={i} data-on={i <= j.j} />)}</div>
                </>}
                <ul>{m.features.filter(f => !/modifications|sauvegarde/i.test(f)).map(f => <li key={f}>{net(f)}</li>)}</ul>
                <Link href="/contact?service=maintenance" className="vm-btn vm-btn-l">Choisir {m.name}</Link>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
