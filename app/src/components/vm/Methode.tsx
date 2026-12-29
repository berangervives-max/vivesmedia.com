'use client'
/* eslint-disable @next/next/no-img-element -- petit logo SVG */
import { useEffect, useRef, useState } from 'react'
import { PROJETS } from './projets'
import { Capture, Navigateur } from './Ecrans'

export type Etape = { titre: string; texte: string; duree?: string; scene: 'brief' | 'plan' | 'maquette' | 'code' | 'ligne' }

const p = PROJETS[0]

/** Une seule page, qui se construit étape après étape. PC : la scène reste fixe et les étapes défilent. Téléphone : on fait glisser les étapes sous la scène. */
export default function Methode({ etapes }: { etapes: Etape[] }) {
  const [n, setN] = useState(0)
  const liste = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const ol = liste.current
    if (!ol) return
    const items = [...ol.children] as HTMLElement[]
    const mobile = window.matchMedia('(max-width: 900px)')
    let io: IntersectionObserver
    const brancher = () => {
      io?.disconnect()
      io = new IntersectionObserver(
        es => es.forEach(e => { if (e.isIntersecting) setN(items.indexOf(e.target as HTMLElement)) }),
        mobile.matches ? { root: ol, threshold: 0.6 } : { rootMargin: '-45% 0px -45% 0px' },
      )
      items.forEach(i => io.observe(i))
    }
    brancher()
    mobile.addEventListener('change', brancher)
    return () => { io.disconnect(); mobile.removeEventListener('change', brancher) }
  }, [])

  const aller = (i: number) => {
    const ol = liste.current
    const el = ol?.children[i] as HTMLElement | undefined
    if (!ol || !el) return
    if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: el.offsetLeft - 20, behavior: 'smooth' })
    else el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  const s = etapes[n].scene
  return (
    <div className="vm-meth">
      <div className="vm-meth-s" data-s={s}>
        <Navigateur url={s === 'ligne' ? p.url : s === 'code' ? 'lien de prévisualisation' : 'projet en préparation'}>
          <Capture src={p.desktop} alt="La page d’accueil de Vives Reports, de la première idée à la mise en ligne" sizes="(max-width: 900px) 92vw, 55vw" />
          <div className="vm-m-fil"><Capture src={p.desktop} alt="" sizes="(max-width: 900px) 92vw, 55vw" /><i /><img src="/images/vm/outils/figma.svg" alt="" width={64} height={64} /></div>
          <i className="vm-m-trait" />
          <svg className="vm-m-plan" viewBox="0 0 1440 900" aria-hidden="true">
            <rect width="1440" height="900" fill="#f1f2f4" />
            <path d="M720 250V400M240 480V400H1200V480M720 400V480" stroke="#101114" strokeWidth="6" fill="none" />
            <rect x="540" y="130" width="360" height="130" rx="14" fill="#141414" /><text x="720" y="212" textAnchor="middle" fill="#fff">Accueil</text>
            {['Visites', 'Rome', 'Réserver'].map((t, i) => <g key={t}><rect x={80 + i * 480} y="480" width="320" height="230" rx="14" fill="#fff" stroke="#101114" strokeWidth="6" /><text x={240 + i * 480} y="612" textAnchor="middle">{t}</text></g>)}
          </svg>
          <div className="vm-m-brief">
            <p>Qui vient sur le site&nbsp;?</p><p>Que doit faire le visiteur&nbsp;?</p><p>Pourquoi vous choisir&nbsp;?</p>
          </div>
        </Navigateur>
        <div className="vm-m-note vm-m-ok" aria-hidden="true">Maquette validée</div>
        <div className="vm-m-note vm-m-dem" aria-hidden="true"><b>Nouvelle demande</b>reçue par email</div>
      </div>
      <ol className="vm-meth-l" ref={liste}>
        {etapes.map((e, i) => (
          <li key={e.titre} data-on={i === n}>
            <h3>{e.titre}</h3>
            {e.duree && <p className="vm-duree">{e.duree}</p>}
            <p>{e.texte}</p>
          </li>
        ))}
      </ol>
      <div className="vm-pts">{etapes.map((e, i) => <button key={e.titre} type="button" aria-label={`Étape ${i + 1} : ${e.titre}`} aria-current={i === n} onClick={() => aller(i)} />)}</div>
    </div>
  )
}
