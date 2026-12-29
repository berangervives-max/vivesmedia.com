'use client'
import Link from 'next/link'
import { useState } from 'react'
import { STATUT } from '@/components/vm/texte'

export type ProjectCard = { name: string; href: string; img: string; secteur: string }

const FILTRES = ['Tous', 'Site client', 'Concept'] as const
const NOMS = { Tous: 'Tous les projets', 'Site client': 'Sites clients', Concept: 'Concepts' }

/** Deux rythmes : les sites clients en grand, les autres projets en grille. */
export default function RealisationsBrowser({ projects }: { projects: ProjectCard[] }) {
  const [actif, setActif] = useState<(typeof FILTRES)[number]>('Tous')
  const statut = (p: ProjectCard) => STATUT[p.href.split('/').pop()!]
  const liste = actif === 'Tous' ? projects : projects.filter(p => statut(p) === actif)
  return (
    <section className="vm-s vm-rea">
      <div className="vm-w">
        <h2 className="sr-only">Les projets</h2>
        <div className="vm-filtres" role="group" aria-label="Filtrer les projets">
          {FILTRES.map(f => <button key={f} type="button" aria-pressed={f === actif} onClick={() => setActif(f)}>{NOMS[f]}</button>)}
        </div>
        <div className="vm-rea-g">
          {liste.map(p => (
            <Link key={p.href} href={p.href} data-grand={statut(p) === 'Site client'}>
              {/* eslint-disable-next-line @next/next/no-img-element -- images du back-office, domaines variables */}
              <span className="vm-rea-i"><img src={p.img} alt={`Page d’accueil du site ${p.name}`} loading="lazy" /></span>
              <h3>{p.name}</h3>
              <p>{p.secteur}{statut(p) && <span>{statut(p)}</span>}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
