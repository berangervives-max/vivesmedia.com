'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'

export type Offre = { slug: string; titre: string; pour: string; prix: string; mois: string; acompte: string; inclus: string[] }

export default function PrixSection({ offres, sansTitre = false }: { offres: Offre[]; sansTitre?: boolean }) {
  const [mensuel, setMensuel] = useState(false)
  const [n, setN] = useState(0)
  const o = offres[n]
  const montant = mensuel ? o.mois : o.prix
  return (
    <section className="vm-s vm-noir px">
      <div className="vm-w">
        <div className="vm-tete">
          <h2>{sansTitre ? 'En une fois ou par mois' : 'Le prix, avant de m’appeler'}</h2>
          <div className="vm-bascule" role="group" aria-label="Façon de payer" data-m={mensuel}>
            <button type="button" aria-pressed={!mensuel} onClick={() => setMensuel(false)}>En une fois</button>
            <button type="button" aria-pressed={mensuel} onClick={() => setMensuel(true)}>Par mois</button>
          </div>
        </div>
        <div className="px-g">
          <div className="px-o" role="group" aria-label="Type de site">
            {offres.map((x, k) => <button key={x.slug} type="button" aria-pressed={k === n} onClick={() => setN(k)}><b>{x.titre.replace('e-c', 'e\u2011c')}</b><span>{x.pour}</span></button>)}
          </div>
          <div className="px-p" aria-live="polite">
            <p className="px-m"><small>dès</small><span key={montant}>{montant.replace('/mois', '')}</span>{mensuel && <small>par mois</small>}</p>
            <p className="px-c">{mensuel ? `Acompte de ${o.acompte}, puis 24 mois minimum.` : 'Paiement unique, le site vous appartient.'}</p>
            <ul key={o.slug}>{o.inclus.map(x => <li key={x}><Check aria-hidden />{x}</li>)}</ul>
            <Link href={`/contact?service=${o.slug}`} className="vm-btn">Demander un devis <ArrowRight aria-hidden /></Link>
          </div>
        </div>
        {!sansTitre && <p className="vm-bas">Le référencement, les vidéos, l’automatisation et la maintenance s’ajoutent si vous en avez besoin. <Link href="/tarifs" className="vm-lien">Comparer toutes les offres <ArrowRight aria-hidden /></Link></p>}
      </div>
    </section>
  )
}
