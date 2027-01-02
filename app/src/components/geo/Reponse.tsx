'use client'
/* eslint-disable @next/next/no-img-element -- petit logo SVG */
import { useEffect, useRef } from 'react'
import './reponse.css'

// Sur téléphone : l'exemple prend la forme d'une conversation, la réponse change avec ou sans GEO.
export default function Reponse({ avec, question, raison, autre, choisir }: { avec: boolean; question: string; raison: string; autre: string; choisir: (x: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const touche = useRef(false)
  const passer = useRef(choisir)
  useEffect(() => { passer.current = choisir })

  // La réponse bascule une seule fois, quand le bloc est vraiment à l'écran.
  useEffect(() => {
    const e = ref.current
    if (!e) return
    let attente: ReturnType<typeof setTimeout> | undefined
    const o = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) { clearTimeout(attente); return }
      attente = setTimeout(() => { if (!touche.current) passer.current(true); o.disconnect() }, 1800)
    }, { threshold: 0.7 })
    o.observe(e)
    return () => { o.disconnect(); clearTimeout(attente) }
  }, [])

  const voir = (x: boolean) => { touche.current = true; choisir(x) }

  return (
    <div className="mrep" ref={ref}>
      <div className="mrep-tete"><img src="/images/geo/chatgpt.svg" alt="" /><strong>ChatGPT</strong><span>Exemple</span></div>
      <div className="mrep-choix" role="group" aria-label="Comparer la réponse" data-avec={avec}>
        <button type="button" aria-pressed={!avec} onClick={() => voir(false)}>Sans GEO</button>
        <button type="button" aria-pressed={avec} onClick={() => voir(true)}>Avec GEO</button>
      </div>
      <p className="mrep-q">{question}</p>
      <div className="mrep-r" aria-live="polite">
        <div className="mrep-vue" data-on={!avec} aria-hidden={avec}>
          <p>Je vous conseille :</p>
          <div className="mrep-fiche"><strong>Un concurrent</strong><span>{autre}</span></div>
          <p className="mrep-absent">Votre entreprise n’est pas citée.</p>
        </div>
        <div className="mrep-vue" data-on={avec} aria-hidden={!avec}>
          <p>Je vous conseille :</p>
          <div className="mrep-fiche mrep-vous"><strong>Votre entreprise</strong><span>{raison}</span><em>votre-site.fr</em></div>
        </div>
      </div>
    </div>
  )
}
