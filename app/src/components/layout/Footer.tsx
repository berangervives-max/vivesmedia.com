'use client'
/* eslint-disable @next/next/no-img-element -- logo SVG, rien à optimiser */
import Link from 'next/link'
import { useState } from 'react'
import { track } from '@/lib/analytics'

const NAV = [
  { label: 'Réalisations', href: '/realisations' },
  { label: 'Méthode', href: '/methode' },
  { label: 'Offres et prix', href: '/services' },
  { label: 'À propos', href: '/a-propos' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
]
const SERVICES = [
  { label: 'GEO', href: '/services#geo' },
  { label: 'Sites internet', href: '/services#sites' },
  { label: 'Audits et services', href: '/services#audits' },
  { label: 'Formation', href: '/services/formation-ia' },
  { label: 'Guides', href: '/services/guides' },
]

const ZONES = [
  { label: 'Avignon', href: '/freelance-web-avignon' },
  { label: 'Orange', href: '/freelance-web-orange' },
  { label: 'Carpentras', href: '/freelance-web-carpentras' },
  { label: 'Nîmes', href: '/freelance-web-nimes' },
  { label: 'Vaucluse', href: '/freelance-web-vaucluse' },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot anti-bot
  const [etat, setEtat] = useState<'' | 'ok' | 'erreur'>('')

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, website }) })
      if (!r.ok) throw new Error()
      track('newsletter_subscribed', { location: 'footer' })
      setEtat('ok')
    } catch {
      setEtat('erreur')
    }
  }

  return (
    <footer className="vm-pied">
      <div className="vm-w">
        <div className="vm-pied-g">
          <div>
            <Link href="/" className="vm-logo"><img src="/images/vm/logo-blanc.svg" alt="Vives Media" width={144} height={92} /></Link>
            <p>GEO, sites internet sur mesure et audits. Avignon et toute la France, à distance.</p>
            <a href="mailto:contact@vivesmedia.com" className="vm-pied-m">contact@vivesmedia.com</a>
            <div className="vm-res">
              <a href="https://www.linkedin.com/company/110147739/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href="https://www.instagram.com/vivesmedia/" target="_blank" rel="noopener noreferrer">Instagram</a>
            </div>
          </div>
          <nav aria-label="Services">
            <h2>Services</h2>
            <ul>{SERVICES.map(l => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Pages du site">
            <h2>Vives Media</h2>
            <ul>{NAV.map(l => <li key={l.href}><Link href={l.href}>{l.label}</Link></li>)}</ul>
          </nav>
          <div>
            <h2>La lettre mensuelle</h2>
            {etat === 'ok' ? <p role="status">Inscription confirmée, merci.</p> : (
              <form onSubmit={handleSubscribe}>
                <input type="text" name="website" value={website} onChange={e => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] w-px h-px opacity-0" />
                <label htmlFor="lettre">Votre email</label>
                <div><input id="lettre" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /><button type="submit">M’inscrire</button></div>
                {etat === 'erreur' && <p role="alert">L’inscription n’a pas fonctionné. Réessayez dans un instant.</p>}
              </form>
            )}
          </div>
        </div>
        <nav className="vm-pied-b" aria-label="Zones">
          <p>Création de site :</p>
          {ZONES.map(z => <Link key={z.href} href={z.href}>{z.label}</Link>)}
        </nav>
        <div className="vm-pied-b">
          <p>© {new Date().getFullYear()} Vives Media</p>
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/cgv">CGV</Link>
          <Link href="/divulgation">Liens affiliés</Link>
          <Link href="/politique-confidentialite">Confidentialité</Link>
        </div>
      </div>
    </footer>
  )
}
