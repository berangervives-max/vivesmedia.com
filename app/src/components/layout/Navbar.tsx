'use client'
/* eslint-disable @next/next/no-img-element -- logo SVG, rien à optimiser */
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { openBooking } from '@/lib/booking'

const LIENS = [
  { label: 'Services', href: '/services' },
  { label: 'Tarifs', href: '/tarifs' },
  { label: 'Réalisations', href: '/realisations' },
  { label: 'Résultats', href: '/resultats' },
  { label: 'Méthode', href: '/methode' },
  { label: 'À propos', href: '/a-propos' },
  { label: 'Blog', href: '/blog' },
]

export default function Navbar() {
  const [ouvert, setOuvert] = useState(false)
  const chemin = usePathname()

  useEffect(() => {
    if (!ouvert) return
    const touche = (e: KeyboardEvent) => { if (e.key === 'Escape') setOuvert(false) }
    document.addEventListener('keydown', touche)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', touche); document.body.style.overflow = '' }
  }, [ouvert])

  return (
    <header className="vm-top" data-ouvert={ouvert}>
      <div className="vm-w vm-top-g">
        <Link href="/" className="vm-logo" aria-label="Vives Media, accueil" onClick={() => setOuvert(false)}><img src="/images/vm/logo-nuit.svg" alt="Vives Media" width={72} height={46} /></Link>
        <nav aria-label="Navigation principale" className="vm-top-l">
          {LIENS.map(l => <Link key={l.href} href={l.href} aria-current={chemin === l.href ? 'page' : undefined}>{l.label}</Link>)}
        </nav>
        <Link href="/contact" className="vm-btn vm-top-c" onClick={() => setOuvert(false)}>Devis gratuit</Link>
        <button type="button" className="vm-burger" aria-expanded={ouvert} aria-controls="vm-menu" aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOuvert(!ouvert)}><i /><i /></button>
      </div>
      <div className="vm-menu" id="vm-menu" inert={!ouvert}>
        <nav aria-label="Menu du site">
          {LIENS.map((l, i) => <Link key={l.href} href={l.href} style={{ '--i': i } as React.CSSProperties} aria-current={chemin === l.href ? 'page' : undefined} onClick={() => setOuvert(false)}>{l.label}</Link>)}
        </nav>
        <div>
          <Link href="/contact" className="vm-btn" onClick={() => setOuvert(false)}>Demander un devis <ArrowRight aria-hidden /></Link>
          <button type="button" className="vm-btn vm-btn-l" onClick={() => { setOuvert(false); openBooking() }}>Réserver un appel</button>
        </div>
      </div>
    </header>
  )
}
