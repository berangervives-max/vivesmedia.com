'use client'
/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import Arrivee from './Arrivee'
import './chemin.css'
import { BRANCHES } from './branches'

/** Le plan des offres en trois branches. `ici` : adresse de la page ouverte, marquée dans sa branche. */
export default function Chemin({ ici, titre = 'Du site à la visibilité' }: { ici?: string; titre?: string }) {
  // La branche allumée tourne seule tant que le visiteur n'a pas pris la main (survol, toucher, clavier).
  const [actif, setActif] = useState<number | null>(null)
  const pris = useRef(false)
  const liste = useRef<HTMLOListElement>(null)
  const choisir = (i: number) => { pris.current = true; setActif(i) }
  useEffect(() => {
    const el = liste.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let t: ReturnType<typeof setInterval> | undefined
    const o = new IntersectionObserver(([e]) => {
      clearInterval(t)
      if (e.isIntersecting) t = setInterval(() => { if (!pris.current) setActif(a => a === null ? 0 : (a + 1) % BRANCHES.length) }, 2400)
    }, { threshold: 0.3 })
    o.observe(el)
    return () => { o.disconnect(); clearInterval(t) }
  }, [])
  return (
    <section className="ch" aria-label="Les offres et leur ordre">
      <div className="vm-w">
        <h2>{titre}</h2>
        <Arrivee className="ch-a" seuil={0.15}>
          <Link href="/services/diagnostic" className="ch-depart" aria-current={ici === '/services/diagnostic' ? 'page' : undefined}><b>Définir vos priorités</b><span>L’audit de site <ArrowRight aria-hidden /></span></Link>
          <ol ref={liste}>
            {BRANCHES.map((b, i) => (
              <li key={b.nom} data-on={actif === i || undefined} onPointerEnter={() => choisir(i)} onClick={() => choisir(i)} onFocus={() => choisir(i)} data-ici={b.liens.some(l => l.href === ici) || undefined}>
                <div className="ch-logos" aria-hidden="true">{b.logos.map(l => <img key={l} src={`/images/vm/outils/${l}.svg`} alt="" width={28} height={28} />)}</div>
                <h3>{b.nom}</h3>
                <p>{b.texte}</p>
                <ul>{b.liens.map(l => <li key={l.href}><Link href={l.href} aria-current={l.href === ici ? 'page' : undefined}>{l.nom}{l.href === ici ? <em>Vous êtes ici</em> : <ArrowRight aria-hidden />}</Link></li>)}</ul>
              </li>
            ))}
          </ol>
        </Arrivee>
        <p className="ch-x">Monter en compétence&nbsp;: <Link href="/services/formation-ia">La formation à l’IA</Link>. Tous les prix&nbsp;: <Link href="/services">offres et prix</Link>.</p>
      </div>
    </section>
  )
}
