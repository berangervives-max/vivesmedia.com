import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { createAdminSupabase } from '@/lib/supabase-admin'
import { ADMIN } from '@/services/email.service'

export const dynamic = 'force-dynamic'

// Journal des automatisations, lu par l'écran /cms/automations. Admin uniquement.
export async function GET() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user?.email !== ADMIN) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const { data, error } = await createAdminSupabase()
    .from('automation_logs').select('type,payload,created_at').order('created_at', { ascending: false }).limit(60)
  if (error) return NextResponse.json({ error: 'Journal illisible' }, { status: 500 })
  return NextResponse.json({ logs: data ?? [] })
}
