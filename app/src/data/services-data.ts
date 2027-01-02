export type ServiceData = {
  slug: string
  num: string
  title: string
  badge?: string
  price: string
  priceNote: string
  tagline: string
  problem?: string
  description: string
  /** Preuve par l’exemple : UNIQUEMENT un vrai projet livré et documenté dans /realisations — jamais une image générique. */
  proof?: { src: string; projectName: string; caption: string; href: string }
  features: { title: string; desc: string }[]
  forWhom?: { yes: string[]; no?: { text: string; link?: string }[] }
  pricing?: { name: string; price: string; note?: string; features: string[]; highlighted?: boolean }[]
  /** Ce que l’offre ne comprend pas, écrit avant l’achat. */
  exclus?: string[]
  /** Affiche la ligne de preuve sous la description. */
  methode?: boolean
  process: { step: string; title: string; desc: string }[]
  faq: { q: string; a: string }[]
}

export const SERVICES_DATA: ServiceData[] = [
  {
    slug: 'site-ecommerce',
    num: '01',
    badge: 'Le plus complet',
    title: 'Site e-commerce',
    price: 'dès 3 840€',
    priceNote: 'paiement unique ou en abonnement dès 149€/mois',
    tagline: 'Votre boutique en ligne, prête à vendre le jour du lancement.',
    problem: 'Vous voulez vendre en ligne sans devenir technicien, ni payer le prix d’une grosse agence.',
    description: 'Je conçois la boutique, je branche le paiement et les stocks, puis je vous apprends à la gérer en deux heures. Les pages légales et les emails de commande sont compris.',
    features: [
      { title: 'Paiement par carte et PayPal', desc: 'Encaissement sécurisé par Stripe et PayPal, dès le lancement.' },
      { title: 'Gestion des stocks temps réel', desc: 'Stock mis à jour automatiquement à chaque vente. Plus jamais de produit vendu à rupture. Alertes configurables.' },
      { title: 'Un espace de gestion simple', desc: 'Gérez commandes, clients, stocks et promotions sans toucher une ligne de code.' },
      { title: "Jusqu’à 50 produits inclus", desc: 'Un catalogue existant s’importe depuis un tableur.' },
      { title: 'Emails de commande', desc: 'Confirmation, expédition et relance du panier abandonné partent seuls, à votre image.' },
      { title: 'Une commande en peu d’étapes', desc: 'Panier et paiement sur un parcours court. Frais de livraison configurables par zone.' },
      { title: 'Blog intégré', desc: 'Publiez vos articles depuis votre espace de gestion pour attirer des visiteurs.' },
      { title: 'Pages légales comprises', desc: 'Conditions de vente, mentions légales et politique de confidentialité.' },
      { title: 'Six mois d’assistance', desc: 'Corrections, mises à jour et questions, avec une réponse sous 24 h ouvrées.' },
    ],
    forWhom: {
      yes: [
        'Créateurs, artisans ou marques avec des produits physiques ou numériques à vendre',
        'Boutiques physiques qui veulent vendre aussi en ligne',
        'Entrepreneurs avec un produit validé, prêts à vendre en ligne',
        'Catalogues jusqu’à 50 références au lancement',
      ],
      no: [
        { text: 'Vous avez plus de 100 références : demandez un devis sur mesure' },
        { text: 'Vous voulez montrer sans vendre : le site catalogue suffit', link: '/services/site-catalogue' },
      ],
    },
    pricing: [
      {
        name: 'Paiement unique',
        price: 'dès 3 840€',
        note: 'une seule fois, vous possédez la boutique',
        features: [
          'Boutique e-commerce complète sur-mesure',
          'Paiement Stripe et PayPal, gestion des stocks',
          'Jusqu’à 50 produits inclus',
          '6 mois de support inclus',
          'Aucun frais mensuel',
        ],
      },
      {
        name: 'En abonnement',
        price: '149€/mois',
        note: 'Acompte 790€ au démarrage, engagement 24 mois minimum',
        highlighted: true,
        features: [
          'La même boutique, sans gros budget de départ',
          'Hébergement + nom de domaine inclus',
          'Mises à jour et maintenance incluses',
          '1h de modifications/mois incluse',
          'Support prioritaire continu',
          'Le site reste actif tant que l’abonnement court',
        ],
      },
    ],
    process: [
      { step: '01', title: 'Appel découverte', desc: "30 minutes pour comprendre votre activité, vos produits et vos objectifs. Gratuit, sans engagement. Devis sous 24h." },
      { step: '02', title: 'Maquette et validation', desc: "Je vous présente le design de votre boutique. Vous validez avant que j’écrive la première ligne de code. Deux séries de corrections comprises." },
      { step: '03', title: 'Développement', desc: "Pages, paiement, stocks et emails. Vous suivez chaque étape." },
      { step: '04', title: 'Formation et livraison', desc: "2h de formation sur vos produits, commandes et promotions, puis mise en ligne. Vous êtes autonome dès le premier jour." },
    ],
    faq: [
      { q: 'Pourquoi ne pas utiliser Shopify directement ?', a: 'C’est un bon outil, avec un abonnement mensuel et des modèles partagés. Ici, la boutique est dessinée pour vous et payée une seule fois. Si Shopify vous convient mieux, je vous le dirai.' },
      { q: 'Quels sont les frais de paiement ?', a: 'Stripe et PayPal prélèvent une commission sur chaque vente. Leurs tarifs du moment sont détaillés dans votre devis.' },
      { q: 'Est-ce que je peux gérer mon site seul après livraison ?', a: 'Oui. Une formation de 2h est comprise. Vous pouvez ajouter des produits, gérer les commandes et publier des articles sans toucher au code.' },
      { q: 'Et si j’ai déjà un site ou une boutique Shopify ?', a: 'On peut migrer votre catalogue existant. Je récupère vos produits, vos clients et vos commandes en cours.' },
      { q: 'Combien de temps pour la livraison ?', a: 'Davantage que pour un site vitrine, qui prend environ trois semaines : le calendrier est fixé dans le devis. Le délai dépend de la rapidité avec laquelle vous me fournissez les visuels et les textes.' },
      { q: 'Que se passe-t-il après les 6 mois de support ?', a: 'Vous pouvez souscrire à un plan maintenance (dès 55€/mois) ou simplement me contacter au besoin, à la carte à 60€/h.' },
    ],
  },
  {
    slug: 'site-catalogue',
    num: '02',
    title: 'Site catalogue',
    price: 'dès 2 740€',
    priceNote: 'paiement unique ou en abonnement dès 119€/mois',
    tagline: 'Toute votre gamme en ligne, sans la vendre en ligne.',
    problem: 'Vos commerciaux envoient encore des catalogues PDF par email, et vos clients cherchent la bonne référence.',
    description: 'Vos clients filtrent la gamme, téléchargent la fiche technique et demandent un devis depuis le produit. Il n’y a ni panier, ni paiement à gérer.',
    features: [
      { title: 'Jusqu’à 250 produits', desc: '250 fiches produits avec photos, descriptions, caractéristiques techniques et prix ou "Sur devis".' },
      { title: 'Filtres de recherche', desc: 'Catégorie, matière, dimension, couleur ou prix : le bon produit se trouve vite.' },
      { title: 'Fiches techniques en PDF', desc: 'Chaque produit peut avoir la sienne, à télécharger ou à emporter en rendez-vous.' },
      { title: 'Formulaire de devis par produit', desc: 'Bouton "Demander un devis" sur chaque fiche produit. Vous êtes prévenu par email.' },
      { title: 'Import depuis un tableur', desc: 'Les grandes gammes s’importent en une fois, sans saisie une par une.' },
      { title: 'Parfait sur téléphone', desc: 'Parfait sur mobile, tablette et desktop. Navigable en déplacement chez un client.' },
      { title: 'Trouvable sur Google', desc: 'Chaque fiche a sa propre page, que Google peut proposer.' },
      { title: 'Trois mois d’assistance', desc: 'Réponse sous 24h pendant 3 mois après livraison. Cinq séries de modifications comprises dans les 60 jours.' },
    ],
    forWhom: {
      yes: [
        'Fabricants avec un catalogue de références à présenter',
        'Grossistes ou distributeurs',
        'Artisans avec une gamme étendue (poterie, meubles, textile...)',
        'Professionnels qui veulent montrer leurs produits sans vendre en ligne',
      ],
      no: [
        { text: 'Vous voulez encaisser en ligne : regardez le site e-commerce', link: '/services/site-ecommerce' },
      ],
    },
    pricing: [
      {
        name: 'Paiement unique',
        price: 'dès 2 740€',
        note: 'une seule fois, vous possédez le site',
        features: [
          'Jusqu’à 250 fiches produits + filtres avancés',
          'Fiches techniques PDF + formulaire de devis',
          'Hébergement 1 an offert',
          'Formation comprise',
          'Aucun frais mensuel',
        ],
      },
      {
        name: 'En abonnement',
        price: '119€/mois',
        note: 'Acompte 640€ au démarrage, engagement 24 mois minimum',
        highlighted: true,
        features: [
          'Le même site catalogue, sans gros budget de départ',
          'Hébergement + nom de domaine inclus',
          'Maintenance et mises à jour sécurité incluses',
          '1h de modifications/mois incluse',
          'Support sous 24h',
          'Le site reste actif tant que l’abonnement court',
        ],
      },
    ],
    process: [
      { step: '01', title: 'Appel découverte', desc: 'On définit ensemble les filtres, les catégories, la structure et le nombre de références. Devis sous 24h.' },
      { step: '02', title: 'Design et validation', desc: 'Maquette de la page produit type et de la navigation. Vous validez avant développement.' },
      { step: '03', title: 'Import des produits', desc: 'Depuis un tableur ou à la main, selon votre catalogue. Création des fiches PDF si besoin.' },
      { step: '04', title: 'Livraison et formation', desc: 'Mise en ligne + 45 minutes de formation pour ajouter et modifier des produits vous-même.' },
    ],
    faq: [
      { q: 'Quelle est la différence avec un site e-commerce ?', a: "Le catalogue présente vos produits et génère des demandes de devis. Pas de paiement en ligne, pas de gestion de commandes. Idéal pour les artisans, fabricants ou showrooms qui traitent les commandes par devis ou en magasin." },
      { q: 'Et si j’ai plus de 250 produits ?', a: "Au-delà de 250 références, j’adapte le devis selon le volume. Contactez-moi avec votre catalogue." },
      { q: 'Je peux ajouter des produits moi-même ?', a: "Oui. Une formation de 45 minutes est comprise à la livraison. Changer une photo ou un prix prend quelques minutes." },
      { q: 'Est-ce que les fiches PDF sont personnalisables ?', a: "Oui, avec votre logo, vos couleurs et votre charte graphique." },
      { q: 'Les clients peuvent-ils commander directement ?', a: 'Non, ils demandent un devis depuis la fiche du produit. Pour encaisser en ligne, il faut un site e-commerce.' },
    ],
  },
  {
    slug: 'site-vitrine',
    num: '03',
    title: 'Site vitrine',
    price: 'dès 1 800€',
    priceNote: 'paiement unique ou en abonnement dès 89€/mois',
    tagline: 'Un site qui explique votre métier et amène des demandes.',
    problem: 'Des visiteurs arrivent sur votre site, ne comprennent pas ce que vous faites, et repartent.',
    description: 'Cinq pages dessinées pour vous, trouvables sur Google dans votre ville, avec un formulaire qui arrive dans votre boîte mail. Comptez environ trois semaines.',
    proof: {
      src: '/images/realisations/vivesreports-desktop.png',
      projectName: 'Un guide touristique à Rome, en quatre langues',
      caption: 'Les visites, les articles et le formulaire de réservation tiennent dans un site rapide, pensé pour le téléphone.',
      href: '/realisations/vives-reports',
    },
    features: [
      { title: 'Un design fait pour vous', desc: 'Aucun template revendu. Chaque page est créée pour votre activité, vos clients et vos objectifs.' },
      { title: 'Visible dans votre ville', desc: 'Votre entreprise visible sur Google quand un client cherche votre métier dans votre ville.' },
      { title: 'Cinq pages', desc: 'Accueil, à propos, services, réalisations et contact.' },
      { title: 'Formulaire de contact', desc: 'Vous êtes prévenu par email + protection anti-spam. Chaque demande vous parvient directement.' },
      { title: 'Hébergement offert un an', desc: 'Le nom de domaine et l’hébergement sont compris la première année.' },
      { title: 'Connexion sécurisée', desc: 'Le cadenas dans la barre d’adresse, qui rassure vos visiteurs.' },
      { title: 'Google Analytics intégré', desc: 'Vous savez combien de visiteurs arrivent sur votre site et d’où ils viennent.' },
      { title: 'Pages légales', desc: 'Mentions légales et politique de confidentialité, sans supplément.' },
      { title: 'Formation comprise', desc: '1h de formation en visio pour gérer vos textes et photos en autonomie après livraison.' },
    ],
    forWhom: {
      yes: [
        'Artisans, thérapeutes, consultants, prestataires de services',
        'Vous n’avez pas encore de site ou votre site actuel vous fait honte',
        'Vous voulez être trouvé sur Google dans votre ville',
        'Vous n’avez pas le temps de gérer un site compliqué',
      ],
      no: [
        { text: 'Vous vendez des produits en ligne : regardez le site e-commerce', link: '/services/site-ecommerce' },
        { text: 'Vous avez des centaines de références : regardez le site catalogue', link: '/services/site-catalogue' },
      ],
    },
    pricing: [
      {
        name: 'Paiement unique',
        price: 'dès 1 800€',
        note: 'une seule fois, vous possédez le site',
        features: [
          '5 pages sur-mesure + SEO local',
          'Hébergement 1 an offert',
          'Formation comprise',
          '30 jours de corrections après livraison',
          'Aucun frais mensuel',
        ],
      },
      {
        name: 'En abonnement',
        price: '89€/mois',
        note: 'Acompte 490€ au démarrage, engagement 24 mois minimum',
        highlighted: true,
        features: [
          'Le même site vitrine, sans gros budget de départ',
          'Hébergement + nom de domaine inclus',
          'Maintenance et mises à jour sécurité incluses',
          '1h de modifications/mois incluse',
          'Support sous 24h',
          'Le site reste actif tant que l’abonnement court',
        ],
      },
    ],
    process: [
      { step: '01', title: 'Brief en 30 minutes', desc: 'Appel pour comprendre votre activité, vos clients et ce qui vous différencie. Devis sous 24h.' },
      { step: '02', title: 'Maquette en 48h', desc: 'Je vous présente le design. Vous me donnez vos retours. Deux séries de corrections comprises.' },
      { step: '03', title: 'Développement', desc: 'Pages, référencement, vitesse et mentions légales, contrôlés avant la livraison.' },
      { step: '04', title: 'Mise en ligne', desc: 'Votre site est en ligne. Je reste disponible 30 jours après pour toute correction.' },
    ],
    faq: [
      { q: 'Pourquoi ne pas le faire moi-même avec Wix ?', a: 'C’est possible, si vous avez le temps d’apprendre l’outil, d’écrire les textes et de travailler le référencement. Je m’occupe des trois en environ trois semaines.' },
      { q: '1 800 €, est-ce cher pour un site vitrine ?', a: 'Le prix comprend le dessin, les textes relus, le référencement local, la première année d’hébergement et la formation. Vous pouvez aussi payer 89 €/mois.' },
      { q: 'Mon site sera-t-il visible sur Google ?', a: 'Il est livré avec les bases du référencement : structure, vitesse, titres et données lues par Google. Gagner des places sur des recherches disputées demande un travail régulier, proposé à part.' },
      { q: 'Est-ce que 5 pages c’est suffisant ?', a: "Pour la grande majorité des artisans et TPE, oui. Si vous avez besoin de plus, on peut ajouter des pages à partir de 150€ supplémentaire." },
      { q: 'L’hébergement est vraiment offert ?', a: 'Oui, la première année. Ensuite, vous gardez mon hébergement pour environ 120 €/an, ou vous partez où vous voulez.' },
      { q: 'Je fournis quoi de mon côté ?', a: "Vos textes (je peux vous aider à les rédiger), vos photos ou votre logo. Pour les photos, je peux vous recommander des alternatives IA professionnelles." },
      { q: 'Je peux modifier le contenu moi-même ?', a: 'Oui. Une formation d’une heure en visio est comprise. Changer un texte ou une photo prend quelques minutes.' },
    ],
  },
  {
    slug: 'formation-ia',
    num: '07',
    badge: 'Nouveau',
    title: 'Formation à l’IA',
    price: 'dès 290€',
    priceNote: 'session individuelle 2h, pack 5 sessions à 1 290€',
    tagline: 'Deux heures en visio, sur vos vraies tâches.',
    problem: 'Vous avez essayé ChatGPT ou Claude, et le résultat ne ressemblait pas à votre travail.',
    description: 'On prend vos emails, vos devis ou vos fiches, et on construit ensemble des consignes qui marchent. Vous les réutilisez dès le lendemain.',
    features: [
      { title: 'Séance individuelle de 2 h', desc: 'On travaille sur vos cas, adaptés à votre métier.' },
      { title: 'Cahier d’exercices', desc: 'Des exercices à refaire seul, pour garder les bons réflexes.' },
      { title: 'Fiche de consignes', desc: 'Plus de vingt consignes pour votre métier, ajustées pendant la séance.' },
      { title: 'Enregistrement de la séance', desc: 'Vous la revoyez quand vous voulez, autant de fois que nécessaire.' },
      { title: 'Une question entre deux séances', desc: 'Écrivez-moi, je réponds sous 48 h.' },
      { title: 'Forfait de cinq séances', desc: 'Cinq séances et tous les supports pour 1 290 €, soit 160 € de moins qu’à l’unité.' },
    ],
    process: [
      { step: '01', title: 'Questionnaire préparatoire', desc: '10 minutes pour que je comprenne votre activité et vos blocages actuels. La session est déjà adaptée avant qu’on se connecte.' },
      { step: '02', title: 'Séance de 2 h en visio', desc: 'On travaille directement sur vos cas d’usage réels. Vous repartez avec des consignes qui marchent.' },
      { step: '03', title: 'Ressources envoyées', desc: 'Cahier, fiche de consignes et enregistrement dans les 24h suivant la session.' },
      { step: '04', title: 'Suivi 30 jours', desc: 'Questions par email pendant 30 jours. Vous n’êtes pas seul face aux blocages.' },
    ],
    faq: [
      { q: 'Je n’y connais rien en IA, c’est pour moi ?', a: "C’est exactement pour vous. Je commence toujours depuis zéro et j’adapte le niveau en temps réel. Aucun prérequis technique." },
      { q: 'Quelle différence avec une formation en groupe ?', a: "On travaille sur VOS cas d’usage, VOS blocages, VOS outils. Pas sur des exemples génériques qui ne correspondent pas à votre réalité." },
      { q: 'Que se passe-t-il si je veux continuer après la session ?', a: "Le forfait de cinq séances donne un accompagnement sur 10 semaines, avec des exercices entre les sessions et un suivi personnalisé." },
      { q: 'Les outils sont-ils payants ?', a: 'Les versions gratuites suffisent pour commencer. Pour aller plus loin, comptez environ 20 €/mois. Je vous dis lesquels valent la peine.' },
    ],
  },
  {
    slug: 'seo',
    num: '08',
    title: 'Suivi GEO',
    price: '490€/mois',
    priceNote: 'abonnement mensuel, sans engagement après 3 mois',
    tagline: 'Être trouvé sur Google et cité par les IA, mois après mois.',
    problem: 'Vos clients cherchent sur Google et demandent aussi conseil à ChatGPT. Votre entreprise apparaît-elle ?',
    description: 'Chaque mois, je travaille la page qui peut vous apporter le plus, puis je mesure. Vous savez toujours ce qui a été fait et pourquoi.',
    proof: {
      src: '/images/realisations/vivesreports-desktop.png',
      projectName: 'Un guide touristique à Rome, en quatre langues',
      caption: 'Articles écrits sur le terrain, fiches de lieux et liens entre les pages : le référencement est construit dans le site.',
      href: '/realisations/vives-reports',
    },
    features: [
      { title: 'Une page par mois', desc: 'Reprise ou créée, sur une question que posent vos clients.' },
      { title: '20 recherches suivies', desc: 'Votre position sur Google, mois après mois.' },
      { title: '20 questions aux IA', desc: 'Posées à ChatGPT, Gemini et Perplexity, pour voir si vous êtes cité.' },
      { title: 'Corrections utiles', desc: 'Titres, liens entre les pages et données lisibles par les moteurs.' },
      { title: 'Fiche Google', desc: 'Complétée si vous recevez des clients dans votre ville.' },
      { title: 'Un rapport d’une page', desc: 'Ce qui a changé, ce que j’ai fait, ce que je ferai ensuite.' },
    ],
    exclus: [
      'La publicité Google',
      'Les vidéos',
      'L’achat de liens',
    ],
    forWhom: { yes: [
      'Vous avez déjà un site',
      'Vos clients cherchent votre métier en ligne',
      'Vous voulez progresser dans la durée',
    ], no: [
      { text: 'Vous voulez agir une seule fois : la reprise de 10 pages a un prix fixe', link: '/services/reprise-de-pages' },
      { text: 'Vous voulez des résultats en deux semaines : la publicité Google est plus adaptée' },
    ] },
    process: [
      { step: '01', title: 'Relevé de départ', desc: 'Vos positions et vos citations avant tout changement.' },
      { step: '02', title: 'Plan des trois premiers mois', desc: 'Trois pages, choisies avec vos données.' },
      { step: '03', title: 'Une page par mois', desc: 'Vous relisez, je publie.' },
      { step: '04', title: 'Rapport mensuel', desc: 'Une page, puis on ajuste.' },
    ],
    faq: [
      { q: 'Combien de temps avant de voir des résultats ?', a: 'Comptez en général deux à quatre mois pour les premiers mouvements. Cela dépend de votre secteur et de vos concurrents.' },
      { q: 'Pouvez-vous garantir que ChatGPT me citera ?', a: 'Non, personne ne le peut. Je m’engage sur le relevé, le travail et un suivi clair.' },
      { q: 'Et si ça ne fonctionne pas ?', a: 'Après trois mois, vous arrêtez quand vous voulez.' },
      { q: 'De quels accès avez-vous besoin ?', a: 'Search Console en lecture, et un accès éditeur au site pour publier.' },
    ],
  },
  {
    slug: 'crm-automatisation',
    num: '04',
    title: 'Automatisation',
    price: 'dès 800€',
    priceNote: 'une ou deux automatisations, puis 150€/mois. Au-delà, sur devis',
    tagline: 'Les tâches répétitives se font, vous gardez les clients.',
    problem: 'Répondre aux mêmes emails, relancer, recopier des données : ces heures ne vous rapportent rien.',
    description: 'Je relie vos outils entre eux. Une demande arrive, elle est classée, le devis se prépare et la relance part à la bonne date. Vous gardez la main sur ce qui est envoyé.',
    features: [
      { title: 'Demandes triées', desc: 'Chaque message est classé selon son type et arrive à la bonne personne.' },
      { title: 'Relances au bon moment', desc: 'Un email part quand un client n’a pas répondu, avec un texte que vous avez relu.' },
      { title: 'Devis préparés', desc: 'Le devis se remplit depuis le formulaire. Vous le vérifiez avant l’envoi.' },
      { title: 'Suivi des clients', desc: 'Une fiche par client, son historique et une alerte quand il revient vers vous.' },
      { title: 'Outils reliés', desc: 'Gmail, Calendly, Notion, HubSpot, Shopify ou Stripe se transmettent les informations.' },
      { title: 'Formation comprise', desc: 'Je vous montre comment tout fonctionne et je laisse un mode d’emploi écrit.' },
    ],
    forWhom: {
      yes: [
        'Vous recevez régulièrement des demandes à trier',
        'Vous perdez du temps sur les relances et le suivi',
        'Vous vendez en ligne et répondez souvent aux mêmes questions',
        'Vos ventes se décident en plusieurs semaines',
      ],
      no: [
        { text: 'Vous recevez moins de dix demandes par mois : c’est encore trop tôt' },
        { text: 'Vous voulez surtout relancer vos contacts par email : les parcours email ont un prix fixe', link: '/services/parcours-email' },
      ],
    },
    pricing: [
      {
        name: 'Démarrage',
        price: '800 à 1 200€',
        note: '+ 150€/mois',
        features: [
          'Une ou deux automatisations',
          'Connexion à vos outils existants',
          'Formation 1h incluse',
          'Support 1 mois',
        ],
      },
      {
        name: 'Sur mesure',
        price: 'Sur devis',
        features: [
          'Système complet sur mesure',
          'Réponses sur plusieurs canaux',
          'Tous vos outils reliés',
          'Accompagnement long terme',
        ],
      },
    ],
    process: [
      { step: '01', title: 'On liste vos tâches', desc: 'On repère ensemble celles qui reviennent le plus et qui prennent le plus de temps.' },
      { step: '02', title: 'Je propose un ordre', desc: 'Vous recevez un devis sous 48 h, en commençant par ce qui soulage le plus vite.' },
      { step: '03', title: 'Je construis et je teste', desc: 'Tout est essayé à part, sur des exemples, avant de toucher à vos vrais clients.' },
      { step: '04', title: 'Vous prenez la main', desc: 'Formation, mode d’emploi et un mois de suivi.' },
    ],
    faq: [
      { q: 'Est-ce compliqué à mettre en place ?', a: 'Non. Je m’occupe de l’installation et des réglages, puis je vous montre comment surveiller l’ensemble.' },
      { q: 'Et si une automatisation se trompe ?', a: 'Les étapes importantes attendent votre validation. Un devis ou un email sensible ne part pas sans vous.' },
      { q: 'Dois-je changer d’outils ?', a: 'Non. Je pars de ceux que vous utilisez déjà : Gmail, Calendly, Notion, HubSpot, Shopify et beaucoup d’autres.' },
      { q: 'Combien ça coûte ?', a: 'De 800 à 1 200 € pour une ou deux automatisations, puis 150 €/mois. Un ensemble plus complet se fait sur devis, sous 48 h.' },
      { q: 'Que se passe-t-il après la livraison ?', a: 'Vous avez accès à tout et un mode d’emploi écrit. Si un outil change, une intervention ponctuelle suffit.' },
    ],
  },
  {
    slug: 'maintenance',
    num: '09',
    title: 'Maintenance',
    price: 'dès 55€/mois',
    priceNote: 'sans engagement, résiliable à tout moment',
    tagline: 'Votre site reste à jour, sauvegardé et surveillé.',
    problem: 'Quand quelque chose casse sur votre site, vous ne savez pas qui appeler.',
    description: 'Je m’occupe des mises à jour, des sauvegardes et de vos petites modifications. Vous avez un seul interlocuteur.',
    features: [
      { title: 'Mises à jour sécurité', desc: 'Installées sous 48 h après leur publication, pour fermer les failles connues.' },
      { title: 'Sauvegardes régulières', desc: 'Quotidiennes, hebdomadaires ou mensuelles selon le plan. Restauration possible en cas de problème.' },
      { title: 'Surveillance en continu', desc: 'Une alerte part dès que le site ne répond plus, de jour comme de nuit.' },
      { title: 'Connexion sécurisée', desc: 'Le certificat est surveillé. Vos visiteurs ne voient jamais « site non sécurisé ».' },
      { title: 'Support prioritaire', desc: 'Réponse sous 48h (Essentiel), 24h (Pro) ou visio dédiée (Premium).' },
      { title: 'Modifications comprises', desc: 'De 1 h à 5 h par mois selon le forfait : textes, images, pages, promotions.' },
      { title: 'Rapport mensuel', desc: 'Disponibilité, vitesse et travail réalisé. Vous savez ce qui a été fait.' },
      { title: 'Autres sites acceptés', desc: 'WordPress, Shopify ou Webflow : le premier diagnostic est offert.' },
    ],
    forWhom: {
      yes: [
        'Tout site professionnel en ligne : vitrine, e-commerce, catalogue',
        'Boutiques en ligne : le forfait Pro limite les ventes perdues en cas de panne',
        'Artisans et prestataires : votre site est votre carte de visite, il doit toujours être disponible',
        'Sites créés sur WordPress, Shopify ou Webflow (diagnostic initial offert)',
      ],
    },
    pricing: [
      {
        name: 'Essentiel',
        price: '55€',
        note: '/mois, sans engagement',
        features: [
          'Mises à jour sécurité',
          'Sauvegarde mensuelle',
          '1h de modifications/mois',
          'Connexion sécurisée',
          'Rapport mensuel',
          'Support email (réponse 48h)',
        ],
      },
      {
        name: 'Pro',
        price: '110€',
        note: '/mois, sans engagement',
        highlighted: true,
        features: [
          'Tout le forfait Essentiel',
          'Sauvegarde hebdomadaire',
          'Surveillance en continu',
          '3h de modifications/mois',
          'Support prioritaire (réponse 24h)',
        ],
      },
      {
        name: 'Premium',
        price: '165€',
        note: '/mois, sans engagement',
        features: [
          'Tout le forfait Pro',
          'Sauvegarde quotidienne',
          'Contrôle de sécurité chaque mois',
          '5h de modifications/mois',
          'Assistance en visio',
        ],
      },
    ],
    process: [
      { step: '01', title: 'Audit initial', desc: "Je vérifie l’état de santé de votre site avant de démarrer. Corrections initiales incluses dans le premier mois." },
      { step: '02', title: 'Mise en conformité', desc: "Corrections des problèmes existants identifiés lors de l’audit." },
      { step: '03', title: 'Suivi mensuel', desc: "Mises à jour, sauvegardes, rapport mensuel. Tout est documenté." },
      { step: '04', title: 'Modifications', desc: "Vous m’envoyez vos demandes, je les intègre dans vos heures incluses selon votre plan." },
    ],
    faq: [
      { q: 'Mon hébergeur ne s’en occupe pas déjà ?', a: "L’hébergeur protège les serveurs. Personne ne protège votre site lui-même : ses plugins, son code, sa base de données. C’est mon rôle." },
      { q: 'Ça fait cher juste pour des mises à jour', a: "Le forfait comprend aussi les sauvegardes, la surveillance, un rapport et une heure de modifications chaque mois." },
      { q: 'Je peux faire les mises à jour moi-même ?', a: "Techniquement oui. Mais une mise à jour mal faite peut casser votre site : une extension incompatible suffit." },
      { q: 'Mon site n’a pas été créé par vous, vous pouvez quand même assurer la maintenance ?', a: "Oui. Je commence par un audit de l’existant (offert). Selon l’état du site, des corrections initiales peuvent être nécessaires et sont incluses dans le premier mois." },
      { q: 'Que se passe-t-il si je dépasse mes heures de modifications ?', a: "Je vous préviens avant. Les heures supplémentaires sont facturées à 60€/h, validées par devis." },
      { q: 'Je peux changer de formule ?', a: "Oui, à tout moment. Un forfait plus complet prend effet tout de suite, un forfait plus léger prend effet au prochain renouvellement." },
    ],
  },
  {
    slug: 'diagnostic',
    num: '10',
    title: 'Audit de site',
    price: '490€',
    priceNote: 'déduits de la mission suivante si vous la commandez sous 60 jours',
    tagline: 'Où perdez-vous des demandes ? Je passe en revue vos pages, vos formulaires et vos relances. Vous repartez avec cinq actions, dans l’ordre.',
    problem: 'Votre site reçoit des visites, mais peu de demandes, et vous ne savez pas par quoi commencer.',
    description: 'Je suis le chemin d’un client, de sa recherche jusqu’à votre réponse, et je note chaque endroit où il décroche. Vous recevez un document court, pas un rapport de cent pages.',
    features: [
      { title: 'Vos pages', desc: 'Celles qui attirent des visiteurs, celles que Google montre trop peu, celles qui ne mènent nulle part.' },
      { title: 'Vos formulaires', desc: 'Je les remplis comme un client, sur ordinateur et sur téléphone.' },
      { title: 'Vos relances', desc: 'Ce que reçoit une personne après sa demande, et au bout de combien de temps.' },
      { title: 'Votre mesure', desc: 'Ce que vos outils comptent vraiment, et ce qui leur échappe.' },
      { title: 'Cinq actions classées', desc: 'Par effet attendu et par effort, avec une recommandation claire pour commencer.' },
      { title: 'Une heure en visio', desc: 'On relit le document ensemble et vous posez vos questions.' },
    ],
    exclus: [
      'Les corrections elles-mêmes',
      'La publicité en ligne',
    ],
    forWhom: { yes: [
      'Vous avez déjà un site en ligne',
      'Vous recevez moins de demandes que prévu',
      'Vous hésitez entre plusieurs chantiers',
    ], no: [
      { text: 'Vous n’avez pas encore de site : commencez par le site vitrine', link: '/services/site-vitrine' },
    ] },
    process: [
      { step: '01', title: 'Vous commandez', desc: 'En ligne, en deux minutes. Je vous écris pour les accès, en lecture seule.' },
      { step: '02', title: 'Je passe tout en revue', desc: 'Pages, formulaires, relances et mesure.' },
      { step: '03', title: 'Vous recevez les cinq actions', desc: 'Deux semaines après réception des accès.' },
      { step: '04', title: 'On en parle', desc: 'Une heure en visio. Vous pouvez faire les corrections vous-même ou me les confier.' },
    ],
    faq: [
      { q: 'Que deviennent les 490 € si je continue avec vous ?', a: 'Ils sont retirés du prix de la mission choisie, si vous la commandez dans les 60 jours.' },
      { q: 'Puis-je faire les corrections sans vous ?', a: 'Oui. Le document est écrit pour être suivi par vous ou par votre prestataire.' },
      { q: 'De quels accès avez-vous besoin ?', a: 'Google Analytics et Search Console en lecture, si vous les avez. Sans eux, je travaille à partir du site et de vos relances.' },
    ],
  },
  {
    slug: 'reprise-de-pages',
    num: '11',
    title: 'Reprise de 10 pages',
    price: '1 490€',
    priceNote: 'prix fixe, 590€ par lot de cinq pages en plus',
    tagline: 'Vos meilleures pages méritent plus de clics. Je choisis dix pages avec vos données, je les réécris et je mesure l’effet huit semaines plus tard.',
    problem: 'Google connaît déjà vos pages. Il les montre trop bas, ou personne ne clique dessus.',
    description: 'Refaire tout le site coûte cher et prend du temps. Je cherche plutôt les pages proches du but, celles qu’un travail court peut faire remonter.',
    features: [
      { title: 'Le choix des pages', desc: 'Fait avec vos données Search Console, pas à l’intuition.' },
      { title: 'Titres et descriptions', desc: 'Réécrits pour dire clairement ce que la page apporte.' },
      { title: 'La réponse en haut', desc: 'Le lecteur, Google et les IA trouvent l’essentiel dès les premières lignes.' },
      { title: 'Questions fréquentes', desc: 'Celles que vos clients posent vraiment.' },
      { title: 'Liens entre les pages', desc: 'Les pages utiles se renvoient les unes aux autres.' },
      { title: 'Bilan après 8 semaines', desc: 'Clics et positions, avant et après, sur la même durée.' },
    ],
    exclus: [
      'La refonte du site',
      'L’achat de liens',
      'Les photos',
    ],
    forWhom: { yes: [
      'Votre site a plus de trente pages',
      'Il reçoit déjà des visites depuis Google',
      'Vous pouvez faire relire les textes par quelqu’un du métier',
    ], no: [
      { text: 'Votre site vient d’ouvrir : le suivi mensuel est plus adapté', link: '/services/seo' },
      { text: 'Vous ne savez pas si le problème vient des pages : commencez par l’audit de site', link: '/services/diagnostic' },
    ] },
    methode: true,
    process: [
      { step: '01', title: 'Je choisis les dix pages', desc: 'Vous validez la liste avant que j’écrive.' },
      { step: '02', title: 'Je réécris', desc: 'Vous relisez chaque texte. Aucun fait n’est ajouté sans source.' },
      { step: '03', title: 'Je mets en ligne', desc: 'Par petits lots, en quatre semaines environ.' },
      { step: '04', title: 'Je mesure', desc: 'Huit semaines plus tard, vous recevez le avant et le après.' },
    ],
    faq: [
      { q: 'Garantissez-vous le même résultat ?', a: 'Non. Chaque site a son marché et son point de départ. Je m’engage sur le travail, le délai et une mesure faite de la même façon avant et après.' },
      { q: 'Pourquoi dix pages et pas tout le site ?', a: 'Quelques pages apportent souvent l’essentiel des visites. Dix pages suffisent pour voir si la méthode marche chez vous.' },
      { q: 'Et les réponses des IA ?', a: 'Une réponse claire en haut de page aide aussi les assistants à vous citer. Personne ne peut le garantir.' },
    ],
  },
  {
    slug: 'parcours-email',
    num: '12',
    title: 'Parcours email',
    price: '2 400€',
    priceNote: 'prix fixe pour trois parcours',
    tagline: 'Chaque demande reçoit une suite. Un document téléchargé, un devis sans réponse : le bon message part au bon moment.',
    problem: 'Quelqu’un télécharge votre documentation ou demande un devis. Que reçoit-il ensuite ?',
    description: 'Je pars des situations que vous vivez déjà, je dessine la suite de chacune, puis je la règle dans votre outil. Vous relisez tous les messages avant le premier envoi.',
    features: [
      { title: 'Trois situations dessinées', desc: 'De la première demande jusqu’à la réponse de votre équipe.' },
      { title: 'Un texte par type de client', desc: 'Un artisan et un acheteur ne lisent pas le même message.' },
      { title: 'Réglage dans votre outil', desc: 'HubSpot ou celui que vous utilisez déjà.' },
      { title: 'Essai sur un petit groupe', desc: 'Avec des limites fixées d’avance pour arrêter si quelque chose ne va pas.' },
      { title: 'Alerte à votre équipe', desc: 'Quand une réaction mérite un appel.' },
      { title: 'Mode d’emploi écrit', desc: 'Vous modifiez un texte ou un délai sans moi.' },
    ],
    exclus: [
      'L’abonnement à l’outil d’envoi',
      'L’achat de contacts',
    ],
    forWhom: { yes: [
      'Vous recevez des formulaires ou des demandes de documents',
      'Vos relances dépendent de la mémoire de chacun',
      'Vous avez une base de contacts peu utilisée',
    ], no: [
      { text: 'Vous voulez aussi relier devis, agenda et paiement : regardez l’automatisation', link: '/services/crm-automatisation' },
    ] },
    methode: true,
    process: [
      { step: '01', title: 'On choisit trois situations', desc: 'Celles où vous perdez le plus de contacts.' },
      { step: '02', title: 'Je dessine et j’écris', desc: 'Vous relisez le chemin et chaque message.' },
      { step: '03', title: 'J’essaie sur un petit groupe', desc: 'On vérifie la réception et les réactions.' },
      { step: '04', title: 'J’active et je transmets', desc: 'Six semaines environ après le départ, avec le mode d’emploi.' },
    ],
    faq: [
      { q: 'Garantissez-vous le même résultat ?', a: 'Non. Chaque site a son marché et son point de départ. Je m’engage sur le travail, le délai et une mesure faite de la même façon avant et après.' },
      { q: 'Faut-il avoir HubSpot ?', a: 'Non. Je pars de l’outil en place. Si vous n’en avez pas, je vous en propose un adapté à votre volume.' },
      { q: 'Est-ce conforme au RGPD ?', a: 'Je vérifie l’accord des contacts avant tout envoi et chaque message permet de se désinscrire.' },
    ],
  },
  {
    slug: 'tableau-de-bord',
    num: '13',
    title: 'Tableau de bord',
    price: '1 900€',
    priceNote: 'prix fixe, 390€ par page ou source en plus',
    tagline: 'Vos chiffres répondent à vos questions. Trois pages, trois sources, une question par page. Vous les lisez sans moi.',
    problem: 'Vos chiffres sont dans plusieurs outils, et chaque bilan se refait à la main.',
    description: 'On commence par vos questions, pas par les graphiques. Chaque page répond à une seule, avec des totaux contrôlés dans l’outil d’origine.',
    features: [
      { title: 'Trois pages', desc: 'Une question par page, choisie avec vous.' },
      { title: 'Trois sources réunies', desc: 'Google Analytics, Search Console, votre CRM ou un tableur.' },
      { title: 'Mise à jour automatique', desc: 'Dès que vos outils le permettent.' },
      { title: 'Totaux contrôlés', desc: 'Comparés avec l’outil d’origine avant la livraison.' },
      { title: 'Power BI ou Looker Studio', desc: 'Selon ce que votre équipe utilise déjà.' },
      { title: 'Guide de passation', desc: 'Votre équipe continue sans moi.' },
    ],
    exclus: [
      'Les licences des outils',
      'Le nettoyage lourd des données',
    ],
    forWhom: { yes: [
      'Vous préparez un bilan chaque mois',
      'Vos chiffres viennent d’au moins deux outils',
      'Plusieurs personnes doivent lire les mêmes totaux',
    ], no: [
      { text: 'Vous ne mesurez encore rien : commencez par l’audit de site', link: '/services/diagnostic' },
    ] },
    process: [
      { step: '01', title: 'On choisit trois questions', desc: 'Celles qui changent vos décisions.' },
      { step: '02', title: 'Je relie les sources', desc: 'En lecture seule.' },
      { step: '03', title: 'Vous essayez', desc: 'On corrige ce qui n’est pas compris du premier coup.' },
      { step: '04', title: 'Je transmets', desc: 'Cinq semaines environ après le départ, avec le guide.' },
    ],
    faq: [
      { q: 'Power BI ou Looker Studio ?', a: 'Looker Studio est gratuit et suit bien les outils Google. Power BI convient mieux si votre entreprise travaille déjà avec Microsoft. Je vous conseille selon vos sources.' },
      { q: 'Mes données sortent-elles de l’entreprise ?', a: 'Non. Le rapport est créé dans vos comptes et vous gardez les accès.' },
      { q: 'Et si mes données sont en désordre ?', a: 'Je vous le dis avant de commencer. Un nettoyage important fait l’objet d’un devis à part.' },
    ],
  },
  {
    slug: 'connecteur-ia',
    num: '14',
    badge: 'Projet pilote',
    title: 'Connecteur IA',
    price: 'dès 2 900€',
    priceNote: 'projet pilote, hébergement 60€/mois',
    tagline: 'L’IA répond avec vos vraies données. Je relie un assistant à vos informations publiques et je compare ses réponses avant et après.',
    problem: 'Interrogé sur vos produits, un assistant IA répond de mémoire. Il peut se tromper.',
    description: 'Le connecteur lui donne accès à vos informations publiques et à jour. C’est un projet pilote : on commence petit, on compare, puis vous décidez de la suite.',
    features: [
      { title: 'Une source publique', desc: 'Votre catalogue, vos fiches ou vos points de vente.' },
      { title: 'Trois questions traitées', desc: 'Celles que vos clients posent le plus.' },
      { title: 'Lecture seule', desc: 'L’assistant consulte, il ne modifie rien.' },
      { title: 'Comparaison écrite', desc: 'Les mêmes questions, avec puis sans le connecteur.' },
      { title: 'Source affichée', desc: 'Chaque réponse dit d’où vient l’information.' },
      { title: 'Relais humain', desc: 'L’assistant renvoie vers votre équipe quand il le faut.' },
    ],
    exclus: [
      'L’écriture dans vos logiciels',
      'Les données personnelles',
      'L’abonnement aux assistants IA',
    ],
    forWhom: { yes: [
      'Vous avez un catalogue ou des fiches techniques en ligne',
      'Vos clients posent souvent les mêmes questions',
      'Vous acceptez de tester avant d’ouvrir à tous',
    ], no: [
      { text: 'Vous voulez surtout être cité par les IA : le suivi GEO suffit', link: '/services/seo' },
    ] },
    process: [
      { step: '01', title: 'On choisit la source', desc: 'Publique, à jour et utile à vos clients.' },
      { step: '02', title: 'Je construis le connecteur', desc: 'À partir de zéro, sur vos propres informations.' },
      { step: '03', title: 'Je compare les réponses', desc: 'Vous voyez les écarts, bons ou mauvais.' },
      { step: '04', title: 'Vous décidez', desc: 'Huit semaines environ après le départ : on arrête, on corrige ou on étend.' },
    ],
    faq: [
      { q: 'Est-ce un chatbot sur mon site ?', a: 'Non. C’est un lien entre vos informations et des assistants que vos clients utilisent déjà, comme Claude ou Le Chat.' },
      { q: 'Mes clients le verront-ils tout seuls ?', a: 'Non, ils doivent l’activer dans leur assistant. C’est pour cela que je propose un pilote avant tout déploiement.' },
      { q: 'Et si l’IA se trompe quand même ?', a: 'Cela peut arriver. La source affichée permet de vérifier, et les cas sensibles renvoient vers votre équipe.' },
    ],
  },
]

export function getServiceBySlug(slug: string): ServiceData | undefined {
  return SERVICES_DATA.find(s => s.slug === slug)
}
