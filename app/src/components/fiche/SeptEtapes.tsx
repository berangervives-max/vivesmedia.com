import Image from 'next/image'
import { Check, Search } from 'lucide-react'
import { Champ, Domaine } from './Site'
import { Logo } from './Logo'

const FOURNISSEURS = [['hostinger', 'Hostinger'], ['ovh', 'OVHcloud'], ['ionos', 'IONOS'], ['gandi', 'Gandi'], ['infomaniak', 'Infomaniak'], ['cloudflare', 'Cloudflare'], ['godaddy', 'GoDaddy'], ['wix', 'Wix']]
const P = '/images/vm/fiche/'

const E: { t: string; v: string; g: string; d: React.ReactNode }[] = [
  { t: 'Donner votre site', v: 'Une adresse à écrire.', g: 'Il prépare vos textes, vos liens et vos recherches.', d: <Champ /> },
  {
    t: 'Trouver votre fiche', v: 'Une recherche à coller dans ChatGPT.', g: 'Il dit quoi faire si elle existe, si elle manque ou si quelqu’un la gère déjà.',
    d: <div className="fv-2"><p><Search /><span><Domaine /></span><Logo n="chatgpt" t={28} /></p><ul><li><i><Check /></i>Elle est dans la liste</li><li>Elle n’apparaît pas</li><li>Quelqu’un la gère déjà</li></ul></div>,
  },
  {
    t: 'Prouver que vous êtes le propriétaire', v: 'Une ligne à ajouter chez votre fournisseur de domaine.', g: 'Il trouve ce fournisseur, ouvre sa page et vérifie que la ligne est visible.',
    d: <ul className="fv-3">{FOURNISSEURS.map(([n, t]) => <li key={n}><Logo n={n} t={46} />{t}</li>)}</ul>,
  },
  {
    t: 'Préparer les textes', v: 'Une relecture.', g: 'La demande est déjà écrite dans ChatGPT. Il range la réponse, case par case.',
    d: <div className="fv-4"><p>Prépare les textes de ma fiche. N’invente rien.</p><dl><div><dt><Logo n="chatgpt" t={22} />Nom</dt><dd><Domaine /></dd></div><div><dt>Description</dt><dd>Ce que vous faites, pour qui et où, en 300 caractères.</dd></div><div><dt>Catégories</dt><dd>Trois, de la plus précise à la plus large.</dd></div></dl></div>,
  },
  {
    t: 'Vérifier votre identité', v: 'Un justificatif à déposer, et votre pièce d’identité si OpenAI la demande.', g: 'Il trouve votre entreprise par son nom et prépare chaque réponse du formulaire, en anglais, prête à copier.',
    d: <ul className="fv-5">{['Le numéro SIREN', 'Le numéro de TVA', 'L’adresse officielle'].map(x => <li key={x}><i><Check /></i>{x}</li>)}</ul>,
  },
  {
    t: 'Remplir et publier', v: 'Coller, contrôler, publier.', g: 'Votre photo et votre logo ressortent au bon format. Pas de photo ? Il crée la couverture.',
    d: <div className="fv-6"><figure><span><Image quality={90} src={`${P}mains.webp`} alt="" width={1600} height={960} sizes="(max-width: 900px) 90vw, 50vw" /></span><figcaption>Couverture, 1&nbsp;200 × 400</figcaption></figure><figure><span className="fv-l" /><figcaption>Logo, 300 × 300</figcaption></figure></div>,
  },
  {
    t: 'Suivre les résultats', v: 'Un contrôle par mois.', g: 'Il donne les chiffres à regarder, la formule pour Data Studio et les questions à poser.',
    d: <ul className="fv-7"><li><Logo n="chatgpt" t={40} /><b>Mentions et clics</b><span>ChatGPT</span></li><li><Logo n="analytics" t={40} /><b>Visites venues des IA</b><span>Google Analytics</span></li><li><Logo n="datastudio" t={40} /><b>Chaque IA séparée</b><span>Data Studio</span></li></ul>,
  },
]

/** Sept grandes cartes : la suivante glisse sur la précédente. */
export default function SeptEtapes() {
  return (
    <ol className="fd">
      {E.map((e, i) => (
        <li key={e.t} style={{ '--i': i } as React.CSSProperties}>
          <div className="fd-t"><span>{i + 1}</span><h3>{e.t}</h3><dl><div><dt>Vous</dt><dd>{e.v}</dd></div><div><dt>Le guide</dt><dd>{e.g}</dd></div></dl></div>
          <div className="fd-v">{e.d}</div>
        </li>
      ))}
    </ol>
  )
}
