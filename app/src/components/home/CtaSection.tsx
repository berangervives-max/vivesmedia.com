'use client'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { openBooking } from '@/lib/booking'

export default function CtaSection() {
  return (
    <section className="vm-fin">
      <div className="vm-w">
        <h2>Parlons de votre site</h2>
        <p>Trente minutes au téléphone ou un formulaire de deux minutes. Vous recevez un devis gratuit sous 24&nbsp;h.</p>
        <div className="vm-cta">
          <Link href="/contact" className="vm-btn">Demander un devis <ArrowRight aria-hidden /></Link>
          <button type="button" onClick={openBooking} className="vm-btn vm-btn-l">Réserver un appel</button>
        </div>
      </div>
    </section>
  )
}
