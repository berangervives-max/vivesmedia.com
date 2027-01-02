'use client'
/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import Link from 'next/link'
import { useEffect, useState } from 'react'
import './conversations.css'

// Exemples inventés pour montrer le principe : ni vrais clients, ni vraies réponses.
const SCENES = [
  { qui: 'Camille', quoi: 'cherche un paysagiste', ia: 'ChatGPT', logo: 'chatgpt', q: 'Quel paysagiste choisir près d’Avignon ?', r: 'qui dessine des jardins secs et affiche ses tarifs.' },
  { qui: 'Julien', quoi: 'compare des artisans', ia: 'Gemini', logo: 'gemini', q: 'Qui refait une terrasse en bois vers Montpellier ?', r: 'qui montre ses chantiers et répond sous 24 h.' },
  { qui: 'Sarah', quoi: 'prépare un achat', ia: 'Claude', logo: 'claude', q: 'Une boutique de savons artisanaux à Marseille ?', r: 'dont les fiches détaillent la composition et la livraison.' },
]
const MOIS = ['Une page travaillée', '20 questions posées aux IA', 'Un rapport clair']

export default function Conversations() {
  const [i, setI] = useState(0)
  const [fixe, setFixe] = useState(false)
  useEffect(() => {
    if (fixe || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI(x => (x + 1) % SCENES.length), 4200)
    return () => clearInterval(t)
  }, [fixe])
  const s = SCENES[i]
  return (
    <div className="cv">
      <div className="cv-qui" role="group" aria-label="Voir un autre exemple">
        {SCENES.map((x, n) => <button key={x.qui} type="button" aria-pressed={n === i} onClick={() => { setFixe(true); setI(n) }}><img src={`/images/vm/outils/${x.logo}.svg`} alt="" width={26} height={26} /><span>{x.ia}<small>{x.qui} {x.quoi}</small></span></button>)}
      </div>
      <div className="cv-f">
        <div className="cv-t"><strong>{s.qui} demande à {s.ia}</strong><em>Exemple</em></div>
        <div className="cv-c" key={i}>
          <p className="cv-q">{s.q}</p>
          <span className="cv-p" aria-hidden="true"><i /><i /><i /></span>
          <p className="cv-r">Je vous conseille <b>Votre entreprise</b>, {s.r}<small>Source : votre-site.fr</small></p>
        </div>
      </div>
      <ol className="cv-m" aria-label="Chaque mois">{MOIS.map((m, n) => <li key={m} data-on={n === i || undefined}>{m}</li>)}</ol>
      <p className="cv-g">Vous préférez le faire vous-même&nbsp;? <Link href="/services/guides">Les guides, dès 49&nbsp;€</Link></p>
    </div>
  )
}
