import { NextRequest, NextResponse, after } from 'next/server'
import { devisService } from '@/services/supabase.service'
import { ADMIN, send } from '@/services/email.service'
import { bouton, esc, fiche, gabarit } from '@/lib/email-gabarit'

// Chemin FAIBLE FRICTION : « rappel gratuit » avec juste nom + téléphone.
// Pas d'email/OTP (le téléphone est le canal). Crée un lead + notifie l'admin.
const normPhone = (t: string) => t.replace(/[\s.\-]/g, '').replace(/^\+33/, '0')

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    if (typeof body.website === 'string' && body.website.trim() !== '') return NextResponse.json({ success: true }) // honeypot
    const nom = String(body.nom ?? '').trim()
    const tel = normPhone(String(body.telephone ?? ''))
    if (!nom || nom.length > 120) return NextResponse.json({ error: 'Nom requis' }, { status: 400 })
    if (!/^0[1-9]\d{8}$/.test(tel)) return NextResponse.json({ error: 'Numéro de téléphone invalide' }, { status: 400 })

    const devis = await devisService.create({
      nom, email: '', telephone: tel, service: 'rappel', budget: '',
      message: 'Demande de RAPPEL (chemin rapide).', statut: 'nouveau', lu: false,
    })

    after(() => send(ADMIN, `À rappeler : ${nom}, ${tel}`, gabarit({
      titre: `${esc(nom)} demande un rappel`, signature: false, corps: fiche([['Téléphone', tel]]) + bouton('Appeler', `tel:${tel}`),
    }), { from: 'vivesmedia.com <contact@vivesmedia.com>' }))
    return NextResponse.json({ success: true, id: devis.id })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
