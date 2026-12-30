'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { track } from '@/lib/analytics'
import { openBooking } from '@/lib/booking'

export default function StickyMobileCta() {
  const pathname = usePathname()
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      // Elle s’efface devant les projets plein écran de l’accueil, qui ont leur propre bouton.
      const h = window.innerHeight
      const projet = [...document.querySelectorAll('.st-p')].some(e => { const r = e.getBoundingClientRect(); return r.top < h * 0.7 && r.bottom > h * 0.35 })
      // Elle s’efface aussi devant l’appel final, qui porte déjà les deux mêmes boutons.
      const fin = document.querySelector('.fi')
      setShow(window.scrollY > 600 && !projet && !(fin && fin.getBoundingClientRect().top < window.innerHeight * 0.6))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Inutile sur la page de contact (le formulaire y est déjà)
  if (pathname === '/contact' || pathname === '/merci') return null

  if (pathname === '/services/fiche-chatgpt') return (
    <div className="vm-barre" data-on={show} inert={!show} style={{ gridTemplateColumns: '1fr' }}>
      <a href="#offres" className="vm-btn">Guide à 49&nbsp;€ ou fiche faite à 290&nbsp;€</a>
    </div>
  )

  return (
    <div className="vm-barre" data-on={show} inert={!show}>
      <Link href="/contact" className="vm-btn" onClick={() => track('cta_clicked', { location: 'sticky_mobile', label: 'Devis gratuit', destination: '/contact' })}>Devis gratuit</Link>
      <button type="button" className="vm-btn vm-btn-l" onClick={() => { track('cta_clicked', { location: 'sticky_mobile', label: 'Réserver un appel', destination: 'booking_modal' }); openBooking() }}>Réserver un appel</button>
    </div>
  )
}
