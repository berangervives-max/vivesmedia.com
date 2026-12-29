'use client'
import { useEffect, useRef } from 'react'

/** Marque un bloc comme vu à son arrivée (data-vu) : ses animations se jouent alors une seule fois. */
export default function Arrivee({ children, className, as: T = 'div', seuil = 0.35 }: { children: React.ReactNode; className?: string; as?: 'div' | 'article' | 'section' | 'ol'; seuil?: number }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.vu = '1'; io.disconnect() } }, { threshold: seuil })
    io.observe(el)
    return () => io.disconnect()
  }, [seuil])
  // @ts-expect-error la référence est la même quel que soit l’élément
  return <T ref={ref} className={className}>{children}</T>
}
