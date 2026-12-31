/* eslint-disable @next/next/no-img-element -- images du back-office, domaines et proportions variables */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { getProjets, getProjet } from '@/lib/projets-live'
import JsonLd from '@/components/seo/JsonLd'
import { Navigateur, Telephone } from '@/components/vm/Ecrans'
import { net, STATUT } from '@/components/vm/texte'
import CtaSection from '@/components/home/CtaSection'
import BeforeAfter from '@/components/ui/BeforeAfter'
import { realisationSchema, breadcrumbSchema, SITE_URL } from '@/lib/schema'

// Les réalisations en base (back-office) peuvent être ajoutées sans rebuild.
export const revalidate = 60
export const dynamicParams = true

export async function generateStaticParams() {
  return (await getProjets()).map(r => ({ slug: r.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const r = await getProjet(slug)
  if (!r) return {}
  return {
    title: `${r.name}, ${r.type}`,
    description: r.intro,
    alternates: { canonical: `https://vivesmedia.com/realisations/${slug}` },
    openGraph: {
      type: 'article',
      title: `${r.name}, ${r.type}`,
      description: r.intro,
      url: `https://vivesmedia.com/realisations/${slug}`,
      images: r.heroImage ? [{ url: r.heroImage }] : undefined,
    },
  }
}


export default async function RealisationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const r = await getProjet(slug)
  if (!r && slug === 'wood-design') redirect('/realisations')
  if (!r) notFound()

  const hasContext = Boolean(r.context.client || r.context.problem)
  const hasDesign = Boolean((r.palette && r.palette.length > 0) || (r.typography && r.typography.length > 0))
  const statut = STATUT[slug]
  const vues = r.gallery.filter(g => g.src !== r.heroImage)
  // Une seule vue sur téléphone : elle accompagne les choix de conception au lieu d’occuper une section vide.
  const seule = vues.length === 1 && vues[0].mobile ? vues[0] : undefined
  const galerie = seule ? [] : vues

  // Navigation « projet suivant » + host pour le mockup navigateur
  const navList = await getProjets()
  const curIdx = navList.findIndex((x) => x.slug === slug)
  const next = curIdx >= 0 && navList.length > 1 ? navList[(curIdx + 1) % navList.length] : undefined
  const liveHost = r.liveUrl ? (() => { try { return new URL(r.liveUrl).host.replace(/^www\./, '') } catch { return undefined } })() : undefined

  return (
    <>
      <JsonLd data={realisationSchema(r)} />
      <JsonLd data={breadcrumbSchema([
        { name: 'Accueil', url: SITE_URL },
        { name: 'Réalisations', url: `${SITE_URL}/realisations` },
        { name: r.name, url: `${SITE_URL}/realisations/${r.slug}` },
      ])} />

      <header className="vm-ouv vm-ouv-p vm-noir">
        <div className="vm-w">
          <div className="vm-ouv-h">
            <Link href="/realisations" className="vm-lien"><ArrowLeft aria-hidden /> Toutes les réalisations</Link>
            <h1>{r.name}</h1>
            <p className="vm-pj-n">{net(r.type)}{statut && <span>{statut}</span>}</p>
          </div>
          <div className="vm-ouv-i">
            <p>{net(r.intro)}</p>
            {r.liveUrl && <a href={r.liveUrl} target="_blank" rel="nofollow noopener noreferrer" className="vm-btn">Ouvrir le site <ArrowUpRight aria-hidden /></a>}
          </div>
        </div>
        {r.heroImage && <div className="vm-w vm-ouv-c"><Navigateur url={liveHost ?? r.name}><img src={r.heroImage} alt={`Page d’accueil du site ${r.name}`} /></Navigateur></div>}
      </header>

      {hasContext && (
        <section className="vm-s"><div className="vm-w vm-ctx">
          {r.context.client && <div><h2>Le point de départ</h2><p>{net(r.context.client)}</p></div>}
          {r.context.problem && <div><h2>Ce qu’il fallait résoudre</h2><p>{net(r.context.problem)}</p></div>}
        </div></section>
      )}

      {r.solution.length > 0 && (
        <section className="vm-s vm-gris"><div className="vm-w">
          <div className="vm-tete"><h2>Ce que j’ai conçu, et pourquoi</h2></div>
          <div className={seule ? 'vm-duo' : undefined}>
            <ul className="vm-inc" data-n={r.solution.length}>{r.solution.map(x => <li key={x.title}><h3>{net(x.title)}</h3><p>{net(x.desc)}</p></li>)}</ul>
            {seule && <Telephone><img src={seule.src} alt={net(seule.caption)} loading="lazy" /></Telephone>}
          </div>
        </div></section>
      )}

      {hasDesign && (
        <section className="vm-s"><div className="vm-w">
          <div className="vm-tete"><h2>{r.typography?.length ? 'Les couleurs et les lettres' : 'Les couleurs du site'}</h2></div>
          {r.palette && r.palette.length > 0 && <ul className="vm-nuan">{r.palette.map(c => <li key={c.hex + c.name}><i style={{ background: c.hex }} /><b>{c.name}</b><span>{c.hex}</span></li>)}</ul>}
          {r.typography && r.typography.length > 0 && <ul className="vm-typo">{r.typography.map(t => <li key={t.font + t.role}><p style={{ fontFamily: `'${t.font}', ${t.serif ? 'serif' : 'sans-serif'}` }}>{t.sample}</p><b>{t.font}</b><span>{t.role}</span></li>)}</ul>}
        </div></section>
      )}

      {galerie.length > 0 && (
        <section className="vm-s vm-noir"><div className="vm-w">
          <div className="vm-tete"><h2>Le site, écran par écran</h2></div>
          <div className="vm-gal" data-n={galerie.length}>
            {galerie.map(img => {
              const vue = img.before ? <BeforeAfter before={img.before} after={img.src} alt={img.caption} /> : <img src={img.src} alt={net(img.caption)} loading="lazy" />
              return <figure key={img.src} data-m={!!img.mobile}>{img.mobile ? <Telephone>{vue}</Telephone> : <Navigateur url={liveHost ?? r.name}>{vue}</Navigateur>}{img.caption && <figcaption>{net(img.caption)}</figcaption>}</figure>
            })}
          </div>
        </div></section>
      )}

      {(r.services.length > 0 || r.stack.length > 0) && (
        <section className="vm-s vm-gris"><div className="vm-w">
          <div className="vm-tete"><h2>Le même travail pour vous</h2>{r.stack.length > 0 && <p>Construit avec {r.stack.join(', ')}.</p>}</div>
          <ul className="vm-liste">{r.services.map(x => <li key={x.href}><Link href={x.href}><b>{net(x.label)}</b><ArrowRight aria-hidden /></Link></li>)}</ul>
        </div></section>
      )}

      {next && (
        <Link href={`/realisations/${next.slug}`} className="vm-suiv"><div className="vm-w">
          <div><span>Projet suivant</span><b>{next.name}</b></div>
          {next.heroImage && <img src={next.heroImage} alt="" loading="lazy" />}
        </div></Link>
      )}
      <CtaSection sansPhoto />
    </>
  )
}
