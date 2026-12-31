import type { Metadata } from 'next'
import { getProjets } from '@/lib/projets-live'
import { Ouverture } from '@/components/vm/Blocs'
import CtaSection from '@/components/home/CtaSection'
import RealisationsBrowser, { type ProjectCard } from './RealisationsBrowser'

export const metadata: Metadata = {
  title: 'Réalisations : sites clients et concepts',
  description: 'Les sites que j’ai livrés et les concepts que j’ai imaginés, par métier : tourisme, mode, architecture, sport, transport, logiciel.',
  alternates: { canonical: 'https://vivesmedia.com/realisations' },
}

// Permet aux réalisations ajoutées depuis le back-office d’apparaître sans rebuild.
export const revalidate = 60

// Le métier, en clair, sous chaque projet.
const SECTEUR_PAR_SLUG: Record<string, string> = {
  'marine-caro': 'Architecture',
  'cadence': 'Studio de sport',
  'stoop': 'Transport et logistique',
  'sesame-informatique': 'Logiciel de gestion',
  'yannis-amielh': 'Mannequin',
  'vives-reports': 'Guide touristique à Rome',
  'paul-et-louis-sport': 'Club de padel',
  'ecoserre': 'Serres bioclimatiques',
}
export default async function RealisationsPage() {
  const projets: ProjectCard[] = (await getProjets()).map(r => ({
    name: r.name, href: `/realisations/${r.slug}`, img: r.heroImage, secteur: SECTEUR_PAR_SLUG[r.slug] ?? r.type,
  }))

  return (
    <>
      <Ouverture titre="Entrez dans les projets" texte="Des sites livrés à des clients, et des concepts imaginés pour montrer ce que je ferais dans votre métier." />
      <RealisationsBrowser projects={projets} />
      <CtaSection sansPhoto />
    </>
  )
}
