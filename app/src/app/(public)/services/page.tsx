import type { Metadata } from 'next'
import { Ouverture } from '@/components/vm/Blocs'
import Catalogue, { Commander } from '@/components/vm/Catalogue'
import { getOffres } from '@/components/vm/offres'
import { avecPrixDuJour, BESOINS } from '@/data/offres-data'
import CtaSection from '@/components/home/CtaSection'

export const metadata: Metadata = {
  title: 'Services : sites, référencement et automatisation, prix et délais',
  description: 'Diagnostic à 490 €, site vitrine dès 1 800 €, reprise de 10 pages à 1 490 €, parcours email, tableau de bord. Chaque prix est affiché.',
  alternates: { canonical: 'https://vivesmedia.com/services' },
}

export const revalidate = 3600

export default async function ServicesPage() {
  const besoins = avecPrixDuJour(BESOINS, await getOffres())
  return (
    <>
      <Ouverture titre="Quel est votre besoin ?" texte="Choisissez votre situation. Chaque offre affiche ce que vous recevez, son prix et son délai." />
      <Catalogue besoins={besoins} />
      <Commander />
      <CtaSection sansPhoto titre="Parlons de votre projet" />
    </>
  )
}
