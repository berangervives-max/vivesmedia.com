'use client'
/* eslint-disable @next/next/no-img-element -- petit logo SVG */
import { useCallback, useEffect, useRef, useState } from 'react'
import './reponse.css'

const ANNONCE = 'Pour votre jardin, je vous conseille :'
const MOTS = ANNONCE.split(' ')
// saisie : lettres tapées ; envoi : question partie ; points : l'IA réfléchit ; mots : mots reçus.
type Etape = { saisie: number; envoi: boolean; points: boolean; mots: number; fiche: boolean; suite: boolean }
const VIDE: Etape = { saisie: 0, envoi: false, points: false, mots: 0, fiche: false, suite: false }

// Sur téléphone : l'exemple se déroule comme une vraie conversation, sans GEO puis avec.
export default function Reponse({ question, raison, autre }: { question: string; raison: string; autre: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const tour = useRef(0)
  const [avec, setAvec] = useState(false)
  const [e, setE] = useState<Etape>(VIDE)

  const jouer = useCallback(async (modes: boolean[]) => {
    const moi = ++tour.current
    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
    // Rend faux dès qu'un autre échange a pris la main.
    const attendre = (ms: number) => new Promise<boolean>(ok => setTimeout(() => ok(tour.current === moi), calme ? 0 : ms))
    const maj = (x: Partial<Etape>) => setE(a => ({ ...a, ...x }))
    for (const [i, mode] of modes.entries()) {
      if (i && !(await attendre(2600))) return
      setAvec(mode); setE(VIDE)
      if (!(await attendre(350))) return
      for (let n = 1; n <= question.length; n++) { maj({ saisie: n }); if (!(await attendre(question[n - 1] === ' ' ? 60 : 28))) return }
      if (!(await attendre(320))) return
      maj({ envoi: true, saisie: 0 })
      if (!(await attendre(420))) return
      maj({ points: true })
      if (!(await attendre(1150))) return
      maj({ points: false })
      for (let n = 1; n <= MOTS.length; n++) { maj({ mots: n }); if (!(await attendre(90))) return }
      if (!(await attendre(220))) return
      maj({ fiche: true })
      if (!(await attendre(mode ? 1100 : 500))) return
      maj({ suite: true })
    }
  }, [question])

  // L'échange commence quand le bloc est à l'écran, et ne se joue tout seul qu'une fois.
  useEffect(() => {
    const el = ref.current
    if (!el || !matchMedia('(max-width:760px)').matches) return
    const o = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) return
      o.disconnect()
      if (!tour.current) jouer([false, true])
    }, { threshold: 0.45 })
    o.observe(el)
    return () => { o.disconnect(); tour.current++ }
  }, [jouer])

  const on = (x: boolean) => ({ 'data-on': x })

  return (
    <div className="mrep" ref={ref}>
      <div className="mrep-tete"><img src="/images/geo/chatgpt.svg" alt="" /><strong>ChatGPT</strong><span>Exemple</span></div>
      <div className="mrep-choix" role="group" aria-label="Comparer la réponse" data-avec={avec}>
        <button type="button" aria-pressed={!avec} onClick={() => jouer([false])}>Sans GEO</button>
        <button type="button" aria-pressed={avec} onClick={() => jouer([true])}>Avec GEO</button>
      </div>
      <p className="mrep-lu">{`${question} ${ANNONCE} ${avec ? `votre entreprise. ${raison}` : `un concurrent. Votre entreprise n’est pas citée.`}`}</p>
      <div className="mrep-fil" aria-hidden="true">
        <p className="mrep-q" {...on(e.envoi)}>{question}</p>
        <div className="mrep-r">
          <div className="mrep-points" {...on(e.points)}><i /><i /><i /></div>
          <p className="mrep-texte">{MOTS.map((m, i) => <span key={i} {...on(i < e.mots)}>{m} </span>)}</p>
          {avec
            ? <div className="mrep-fiche mrep-vous" {...on(e.fiche)}><strong>Votre entreprise</strong><span>{raison}</span><em>votre-site.fr</em></div>
            : <div className="mrep-fiche" {...on(e.fiche)}><strong>Un concurrent</strong><span>{autre}</span><em>concurrent.fr</em></div>}
        </div>
        {avec
          ? <p className="mrep-q mrep-merci" {...on(e.suite)}>Parfait, je les appelle.</p>
          : <p className="mrep-absent" {...on(e.suite)}>Votre entreprise n’est pas citée.</p>}
      </div>
      <div className="mrep-saisie" aria-hidden="true" data-plein={e.saisie > 0}>
        <span>{e.saisie ? <>{question.slice(0, e.saisie)}<i /></> : 'Posez une question'}</span>
        <b>↑</b>
      </div>
    </div>
  )
}
