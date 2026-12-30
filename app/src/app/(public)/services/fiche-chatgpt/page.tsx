import type { Metadata } from 'next'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import './fiche.css'
import JsonLd from '@/components/seo/JsonLd'
import TrackView from '@/components/analytics/TrackView'
import Arrivee from '@/components/vm/Arrivee'
import { Questions } from '@/components/vm/Blocs'
import CtaSection from '@/components/home/CtaSection'
import Fiche from '@/components/fiche/Fiche'
import SeptEtapes from '@/components/fiche/SeptEtapes'
import { Acheter, AvecSite, Champ, SceneOuverture } from '@/components/fiche/Site'
import { breadcrumbSchema, faqSchema, ORG_ID, SITE_URL } from '@/lib/schema'

const URL_PAGE = `${SITE_URL}/services/fiche-chatgpt`

export const metadata: Metadata = {
  title: 'Votre fiche d’entreprise dans ChatGPT : guide à 49 € ou mise en place à 290 €',
  description: 'ChatGPT peut afficher une fiche de votre entreprise. Un guide en sept étapes pour la trouver, la prouver et la remplir, ou je la mets en place pour vous.',
  alternates: { canonical: URL_PAGE },
}

const GUIDE = ['Les sept étapes, avec les écrans à reconnaître', 'Vos textes et vos liens préparés à partir de votre site', 'Votre logo et votre photo mis au bon format', 'La formule Data Studio pour suivre les visites venues des IA', 'Un fichier à télécharger et à garder']
const FAITE = ['La recherche et la demande de votre fiche', 'La ligne à ajouter chez votre fournisseur de domaine', 'Vos textes, écrits puis validés par vous', 'Votre logo et votre photo de couverture', 'Le contrôle avant publication et le réglage de l’assistant']

const FAQ = [
  { q: 'Mon activité est-elle acceptée ?', a: 'Les boutiques en ligne et les services à distance le sont en France. Pour un commerce qui reçoit du public, seules certaines fiches peuvent être gérées. Vérifiez avant d’acheter : cherchez votre entreprise sur chatgpt.com/business-hub, c’est gratuit.' },
  { q: 'La fiche est-elle payante chez OpenAI ?', a: 'Non. Vous payez le guide ou mon travail, jamais la fiche.' },
  { q: 'ChatGPT va-t-il recommander mon entreprise ?', a: 'Personne ne peut le promettre, et OpenAI le dit clairement. La fiche sert à montrer des informations justes, et à voir combien de fois votre entreprise est mentionnée.' },
  { q: 'Que dois-je faire moi-même dans tous les cas ?', a: 'La vérification d’identité. OpenAI demande la pièce d’identité d’une personne autorisée, parfois avec un selfie. Je ne peux pas la faire à votre place.' },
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

const Lignes = ({ t }: { t: string[] }) => <>{t.map(x => <span className="fh-l" key={x}><span>{x} </span></span>)}</>

export default function FicheChatgptPage() {
  return (
    <AvecSite>
      <TrackView event="service_viewed" props={{ slug: 'fiche-chatgpt', title: 'Fiche ChatGPT', price: '49 €' }} />
      <JsonLd data={PRODUIT} />
      <JsonLd data={faqSchema(FAQ)} />
      <JsonLd data={breadcrumbSchema([{ name: 'Accueil', url: SITE_URL }, { name: 'Services', url: `${SITE_URL}/services` }, { name: 'Fiche ChatGPT', url: URL_PAGE }])} />

      <header className="fh">
        <div className="vm-w">
          <div className="fh-t">
            <h1><Lignes t={['Votre fiche', 'd’entreprise', 'dans ChatGPT']} /></h1>
            <p>ChatGPT peut montrer votre entreprise à un client qui cherche un professionnel. Si vous ne remplissez pas la fiche, vous ne choisissez ni l’image ni le nom affichés.</p>
            <Champ />
            <div className="vm-cta"><a href="#offres" className="vm-btn fo-o">Voir les deux offres <ArrowRight aria-hidden /></a><a href="#guide" className="vm-btn vm-btn-l fh-2">Parcourir le guide</a></div>
          </div>
          <SceneOuverture />
        </div>
      </header>

      <section className="fa">
        <Arrivee className="vm-w" seuil={0.25}>
          <div className="fa-t">
            <h2>Votre fiche existe peut-être déjà</h2>
            <p>Le 30 décembre 2026, j’ai cherché ma propre agence. ChatGPT avait déjà sa fiche, sans que je l’aie créée : un ancien nom et une image de mon ancien site.</p>
          </div>
          <figure className="fa-1"><Image quality={90} src="/images/vm/guide/avant.webp" alt="Ancienne fiche dans ChatGPT : le nom VIVES MEDIA et une image de l’ancien site" width={768} height={726} sizes="(max-width: 900px) 70vw, 384px" /><figcaption>Ce que ChatGPT affichait</figcaption></figure>
          <figure className="fa-2"><Fiche image identite={false} nom="vivesmedia.com" site="vivesmedia.com" texte="vivesmedia.com crée des sites vitrines, catalogues et boutiques en ligne sur mesure pour les entreprises, artisans et commerçants, partout en France." themes={['Création de sites internet', 'Référencement']} /><figcaption>Ma fiche, préparée avec le guide</figcaption></figure>
        </Arrivee>
      </section>

      <section className="fg" id="guide">
        <div className="vm-w">
          <div className="fg-t"><h2>Sept étapes, une seule chose à faire à la fois</h2><p>Vous donnez l’adresse de votre site. Le guide prépare ce qui peut l’être, et votre fiche se construit à côté de vous.</p></div>
          <SeptEtapes />
        </div>
      </section>

      <section className="fo" id="offres">
        <Arrivee className="vm-w" seuil={0.15}>
          <h2>Avec le guide, ou avec moi</h2>
          <article>
            <h3>Le guide</h3><p>Vous réglez votre fiche vous-même.</p>
            <p className="fo-p">49&nbsp;€</p>
            <ul>{GUIDE.map(x => <li key={x}>{x}</li>)}</ul>
            <Acheter offre="guide-fiche-chatgpt" prix={49}>Acheter le guide</Acheter>
            <small>Accès immédiat. Quatorze jours pour changer d’avis.</small>
          </article>
          <article>
            <h3>La fiche mise en place</h3><p>Je m’en occupe. Il vous reste l’identité à vérifier.</p>
            <p className="fo-p">290&nbsp;€</p>
            <ul>{FAITE.map(x => <li key={x}>{x}</li>)}</ul>
            <Acheter offre="fiche-chatgpt" prix={290} clair>Me confier la fiche</Acheter>
            <small>Je vous écris sous 24&nbsp;h, du lundi au vendredi. Si votre activité n’est pas acceptée par OpenAI, je vous rembourse.</small>
          </article>
          <p className="fo-n">Paiement sécurisé par Stripe, facture envoyée par email. TVA non applicable, article 293&nbsp;B du CGI. Vous recevez du public à une adresse&nbsp;? <a href="https://chatgpt.com/business-hub/" target="_blank" rel="noopener">Cherchez votre fiche dans ChatGPT</a> avant d’acheter. vivesmedia.com est indépendant d’OpenAI.</p>
        </Arrivee>
      </section>

      <Questions titre="Avant d’acheter" items={FAQ} gris={false} />
      <CtaSection titre="Une question sur votre fiche ?" />
    </AvecSite>
  )
}
