'use client'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { track } from '@/lib/analytics'
import { openBooking } from '@/lib/booking'
import Bandeau from './Bandeau'

const E = '/images/vm/ecrans/'

export default function Ouverture() {
  return (
    <>
      <i data-repere aria-hidden="true" />
      <Bandeau>
        <div className="he-g">
          <div className="he-t">
            <h1>
              <span className="vm-l"><span>Un site qui</span></span>{' '}
              <span className="vm-l"><span>vous amène</span></span>{' '}
              <span className="vm-l"><span>des clients.</span></span>
            </h1>
            <p>Je crée des sites sur mesure à Avignon et partout en France. À partir de 1&nbsp;800&nbsp;€.</p>
            <div className="vm-cta">
              <Link href="/contact" className="vm-btn" onClick={() => track('cta_clicked', { location: 'hero', label: 'Demander un devis', destination: '/contact' })}>Demander un devis <ArrowRight aria-hidden /></Link>
              <button type="button" className="vm-btn vm-btn-l" onClick={() => { track('cta_clicked', { location: 'hero', label: 'Réserver un appel', destination: 'booking_modal' }); openBooking() }}>Réserver un appel</button>
            </div>
          </div>
          <div className="he-a"><div className="he-o">
            <div className="ap-pc"><div aria-hidden="true"><i /><i /><i /><span>vivesreports.com</span></div><Image quality={90} src={`${E}vives-reports.webp`} alt="Le site Vives Reports sur ordinateur" width={1440} height={900} sizes="55vw" priority /></div>
            <div className="ap-m"><Image quality={90} src={`${E}vives-reports-mobile.webp`} alt="Le site Vives Reports sur téléphone" width={900} height={1948} sizes="(max-width: 900px) 75vw, 16vw" priority /></div>
          </div></div>
        </div>
      </Bandeau>
    </>
  )
}
