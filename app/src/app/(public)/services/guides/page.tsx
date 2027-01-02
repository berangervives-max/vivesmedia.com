import Voisins from '@/components/vm/Voisins'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'
import '../fiche-chatgpt/fiche.css'
import './guides.css'
import JsonLd from '@/components/seo/JsonLd'
import TrackView from '@/components/analytics/TrackView'
import { Questions } from '@/components/vm/Blocs'
import CtaSection from '@/components/home/CtaSection'
import { Logo } from '@/components/fiche/Logo'
import Paiement from '@/components/ui/Paiement'
import { Acheter, Page } from '@/components/fiche/Site'
import Vitrine from '@/components/fiche/Vitrine'
import { breadcrumbSchema, faqSchema, ORG_ID, SITE_URL } from '@/lib/schema'

const URL_PAGE = `${SITE_URL}/services/guides`

export const metadata: Metadata = {
  title: 'Google et ChatGPT : quatre guides pour vos fiches et vos publicités, 149 €',
  description: 'Fiche Google avec Gemini, fiche ChatGPT, Google Ads avec Gemini et publicité dans ChatGPT. Chaque guide coûte 49 €, les quatre 149 €. Je peux aussi tout mettre en place.',
  alternates: { canonical: URL_PAGE },
}

const LIGNES = [
  { nom: 'Fiche Google avec Gemini', logo: 'google', fait: 'fiche-google', prix: 290 },
  { nom: 'Fiche ChatGPT', logo: 'chatgpt', fait: 'fiche-chatgpt', prix: 290 },
  { nom: 'Google Ads avec Gemini', logo: 'google', fait: 'google-ads', prix: 490 },
  { nom: 'Publicité dans ChatGPT', logo: 'chatgpt', fait: 'publicite-chatgpt', prix: 490 },
]

const CHOIX = [
  { n: 'google', marque: 'Google', guides: [['guide-fiche-google', 'Ma fiche Google', 'Être trouvé près de chez vous'], ['guide-google-ads', 'Mes annonces Google', 'Toucher ceux prêts à acheter']] },
  { n: 'chatgpt', marque: 'ChatGPT', guides: [['guide-fiche-chatgpt', 'Ma fiche ChatGPT', 'Inspirer confiance'], ['guide-publicite-chatgpt', 'Ma publicité ChatGPT', 'Apparaître dans les réponses']] },
]

const FAQ = [
  { q: 'Par quel guide commencer ?', a: 'Par vos deux fiches. Elles sont gratuites chez Google et chez OpenAI, et une publicité amène souvent le client à les regarder.' },
  { q: 'Le budget publicitaire est-il compris ?', a: 'Non. Vous le payez directement à Google ou à OpenAI, avec votre carte et votre compte. OpenAI demande au moins 15 € par jour. Google n’impose pas de minimum, et ajoute 3 % de frais en France à partir du 1er janvier 2027.' },
  { q: 'Mon activité est-elle acceptée ?', a: 'Une fiche Google demande de rencontrer ses clients en personne. Dans ChatGPT, la publicité pour la santé, la finance et le droit est presque toujours refusée en France, et celle pour l’alcool ou les jeux d’argent est interdite. Un doute ? Écrivez-moi avant d’acheter.' },
  { q: 'Faut-il payer Gemini ou ChatGPT ?', a: 'Pour Gemini, non : les demandes ont été essayées avec un compte gratuit. Pour ChatGPT, un compte gratuit suffit pour les textes, avec moins de messages par jour. Si un outil n’est pas proposé sur votre compte, le guide donne le chemin à la main.' },
  { q: 'Avez-vous essayé ces guides ?', a: 'Les deux guides de fiches ont été suivis sur les vraies fiches de vivesmedia.com. Pour les deux guides de publicité, les demandes de textes ont été essayées, et les réglages viennent de l’aide officielle de Google et d’OpenAI. Je n’ai pas encore diffusé de campagne avec eux.' },
  { q: 'Combien de clients vais-je gagner ?', a: 'Je ne peux pas le promettre. Les guides de publicité calculent combien un contact peut vous coûter au maximum, pour savoir quand arrêter.' },
  { q: 'Comment vais-je recevoir les guides ?', a: 'Ils s’ouvrent juste après le paiement, et les liens arrivent par email. Ils fonctionnent dans votre navigateur, sans compte à créer.' },
  { q: 'Et si je change d’avis ?', a: 'Vous avez quatorze jours pour me l’écrire à contact@vivesmedia.com. Je vous rembourse.' },
]

const offre = (name: string, price: string) => ({ '@type': 'Offer', name, price, priceCurrency: 'EUR', url: `${URL_PAGE}#offres` })
const PRODUIT = {
  '@context': 'https://schema.org', '@type': 'Service', '@id': `${URL_PAGE}#service`, name: 'Fiches et publicités Google et ChatGPT', serviceType: 'Mise en place de fiches d’entreprise et de publicités',
  url: URL_PAGE, provider: { '@id': ORG_ID }, areaServed: { '@type': 'Country', name: 'France' },
  offers: [offre('Un guide', '49'), offre('Les quatre guides', '149'), offre('Les quatre services mis en place', '1290')],
}

export default function GuidesPage() {
  return (
    <Page>
      <TrackView event="service_viewed" props={{ slug: 'guides', title: 'Guides Google et ChatGPT', price: '149 €' }} />
      <JsonLd data={PRODUIT} />
      <JsonLd data={faqSchema(FAQ)} />
      <JsonLd data={breadcrumbSchema([{ name: 'Accueil', url: SITE_URL }, { name: 'Services', url: `${SITE_URL}/services` }, { name: 'Guides Google et ChatGPT', url: URL_PAGE }])} />

      <header className="fh gh">
        <div className="vm-w">
          <h1><span className="fh-l"><span>Être trouvé </span></span><span className="fh-l"><span>sur <Logo n="google" t={100} />Google </span></span><span className="fh-l"><span>et <Logo n="chatgpt" t={100} />ChatGPT</span></span></h1>
          <div className="fh-t">
            <p>Quatre guides pour régler vos fiches et vos publicités, avec les outils d’IA de Google et d’OpenAI. Vous copiez, vous vérifiez, vous validez.</p>
            <div className="vm-cta"><a href="#offres" className="vm-btn fo-o">Voir les prix <ArrowRight aria-hidden /></a><a href="#guides" className="vm-btn vm-btn-l">Voir les quatre guides</a></div>
            <p className="gh-a">Vous préférez me le confier chaque mois&nbsp;? <Link href="/services/seo">Le suivi GEO</Link></p>
          </div>
          <nav className="gh-m" aria-label="Choisir un guide">
            <p><strong>Choisissez votre guide</strong><span>49&nbsp;€ chacun</span></p>
            {CHOIX.map(c => (
              <div key={c.marque}>
                <h2><Logo n={c.n} />{c.marque}</h2>
                <ul>{c.guides.map(([id, nom, but]) => <li key={id}><a href={`#${id}`}><span><b>{nom}</b><small>{but}</small></span><ChevronRight aria-hidden /></a></li>)}</ul>
              </div>
            ))}
            <a className="gh-m4" href="#offres">Les quatre pour 149&nbsp;€ <ArrowRight aria-hidden /></a>
          </nav>
          <ul className="gh-v" aria-label="Les quatre guides">
            {LIGNES.map(l => <li key={l.nom}><a href={`#guide-${l.fait}`}><Logo n={l.logo} /><span>{l.nom}</span><b>49&nbsp;€</b></a></li>)}
          </ul>
        </div>
      </header>

      <section id="guides"><h2 className="sr-only">Les quatre guides</h2><Vitrine /></section>

      <section className="gp" id="offres">
        <div className="vm-w">
          <h2>Les quatre ensemble</h2>
          <p className="gp-i">Le client passe de l’un à l’autre : il voit une annonce, puis il vérifie la fiche. Réglez vos fiches d’abord, vos publicités ensuite.</p>
          <div className="gp-p">
            <article>
              <h3>Vous le faites</h3><p>Avec les guides, à votre rythme.</p>
              <p className="gp-n">149&nbsp;€ <small>au lieu de 196&nbsp;€<br />à l’unité</small></p>
              <dl>{LIGNES.map(l => <div key={l.nom}><Logo n={l.logo} /><dt>{l.nom}</dt><dd>49&nbsp;€</dd></div>)}</dl>
              <Acheter offre="pack-guides" prix={149}>Acheter les quatre guides</Acheter>
              <Paiement />
              <small>Accès immédiat. Quatorze jours pour changer d’avis.</small>
            </article>
            <article>
              <h3>Je le fais pour vous</h3><p>Il vous reste l’identité, le paiement et les validations.</p>
              <p className="gp-n">1&nbsp;290&nbsp;€ <small>au lieu de 1&nbsp;560&nbsp;€<br />à l’unité</small></p>
              <dl>{LIGNES.map(l => <div key={l.nom}><Logo n={l.logo} /><dt>{l.nom}</dt><dd>{l.prix}&nbsp;€</dd></div>)}</dl>
              <Acheter offre="pack-mise-en-place" prix={1290} clair>Me confier les quatre</Acheter>
              <Paiement />
              <small>Un seul service vous suffit&nbsp;? <a href="/contact" style={{ textDecoration: 'underline' }}>Écrivez-moi</a>, je vous envoie le lien de paiement. Si Google ou OpenAI refuse votre activité, je vous rembourse la partie concernée.</small>
            </article>
          </div>
          <p className="gp-f">Budget publicitaire en plus, payé par vous à Google ou à OpenAI. Facture envoyée par email. TVA non applicable, article 293&nbsp;B du CGI. vivesmedia.com est indépendant de Google et d’OpenAI.</p>
        </div>
      </section>

      <Questions titre="Avant d’acheter" items={FAQ} gris={false} />
      <Voisins ici="/services/guides" />
      <CtaSection sansPhoto titre="Une question sur les guides ?" />
    </Page>
  )
}
