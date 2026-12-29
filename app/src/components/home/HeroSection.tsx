'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Pause, Play } from 'lucide-react'
import { track } from '@/lib/analytics'
import { openBooking } from '@/lib/booking'
import { PROJETS } from '@/components/vm/projets'
import { Capture, Filaire, Navigateur, Telephone } from '@/components/vm/Ecrans'

const DUREE = 6500

export default function HeroSection() {
  const [actif, setActif] = useState(0)
  const [avant, setAvant] = useState<number | null>(null)
  const [lecture, setLecture] = useState(true)
  const [visible, setVisible] = useState(true)
  const scene = useRef<HTMLDivElement>(null)

  const aller = (i: number) => { if (i !== actif) { setAvant(actif); setActif(i) } }

  useEffect(() => {
    const el = scene.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!lecture || !visible || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setTimeout(() => { setAvant(actif); setActif((actif + 1) % PROJETS.length) }, DUREE)
    return () => clearTimeout(t)
  }, [actif, lecture, visible])

  const p = PROJETS[actif]
  const q = avant === null ? null : PROJETS[avant]
  const premier = avant === null

  return (
    <section className="vm-hero">
      <div className="vm-w vm-hero-g">
        <div className="vm-hero-t">
          <h1>
            <span className="vm-l"><span>Un site qui</span></span>{' '}
            <span className="vm-l"><span>vous amène</span></span>{' '}
            <span className="vm-l"><span>des clients.</span></span>
          </h1>
          <p>
            Création de sites internet sur mesure à Avignon et partout en France, pour les artisans, les commerces et les marques. À partir de 1&nbsp;800&nbsp;€.
          </p>
          <div className="vm-cta">
            <Link href="/contact" className="vm-btn" onClick={() => track('cta_clicked', { location: 'hero', label: 'Demander un devis', destination: '/contact' })}>
              Demander un devis <ArrowRight aria-hidden />
            </Link>
            <button type="button" className="vm-btn vm-btn-l" onClick={() => { track('cta_clicked', { location: 'hero', label: 'Réserver un appel', destination: 'booking_modal' }); openBooking() }}>
              Réserver un appel
            </button>
          </div>
        </div>

        <div className="vm-scene" ref={scene}>
          <div className={`vm-ecrans ${premier ? 'is-first' : ''}`}>
            <Navigateur url={p.url} className="vm-h-nav">
              {q && <Capture src={q.desktop} alt="" sizes="(max-width: 900px) 90vw, 60vw" />}
              <div className="vm-slide" key={`d${actif}`}>
                <Capture src={p.desktop} alt={`Page d’accueil du site ${p.nom}, ${p.genre.toLowerCase()}`} sizes="(max-width: 900px) 90vw, 60vw" priority={actif === 0} />
                <div className="vm-wipe"><Filaire blocs={p.filaire} w={1440} h={900} /></div>
                <i className="vm-trait" aria-hidden="true" />
              </div>
            </Navigateur>
            <Telephone className="vm-h-tel">
              {q && <Capture src={q.mobile} alt="" sizes="300px" />}
              <div className="vm-slide" key={`m${actif}`}>
                <Capture src={p.mobile} alt={`Le site ${p.nom} sur téléphone`} sizes="300px" priority={actif === 0} />
                <div className="vm-wipe"><Filaire blocs={p.filaireMobile} w={390} h={844} /></div>
                <i className="vm-trait" aria-hidden="true" />
              </div>
            </Telephone>
          </div>

          <div className="vm-choix">
            {PROJETS.map((x, i) => (
              <button key={x.slug} type="button" aria-pressed={i === actif} onClick={() => { setLecture(false); aller(i) }}>
                <b>{x.nom}</b>
                <span>{x.statut === 'client' ? 'Site client' : 'Concept'}</span>
                {i === actif && lecture && visible && <i key={actif} style={{ animationDuration: `${DUREE}ms` }} />}
              </button>
            ))}
            <button type="button" className="vm-pause" onClick={() => setLecture(!lecture)} aria-label={lecture ? 'Mettre le défilement en pause' : 'Relancer le défilement'}>
              {lecture ? <Pause aria-hidden /> : <Play aria-hidden />}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
