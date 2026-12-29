import { ADMIN, send } from '@/services/email.service'
import { emailAlerteSignature, emailMessage, emailSansMessage, emailSignataire } from '@/lib/portfolio-emails'
import { purger, visiteursSilencieux, type Preuve } from '@/lib/dossier'

const EXPEDITEUR = 'Béranger Vivès <contact@vivesmedia.com>'
// Email automatique au signataire : actif seulement après relecture du texte par Béranger.
const EMAIL_SIGNATAIRE_ACTIF = false

export async function envoyerSignature(p: Preuve) {
  const alerte = emailAlerteSignature(p)
  const envois = [send(ADMIN, alerte.sujet, alerte.html, { replyTo: p.email })]
  if (EMAIL_SIGNATAIRE_ACTIF) {
    const m = emailSignataire(p)
    envois.push(send(p.email, m.sujet, m.html, { from: EXPEDITEUR, replyTo: ADMIN }))
  }
  await Promise.allSettled(envois)
}

export function envoyerMessage(v: { nom: string; email: string; entreprise: string }, sujet: string, texte: string) {
  const m = emailMessage(v, sujet, texte)
  return send(ADMIN, m.sujet, m.html, { replyTo: v.email }).catch(() => false)
}

/** Chaque jour : prévient Béranger des lecteurs restés silencieux, une fois par personne. */
export async function suiviQuotidien() {
  try {
    await purger()
    const { personnes, marquer } = await visiteursSilencieux()
    if (!personnes.length) return { silencieux: 0 }
    const m = emailSansMessage(personnes)
    if (await send(ADMIN, m.sujet, m.html)) await marquer()
    return { silencieux: personnes.length }
  } catch (e) {
    console.error('[portfolio] suivi quotidien', e)
    return { erreur: true }
  }
}
