// Libellés lisibles des choix du formulaire de contact (la base garde les identifiants).
const LIBELLES: Record<string, string> = {
  'site-vitrine': 'Site vitrine', 'site-catalogue': 'Site catalogue', 'site-ecommerce': 'Site e-commerce',
  'crm-automatisation': 'Automatisation', seo: 'Suivi Google et IA', diagnostic: 'Diagnostic', 'fiche-chatgpt': 'Fiche ChatGPT', 'guide-fiche-chatgpt': 'Guide fiche ChatGPT', 'guide-fiche-google': 'Guide fiche Google', 'guide-google-ads': 'Guide Google Ads', 'guide-publicite-chatgpt': 'Guide publicité ChatGPT', 'pack-guides': 'Pack des quatre guides',
  'a-definir': 'À définir ensemble', fiches: 'Fiches et publicités Google et ChatGPT', 'fiche-google': 'Fiche Google', 'google-ads': 'Google Ads', 'publicite-chatgpt': 'Publicité ChatGPT', 'pack-mise-en-place': 'Pack mis en place', 'reprise-de-pages': 'Reprise de 10 pages',
  'parcours-email': 'Parcours email', 'tableau-de-bord': 'Tableau de bord', 'connecteur-ia': 'Connecteur IA', 'visibilite-ia': 'Visibilité dans les IA',
  'video-contenu-ia': 'Vidéos et contenus', 'formation-ia': 'Formation à l’IA', maintenance: 'Maintenance', rappel: 'Demande de rappel',
  'moins-1500': 'Moins de 1 500 €', '1500-3000': '1 500 à 3 000 €', '3000-6000': '3 000 à 6 000 €', '6000-plus': 'Plus de 6 000 €', 'non-defini': 'Pas encore défini',
}
export const libelle = (id?: string | null) => (id ? LIBELLES[id] ?? id : '')
