import type { NextRequest } from 'next/server'
import { ouvrirDossier } from '@/lib/dossier'
import { esc, pageSignature } from '@/lib/dossier-page'
import { html, lecteur, noter, signer, vers } from '@/lib/portfolio-acces'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const v = lecteur(req, 'dossier')
  if (!v) {
    // Déjà connu à l'entrée du portfolio : on remplit ses informations à sa place.
    const p = lecteur(req, 'portfolio')
    if (!p) return vers(req, '/portfolio')
    return html(pageSignature({ nom: p.nom, email: p.email, entreprise: p.entreprise }))
  }
  try {
    const jour = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' }).format(new Date(v.date))
    const page = ouvrirDossier().replaceAll('%%NOM%%', () => esc(v.nom)).replaceAll('%%ENT%%', () => esc(v.entreprise)).replaceAll('%%JOUR%%', () => esc(jour))
    noter(v, 'dossier')
    return html(page)
  } catch (e) {
    console.error('[dossier] ouverture impossible', e)
    return html(pageSignature({ erreur: 'Le dossier est momentanément indisponible. Écrivez-moi, je vous le présente en direct.' }), 503)
  }
}
export const POST = (req: NextRequest) => (lecteur(req, 'portfolio') || lecteur(req, 'dossier')
  ? signer(req, 'dossier', pageSignature, '/portfolio/dossier/signe')
  : vers(req, '/portfolio'))
