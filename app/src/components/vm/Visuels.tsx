/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import Conversations from './Conversations'
import Image from 'next/image'
import { Check, FileText, Mail, Phone } from 'lucide-react'
import { Connecteur, Pages, Rapport } from '@/components/resultats/Schemas'
import Parcours from '@/components/resultats/Parcours'

const E = '/images/vm/ecrans/'
const Google = () => <svg viewBox="0 0 48 48" aria-label="Google" role="img"><path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2.1 5.1-4.4 6.7v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.2z" /><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.9-12.3-9H4.4v5.7C8 41.1 15.4 46 24 46z" /><path fill="#FBBC05" d="M11.7 28.3c-.4-1.3-.7-2.8-.7-4.3s.3-2.9.7-4.3v-5.7H4.4C2.9 17 2 20.4 2 24s.9 7 2.4 10l7.3-5.7z" /><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.4 2 8 6.9 4.4 14l7.3 5.7c1.8-5.2 6.6-8.9 12.3-8.9z" /></svg>

/** Trois vrais écrans qui s’ouvrent en éventail. */
export function Eventail() {
  return (
    <div className="v-ev">
      {['yannis-mobile', 'vives-reports-mobile', 'marine-mobile'].map(x => <div key={x}><Image quality={90} src={`${E}${x}.webp`} alt="" width={900} height={1948} sizes="(max-width: 900px) 40vw, 18vw" /></div>)}
    </div>
  )
}

/** La même recherche, sur Google puis dans une IA. */
export function Recherche() {
  return (
    <div className="v-re" role="img" aria-label="Exemple : un client cherche un menuisier à Avignon, votre entreprise sort en premier sur Google puis dans la réponse de ChatGPT">
      <div className="v-re-q" aria-hidden="true"><Google /><span>menuisier avignon</span></div>
      <div className="v-re-1" aria-hidden="true"><b>Votre entreprise</b><p>Menuiserie sur mesure à Avignon. Devis gratuit.</p><span><Phone />Appeler</span></div>
      <div className="v-re-ia" aria-hidden="true"><img src="/images/vm/outils/chatgpt.svg" alt="" /><p>À Avignon, je vous conseille <b>Votre entreprise</b>.</p></div>
    </div>
  )
}

/** Une demande suivie jusqu’à la signature, sans y toucher. */
export function Suivi() {
  const L = [
    { i: <Mail />, t: 'Demande reçue', q: 'Lundi, 9 h 12' },
    { i: <FileText />, t: 'Devis préparé', q: 'Lundi, 9 h 13' },
    { i: <Mail />, t: 'Relance envoyée', q: 'Jeudi, 10 h' },
    { i: <Check />, t: 'Devis signé', q: 'Vendredi' },
  ]
  return <ol className="v-su" aria-label="Exemple de suivi automatique">{L.map(x => <li key={x.t}><i aria-hidden="true">{x.i}</i><b>{x.t}</b><span>{x.q}</span></li>)}</ol>
}

const P = '/images/vm/matieres/'
const Photo = ({ n }: { n: string }) => <Image quality={90} src={`${P}${n}.webp`} alt="" width={360} height={360} sizes="200px" loading="eager" />

/** Une gamme qu’on filtre, puis un devis demandé depuis la fiche. */
export function Catalogue() {
  const L = [['chene', 'Chêne clair'], ['noir', 'Laine noire'], ['lin', 'Lin naturel'], ['olive', 'Laine olive'], ['terre', 'Terre cuite'], ['vase', 'Grès vert']]
  return (
    <div className="v-ca" role="img" aria-label="Exemple de catalogue de matières filtré par type, avec une demande de devis">
      <p aria-hidden="true"><b>Tissus</b><span>Bois</span><span>Terre</span></p>
      <ul aria-hidden="true">{L.map(([n, t]) => <li key={n} data-ok={['noir', 'lin', 'olive'].includes(n)}><Photo n={n} />{t}</li>)}</ul>
      <div aria-hidden="true">Laine olive<b>Demander un devis</b></div>
    </div>
  )
}

export function Panier() {
  return (
    <div className="v-pa" role="img" aria-label="Exemple de commande payée dans une boutique en ligne">
      <div aria-hidden="true"><Photo n="vase" /></div>
      <div aria-hidden="true">
        <b>Vase en grès</b><span>39 €</span>
        <ul><li>Quantité<b>2</b></li><li>Livraison<b>Offerte</b></li><li>Total<b>78 €</b></li></ul>
        <p>Payer 78 €</p><p><Check />Commande payée</p>
      </div>
    </div>
  )
}

const Bulles = ({ label, q, r }: { label: string; q: string; r: React.ReactNode }) => (
  <div className="v-bu" role="img" aria-label={label}><p aria-hidden="true">{q}</p><div aria-hidden="true"><img src="/images/vm/outils/chatgpt.svg" alt="" />{r}</div></div>
)
export const Conseil = () => <Bulles label="Exemple : ChatGPT conseille votre entreprise à un client" q="Quel paysagiste choisir près d’Avignon ?" r={<p>Je vous conseille <b>Votre entreprise</b>, qui dessine et entretient des jardins secs autour d’Avignon. Son site détaille ses réalisations et ses tarifs.</p>} />
export const Consigne = () => <Bulles label="Exemple de consigne écrite pendant la formation, et de sa réponse" q="Tu es menuisier. Réponds à ce client en trois phrases, ton chaleureux, et propose deux dates de visite." r={<p>Bonjour, merci pour votre message et pour les photos. Votre bibliothèque est réalisable en chêne massif. Je peux passer <b>mardi à 9 h</b> ou <b>jeudi à 14 h</b>.</p>} />

/** Cinq actions rangées, la première à faire ressort. */
export function Priorites() {
  const L = [['Raccourcir le formulaire', 'Effort court'], ['Répondre le jour même', 'Effort court'], ['Réécrire trois pages', 'Effort moyen'], ['Relancer les devis', 'Effort moyen'], ['Refaire le menu', 'Effort long']]
  return <ol className="v-su v-pr" aria-label="Exemple de cinq actions classées, de la plus utile à la moins urgente">{L.map(([t, q], n) => <li key={t}><i aria-hidden="true">{n + 1}</i><b>{t}</b><span>{q}</span></li>)}</ol>
}

export function Entretien() {
  const L = [['Sauvegarde faite', 'Cette nuit'], ['Mises à jour installées', 'Lundi'], ['Horaires d’été modifiés', 'Mardi'], ['Site en ligne', 'Contrôlé chaque jour']]
  return <ol className="v-su" aria-label="Exemple de suivi d’un site">{L.map(([t, q]) => <li key={t}><i aria-hidden="true"><Check /></i><b>{t}</b><span>{q}</span></li>)}</ol>
}

/** Une image par service, et la couleur de sa famille : site, visibilité, temps gagné. */
export const VISUEL: Record<string, { v: React.ReactNode; famille: 'site' | 'vu' | 'temps' }> = {
  'site-vitrine': { v: <Eventail />, famille: 'site' }, 'site-catalogue': { v: <Catalogue />, famille: 'site' }, 'site-ecommerce': { v: <Panier />, famille: 'site' },
  diagnostic: { v: <Priorites />, famille: 'site' },
  seo: { v: <Conversations />, famille: 'vu' }, 'reprise-de-pages': { v: <div className="so-v so-k"><Pages /></div>, famille: 'vu' }, 'connecteur-ia': { v: <div className="so-v"><Connecteur /></div>, famille: 'vu' },
  'parcours-email': { v: <div className="so-v"><Parcours /></div>, famille: 'temps' }, 'tableau-de-bord': { v: <div className="so-v"><Rapport /></div>, famille: 'temps' },
  'crm-automatisation': { v: <Suivi />, famille: 'temps' }, 'formation-ia': { v: <Consigne />, famille: 'temps' }, maintenance: { v: <Entretien />, famille: 'temps' },
}
