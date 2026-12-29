import { NextRequest, NextResponse, after } from 'next/server'
import { COOKIE, DUREE_JOURS, aValider, creerJeton, estPerso, garderSignature, lireJeton, ouvrirDossier } from '@/lib/dossier'
import { esc, pageSignature, type Champs } from '@/lib/dossier-page'
import { sendDossierSignature } from '@/services/email.service'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const html = (corps: string, status = 200) => new NextResponse(corps, {
  status,
  headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store, max-age=0',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Referrer-Policy': 'no-referrer',
  },
})

export async function GET(req: NextRequest) {
  const v = lireJeton(req.cookies.get(COOKIE)?.value)
  if (!v) return html(pageSignature({}))
  try {
    const jour = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' }).format(new Date(v.date))
    return html(ouvrirDossier().replaceAll('%%NOM%%', () => esc(v.nom)).replaceAll('%%ENT%%', () => esc(v.entreprise)).replaceAll('%%JOUR%%', () => esc(jour)))
  } catch (e) {
    console.error('[dossier] ouverture impossible', e)
    return html(pageSignature({ erreur: 'Le dossier est momentanément indisponible. Écrivez-moi, je vous le présente en direct.' }), 503)
  }
}

export async function POST(req: NextRequest) {
  const f = await req.formData().catch(() => null)
  const lire = (k: string, max: number) => String(f?.get(k) ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
  const c: Champs = { nom: lire('nom', 90), email: lire('email', 160).toLowerCase(), entreprise: lire('entreprise', 90), signature: lire('signature', 90) }
  // Champ piège : invisible pour une personne, rempli par les robots.
  if (lire('site', 50)) return html(pageSignature({}))
  const refus = (erreur: string) => html(pageSignature({ ...c, erreur }), 400)
  if (c.nom!.length < 4 || !c.nom!.includes(' ')) return refus('Indiquez votre prénom et votre nom.')
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(c.email!)) return refus('Vérifiez votre adresse email.')
  if (estPerso(c.email!)) return refus('Utilisez votre adresse professionnelle. Vous n’en avez pas ? Écrivez-moi, je vous ouvre l’accès.')
  if (c.entreprise!.length < 2) return refus('Indiquez votre entreprise.')
  if (f?.get('accord') !== 'oui') return refus('Cochez la case pour accepter l’engagement.')
  const simple = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '')
  if (simple(c.signature!) !== simple(c.nom!)) return refus('Pour signer, recopiez votre prénom et votre nom tels que saisis plus haut.')

  const s = { nom: c.nom!, email: c.email!, entreprise: c.entreprise!, signature: c.signature! }
  const attente = aValider(s.email)
  try {
    const preuve = await garderSignature(s, attente ? 'demande' : 'signe')
    after(() => sendDossierSignature({ ...s, ...preuve, attente }))
    if (attente) return html(pageSignature({ attente: true, nom: s.nom }))
    const res = NextResponse.redirect(new URL('/portfolio/dossier', req.nextUrl.origin), 303)
    res.cookies.set(COOKIE, creerJeton({ nom: s.nom, entreprise: s.entreprise, date: preuve.date }), {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/portfolio/dossier', maxAge: DUREE_JOURS * 86400,
    })
    res.headers.set('Cache-Control', 'no-store')
    return res
  } catch (e) {
    console.error('[dossier] signature non enregistrée', e)
    return html(pageSignature({ ...c, erreur: 'Votre signature n’a pas pu être enregistrée. Réessayez, ou écrivez-moi.' }), 503)
  }
}
