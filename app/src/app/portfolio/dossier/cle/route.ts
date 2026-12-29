import { NextResponse } from 'next/server'
import { clePublique } from '@/lib/dossier'

// Clé PUBLIQUE de chiffrement : elle sert à préparer le dossier, jamais à le lire.
export const dynamic = 'force-dynamic'
export async function GET() {
  return new NextResponse(clePublique(), { headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } })
}
