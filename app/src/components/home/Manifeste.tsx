'use client'
import Image from 'next/image'
import Link from 'next/link'
import { Fragment, useEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'

const PHRASE = 'Je m’appelle Béranger. @moi Je conçois votre site, @site je l’écris et je le développe moi-même, à Avignon. Vous parlez à une seule personne, du premier appel à la mise en ligne.'
const MOTS = PHRASE.split(' ')

/** Les mots s’encrent au rythme du défilement. */
export default function Manifeste() {
  const p = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const el = p.current
    if (!el) return
    const mots = [...el.querySelectorAll<HTMLElement>('[data-m]')]
    let id = 0
    const lire = () => {
      id = 0
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      const q = (vh * 0.82 - r.top) / (r.height + vh * 0.28)
      mots.forEach((m, n) => { m.dataset.m = q * mots.length > n ? '1' : '0' })
    }
    const go = () => { if (!id) id = requestAnimationFrame(lire) }
    lire()
    window.addEventListener('scroll', go, { passive: true })
    window.addEventListener('resize', go)
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', go); window.removeEventListener('resize', go) }
  }, [])
  return (
    <section className="vm-s mf">
      <div className="vm-w">
        <h2 className="sr-only">Qui fait votre site</h2>
        <p ref={p} className="mf-p">
          {MOTS.map((m, n) => m === '@moi' ? <span key={n} data-m="1" className="mf-i mf-moi"><Image quality={90} src="/images/vm/beranger.webp" alt="Portrait de Béranger Vivès" width={300} height={375} /></span>
            : m === '@site' ? <span key={n} data-m="1" className="mf-i"><Image quality={90} src="/images/vm/ecrans/marine.webp" alt="" width={400} height={252} /></span>
            : <Fragment key={n}><span data-m="1">{m}</span>{' '}</Fragment>)}
        </p>
        <div className="mf-b">
          <p>Avant Vives Media, j’ai géré des sites, des campagnes et des boutiques en ligne pour ces entreprises.</p>
          <ul className="vm-marques" aria-label="Entreprises pour lesquelles j’ai travaillé">
            <li><Image quality={90} src="/images/about/logos/ducati.png" alt="Ducati" width={180} height={101} /></li>
            <li><Image quality={90} src="/images/about/logos/matos-import.png" alt="Matos Import" width={329} height={120} /></li>
            <li><Image quality={90} src="/images/about/logos/hurier-moto.jpg" alt="Hurier Moto" width={120} height={115} /></li>
          </ul>
          <Link href="/a-propos" className="vm-lien">Mon parcours <ArrowRight aria-hidden /></Link>
        </div>
      </div>
    </section>
  )
}
