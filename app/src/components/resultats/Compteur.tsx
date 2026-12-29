'use client'
import { useEffect, useRef } from 'react'

const fr = new Intl.NumberFormat('fr-FR')
/** Le chiffre monte une fois, à son arrivée. Le HTML porte toujours la vraie valeur. */
export default function Compteur({ n, avant = '', apres = '' }: { n: number; avant?: string; apres?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let id = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const pas = (t: number) => {
        const q = Math.min(1, Math.max(0, (t - t0) / 1500))
        el.textContent = fr.format(Math.round(n * (1 - Math.pow(1 - q, 4))))
        if (q < 1) id = requestAnimationFrame(pas)
      }
      id = requestAnimationFrame(pas)
    }, { threshold: 0.6 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(id); el.textContent = fr.format(n) }
  }, [n])
  return <span className="cpt">{avant}<span ref={ref}>{fr.format(n)}</span>{apres}</span>
}
