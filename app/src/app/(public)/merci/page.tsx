import type { Metadata } from 'next'
import Link from 'next/link'
import TrackView from '@/components/analytics/TrackView'

export const metadata: Metadata = {
  title: 'Merci pour votre commande',
  description: 'Votre paiement a bien été pris en compte.',
  robots: { index: false, follow: false },
}

export default async function MerciPage({ searchParams }: { searchParams: Promise<{ offer?: string }> }) {
  const { offer } = await searchParams

  return (
    <div className="min-h-screen bg-background flex items-center justify-center pt-20 pb-20">
      <TrackView event="checkout_completed" props={{ offer: offer ?? null }} />
      <div className="max-w-md w-full mx-auto px-6 text-center">
        <h1 className="text-5xl font-bold text-foreground mb-3">Merci, c’est confirmé !</h1>
        <p className="text-muted-foreground mb-2">
          Votre paiement a bien été pris en compte. Vous allez recevoir un email de confirmation
          {' '}avec votre reçu.
        </p>
        <p className="text-muted-foreground mb-8">
          Je reviens vers vous très vite pour démarrer. Une question ?{' '}
          <a href="mailto:contact@vivesmedia.com" className="underline hover:text-foreground">contact@vivesmedia.com</a>
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="vm-btn">
            Retour à l’accueil
          </Link>
          <Link href="/realisations" className="vm-btn vm-btn-l">
            Voir les réalisations
          </Link>
        </div>
      </div>
    </div>
  )
}
