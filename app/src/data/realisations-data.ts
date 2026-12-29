export type RealisationData = {
  slug: string
  name: string
  type: string
  year: string
  tags: string[]
  heroImage: string
  liveUrl?: string
  intro: string
  context: { client: string; problem: string }
  solution: { title: string; desc: string }[]
  results: { value: string; label: string }[]
  gallery: { src: string; caption: string; mobile?: boolean; before?: string }[]
  stack: string[]
  services: { label: string; href: string }[]
  /** Couleurs du site livré. */
  palette?: { hex: string; name: string }[]
  /** Polices du site livré. */
  typography?: { font: string; role: string; sample: string; serif?: boolean }[]
}

const VITRINE = { label: 'Site vitrine', href: '/services/site-vitrine' }
const SEO = { label: 'Référencement Google', href: '/services/seo' }
const IMG = '/images/realisations'

export const REALISATIONS_DATA: RealisationData[] = [
  {
    slug: 'vives-reports',
    name: 'Vives Reports',
    type: 'Site d’un guide touristique à Rome',
    year: '2026',
    tags: ['Tourisme', 'Référencement', 'Quatre langues'],
    heroImage: `${IMG}/vivesreports-desktop.png`,
    liveUrl: 'https://vivesreports.com',
    intro: 'Un guide touristique à Rome avait besoin d’un site qui donne envie de lire, puis de réserver une visite. Je l’ai conçu comme un magazine de voyage.',
    context: {
      client: 'Des visites privées en petit groupe, des quartiers peu connus et des photos prises sur place. Le savoir-faire était là, il fallait le montrer.',
      problem: 'Les grandes plateformes de voyage occupent les recherches sur Rome. Sans budget publicitaire, le site devait se faire une place par la qualité de ses articles.',
    },
    solution: [
      { title: 'Un magazine, pas une brochure', desc: 'De grandes photos, des titres affirmés et de l’espace pour lire. Le lieu passe avant la décoration.' },
      { title: 'Une rubrique par envie', desc: 'Quartiers, monuments, itinéraires, gastronomie. Le voyageur trouve son sujet, et Google comprend le site.' },
      { title: 'Des pages reliées entre elles', desc: 'Chaque article en propose d’autres sur le même thème. La lecture continue au lieu de s’arrêter.' },
      { title: 'La réservation à portée de main', desc: 'Le bouton reste dans le menu, et chaque article mène à la visite qui lui correspond.' },
    ],
    results: [],
    gallery: [{ src: `${IMG}/vivesreports-mobile.png`, caption: 'L’accueil sur téléphone', mobile: true }],
    stack: ['React', 'Search Console'],
    services: [SEO, VITRINE],
    palette: [{ hex: '#0A0A0A', name: 'Nuit romaine' }, { hex: '#E63946', name: 'Rouge Rome' }, { hex: '#FACC15', name: 'Or' }, { hex: '#FFFFFF', name: 'Blanc' }],
    typography: [{ role: 'Titres et textes', font: 'Inter', sample: 'Rome, testée à pied.' }],
  },
  {
    slug: 'yannis-amielh',
    name: 'Yannis Amielh',
    type: 'Portfolio de mannequin',
    year: '2026',
    tags: ['Mode', 'Direction artistique', '3D'],
    heroImage: `${IMG}/yannis-site-desktop.jpg`,
    liveUrl: 'https://yannis-portfolio-xi.vercel.app',
    intro: 'Un directeur de casting regarde un book quelques secondes. Celui de Yannis s’ouvre comme une campagne de mode et mène droit à la demande de booking.',
    context: {
      client: 'Yannis travaille entre Marseille et Paris. Son univers mélange le Japon, le streetwear et la Méditerranée.',
      problem: 'Une fiche d’agence montre des photos, pas une personnalité. Il fallait un site qui se retienne.',
    },
    solution: [
      { title: 'Une identité avant une galerie', desc: 'Fond sombre, rouge vif et soleil du Sud. L’univers se comprend avant la première ligne.' },
      { title: 'Les photos en plein écran', desc: 'Chaque image a la place d’une affiche, sans cadre ni texte qui la gêne.' },
      { title: 'Un book rangé par registre', desc: 'Éditorial, campagne, défilé, lifestyle. Le casting trouve tout de suite ce qu’il cherche.' },
      { title: 'Le booking sous le pouce', desc: 'Sur téléphone, le bouton de contact reste visible pendant toute la visite.' },
    ],
    results: [],
    gallery: [
      { src: `${IMG}/yannis-site-2.jpg`, caption: 'Les projets, rangés en grille' },
      { src: `${IMG}/yannis-site-mobile.jpg`, caption: 'L’accueil sur téléphone', mobile: true },
    ],
    stack: ['Next.js', 'GSAP', 'React Three Fiber'],
    services: [VITRINE, { label: 'Vidéos et contenus', href: '/services/video-contenu-ia' }],
    palette: [{ hex: '#121211', name: 'Nuit' }, { hex: '#FF3D1F', name: 'Rouge manga' }, { hex: '#E9A23B', name: 'Soleil' }, { hex: '#F4F2EE', name: 'Craie' }],
  },
  {
    slug: 'marine-caro',
    name: 'Marine Caro',
    type: 'Proposition de site pour une architecte',
    year: '2026',
    tags: ['Architecture', 'Direction artistique'],
    heroImage: `${IMG}/marine-desktop.jpg`,
    liveUrl: 'https://marine-caro.vercel.app',
    intro: 'Une proposition de refonte pour une architecte en Provence. Le site se feuillette comme une revue d’architecture, et chaque projet y prend la place d’une double page.',
    context: {
      client: 'Villas neuves, mas rénovés, bâtisses restaurées. Un métier de matières : pierre, chaux, bois massif.',
      problem: 'Dans ce métier, la confiance vient des images. Un site ordinaire fait douter d’un travail qui ne l’est pas.',
    },
    solution: [
      { title: 'Du vide autour des projets', desc: 'Beaucoup de blanc et de grandes images. Rien ne distrait de l’architecture.' },
      { title: 'La couleur vient des photos', desc: 'Noir, beige et gris pierre pour le site. La lumière de Provence fait le reste.' },
      { title: 'Des mouvements lents', desc: 'Les images glissent doucement, au rythme d’un livre dont on tourne les pages.' },
      { title: 'Une demande déjà triée', desc: 'Construction, rénovation ou restauration : le visiteur choisit, l’architecte sait de quoi il s’agit.' },
    ],
    results: [],
    gallery: [
      { src: `${IMG}/marine-projets.jpg`, caption: 'La page des projets' },
      { src: `${IMG}/marine-mobile.jpg`, caption: 'L’accueil sur téléphone', mobile: true },
    ],
    stack: ['Next.js', 'GSAP'],
    services: [VITRINE, SEO],
    palette: [{ hex: '#000000', name: 'Encre' }, { hex: '#707070', name: 'Pierre' }, { hex: '#F6F6F1', name: 'Beige doux' }, { hex: '#FFFFFF', name: 'Blanc' }],
  },
  {
    slug: 'cadence',
    name: 'Cadence',
    type: 'Marque et site d’un studio de sport imaginaire',
    year: '2026',
    tags: ['Sport', 'Marque', 'Direction artistique'],
    heroImage: `${IMG}/cadence-desktop.png`,
    liveUrl: 'https://cadence-ashen-five.vercel.app',
    intro: 'Une marque que j’ai inventée de bout en bout, du nom au site : un studio qui réunit six disciplines, du running au yoga. Elle montre ce que je ferais pour une salle de sport.',
    context: {
      client: 'Un studio imaginaire, avec ses disciplines, son planning, ses abonnements et son bar.',
      problem: 'Beaucoup de sites de salles de sport se ressemblent. Il fallait une marque qu’on reconnaisse, et un site qui donne envie d’essayer.',
    },
    solution: [
      { title: 'Du noir, du blanc, du mouvement', desc: 'Des titres immenses et des photos contrastées, dans l’esprit des marques de running.' },
      { title: 'Par où commencer ?', desc: 'Trois profils au choix. Chacun mène aux bonnes disciplines et à la bonne formule.' },
      { title: 'Une page par discipline', desc: 'Le contenu des séances, à qui elles s’adressent et le coach qui les mène.' },
      { title: 'L’essai offert toujours visible', desc: 'La première séance gratuite reste en haut de chaque page, jusqu’à la réservation.' },
    ],
    results: [],
    gallery: [
      { src: '/images/vm/details/ca-1.webp', caption: 'Les disciplines, chacune avec sa page' },
      { src: '/images/vm/details/ca-2.webp', caption: 'Le Comptoir, le bar à matcha du studio' },
      { src: '/images/vm/ecrans/cadence-mobile.webp', caption: 'L’accueil sur téléphone', mobile: true },
    ],
    stack: ['Next.js', 'Tailwind CSS'],
    services: [VITRINE, SEO],
    palette: [{ hex: '#000000', name: 'Noir' }, { hex: '#151515', name: 'Encre' }, { hex: '#7F7C81', name: 'Gris cendre' }, { hex: '#F9F9F9', name: 'Blanc cassé' }],
    typography: [{ role: 'Titres', font: 'Archivo', sample: 'Trouve ta cadence.' }, { role: 'Textes', font: 'Inter', sample: 'Bouger, performer, récupérer.' }],
  },
  {
    slug: 'stoop',
    name: 'Stoop',
    type: 'Site d’un logisticien imaginaire',
    year: '2026',
    tags: ['Transport', 'Direction artistique', 'Animation'],
    heroImage: `${IMG}/stoop-desktop.jpg`,
    liveUrl: 'https://stoop-logistics.vercel.app',
    intro: 'Une entreprise de logistique imaginée pour montrer qu’un métier technique peut avoir un site clair, solide et agréable à parcourir.',
    context: {
      client: 'Entreposage, fret, livraison du dernier kilomètre. Des clients très différents, du petit e-commerce à l’industriel.',
      problem: 'Un expéditeur confie sa marchandise à une entreprise qui a l’air sérieuse. Le site doit rassurer avant de détailler.',
    },
    solution: [
      { title: 'L’entrepôt comme décor', desc: 'Des images de quais et de conteneurs, une palette crème et orange brûlé. Le métier se voit.' },
      { title: 'Un service à la fois', desc: 'La page s’arrête sur chaque service avant de passer au suivant. Rien ne se mélange.' },
      { title: 'Une page par secteur', desc: 'Chaque client trouve son cas et les réponses qui vont avec.' },
      { title: 'Des prix affichés', desc: 'Le visiteur se situe tout de suite, et arrive au contact avec une idée de budget.' },
    ],
    results: [],
    gallery: [
      { src: `${IMG}/stoop-services.jpg`, caption: 'Les services, un par un' },
      { src: `${IMG}/stoop-mobile.jpg`, caption: 'L’accueil sur téléphone', mobile: true },
    ],
    stack: ['Next.js', 'GSAP'],
    services: [VITRINE, { label: 'Vidéos et contenus', href: '/services/video-contenu-ia' }],
    palette: [{ hex: '#131110', name: 'Encre' }, { hex: '#E8500C', name: 'Orange brûlé' }, { hex: '#F4F0E7', name: 'Crème' }, { hex: '#FFFFFF', name: 'Blanc' }],
  },
  {
    slug: 'sesame-informatique',
    name: 'Sésame Informatique',
    type: 'Proposition de site pour un éditeur de logiciel',
    year: '2025',
    tags: ['Logiciel', 'Négoce', 'Framer'],
    heroImage: '/thumbnails/sesame-hero.png',
    liveUrl: 'https://sesame-preview.vercel.app/',
    intro: 'Une proposition de site pour un éditeur de logiciel destiné aux négociants. Le visiteur comprend le produit en quelques secondes, puis demande une démonstration.',
    context: {
      client: 'Un logiciel de gestion pour le négoce : ventes, stocks, comptabilité et suivi des clients dans un même outil.',
      problem: 'Le produit est complet, donc long à expliquer. Il fallait le rendre lisible pour un dirigeant qui compare et qui a peu de temps.',
    },
    solution: [
      { title: 'Le produit dès l’ouverture', desc: 'Le premier écran montre le logiciel, la promesse et le bouton de démonstration.' },
      { title: 'Huit modules, une seule grille', desc: 'Ventes, comptabilité, statistiques, planning : chaque case répond à une question du client.' },
      { title: 'Une page par métier', desc: 'Électricité, bois, sanitaire, carrelage : chaque négociant arrive sur une page qui parle de lui.' },
      { title: 'Un logo conservé', desc: 'La clientèle le connaît. Il reste intact, et les couleurs du site le mettent en valeur.' },
    ],
    results: [],
    gallery: [
      { src: '/thumbnails/sesame-desktop.png', caption: 'L’accueil en entier' },
      { src: '/thumbnails/sesame-mobile.png', caption: 'La même page sur téléphone', mobile: true },
    ],
    stack: ['Framer'],
    services: [VITRINE, { label: 'Automatisation', href: '/services/crm-automatisation' }],
    palette: [{ hex: '#0F2C3C', name: 'Bleu nuit' }, { hex: '#2563EB', name: 'Bleu vif' }, { hex: '#F7F7F7', name: 'Gris clair' }, { hex: '#FFFFFF', name: 'Blanc' }],
  },
  {
    slug: 'paul-et-louis-sport',
    name: 'Paul & Louis Sport',
    type: 'Site d’un club de padel',
    year: '2026',
    tags: ['Sport', 'Site vitrine'],
    heroImage: `${IMG}/paul-desktop.jpg`,
    liveUrl: 'https://paul-louis-sport.vercel.app',
    intro: 'Le site d’un club de padel a deux choses à faire : donner envie de jouer, puis permettre de réserver un terrain sans chercher.',
    context: {
      client: 'Un club de padel, ses terrains, son académie et ses compétitions.',
      problem: 'Les joueurs comparent les clubs sur leur téléphone. Le site devait transmettre l’ambiance du terrain dès l’ouverture.',
    },
    solution: [
      { title: 'Au bord du terrain', desc: 'Une photo de match en plein écran et trois mots. On y est déjà.' },
      { title: 'Le vert d’une balle', desc: 'Une seule couleur vive, gardée pour le bouton de réservation. L’œil y va tout seul.' },
      { title: 'Chaque question a sa page', desc: 'Services, tarifs, académie, compétition. Le menu suit ce que demandent les joueurs.' },
    ],
    results: [],
    gallery: [],
    stack: ['Next.js', 'Tailwind CSS'],
    services: [VITRINE, SEO],
    palette: [{ hex: '#0D0D0D', name: 'Noir terrain' }, { hex: '#C8E600', name: 'Vert padel' }, { hex: '#F5F5F5', name: 'Gris clair' }, { hex: '#FFFFFF', name: 'Blanc' }],
  },
  {
    slug: 'ecoserre',
    name: 'Ecoserre',
    type: 'Site d’un fabricant de serres',
    year: '2026',
    tags: ['Habitat', 'Site vitrine'],
    heroImage: `${IMG}/ecoserre-desktop.png`,
    intro: 'Une serre bioclimatique se choisit en plusieurs semaines. Le site explique d’abord, rassure ensuite, et propose le devis au bon moment.',
    context: {
      client: 'Des serres bioclimatiques accolées à la maison, un achat de plusieurs milliers d’euros.',
      problem: 'Peu de gens savent comment une telle serre fonctionne. Sans explication, le prix arrive trop tôt.',
    },
    solution: [
      { title: 'Expliquer avant de vendre', desc: 'Le fonctionnement, les matériaux et les économies d’énergie passent avant le tarif.' },
      { title: 'Une lumière de fin de journée', desc: 'Photos chaudes, verts tendres et beaucoup d’air. Le visiteur s’imagine déjà chez lui.' },
      { title: 'Un devis en petites étapes', desc: 'Quelques questions courtes à la suite, moins intimidantes qu’un long formulaire.' },
    ],
    results: [],
    gallery: [{ src: `${IMG}/ecoserre-mobile.png`, caption: 'L’accueil sur téléphone', mobile: true }],
    stack: ['Next.js', 'Tailwind CSS'],
    services: [VITRINE, SEO],
  },
]

export function getRealisationBySlug(slug: string): RealisationData | undefined {
  return REALISATIONS_DATA.find(r => r.slug === slug)
}
