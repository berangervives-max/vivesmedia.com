'use client'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { track } from '@/lib/analytics'

const Ctx = createContext<{ site: string; setSite: (s: string) => void }>({ site: '', setSite: () => {} })
const propre = (s: string) => s.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '').slice(0, 60)

/**
 * Entoure la page : garde l’adresse saisie, et donne à chaque bloc [data-p] sa position dans l’écran.
 * --p va de 0 (le bloc arrive en haut) à 1 (il est entièrement passé). Tout le mouvement suit le défilement.
 */
export function Page({ children }: { children: React.ReactNode }) {
  const [site, setSite] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  // Adresse déjà saisie sur la page d’accueil
  useEffect(() => {
    const id = requestAnimationFrame(() => { try { const s = sessionStorage.getItem('vm-site'); if (s) setSite(s) } catch {} })
    return () => cancelAnimationFrame(id)
  }, [])
  useEffect(() => {
    const blocs = [...(ref.current?.querySelectorAll<HTMLElement>('[data-p]') ?? [])]
    let f = 0
    const maj = () => {
      f = 0
      const h = innerHeight
      for (const b of blocs) {
        const r = b.getBoundingClientRect()
        const p = b.dataset.p === 'fixe' ? -r.top / Math.max(1, r.height - h) : (h - r.top) / (h * 0.9)
        b.style.setProperty('--p', String(Math.min(1, Math.max(0, p)).toFixed(4)))
      }
    }
    const on = () => { f ||= requestAnimationFrame(maj) }
    maj(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(f) }
  }, [])
  return <Ctx.Provider value={{ site, setSite }}><div ref={ref}>{children}</div></Ctx.Provider>
}

export function Champ() {
  const { site, setSite } = useContext(Ctx)
  return (
    <div className="fd-champ">
      <label htmlFor="fd-site">Essayez avec votre site</label>
      <input id="fd-site" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="exemple.fr" value={site} onChange={e => setSite(e.target.value)} />
    </div>
  )
}
/** L’adresse saisie à la première étape se retrouve dans les suivantes. */
export function Domaine() {
  return <>{propre(useContext(Ctx).site) || 'exemple.fr'}</>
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
