/* eslint-disable @next/next/no-img-element -- petites images déjà au bon format */
import { Check } from 'lucide-react'

/** Une fiche d’entreprise telle qu’elle se remplit dans le guide. */
export default function Fiche({ nom, site, texte, themes, image, identite = true }: { nom: string; site: string; texte?: string; themes?: string[]; image?: boolean; identite?: boolean }) {
  const taille = `${Math.min(21, 172 / Math.max(nom.length, 6))}cqw`
  return (
    <div className="ff">
      <div className="ff-v">{image ? <img src="/images/vm/guide/couverture.webp" alt="" width={1200} height={400} /> : <i style={{ fontSize: taille }}>{nom}</i>}</div>
      <div className="ff-b">
        <div className="ff-l">{image ? <img src="/images/vm/guide/logo.webp" alt="" width={300} height={300} /> : nom.charAt(0).toUpperCase()}</div>
        <p className="ff-n">{nom}</p>
        <p className="ff-s">{site}</p>
        <ul><li><i><Check /></i>Domaine relié</li>{identite && <li><i><Check /></i>Identité</li>}</ul>
        {texte && <p className="ff-x">{texte}</p>}
        {themes && <p className="ff-g">{themes.map(t => <span key={t}>{t}</span>)}</p>}
      </div>
    </div>
  )
}
