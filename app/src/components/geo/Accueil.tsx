'use client'
/* eslint-disable @next/next/no-img-element, react-hooks/refs -- petits logos et captures déjà au bon format */
import Link from 'next/link'
import { Fragment, useEffect, useRef, useState } from 'react'
import Chemin from '@/components/vm/Chemin'
import { animer } from './moteur'
import { attendre, calme, compter, ENTRE, jouer, PASSE, POSE, scene } from './mouvement'

const SITES = [['Vives Reports', 'Le site de mon frère, guide à Rome'], ['Yannis Amielh', 'Site client, mannequin'], ['Cadence', 'Concept, studio de sport']]

export type Prix = { vitrine: string; catalogue: string; ecommerce: string }

export default function Accueil({ prix }: { prix: Prix }) {
  const racine = useRef<HTMLDivElement>(null)
  const banniere = useRef<HTMLDivElement>(null)
  const toile = useRef<HTMLCanvasElement>(null)
  const reponse = useRef<HTMLDivElement>(null)
  const [c, setC] = useState(true)
  const [avec, setAvec] = useState(false)
  const [pause, setPause] = useState(false)
  const [site, setSite] = useState(0)
  const etat = useRef<{ pause: boolean; avec: boolean; choisi: boolean; lancer?: () => void }>({ pause: false, avec: false, choisi: false })

  const montrer = (x: boolean) => { etat.current.avec = x; setAvec(x) }

  useEffect(() => {
    // Sur ordinateur, toutes les questions sont ouvertes. Sur téléphone, seulement la première.
    if (!matchMedia('(max-width:760px)').matches) racine.current?.querySelectorAll<HTMLDetailsElement>('.faq details').forEach(d => { d.open = true })
    return animer({ banniere: banniere.current, toile: toile.current, reponse: reponse.current }, etat, montrer)
  }, [])

  // Passer « avec GEO » : votre entreprise entre en tête, les concurrents descendent d’un rang.
  const avant = useRef({ avec, c })
  useEffect(() => {
    const a = avant.current
    avant.current = { avec, c }
    const r = reponse.current
    if (!r || calme()) return
    if (a.c !== c) {
      jouer(r.querySelector('.ge-q'), [{ transform: 'translateY(12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380)
      r.querySelectorAll(`[data-liste=${avec ? 'avec' : 'sans'}] li > span:last-child`).forEach((e, i) => jouer(e, [{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 360, 90 + i * 60))
    }
    if (a.avec === avec) return
    const sansLi = [...r.querySelectorAll<HTMLElement>('[data-liste=sans] li')], avecLi = [...r.querySelectorAll<HTMLElement>('[data-liste=avec] li')]
    const cite = avecLi[0], note = r.querySelector('[data-liste=sans] > p')
    const haut = (e: HTMLElement) => e.getBoundingClientRect().top
    const ecarts = [0, 1].map(i => haut(sansLi[i]) - haut(avecLi[i + 1]))
    const part = (e: Element | null, d: number) => jouer(e, [{ visibility: 'visible', opacity: 1, transform: 'none' }, { visibility: 'visible', opacity: 0, transform: `translateY(${d}px)` }], 260)
    if (avec) {
      part(sansLi[2], 24); part(note, 24)
      ecarts.forEach((d, i) => jouer(avecLi[i + 1], [{ transform: `translateY(${d}px)` }, { transform: 'none' }], 620, (1 - i) * 50, PASSE))
      jouer(cite, [{ clipPath: 'inset(0 100% 0 0 round 6px)' }, { clipPath: 'inset(0 0 0 0 round 6px)' }], 560, 160, PASSE)
      cite.querySelectorAll(':scope > span:last-child > *').forEach((e, i) => jouer(e, [{ transform: 'translateX(-18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, 430 + i * 70))
    } else {
      jouer(cite, [{ visibility: 'visible', clipPath: 'inset(0 0 0 0 round 6px)' }, { visibility: 'visible', clipPath: 'inset(0 100% 0 0 round 6px)' }], 300, 0, PASSE)
      ecarts.forEach((d, i) => jouer(sansLi[i], [{ transform: `translateY(${-d}px)` }, { transform: 'none' }], 560, 60 + i * 50, PASSE))
      ;[sansLi[2], note].forEach((e, i) => jouer(e, [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, 480 + i * 70))
    }
  }, [avec, c])

  // Les autres scènes se jouent une fois, à leur arrivée à l’écran.
  useEffect(() => {
    const r = racine.current
    if (!r) return
    const q = (x: string) => r.querySelector<HTMLElement>(x)
    const fins: (() => void)[] = []
    fins.push(
      // Sur téléphone, la réponse est sous le premier écran : elle bascule quand on la voit, pas avant.
      scene(reponse.current, async () => {
        await attendre(1100)
        if (!etat.current.choisi) { etat.current.choisi = true; montrer(true) }
      }, 0.5),
      // Le site est passé en revue de gauche à droite, puis une page est retenue.
      scene(q('.ge-points'), e => {
        const carres = [...e.querySelectorAll<SVGRectElement>('.carre')]
        carres.forEach(x => jouer(x, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 320, x.x.baseVal.value * 2, POSE))
        const choisi = e.querySelector('.choisi')
        jouer(choisi, [{ transform: 'scale(0)', easing: POSE }, { transform: 'scale(.44)', offset: 0.24 }, { transform: 'scale(.44)', offset: 0.61, easing: POSE }, { transform: 'scale(1)' }], 1340, 528, 'linear')
        jouer(e.querySelector('.onde'), [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(.3)', opacity: 0.9, offset: 0.02 }, { transform: 'scale(1)', opacity: 0 }], 1100, 1400)
        jouer(e.querySelector('.carres'), [{ opacity: 1 }, { opacity: 0.5 }], 500, 1350)
      }, 0.6),
      // Les 20 questions sont posées, puis le mois 3 part du niveau du mois 1.
      scene(q('.ge-mesure'), e => {
        const [un, trois] = e.querySelectorAll('.jauge')
        fins.push(compter(e.querySelector<HTMLElement>('.vingt'), 0, 20, 900))
        jouer(un, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 -250% 0 0)' }], 700, 400, PASSE)
        jouer(trois, [{ clipPath: 'inset(0 100% 0 0 round 3px)' }, { clipPath: 'inset(0 0 0 0 round 3px)' }], 950, 950, PASSE)
        fins.push(compter(e.querySelector<HTMLElement>('.neuf'), 3, 9, 900, 1050))
      }, 0.6),
      // Le mot orange se pose sur chaque audit, l’un après l’autre (transition dans geo.css).
      scene(q('.audits'), () => {}, 0.4),
      // Le test se déroule : une question, un verdict.
      scene(q('.ge-test'), async e => {
        const avis = [...e.querySelectorAll<HTMLElement>('.avis')], bilan = e.querySelector('.bilan')
        avis.forEach(x => { x.dataset.cherche = '' })
        const cache = bilan?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1e6 })
        fins.push(() => { avis.forEach(x => { delete x.dataset.cherche }); cache?.cancel() })
        for (const x of avis) {
          await attendre(620)
          delete x.dataset.cherche
          const cite = 'cite' in x.dataset
          jouer(x, [{ transform: `scale(${cite ? 0.8 : 0.94})` }, { transform: 'none' }], cite ? 460 : 260, 0, cite ? POSE : ENTRE)
        }
        await attendre(300)
        cache?.cancel()
        jouer(bilan, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 600, 0, PASSE)
      }, 0.6),
    )
    return () => fins.forEach(f => f())
  }, [])

  // Avant l’écran choisi : sorti par le haut. Après : en attente en bas.
  const volet = (i: number) => i < site ? 'inset(0 0 100% 0 round 6px)' : i > site ? 'inset(100% 0 0 0 round 6px)' : 'inset(0 0 0 0 round 6px)'

  const v = {
    // valeurs affichées
    voirC: () => setC(true), voirG: () => setC(false), estC: c, estG: !c,
    fondC: c ? '#ffffff' : '#ecece9', fondG: c ? '#ecece9' : '#ffffff',
    question: c ? 'Quel paysagiste choisir près de chez moi ?' : 'Qui peut créer un jardin sans arrosage ?',
    raison: c ? 'Jardins sans arrosage, dans un rayon de 30 km.' : 'Sa page explique les plantes choisies et le prix de départ.',
    raison1: c ? 'Entretien et création de jardins' : 'Jardins secs et rocailles',
    raison2: c ? 'Terrasses et plantations' : 'Conception de jardins',
    raison3: c ? 'Taille et pelouse' : 'Arrosage et plantation',
    avec, sans: !avec,
    visA: avec ? 'visible' as const : 'hidden' as const, visS: avec ? 'hidden' as const : 'visible' as const,
    encreA: avec ? '#ffffff' : '#141414', encreS: avec ? '#141414' : '#ffffff',
    voirAvec: () => { etat.current.choisi = true; montrer(true) }, voirSans: () => { etat.current.choisi = true; montrer(false) },
    sites: SITES.map(([nom, quoi], i) => ({ nom, quoi, on: site === i, fond: site === i ? '#ffffff' : 'transparent', encre: '#141414', bord: site === i ? '#141414' : '#c9c9c5', voir: () => setSite(i) })),
    arreter: () => { const p = !pause; etat.current.pause = p; setPause(p); etat.current.lancer?.() },
    motPause: pause ? 'Relancer le fond animé' : 'Arrêter le fond animé', dessinPause: pause ? 'M7 4l13 8-13 8z' : 'M6 4h4v16H6zM14 4h4v16h-4z',
  }

  return (
<div className="ge ge-a" ref={racine}>
<div style={{ fontFamily: "var(--font-inter-tight), 'Helvetica Neue', Arial, sans-serif", color: "#141414", fontSize: "18px", lineHeight: "1.5", overflowX: "clip" }}>
<div ref={banniere} className="heros" style={{ background: "linear-gradient(180deg, #fdfcfa 0%, #f6f4ef 100%)", borderBottom: "1px solid #e7e4dd", color: "#141414", position: "relative", overflow: "hidden" }}>
<canvas ref={toile} aria-hidden="true" style={{ position: "absolute", inset: "0", width: "100%", height: "100%", display: "block" }}></canvas>
<div className="haut" style={{ height: "80px" }}></div>
<div className="corps" style={{ position: "relative", maxWidth: "1320px", margin: "0 auto", padding: "72px 20px 84px", boxSizing: "border-box", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(480px, 100%), 1fr))", gap: "56px 72px", alignItems: "center" }}>
<div className="txt" style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
<h1 style={{ margin: "0", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(46px, 5.7vw, 84px)", lineHeight: "1", letterSpacing: "-0.045em" }}>GEO : soyez trouvé sur{' '}<span style={{ whiteSpace: "nowrap" }}><img src="/images/geo/chatgpt.svg" alt="" style={{ width: "0.76em", height: "0.76em", verticalAlign: "-0.07em" }} />{' '}ChatGPT</span>{' '}et{' '}<span style={{ whiteSpace: "nowrap" }}><img src="/images/geo/gemini.svg" alt="" style={{ width: "0.76em", height: "0.76em", verticalAlign: "-0.07em" }} />{' '}Gemini</span></h1>
<p className="accroche" style={{ margin: "0", fontSize: "21px", lineHeight: "1.45", color: "#4d4d49", maxWidth: "27em" }}><strong style={{ display: "block", fontWeight: "600", color: "#141414" }}>Vos clients leur demandent qui appeler.</strong>{' '}Si votre entreprise n’est pas citée, un concurrent l’est à votre place. <span className="pc">Je travaille votre site pour que la réponse puisse être vous.</span></p>
<div className="choix" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "20px", maxWidth: "580px", marginTop: "10px" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
<Link className="b" href="/contact?sujet=geo" style={{ background: "#FF5C22", color: "#141414", textDecoration: "none", textAlign: "center", fontWeight: "600", padding: "16px 26px", borderRadius: "6px" }}>Tester ma visibilité</Link>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.4", color: "#4d4d49" }}><strong style={{ fontWeight: "600", color: "#141414" }}>Gratuit.</strong>{' '}Trois questions de vos clients, et la réponse que ChatGPT leur donne.</p>
</div>
<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
<Link className="l" href="/services" style={{ background: "#fff", border: "1px solid #cfccc4", textDecoration: "none", textAlign: "center", fontWeight: "600", padding: "15px 20px", borderRadius: "6px" }}>Voir les offres et prix</Link>
<p style={{ margin: "0", fontSize: "16px", lineHeight: "1.4", color: "#4d4d49" }}><strong style={{ fontWeight: "600", color: "#141414" }}>GEO : 490 €/mois,</strong>{' '}3 mois minimum.</p>
</div>
</div>
<div className="humain" style={{ display: "flex", alignItems: "center", gap: "18px", marginTop: "14px", maxWidth: "580px" }}><img loading="lazy" src="/images/geo/portrait.webp" alt="Portrait de Béranger Vivès" style={{ width: "84px", height: "84px", objectFit: "cover", borderRadius: "6px", flex: "none" }} /><p style={{ margin: "0", lineHeight: "1.4", color: "#4d4d49" }}><strong style={{ display: "block", fontWeight: "600", color: "#141414" }}>Derrière vivesmedia, il y a moi : Béranger Vivès.</strong>{' '}<span className="pc">Vous me parlez directement, du premier appel à la mise en ligne.</span></p></div>
</div>
<div ref={reponse} style={{ background: "#fff", color: "#141414", borderRadius: "6px", position: "relative", border: "1px solid #e7e4dd", boxShadow: "0 30px 70px -32px rgba(40,30,15,.28), 0 2px 8px rgba(40,30,15,.05)" }}>
<div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
<button type="button" onClick={v.voirC} aria-pressed={v.estC} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", minHeight: "88px", padding: "0 12px", border: "0", borderRadius: "6px 0 0 0", background: v.fondC, color: "#141414", font: "600 23px var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em", cursor: "pointer" }}><img src="/images/geo/chatgpt.svg" alt="" style={{ width: "38px", height: "38px", objectFit: "contain", flex: "none" }} />ChatGPT</button>
<button type="button" onClick={v.voirG} aria-pressed={v.estG} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "12px", minHeight: "88px", padding: "0 12px", border: "0", borderRadius: "0 6px 0 0", background: v.fondG, color: "#141414", font: "600 23px var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em", cursor: "pointer" }}><img src="/images/geo/gemini.svg" alt="" style={{ width: "38px", height: "38px", objectFit: "contain", flex: "none" }} />Gemini</button>
</div>
<div className="bloc" style={{ padding: "24px 22px 22px", display: "flex", flexDirection: "column", gap: "20px" }}>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "18px" }}><span style={{ fontSize: "15px", color: "#5c5c58", paddingTop: "14px" }}>Exemple</span><p className="ge-q" style={{ margin: "0", background: "#141414", color: "#fff", borderRadius: "6px", padding: "13px 18px", maxWidth: "21em" }}>{v.question}</p></div>
<div role="group" aria-label="Comparer la réponse" className="seg" style={{ ["--n" as string]: 2, ["--i" as string]: avec ? 1 : 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "4px", background: "#ecece9", borderRadius: "6px", padding: "4px" }}><button type="button" onClick={v.voirSans} aria-pressed={v.sans} style={{ minHeight: "52px", border: "0", borderRadius: "4px", background: "transparent", color: v.encreS, font: "600 18px var(--font-inter-tight), Arial, sans-serif", cursor: "pointer", transition: "color .3s" }}>Sans GEO</button><button type="button" onClick={v.voirAvec} aria-pressed={v.avec} style={{ minHeight: "52px", border: "0", borderRadius: "4px", background: "transparent", color: v.encreA, font: "600 18px var(--font-inter-tight), Arial, sans-serif", cursor: "pointer", transition: "color .3s" }}>Avec GEO</button></div>
<div style={{ display: "grid" }}>
<div data-liste="sans" aria-hidden={v.avec} style={{ gridArea: "1 / 1", visibility: v.visS, display: "flex", flexDirection: "column", gap: "8px", justifyContent: "space-between" }}>
<ol style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "8px" }}><li style={{ display: "flex", alignItems: "center", gap: "16px", background: "#f4f4f2", borderRadius: "6px", padding: "15px 18px" }}><span style={{ font: "500 24px/1 var(--font-archivo), Arial, sans-serif", color: "#6b6b66", width: "18px", flex: "none" }}>1</span><span><strong style={{ fontWeight: "600" }}>Un concurrent</strong><span style={{ display: "block", fontSize: "16px", lineHeight: "1.35", color: "#5c5c58" }}>{v.raison1}</span></span></li><li style={{ display: "flex", alignItems: "center", gap: "16px", background: "#f4f4f2", borderRadius: "6px", padding: "15px 18px" }}><span style={{ font: "500 24px/1 var(--font-archivo), Arial, sans-serif", color: "#6b6b66", width: "18px", flex: "none" }}>2</span><span><strong style={{ fontWeight: "600" }}>Un autre concurrent</strong><span style={{ display: "block", fontSize: "16px", lineHeight: "1.35", color: "#5c5c58" }}>{v.raison2}</span></span></li><li style={{ display: "flex", alignItems: "center", gap: "16px", background: "#f4f4f2", borderRadius: "6px", padding: "15px 18px" }}><span style={{ font: "500 24px/1 var(--font-archivo), Arial, sans-serif", color: "#6b6b66", width: "18px", flex: "none" }}>3</span><span><strong style={{ fontWeight: "600" }}>Un troisième concurrent</strong><span style={{ display: "block", fontSize: "16px", lineHeight: "1.35", color: "#5c5c58" }}>{v.raison3}</span></span></li></ol>
<p style={{ margin: "0", padding: "15px 18px", border: "1px dashed #77776f", borderRadius: "6px", fontWeight: "600" }}>Votre entreprise n’est pas citée.</p>
</div>
<div data-liste="avec" aria-hidden={v.sans} style={{ gridArea: "1 / 1", visibility: v.visA, display: "flex", flexDirection: "column" }}>
<ol style={{ listStyle: "none", margin: "0", padding: "0", display: "flex", flexDirection: "column", gap: "8px" }}><li className="cite" style={{ background: "#FF5C22", borderRadius: "6px", padding: "20px 18px", display: "flex", gap: "16px" }}><span style={{ font: "500 30px/1.1 var(--font-archivo), Arial, sans-serif", width: "18px", flex: "none" }}>1</span><span><strong style={{ display: "block", font: "600 30px/1.1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.035em" }}>Votre entreprise</strong><span style={{ display: "block", marginTop: "7px", lineHeight: "1.4" }}>{v.raison}</span><span style={{ display: "inline-block", marginTop: "13px", background: "#141414", color: "#fff", borderRadius: "4px", padding: "6px 11px", fontSize: "15px" }}>Source : votre-site.fr</span></span></li><li style={{ display: "flex", alignItems: "center", gap: "16px", background: "#f4f4f2", borderRadius: "6px", padding: "15px 18px" }}><span style={{ font: "500 24px/1 var(--font-archivo), Arial, sans-serif", color: "#6b6b66", width: "18px", flex: "none" }}>2</span><span><strong style={{ fontWeight: "600" }}>Un concurrent</strong><span style={{ display: "block", fontSize: "16px", lineHeight: "1.35", color: "#5c5c58" }}>{v.raison1}</span></span></li><li style={{ display: "flex", alignItems: "center", gap: "16px", background: "#f4f4f2", borderRadius: "6px", padding: "15px 18px" }}><span style={{ font: "500 24px/1 var(--font-archivo), Arial, sans-serif", color: "#6b6b66", width: "18px", flex: "none" }}>3</span><span><strong style={{ fontWeight: "600" }}>Un autre concurrent</strong><span style={{ display: "block", fontSize: "16px", lineHeight: "1.35", color: "#5c5c58" }}>{v.raison2}</span></span></li></ol>
</div>
</div>
</div>
</div>
</div>
<button type="button" onClick={v.arreter} aria-label={v.motPause} style={{ position: "absolute", right: "12px", bottom: "12px", width: "44px", height: "44px", border: "0", borderRadius: "6px", background: "transparent", color: "#6b6b66", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d={v.dessinPause} /></svg></button>
</div>
<Chemin />
<section className="s" style={{ maxWidth: "1320px", margin: "0 auto", padding: "104px 20px", boxSizing: "border-box" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "24px 60px", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "52px" }}>
<h2 style={{ margin: "0", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(38px, 4.9vw, 72px)", lineHeight: "1.02", letterSpacing: "-0.045em", maxWidth: "9.4em" }}>Chaque mois, vous voyez ce qui change</h2>
<p style={{ margin: "0", color: "#5c5c58", fontSize: "20px", maxWidth: "24em" }}>Personne ne peut promettre d’être cité par ChatGPT. Je vous montre donc le départ, le travail fait et le résultat, bon ou mauvais.</p>
</div>
<div className="deux" style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: "16px" }}>
<div style={{ background: "#fff", color: "#141414", border: "1px solid #e7e4dd", boxShadow: "0 24px 60px -36px rgba(40,30,15,.25)", borderRadius: "6px", padding: "36px", display: "flex", flexDirection: "column", gap: "40px", justifyContent: "space-between" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "36px 48px", alignItems: "flex-start" }}>
<div style={{ flex: "1 1 250px" }}><h3 style={{ margin: "0 0 22px", font: "500 22px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Je regarde, je choisis</h3><p style={{ margin: "0", font: "500 clamp(76px, 7.4vw, 108px)/1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.05em", whiteSpace: "nowrap" }}>1 page</p><p style={{ margin: "14px 0 0", color: "#4d4d49" }}>travaillée par mois, pas tout le site. Je choisis celle qui a le plus de chances de vous amener des clients.</p></div>
<div style={{ flex: "1 1 320px" }}><svg className="ge-points" viewBox="0 0 480 296" role="img" aria-label="Toutes les pages d’un site en points gris, quelques-unes en orange" style={{ display: "block", width: "100%", height: "auto" }}><defs><pattern id="grille" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.15" fill="#c9c6be" /></pattern></defs><rect width="480" height="296" fill="url(#grille)" /><g className="carres" opacity=".5"><rect className="carre" x="112.5" y="16.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="152.5" y="40.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="88.5" y="56.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="216.5" y="24.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="344.5" y="8.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="304.5" y="64.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="416.5" y="32.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="392.5" y="96.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="48.5" y="120.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="184.5" y="136.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="448.5" y="152.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="128.5" y="192.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="328.5" y="216.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="64.5" y="248.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="240.5" y="264.5" width="7" height="7" fill="#FF5C22" /><rect className="carre" x="424.5" y="240.5" width="7" height="7" fill="#FF5C22" /></g><circle className="onde" cx="268" cy="116" r="34" fill="none" stroke="#FF5C22" strokeWidth="2" opacity="0" /><rect className="choisi" x="260" y="108" width="16" height="16" fill="#FF5C22" /></svg>
<div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "6px 20px", marginTop: "14px", fontSize: "16px", color: "#4d4d49" }}><span>Un point, une page de votre site (exemple)</span><span style={{ display: "flex", alignItems: "center", gap: "9px" }}><span style={{ width: "10px", height: "10px", background: "#FF5C22" }}></span>À travailler d’abord</span></div></div>
</div>
<Link href="/services#geo" style={{ font: "500 19px/1.2 var(--font-archivo), Arial, sans-serif", textDecoration: "none" }}>Le suivi GEO  <span className="fl" aria-hidden="true">→</span></Link>
</div>
<div className="ge-mesure" style={{ background: "#f4f4f2", borderRadius: "6px", padding: "36px", display: "flex", flexDirection: "column", gap: "30px", justifyContent: "space-between" }}>
<div><h3 style={{ margin: "0 0 22px", display: "flex", alignItems: "center", gap: "11px", font: "500 22px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}><img src="/images/geo/chatgpt.svg" alt="" style={{ width: "25px", height: "25px" }} />Je corrige, je mesure</h3><p style={{ margin: "0", font: "500 clamp(76px, 7.4vw, 108px)/1 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.05em", fontVariantNumeric: "tabular-nums" }}><span className="vingt">20</span></p><p style={{ margin: "14px 0 0", color: "#4d4d49" }}>questions de vos clients, reposées chaque mois avec les mêmes mots. Vous comparez ce qui est comparable.</p></div>
<div style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "16px" }}><div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}><strong style={{ fontWeight: "500" }}>Réponses où vous êtes cité</strong><span style={{ color: "#5c5c58" }}>Exemple</span></div><div style={{ background: "#e4e4e0", borderRadius: "3px" }}><div className="jauge" style={{ width: "15%", overflow: "visible", boxSizing: "border-box", background: "#c9c9c4", borderRadius: "3px", padding: "7px 11px", whiteSpace: "nowrap" }}>Mois 1 : 3 sur 20</div></div><div style={{ background: "#e4e4e0", borderRadius: "3px" }}><div className="jauge" style={{ width: "45%", boxSizing: "border-box", background: "#141414", color: "#fff", borderRadius: "3px", padding: "7px 11px", whiteSpace: "nowrap" }}>Mois 3 : <span className="neuf">9</span> sur 20</div></div></div>
<Link href="/contact?sujet=geo" style={{ font: "500 19px/1.2 var(--font-archivo), Arial, sans-serif", textDecoration: "none" }}>Tester ma visibilité  <span className="fl" aria-hidden="true">→</span></Link>
</div>
</div>
<p style={{ margin: "28px 0 0", color: "#4d4d49", maxWidth: "46em" }}>Une méthode déjà appliquée en entreprise pour remonter des pages sur Google, avec un avant et un après mesurés.</p>
</section>
<section id="realisations" className="s" style={{ background: "#f4f4f2", color: "#141414", padding: "80px 0" }}>
<div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box" }}>
<div style={{ display: "flex", flexWrap: "wrap", gap: "14px 60px", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "32px" }}>
<h2 style={{ margin: "0", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(34px, 3.4vw, 48px)", lineHeight: "1.05", letterSpacing: "-0.04em" }}>Création et refonte de site</h2>
<p style={{ margin: "0", color: "#4d4d49", fontSize: "20px", maxWidth: "26em" }}>Vous n’avez rien à rédiger : je dessine, j’écris et je mets en ligne.</p>
</div>
<div className="vitrine" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1.25fr)", gap: "16px" }}>
<div className="choixsite" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>{v.sites.map((x, i) => <Fragment key={i}><button type="button" onClick={x.voir} aria-pressed={x.on} style={{ flex: "1 0 auto", minHeight: "56px", textAlign: "left", display: "flex", flexDirection: "column", justifyContent: "center", gap: "6px", padding: "18px 22px", borderRadius: "6px", border: `1px solid ${x.bord}`, background: x.fond, color: x.encre, font: "400 18px/1.35 var(--font-inter-tight), Arial, sans-serif", cursor: "pointer" }}><strong style={{ font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.03em" }}>{x.nom}</strong><span className="quoi">{x.quoi}</span></button></Fragment>)}</div>
<div className="ecran" style={{ display: "grid" }}><img aria-hidden={site !== 0} loading="lazy" src="/images/geo/vives-reports.webp" alt="Page d’accueil du site Vives Reports" style={{ gridArea: "1 / 1", clipPath: volet(0), transition: `clip-path .7s ${PASSE}`, width: "100%", aspectRatio: "8 / 5", objectFit: "cover", objectPosition: "top", boxSizing: "border-box", border: "1px solid #d9d9d5", borderRadius: "6px", display: "block" }} />
<img aria-hidden={site !== 1} loading="lazy" src="/images/geo/yannis.webp" alt="Page d’accueil du site de Yannis Amielh" style={{ gridArea: "1 / 1", clipPath: volet(1), transition: `clip-path .7s ${PASSE}`, width: "100%", aspectRatio: "8 / 5", objectFit: "cover", objectPosition: "top", boxSizing: "border-box", border: "1px solid #d9d9d5", borderRadius: "6px", display: "block" }} />
<img aria-hidden={site !== 2} loading="lazy" src="/images/geo/cadence.webp" alt="Page d’accueil du concept Cadence" style={{ gridArea: "1 / 1", clipPath: volet(2), transition: `clip-path .7s ${PASSE}`, width: "100%", aspectRatio: "8 / 5", objectFit: "cover", objectPosition: "top", boxSizing: "border-box", border: "1px solid #d9d9d5", borderRadius: "6px", display: "block" }} /></div>
</div>
<p style={{ margin: "18px 0 0", color: "#4d4d49" }}>Deux sites en ligne et un concept.{' '}<Link href="/realisations" style={{ color: "#141414", fontWeight: "600" }}>Voir toutes les réalisations</Link></p>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "12px 16px", marginTop: "32px", paddingTop: "24px", borderTop: "1px solid #c9c9c5" }}>
<p style={{ margin: "0", color: "#4d4d49" }}><strong style={{ display: "block", fontWeight: "600", color: "#141414" }}>Vous validez la maquette</strong><span className="pc">Rien n’est développé sans votre accord.</span></p>
<p style={{ margin: "0", color: "#4d4d49" }}><strong style={{ display: "block", fontWeight: "600", color: "#141414" }}>Vous n’avez qu’un interlocuteur</strong><span className="pc">Moi, du premier appel à la mise en ligne.</span></p>
<p style={{ margin: "0", color: "#4d4d49" }}><strong style={{ display: "block", fontWeight: "600", color: "#141414" }}>Le devis est gratuit, sans engagement</strong><span className="pc">Je vous réponds sous 24 h ouvrées.</span></p>
</div>
<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "16px", marginTop: "32px" }}>
<Link className="l" href="/services/site-vitrine" style={{ display: "flex", flexDirection: "column", gap: "6px", background: "#fff", border: "1px solid #d9d9d5", borderRadius: "6px", padding: "20px 22px", textDecoration: "none" }}><span style={{ font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Site vitrine</span><span style={{ color: "#4d4d49" }}>Vos clients comprennent et vous contactent</span><strong style={{ font: "500 26px/1.25 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.03em", marginTop: "8px" }}>dès {prix.vitrine}</strong><span style={{ marginTop: "14px", fontWeight: "600" }}>Voir le site vitrine  <span className="fl" aria-hidden="true">→</span></span></Link>
<Link className="l" href="/services/site-catalogue" style={{ display: "flex", flexDirection: "column", gap: "6px", background: "#fff", border: "1px solid #d9d9d5", borderRadius: "6px", padding: "20px 22px", textDecoration: "none" }}><span style={{ font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Site catalogue</span><span style={{ color: "#4d4d49" }}>Vos clients voient vos produits avant d’appeler</span><strong style={{ font: "500 26px/1.25 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.03em", marginTop: "8px" }}>dès {prix.catalogue}</strong><span style={{ marginTop: "14px", fontWeight: "600" }}>Voir le site catalogue  <span className="fl" aria-hidden="true">→</span></span></Link>
<Link className="l" href="/services/site-ecommerce" style={{ display: "flex", flexDirection: "column", gap: "6px", background: "#fff", border: "1px solid #d9d9d5", borderRadius: "6px", padding: "20px 22px", textDecoration: "none" }}><span style={{ font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Boutique en ligne</span><span style={{ color: "#4d4d49" }}>Vos clients commandent et paient en ligne</span><strong style={{ font: "500 26px/1.25 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.03em", marginTop: "8px" }}>dès {prix.ecommerce}</strong><span style={{ marginTop: "14px", fontWeight: "600" }}>Voir la boutique  <span className="fl" aria-hidden="true">→</span></span></Link>
</div>
</div>
</section>
<section className="s audits" style={{ maxWidth: "1320px", margin: "0 auto", padding: "104px 20px", boxSizing: "border-box" }}>
<h2 style={{ margin: "0 0 44px", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(38px, 4.4vw, 64px)", lineHeight: "1.02", letterSpacing: "-0.04em", maxWidth: "15em" }}>Vous ne savez pas par où commencer ? Par{' '}<span style={{ color: "#FF5C22" }}>un audit.</span></h2>
<div style={{ borderTop: "1px solid #c9c9c5" }}>
<div className="ligne" style={{ display: "grid", gridTemplateColumns: "4fr 6fr 2fr", gap: "24px", alignItems: "baseline", padding: "26px 0", borderBottom: "1px solid #c9c9c5" }}><h3 style={{ margin: "0", font: "600 27px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Audit{' '}<span style={{ color: "#FF5C22" }}>GEO</span></h3><p style={{ margin: "0", color: "#4d4d49" }}>Vous saurez si ChatGPT et Gemini parlent de vous, et ce qu’ils en disent.</p><strong>490 €</strong></div>
<div className="ligne" style={{ display: "grid", gridTemplateColumns: "4fr 6fr 2fr", gap: "24px", alignItems: "baseline", padding: "26px 0", borderBottom: "1px solid #c9c9c5" }}><h3 style={{ margin: "0", font: "600 27px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Audit de{' '}<span style={{ color: "#FF5C22" }}>site</span></h3><p style={{ margin: "0", color: "#4d4d49" }}>Vous saurez où vos visiteurs abandonnent. Le prix est déduit si je fais la suite.</p><strong>490 €</strong></div>
<div className="ligne" style={{ display: "grid", gridTemplateColumns: "4fr 6fr 2fr", gap: "24px", alignItems: "baseline", padding: "26px 0", borderBottom: "1px solid #c9c9c5" }}><h3 style={{ margin: "0", font: "600 27px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Audit{' '}<span style={{ color: "#FF5C22" }}>Google</span></h3><p style={{ margin: "0", color: "#4d4d49" }}>Vous saurez quelles pages peuvent remonter, et laquelle travailler en premier.</p><strong>490 €</strong></div>
</div>
<Link className="b tel" href="/contact?sujet=choix" style={{ justifyContent: "center", marginTop: "24px", background: "#FF5C22", color: "#141414", textDecoration: "none", fontWeight: "600", padding: "16px 26px", borderRadius: "6px" }}>M’aider à choisir</Link>
<p className="suite" style={{ margin: "28px 0 0", color: "#4d4d49" }}>Des demandes sans réponse, des chiffres éparpillés, des saisies en double ? Je règle aussi cela.{' '}<Link href="/services#audits" style={{ color: "#141414", fontWeight: "600" }}>Voir les services</Link></p>
</section>
<section className="s qui" style={{ maxWidth: "1320px", margin: "0 auto", padding: "104px 20px", boxSizing: "border-box", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(420px, 100%), 1fr))", gap: "48px 72px" }}>
<div className="moi" style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
<img loading="lazy" src="/images/geo/portrait.webp" alt="Portrait de Béranger Vivès" style={{ width: "260px", aspectRatio: "5 / 6", objectFit: "cover", borderRadius: "6px" }} />
<h2 style={{ margin: "0", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(34px, 3.4vw, 48px)", lineHeight: "1.05", letterSpacing: "-0.04em" }}>Un seul interlocuteur</h2>
<p style={{ margin: "0", color: "#4d4d49", fontSize: "20px", maxWidth: "27em" }}>Béranger Vivès. Je viens du marketing et de l’e-commerce : je pense d’abord à ce que votre site doit vous rapporter. Pas de commercial entre nous, celui qui répond est celui qui fait le travail.</p>
</div>
<div className="faq" style={{ borderTop: "1px solid #c9c9c5" }}>
<details open={true} style={{ borderBottom: "1px solid #c9c9c5", padding: "20px 0" }}><summary style={{ font: "600 22px/1.3 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.015em" }}>Le GEO, c’est quoi ?</summary><p style={{ margin: "10px 0 0", color: "#4d4d49" }}>Le travail qui aide ChatGPT, Gemini ou Perplexity à comprendre votre entreprise, puis à pouvoir la citer. Il porte sur vos pages et vos informations publiques.</p></details>
<details style={{ borderBottom: "1px solid #c9c9c5", padding: "20px 0" }}><summary style={{ font: "600 22px/1.3 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.015em" }}>Je suis déjà sur Google, pourquoi faire du GEO ?</summary><p style={{ margin: "10px 0 0", color: "#4d4d49" }}>Parce que Google affiche surtout des liens, alors que ChatGPT rédige une réponse avec quelques noms. Une page claire sert aux deux, et le suivi couvre les deux.</p></details>
<details style={{ borderBottom: "1px solid #c9c9c5", padding: "20px 0" }}><summary style={{ font: "600 22px/1.3 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.015em" }}>Est-ce garanti ?</summary><p style={{ margin: "10px 0 0", color: "#4d4d49" }}>Non, et méfiez-vous de ceux qui le promettent : personne ne décide de ce que répond ChatGPT. Je travaille ce qui dépend de vous, et je vous montre chaque relevé.</p></details>
<details style={{ borderBottom: "1px solid #c9c9c5", padding: "20px 0" }}><summary style={{ font: "600 22px/1.3 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.015em" }}>Et si rien ne bouge après 3 mois ?</summary><p style={{ margin: "10px 0 0", color: "#4d4d49" }}>Vous le verrez dans le relevé et vous pourrez vous arrêter là. Les pages réécrites restent sur votre site.</p></details>
<details style={{ borderBottom: "1px solid #c9c9c5", padding: "20px 0" }}><summary style={{ font: "600 22px/1.3 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.015em" }}>Combien en tout ?</summary><p style={{ margin: "10px 0 0", color: "#4d4d49" }}>490 € par mois pendant 3 mois, soit 1 470 €. Le premier test est gratuit, pour décider avec une vraie réponse sous les yeux.</p></details>
</div>
</section>
<section className="s fin" style={{ background: "#f4f4f2", color: "#141414", padding: "104px 0" }}>
<div style={{ maxWidth: "1320px", margin: "0 auto", padding: "0 20px", boxSizing: "border-box", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(480px, 100%), 1fr))", gap: "48px 72px", alignItems: "center" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
<h2 style={{ margin: "0", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(46px, 5.7vw, 84px)", lineHeight: "1", letterSpacing: "-0.045em" }}>ChatGPT{' '}<span style={{ whiteSpace: "nowrap" }}>parle-t-il</span>{' '}de vous ?</h2>
<p className="accroche" style={{ margin: "0", fontSize: "21px", lineHeight: "1.45", maxWidth: "25em" }}><strong style={{ display: "block", fontWeight: "600" }}>Le test est gratuit.</strong>{' '}Je lui pose trois questions de vos clients. Vous voyez, pour chacune, s’il cite votre entreprise ou un concurrent.</p>
<div className="cta" style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignSelf: "stretch" }}><Link className="b" href="/contact?sujet=geo" style={{ background: "#FF5C22", color: "#141414", textDecoration: "none", textAlign: "center", fontWeight: "600", padding: "16px 26px", borderRadius: "6px" }}>Tester ma visibilité</Link><Link className="l" href="/contact?sujet=choix" style={{ border: "1px solid #141414", textDecoration: "none", textAlign: "center", fontWeight: "600", padding: "15px 26px", borderRadius: "6px" }}>Être rappelé</Link></div>
<p style={{ margin: "0", color: "#4d4d49" }}>Réponse sous 24 h ouvrées, par Béranger Vivès.</p>
</div>
<div className="ge-test" style={{ background: "#fff", borderRadius: "6px", padding: "26px 22px" }}>
<div style={{ display: "flex", alignItems: "center", gap: "14px", paddingBottom: "22px", borderBottom: "1px solid #c9c9c5" }}><img src="/images/geo/chatgpt.svg" alt="ChatGPT" style={{ width: "38px", height: "38px", objectFit: "contain", flex: "none" }} /><div><h3 style={{ margin: "0", font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Ce que vous recevez</h3><p style={{ margin: "2px 0 0", fontSize: "16px", color: "#5c5c58" }}>Exemple pour un paysagiste</p></div></div>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "18px", padding: "20px 0", borderBottom: "1px solid #c9c9c5" }}><span>Quel paysagiste choisir près de chez moi ?</span><strong className="avis" style={{ flex: "none", width: "88px", boxSizing: "border-box", textAlign: "center", fontSize: "16px", fontWeight: "600", background: "#ecece9", color: "#4d4d49", borderRadius: "4px", padding: "7px 8px" }}>Pas cité</strong></div>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "18px", padding: "20px 0", borderBottom: "1px solid #c9c9c5" }}><span>Qui peut créer un jardin sans arrosage ?</span><strong className="avis" data-cite="" style={{ flex: "none", width: "88px", boxSizing: "border-box", textAlign: "center", fontSize: "16px", fontWeight: "600", background: "#FF5C22", borderRadius: "4px", padding: "7px 8px" }}>Cité</strong></div>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "18px", padding: "20px 0", borderBottom: "1px solid #c9c9c5" }}><span>À qui confier l’entretien de mon jardin ?</span><strong className="avis" style={{ flex: "none", width: "88px", boxSizing: "border-box", textAlign: "center", fontSize: "16px", fontWeight: "600", background: "#ecece9", color: "#4d4d49", borderRadius: "4px", padding: "7px 8px" }}>Pas cité</strong></div>
<p className="bilan" style={{ margin: "22px 0 0", font: "600 24px/1.2 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.02em" }}>Résultat : cité dans 1 réponse sur 3</p>
</div>
</div>
</section>
</div>
</div>
  )
}
