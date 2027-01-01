import type { Metadata } from 'next'
import Accueil from '@/components/geo/Accueil'
import { prixSites } from '@/components/geo/prix'
import { QUESTIONS } from '@/components/geo/questions'
import { getOffres } from '@/components/vm/offres'
import JsonLd from '@/components/seo/JsonLd'
import { faqSchema } from '@/lib/schema'

export const revalidate = 3600

export const metadata: Metadata = {
  title: { absolute: 'GEO et création de site internet à Avignon | Vives Media' },
  description: 'Soyez trouvé sur ChatGPT, Gemini et Google : suivi GEO à 490 €/mois, site internet dès 1 800 €, audits. Test de visibilité gratuit, réponse sous 24 h ouvrées.',
  alternates: { canonical: 'https://vivesmedia.com/' },
}

export default async function HomePage() {
  return (
    <>
      <JsonLd data={faqSchema(QUESTIONS)} />
      <Accueil prix={prixSites(await getOffres())} />
    </>
  )
}
