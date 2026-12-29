// Les projets montrés sur l’accueil. « client » = site livré à un client ; « concept » = maquette ou étude personnelle.
// Les rectangles décrivent la vraie mise en page de la capture (repère 1440 x 900, puis 390 x 844) :
// la maquette filaire tombe donc exactement sur le site fini.
export type Bloc = [x: number, y: number, w: number, h: number, kind?: 'btn' | 'txt']

export type Projet = {
  slug: string
  nom: string
  genre: string
  statut: 'client' | 'concept'
  url: string
  desktop: string
  mobile: string
  filaire: Bloc[]
  filaireMobile: Bloc[]
}

export const PROJETS: Projet[] = [
  {
    slug: 'vives-reports',
    nom: 'Vives Reports',
    genre: 'Guide touristique à Rome',
    statut: 'client',
    url: 'vivesreports.com',
    desktop: '/images/realisations/vivesreports-desktop.png',
    mobile: '/images/realisations/vivesreports-mobile.png',
    filaire: [[48, 30, 250, 26], [440, 36, 610, 12, 'txt'], [1258, 24, 134, 36, 'btn'], [520, 236, 400, 92], [420, 336, 600, 100], [360, 480, 720, 18, 'txt'], [566, 540, 310, 60, 'btn']],
    filaireMobile: [[24, 34, 204, 24], [330, 36, 26, 20], [116, 282, 158, 44], [78, 330, 234, 44], [26, 400, 338, 40, 'txt'], [42, 506, 306, 66, 'btn']],
  },
  {
    slug: 'yannis-amielh',
    nom: 'Yannis Amielh',
    genre: 'Portfolio de mannequin',
    statut: 'client',
    url: 'yannis-portfolio-xi.vercel.app',
    desktop: '/images/realisations/yannis-site-desktop.jpg',
    mobile: '/images/realisations/yannis-site-mobile.jpg',
    filaire: [[6, 6, 130, 18], [545, 6, 460, 14, 'txt'], [1328, 98, 72, 90, 'txt'], [640, 98, 144, 14, 'txt'], [6, 540, 612, 136], [6, 692, 690, 150], [1200, 742, 206, 100, 'txt']],
    filaireMobile: [[0, 4, 110, 20], [346, 24, 30, 22], [0, 622, 250, 62], [0, 694, 282, 70], [28, 796, 110, 28, 'txt'], [196, 780, 194, 64, 'btn']],
  },
  {
    slug: 'cadence',
    nom: 'Cadence',
    genre: 'Studio de sport',
    statut: 'concept',
    url: 'cadence-ashen-five.vercel.app',
    desktop: '/images/realisations/cadence-desktop.png',
    mobile: '/images/realisations/cadence-mobile.png',
    filaire: [[28, 44, 176, 26], [492, 52, 490, 12, 'txt'], [1270, 40, 140, 34, 'btn'], [28, 526, 900, 118], [28, 658, 836, 118], [28, 842, 500, 12, 'txt'], [1200, 836, 200, 36, 'btn']],
    filaireMobile: [[14, 22, 150, 24], [340, 24, 32, 18], [22, 118, 152, 190], [198, 118, 152, 190], [22, 326, 90, 22], [198, 326, 90, 22], [22, 430, 152, 190], [198, 430, 152, 190]],
  },
]
