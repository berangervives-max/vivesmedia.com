'use client'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { openBooking } from '@/lib/booking'

export default function CtaSection({ sansPhoto = false, titre = 'Parlons de votre site' }: { sansPhoto?: boolean; titre?: string }) {
  return (
    <section className={`fi ${sansPhoto ? 'fi-s' : ''}`}>
      <div className="vm-w">
        <h2>{titre}</h2>
        <div className="fi-t">
          <p>Trente minutes au téléphone ou un formulaire de deux minutes. Vous recevez un devis gratuit sous 24&nbsp;h.</p>
          <div className="vm-cta">
            <Link href="/contact" className="vm-btn">Demander un devis <ArrowRight aria-hidden /></Link>
            <button type="button" onClick={openBooking} className="vm-btn vm-btn-l">Réserver un appel</button>
          </div>
        </div>
        {!sansPhoto && <figure className="fi-p"><span><Image quality={90} src="/images/vm/beranger.webp" alt="Portrait de Béranger Vivès" width={1000} height={1250} sizes="(max-width: 900px) 100vw, 32vw" /></span><figcaption><b>Béranger Vivès</b>C’est moi qui vous réponds.</figcaption></figure>}
      </div>
    </section>
  )
}
