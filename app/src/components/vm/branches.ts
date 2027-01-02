type Lien = { href: string; nom: string }

export const BRANCHES: { nom: string; texte: string; logos: string[]; liens: Lien[] }[] = [
  { nom: 'Construire', texte: 'Un site performant, lisible par Google et les IA.', logos: ['wordpress', 'shopify', 'prestashop'], liens: [
    { href: '/services/site-vitrine', nom: 'Site vitrine' }, { href: '/services/site-catalogue', nom: 'Site catalogue' }, { href: '/services/site-ecommerce', nom: 'Site e-commerce' }, { href: '/services/maintenance', nom: 'Maintenance' }] },
  { nom: 'Rendre visible', texte: 'Fiches optimisées et suivi mensuel.', logos: ['google', 'chatgpt', 'gemini'], liens: [
    { href: '/services/guides', nom: 'Fiches et guides' }, { href: '/services/seo', nom: 'Suivi GEO' }, { href: '/services/reprise-de-pages', nom: 'Reprise de 10 pages' }] },
  { nom: 'Automatiser', texte: 'Suivi commercial et données centralisées.', logos: ['hubspot', 'analytics', 'search-console'], liens: [
    { href: '/services/parcours-email', nom: 'Parcours email' }, { href: '/services/crm-automatisation', nom: 'Automatisation' }, { href: '/services/tableau-de-bord', nom: 'Tableau de bord' }, { href: '/services/connecteur-ia', nom: 'Connecteur IA' }] },
]
