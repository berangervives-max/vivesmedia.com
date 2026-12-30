import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { createServiceClient } from '@/lib/supabase'
import { ADMIN } from '@/services/email.service'
import { getVisitesReseaux } from '@/lib/google-data'
import { connecter, relever } from '@/lib/instagram'

export const maxDuration = 60

// Statistiques des posts (administrateur seul).
// GET ?jours=     : état du compte Instagram et visites du site venues des réseaux
// POST { action } : connecter (jeton) | relever | deconnecter
async function admin() {
  const sb = await createServerSupabaseClient()
  const { data: { user } } = await sb.auth.getUser()
  return user?.email === (process.env.ADMIN_EMAIL || ADMIN)
}
const refus = () => NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

export async function GET(req: NextRequest) {
  if (!(await admin())) return refus()
  const jours = Math.min(365, Math.max(7, Number(req.nextUrl.searchParams.get('jours')) || 90))
  const [cx, visites] = await Promise.all([
    createServiceClient().from('social_connexions').select('compte,expire_le,releve_le,erreur').eq('reseau', 'instagram').maybeSingle(),
    getVisitesReseaux(jours).catch(() => null),
  ])
  return NextResponse.json({ instagram: cx.data ?? null, visites })
}

export async function POST(req: NextRequest) {
  if (!(await admin())) return refus()
  const { action, jeton } = await req.json().catch(() => ({}))
  const sb = createServiceClient()
  try {
    if (action === 'connecter') {
      const j = String(jeton || '').trim()
      if (j.length < 40 || /\s/.test(j)) return NextResponse.json({ error: 'Ce jeton est incomplet. Copiez-le en entier depuis Meta.' }, { status: 400 })
      await connecter(sb, j)
      return NextResponse.json({ ok: true, ...(await relever(sb)) })
    }
    if (action === 'relever') {
      const r = await relever(sb)
      return r ? NextResponse.json({ ok: true, ...r }) : NextResponse.json({ error: 'Aucun compte Instagram n’est relié.' }, { status: 400 })
    }
    if (action === 'deconnecter') {
      const { error } = await sb.from('social_connexions').delete().eq('reseau', 'instagram')
      if (error) throw new Error(error.message)
      return NextResponse.json({ ok: true })
    }
    return NextResponse.json({ error: 'Action inconnue' }, { status: 400 })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Relevé impossible.' }, { status: 502 })
  }
}
