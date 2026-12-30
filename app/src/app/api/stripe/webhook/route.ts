import { NextRequest, NextResponse, after } from 'next/server'
import Stripe from 'stripe'
import { commandesService } from '@/services/supabase.service'
import { sendCommandePayee } from '@/services/email.service'
import { createServiceClient } from '@/lib/supabase'
import { getKnownOffer } from '@/lib/checkout-catalog'
import { GUIDES, guidesDe, lienGuide } from '@/lib/guide'
import { creerFactureAbby, isAbbyConfigured } from '@/lib/abby'

export async function POST(req: NextRequest) {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  switch (event.type) {
    // Certains moyens de paiement confirment plus tard : rien n’est remis avant l’argent.
    case 'checkout.session.async_payment_succeeded':
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      if (session.payment_status === 'unpaid') break
      const montant = (session.amount_total || 0) / 100

      // Règlement d'une facture par son lien de paiement : la facture passe en « payée ».
      if (session.payment_link) {
        const id = typeof session.payment_link === 'string' ? session.payment_link : session.payment_link.id
        const lien = await stripe.paymentLinks.retrieve(id)
        const sb = createServiceClient()
        await sb.from('factures').update({ statut: 'payee' }).eq('stripe_payment_link', lien.url)
        break
      }

      // Le compte Stripe sert aussi à d'autres sites : sans offre connue, la vente n'est pas à nous.
      const offre = getKnownOffer(session.metadata?.service ?? '')
      if (!offre) break
      const clientNom = session.customer_details?.name || ''
      const clientEmail = session.customer_details?.email || ''

      // Idempotence : Stripe peut rejouer un événement (retries) → on n'enregistre
      // pas deux fois la même commande (et donc pas deux factures).
      if (await commandesService.existsBySession(session.id)) break

      await commandesService.create({
        client_nom: clientNom,
        client_email: clientEmail,
        service: offre.slug,
        montant,
        statut: 'paye',
        stripe_session_id: session.id,
        stripe_payment_intent: session.payment_intent as string,
      })

      // Facture et emails après la réponse : Stripe n'attend pas, et une panne d'Abby
      // ne fait jamais échouer l'enregistrement de la commande.
      after(async () => {
        const nomOffre = offre.name.split(' — ')[0]
        let factureCreee = false
        if (isAbbyConfigured()) {
          try {
            factureCreee = !!(await creerFactureAbby({ clientNom, clientEmail, service: nomOffre, montant }))
          } catch (err) {
            console.error('[abby] échec création facture:', err)
          }
        }
        const champ = (cle: string) => session.custom_fields?.find(f => f.key === cle)?.text?.value ?? undefined
        await sendCommandePayee({
          nom: clientNom, email: clientEmail, offre: nomOffre, montant, mensuel: offre.mode === 'subscription',
          telephone: session.customer_details?.phone ?? undefined, entreprise: champ('entreprise'), site: champ('site_actuel') ?? session.metadata?.site, factureCreee,
          guides: guidesDe(offre.slug).map(cle => ({ nom: GUIDES[cle].nom, ou: GUIDES[cle].ou, lien: lienGuide('https://vivesmedia.com', session.id, false, cle) })),
        })
      })
      break
    }
  }

  return NextResponse.json({ received: true })
}
