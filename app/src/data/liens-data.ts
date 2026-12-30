/** Page /liens, ouverte depuis la bio Instagram : un post par ligne, heure de Paris (hiver).
 *  La page de chaque post est celle écrite sur sa dernière image. */
export type PageLien = 'reprise-de-pages' | 'tableau-de-bord' | 'seo' | 'parcours-email' | 'formation-ia' | 'connecteur-ia' | 'diagnostic' | 'contact'
export type PostLien = { n: number; date: string; page: PageLien; titre: string }

export const POSTS_LIENS: PostLien[] = [
  { n: 1, date: '2027-01-11T19:00:00+01:00', page: 'reprise-de-pages', titre: "Google répond maintenant à la place de votre site" },
  { n: 2, date: '2027-01-13T19:00:00+01:00', page: 'diagnostic', titre: "Des visites, mais aucun contact" },
  { n: 3, date: '2027-01-15T19:00:00+01:00', page: 'tableau-de-bord', titre: "À quelle étape perdez-vous vos clients ?" },
  { n: 4, date: '2027-01-18T19:00:00+01:00', page: 'seo', titre: "ChatGPT est-il bien informé sur votre entreprise ?" },
  { n: 5, date: '2027-01-20T19:00:00+01:00', page: 'diagnostic', titre: "Votre formulaire fait-il fuir vos clients ?" },
  { n: 6, date: '2027-01-22T19:00:00+01:00', page: 'parcours-email', titre: "Combien de clients avez-vous oublié de rappeler ?" },
  { n: 7, date: '2027-01-25T19:00:00+01:00', page: 'diagnostic', titre: "Quand l’IA de Google répond, les sites perdent 22 % de clics" },
  { n: 8, date: '2027-01-27T19:00:00+01:00', page: 'diagnostic', titre: "Savez-vous d’où viennent vos clients ?" },
  { n: 9, date: '2027-01-29T19:00:00+01:00', page: 'formation-ia', titre: "L’IA ne remplace pas vos équipes, elle fait évoluer leurs métiers" },
  { n: 10, date: '2027-02-01T19:00:00+01:00', page: 'connecteur-ia', titre: "Votre entreprise est-elle invisible pour les IA ?" },
  { n: 11, date: '2027-02-03T19:00:00+01:00', page: 'formation-ia', titre: "L’intelligence artificielle, source de burn-out ?" },
  { n: 12, date: '2027-02-05T19:00:00+01:00', page: 'formation-ia', titre: "Vos données clients sont-elles déjà dans ChatGPT ?" },
  { n: 13, date: '2027-02-08T19:00:00+01:00', page: 'diagnostic', titre: "Et si votre messagerie s’arrêtait demain ?" },
  { n: 14, date: '2027-02-10T19:00:00+01:00', page: 'contact', titre: "Outils américains : en sommes-nous trop dépendants ?" },
  { n: 15, date: '2027-02-12T19:00:00+01:00', page: 'contact', titre: "Le risque de laisser les accès aux anciens collaborateurs" },
  { n: 16, date: '2027-02-15T19:00:00+01:00', page: 'diagnostic', titre: "Votre entreprise n’apparaît pas sur Google Maps" },
  { n: 17, date: '2027-02-17T19:00:00+01:00', page: 'diagnostic', titre: "RGPD : jusqu’à 20 millions d’euros d’amende" },
  { n: 18, date: '2027-02-19T19:00:00+01:00', page: 'parcours-email', titre: "Répondre dans l’heure : 7 fois plus de chances d’échanger avec le client" },
  { n: 19, date: '2027-02-22T19:00:00+01:00', page: 'seo', titre: "Votre site apparaît sur Google, mais reçoit peu de clics ?" },
  { n: 20, date: '2027-02-24T19:00:00+01:00', page: 'tableau-de-bord', titre: "Comment centraliser les données marketing de votre entreprise ?" },
  { n: 21, date: '2027-02-26T19:00:00+01:00', page: 'parcours-email', titre: "Vos devis restent sans réponse" },
  { n: 22, date: '2027-03-01T19:00:00+01:00', page: 'seo', titre: "ChatGPT recommande vos concurrents" },
  { n: 23, date: '2027-03-03T19:00:00+01:00', page: 'parcours-email', titre: "Cinq automatisations à installer dans votre entreprise" },
  { n: 24, date: '2027-03-05T19:00:00+01:00', page: 'formation-ia', titre: "Quelle IA choisir pour votre entreprise ?" },
]

export const NOMS_PAGES: Record<PageLien, string> = {
  'reprise-de-pages': 'La reprise de dix pages',
  'tableau-de-bord': 'Le tableau de bord',
  seo: 'Le suivi Google et IA',
  'parcours-email': 'Trois parcours d’emails',
  'formation-ia': 'La formation IA',
  'connecteur-ia': 'Le connecteur IA',
  diagnostic: 'Le diagnostic du site',
  contact: 'Un premier échange',
}

/** Posts déjà publiés, le plus récent en premier. */
export const postsParus = (maintenant: Date) => POSTS_LIENS.filter(p => new Date(p.date) <= maintenant).sort((a, b) => b.n - a.n)

/** Adresse suivie : l’écran Posts du back-office compte les visites par campagne. */
export const lienInstagram = (chemin: string, campagne: string) => `${chemin}?utm_source=instagram&utm_medium=social&utm_campaign=${campagne}`
