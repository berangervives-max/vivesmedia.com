import type { Metadata } from 'next'
import Ouverture from '@/components/home/Ouverture'
import Projets from '@/components/home/Projets'
import Resultats from '@/components/home/Resultats'
import Pile from '@/components/home/Pile'
import Besoins from '@/components/home/Besoins'
import FaqSection from '@/components/home/FaqSection'
import CtaSection from '@/components/home/CtaSection'
import { getOffres } from '@/components/vm/offres'

export const revalidate = 3600

export const metadata: Metadata = {
  title: { absolute: 'Création de site internet à Avignon, sur mesure | Vives Media' },
  description: 'Site vitrine dès 1 800 €, catalogue ou boutique en ligne : je conçois et développe votre site sur mesure à Avignon et partout en France. Devis gratuit sous 24 h.',
  alternates: { canonical: 'https://vivesmedia.com/' },
}

export default async function HomePage() {
  const offres = await getOffres()
  return (
    <>
      <Pile>
        <Ouverture />
      </Pile>
      <Besoins offres={offres} />
      <Pile>
        <Resultats />
      </Pile>
      <Projets />
      <FaqSection />
      <CtaSection />
    </>
  )
}
