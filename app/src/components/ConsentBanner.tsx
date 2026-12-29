'use client'

/**
 * Bannière de consentement RGPD/CNIL + Google Consent Mode v2 (mode avancé),
 * dessinée 100 % à la DA vivesmedia.com (Inter Tight + Instrument Serif italique,
 * orange #FF6B00, pilules rounded-full + lueur, tokens foreground/muted).
 * - « Refuser » aussi accessible que « Accepter » (exigence CNIL).
 * - Au choix : gtag consent update + opt-in/opt-out PostHog, mémorisé 12 mois.
 * Le défaut « denied » est posé AVANT gtag (script inline dans layout.tsx).
 */

import { useEffect, useState } from 'react'
import Link from 'next/link'
import posthog from 'posthog-js'

const COOKIE = 'vm_consent'

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

function readConsent(): string | null {
  if (typeof document === 'undefined') return null
  const m = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))
  return m ? m[1] : null
}

function writeConsent(value: 'granted' | 'denied') {
  document.cookie = `${COOKIE}=${value}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`
}

export default function ConsentBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!readConsent()) setVisible(true)
  }, [])

  const decide = (granted: boolean) => {
    writeConsent(granted ? 'granted' : 'denied')
    window.gtag?.('consent', 'update', {
      ad_storage: granted ? 'granted' : 'denied',
      ad_user_data: granted ? 'granted' : 'denied',
      ad_personalization: granted ? 'granted' : 'denied',
      analytics_storage: granted ? 'granted' : 'denied',
    })
    try {
      if (granted) posthog.opt_in_capturing()
      else posthog.opt_out_capturing()
    } catch {
      /* PostHog pas encore prêt : le cookie fera foi au prochain chargement. */
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Gestion du consentement aux cookies"
      className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-[560px] rounded-md bg-[#101114] p-4 text-white sm:inset-x-auto sm:left-5 sm:bottom-5 sm:p-5"
      style={{ fontFamily: 'var(--font-instrument-sans), sans-serif' }}
    >
      <p className="text-[15px] leading-snug">
        Acceptez-vous la mesure d&apos;audience (Google Analytics, PostHog) ? Rien n&apos;est déposé sans votre accord.{' '}
        <Link href="/politique-confidentialite" className="underline underline-offset-2">En savoir plus</Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => decide(false)} className="min-h-[46px] rounded-md border-2 border-white font-semibold">Refuser</button>
        <button type="button" onClick={() => decide(true)} className="min-h-[46px] rounded-md border-2 border-white font-semibold">Accepter</button>
      </div>
    </div>
  )
}
