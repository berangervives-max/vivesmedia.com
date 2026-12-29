'use client'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'

const ETAPES = [
  { titre: 'On parle de vos clients', duree: '1 à 2 jours', poids: 2, texte: 'Votre activité, vos objectifs, vos concurrents : je cherche ce qui vous fera choisir.' },
  { titre: 'Vous validez la maquette', duree: '3 à 5 jours', poids: 5, texte: 'Je dessine chaque page. Rien n’est développé sans votre accord.' },
  { titre: 'Je construis le site', duree: '5 à 10 jours', poids: 10, texte: 'Développement, animations, vitesse et référencement. Vous suivez tout sur un lien.' },
  { titre: 'Le site est en ligne', duree: '1 à 2 jours', poids: 2, texte: 'Je vous apprends à vous en servir et je reste disponible 30 jours.' },
]

/** La durée réelle de chaque étape, sur une seule barre qui se remplit au défilement. */
export default function Delais() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let id = 0
    const lire = () => {
      id = 0
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      el.style.setProperty('--q', Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.12))).toFixed(4))
    }
    const go = () => { if (!id) id = requestAnimationFrame(lire) }
    lire()
    window.addEventListener('scroll', go, { passive: true })
    window.addEventListener('resize', go)
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', go); window.removeEventListener('resize', go) }
  }, [])
  return (
    <section className="de">
      <div className="vm-w">
        <div className="de-h">
          <h2>En ligne en trois semaines</h2>
          <p>C’est la durée habituelle d’un site vitrine, si vos textes et vos photos arrivent vite. <Link href="/methode" className="vm-lien">Ma méthode en détail <ArrowRight aria-hidden /></Link></p>
        </div>
        <div ref={ref} className="de-g">
          <div className="de-b" aria-hidden="true"><i />{ETAPES.map(e => <span key={e.titre} style={{ flexGrow: e.poids }} />)}</div>
          <ol>{ETAPES.map(e => <li key={e.titre}><p>{e.duree}</p><h3>{e.titre}</h3><p>{e.texte}</p></li>)}</ol>
        </div>
      </div>
    </section>
  )
}
