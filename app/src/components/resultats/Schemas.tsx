/* eslint-disable @next/next/no-img-element -- petits logos SVG */
import { Check } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'

const O = '/images/vm/outils/'
const COL = 61, TOTAL = 1451, PAS = 10
// 27 pages retenues, réparties de façon fixe dans la grille
const CHOISIES = Array.from({ length: 27 }, (_, i) => (i * 53 + ((i * i * 7) % 31) + 24) % TOTAL)
const place = (i: number) => [(i % COL) * PAS + 5, Math.floor(i / COL) * PAS + 5]
const TRAME = Array.from({ length: TOTAL }, (_, i) => i).filter(i => !CHOISIES.includes(i)).map(i => { const [x, y] = place(i); return `M${x - 1.6} ${y - 1.6}h3.2v3.2h-3.2z` }).join('')

/** Un point par page passée en revue ; les 27 réécrites ressortent. */
export function Pages() {
  return (
    <Arrivee className="r-pa">
      <svg viewBox={`0 0 ${COL * PAS} ${Math.ceil(TOTAL / COL) * PAS}`} role="img" aria-label="1 451 pages passées en revue, 27 réécrites">
        <path d={TRAME} />
        {CHOISIES.map((c, i) => { const [x, y] = place(c); return <rect key={c} x={x - 4} y={y - 4} width="8" height="8" rx="1.5" style={{ animationDelay: `${1 + i * 0.035}s` }} /> })}
      </svg>
      <p aria-hidden="true"><span>1 451 pages passées en revue</span><span><i />27 réécrites</span></p>
    </Arrivee>
  )
}

/** Décembre 2025 à côté de décembre 2026, à la même échelle. */
export function Barres() {
  const L = [['Formulaires reçus', 205, '+105 %'], ['Documents téléchargés', 212, '+112 %']] as const
  return (
    <Arrivee className="r-ba">
      {L.map(([t, v, p]) => (
        <div key={t}>
          <p><b>{t}</b><strong>{p}</strong></p>
          <span style={{ width: `${10000 / 212}%` }}><i /><small>2025</small></span>
          <span style={{ width: `${(v * 100) / 212}%` }}><i /><small>2026</small></span>
        </div>
      ))}
    </Arrivee>
  )
}

const SOURCES = [['HubSpot', 'hubspot'], ['Salesforce', 'salesforce'], ['Analytics', 'analytics'], ['Search Console', 'search-console']]
/** Quatre outils, un seul rapport, une question par page. */
export function Rapport() {
  return (
    <Arrivee className="r-bi">
      <ul>{SOURCES.map(([n, f]) => <li key={n}><img src={`${O}${f}.svg`} alt="" width={26} height={26} />{n}</li>)}</ul>
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">{[50, 150, 250, 350].map((x, i) => <g key={x}><path d={`M${x} 0C${x} 38 200 22 200 60`} /><path className="r-bi-f" pathLength={1} d={`M${x} 0C${x} 38 200 22 200 60`} style={{ animationDelay: `${0.5 + i * 0.12}s, ${1.8 + i * 0.35}s` }} /></g>)}</svg>
      <div>
        <p><img src={`${O}powerbi.svg`} alt="" width={26} height={26} /><b>Power BI</b><span>Mis à jour chaque matin</span></p>
        <ol>{['Quels emails font agir ?', 'Quel parcours fait revenir ?', 'Les commerciaux suivent-ils les demandes ?'].map(q => <li key={q}>{q}</li>)}</ol>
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
