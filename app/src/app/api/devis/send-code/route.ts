import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { validateEmail } from '@/lib/email-validation'
import { createServiceClient } from '@/lib/supabase'
import { send } from '@/services/email.service'
import { gabarit, paragraphe } from '@/lib/email-gabarit'

// Envoie un code à 6 chiffres sur l'email saisi, pour PROUVER qu'il est réel
// avant d'accepter le devis. Stateless : le code est scellé dans un token HMAC
// (aucune table). Le client renvoie ce token + le code à /api/devis.

const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.CRON_SECRET || 'dev-secret'

// Domaines d'emails jetables / temporaires les plus courants → refusés.
const DISPOSABLE = /(mailinator|yopmail|guerrillamail|10minutemail|tempmail|temp-mail|trashmail|getnada|sharklasers|maildrop|throwaway|fakeinbox|dispostable|moakt|emailondeck|mohmal|spam4|mintemail|tmpmail)\./i

export function signCode(payload: object): string {
  const p = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', SECRET).update(p).digest('base64url')
  return `${p}.${sig}`
}

export async function POST(req: NextRequest) {
  const { email } = await req.json().catch(() => ({}))
  if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Email invalide' }, { status: 400 })
  }
  if (DISPOSABLE.test(email)) {
    return NextResponse.json({ error: 'Les adresses email temporaires ne sont pas acceptées. Utilisez votre vraie adresse.' }, { status: 400 })
  }

  // Validation de délivrabilité réelle (s'active dès qu'une clé API est posée).
  const check = await validateEmail(email)
  // Tracking : on journalise chaque vérification (succès/échec) pour le suivi CMS.
  try {
    createServiceClient().from('automation_logs').insert({
      type: 'email_validation',
      payload: { email: email.toLowerCase(), ok: check.ok, status: check.status, provider: check.provider, skipped: !!check.skipped, at: new Date().toISOString() },
    }).then(() => {}, () => {})
  } catch { /* best-effort */ }
  if (!check.ok) {
    return NextResponse.json({ error: 'Cette adresse email semble invalide ou injoignable. Vérifiez-la ou utilisez « Continuer avec Google ».' }, { status: 400 })
  }

  const code = String(crypto.randomInt(100000, 1000000))
  const token = signCode({ email: email.toLowerCase(), code, exp: Date.now() + 10 * 60 * 1000 }) // 10 min

  const ok = await send(email, `Votre code : ${code}`, gabarit({
    titre: 'Votre code de vérification', apercu: 'Valable 10 minutes.', signature: false,
    corps: `<p style="margin:0 0 20px;font-size:34px;line-height:1;font-weight:600;letter-spacing:.16em;color:#141414">${code}</p>` + paragraphe('Saisissez-le sur la page de contact pour envoyer votre demande de devis. Il est valable 10 minutes.'),
    pied: 'Vous n’avez rien demandé sur vivesmedia.com ? Ignorez cet email.',
  }))
  if (!ok) return NextResponse.json({ error: 'Le code n’a pas pu partir. Réessayez dans un instant.' }, { status: 502 })
  return NextResponse.json({ ok: true, token })
}
