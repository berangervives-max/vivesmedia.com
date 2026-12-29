import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { createServiceClient } from '@/lib/supabase'
import { annulerNonPartis, lireReglages, opposer } from '@/lib/prospection'
import { ADMIN } from '@/services/email.service'

// Actions du back-office sur les envois de prospection (administrateur seul).
// GET  : réglages + envois avec leur fiche.
// POST { action, id } : valider | annuler | reponses_verifiees (id = envoi)
//                       a_repondu | opposition (id = fiche) ; activer | desactiver (sans id)
async function admin() {
  const sb = await createServerSupabaseClient()
  const { data: { user } } = await sb.auth.getUser()
  return user?.email === (process.env.ADMIN_EMAIL || ADMIN)
}
const refus = () => NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
const NON_PARTIS = ['a_valider', 'valide', 'erreur']

export async function GET() {
  if (!(await admin())) return refus()
  const sb = createServiceClient()
  const { data, error } = await sb.from('prospection_envois')
    .select('*, client:site_clients(id,nom,entreprise,email,telephone,ville,site_web,dirigeant,fonction,potentiel,constat,verifie_le,source_contact,contacte_pour,repondu_le,ne_pas_contacter)')
    .order('date_prevue', { ascending: true, nullsFirst: false }).limit(1000)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ reglages: await lireReglages(sb), envois: data })
}

export async function POST(req: NextRequest) {
  if (!(await admin())) return refus()
  const { action, id, texte, objet, destinataire, date_prevue } = await req.json().catch(() => ({}))
  const sb = createServiceClient()
  const now = new Date().toISOString()
  const erreur = (e: unknown) => NextResponse.json({ error: (e as { message?: string })?.message || 'Erreur' }, { status: 400 })
  const fini = (error: unknown, lignes: unknown[] | null) => error ? erreur(error)
    : !lignes?.length ? NextResponse.json({ error: 'Cette ligne a changé entre-temps : rechargez la page.' }, { status: 409 })
      : NextResponse.json({ ok: true })

  if (action === 'activer' || action === 'desactiver') {
    const { data, error } = await sb.from('prospection_reglages').update({ envois_actifs: action === 'activer' }).eq('id', 1).select('id')
    return fini(error, data)
  }
  if (typeof id !== 'string') return NextResponse.json({ error: 'id requis' }, { status: 400 })

  if (action === 'valider') {
    // L'écran renvoie ce qui a été lu : si la ligne a changé entre-temps, le feu vert est refusé.
    if (!texte || !objet || !destinataire || !date_prevue) return NextResponse.json({ error: 'texte, objet, destinataire et date_prevue requis' }, { status: 400 })
    const { data: e } = await sb.from('prospection_envois').select('texte,objet,destinataire,date_prevue').eq('id', id).maybeSingle()
    if (!e || e.texte !== texte || e.objet !== objet || e.destinataire !== destinataire || e.date_prevue !== date_prevue) return fini(null, [])
    const { data, error } = await sb.from('prospection_envois').update({ statut: 'valide', feu_vert_le: now, erreur: null })
      .eq('id', id).in('statut', ['a_valider', 'erreur']).select('id')
    return fini(error, data)
  }
  if (action === 'annuler') {
    const { data, error } = await sb.from('prospection_envois').update({ statut: 'annule' }).eq('id', id).in('statut', NON_PARTIS).select('id')
    return fini(error, data)
  }
  if (action === 'reponses_verifiees') {
    const { data, error } = await sb.from('prospection_envois').update({ reponses_verifiees_le: now }).eq('id', id).eq('etape', 'relance').select('id')
    return fini(error, data)
  }
  if (action === 'a_repondu') {
    const { data, error } = await sb.from('site_clients').update({ repondu_le: now, prochaine_action: 'Répondre au prospect', prochaine_action_le: now.slice(0, 10) }).eq('id', id).select('id')
    if (error || !data?.length) return fini(error, data)
    try { await annulerNonPartis(sb, id) } catch (e) { return erreur(e) }
    return fini(null, data)
  }
  if (action === 'opposition') {
    try { await opposer(sb, id); return NextResponse.json({ ok: true }) } catch (e) { return erreur(e) }
  }
  return NextResponse.json({ error: 'action inconnue' }, { status: 400 })
}
