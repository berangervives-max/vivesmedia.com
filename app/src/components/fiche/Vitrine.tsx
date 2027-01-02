'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import Fiche from '@/components/fiche/Fiche'
import { Logo } from '@/components/fiche/Logo'
import { Acheter } from '@/components/fiche/Site'

const Vue = ({ n, h }: { n: string; h: number }) => <Image src={`/images/vm/guides/${n}.webp`} alt="" width={920} height={h} sizes="(max-width: 900px) 86vw, 440px" className="gv-i" />

const GUIDES = [
  { offre: 'guide-fiche-google', logo: 'google', nom: 'Votre fiche Google, pilotée avec Gemini', cherche: 'Un client cherche votre métier près de chez lui.', points: ['Gemini relié à votre fiche, chaque changement confirmé par vous', 'Description, services et publication écrits depuis votre site', 'Le message pour demander un avis, sans enfreindre les règles'], vue: <Vue n="fiche-google" h={976} /> },
  { offre: 'guide-fiche-chatgpt', logo: 'chatgpt', nom: 'Votre fiche dans ChatGPT', cherche: 'Un client demande à ChatGPT s’il peut vous faire confiance.', points: ['Votre fiche retrouvée, ou demandée si elle n’existe pas', 'La ligne à poser sur votre domaine, prête à copier', 'Vos trois photos mises au bon format'], vue: <Fiche nom="Atelier Martin" site="ateliermartin.fr" texte="Cours de poterie pour débutants, en petit groupe. Terre, cuisson et émail compris." themes={['Cours de poterie', 'Lyon']} /> },
  { offre: 'guide-google-ads', logo: 'google', nom: 'Vos annonces Google Ads, préparées avec Gemini', cherche: 'Un client est prêt à acheter et compare trois résultats.', points: ['Le coût maximum d’un contact, calculé avant de payer', 'Titres, descriptions et mots-clés à la bonne longueur', 'Les réglages qui évitent les clics inutiles'], vue: <Vue n="campagne-google" h={744} /> },
  { offre: 'guide-publicite-chatgpt', logo: 'chatgpt', nom: 'Votre publicité dans ChatGPT', cherche: 'Un client demande une idée et lit la réponse jusqu’au bout.', points: ['Une vérification de votre activité avant toute dépense', 'Les situations où votre offre est utile, écrites pour vous', 'L’image carrée, l’adresse suivie et le code de mesure'], vue: <Vue n="campagne-chatgpt" h={788} /> },
]

/** Quatre guides à gauche, ce que voit le client à droite. L’écran suit le guide que l’on lit. */
export default function Vitrine() {
  const [actif, setActif] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActif(Number((e.target as HTMLElement).dataset.i)) }), { rootMargin: '-45% 0px -45% 0px' })
    ref.current?.querySelectorAll('article').forEach(a => io.observe(a))
    return () => io.disconnect()
  }, [])
  return (
    <div className="gv" ref={ref}>
      <div className="gv-l">
        {GUIDES.map((g, i) => (
          <article key={g.offre} id={g.offre} data-i={i} data-on={i === actif}>
            <div className="gv-m" aria-hidden="true">{g.vue}</div>
            <p className="gv-c">{g.cherche}</p>
            <h3><Logo n={g.logo} t={34} />{g.nom}</h3>
            <ul>{g.points.map(p => <li key={p}><Check aria-hidden />{p}</li>)}</ul>
            <div className="gv-a"><b>49&nbsp;€</b><div><Acheter offre={g.offre} prix={49}>Acheter ce guide</Acheter></div></div>
          </article>
        ))}
      </div>
      <div className="gv-s" aria-hidden="true"><div>{GUIDES.map((g, i) => <div key={g.offre} data-e={i === actif ? 'on' : i < actif ? 'avant' : 'apres'}>{g.vue}</div>)}</div></div>
    </div>
  )
}
