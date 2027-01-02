import Chemin from '@/components/vm/Chemin'
import type { Metadata } from 'next'
import { Ouverture } from '@/components/vm/Blocs'
import Methode, { type Etape } from '@/components/vm/Methode'
import CtaSection from '@/components/home/CtaSection'

export const metadata: Metadata = {
  title: 'Méthode de création de site, du premier appel à la mise en ligne',
  description: 'Cinq étapes pour créer votre site : échange sur vos clients, plan, maquette validée, développement, mise en ligne et mesure. Vous validez avant chaque étape.',
  alternates: { canonical: 'https://vivesmedia.com/methode' },
}

const ETAPES: Etape[] = [
  { scene: 'brief', titre: 'On parle de vos clients', texte: 'Avant le design, je veux savoir qui vient sur votre site et pourquoi. On regarde aussi vos concurrents et ce qui vous distingue vraiment.' },
  { scene: 'plan', titre: 'On dessine le plan', texte: 'Le nombre de pages, le chemin jusqu’à la demande de devis, les objectifs et les limites du projet sont écrits et validés par vous.' },
  { scene: 'maquette', titre: 'Vous validez la maquette', texte: 'Vous voyez chaque page dans Figma, sur ordinateur et sur téléphone. Le développement commence après votre accord.' },
  { scene: 'code', titre: 'Je construis le site', texte: 'Je traite d’abord ce qui compte le plus pour vos clients. Vous suivez l’avancée sur un lien de prévisualisation.' },
  { scene: 'ligne', titre: 'On met en ligne et on mesure', texte: 'Les statistiques sont branchées dès le premier jour. On regarde ce que font les visiteurs, puis je corrige ce qui les bloque.' },
]

export default function MethodePage() {
  return (
    <>
      <Ouverture titre="Regardez votre site se construire" texte="Cinq étapes, et votre accord avant chacune d’elles. Rien n’avance sans que vous l’ayez vu." />
      <section className="vm-s vm-noir me"><div className="vm-w"><h2 className="sr-only">Les cinq étapes</h2><Methode etapes={ETAPES} /></div></section>
      <Chemin titre="Ce que je peux construire avec vous" />
      <CtaSection sansPhoto />
    </>
  )
}
