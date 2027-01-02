import { ADMIN, send } from '@/services/email.service'
import { emailAlerteSignature, emailMessage, emailSansMessage, emailSignataire, type Email } from '@/lib/portfolio-emails'
import { purger, visiteursSilencieux, type Preuve } from '@/lib/dossier'

const EXPEDITEUR = 'Béranger Vivès <contact@vivesmedia.com>'
// Email automatique au signataire : texte relu et activé par Béranger le 29/12/2026.
const EMAIL_SIGNATAIRE_ACTIF = true

export async function envoyerSignature(p: Preuve, geste: boolean) {
  const alerte = emailAlerteSignature(p)
  const envois = [send(ADMIN, alerte.sujet, alerte.html, { replyTo: p.email })]
  if (EMAIL_SIGNATAIRE_ACTIF && geste) {
    const m = emailSignataire(p)
    envois.push(send(p.email, m.sujet, m.html, { from: EXPEDITEUR, replyTo: ADMIN }))
  }
  await Promise.allSettled(envois)
}

export function envoyerMessage(v: { nom: string; email: string; entreprise: string }, sujet: string, texte: string) {
  const m = emailMessage(v, sujet, texte)
  return send(ADMIN, m.sujet, m.html, { replyTo: v.email }).catch(() => false)
}

/** Alerte de clic sur un lien de candidature. */
export const envoyerClic = (m: Email) => send(ADMIN, m.sujet, m.html).catch(() => false)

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
