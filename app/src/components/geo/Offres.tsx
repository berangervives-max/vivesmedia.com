'use client'
/* eslint-disable @next/next/no-img-element -- petits logos et captures déjà au bon format */
import Link from 'next/link'
import { Fragment, useEffect, useRef, useState } from 'react'
import { attendre, calme, jouer, PASSE, POSE, scene } from './mouvement'
import Nombre from './Nombre'
import type { Prix } from './Accueil'

const ETAPES = [['Mois 1', 'Je fais le premier relevé, puis je réécris la page la plus utile.'], ['Mois 2', 'Je travaille une deuxième page et je repose les mêmes questions.'], ['Mois 3', 'Troisième page. On compare avec le départ et vous décidez de la suite.']]

export default function Offres({ prix }: { prix: Prix }) {
  const [mois, setMois] = useState(false)
  const [etape, setEtape] = useState(2)
  const racine = useRef<HTMLDivElement>(null)
  const choisi = useRef(false)

  useEffect(() => {
    const r = racine.current
    if (!r) return
    const q = (x: string) => r.querySelector<HTMLElement>(x)
    // Le rapport se remplit une fois, mois après mois, sauf si le visiteur prend la main.
    const fin1 = scene(q('.ge-rapport'), async () => {
      for (const i of [1, 2]) { await attendre(1000); if (choisi.current) return; setEtape(i) }
    }, 0.35)
    // Encore hors de l’écran : on repart du mois 1, sans que cela se voie.
    if (q('.ge-rapport')?.dataset.attente === '') setEtape(0)
    // Le point passe par l’audit, puis le site, et devient la carte GEO.
    const fin2 = scene(q('.trio'), async e => {
      const cartes = [...e.querySelectorAll<HTMLElement>(':scope > .carte')], point = e.querySelector<HTMLElement>('.point')
      if (!point) return
      const geo = cartes[2]
      geo.dataset.blanc = ''
      const o = e.getBoundingClientRect()
      const lieux = cartes.map(c => { const b = c.getBoundingClientRect(); return [b.right - o.left - 46, b.top - o.top + 30] })
      const cote = lieux[0][1] === lieux[1][1], t = (x: number, y: number, z = 1) => `translate(${x}px, ${y}px) scale(${z})`
      point.style.visibility = 'visible'
      await jouer(point, [{ transform: t(lieux[0][0], lieux[0][1], 0) }, { transform: t(lieux[0][0], lieux[0][1]) }], 380, 0, POSE)?.finished
      for (const i of [1, 2]) {
        const [a, b] = lieux[i - 1], [x, y] = lieux[i]
        point.style.transform = t(a, b)
        await attendre(160)
        await jouer(point, [{ transform: t(a, b) }, { transform: cote ? t((a + x) / 2, b - 26) : t(a + 14, (b + y) / 2) }, { transform: t(x, y) }], 620, 0, PASSE)?.finished
        point.style.transform = t(x, y)
      }
      delete geo.dataset.blanc
      const p = `at calc(100% - 37px) 39px`
      jouer(geo, [{ clipPath: 'inset(0 round 6px)' }, { clipPath: 'inset(0 round 6px)' }], 1)
      await jouer(geo.querySelector('.fond'), [{ clipPath: `circle(9px ${p})` }, { clipPath: `circle(150% ${p})` }], 720, 0, PASSE)?.finished
      point.style.visibility = 'hidden'
    }, 0.5)
    return () => { choisi.current = true; fin1(); fin2() }
  }, [])

  // Les trois cartes du haut mènent à leur partie sans couper le fil.
  const aller = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const cible = document.querySelector(e.currentTarget.hash)
    if (!cible || calme() || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    history.pushState(null, '', e.currentTarget.hash)
    cible.scrollIntoView({ behavior: 'smooth' })
  }

  const ligne = (x: number[]) => ({ n: x[etape], plus: etape ? `+${x[etape] - x[0]}` : '', cases: Array.from({ length: 20 }, (_, i) => ({ c: i < x[0] ? '#141414' : i < x[etape] ? '#FF5C22' : '#e0e0dc' })) })
  const sites = [
    ['Site vitrine', 'On comprend ce que vous faites et on vous contacte.', prix.vitrine, '89 €/mois', '490 € au départ. 2 626 € sur 24 mois.', 'site-vitrine'],
    ['Site catalogue', 'On voit vos produits avant de vous appeler.', prix.catalogue, '119 €/mois', '640 € au départ. 3 496 € sur 24 mois.', 'site-catalogue'],
    ['Boutique en ligne', 'On commande et on paie sur votre site.', prix.ecommerce, '149 €/mois', '790 € au départ. 4 366 € sur 24 mois.', 'site-ecommerce'],
  ]
  const fin = etape === 2
  const v = {

    etapes: ETAPES.map(([nom], i) => ({ nom, on: i === etape, fond: i === etape ? '#141414' : 'transparent', encre: i === etape ? '#ffffff' : '#141414', voir: () => { choisi.current = true; setEtape(i) } })),
    moisQuoi: ETAPES[etape][1], gpt: ligne([3, 5, 9]), gem: ligne([2, 5, 8]), goo: ligne([6, 8, 11]),
    avis: fin ? 'Cité' : 'Pas cité', avisFond: fin ? '#FF5C22' : '#ecece9', avisEncre: fin ? '#141414' : '#4d4d49',
    unFois: () => setMois(false), parMois: () => setMois(true), est1: !mois, est2: mois,
    t1: mois ? '#141414' : '#ffffff', t2: mois ? '#ffffff' : '#141414',
    sites: sites.map(([nom, pour, p, m, d, id]) => ({ nom, pour, prix: mois ? m : `dès ${p}`, detail: mois ? d : 'Dessin et textes compris. Rien n’est développé sans votre accord.', lien: `/contact?service=${id}${mois ? '&formule=abonnement' : ''}` })),
    noteSites: mois ? 'Engagement de 24 mois. La suite, après 24 mois, est écrite dans votre devis.' : 'Maintenance dès 55 €/mois, si vous la voulez. Pour une boutique, le coût de l’hébergement est écrit dans le devis.',
  }

  return (
<div className="ge ge-o" ref={racine}>
<div style={{ fontFamily: "var(--font-inter-tight), 'Helvetica Neue', Arial, sans-serif", color: "#141414", fontSize: "18px", lineHeight: "1.5", overflowX: "clip" }}>
<div style={{ height: "80px" }}></div>
<section style={{ maxWidth: "1320px", margin: "0 auto", padding: "72px 20px 64px", boxSizing: "border-box" }}>
<h1 style={{ margin: "0 0 40px", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(44px, 5.7vw, 84px)", lineHeight: "1", letterSpacing: "-0.045em", maxWidth: "13em" }}>Que voulez-vous régler en premier ?</h1>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "12px" }}>
<a className="b" href="#geo" onClick={aller} style={{ background: "#FF5C22", color: "#141414", textDecoration: "none", borderRadius: "6px", padding: "20px 22px", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px" }}><span style={{ display: "flex", flexDirection: "column", gap: "5px" }}><strong style={{ font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>On ne me trouve pas</strong><span>GEO</span></span><span style={{ whiteSpace: "nowrap", flex: "none" }}>490 €/mois</span></a>
<a className="l" href="#sites" onClick={aller} style={{ border: "1px solid #77776f", textDecoration: "none", borderRadius: "6px", padding: "19px 21px", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px" }}><span style={{ display: "flex", flexDirection: "column", gap: "5px" }}><strong style={{ font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Mon site ne suffit pas</strong><span>Sites internet</span></span><span style={{ whiteSpace: "nowrap", flex: "none" }}>dès {prix.vitrine}</span></a>
<a className="l" href="#audits" onClick={aller} style={{ border: "1px solid #77776f", textDecoration: "none", borderRadius: "6px", padding: "19px 21px", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px" }}><span style={{ display: "flex", flexDirection: "column", gap: "5px" }}><strong style={{ font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Je ne sais pas ce qui bloque</strong><span>Audits</span></span><span style={{ whiteSpace: "nowrap", flex: "none" }}>490 €</span></a>
</div>
</section>
<section aria-label="Pourquoi me faire confiance" style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 20px 72px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "30px" }}>
<div className="rang" style={{ display: "grid", gridTemplateColumns: "minmax(0, 300px) minmax(0, 1fr)", gap: "14px 32px", alignItems: "center" }}><p style={{ margin: "0", color: "#4d4d49" }}>Je vérifie votre visibilité sur</p><div className="logos" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "18px 24px", font: "600 22px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}><span style={{ display: "flex", alignItems: "center", gap: "11px" }}><img src="/images/geo/chatgpt.svg" alt="" style={{ width: "34px", height: "34px", objectFit: "contain", flex: "none" }} />ChatGPT</span><span style={{ display: "flex", alignItems: "center", gap: "11px" }}><img src="/images/geo/gemini.svg" alt="" style={{ width: "34px", height: "34px", objectFit: "contain", flex: "none" }} />Gemini</span><span style={{ display: "flex", alignItems: "center", gap: "11px" }}><img src="/images/geo/perplexity.svg" alt="" style={{ width: "34px", height: "34px", objectFit: "contain", flex: "none" }} />Perplexity</span><span style={{ display: "flex", alignItems: "center", gap: "11px" }}><img src="/images/geo/google.svg" alt="" style={{ width: "34px", height: "34px", objectFit: "contain", flex: "none" }} />Google</span></div></div>
<div className="rang" style={{ display: "grid", gridTemplateColumns: "minmax(0, 300px) minmax(0, 1fr)", gap: "14px 32px", alignItems: "center" }}><p style={{ margin: "0", color: "#4d4d49" }}>Je construis votre site avec</p><div className="logos" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "18px 24px", font: "600 22px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}><span style={{ display: "flex", alignItems: "center", gap: "11px" }}><img src="/images/geo/wordpress.svg" alt="" style={{ width: "34px", height: "34px", objectFit: "contain", flex: "none" }} />WordPress</span><span style={{ display: "flex", alignItems: "center", gap: "11px" }}><img src="/images/geo/shopify.svg" alt="" style={{ width: "34px", height: "34px", objectFit: "contain", flex: "none" }} />Shopify</span><span style={{ display: "flex", alignItems: "center", gap: "11px" }}><img src="/images/geo/prestashop.svg" alt="" style={{ width: "34px", height: "34px", objectFit: "contain", flex: "none" }} />PrestaShop</span><span style={{ display: "flex", alignItems: "center", gap: "11px" }}><img src="/images/geo/stripe.svg" alt="" style={{ width: "34px", height: "34px", objectFit: "contain", flex: "none" }} />Stripe</span></div></div>
<div style={{ display: "flex", alignItems: "center", gap: "16px" }}><img loading="lazy" src="/images/geo/portrait.webp" alt="Portrait de Béranger Vivès" style={{ width: "76px", height: "76px", objectFit: "cover", borderRadius: "6px", flex: "none" }} /><p style={{ margin: "0", lineHeight: "1.4", color: "#4d4d49" }}><strong style={{ display: "block", fontWeight: "600", color: "#141414" }}>Béranger Vivès, votre seul interlocuteur</strong>Deux sites déjà en ligne : Vives Reports et Yannis Amielh. Réponse sous 24 h ouvrées.</p></div>
</section>
<section id="geo" className="s" style={{ background: "#141414", color: "#fff", padding: "96px 0" }}>
<div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box" }}>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(460px, 100%), 1fr))", gap: "48px 72px", alignItems: "center" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "24px", alignItems: "flex-start" }}>
<h2 style={{ margin: "0", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(38px, 4.4vw, 64px)", lineHeight: "1.02", letterSpacing: "-0.04em" }}>Le suivi GEO</h2>
<p style={{ margin: "0", fontSize: "20px", color: "#d0d0cb", maxWidth: "28em" }}><strong style={{ display: "block", fontWeight: "600", color: "#fff" }}>Chaque réponse sans votre nom profite à un concurrent.</strong>{' '}Chaque mois, j’améliore une page de votre site, puis je vérifie si ChatGPT, Gemini et Google vous trouvent mieux.</p>
<p style={{ margin: "0", font: "500 clamp(58px, 6.4vw, 92px)/1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.05em", whiteSpace: "nowrap" }}>490 €<span style={{ fontSize: "0.34em", letterSpacing: "-0.02em" }}>{' '}par mois</span></p>
<p style={{ margin: "0", color: "#d0d0cb" }}><strong style={{ display: "block", fontWeight: "600", color: "#fff" }}>3 mois minimum, soit 1 470 €.{' '}</strong>Ensuite, vous décidez. Je ne garantis pas que vous serez cité : je vous montre chaque relevé, bon ou mauvais.</p>
<Link className="b large" href="/contact?service=seo" style={{ background: "#FF5C22", color: "#141414", textDecoration: "none", fontWeight: "600", padding: "16px 26px", borderRadius: "6px" }}>Commencer le suivi</Link>
<Link className="large" href="/contact?sujet=geo" style={{ fontWeight: "600", padding: "8px 0", textUnderlineOffset: "4px" }}>Faire d’abord le test gratuit</Link>
</div>
<div className="ge-rapport" style={{ background: "#fff", color: "#141414", borderRadius: "6px", padding: "28px 22px", display: "flex", flexDirection: "column", gap: "26px" }}>
<div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "12px" }}><h3 style={{ margin: "0", font: "600 30px/1.1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.03em" }}>Êtes-vous trouvé ?</h3><span style={{ fontSize: "15px", color: "#5c5c58" }}>Exemple</span></div>
<div role="group" aria-label="Choisir le mois" className="seg" style={{ ["--n" as string]: 3, ["--i" as string]: etape, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "4px", background: "#ecece9", borderRadius: "6px", padding: "4px" }}>{v.etapes.map((e, i) => <Fragment key={i}><button type="button" onClick={e.voir} aria-pressed={e.on} style={{ minHeight: "50px", border: "0", borderRadius: "4px", background: "transparent", color: e.encre, transition: "color .3s", font: "600 18px var(--font-inter-tight), Arial, sans-serif", cursor: "pointer" }}>{e.nom}</button></Fragment>)}</div>
<p aria-live="polite" style={{ margin: "0", minHeight: "54px", color: "#4d4d49" }}>{v.moisQuoi}</p>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "18px", padding: "16px 0", borderTop: "1px solid #c9c9c5", borderBottom: "1px solid #c9c9c5" }}><p style={{ margin: "0", lineHeight: "1.35", fontWeight: "500" }}><span style={{ display: "block", fontSize: "16px", fontWeight: "400", color: "#5c5c58", marginBottom: "3px" }}>Une des 20 questions à ChatGPT</span>Quel paysagiste choisir près de chez moi ?</p><strong aria-live="polite" style={{ flex: "none", width: "88px", boxSizing: "border-box", textAlign: "center", fontSize: "16px", fontWeight: "600", background: v.avisFond, color: v.avisEncre, borderRadius: "4px", padding: "7px 8px" }}><span key={v.avis} className="pose">{v.avis}</span></strong></div>
<div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: "9px 12px", alignItems: "center" }}><span style={{ display: "flex", alignItems: "center", gap: "11px", font: "600 21px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}><img src="/images/geo/chatgpt.svg" alt="" style={{ width: "28px", height: "28px", objectFit: "contain", flex: "none" }} />ChatGPT</span><span style={{ display: "flex", alignItems: "baseline", gap: "12px", whiteSpace: "nowrap" }}><span style={{ fontSize: "16px", color: "#4d4d49" }}>{v.gpt.plus}</span><strong style={{ font: "500 28px/1.1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.04em" }}><Nombre v={v.gpt.n} /> sur 20</strong></span><div aria-hidden="true" style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(20, minmax(0, 1fr))", gap: "3px" }}>{v.gpt.cases.map((k, i) => <Fragment key={i}><div style={{ height: "18px", borderRadius: "2px", background: k.c, transition: `background .3s ${i * 18}ms` }}></div></Fragment>)}</div></div>
<div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: "9px 12px", alignItems: "center" }}><span style={{ display: "flex", alignItems: "center", gap: "11px", font: "600 21px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}><img src="/images/geo/gemini.svg" alt="" style={{ width: "28px", height: "28px", objectFit: "contain", flex: "none" }} />Gemini</span><span style={{ display: "flex", alignItems: "baseline", gap: "12px", whiteSpace: "nowrap" }}><span style={{ fontSize: "16px", color: "#4d4d49" }}>{v.gem.plus}</span><strong style={{ font: "500 28px/1.1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.04em" }}><Nombre v={v.gem.n} /> sur 20</strong></span><div aria-hidden="true" style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(20, minmax(0, 1fr))", gap: "3px" }}>{v.gem.cases.map((k, i) => <Fragment key={i}><div style={{ height: "18px", borderRadius: "2px", background: k.c, transition: `background .3s ${i * 18}ms` }}></div></Fragment>)}</div></div>
<div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: "9px 12px", alignItems: "center" }}><span style={{ display: "flex", alignItems: "center", gap: "11px", font: "600 21px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}><img src="/images/geo/google.svg" alt="" style={{ width: "28px", height: "28px", objectFit: "contain", flex: "none" }} />Google</span><span style={{ display: "flex", alignItems: "baseline", gap: "12px", whiteSpace: "nowrap" }}><span style={{ fontSize: "16px", color: "#4d4d49" }}>{v.goo.plus}</span><strong style={{ font: "500 28px/1.1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.04em" }}><Nombre v={v.goo.n} /> sur 20</strong></span><div aria-hidden="true" style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(20, minmax(0, 1fr))", gap: "3px" }}>{v.goo.cases.map((k, i) => <Fragment key={i}><div style={{ height: "18px", borderRadius: "2px", background: k.c, transition: `background .3s ${i * 18}ms` }}></div></Fragment>)}</div></div>
<p style={{ margin: "0", fontSize: "16px", color: "#5c5c58" }}>Une case, une question de vos clients.{' '}<span style={{ whiteSpace: "nowrap" }}><span aria-hidden="true" style={{ display: "inline-block", width: "12px", height: "12px", borderRadius: "2px", background: "#141414" }}></span>{' '}Trouvé dès le mois 1.</span>{' '}<span style={{ whiteSpace: "nowrap" }}><span aria-hidden="true" style={{ display: "inline-block", width: "12px", height: "12px", borderRadius: "2px", background: "#FF5C22" }}></span>{' '}Gagné depuis.</span></p>
<div style={{ background: "#f4f4f2", borderRadius: "6px", padding: "22px 20px" }}>
<h3 style={{ margin: "0 0 14px", font: "600 22px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Compris chaque mois</h3>
<ul style={{ listStyle: "none", margin: "0", padding: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(210px, 100%), 1fr))", gap: "12px 24px", lineHeight: "1.35" }}>
<li style={{ display: "flex", alignItems: "center", gap: "10px" }}><strong style={{ flex: "none", width: "42px", font: "500 32px/1.1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.04em" }}>1</strong><span>page travaillée</span></li>
<li style={{ display: "flex", alignItems: "center", gap: "10px" }}><strong style={{ flex: "none", width: "42px", font: "500 32px/1.1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.04em" }}>20</strong><span>questions posées à ChatGPT et aux autres</span></li>
<li style={{ display: "flex", alignItems: "center", gap: "10px" }}><strong style={{ flex: "none", width: "42px", font: "500 32px/1.1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.04em" }}>20</strong><span>recherches Google suivies</span></li>
<li style={{ display: "flex", alignItems: "center", gap: "10px" }}><strong style={{ flex: "none", width: "42px", font: "500 32px/1.1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.04em" }}>1</strong><span>rapport simple à lire</span></li>
</ul>
</div>
</div>
</div>
<div style={{ marginTop: "64px", borderTop: "1px solid #55554f" }}>
<div className="ligne" style={{ display: "grid", gridTemplateColumns: "4fr 5fr 2fr 3fr", gap: "24px", alignItems: "center", padding: "22px 0", borderBottom: "1px solid #55554f" }}><h3 style={{ margin: "0", font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Votre fiche ChatGPT</h3><span style={{ color: "#d0d0cb" }}>ChatGPT donne les bonnes informations sur vous</span><strong>290 €</strong><Link className="l" href="/services/fiche-chatgpt" style={{ border: "1px solid #77776f", borderRadius: "6px", padding: "12px 18px", textDecoration: "none", fontWeight: "600", textAlign: "center" }}>Vérifier si j’y ai droit</Link></div>
<div className="ligne" style={{ display: "grid", gridTemplateColumns: "4fr 5fr 2fr 3fr", gap: "24px", alignItems: "center", padding: "22px 0", borderBottom: "1px solid #55554f" }}><h3 style={{ margin: "0", font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Le guide</h3><span style={{ color: "#d0d0cb" }}>La même démarche, à faire vous-même</span><strong>49 €</strong><Link className="l" href="/services/fiche-chatgpt" style={{ border: "1px solid #77776f", borderRadius: "6px", padding: "12px 18px", textDecoration: "none", fontWeight: "600", textAlign: "center" }}>Acheter le guide</Link></div>
</div>
</div>
</section>
<section id="sites" className="s" style={{ maxWidth: "1320px", margin: "0 auto", padding: "96px 20px", boxSizing: "border-box" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "24px", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "40px" }}>
<h2 style={{ margin: "0", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(38px, 4.4vw, 64px)", lineHeight: "1.02", letterSpacing: "-0.04em" }}>Un site qui amène des demandes</h2>
<div className="seg" style={{ ["--n" as string]: 2, ["--i" as string]: mois ? 1 : 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px", background: "#f1f1ef", borderRadius: "6px", padding: "4px" }}>
<button type="button" onClick={v.unFois} aria-pressed={v.est1} style={{ minHeight: "44px", padding: "0 18px", border: "0", borderRadius: "4px", background: "transparent", transition: "color .3s", color: v.t1, font: "600 16px var(--font-inter-tight), Arial, sans-serif", cursor: "pointer" }}>En une fois</button>
<button type="button" onClick={v.parMois} aria-pressed={v.est2} style={{ minHeight: "44px", padding: "0 18px", border: "0", borderRadius: "4px", background: "transparent", transition: "color .3s", color: v.t2, font: "600 16px var(--font-inter-tight), Arial, sans-serif", cursor: "pointer" }}>Par mois</button>
</div>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: "16px" }}>
{v.sites.map((s, i) => <Fragment key={i}>
<div style={{ background: "#f4f4f2", borderRadius: "6px", padding: "28px", display: "flex", flexDirection: "column", gap: "14px" }}>
<h3 style={{ margin: "0", font: "600 27px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>{s.nom}</h3>
<p style={{ margin: "0", color: "#4d4d49", minHeight: "54px" }}>{s.pour}</p>
<p style={{ margin: "20px 0 0", font: "500 44px/1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.045em" }}><span className="roule"><span key={s.prix}>{s.prix}</span></span></p>
<p style={{ margin: "0", color: "#4d4d49", minHeight: "54px" }}>{s.detail}</p>
<Link className="n" href={s.lien} style={{ background: "#141414", color: "#fff", textDecoration: "none", textAlign: "center", fontWeight: "600", padding: "15px 20px", borderRadius: "6px" }}>Demander un devis</Link>
</div>
</Fragment>)}
</div>
<p style={{ margin: "26px 0 0", color: "#4d4d49", maxWidth: "46em" }}>{v.noteSites}</p>
</section>
<section id="audits" className="s" style={{ background: "#f4f4f2", padding: "96px 0" }}>
<div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box" }}>
<h2 style={{ margin: "0 0 40px", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(38px, 4.4vw, 64px)", lineHeight: "1.02", letterSpacing: "-0.04em" }}>Avant de dépenser plus, sachez ce qui bloque</h2>
<div style={{ borderTop: "1px solid #c9c9c5" }}>
<div className="ligne" style={{ display: "grid", gridTemplateColumns: "7fr 3fr 2fr 3fr", gap: "24px", alignItems: "center", padding: "24px 0", borderBottom: "1px solid #c9c9c5" }}><h3 style={{ margin: "0", font: "600 25px/1.25 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>ChatGPT et Gemini parlent-ils de vous ?</h3><span>Audit GEO</span><strong>490 €</strong><Link className="l" href="/contact?sujet=audit" style={{ border: "1px solid #77776f", borderRadius: "6px", padding: "12px 18px", textDecoration: "none", fontWeight: "600", textAlign: "center" }}>Demander l’audit</Link></div>
<div className="ligne" style={{ display: "grid", gridTemplateColumns: "7fr 3fr 2fr 3fr", gap: "24px", alignItems: "center", padding: "24px 0", borderBottom: "1px solid #c9c9c5" }}><h3 style={{ margin: "0", font: "600 25px/1.25 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Où votre site perd-il des demandes ?</h3><span>Audit de site, prix déduit si je fais la suite</span><strong>490 €</strong><Link className="l" href="/services/diagnostic" style={{ border: "1px solid #77776f", borderRadius: "6px", padding: "12px 18px", textDecoration: "none", fontWeight: "600", textAlign: "center" }}>Acheter l’audit</Link></div>
<div className="ligne" style={{ display: "grid", gridTemplateColumns: "7fr 3fr 2fr 3fr", gap: "24px", alignItems: "center", padding: "24px 0", borderBottom: "1px solid #c9c9c5" }}><h3 style={{ margin: "0", font: "600 25px/1.25 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Quelles pages peuvent remonter sur Google ?</h3><span>Audit Google</span><strong>490 €</strong><Link className="l" href="/contact?sujet=audit" style={{ border: "1px solid #77776f", borderRadius: "6px", padding: "12px 18px", textDecoration: "none", fontWeight: "600", textAlign: "center" }}>Demander l’audit</Link></div>
</div>
<details style={{ marginTop: "32px", background: "#fff", borderRadius: "6px", padding: "22px 26px" }}><summary style={{ font: "600 22px/1.3 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.015em" }}>Voir les 5 services</summary>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: "0 48px", marginTop: "14px" }}>
<div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0", borderTop: "1px solid #d9d9d5" }}><Link href="/services/reprise-de-pages">Mieux placer 10 pages sur Google</Link><strong style={{ whiteSpace: "nowrap" }}>1 490 €</strong></div>
<div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0", borderTop: "1px solid #d9d9d5" }}><Link href="/services/parcours-email">Relancer vos demandes automatiquement</Link><strong style={{ whiteSpace: "nowrap" }}>2 400 €</strong></div>
<div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0", borderTop: "1px solid #d9d9d5" }}><Link href="/services/crm-automatisation">Ne plus recopier à la main</Link><strong style={{ whiteSpace: "nowrap" }}>dès 800 €</strong></div>
<div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0", borderTop: "1px solid #d9d9d5" }}><Link href="/services/tableau-de-bord">Vos chiffres au même endroit</Link><strong style={{ whiteSpace: "nowrap" }}>1 900 €</strong></div>
<div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "14px 0", borderTop: "1px solid #d9d9d5" }}><Link href="/services/connecteur-ia">Relier ChatGPT à vos informations</Link><strong style={{ whiteSpace: "nowrap" }}>dès 2 900 €</strong></div>
</div></details>
</div>
</section>
<section className="s" style={{ background: "#141414", color: "#fff", padding: "96px 0" }}>
<div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box" }}>
<h2 style={{ margin: "0 0 44px", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(38px, 4.4vw, 64px)", lineHeight: "1.02", letterSpacing: "-0.04em" }}>Dans quel ordre ?</h2>
<div className="trio" style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "16px" }}>
<span className="point" aria-hidden="true" />
<div className="carte" style={{ position: "relative", background: "#fff", color: "#141414", borderRadius: "6px", padding: "28px" }}><h3 style={{ margin: "0 0 8px", font: "600 27px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>L’audit</h3><p style={{ margin: "0", color: "#4d4d49" }}>Il vous évite de payer pour le mauvais travail.</p></div>
<div className="carte" style={{ position: "relative", background: "#fff", color: "#141414", borderRadius: "6px", padding: "28px" }}><h3 style={{ margin: "0 0 8px", font: "600 27px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Le site</h3><p style={{ margin: "0", color: "#4d4d49" }}>Il donne à Google et à ChatGPT une page claire à lire.</p></div>
<div className="carte" style={{ position: "relative", background: "#FF5C22", color: "#141414", borderRadius: "6px", padding: "28px" }}><span className="fond" aria-hidden="true" /><h3 style={{ margin: "0 0 8px", font: "600 27px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Le GEO</h3><p style={{ margin: "0", color: "#141414" }}>Il travaille cette page pour que vos clients vous trouvent.</p></div>
</div>
<div style={{ display: "flex", flexWrap: "wrap", gap: "20px", alignItems: "center", marginTop: "40px" }}><Link className="b" href="/contact?sujet=choix" style={{ background: "#FF5C22", color: "#141414", textDecoration: "none", fontWeight: "600", padding: "16px 26px", borderRadius: "6px" }}>M’aider à choisir</Link><span style={{ color: "#d0d0cb" }}>Une seule recommandation, sous 24 h ouvrées</span></div>
</div>
</section>
</div>
</div>
  )
}
