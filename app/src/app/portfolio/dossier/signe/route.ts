import type { NextRequest } from 'next/server'
import { lirePreuve } from '@/lib/dossier'
import { pageCertificat } from '@/lib/dossier-page'
import { html, lecteur, vers } from '@/lib/portfolio-acces'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(req: NextRequest) {
  const v = lecteur(req, 'dossier')
  const p = v && (await lirePreuve(v).catch(() => null))
  return p ? html(pageCertificat(p)) : vers(req, '/portfolio/dossier')
}
