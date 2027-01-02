import 'server-only'
import { after } from 'next/server'
import { createAdminSupabase } from '@/lib/supabase-admin'
import { emailClic } from '@/lib/portfolio-emails'
import { envoyerClic } from '@/services/portfolio-email.service'

// Liens propres à chaque candidature : /portfolio/pour/<entreprise>/<lieu>.
// Le nom de l'entreprise est lisible dans l'adresse, rien n'est à enregistrer d'avance.
// Ouvrir le lien ne compte pas : un antispam le fait aussi. Le clic est noté quand la page
// reçoit un vrai geste (souris, doigt, clavier, défilement). Ni adresse IP, ni cookie, ni appareil.
export const LIEUX = { lettre: 'la lettre', email: 'l’email', cv: 'le CV', qr: 'le QR code du CV', relance: 'la relance' } as const
export type Lieu = keyof typeof LIEUX
export type Lien = { entreprise: string; lieu: Lieu }

const BUCKET = 'portfolio-signatures'
const HEURE = 36e5
const GARDE = 731 * 864e5

export function lireLien(entreprise: string | null | undefined, lieu: string | null | undefined): Lien | null {
  if (!entreprise || !/^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])$/.test(entreprise)) return null
  return lieu && Object.hasOwn(LIEUX, lieu) ? { entreprise, lieu: lieu as Lieu } : null
}
export const nomLisible = (s: string) => s.split('-').map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(' ')

type Clic = { lieu: Lieu; date: string }

/** Note le clic et prévient Béranger, une fois par heure et par emplacement. */
export async function noterClic({ entreprise, lieu }: Lien) {
  try {
    const seau = createAdminSupabase().storage.from(BUCKET)
    const chemin = `clics/${entreprise}.json`
    const { data } = await seau.download(chemin)
    let clics: Clic[] = []
    if (data) try { clics = JSON.parse(await data.text()) } catch {}
    const maintenant = Date.now()
    clics = clics.filter(c => maintenant - Date.parse(c.date) < GARDE)
    const dernier = clics.filter(c => c.lieu === lieu).at(-1)
    if (dernier && maintenant - Date.parse(dernier.date) < HEURE) return
    clics = [...clics, { lieu, date: new Date(maintenant).toISOString() }].slice(-100)
    const { error } = await seau.upload(chemin, Buffer.from(JSON.stringify(clics)), { contentType: 'application/json', upsert: true })
    if (error) console.error('[portfolio] clic non enregistré', error)
    const m = emailClic(nomLisible(entreprise), LIEUX[lieu], clics.map(c => ({ lieu: LIEUX[c.lieu], date: c.date })))
    await envoyerClic(m)
  } catch (e) { console.error('[portfolio] clic non noté', e) }
}
export const noterClicApres = (l: Lien) => after(() => noterClic(l))

/** Ajoute à la page le signal envoyé au premier geste du visiteur. */
export function avecSignal(page: string, lien: Lien | null): string {
  if (!lien) return page
  const js = `<script>(function(){if(navigator.webdriver)return;var f=0,E=['pointermove','pointerdown','touchstart','keydown','wheel'];function g(e){if(f||!e.isTrusted||document.visibilityState!=='visible')return;f=1;E.forEach(function(n){removeEventListener(n,g)});fetch('/portfolio/pour/${lien.entreprise}/${lien.lieu}',{method:'POST',keepalive:true}).catch(function(){})}E.forEach(function(n){addEventListener(n,g,{passive:true})});history.replaceState(null,'','/portfolio')})()</script>`
  const i = page.lastIndexOf('</body>')
  return i < 0 ? page + js : page.slice(0, i) + js + page.slice(i)
}
