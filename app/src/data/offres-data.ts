/** Tout ce qui est vendu, une seule fois : prix, délai et règlement sont repris par l’accueil, /services, /tarifs, les pages d’offres et la demande de devis.
 *  Un prix change ici, dans services-data.ts (page de l’offre) et, pour un achat en ligne, dans lib/checkout-catalog.ts. */
export type OffreVendue = {
  id: string
  href: string
  nom: string
  /** Ce que le client reçoit, en une phrase. */
  recoit: string
  prix: string
  delai: string
  reglement: string
  /** Payable en ligne tout de suite, sinon devis. */
  enLigne?: boolean
  /** Étapes suivantes logiques, proposées en bas de la page de l’offre. */
  ensuite?: string[]
}
export type Besoin = { id: string; court: string; nom: string; texte: string; offres: OffreVendue[] }

const FIXE = '40 % à la commande, 60 % à la livraison'
const SITE = 'Acompte puis solde à la livraison, ou par mois pendant 24 mois minimum'

export const BESOINS: Besoin[] = [
  {
    id: 'commencer', court: 'Commencer', nom: 'Vous ne savez pas par où commencer',
    texte: 'Vous avez un site, mais peu de demandes. On cherche d’abord où elles se perdent.',
    offres: [
      { id: 'diagnostic', href: '/services/diagnostic', nom: 'Diagnostic', recoit: 'Vos pages, formulaires et relances passés en revue, puis cinq actions classées et une heure en visio.', prix: '490 €', delai: '2 semaines après réception des accès', reglement: 'En ligne, à la commande. Déduit de la mission suivante sous 60 jours', enLigne: true, ensuite: ['reprise-de-pages', 'parcours-email'] },
    ],
  },
  {
    id: 'site', court: 'Avoir un site', nom: 'Il vous faut un site',
    texte: 'Dessiné pour votre activité, facile à modifier, il transforme la visite en demande.',
    offres: [
      { id: 'site-vitrine', href: '/services/site-vitrine', nom: 'Site vitrine', recoit: 'Cinq pages qui expliquent votre métier et amènent des demandes.', prix: 'dès 1 800 €', delai: 'Environ 3 semaines', reglement: SITE, ensuite: ['fiches', 'maintenance'] },
      { id: 'site-catalogue', href: '/services/site-catalogue', nom: 'Site catalogue', recoit: 'Jusqu’à 250 produits avec filtres, fiches PDF et demande de devis, sans vente en ligne.', prix: 'dès 2 740 €', delai: 'Calendrier fixé dans le devis', reglement: SITE, ensuite: ['seo', 'maintenance'] },
      { id: 'site-ecommerce', href: '/services/site-ecommerce', nom: 'Site e-commerce', recoit: 'Une boutique jusqu’à 50 produits, avec paiement, stocks et emails de commande.', prix: 'dès 3 840 €', delai: 'Calendrier fixé dans le devis', reglement: SITE, ensuite: ['parcours-email', 'maintenance'] },
      { id: 'maintenance', href: '/services/maintenance', nom: 'Maintenance', recoit: 'Mises à jour, sauvegardes et petites modifications, pour un site créé par moi ou par un autre.', prix: 'dès 55 €/mois', delai: 'Chaque mois, sans engagement', reglement: 'Chaque mois, en ligne pour le forfait Essentiel', enLigne: true, ensuite: ['seo'] },
    ],
  },
  {
    id: 'trouve', court: 'Être trouvé', nom: 'On ne vous trouve pas',
    texte: 'Vos clients cherchent sur Google et demandent conseil aux IA. Vous devez être dans la réponse.',
    offres: [
      { id: 'reprise-de-pages', href: '/services/reprise-de-pages', nom: 'Reprise de 10 pages', recoit: 'Dix pages choisies avec vos données, réécrites et mises en ligne. Une seule fois.', prix: '1 490 €', delai: '4 semaines environ, bilan 8 semaines plus tard', reglement: FIXE, ensuite: ['seo', 'parcours-email'] },
      { id: 'seo', href: '/services/seo', nom: 'Suivi Google et IA', recoit: 'Une page travaillée, 20 recherches et 20 questions aux IA suivies, un rapport. Tous les mois.', prix: '490 €/mois', delai: 'Chaque mois, 3 mois minimum', reglement: 'Chaque mois, en ligne. 3 mois minimum, puis sans engagement', enLigne: true, ensuite: ['parcours-email', 'tableau-de-bord'] },
      { id: 'fiches', href: '/services/guides', nom: 'Fiches et publicités Google et ChatGPT', recoit: 'Je règle votre fiche (290 €) ou votre publicité (490 €) sur Google ou ChatGPT. Les quatre : 1 290 €.', prix: 'dès 290 €', delai: 'Premier contact sous 24 h, du lundi au vendredi', reglement: 'En ligne, à la commande. Budget publicitaire en plus', enLigne: true },
    ],
  },
  {
    id: 'automatiser', court: 'Automatiser', nom: 'Vous perdez du temps, ou des demandes',
    texte: 'Relances, devis, chiffres à recopier : vos outils se parlent et chaque demande reçoit une suite.',
    offres: [
      { id: 'parcours-email', href: '/services/parcours-email', nom: 'Parcours email', recoit: 'Trois relances automatiques dessinées, écrites et réglées dans votre outil.', prix: '2 400 €', delai: '6 semaines environ', reglement: FIXE, ensuite: ['tableau-de-bord', 'crm-automatisation'] },
      { id: 'crm-automatisation', href: '/services/crm-automatisation', nom: 'Automatisation', recoit: 'Demandes triées, devis préparés, outils reliés entre eux. Une ou deux automatisations pour commencer.', prix: 'dès 800 €', delai: 'Devis sous 48 h, calendrier fixé dans le devis', reglement: 'Selon le devis, puis 150 €/mois pour la formule Démarrage', ensuite: ['tableau-de-bord', 'connecteur-ia'] },
      { id: 'tableau-de-bord', href: '/services/tableau-de-bord', nom: 'Tableau de bord', recoit: 'Trois pages qui réunissent vos chiffres et se mettent à jour seules.', prix: '1 900 €', delai: '5 semaines environ', reglement: FIXE, ensuite: ['parcours-email', 'formation-ia'] },
      { id: 'connecteur-ia', href: '/services/connecteur-ia', nom: 'Connecteur IA', recoit: 'Projet pilote : les assistants IA répondent avec vos informations publiques.', prix: 'dès 2 900 €', delai: '8 semaines environ', reglement: 'Selon le devis, puis hébergement 60 €/mois', ensuite: ['seo', 'formation-ia'] },
    ],
  },
  {
    id: 'apprendre', court: 'Faire vous-même', nom: 'Vous préférez le faire vous-même',
    texte: 'Je vous montre, puis vous avancez à votre rythme.',
    offres: [
      { id: 'guides', href: '/services/guides', nom: 'Guides Google et ChatGPT', recoit: 'Quatre guides pas à pas pour vos fiches et vos publicités. Les quatre : 149 €.', prix: '49 € le guide', delai: 'Accès immédiat', reglement: 'En ligne, à la commande. Remboursé sous 14 jours si vous changez d’avis', enLigne: true },
      { id: 'formation-ia', href: '/services/formation-ia', nom: 'Formation à l’IA', recoit: 'Deux heures en visio sur vos propres tâches, avec l’enregistrement et 30 jours de questions.', prix: 'dès 290 €', delai: '2 h, à une date choisie ensemble', reglement: 'En ligne, à la commande. Cinq séances : 1 290 €', enLigne: true, ensuite: ['guides', 'crm-automatisation'] },
    ],
  },
]

export const OFFRES_VENDUES = BESOINS.flatMap(b => b.offres)
export const offreVendue = (id: string) => OFFRES_VENDUES.find(o => o.id === id)

/** Les prix des sites suivent le back-office. */
export const avecPrixDuJour = (besoins: Besoin[], sites: { slug: string; prix: string }[]): Besoin[] =>
  besoins.map(b => ({ ...b, offres: b.offres.map(o => { const s = sites.find(x => x.slug === o.id); return s?.prix ? { ...o, prix: `dès ${s.prix}` } : o }) }))
