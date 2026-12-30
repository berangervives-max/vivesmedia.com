import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Download } from 'lucide-react'
import '../services/fiche-chatgpt/fiche.css'
import TrackView from '@/components/analytics/TrackView'
import Fiche from '@/components/fiche/Fiche'
import { Logo } from '@/components/fiche/Logo'
import { GUIDES, guidesDe, lienGuide, verifierCommande, type Acces } from '@/lib/guide'

export const metadata: Metadata = {
  title: 'Merci pour votre commande',
  description: 'Votre paiement a bien été pris en compte.',
  robots: { index: false, follow: false },
}

const TEXTES = {
  ouvert: ['Votre guide est prêt', 'Vos réponses restent enregistrées dans le navigateur : vous pouvez vous arrêter et reprendre.'],
  attente: ['Votre paiement est en cours', 'Votre banque n’a pas encore confirmé. Dès que c’est fait, le lien du guide arrive par email. Vous pouvez aussi recharger cette page.'],
  refuse: ['Ce lien n’ouvre pas le guide', 'La commande est introuvable, non payée ou remboursée. Ouvrez le lien reçu par email. S’il ne marche pas, écrivez-moi avec la date de votre achat.'],
  panne: ['Le guide ne s’ouvre pas pour l’instant', 'Votre commande n’est pas en cause. Réessayez dans quelques minutes avec le lien reçu par email.'],
} as const

async function MerciGuide({ session, etat }: { session?: string; etat?: string }) {
  let acces: Acces | { etat: 'panne' } = { etat: etat === 'attente' || etat === 'panne' ? etat : 'refuse' }
  if (session) try { acces = await verifierCommande(session) } catch (err) { console.error('[merci]', err); acces = { etat: 'panne' } }
  const [titre, texte] = TEXTES[acces.etat]
  const ouvert = acces.etat === 'ouvert' ? acces : null
  const pack = ouvert && ouvert.guides.length > 1
  const cle = ouvert?.guides[0] ?? 'fiche-chatgpt'
  const nom = ouvert?.site || 'Votre entreprise'
  return (
    <div className="fm">
      {ouvert && <TrackView event="checkout_completed" props={{ offer: ouvert.offre }} />}
      <div className="vm-w">
        <div className="fm-t">
          <h1>{pack ? 'Vos quatre guides sont prêts' : titre}</h1>
          <p>{pack ? 'Commencez par vos deux fiches : elles sont gratuites. Les publicités viennent ensuite.' : ouvert ? `${GUIDES[cle].ou} ${texte}` : texte}</p>
          {pack && session && <ul className="fm-g">{ouvert.guides.map(g => <li key={g}><Logo n={GUIDES[g].logo} t={26} /><b>{GUIDES[g].nom}</b><a href={lienGuide('', session, true, g)} download aria-label={`Télécharger le guide ${GUIDES[g].nom}`}><Download aria-hidden /></a><a href={lienGuide('', session, false, g)} className="vm-btn fo-o">Ouvrir</a></li>)}</ul>}
          {!pack && <div className="vm-cta">
            {ouvert && session ? <>
              <a href={lienGuide('', session, false, cle)} className="vm-btn fo-o">Ouvrir mon guide <ArrowRight aria-hidden /></a>
              <a href={lienGuide('', session, true, cle)} className="vm-btn vm-btn-l" download>Télécharger le guide <Download aria-hidden /></a>
            </> : <a href="mailto:contact@vivesmedia.com" className="vm-btn fo-o">Écrire à vivesmedia.com</a>}
          </div>}
          {ouvert && <small>{ouvert.email && <>{pack ? 'Les liens partent' : 'Le lien part'} aussi à {ouvert.email}. </>}Bloqué à une étape&nbsp;? <a href="mailto:contact@vivesmedia.com">contact@vivesmedia.com</a></small>}
        </div>
        <div className="fm-v" aria-hidden="true"><div><Fiche nom={nom} site={ouvert?.site || 'exemple.fr'} texte="Ce que vous faites, pour qui et où." themes={['Votre métier', 'Votre zone']} /></div></div>
      </div>
    </div>
  )
}

export default async function MerciPage({ searchParams }: { searchParams: Promise<{ offer?: string; session_id?: string; etat?: string }> }) {
  const { offer, session_id, etat } = await searchParams
  if (guidesDe(offer).length) return <MerciGuide session={session_id} etat={etat} />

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
