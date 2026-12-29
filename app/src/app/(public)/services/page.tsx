import type { Metadata } from 'next'
import { Ouverture } from '@/components/vm/Blocs'
import Maintenance from '@/components/vm/Maintenance'
import ServicesSection from '@/components/home/ServicesSection'
import CtaSection from '@/components/home/CtaSection'

export const metadata: Metadata = {
  title: 'Services : sites, référencement et automatisation',
  description: 'Site e-commerce dès 3 840€, vitrine dès 1 800€, SEO 274€/mois, formation IA, vidéo IA, visibilité IA. Devis gratuit sous 24h.',
  alternates: { canonical: 'https://vivesmedia.com/services' },
}

export default function ServicesPage() {
  return (
    <>
      <Ouverture titre="Neuf services, un seul interlocuteur" texte="Le site d’abord, puis ce qui le fait connaître et ce qui vous fait gagner du temps. Chaque prix est affiché." />
      <ServicesSection sansTitre />
      <Maintenance />
      <CtaSection />
    </>
  )
}
