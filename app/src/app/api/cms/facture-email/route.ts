import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { createServiceClient } from '@/lib/supabase'
import { ADMIN, sendFacture } from '@/services/email.service'

// Envoi d'une facture depuis le back-office. La clé d'envoi n'existe que sur le serveur :
// appeler sendFacture() depuis une page n'envoie rien. Corps : { id }. Réponse : { success } ou { error }.
export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user?.email !== ADMIN) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const { id } = await req.json().catch(() => ({}))
  if (!id) return NextResponse.json({ error: 'Facture manquante' }, { status: 400 })
  const sb = createServiceClient()
  const { data: f } = await sb.from('factures').select('*').eq('id', id).single()
  if (!f) return NextResponse.json({ error: 'Facture introuvable' }, { status: 404 })
  if (!f.client_email) return NextResponse.json({ error: 'Cette facture n’a pas d’email client' }, { status: 400 })
  if (!(await sendFacture(f))) return NextResponse.json({ error: 'L’email n’est pas parti. Réessayez.' }, { status: 502 })
  await sb.from('factures').update({ statut: 'envoyee' }).eq('id', id)
  return NextResponse.json({ success: true })
}
