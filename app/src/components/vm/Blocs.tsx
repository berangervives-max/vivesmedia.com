import { net } from './texte'

/** Bandeau d’ouverture commun à toutes les pages intérieures. */
export function Ouverture({ titre, texte, children, visuel, sombre, famille }: { titre: React.ReactNode; texte?: React.ReactNode; children?: React.ReactNode; visuel?: React.ReactNode; sombre?: boolean; famille?: 'site' | 'vu' | 'temps' }) {
  return (
    <header className={`vm-ouv ${visuel ? 'vm-ouv-v' : ''} ${sombre || famille === 'site' ? 'vm-noir' : ''} ${famille ? `ou-${famille}` : ''}`}>
      <div className="vm-w">
        <div><h1>{titre}</h1>{texte && <p>{texte}</p>}{children}</div>
        {visuel}
      </div>
    </header>
  )
}

export function Questions({ titre, items, gris = true }: { titre: string; items: { q: string; a: string }[]; gris?: boolean }) {
  return (
    <section className={`vm-s ${gris ? 'vm-gris' : ''}`}>
      <div className="vm-w vm-faq">
        <h2>{titre}</h2>
        <div>{items.map(f => <details key={f.q} name="faq"><summary>{net(f.q)}<i aria-hidden="true" /></summary><p>{net(f.a)}</p></details>)}</div>
      </div>
    </section>
  )
}

/** Étapes posées sur un trait qui se remplit au défilement. */
export function Etapes({ items }: { items: { title: string; desc: string }[] }) {
  return <ol className="vm-pas">{items.map(e => <li key={e.title}><h3>{net(e.title)}</h3><p>{net(e.desc)}</p></li>)}</ol>
}
