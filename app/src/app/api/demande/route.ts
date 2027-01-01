import { NextRequest, NextResponse, after } from 'next/server'
import { devisService } from '@/services/supabase.service'
import { ADMIN, send } from '@/services/email.service'
import { bouton, esc, fiche, gabarit, SITE } from '@/lib/email-gabarit'
import { libelle } from '@/lib/libelles-devis'
import { contactValide, emailValide } from '@/lib/demande'
import { offreVendue } from '@/data/offres-data'

// Formulaire à trois champs : nom, téléphone OU email, métier. Sans code à recevoir.
// L’adresse n’étant pas vérifiée, aucun email ne part vers le visiteur : seul Béranger est prévenu.
const SUJETS: Record<string, string> = { geo: 'Test de visibilité GEO', site: 'Un site', audit: 'Un audit', choix: 'À définir ensemble' }

export async function POST(req: NextRequest) {
  try {
    const b = await req.json().catch(() => ({}))
    if (typeof b.website === 'string' && b.website.trim() !== '') return NextResponse.json({ success: true }) // champ piège
    const lire = (x: unknown) => (typeof x === 'string' ? x.trim() : '')
    const nom = lire(b.nom), contact = lire(b.contact), metier = lire(b.metier), formule = lire(b.formule).slice(0, 80)
    const sujet = Object.hasOwn(SUJETS, lire(b.sujet)) ? lire(b.sujet) : 'choix'
    if (nom.length < 2 || nom.length > 120) return NextResponse.json({ error: 'Écrivez votre nom.' }, { status: 400 })
    if (contact.length > 254 || !contactValide(contact)) return NextResponse.json({ error: 'Ce numéro ou cet email est incomplet.' }, { status: 400 })
    if (metier.length < 2 || metier.length > 1000) return NextResponse.json({ error: 'Indiquez votre métier en quelques mots.' }, { status: 400 })

    const parEmail = emailValide(contact)
    const service = offreVendue(lire(b.service)) ? lire(b.service) : ''
    const objet = service ? libelle(service) : SUJETS[sujet]
    const message = [`Demande : ${SUJETS[sujet]}`, `Métier et site : ${metier}`, formule && `Formule souhaitée : ${formule}`].filter(Boolean).join('\n')

    const devis = await devisService.create({
      nom, email: parEmail ? contact.toLowerCase() : '', telephone: parEmail ? '' : contact,
      service: service || (sujet === 'choix' ? 'a-definir' : SUJETS[sujet]), budget: '', message, statut: 'nouveau', lu: false,
    })

    after(() => send(ADMIN, `${objet} : ${nom}`, gabarit({
      titre: `${esc(nom)} attend votre réponse`, apercu: objet, signature: false,
      corps: fiche([['Demande', objet], [parEmail ? 'Email' : 'Téléphone', contact], ['Métier et site', metier], ['Formule', formule]])
        + bouton('Ouvrir la demande', `${SITE}/cms/devis`),
    }), { from: 'vivesmedia.com <contact@vivesmedia.com>', ...(parEmail ? { replyTo: contact } : {}) }))
    return NextResponse.json({ success: true, id: devis.id })
  } catch (err) {
    console.error('[POST /api/demande]', err)
    return NextResponse.json({ error: 'L’envoi n’a pas fonctionné. Réessayez dans un instant, ou écrivez à contact@vivesmedia.com.' }, { status: 500 })
  }
}
