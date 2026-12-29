import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'

const FAQS = [
  { q: 'Combien de temps faut-il pour créer mon site ?', a: 'Environ trois semaines pour un site vitrine. Une boutique en ligne ou un projet plus complexe demande davantage de temps. Le calendrier est fixé avec vous avant de commencer.' },
  { q: 'Comment se passe le paiement ?', a: 'En une fois, vous versez un acompte à la commande et le solde à la livraison. En abonnement, vous versez un acompte réduit puis une mensualité, avec un engagement de 24 mois minimum. Tout est écrit dans le devis.' },
  { q: 'Pourrai-je modifier le site moi-même ?', a: 'Oui. Je vous montre comment changer un texte ou une photo au moment de la livraison. Si vous préférez ne pas y toucher, la maintenance commence à 55 € par mois.' },
  { q: 'Mon site sera-t-il visible sur Google ?', a: 'Chaque site est livré avec les bases du référencement : structure, vitesse, titres et données lues par Google. Gagner des places sur des recherches disputées demande un travail régulier, proposé à part.' },
  { q: 'Travaillez-vous seulement à Avignon ?', a: 'Non. Je travaille à distance avec des entreprises partout en France, et je peux me déplacer autour d’Avignon si le projet le demande.' },
  { q: 'Que dois-je préparer avant de vous contacter ?', a: 'Rien d’obligatoire. Une idée de votre budget, deux ou trois sites que vous aimez et votre logo suffisent pour un premier échange.' },
]

export default function FaqSection() {
  return (
    <section className="vm-s vm-gris">
      <JsonLd data={faqSchema(FAQS)} />
      <div className="vm-w vm-faq">
        <h2>Les questions qu’on me pose avant de signer</h2>
        <div>
          {FAQS.map(f => <details key={f.q} name="faq"><summary>{f.q}<i aria-hidden="true" /></summary><p>{f.a}</p></details>)}
        </div>
      </div>
    </section>
  )
}
