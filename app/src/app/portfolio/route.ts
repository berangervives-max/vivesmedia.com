import type { NextRequest } from 'next/server'
import { pageEntree } from '@/lib/dossier-page'
import { html, lecteur, noter, pageProtegee, signer } from '@/lib/portfolio-acces'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const v = lecteur(req, 'portfolio')
  if (!v) return html(pageEntree({}))
  noter(v, 'portfolio')
  return html(pageProtegee('portfolio'))
}
export const POST = (req: NextRequest) => signer(req, 'portfolio', pageEntree, '/portfolio')
