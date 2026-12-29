import type { NextRequest } from 'next/server'
import { html, lecteur, noter, pageProtegee, vers } from '@/lib/portfolio-acces'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const v = lecteur(req, 'portfolio')
  if (!v) return vers(req, '/portfolio')
  noter(v, 'connecteur')
  return html(pageProtegee('connecteur'))
}
