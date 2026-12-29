import { NextRequest, NextResponse } from 'next/server'
import { newsletterService } from '@/services/supabase.service'
import { lireJeton } from '@/lib/desinscription'

// POST uniquement : un antivirus qui ouvre les liens d'un email ne désinscrit personne.
export async function POST(req: NextRequest) {
  const email = lireJeton(req.nextUrl.searchParams.get('j'))
  if (!email) return NextResponse.json({ error: 'Lien invalide' }, { status: 400 })
  try {
    await newsletterService.unsubscribe(email)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[POST /api/newsletter/desinscription]', err)
    return NextResponse.json({ error: 'Une erreur est survenue' }, { status: 500 })
  }
}
