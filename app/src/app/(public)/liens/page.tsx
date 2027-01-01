/* eslint-disable @next/next/no-img-element -- images déjà en deux tailles ; vrai chargement de page pour que la visite soit comptée */
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { ArrowRight } from 'lucide-react'
import './liens.css'
import { lienInstagram, NOMS_PAGES, postsParus, type PageLien } from '@/data/liens-data'
import { getServiceBySlug } from '@/data/services-data'
import { net } from '@/components/vm/texte'

export const metadata: Metadata = {
  title: 'Les liens de mes publications Instagram',
  description: 'Retrouvez le post vu sur Instagram et ouvrez la page qui va avec.',
  robots: { index: false, follow: true },
}

const chemin = (p: PageLien) => (p === 'contact' ? '/contact' : `/services/${p}`)
const prix = (p: PageLien) => (p === 'contact' ? '30 min' : getServiceBySlug(p)?.price.replace('€', ' €') ?? '')

const ACCES = [
  { nom: 'Le diagnostic de votre site', detail: prix('diagnostic'), href: '/services/diagnostic' },
  { nom: 'Tous les tarifs', detail: '', href: '/services' },
  { nom: 'Me contacter', detail: '', href: '/contact' },
]

export default async function Liens() {
  await connection() // les posts apparaissent à leur heure, sans nouvelle mise en ligne
  const posts = postsParus(new Date())
  return (
    <div className="vm-w li">
      <header>
        <h1>{posts.length ? <>Quel post <span>avez-vous vu&nbsp;?</span></> : <>Par où <span>commencer&nbsp;?</span></>}</h1>
        <p>{posts.length ? 'Touchez son image pour ouvrir la page qui va avec.' : 'Choisissez la page qui répond à votre besoin.'}</p>
      </header>
      {posts.length > 0 && (
        <ul className="li-g">
          {posts.map((p, i) => {
            const f = `/images/liens/post-${String(p.n).padStart(2, '0')}`
            return (
              <li key={p.n}>
                <a href={lienInstagram(chemin(p.page), `post-${String(p.n).padStart(2, '0')}`)}>
                  <img src={`${f}-540.webp`} srcSet={`${f}-540.webp 540w, ${f}-1080.webp 1080w`} sizes={i ? '(max-width: 700px) 46vw, 300px' : '(max-width: 700px) 92vw, 300px'} width={540} height={720} alt={p.titre} loading={i < 3 ? 'eager' : 'lazy'} />
                  <span><b>{net(NOMS_PAGES[p.page])}</b><small>{prix(p.page)}</small></span>
                  <ArrowRight aria-hidden="true" />
                </a>
              </li>
            )
          })}
        </ul>
      )}
      <nav aria-label="Accès directs">
        {posts.length > 0 && <h2>Accès directs</h2>}
        <ul className="li-a">
          {ACCES.map(a => <li key={a.href}><a href={lienInstagram(a.href, 'bio')}><b>{a.nom}</b><span>{a.detail}</span><ArrowRight aria-hidden="true" /></a></li>)}
        </ul>
      </nav>
    </div>
  )
}
