import { NextRequest, NextResponse, after } from 'next/server'
import { newsletterService } from '@/services/supabase.service'
import { sendInscriptionLettre } from '@/services/email.service'

export async function POST(req: NextRequest) {
  try {
    const { email, website } = await req.json()
    // Honeypot anti-bot : champ piège rempli → succès simulé, aucune inscription
    if (typeof website === 'string' && website.trim() !== '') {
      return NextResponse.json({ success: true })
    }
    if (!email || typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Email invalide' }, { status: 400 })
    }
    const adresse = email.trim().toLowerCase()
    const nouveau = await newsletterService.subscribe(adresse)
    if (nouveau) after(() => sendInscriptionLettre(adresse))
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[POST /api/newsletter]', err)
    return NextResponse.json({ error: 'Une erreur est survenue' }, { status: 500 })
  }
}
