'use client'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { openBooking } from '@/lib/booking'

export default function CtaSection({ sansPhoto = false }: { sansPhoto?: boolean }) {
  return (
    <section className={`fi ${sansPhoto ? 'fi-s' : ''}`}>
      <div className="vm-w">
        <h2>Parlons de votre site</h2>
        <div className="fi-t">
          <p>Trente minutes au téléphone ou un formulaire de deux minutes. Vous recevez un devis gratuit sous 24&nbsp;h.</p>
          <div className="vm-cta">
            <Link href="/contact" className="vm-btn">Demander un devis <ArrowRight aria-hidden /></Link>
            <button type="button" onClick={openBooking} className="vm-btn vm-btn-l">Réserver un appel</button>
          </div>
        </div>
        {!sansPhoto && <div className="fi-p"><Image src="/images/vm/portrait.webp" alt="Béranger Vivès" width={1107} height={1200} sizes="(max-width: 900px) 100vw, 45vw" /></div>}
      </div>
    </section>
  )
}
