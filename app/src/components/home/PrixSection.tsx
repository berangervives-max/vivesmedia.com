'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight } from 'lucide-react'

export type Offre = { slug: string; titre: string; pour: string; prix: string; mois: string; acompte: string; inclus: string[] }

export default function PrixSection({ offres, sansTitre = false }: { offres: Offre[]; sansTitre?: boolean }) {
  const [mensuel, setMensuel] = useState(false)
  return (
    <section className="vm-s vm-noir">
      <div className="vm-w">
        <div className="vm-tete">
          <h2>{sansTitre ? 'En une fois ou par mois' : 'Le prix, avant de m’appeler'}</h2>
          <div className="vm-bascule" role="group" aria-label="Façon de payer" data-m={mensuel}>
            <button type="button" aria-pressed={!mensuel} onClick={() => setMensuel(false)}>En une fois</button>
            <button type="button" aria-pressed={mensuel} onClick={() => setMensuel(true)}>Par mois</button>
          </div>
        </div>
        <div className="vm-prix-g">
          {offres.map(o => (
            <article key={o.slug}>
              <h3>{o.titre}</h3>
              <p className="vm-pour">{o.pour}</p>
              <p className="vm-montant" aria-live="polite">
                <span key={String(mensuel)}><small>dès</small> {mensuel ? o.mois : o.prix}</span>
              </p>
              <p className="vm-cond">{mensuel ? `Acompte de ${o.acompte}, puis 24 mois minimum` : 'Paiement unique, le site vous appartient'}</p>
              <ul>{o.inclus.map(x => <li key={x}>{x}</li>)}</ul>
              <Link href={`/contact?service=${o.slug}`} className="vm-btn">Demander un devis <ArrowRight aria-hidden /></Link>
            </article>
          ))}
        </div>
        {!sansTitre && <p className="vm-bas">Le référencement, les vidéos, l’automatisation et la maintenance s’ajoutent si vous en avez besoin. <Link href="/tarifs" className="vm-lien">Comparer toutes les offres <ArrowRight aria-hidden /></Link></p>}
      </div>
    </section>
  )
}
