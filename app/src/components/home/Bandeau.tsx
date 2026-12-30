/* eslint-disable @next/next/no-img-element -- petites images fixes de l’interface */
'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { track } from '@/lib/analytics'

const ATTENTE = [4000, 5000]

/** Ouverture en deux écrans : l’accueil, puis la fiche d’entreprise dans ChatGPT. Un volet passe de gauche à droite et l’écran du site se retourne : son verso est la fiche.
 *  Les deux écrans alternent seuls. L’alternance attend si l’ouverture n’est plus visible, et s’arrête dès que le visiteur clique ou écrit. */
export default function Bandeau({ children }: { children: React.ReactNode }) {
  const [vue, setVue] = useState(0)
  const [fige, setFige] = useState(false)
  const [site, setSite] = useState('')
  const ref = useRef<HTMLElement>(null)
  const router = useRouter()

  useEffect(() => {
    const el = ref.current
    if (!el || fige || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let t: ReturnType<typeof setTimeout>
    const passe = () => { if (document.hidden || scrollY > 40) t = setTimeout(passe, 1000); else setVue(v => 1 - v) }
    t = setTimeout(passe, ATTENTE[vue])
    const stop = () => setFige(true)
    el.addEventListener('click', stop)
    el.addEventListener('focusin', stop)
    return () => { clearTimeout(t); el.removeEventListener('click', stop); el.removeEventListener('focusin', stop) }
  }, [vue, fige])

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
                <b>Description</b><p className="hi-d"><span>vivesmedia.com automatise la gestion des entreprises partout en France&nbsp;: CRM, back-office sur mesure, emails et relances, tableaux de bord, connexion des outils et de l’IA.</span></p>
              </div>
              <div className="hi-p">
                <img src="/images/vm/fiche/fiche-1.webp" alt="" width={1136} height={955} />
                <p>vivesmedia.com</p>
                <i>Afficher le site web</i>
                <span>Agence de marketing. CRM, back-office, relances et tableaux de bord sur mesure.</span>
              </div>
            </div>
          </div></div>
        </div>
      </div>
    </section>
  )
}
