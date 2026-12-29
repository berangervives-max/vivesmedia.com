import type { NextRequest } from 'next/server'
import { noterMessage } from '@/lib/dossier'
import { SUJETS, pageMessage } from '@/lib/dossier-page'
import { html, lecteur, vers } from '@/lib/portfolio-acces'
import { envoyerMessage } from '@/services/portfolio-email.service'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const qui = (req: NextRequest) => lecteur(req, 'portfolio') ?? lecteur(req, 'dossier')

export async function GET(req: NextRequest) {
  const v = qui(req)
  return v ? html(pageMessage(v, {})) : vers(req, '/portfolio')
}

export async function POST(req: NextRequest) {
  const v = qui(req)
  if (!v) return vers(req, '/portfolio')
  const f = await req.formData().catch(() => null)
  if (f?.get('site')) return html(pageMessage(v, { envoye: true }))
  const texte = String(f?.get('texte') ?? '').trim().slice(0, 3000)
  const sujet = Math.min(SUJETS.length - 1, Math.max(0, Number(f?.get('sujet')) || 0))
  if (texte.length < 5) return html(pageMessage(v, { texte, sujet, erreur: 'Écrivez quelques mots avant d’envoyer.' }), 400)
  if (!(await envoyerMessage(v, SUJETS[sujet], texte))) {
    return html(pageMessage(v, { texte, sujet, erreur: 'Le message n’est pas parti. Réessayez dans un instant.' }), 503)
  }
  await noterMessage(v).catch(e => console.error('[portfolio] message non noté', e))
  return html(pageMessage(v, { envoye: true }))
}
