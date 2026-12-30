'use client'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { track } from '@/lib/analytics'
import Fiche from './Fiche'

const Ctx = createContext<{ site: string; setSite: (s: string) => void }>({ site: '', setSite: () => {} })
export function AvecSite({ children }: { children: React.ReactNode }) {
  const [site, setSite] = useState('')
  return <Ctx.Provider value={{ site, setSite }}>{children}</Ctx.Provider>
}
const propre = (s: string) => s.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '').slice(0, 60)

/** L’adresse saisie ici remplit la fiche à côté, puis suit la commande jusque dans le guide. */
export function Champ() {
  const { site, setSite } = useContext(Ctx)
  return (
    <div className="fh-c">
      <label htmlFor="fh-site">L’adresse de votre site</label>
      <input id="fh-site" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="exemple.fr" value={site} onChange={e => setSite(e.target.value)} />
    </div>
  )
}

/** La question d’un client, puis la fiche. Elle se redresse au défilement. */
export function SceneOuverture() {
  const { site } = useContext(Ctx)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let f = 0
    const maj = () => { f = 0; el.style.setProperty('--x', String(Math.min(1, Math.max(0, scrollY / (innerHeight * 0.7))))) }
    const on = () => { f ||= requestAnimationFrame(maj) }
    maj(); addEventListener('scroll', on, { passive: true })
    return () => { removeEventListener('scroll', on); cancelAnimationFrame(f) }
  }, [])
  const d = propre(site) || 'exemple.fr'
  return (
    <div className="fh-v" ref={ref} aria-hidden="true">
      <p className="fh-q">À quelle entreprise confier ce projet&nbsp;?</p>
      <div className="fh-f"><Fiche nom={d} site={d} texte="Ce que vous faites, pour qui et où. Vos mots, relus par vous, à la place d’un ancien texte." themes={['Votre métier', 'Votre zone']} /></div>
    </div>
  )
}

export function Acheter({ offre, prix, children, clair }: { offre: string; prix: number; children: React.ReactNode; clair?: boolean }) {
  const { site } = useContext(Ctx)
  const [etat, setEtat] = useState<'' | 'charge' | 'erreur'>('')
  // Retour arrière depuis Stripe : le navigateur ressort la page telle quelle, bouton compris.
  useEffect(() => {
    const on = (e: PageTransitionEvent) => { if (e.persisted) setEtat('') }
    addEventListener('pageshow', on)
    return () => removeEventListener('pageshow', on)
  }, [])
  const payer = async () => {
    setEtat('charge')
    track('checkout_started', { offer: offre, price: prix, mode: 'payment' })
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ offer: offre, site: propre(site) }) })
      const { url } = await r.json()
      if (!url) throw new Error('no_url')
      window.location.href = url
    } catch (e) {
      track('checkout_failed', { offer: offre, reason: e instanceof Error ? e.message : 'network' })
      setEtat('erreur')
    }
  }
  return (
    <>
      <button type="button" className={`vm-btn ${clair ? 'fo-o' : ''}`} onClick={payer} disabled={etat === 'charge'} aria-busy={etat === 'charge'}>
        {etat === 'charge' ? <><Loader2 className="animate-spin" aria-hidden /> Ouverture du paiement</> : <>{children} <ArrowRight aria-hidden /></>}
      </button>
      {etat === 'erreur' && <p role="alert" className="fo-e">Le paiement ne s’est pas ouvert. Réessayez, ou écrivez à <a href="mailto:contact@vivesmedia.com">contact@vivesmedia.com</a>.</p>}
    </>
  )
}
