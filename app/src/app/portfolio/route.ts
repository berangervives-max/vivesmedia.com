import type { NextRequest } from 'next/server'
import { pageEntree } from '@/lib/dossier-page'
import { html, lecteur, noter, pageProtegee, signer } from '@/lib/portfolio-acces'
import { avecSignal, lireLien } from '@/lib/portfolio-clics'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams
  const lien = lireLien(q.get('pour'), q.get('lieu'))
  const v = lecteur(req, 'portfolio')
  if (!v) return html(avecSignal(pageEntree({}), lien))
  noter(v, 'portfolio')
  return html(avecSignal(pageProtegee('portfolio'), lien))
}
export const POST = (req: NextRequest) => signer(req, 'portfolio', pageEntree, '/portfolio')
