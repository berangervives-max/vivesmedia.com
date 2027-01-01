import type { Metadata } from 'next'
import Offres from '@/components/geo/Offres'
import { prixSites } from '@/components/geo/prix'
import { getOffres } from '@/components/vm/offres'
import TrackView from '@/components/analytics/TrackView'

export const metadata: Metadata = {
  title: 'Offres et prix : GEO, sites internet et audits',
  description: 'Suivi GEO à 490 €/mois, site vitrine dès 1 800 €, boutique dès 3 840 €, audits à 490 €. Tous les prix sur une seule page, devis gratuit.',
  alternates: { canonical: 'https://vivesmedia.com/services' },
}

export const revalidate = 3600

export default async function ServicesPage() {
  return (
    <>
      <TrackView event="pricing_viewed" />
      <Offres prix={prixSites(await getOffres())} />
    </>
  )
}
