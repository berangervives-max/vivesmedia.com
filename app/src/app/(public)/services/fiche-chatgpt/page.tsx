import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import './fiche.css'
import JsonLd from '@/components/seo/JsonLd'
import TrackView from '@/components/analytics/TrackView'
import Arrivee from '@/components/vm/Arrivee'
import { Questions } from '@/components/vm/Blocs'
import CtaSection from '@/components/home/CtaSection'
import { Logo } from '@/components/fiche/Logo'
import Paiement from '@/components/ui/Paiement'
import ParcoursClient from '@/components/fiche/ParcoursClient'
import SeptEtapes from '@/components/fiche/SeptEtapes'
import { Acheter, Page } from '@/components/fiche/Site'
import { breadcrumbSchema, faqSchema, ORG_ID, SITE_URL } from '@/lib/schema'

const URL_PAGE = `${SITE_URL}/services/fiche-chatgpt`

export const metadata: Metadata = {
  title: 'Votre fiche d’entreprise dans ChatGPT : guide à 49 € ou mise en place à 290 €',
  description: 'ChatGPT peut afficher une fiche de votre entreprise. Un guide en sept étapes pour la trouver, la prouver et la remplir, ou je la mets en place pour vous.',
  alternates: { canonical: URL_PAGE },
}

const GUIDE = ['Les sept étapes, avec les écrans à reconnaître', 'Vos textes et vos liens préparés à partir de votre site', 'Les réponses du formulaire de vérification, prêtes à copier', 'Vos photos mises au bon format, prêtes à envoyer', 'La formule Data Studio pour suivre les visites venues des IA', 'Un fichier à télécharger et à garder']
const FAITE = ['La recherche et la demande de votre fiche', 'La ligne à ajouter chez votre fournisseur de domaine', 'Vos textes, écrits puis validés par vous', 'Vos trois photos, mises au bon format', 'Le contrôle avant publication et le réglage de l’assistant']

const FAQ = [
  { q: 'Mon activité est-elle acceptée ?', a: 'Les boutiques en ligne et les services à distance le sont en France. Pour un commerce qui reçoit du public, seules certaines fiches peuvent être gérées. Vérifiez avant d’acheter : cherchez votre entreprise sur chatgpt.com/business-hub, c’est gratuit.' },
  { q: 'La fiche est-elle payante chez OpenAI ?', a: 'Non. Vous payez le guide ou mon travail, jamais la fiche.' },
  { q: 'ChatGPT va-t-il recommander mon entreprise ?', a: 'Personne ne peut le promettre, et OpenAI le dit clairement. La fiche sert à montrer des informations justes, et à voir combien de fois votre entreprise est mentionnée.' },
  { q: 'Que dois-je faire moi-même dans tous les cas ?', a: 'La vérification de l’entreprise. OpenAI demande un justificatif, comme le Kbis, et parfois une pièce d’identité avec un selfie. Je ne peux pas la faire à votre place.' },
  { q: 'Faut-il savoir modifier un site ?', a: 'Non. Votre site ne change pas. Il y a une ligne à ajouter dans les réglages de votre nom de domaine. Si quelqu’un d’autre les gère, le guide écrit le message à lui envoyer.' },
  { q: 'Puis-je supprimer la fiche ensuite ?', a: 'Non, une fiche publiée ne peut plus être supprimée. C’est pourquoi le guide fait un contrôle complet avant la publication.' },
  { q: 'Comment vais-je recevoir le guide ?', a: 'Il s’ouvre juste après le paiement, et le lien arrive par email. Il fonctionne dans votre navigateur, sans compte à créer.' },
  { q: 'Et si je change d’avis ?', a: 'Vous avez quatorze jours pour me l’écrire à contact@vivesmedia.com. Je vous rembourse le guide.' },
]

const PRODUIT = {
  '@context': 'https://schema.org', '@type': 'Service', '@id': `${URL_PAGE}#service`, name: 'Fiche d’entreprise dans ChatGPT', serviceType: 'Mise en place de la fiche d’entreprise ChatGPT',
  url: URL_PAGE, provider: { '@id': ORG_ID }, areaServed: { '@type': 'Country', name: 'France' },
  offers: [{ '@type': 'Offer', name: 'Guide interactif', price: '49', priceCurrency: 'EUR', url: `${URL_PAGE}#offres` }, { '@type': 'Offer', name: 'Fiche mise en place', price: '290', priceCurrency: 'EUR', url: `${URL_PAGE}#offres` }],
}

export default function FicheChatgptPage() {
  return (
    <Page>
      <TrackView event="service_viewed" props={{ slug: 'fiche-chatgpt', title: 'Fiche ChatGPT', price: '49 €' }} />
      <JsonLd data={PRODUIT} />
      <JsonLd data={faqSchema(FAQ)} />
      <JsonLd data={breadcrumbSchema([{ name: 'Accueil', url: SITE_URL }, { name: 'Services', url: `${SITE_URL}/services` }, { name: 'Fiche ChatGPT', url: URL_PAGE }])} />

      <header className="fh">
        <div className="vm-w">
          <h1><span className="fh-l"><span>Votre fiche </span></span><span className="fh-l"><span>d’entreprise </span></span><span className="fh-l"><span>dans <Logo n="chatgpt" t={100} />ChatGPT</span></span></h1>
          <div className="fh-t">
            <p>Vos clients demandent aussi conseil à ChatGPT. La fiche lui donne le bon nom, la bonne photo et la bonne description de votre entreprise.</p>
            <div className="vm-cta"><a href="#offres" className="vm-btn fo-o">Voir les deux offres <ArrowRight aria-hidden /></a><a href="#guide" className="vm-btn vm-btn-l">Parcourir le guide</a></div>
          </div>
        </div>
      </header>

      <ParcoursClient />

      <section className="fc">
        <div className="vm-w">
          <h2>Votre fiche existe peut-être déjà</h2>
          <p className="fc-i">Le 30 décembre 2026, j’ai cherché ma propre agence dans ChatGPT. Il avait déjà sa fiche, sans que je l’aie créée.</p>
          <dl>
            <div data-p="vue"><dt>Le nom</dt><dd><s>VIVES MEDIA</s><ins>vivesmedia.com</ins></dd></div>
            <div data-p="vue"><dt>L’image</dt><dd><s>Mon ancien site</s><ins>Une photo choisie</ins></dd></div>
            <div data-p="vue"><dt>Qui la gère</dt><dd><s>Personne</s><ins>Moi</ins></dd></div>
          </dl>
        </div>
      </section>

      <section className="fg" id="guide">
        <div className="vm-w">
          <div className="fg-t"><h2>Le guide avance avec vous, en sept étapes</h2><p>À chaque étape, vous avez une seule chose à faire. Le guide prépare le reste.</p></div>
          <SeptEtapes />
        </div>
      </section>

      <section className="fo" id="offres">
        <Arrivee className="vm-w" seuil={0.15}>
          <h2>Avec le guide, ou avec moi</h2>
          <article>
            <h3><Logo n="chatgpt" t={30} />Le guide</h3><p>Vous réglez votre fiche vous-même.</p>
            <p className="fo-p">49&nbsp;€</p>
            <ul>{GUIDE.map(x => <li key={x}>{x}</li>)}</ul>
            <Acheter offre="guide-fiche-chatgpt" prix={49}>Acheter le guide</Acheter>
            <Paiement />
            <small>Accès immédiat. Quatorze jours pour changer d’avis.</small>
          </article>
          <article>
            <h3><Logo n="chatgpt" t={30} />La fiche mise en place</h3><p>Je m’en occupe. Il vous reste l’identité à vérifier.</p>
            <p className="fo-p">290&nbsp;€</p>
            <ul>{FAITE.map(x => <li key={x}>{x}</li>)}</ul>
            <Acheter offre="fiche-chatgpt" prix={290} clair>Me confier la fiche</Acheter>
            <Paiement />
            <small>Je vous écris sous 24&nbsp;h, du lundi au vendredi. Si votre activité n’est pas acceptée par OpenAI, je vous rembourse.</small>
          </article>
          <p className="fo-n">Facture envoyée par email. TVA non applicable, article 293&nbsp;B du CGI. Vous recevez du public à une adresse&nbsp;? <a href="https://chatgpt.com/business-hub/" target="_blank" rel="noopener">Cherchez votre fiche dans ChatGPT</a> avant d’acheter. Il existe aussi <a href="/services/guides">trois autres guides, pour Google et la publicité</a>. vivesmedia.com est indépendant d’OpenAI.</p>
        </Arrivee>
      </section>

      <Questions titre="Avant d’acheter" items={FAQ} gris={false} />
      <CtaSection sansPhoto titre="Une question sur votre fiche ?" />
    </Page>
  )
}
