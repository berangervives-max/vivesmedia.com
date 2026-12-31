import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'

const FAQS = [
  { q: 'Combien de temps faut-il pour créer mon site ?', a: 'Environ trois semaines pour un site vitrine. Une boutique en ligne ou un projet plus complexe demande davantage de temps. Le calendrier est fixé avec vous avant de commencer.' },
  { q: 'Comment se passe le paiement ?', a: 'En une fois, vous versez un acompte à la commande et le solde à la livraison. En abonnement, vous versez un acompte réduit puis une mensualité, avec un engagement de 24 mois minimum. Tout est écrit dans le devis.' },
  { q: 'Pourrai-je modifier le site moi-même ?', a: 'Oui. Je vous montre comment changer un texte ou une photo au moment de la livraison. Si vous préférez ne pas y toucher, la maintenance commence à 55 € par mois.' },
  { q: 'Travaillez-vous seulement à Avignon ?', a: 'Non. Je travaille à distance avec des entreprises partout en France, et je peux me déplacer autour d’Avignon si le projet le demande.' },
]

export default function FaqSection() {
  return (
    <section className="vm-s vm-gris">
      <JsonLd data={faqSchema(FAQS)} />
      <div className="vm-w vm-faq">
        <h2>Avant de vous lancer</h2>
        <div>
          {FAQS.map(f => <details key={f.q} name="faq"><summary>{f.q}<i aria-hidden="true" /></summary><p>{f.a}</p></details>)}
        </div>
      </div>
    </section>
  )
}
