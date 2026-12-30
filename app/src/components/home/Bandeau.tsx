/* eslint-disable @next/next/no-img-element -- petites images fixes de l’interface */
'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { track } from '@/lib/analytics'

const ATTENTE = 6000
const VUES = ['Site internet', 'Fiche ChatGPT']

/** Ouverture en deux écrans : l’accueil, puis la fiche d’entreprise dans ChatGPT. Un volet passe de gauche à droite et l’écran du site se retourne : son verso est la fiche.
 *  Le passage se fait une seule fois. Il est annulé dès que le visiteur défile, clique ou écrit. */
export default function Bandeau({ children }: { children: React.ReactNode }) {
  const [vue, setVue] = useState(0)
  const [auto, setAuto] = useState(false)
  const [site, setSite] = useState('')
  const ref = useRef<HTMLElement>(null)
  const router = useRouter()

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches || scrollY > 40) return
    const lance = requestAnimationFrame(() => setAuto(true))
    const stop = () => { clearTimeout(t); setAuto(false); retire() }
    const defile = () => { if (scrollY > 40) stop() }
    const retire = () => { removeEventListener('scroll', defile); el.removeEventListener('pointerdown', stop); el.removeEventListener('focusin', stop) }
    const t = setTimeout(() => { retire(); setAuto(false); if (!document.hidden) setVue(1) }, ATTENTE)
    addEventListener('scroll', defile, { passive: true })
    el.addEventListener('pointerdown', stop)
    el.addEventListener('focusin', stop)
    return () => { cancelAnimationFrame(lance); clearTimeout(t); retire() }
  }, [])

  const envoyer = (e: React.FormEvent) => {
    e.preventDefault()
    try { sessionStorage.setItem('vm-site', site) } catch {}
    track('cta_clicked', { location: 'hero_fiche', label: 'Préparer ma fiche', destination: '/services/fiche-chatgpt' })
    router.push('/services/fiche-chatgpt')
  }

  return (
    <section className="he" ref={ref} data-vue={vue}>
      <div className="he-v" inert={vue !== 0}>{children}</div>
      <i className="he-w" aria-hidden="true" />
      <div className="he-v he-2" inert={vue !== 1}>
        <div className="he-g">
          <div className="he-t">
            <h2>
              <span className="vm-l"><span>Votre fiche</span></span>{' '}
              <span className="vm-l"><span>dans <img src="/images/vm/outils/chatgpt.svg" alt="" width={72} height={72} />ChatGPT</span></span>
            </h2>
            <p>Vos clients demandent aussi conseil à ChatGPT. Reliez votre site et donnez-lui les bonnes informations.</p>
            <form onSubmit={envoyer}>
              <label htmlFor="he-site">Adresse de votre site</label>
              <input id="he-site" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="exemple.fr" value={site} onChange={e => setSite(e.target.value)} />
              <button type="submit" className="vm-btn">Préparer ma fiche <ArrowRight aria-hidden /></button>
            </form>
            <small>Guide à 49&nbsp;€, ou fiche faite pour vous à 290&nbsp;€.</small>
          </div>
          <div className="he-a" aria-hidden="true"><div className="he-o he-i">
            <div className="hi-b"><img src="/images/vm/outils/chatgpt.svg" alt="" width={20} height={20} />ChatGPT<span>Business</span></div>
            <div className="hi-c">
              <div className="hi-f">
                <p className="hi-t">Informations de l’entreprise</p>
                <ul><li>À propos</li><li>Contact</li><li>Photos</li><li>Horaires</li></ul>
                <b>Nom</b><p className="hi-n"><span>vivesmedia.com</span></p>
                <b>Description</b><p className="hi-d"><span>vivesmedia.com crée des sites vitrines, catalogues et boutiques en ligne sur mesure pour les entreprises, artisans et commerçants, partout en France.</span></p>
              </div>
              <div className="hi-p">
                <img src="/images/vm/fiche/couverture.webp" alt="" width={1200} height={400} />
                <p>vivesmedia.com</p>
                <i>Afficher le site web</i>
                <span>vivesmedia.com crée des sites vitrines, catalogues et boutiques en ligne sur mesure.</span>
              </div>
            </div>
          </div></div>
        </div>
      </div>
      <div className="he-n" role="group" aria-label="Changer d’écran">
        {VUES.map((v, n) => (
          <button key={v} type="button" aria-pressed={vue === n} data-auto={auto && n === 0 ? '1' : undefined} onClick={() => { setVue(n); track('cta_clicked', { location: 'hero_onglet', label: v, destination: '#' }) }}>{v}</button>
        ))}
      </div>
    </section>
  )
}
