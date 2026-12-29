import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import type { createServiceClient } from '@/lib/supabase'
import { JOUR, raisonBlocage, type Envoi, type Fiche, type Reglages } from '@/lib/prospection-regles'

// Envois de prospection : rien ne part sans l'interrupteur général ET le feu vert
// posé sur chaque email (texte, destinataire et date exacts). Voir supabase/prospection.sql.
// Pas de pixel d'ouverture ni de lien suivi : la CNIL demande un consentement pour cela.

type Sb = ReturnType<typeof createServiceClient>

const FROM = 'Béranger Vives <contact@vivesmedia.com>'
const BASE = process.env.NEXT_PUBLIC_SITE_URL || 'https://vivesmedia.com'
// Le domaine ne reçoit pas d'email : sans vraie boîte de réponse configurée, rien ne part.
const boiteReponses = () => process.env.PROSPECT_NOTIFY_EMAIL || ''

// ── Opposition ──────────────────────────────────────────────────────────────
const signature = (id: string) =>
  createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY || '').update(`prospection-stop:${id}`).digest('hex').slice(0, 32)
export const lienStop = (id: string) => `${BASE}/api/prospection/stop?c=${id}&s=${signature(id)}`
export function signatureValide(id: string, s: string): boolean {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !/^[0-9a-f-]{36}$/.test(id) || !/^[0-9a-f]{32}$/.test(s)) return false
  return timingSafeEqual(Buffer.from(signature(id)), Buffer.from(s))
}
const NON_PARTIS = ['a_valider', 'valide', 'erreur']
export async function annulerNonPartis(sb: Sb, clientId: string) {
  const { error } = await sb.from('prospection_envois').update({ statut: 'annule' }).eq('client_id', clientId).in('statut', NON_PARTIS)
  if (error) throw error
}
export async function opposer(sb: Sb, id: string) {
  const { error } = await sb.from('site_clients').update({
    ne_pas_contacter: true, prochaine_action: null, prochaine_action_le: null,
  }).eq('id', id)
  if (error) throw error
  await annulerNonPartis(sb, id)
}

// ── Envoi ───────────────────────────────────────────────────────────────────
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
function rendu(e: Envoi) {
  const stop = lienStop(e.client_id)
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#141414">${
    e.texte.trim().split(/\n{2,}/).map(p => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, '<br>')}</p>`).join('')
  }<p style="margin:20px 0 0;font-size:13px;color:#63635F"><a href="${esc(stop)}" style="color:#63635F">Ne plus recevoir d'email de ma part</a></p></div>`
  return { html, text: `${e.texte.trim()}\n\nNe plus recevoir d'email de ma part : ${stop}`, stop }
}

async function poster(e: Envoi): Promise<string | null> {
  const { html, text, stop } = rendu(e)
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json',
      'Idempotency-Key': `prospection-${e.id}`, // une seconde tentative ne crée pas de second email
    },
    body: JSON.stringify({
      from: FROM, to: e.destinataire, reply_to: boiteReponses(), subject: e.objet, html, text,
      headers: { 'List-Unsubscribe': `<${stop}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    }),
  })
  if (!res.ok) throw new Error(`Resend ${res.status} : ${(await res.text()).slice(0, 300)}`)
  return (await res.json().catch(() => null))?.id ?? null
}

export async function lireReglages(sb: Sb): Promise<Reglages> {
  const { data } = await sb.from('prospection_reglages').select('envois_actifs,max_par_jour,delai_relance_jours').eq('id', 1).maybeSingle()
  return (data as Reglages | null) ?? { envois_actifs: false, max_par_jour: 0, delai_relance_jours: 7 }
}

const plusJours = (now: Date, n: number) => new Date(now.getTime() + n * JOUR).toISOString().slice(0, 10)

/** Envoie les emails validés et dus. Renvoie ce qui est parti et ce qui est resté bloqué. */
export async function envoyerDus(sb: Sb, now = new Date()) {
  const envoyes: string[] = [], bloques: { qui: string; raison: string }[] = []
  const r = await lireReglages(sb)
  if (!r.envois_actifs) return { envoyes, bloques }

  const aujourdhui = now.toISOString().slice(0, 10)
  const { data, error } = await sb.from('prospection_envois').select('*')
    .eq('statut', 'valide').lte('date_prevue', aujourdhui).order('date_prevue').limit(100)
  if (error) throw error
  const dus = (data ?? []) as Envoi[]
  if (!dus.length) return { envoyes, bloques }
  if (!boiteReponses()) return { envoyes, bloques: [{ qui: 'Tous', raison: 'PROSPECT_NOTIFY_EMAIL absent : les réponses seraient perdues' }] }

  // Le cron peut être relancé à la main : la limite porte sur la journée, pas sur l'exécution.
  const { count } = await sb.from('prospection_envois').select('id', { count: 'exact', head: true })
    .eq('statut', 'envoye').gte('envoye_le', `${aujourdhui}T00:00:00Z`)
  let reste = r.max_par_jour - (count ?? 0)

  const ids = [...new Set(dus.map(e => e.client_id))]
  const [{ data: fiches }, { data: premiers }] = await Promise.all([
    sb.from('site_clients').select('id,nom,entreprise,email,statut,repondu_le,ne_pas_contacter,contacte_pour').in('id', ids),
    sb.from('prospection_envois').select('*').eq('etape', 'premier').in('client_id', ids),
  ])
  for (const e of dus) {
    const f = (fiches as Fiche[] | null)?.find(x => x.id === e.client_id)
    const premier = (premiers as Envoi[] | null)?.find(x => x.client_id === e.client_id)
    const qui = f?.entreprise || f?.nom || e.destinataire
    const raison = raisonBlocage(e, f, premier, r, now)
    if (raison) { bloques.push({ qui, raison }); continue }
    if (reste <= 0) break // les suivants partent le prochain jour ouvré

    // Réservation : si deux exécutions se croisent, une seule obtient la ligne.
    const { data: pris } = await sb.from('prospection_envois').update({ statut: 'en_cours' })
      .eq('id', e.id).eq('statut', 'valide').select('id')
    if (!pris?.length) continue
    let resendId: string | null
    try {
      resendId = await poster(e)
    } catch (err) {
      const message = String(err instanceof Error ? err.message : err)
      await sb.from('prospection_envois').update({ statut: 'erreur', erreur: message }).eq('id', e.id)
      bloques.push({ qui, raison: message })
      continue
    }
    reste--
    envoyes.push(qui)
    await sb.from('prospection_envois').update({ statut: 'envoye', envoye_le: now.toISOString(), resend_id: resendId, erreur: null }).eq('id', e.id)
    await sb.from('site_clients').update({
      dernier_contact_le: aujourdhui,
      contacte_pour: f?.contacte_pour === 'emploi' || f?.contacte_pour === 'les_deux' ? 'les_deux' : 'vives_media',
      prochaine_action: e.etape === 'premier' ? 'Vérifier les réponses, puis relancer' : 'Sans réponse : classer la piste',
      prochaine_action_le: plusJours(now, r.delai_relance_jours),
    }).eq('id', e.client_id)
    await sb.from('automation_logs').insert({
      type: 'prospect_email',
      payload: { to: e.destinataire.toLowerCase(), subject: e.objet, kind: e.etape, prospect_id: e.client_id, email_id: resendId, at: now.toISOString() },
    })
  }
  return { envoyes, bloques }
}
