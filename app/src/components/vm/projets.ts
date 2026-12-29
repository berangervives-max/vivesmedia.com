// Les projets montrés sur l’accueil. « client » = site livré à un client ; « concept » = maquette ou étude personnelle.
// Les rectangles décrivent la vraie mise en page de la capture (repère 1440 x 900, puis 390 x 844) :

export type Projet = {
  slug: string
  nom: string
  genre: string
  statut: 'client' | 'concept'
  url: string
  desktop: string
  mobile: string
}

export const PROJETS: Projet[] = [
  {
    slug: 'vives-reports',
    nom: 'Vives Reports',
    genre: 'Guide touristique à Rome',
    statut: 'client',
    url: 'vivesreports.com',
    desktop: '/images/vm/ecrans/vives-reports.webp',
    mobile: '/images/vm/ecrans/vives-reports-mobile.webp',
  },
  {
    slug: 'yannis-amielh',
    nom: 'Yannis Amielh',
    genre: 'Portfolio de mannequin',
    statut: 'client',
    url: 'yannis-portfolio-xi.vercel.app',
    desktop: '/images/realisations/yannis-site-desktop.jpg',
    mobile: '/images/realisations/yannis-site-mobile.jpg',
  },
  {
    slug: 'cadence',
    nom: 'Cadence',
    genre: 'Studio de sport',
    statut: 'concept',
    url: 'cadence-ashen-five.vercel.app',
    desktop: '/images/realisations/cadence-desktop.png',
    mobile: '/images/realisations/cadence-mobile.png',
  },
]
