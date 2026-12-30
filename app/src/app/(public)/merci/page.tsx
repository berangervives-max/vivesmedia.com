import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Download } from 'lucide-react'
import '../services/fiche-chatgpt/fiche.css'
import TrackView from '@/components/analytics/TrackView'
import Fiche from '@/components/fiche/Fiche'
import { lienGuide, OFFRE_GUIDE, verifierCommande, type Acces } from '@/lib/guide'

export const metadata: Metadata = {
  title: 'Merci pour votre commande',
  description: 'Votre paiement a bien été pris en compte.',
  robots: { index: false, follow: false },
}

const TEXTES = {
  ouvert: ['Votre guide est prêt', 'Ouvrez-le avec le navigateur où vous utilisez ChatGPT. Vos réponses y restent enregistrées : vous pouvez vous arrêter et reprendre.'],
  attente: ['Votre paiement est en cours', 'Votre banque n’a pas encore confirmé. Dès que c’est fait, le lien du guide arrive par email. Vous pouvez aussi recharger cette page.'],
  refuse: ['Ce lien n’ouvre pas le guide', 'La commande est introuvable, non payée ou remboursée. Ouvrez le lien reçu par email. S’il ne marche pas, écrivez-moi avec la date de votre achat.'],
  panne: ['Le guide ne s’ouvre pas pour l’instant', 'Votre commande n’est pas en cause. Réessayez dans quelques minutes avec le lien reçu par email.'],
} as const

async function MerciGuide({ session, etat }: { session?: string; etat?: string }) {
  let acces: Acces | { etat: 'panne' } = { etat: etat === 'attente' || etat === 'panne' ? etat : 'refuse' }
  if (session) try { acces = await verifierCommande(session) } catch (err) { console.error('[merci]', err); acces = { etat: 'panne' } }
  const [titre, texte] = TEXTES[acces.etat]
  const ouvert = acces.etat === 'ouvert' ? acces : null
  const nom = ouvert?.site || 'Votre entreprise'
  return (
    <div className="fm">
      {ouvert && <TrackView event="checkout_completed" props={{ offer: OFFRE_GUIDE }} />}
      <div className="vm-w">
        <div className="fm-t">
          <h1>{titre}</h1>
          <p>{texte}</p>
          <div className="vm-cta">
            {ouvert && session ? <>
              <a href={lienGuide('', session)} className="vm-btn fo-o">Ouvrir mon guide <ArrowRight aria-hidden /></a>
              <a href={lienGuide('', session, true)} className="vm-btn vm-btn-l" download>Télécharger le guide <Download aria-hidden /></a>
            </> : <a href="mailto:contact@vivesmedia.com" className="vm-btn fo-o">Écrire à vivesmedia.com</a>}
          </div>
          {ouvert && <small>{ouvert.email && <>Le lien part aussi à {ouvert.email}. </>}Bloqué à une étape&nbsp;? <a href="mailto:contact@vivesmedia.com">contact@vivesmedia.com</a></small>}
        </div>
        <div className="fm-v" aria-hidden="true"><div><Fiche nom={nom} site={ouvert?.site || 'exemple.fr'} texte="Ce que vous faites, pour qui et où." themes={['Votre métier', 'Votre zone']} /></div></div>
      </div>
    </div>
  )
}

export default async function MerciPage({ searchParams }: { searchParams: Promise<{ offer?: string; session_id?: string; etat?: string }> }) {
  const { offer, session_id, etat } = await searchParams
  if (offer === OFFRE_GUIDE) return <MerciGuide session={session_id} etat={etat} />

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
