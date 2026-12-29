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
      // Sur l’accueil, la barre attend la fin de la scène des projets pour ne rien recouvrir.
      const scene = document.querySelector<HTMLElement>('.sc')
      // Elle s’efface aussi devant l’appel final, qui porte déjà les deux mêmes boutons.
      const fin = document.querySelector('.fi')
      setShow(window.scrollY > (scene ? scene.offsetTop + scene.offsetHeight - 200 : 600) && !(fin && fin.getBoundingClientRect().top < window.innerHeight * 0.6))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Inutile sur la page de contact (le formulaire y est déjà)
  if (pathname === '/contact') return null

  return (
    <div className="vm-barre" data-on={show} inert={!show}>
      <Link href="/contact" className="vm-btn" onClick={() => track('cta_clicked', { location: 'sticky_mobile', label: 'Devis gratuit', destination: '/contact' })}>Devis gratuit</Link>
      <button type="button" className="vm-btn vm-btn-l" onClick={() => { track('cta_clicked', { location: 'sticky_mobile', label: 'Réserver un appel', destination: 'booking_modal' }); openBooking() }}>Réserver un appel</button>
    </div>
  )
}
