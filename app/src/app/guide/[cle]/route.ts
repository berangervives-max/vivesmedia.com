import { NextResponse, type NextRequest } from 'next/server'
import { estGuide, guidePour, GUIDES, verifierCommande } from '@/lib/guide'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const ENTETES = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' }

// Ouvre ou télécharge le guide avec le numéro de commande Stripe reçu après le paiement.
export async function GET(req: NextRequest, { params }: { params: Promise<{ cle: string }> }) {
  const { cle } = await params
  if (!estGuide(cle)) return new NextResponse('Page introuvable', { status: 404, headers: ENTETES })
  const { offre } = GUIDES[cle]
  const q = req.nextUrl.searchParams
  try {
    const acces = await verifierCommande(q.get('commande'), cle)
    if (acces.etat !== 'ouvert') {
      return NextResponse.redirect(new URL(`/merci?offer=${offre}&etat=${acces.etat}`, req.nextUrl.origin), { status: 303, headers: ENTETES })
    }
    return new NextResponse(await guidePour(cle, acces), {
      headers: {
        ...ENTETES, 'Content-Type': 'text/html; charset=utf-8',
        ...(q.get('telecharger') ? { 'Content-Disposition': 'attachment; filename="guide-' + cle + '.html"' } : {}),
      },
    })
  } catch (err) {
    console.error('[guide]', err)
    return NextResponse.redirect(new URL(`/merci?offer=${offre}&etat=panne`, req.nextUrl.origin), { status: 303, headers: ENTETES })
  }
}
