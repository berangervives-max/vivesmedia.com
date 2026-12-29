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
    const onScroll = () => setShow(window.scrollY > 600)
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
