/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import { Lock } from 'lucide-react'

const CARTES = [['visa', 'Visa'], ['master', 'Mastercard'], ['american_express', 'American Express']]

/** Sous un bouton d’achat : seulement les moyens de paiement affichés par la page Stripe. */
export default function Paiement() {
  return (
    <div className="vm-paie">
      <span><Lock aria-hidden />Paiement sécurisé par <img src="/images/vm/outils/stripe.svg" alt="" width={18} height={18} />Stripe</span>
      <ul>{CARTES.map(([n, t]) => <li key={n}><img src={`/images/vm/outils/${n}.svg`} alt={t} width={38} height={24} /></li>)}</ul>
    </div>
  )
}
