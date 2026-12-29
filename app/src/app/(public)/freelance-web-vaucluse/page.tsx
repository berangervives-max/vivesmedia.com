import type { Metadata } from 'next'
import { PageLocale } from '@/components/CityLanding'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema, breadcrumbSchema, SITE_URL } from '@/lib/schema'

export const metadata: Metadata = {
  title: 'Freelance web, design & marketing dans le Vaucluse (84)',
  description:
    'Freelance web, design et marketing dans le Vaucluse : création de sites internet sur-mesure (vitrine, e-commerce Shopify), identité visuelle et stratégie digitale à Avignon, Carpentras, Orange et tout le 84. Devis gratuit sous 24h.',
  alternates: { canonical: 'https://vivesmedia.com/freelance-web-vaucluse' },
  openGraph: {
    type: 'website',
    title: 'Création de site internet dans le Vaucluse',
    description: 'Freelance web, design et marketing dans le Vaucluse : création de site internet sur-mesure, e-commerce Shopify, identité visuelle, SEO. Devis gratuit sous 24h.',
    url: 'https://vivesmedia.com/freelance-web-vaucluse',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630 }],
  },
}

const VILLES = ['Avignon', 'Carpentras', 'Orange', 'Cavaillon', "L’Isle-sur-la-Sorgue", 'Pertuis', 'Sorgues', 'Le Pontet', 'Apt', 'Bollène']

// Maillage interne vers les pages villes dédiées
const VILLE_LINKS: Record<string, string> = {
  Avignon: '/freelance-web-avignon',
  Carpentras: '/freelance-web-carpentras',
  Orange: '/freelance-web-orange',
}

const FAQ = [
  { q: 'Combien coûte un site internet dans le Vaucluse ?', a: "Un site vitrine démarre à 1 800€, un site e-commerce à 3 840€. Le tarif final dépend du nombre de pages et des fonctionnalités. Vous recevez un devis gratuit et détaillé sous 24h, sans engagement." },
  { q: 'Quel type de sites créez-vous ?', a: "Des sites internet sur-mesure : vitrines, e-commerce, catalogues. Tout est conçu sur-mesure côté design (UX/UI), front et back — jamais un template générique — et optimisé pour convertir vos visiteurs en clients." },
  { q: 'Intervenez-vous dans tout le Vaucluse ?', a: "Oui. Basé à Avignon, j’accompagne les entreprises de tout le Vaucluse (84) — Carpentras, Orange, Cavaillon, L’Isle-sur-la-Sorgue, Pertuis… — ainsi que partout en France en full remote." },
  { q: 'Le référencement Google (SEO) est-il inclus ?', a: "Oui. Chaque site est livré optimisé pour le SEO (structure, vitesse, balises, données structurées) afin de remonter sur Google, y compris sur les recherches locales du Vaucluse." },
  { q: 'Pouvez-vous aussi automatiser mes tâches et connecter mes outils ?', a: "Oui — c’est ma spécialité en plus du web : automatisation de vos processus métier, connexion de vos outils (CRM, e-mails, facturation) et intégrations no-code, pour vous faire gagner du temps au quotidien." },
  { q: 'En combien de temps mon site est-il livré ?', a: "Comptez environ 3 semaines pour un site vitrine, selon votre réactivité sur les contenus. Vous êtes accompagné et formé pour être autonome à la livraison." },
]

const serviceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Création de site internet sur-mesure dans le Vaucluse',
  serviceType: 'Création de site internet',
  provider: { '@id': `${SITE_URL}/#organization` },
  areaServed: { '@type': 'AdministrativeArea', name: 'Vaucluse', containedInPlace: { '@type': 'Country', name: 'France' } },
  url: `${SITE_URL}/freelance-web-vaucluse`,
  description: 'Création de sites internet vitrines, e-commerce et sur-mesure pour les entreprises du Vaucluse (84) : design UX/UI, SEO et automatisation inclus.',
}

export default function AgenceWebVauclusePage() {
  return (
    <>
      <JsonLd data={serviceSchema} />
      <JsonLd data={faqSchema(FAQ)} />
      <JsonLd data={breadcrumbSchema([
        { name: 'Accueil', url: SITE_URL },
        { name: 'Freelance web Vaucluse', url: `${SITE_URL}/freelance-web-vaucluse` },
      ])} />

      <PageLocale
        titre="Freelance web dans le Vaucluse"
        accroche="Je crée des sites internet sur mesure pour les entreprises et les indépendants d’Avignon, Carpentras, Orange et de tout le département. Devis gratuit sous 24 h."
        titreIntro="Votre site internet dans le Vaucluse"
        intro={<>
          <p>
            Vous cherchez un <strong>freelance web dans le Vaucluse</strong> pour créer ou refondre le site internet
            de votre entreprise ? Basé à <strong>Avignon</strong>, j&apos;accompagne les artisans, commerçants, indépendants et PME
            du département (84) dans la <strong>création de sites web sur-mesure</strong>, du design à la mise en ligne, rapides,
            modernes et pensés pour transformer vos visiteurs en clients.
          </p>
          <p>
            Pas de template générique : chaque projet est conçu sur-mesure côté <strong>design UX/UI</strong>, du
            premier maquettage jusqu&apos;à la mise en ligne. Vos sites sont optimisés pour le <strong>référencement Google (SEO)</strong>
            dès le départ, pour ressortir sur les recherches locales du Vaucluse, et je peux aller plus loin en
            <strong> automatisant vos processus</strong> (CRM, e-mails, facturation) grâce au no-code.
          </p></>}
        lieux={VILLES.map(nom => ({ nom, href: VILLE_LINKS[nom] }))}
        faq={FAQ}
      />
    </>
  )
}
