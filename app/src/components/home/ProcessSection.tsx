import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Methode, { type Etape } from '@/components/vm/Methode'

const ETAPES: Etape[] = [
  { scene: 'brief', titre: 'On parle de vos clients', duree: '1 à 2 jours', texte: 'Un échange sur votre activité, vos objectifs et vos concurrents. Je cherche ce qui fera choisir votre entreprise plutôt qu’une autre.' },
  { scene: 'maquette', titre: 'Vous validez la maquette', duree: '3 à 5 jours', texte: 'Je dessine chaque page dans Figma. Rien n’est développé tant que vous n’avez pas donné votre accord.' },
  { scene: 'code', titre: 'Je construis le site', duree: '5 à 10 jours', texte: 'Développement, animations, vitesse et référencement. Vous suivez l’avancée sur un lien de prévisualisation.' },
  { scene: 'ligne', titre: 'Le site est en ligne', duree: '1 à 2 jours', texte: 'Mise en ligne sur votre domaine, statistiques branchées et prise en main avec vous. Je reste disponible 30 jours après.' },
]

export default function ProcessSection() {
  return (
    <section className="vm-s">
      <div className="vm-w">
        <div className="vm-tete">
          <h2>Votre site, de la première idée à la mise en ligne</h2>
          <p>Comptez environ trois semaines pour un site vitrine, selon la vitesse à laquelle vous m’envoyez vos textes et vos photos. <Link href="/methode" className="vm-lien">Ma méthode en détail <ArrowRight aria-hidden /></Link></p>
        </div>
        <Methode etapes={ETAPES} />
      </div>
    </section>
  )
}
