'use client'
import { useEffect, useRef } from 'react'

const borne = (n: number) => Math.min(1, Math.max(0, n))

/** Chaque écran reste en place pendant que le suivant glisse par-dessus.
 *  Le défilement reste celui du navigateur : seuls les objets à l’intérieur suivent la progression, lissée.
 *  --p : avance totale, --e : arrivée de l’écran (0 à 1), --x : recouvrement par le suivant (0 à 1). */
export default function Pile({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const reperes = [...el.querySelectorAll<HTMLElement>('[data-repere]')]
    const ecrans = reperes.map(r => r.nextElementSibling as HTMLElement)
    const vu = reperes.map(() => -1), av = reperes.map(() => -1)
    let id = 0
    const cible = (n: number) => borne(1 - reperes[n].getBoundingClientRect().top / window.innerHeight)
    const boucle = () => {
      id = 0
      let bouge = false
      reperes.forEach((_, n) => {
        // Avance continue, même pendant que l’écran est posé : les colonnes ne s’arrêtent jamais.
        const p = borne((window.innerHeight - reperes[n].getBoundingClientRect().top) / (window.innerHeight * 2.35))
        const w = av[n] < 0 || Math.abs(p - av[n]) < 0.0004 ? p : av[n] + (p - av[n]) * 0.16
        if (w !== av[n]) { av[n] = w; bouge = true; ecrans[n].style.setProperty('--p', w.toFixed(4)) }
        const c = cible(n)
        const v = vu[n] < 0 || Math.abs(c - vu[n]) < 0.0008 ? c : vu[n] + (c - vu[n]) * 0.2
        if (v === vu[n]) return
        vu[n] = v
        bouge = true
        ecrans[n].style.setProperty('--e', v.toFixed(4))
        if (v > 0.45) ecrans[n].dataset.on = '1'
        if (n) ecrans[n - 1].style.setProperty('--x', v.toFixed(4))
      })
      if (bouge) id = requestAnimationFrame(boucle)
    }
    const go = () => { if (!id) id = requestAnimationFrame(boucle) }
    boucle()
    el.dataset.pret = '1'
    window.addEventListener('scroll', go, { passive: true })
    window.addEventListener('resize', go)
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', go); window.removeEventListener('resize', go) }
  }, [])
  return <div className="pile" ref={ref}>{children}</div>
}
