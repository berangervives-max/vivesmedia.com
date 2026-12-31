import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { SERVICES_DATA, getServiceBySlug } from '@/data/services-data'
import JsonLd from '@/components/seo/JsonLd'
import TrackView from '@/components/analytics/TrackView'
import BuyButton from '@/components/ui/BuyButton'
import Paiement from '@/components/ui/Paiement'
import { VISUEL } from '@/components/vm/Visuels'
import Arrivee from '@/components/vm/Arrivee'
import { Capture, Navigateur, Telephone } from '@/components/vm/Ecrans'
import { Etapes, Ouverture, Questions } from '@/components/vm/Blocs'
import { net } from '@/components/vm/texte'
import CtaSection from '@/components/home/CtaSection'
import { offreVendue } from '@/data/offres-data'
import Delais from '@/components/home/Delais'
import { getBuyableOffer } from '@/lib/checkout-catalog'
import { serviceSchema, faqSchema, breadcrumbSchema, SITE_URL } from '@/lib/schema'

export async function generateStaticParams() {
  return SERVICES_DATA.map(s => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const service = getServiceBySlug(slug)
  if (!service) return {}
  return {
    title: net(`${service.title}, ${service.price}`),
    description: net(service.problem ?? service.description),
    alternates: { canonical: `https://vivesmedia.com/services/${slug}` },
  }
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const s = getServiceBySlug(slug)
  if (!s) notFound()
  const buyable = getBuyableOffer(s.slug)
  const vendue = offreVendue(s.slug)
  const suite = (vendue?.ensuite ?? []).map(offreVendue).filter(o => o !== undefined)
  const buyLabel = buyable
    ? (buyable.mode === 'subscription'
        ? `Souscrire en ligne à ${buyable.amountCents / 100}€/mois`
        : `Acheter en ligne à ${buyable.amountCents / 100}€`)
    : ''

  return (
    <>
      <TrackView event="service_viewed" props={{ slug: s.slug, title: s.title, price: s.price }} />
      <JsonLd data={serviceSchema(s)} />
      {s.faq && s.faq.length > 0 && <JsonLd data={faqSchema(s.faq)} />}
      <JsonLd data={breadcrumbSchema([
        { name: 'Accueil', url: SITE_URL },
        { name: 'Services', url: `${SITE_URL}/services` },
        { name: s.title, url: `${SITE_URL}/services/${s.slug}` },
      ])} />

      <Ouverture titre={net(s.title).replace('e-commerce', 'e\u2011commerce')} texte={net(s.tagline)} famille={VISUEL[s.slug]?.famille} visuel={<Arrivee className="ou-v" seuil={0.1}>{VISUEL[s.slug]?.v}</Arrivee>}>
        <p className="vm-montant">{net(s.price)}</p>
        <p className="vm-ouv-n">{net(s.priceNote)}</p>
        <div className="vm-cta">
          {buyable && <BuyButton offer={buyable.slug} mode={buyable.mode} price={buyable.amountCents / 100} label={net(buyLabel)} />}
          <Link href={`/contact?service=${s.slug}`} className={`vm-btn ${buyable ? 'vm-btn-l' : ''}`}>Demander un devis <ArrowRight aria-hidden /></Link>
        </div>
        {buyable && <><Paiement /><p className="vm-ouv-n">Facture envoyée par email.</p></>}
      </Ouverture>

      {vendue && <section className="es" aria-label="L’essentiel"><dl className="vm-w"><div><dt>Vous recevez</dt><dd>{net(vendue.recoit)}</dd></div><div><dt>Délai</dt><dd>{net(vendue.delai)}</dd></div><div><dt>Règlement</dt><dd>{net(vendue.reglement)}</dd></div></dl></section>}

      {s.problem && <section className="vm-s vm-pb"><div className="vm-w"><h2>{net(s.problem)}</h2><p>{net(s.description)}</p></div></section>}

      {s.resultat && (
        <section className="vm-s so">
          <div className="vm-w">
            <p className="so-n">{net(s.resultat.valeur)}</p>
            <div>
              <h2>{net(s.resultat.titre)}</h2>
              <p>{net(s.resultat.texte)}</p>
              <small>{net(s.resultat.source)}</small>
              <Link href={`/resultats#${s.resultat.ancre}`} className="vm-lien">Voir comment j’ai procédé <ArrowRight aria-hidden /></Link>
            </div>
          </div>
        </section>
      )}

      <section className="vm-s vm-gris">
        <div className="vm-w">
          <div className="vm-tete"><h2>Ce qui est compris</h2></div>
          <ul className="vm-inc">{s.features.map(f => <li key={f.title}><h3>{net(f.title)}</h3><p>{net(f.desc)}</p></li>)}</ul>
          {s.exclus && <p className="so-x"><b>Non compris</b>{net(s.exclus.join(' · '))}</p>}
        </div>
      </section>

      {s.pricing && (
        <section className="vm-s vm-noir">
          <div className="vm-w">
            <div className="vm-tete"><h2>{s.slug.startsWith('site-') ? 'Deux façons de payer' : 'Choisissez votre formule'}</h2></div>
            <div className="vm-prix-g" data-n={s.pricing.length}>
              {s.pricing.map(plan => (
                <article key={plan.name}>
                  <h3>{net(plan.name)}</h3>
                  <p className="vm-montant">{net(plan.price)}</p>
                  <p className="vm-cond">{plan.note ? net(plan.note) : ''}</p>
                  <ul>{plan.features.map(f => <li key={f}>{net(f)}</li>)}</ul>
                  <Link href={`/contact?service=${s.slug}&formule=${encodeURIComponent(`${plan.name} · ${plan.price}`)}`} className="vm-btn">Choisir cette formule <ArrowRight aria-hidden /></Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {s.slug === 'site-vitrine' ? <Delais /> : (
        <section className="vm-s"><div className="vm-w"><div className="vm-tete"><h2>Comment ça se passe</h2></div><Etapes items={s.process} /></div></section>
      )}

      {s.proof && (
        <section className="vm-w">
          <Link href={s.proof.href} className="vm-pj vm-pj-a">
            <div className="vm-pj-t"><p className="vm-pj-n">Vives Reports<span>Site client</span></p><h2 className="vm-h3">{net(s.proof.projectName)}</h2><p>{net(s.proof.caption)}</p><span className="vm-lien">Voir le projet <ArrowRight aria-hidden /></span></div>
            <div className="vm-pj-i">
              <Navigateur url="vivesreports.com"><Capture src="/images/vm/ecrans/vives-reports.webp" alt="Le site Vives Reports sur ordinateur" sizes="(max-width: 900px) 90vw, 50vw" /></Navigateur>
              <Telephone><Capture src="/images/vm/ecrans/vives-reports-mobile.webp" alt="Le site Vives Reports sur téléphone" sizes="220px" /></Telephone>
            </div>
          </Link>
        </section>
      )}

      {s.forWhom && (
        <section className="vm-s">
          <div className="vm-w">
            <div className="vm-tete"><h2>Est-ce fait pour vous&nbsp;?</h2></div>
            <div className="vm-pq">
              <div><h3>Oui, si</h3><ul>{s.forWhom.yes.map(x => <li key={x}>{net(x)}</li>)}</ul></div>
              {s.forWhom.no && s.forWhom.no.length > 0 && <div><h3>Plutôt autre chose, si</h3><ul>{s.forWhom.no.map(x => <li key={x.text}>{x.link ? <Link href={x.link} className="vm-lien">{net(x.text)}</Link> : net(x.text)}</li>)}</ul></div>}
            </div>
          </div>
        </section>
      )}

      <Questions titre="Vos questions" items={s.faq} />
      {suite.length > 0 && (
        <section className="vm-s">
          <div className="vm-w">
            <div className="vm-tete"><h2>Et ensuite&nbsp;?</h2><p>Rien d’obligatoire. Ce que mes clients peuvent ajouter après cette étape.</p></div>
            <ul className="vm-liste ta">{suite.map(o => <li key={o.id}><Link href={o.href}><b>{net(o.nom)}</b><span>{net(o.recoit)}</span><strong>{net(o.prix)}</strong><ArrowRight aria-hidden /></Link></li>)}</ul>
          </div>
        </section>
      )}
      <CtaSection titre={s.slug.startsWith('site-') || s.slug === 'maintenance' ? undefined : 'Parlons de votre projet'} />
    </>
  )
}
