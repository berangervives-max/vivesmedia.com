import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import JsonLd from '@/components/seo/JsonLd'
import { Ouverture, Questions } from '@/components/vm/Blocs'
import CtaSection from '@/components/home/CtaSection'
import ProcessSection from '@/components/home/ProcessSection'
import WorkSection from '@/components/home/WorkSection'
import PrixSection from '@/components/home/PrixSection'
import { getOffres } from '@/components/vm/offres'
import { faqSchema, breadcrumbSchema, SITE_URL, LOCALBUSINESS_ID } from '@/lib/schema'
import { CITIES, type City } from '@/lib/cities-data'

type Local = { titre: string; accroche: string; titreIntro: string; intro: React.ReactNode; lieux: { nom: string; href?: string }[]; faq: { q: string; a: string }[] }

/** Gabarit commun aux pages locales : seul le texte change d'une ville à l'autre. */
export async function PageLocale({ titre, accroche, titreIntro, intro, lieux, faq }: Local) {
  const offres = await getOffres()
  return (
    <>
      <Ouverture titre={titre} texte={accroche}>
        <div className="vm-cta"><Link href="/contact" className="vm-btn">Demander un devis <ArrowRight aria-hidden /></Link><Link href="/realisations" className="vm-btn vm-btn-l">Voir les réalisations</Link></div>
      </Ouverture>
      <section className="vm-s"><div className="vm-w vm-loc"><h2>{titreIntro}</h2><div>{intro}</div></div></section>
      <PrixSection offres={offres} />
      <WorkSection />
      <ProcessSection />
      <section className="vm-s"><div className="vm-w vm-loc">
        <h2>Où je me déplace</h2>
        <div><ul className="vm-lieux">{lieux.map(l => <li key={l.nom}>{l.href ? <Link href={l.href}>{l.nom}</Link> : <span>{l.nom}</span>}</li>)}</ul><p>Je travaille à distance avec le reste de la France.</p></div>
      </div></section>
      <Questions titre="Les questions qu’on me pose ici" items={faq} />
      <CtaSection />
    </>
  )
}

export default function CityLanding({ city }: { city: City }) {
  // Le prestataire est le node LocalBusiness (ProfessionalService) du graphe global,
  // et non plus l'Organization : c'est lui qui porte l'adresse, les coordonnées GPS
  // et le priceRange, donc c'est lui qui produit le signal SEO local.
  //
  // ⚠️ On ne crée VOLONTAIREMENT pas un LocalBusiness distinct par ville.
  // vivesmedia.com n'a qu'un seul établissement réel (Avignon) et travaille en
  // full remote. Déclarer 4 LocalBusiness « à Orange », « à Nîmes »… avec la même
  // adresse avignonnaise reviendrait à inventer des établissements inexistants :
  // c'est exactement ce que Google sanctionne (données structurées trompeuses).
  // La modélisation correcte pour un prestataire mono-site qui rayonne est celle
  // déjà en place : UN LocalBusiness + `areaServed` listant les villes couvertes.
  const cityServiceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `Création de site internet sur-mesure à ${city.city}`,
    serviceType: 'Création de site internet',
    provider: { '@id': LOCALBUSINESS_ID },
    areaServed: { '@type': 'City', name: city.city, containedInPlace: { '@type': 'AdministrativeArea', name: city.dept } },
    url: `${SITE_URL}/${city.slug}`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/${city.slug}` },
    description: `Création de sites internet vitrines, e-commerce et sur-mesure à ${city.city} (${city.dept}, ${city.deptNum}) : design UX/UI, SEO et automatisation inclus.`,
  }

  // Maillage interne : les autres villes + la page département
  const others = Object.values(CITIES).filter((c) => c.slug !== city.slug)

  return (
    <>
      <JsonLd data={cityServiceSchema} />
      <JsonLd data={faqSchema(city.faq)} />
      <JsonLd data={breadcrumbSchema([
        { name: 'Accueil', url: SITE_URL },
        { name: `Freelance web ${city.city}`, url: `${SITE_URL}/${city.slug}` },
      ])} />
      <PageLocale
        titre={`Freelance web à ${city.city}`}
        accroche={`Je crée des sites internet sur mesure pour les entreprises et les indépendants de ${city.city} et des environs. Devis gratuit sous 24 h.`}
        titreIntro={`Votre site internet à ${city.city}`}
        intro={city.intro.map((p, i) => <p key={i} dangerouslySetInnerHTML={{ __html: p.replace(/ — /g, ', ') }} />)}
        lieux={[...[city.city, ...city.nearby].map(nom => ({ nom, href: others.find(c => c.city === nom) ? `/${others.find(c => c.city === nom)!.slug}` : undefined })), ...others.filter(c => !city.nearby.includes(c.city)).map(c => ({ nom: c.city, href: `/${c.slug}` })), { nom: 'Tout le Vaucluse', href: '/freelance-web-vaucluse' }]}
        faq={city.faq}
      />
    </>
  )
}
