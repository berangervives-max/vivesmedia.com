/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import { Check, Database } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'

const O = '/images/vm/outils/'
const COL = 61, TOTAL = 305, PAS = 10
// 10 pages retenues, réparties de façon fixe dans la grille
const CHOISIES = Array.from({ length: 10 }, (_, i) => (i * 29 + ((i * i * 7) % 11) + 8) % TOTAL)
const place = (i: number) => [(i % COL) * PAS + 5, Math.floor(i / COL) * PAS + 5]
const TRAME = Array.from({ length: TOTAL }, (_, i) => i).filter(i => !CHOISIES.includes(i)).map(i => { const [x, y] = place(i); return `M${x - 1.6} ${y - 1.6}h3.2v3.2h-3.2z` }).join('')

/** Un point par page passée en revue ; les 10 retenues ressortent. */
export function Pages() {
  return (
    <Arrivee className="r-pa">
      <svg viewBox={`0 0 ${COL * PAS} ${Math.ceil(TOTAL / COL) * PAS}`} role="img" aria-label="Exemple : toutes les pages passées en revue, 10 réécrites">
        <path d={TRAME} />
        {CHOISIES.map((c, i) => { const [x, y] = place(c); return <rect key={c} x={x - 4} y={y - 4} width="8" height="8" rx="1.5" style={{ animationDelay: `${1 + i * 0.035}s` }} /> })}
      </svg>
      <p aria-hidden="true"><span>Exemple : toutes vos pages passées en revue</span><span><i />10 réécrites</span></p>
    </Arrivee>
  )
}

const SOURCES = [['Analytics', 'analytics'], ['Search Console', 'search-console'], ['Votre CRM', '']]
/** Trois sources, un seul rapport, une question par page. */
export function Rapport() {
  return (
    <Arrivee className="r-bi">
      <ul>{SOURCES.map(([n, f]) => <li key={n}>{f ? <img src={`${O}${f}.svg`} alt="" width={26} height={26} /> : <Database aria-hidden />}{n}</li>)}</ul>
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">{[70, 200, 330].map((x, i) => <g key={x}><path d={`M${x} 0C${x} 38 200 22 200 60`} /><path className="r-bi-f" pathLength={1} d={`M${x} 0C${x} 38 200 22 200 60`} style={{ animationDelay: `${0.5 + i * 0.12}s, ${1.8 + i * 0.35}s` }} /></g>)}</svg>
      <div>
        <p><img src={`${O}powerbi.svg`} alt="" width={26} height={26} /><b>Power BI</b><span>Mis à jour chaque matin</span></p>
        <ol>{['D’où viennent les demandes ?', 'Quelles pages font agir ?', 'Les devis sont-ils relancés ?'].map(q => <li key={q}>{q}</li>)}</ol>
      </div>
    </Arrivee>
  )
}

/** Une question, le connecteur, une réponse vérifiable. */
export function Connecteur() {
  return (
    <Arrivee className="r-co">
      <p className="r-co-q">Quel modèle convient à mon projet, et où l’acheter ?</p>
      <div className="r-co-l">
        <span><img src={`${O}lechat.svg`} alt="" width={24} height={24} />Le Chat</span>
        <i aria-hidden="true" />
        <b>Connecteur</b>
        <i aria-hidden="true" />
        <span>Données de la marque</span>
      </div>
      <div className="r-co-r">
        <p>Voici le modèle adapté, sa fiche et le point de vente le plus proche.</p>
        <small><Check aria-hidden />Source : site officiel de la marque</small>
      </div>
    </Arrivee>
  )
}
