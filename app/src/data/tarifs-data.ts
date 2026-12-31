// Source de vérité unique des tarifs vivesmedia.com.
// Consommée par /services (détail des offres) ET /tarifs (comparatif + FAQ).
// Modifier un prix ICI le met à jour sur les deux pages — jamais de divergence.

export interface Formule {
  slug: string
  num: string
  title: string
  price: string
  priceNote?: string // ex. "paiement unique"
  sub?: string // ligne abonnement / mensualité
  badge?: string // ex. "Le plus populaire", "Nouveau"
  desc: string
  features: string[]
}

export interface MaintenancePlan {
  name: string
  price: string
  recommended: boolean
  features: string[]
}

// ── Création de sites (paiement unique, abonnement possible) ──
export const creationFormules: Formule[] = [
  {
    slug: 'site-ecommerce',
    num: '01',
    title: 'Site E-Commerce',
    price: '3 840€',
    priceNote: 'paiement unique',
    sub: 'ou 149€/mois en abonnement · acompte 790€ · engagement 24 mois min.',
    badge: 'Le plus populaire',
    desc: 'Boutique en ligne complète avec paiement Stripe, gestion des stocks temps réel et dashboard admin complet. Prête à vendre dès le premier jour.',
    features: ['Stripe / PayPal / Klarna', 'Gestion des stocks temps réel', 'Dashboard admin complet', "Jusqu’à 50 produits", 'Blog intégré', 'Support 6 mois inclus'],
  },
  {
    slug: 'site-catalogue',
    num: '02',
    title: 'Site Catalogue',
    price: '2 740€',
    priceNote: 'paiement unique',
    sub: 'ou 119€/mois en abonnement · acompte 640€ · 24 mois min.',
    desc: "Présentez jusqu’à 250 produits avec filtres avancés et fiches techniques PDF. Idéal pour les artisans et fabricants.",
    features: ['250 produits maximum', 'Filtres de recherche avancés', 'Fiches techniques PDF', 'SEO optimisé', 'Design responsive premium', 'Support prioritaire'],
  },
  {
    slug: 'site-vitrine',
    num: '03',
    title: 'Site Vitrine',
    price: '1 800€',
    priceNote: 'paiement unique',
    sub: 'ou 89€/mois en abonnement · acompte 490€ · 24 mois min.',
    desc: '5 pages sur-mesure, design responsive premium, SEO local optimisé, formulaire de contact. Hébergement 1 an offert.',
    features: ['Design 100% sur-mesure', 'SEO local optimisé', '5 pages professionnelles', 'Formulaire de contact', 'Hébergement 1 an offert', 'Formation admin incluse'],
  },
]

// ── Paliers de maintenance ──
export const maintenancePlans: MaintenancePlan[] = [
  { name: 'Essentiel', price: '55€/mois', recommended: false, features: ['Mises à jour sécurité', 'Sauvegarde mensuelle', '1h modifications/mois', 'Réponse par email sous 48 h'] },
  { name: 'Pro', price: '110€/mois', recommended: true, features: ['Sauvegarde hebdomadaire', '3h modifications/mois', 'Réponse prioritaire sous 24 h', 'Surveillance en continu'] },
  { name: 'Premium', price: '165€/mois', recommended: false, features: ['Sauvegarde quotidienne', '5h modifications/mois', 'Assistance en visio', 'Contrôle de sécurité chaque mois'] },
]

// ── FAQ tarifs (alimente aussi le Schema FAQPage de /tarifs) ──
export const tarifsFaq: { q: string; a: string }[] = [
  {
    q: "Combien coûte la création d’un site internet à Avignon ?",
    a: "Un site vitrine démarre à 1 800€, un site catalogue à 2 740€ et un site e-commerce à 3 840€ en paiement unique. Une formule abonnement est aussi disponible dès 89€/mois pour étaler le coût.",
  },
  {
    q: 'Peut-on payer son site en plusieurs fois ?',
    a: "Oui, sur tous les types de sites. En plus du paiement unique, la formule abonnement permet d’étaler le coût : un acompte à la commande puis des mensualités (89€/mois pour un site vitrine, 119€/mois pour un site catalogue, 149€/mois pour un e-commerce), avec un engagement de 24 mois minimum.",
  },
  {
    q: "L’hébergement est-il compris dans le prix ?",
    a: "Pour un site vitrine ou catalogue, l’hébergement de la première année est offert. Ensuite, comptez environ 120€/an, ou vous partez où vous voulez. La maintenance (mises à jour, sauvegardes, petites modifications) est facultative, à partir de 55€/mois.",
  },
  {
    q: 'Y a-t-il des frais cachés ou mensuels obligatoires ?',
    a: "Non. Le prix de création est tout compris et annoncé d’avance. Les abonnements (suivi Google et IA, maintenance) sont facultatifs.",
  },
  {
    q: 'Quelle est la différence de prix entre un site vitrine et un site e-commerce ?',
    a: "Un site vitrine (1 800€) sert à présenter une activité sur cinq pages. Un site e-commerce (3 840€) ajoute une boutique en ligne complète : paiement, stocks et suivi des commandes.",
  },
  {
    q: 'Combien coûte le référencement (SEO) chaque mois ?',
    a: "Le suivi Google et IA est à 490€/mois : une page reprise ou créée, vingt recherches et vingt questions aux IA suivies, un rapport. Pour agir une seule fois, la reprise de 10 pages est à 1 490€.",
  },
  {
    q: 'Le diagnostic est-il remboursé ?',
    a: "Il est déduit. Les 490€ sont retirés du prix de la mission suivante si vous la commandez dans les 60 jours.",
  },
  {
    q: 'Comment se règle une mission à prix fixe ?',
    a: "40 % à la commande et 60 % à la livraison. Le diagnostic, la formation, les guides et les fiches se règlent en ligne à la commande, le suivi et la maintenance chaque mois.",
  },
]
