import { NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase'
import { opposer, signatureValide } from '@/lib/prospection'

// Lien « Ne plus recevoir d'email ». Le GET n'enregistre rien : les antivirus de messagerie
// ouvrent les liens tout seuls. L'opposition est prise en compte au clic sur le bouton (POST),
// ou par le bouton de désinscription de la messagerie (List-Unsubscribe-Post).
const page = (titre: string, corps: string, status = 200) => new Response(
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${titre}</title></head><body style="margin:0;background:#fff;color:#141414;font:17px/1.6 Arial,sans-serif"><main style="max-width:520px;margin:15vh auto;padding:0 24px"><h1 style="font-size:28px;line-height:1.2;margin:0 0 16px">${titre}</h1>${corps}</main></body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })

const lire = (req: NextRequest) => ({ c: req.nextUrl.searchParams.get('c') || '', s: req.nextUrl.searchParams.get('s') || '' })
const invalide = () => page('Lien incomplet', '<p>Répondez simplement « stop » à l’email reçu, et je ne vous écrirai plus.</p>', 400)

export async function GET(req: NextRequest) {
  const { c, s } = lire(req)
  if (!signatureValide(c, s)) return invalide()
  return page('Ne plus recevoir d’email', '<p>Confirmez, et Vives Media ne vous écrira plus.</p><form method="post"><button style="min-height:52px;padding:0 24px;border:0;border-radius:6px;background:#141414;color:#fff;font-size:16px;cursor:pointer">Ne plus m’écrire</button></form>')
}

export async function POST(req: NextRequest) {
  const { c, s } = lire(req)
  if (!signatureValide(c, s)) return invalide()
  try {
    await opposer(createServiceClient(), c)
  } catch (e) {
    console.error('[prospection/stop]', e)
    return page('Un problème est survenu', '<p>Votre demande n’a pas pu être enregistrée. Répondez « stop » à l’email reçu, et je ne vous écrirai plus.</p>', 500)
  }
  return page('C’est noté', '<p>Vous ne recevrez plus d’email de Vives Media.</p>')
}
