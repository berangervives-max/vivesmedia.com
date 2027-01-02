import { NextResponse, type NextRequest } from 'next/server'
import { vers } from '@/lib/portfolio-acces'
import { lireLien, noterClicApres } from '@/lib/portfolio-clics'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Ctx = { params: Promise<{ entreprise: string; lieu: string }> }

// Le lien mène toujours au portfolio, même mal recopié.
export async function GET(req: NextRequest, { params }: Ctx) {
  const p = await params
  const l = lireLien(p.entreprise, p.lieu)
  return vers(req, l ? `/portfolio?pour=${l.entreprise}&lieu=${l.lieu}` : '/portfolio')
}

// Signal envoyé par la page au premier geste du visiteur.
export async function POST(req: NextRequest, { params }: Ctx) {
  const p = await params
  const l = lireLien(p.entreprise, p.lieu)
  if (l && ['same-origin', null].includes(req.headers.get('sec-fetch-site'))) noterClicApres(l)
  return new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}
