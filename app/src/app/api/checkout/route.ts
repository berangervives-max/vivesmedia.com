import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { getBuyableOffer } from '@/lib/checkout-catalog'
import { guidesDe } from '@/lib/guide'

// Crée une session Stripe Checkout pour une offre packagée (achat direct).
// Le prix vient du catalogue serveur (non falsifiable). Le webhook
// /api/stripe/webhook gère ensuite checkout.session.completed.
export async function POST(req: NextRequest) {
  try {
    const { offer, site: saisi } = await req.json().catch(() => ({ offer: null, site: null }))
    const item = getBuyableOffer(String(offer ?? ''))
    if (!item) {
      return NextResponse.json({ error: 'Offre non disponible à l\'achat en ligne' }, { status: 400 })
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
    const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_SITE_URL || 'https://vivesmedia.com'

    // Le site saisi sur la page de vente suit la commande : le client ne le retape pas.
    const site = String(saisi ?? '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/?#].*$/, '')
    const siteValide = site.length <= 120 && /^[a-z0-9àâçéèêëîïôûùüÿœæ-]+(\.[a-z0-9-]+)+$/.test(site) ? site : ''
    // Le guide est remis tout de suite : aucun renseignement en plus de l'email.
    const guides = guidesDe(item.slug).length

    const session = await stripe.checkout.sessions.create({
      mode: item.mode,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'eur',
            product_data: { name: item.name },
            unit_amount: item.amountCents,
            ...(item.mode === 'subscription' ? { recurring: { interval: 'month' } } : {}),
          },
        },
      ],
      success_url: `${origin}/merci?offer=${item.slug}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${item.page ?? `/services/${item.slug}`}?achat=annule`,
      metadata: { service: item.slug, offer_name: item.name, ...(siteValide ? { site: siteValide } : {}) },
      // Couleurs de l’agence pour ces ventes seulement : le compte Stripe sert aussi à d’autres sites.
      branding_settings: { display_name: 'vivesmedia.com', button_color: '#141414', background_color: '#ffffff', border_style: 'rounded' },
      allow_promotion_codes: true,
      billing_address_collection: 'auto',
      // Capté une fois pour toutes à l'achat : évite de devoir recontacter le client
      // juste pour récupérer son téléphone, le nom de son entreprise ou son site actuel.
      ...(guides ? { custom_text: { submit: { message: guides > 1 ? 'Les quatre guides s’ouvrent juste après le paiement. Les liens arrivent aussi par email.' : 'Le guide s’ouvre juste après le paiement. Le lien arrive aussi par email.' } } } : { phone_number_collection: { enabled: true }, custom_fields: [
        {
          key: 'entreprise',
          label: { type: 'custom' as const, custom: 'Nom de votre entreprise' },
          type: 'text' as const,
          optional: true,
        },
        {
          key: 'site_actuel',
          label: { type: 'custom' as const, custom: 'URL de votre site actuel (si vous en avez un)' },
          type: 'text' as const,
          optional: true,
          ...(siteValide ? { text: { default_value: siteValide } } : {}),
        },
      ] }),
    })

    return NextResponse.json({ url: session.url })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur lors de la création du paiement'
    console.error('[POST /api/checkout]', message)
    return NextResponse.json({ error: 'Le paiement ne s’est pas ouvert' }, { status: 500 })
  }
}
