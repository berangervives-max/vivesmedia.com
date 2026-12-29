'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { track } from '@/lib/analytics'
import { openBooking } from '@/lib/booking'

const E = '/images/vm/ecrans/'
const PROJETS = [
  { slug: 'vives-reports', nom: ['Vives', 'Reports'], statut: 'Site client', texte: 'Un guide touristique à Rome reçoit ses demandes de visite en ligne, en quatre langues.', fond: '#14373b', url: 'vivesreports.com', pc: ['vives-reports'], mobile: 'vives-reports-mobile' },
  { slug: 'yannis-amielh', nom: ['Yannis', 'Amielh'], statut: 'Site client', texte: 'Le book d’un mannequin, avec le bouton de booking toujours sous le pouce.', fond: '#7d1410', url: 'yannis-portfolio-xi.vercel.app', pc: ['yannis', 'yannis-2'], mobile: 'yannis-mobile' },
  { slug: 'marine-caro', nom: ['Marine', 'Caro'], statut: 'Concept', texte: 'Une architecte en Provence : ses maisons d’abord, le premier rendez-vous ensuite.', fond: '#2a3d60', url: 'concept', pc: ['marine'], mobile: 'marine-mobile' },
  { slug: 'stoop', nom: ['Stoop'], statut: 'Concept', texte: 'Un transporteur international, présenté en anglais, avec une seule action par écran.', fond: '#4d2f1a', url: 'concept', pc: ['stoop'], mobile: 'stoop-mobile' },
]
const HERO = 0.75 // part d’écran que dure l’ouverture
const PAS = 0.85 // part d’écran que dure chaque projet

/** Un seul appareil traverse l’accueil : il se redresse quand on défile, puis la page prend la couleur de chaque projet. */
export default function Scene() {
  const piste = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const texte = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(-1)

  useEffect(() => {
    const el = piste.current, s = scene.current, t = texte.current
    if (!el || !s || !t) return
    let id = 0
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mesurer = () => {
      s.style.setProperty('--t', `${t.offsetTop + t.offsetHeight}px`)
      lire()
    }
    const lire = () => {
      id = 0
      const vh = s.clientHeight
      const y = Math.max(0, -el.getBoundingClientRect().top)
      const h = calme.matches ? Number(y >= vh * HERO * 0.6) : Math.min(1, y / (vh * HERO)) // animations réduites : l’appareil change de place d’un coup
      const q = (y - vh * HERO * 0.6) / (vh * PAS)
      const n = q < 0 ? -1 : Math.min(PROJETS.length - 1, Math.floor(q))
      s.style.setProperty('--h', h.toFixed(4))
      s.style.setProperty('--d', Math.min(1, Math.max(0, (q - Math.max(n, 0) - 0.3) / 0.6)).toFixed(4))
      setI(n)
    }
    const defiler = () => { if (!id) id = requestAnimationFrame(lire) }
    mesurer()
    document.fonts?.ready.then(mesurer)
    window.addEventListener('scroll', defiler, { passive: true })
    window.addEventListener('resize', mesurer)
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', defiler); window.removeEventListener('resize', mesurer) }
  }, [])

  const aller = (n: number) => {
    const el = piste.current, s = scene.current
    if (!el || !s) return
    const vh = s.clientHeight
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + vh * HERO * 0.6 + vh * PAS * (n + 0.35), behavior: 'smooth' })
  }
  const vu = Math.max(i, 0)

  return (
    <section className="sc" ref={piste} style={{ '--n': PROJETS.length } as React.CSSProperties}>
      <div className="sc-e" ref={scene} data-ouvert={i >= 0}>
        {PROJETS.map((p, n) => <i key={p.slug} className="sc-f" data-on={n <= i} style={{ background: p.fond }} />)}

        <div className="sc-t" ref={texte} inert={i >= 0}>
          <h1>
            <span className="vm-l"><span>Un site qui</span></span>{' '}
            <span className="vm-l"><span>vous amène</span></span>{' '}
            <span className="vm-l"><span>des clients.</span></span>
          </h1>
          <p>Je crée des sites sur mesure à Avignon et partout en France. À partir de 1&nbsp;800&nbsp;€.</p>
          <div className="vm-cta">
            <Link href="/contact" className="vm-btn" onClick={() => track('cta_clicked', { location: 'hero', label: 'Demander un devis', destination: '/contact' })}>Demander un devis <ArrowRight aria-hidden /></Link>
            <button type="button" className="vm-btn vm-btn-l" onClick={() => { track('cta_clicked', { location: 'hero', label: 'Réserver un appel', destination: 'booking_modal' }); openBooking() }}>Réserver un appel</button>
          </div>
        </div>

        <div className="sc-a">
          <div className="sc-o">
            <div className="sc-pc">
              <div className="sc-b" aria-hidden="true"><i /><i /><i /><span key={vu}>{PROJETS[vu].url}</span></div>
              <div className="sc-v">
                {PROJETS.map((p, n) => (
                  <div key={p.slug} className="sc-i" data-on={n <= vu}>
                    <div className={p.pc.length > 1 && n === i ? 'sc-long' : ''}>
                      {p.pc.map((x, k) => <Image key={x} src={`${E}${x}.webp`} alt={k ? '' : `Le site ${p.nom.join(' ')} sur ordinateur`} width={1440} height={900} sizes="60vw" priority={n === 0} />)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="sc-m">
              <div className="sc-v">
                {PROJETS.map((p, n) => (
                  <div key={p.slug} className="sc-i" data-on={n <= vu}>
                    <Image src={`${E}${p.mobile}.webp`} alt={`Le site ${p.nom.join(' ')} sur téléphone`} width={900} height={1948} sizes="(max-width: 900px) 70vw, 18vw" priority={n === 0} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {PROJETS.map((p, n) => (
          <div key={p.slug} className="sc-p" data-on={n === i} data-avant={n < i} inert={n !== i}>
            <h2>{p.nom.map(x => <span className="sc-l" key={x}><span>{x}</span></span>)}</h2>
            <div>
              <p><b>{p.statut}</b>{p.texte}</p>
              <Link href={`/realisations/${p.slug}`} className="vm-btn">Voir le projet <ArrowRight aria-hidden /></Link>
            </div>
          </div>
        ))}
        <div className="sc-r" inert={i < 0}>
          {PROJETS.map((p, n) => <button key={p.slug} type="button" aria-label={`Projet ${p.nom.join(' ')}`} aria-current={n === i} onClick={() => aller(n)} />)}
        </div>
      </div>
    </section>
  )
}
