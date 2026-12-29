import type { Metadata } from 'next'
import { Ouverture } from '@/components/vm/Blocs'
import Maintenance from '@/components/vm/Maintenance'
import Besoins from '@/components/home/Besoins'
import CtaSection from '@/components/home/CtaSection'

export const metadata: Metadata = {
  title: 'Services : diagnostic, sites, référencement et suivi des demandes',
  description: 'Diagnostic à 490 €, site vitrine dès 1 800 €, reprise de 10 pages à 1 490 €, parcours email, tableau de bord. Chaque prix est affiché.',
  alternates: { canonical: 'https://vivesmedia.com/services' },
}

export default function ServicesPage() {
  return (
    <>
      <Ouverture titre="Un seul interlocuteur, du diagnostic au suivi" texte="Choisissez votre besoin. Chaque offre dit ce qu’elle comprend, ce qu’elle ne comprend pas et son prix." />
      <Besoins sansTitre />
      <Maintenance />
      <CtaSection />
    </>
  )
}
