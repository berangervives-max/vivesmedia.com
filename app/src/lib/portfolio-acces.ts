import 'server-only'
import { gunzipSync } from 'node:zlib'
import { NextRequest, NextResponse, after } from 'next/server'
import {
  COOKIES, JOURS, aValider, creerJeton, dechiffrer, estPerso, garderSignature, lireJeton, nettoyerTrace, noterOuverture,
  type Niveau, type Visiteur,
} from '@/lib/dossier'
import type { Champs } from '@/lib/dossier-page'
import { envoyerSignature } from '@/services/portfolio-email.service'
import { PAGES_CHIFFREES } from '@/data/portfolio-chiffre'

export const html = (corps: string, status = 200) => new NextResponse(corps, {
  status,
  headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store, max-age=0',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Referrer-Policy': 'no-referrer',
  },
})
export const vers = (req: NextRequest, chemin: string) => {
  const r = NextResponse.redirect(new URL(chemin, req.nextUrl.origin), 303)
  r.headers.set('Cache-Control', 'no-store')
  return r
}
export const lecteur = (req: NextRequest, niveau: Niveau) => lireJeton(req.cookies.get(COOKIES[niveau])?.value, niveau)

// Pages protégées : chiffrées dans le dépôt, ouvertes en mémoire au premier passage.
let pages: Record<'portfolio' | 'connecteur', string> | null = null
export function pageProtegee(nom: 'portfolio' | 'connecteur'): string {
  pages ??= JSON.parse(gunzipSync(dechiffrer(PAGES_CHIFFREES)).toString('utf8'))
  return pages![nom]
}
export const noter = (v: Visiteur, page: string) => after(() => noterOuverture(v, page))

const simple = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '')

/** Contrôle le formulaire, garde la preuve, puis ouvre l'accès. */
export async function signer(req: NextRequest, niveau: Niveau, page: (c: Champs) => string, suite: string) {
  const f = await req.formData().catch(() => null)
  const lire = (k: string, max: number) => String(f?.get(k) ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
  const c = { nom: lire('nom', 90), email: lire('email', 160).toLowerCase(), entreprise: lire('entreprise', 90), signature: lire('signature', 90) }
  const trace = nettoyerTrace(lire('trace', 24001))
  const refus = (erreur: string) => html(page({ ...c, trace, erreur }), 400)
  // Ces champs repartent dans un email : ni adresse web, ni chiffres dans un nom.
  if (c.nom.length < 4 || !c.nom.includes(' ') || /[\d:/@<>]|www\./i.test(c.nom)) return refus('Indiquez votre prénom et votre nom.')
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(c.email)) return refus('Vérifiez votre adresse email.')
  if (niveau === 'dossier' && estPerso(c.email)) return refus('Utilisez votre adresse professionnelle. Vous n’en avez pas ? Écrivez-moi, je vous ouvre l’accès.')
  if (c.entreprise.length < 2 || /[:/@<>]|www\./i.test(c.entreprise)) return refus('Indiquez votre entreprise.')
  if (niveau === 'dossier' && f?.get('accord') !== 'oui') return refus('Cochez la case pour accepter l’engagement.')
  if (!trace && simple(c.signature) !== simple(c.nom)) return refus('Il manque votre signature. Dessinez-la, ou recopiez votre prénom et votre nom.')

  const attente = aValider(c.email, c.entreprise)
  try {
    const preuve = await garderSignature({ ...c, signature: trace ? '' : c.signature, trace }, niveau, attente ? 'demande' : 'signe')
    // Sans geste détecté dans la page (robot probable), le lecteur ne reçoit pas d'email.
    after(() => envoyerSignature(preuve, lire('main', 3) === 'oui'))
    if (attente) return html(page({ attente: true }))
    const r = vers(req, suite)
    // Le dossier demande l'engagement le plus complet : il ouvre aussi le portfolio.
    for (const n of niveau === 'dossier' ? (['dossier', 'portfolio'] as const) : (['portfolio'] as const)) {
      if (n !== niveau && lecteur(req, n)) continue
      r.cookies.set(COOKIES[n], creerJeton({ id: preuve.id, nom: c.nom, email: c.email, entreprise: c.entreprise, date: preuve.date, niveau: n }), {
        httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/portfolio', maxAge: JOURS[n] * 86400,
      })
    }
    return r
  } catch (e) {
    console.error('[portfolio] signature non enregistrée', e)
    return html(page({ ...c, trace, erreur: 'Votre signature n’a pas pu être enregistrée. Réessayez, ou écrivez-moi.' }), 503)
  }
}
