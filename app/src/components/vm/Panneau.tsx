import Image from 'next/image'
import Link from 'next/link'

// Projets dont on a les deux écrans en haute définition : ils s’ouvrent en pleine largeur, sur leur propre couleur.
export const VUES: Record<string, { fond: string; pc: string; mobile: string }> = {
  'vives-reports': { fond: '#16211f', pc: 'vives-reports', mobile: 'vives-reports-mobile' },
  'yannis-amielh': { fond: '#211615', pc: 'yannis', mobile: 'yannis-mobile' },
  'marine-caro': { fond: '#171c26', pc: 'marine', mobile: 'marine-mobile' },
  cadence: { fond: '#141414', pc: 'cadence', mobile: 'cadence-mobile' },
  'sesame-informatique': { fond: '#0c2230', pc: 'sesame', mobile: 'sesame-mobile' },
  stoop: { fond: '#1f1a15', pc: 'stoop', mobile: 'stoop-mobile' },
}
export default function Panneau({ p, statut }: { p: { name: string; href: string; secteur: string }; statut?: string }) {
  const v = VUES[p.href.split('/').pop()!]
  return (
    <Link href={p.href} className="pa" style={{ background: v.fond }}>
      <div className="pa-t"><h3>{p.name}</h3><p>{p.secteur}{statut && <span>{statut}</span>}</p></div>
      <span className="pa-v">
        <span><Image quality={90} src={`/images/vm/ecrans/${v.pc}.webp`} alt={`Le site ${p.name} sur ordinateur`} width={1440} height={900} sizes="(max-width: 900px) 90vw, 50vw" /></span>
        <span><Image quality={90} src={`/images/vm/ecrans/${v.mobile}.webp`} alt={`Le site ${p.name} sur téléphone`} width={900} height={1948} sizes="(max-width: 900px) 40vw, 14vw" /></span>
      </span>
    </Link>
  )
}

/** Les deux sites livrés, pour les pages locales. */
export function SitesLivres() {
  return (
    <section className="vm-s vm-rea"><div className="vm-w">
      <h2>Deux sites livrés</h2>
      <div className="vm-rea-g">
        <Panneau p={{ name: 'Vives Reports', href: '/realisations/vives-reports', secteur: 'Guide touristique à Rome' }} />
        <Panneau p={{ name: 'Yannis Amielh', href: '/realisations/yannis-amielh', secteur: 'Mannequin' }} />
      </div>
    </div></section>
  )
}
