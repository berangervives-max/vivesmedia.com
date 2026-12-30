/* eslint-disable @next/next/no-img-element -- logo SVG */
import { Check } from 'lucide-react'

/** Une fiche d’entreprise telle qu’elle se remplit dans le guide. */
export default function Fiche({ nom, site, texte, themes }: { nom: string; site: string; texte?: string; themes?: string[] }) {
  return (
    <div className="ff">
      <p className="ff-c"><img src="/images/vm/outils/chatgpt.svg" alt="" width={20} height={20} />ChatGPT</p>
      <div className="ff-v"><i style={{ fontSize: `${Math.min(21, 172 / Math.max(nom.length, 6))}cqw` }}>{nom}</i></div>
      <div className="ff-b">
        <div className="ff-l">{nom.charAt(0).toUpperCase()}</div>
        <p className="ff-n">{nom}</p>
        <p className="ff-s">{site}</p>
        <ul><li><i><Check /></i>Domaine relié</li><li><i><Check /></i>Identité</li></ul>
        {texte && <p className="ff-x">{texte}</p>}
        {themes && <p className="ff-g">{themes.map(t => <span key={t}>{t}</span>)}</p>}
      </div>
    </div>
  )
}
