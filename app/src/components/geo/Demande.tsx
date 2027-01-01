'use client'
/* eslint-disable @next/next/no-img-element -- petits logos et captures déjà au bon format */
import { Fragment, useEffect, useState } from 'react'
import { track } from '@/lib/analytics'
import { contactValide } from '@/lib/demande'
import { offreVendue } from '@/data/offres-data'
import { calme, jouer } from './mouvement'

const SUJETS = ['geo', 'site', 'audit', 'choix'] as const
const NOMS = ['GEO', 'Un site', 'Un audit', 'Je ne sais pas']
const CHAMPS = [
  ['nom', 'Votre nom', 'Camille Martin', 'Écrivez votre nom, pour que je sache à qui répondre.', 'name'],
  ['contact', 'Téléphone ou email', '06 12 34 56 78', 'Ce numéro ou cet email est incomplet. Exemple : 06 12 34 56 78 ou nom@exemple.fr', 'on'],
  ['metier', 'Votre métier et votre site, si vous en avez un', 'Paysagiste, exemple.fr', 'Quelques mots suffisent : paysagiste, boutique de céramique…', 'off'],
] as const
type Champ = (typeof CHAMPS)[number][0]

/** Le sujet qui correspond à l’offre d’où vient le visiteur. */
const sujetDe = (service: string) => ['seo', 'fiches', 'fiche-chatgpt'].includes(service) ? 0 : service.startsWith('site-') || service === 'maintenance' ? 1 : ['diagnostic', 'reprise-de-pages'].includes(service) ? 2 : 3

export default function Demande() {
  const [k, setK] = useState(3)
  const [form, setForm] = useState<Record<Champ, string>>({ nom: '', contact: '', metier: '' })
  const [origine, setOrigine] = useState({ service: '', formule: '' })
  const [piege, setPiege] = useState('') // champ invisible : seuls les robots le remplissent
  const [essai, setEssai] = useState(false)
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'recu' | 'erreur'>('saisie')
  const [panne, setPanne] = useState('')
  const [commence, setCommence] = useState(false)

  useEffect(() => {
    const p = new URLSearchParams(window.location.search)
    const service = p.get('service') ?? ''
    const i = SUJETS.indexOf(p.get('sujet') as (typeof SUJETS)[number])
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l’adresse n’est connue que dans le navigateur
    setK(i >= 0 ? i : sujetDe(service))
    setOrigine({ service: offreVendue(service) ? service : '', formule: (p.get('formule') ?? '').slice(0, 80) })
  }, [])

  const juste = (id: Champ) => id === 'contact' ? contactValide(form.contact) : form[id].trim().length > 1

  const envoyer = async (e: React.FormEvent) => {
    e.preventDefault()
    setEssai(true)
    const faux = CHAMPS.find(c => !juste(c[0]))
    if (faux) {
      const champ = document.getElementById(faux[0])
      champ?.focus()
      if (!calme()) jouer(champ, [0, -5, 4, -2, 0].map(x => ({ transform: `translateX(${x}px)` })), 280)
      return
    }
    setEtat('envoi')
    try {
      const r = await fetch('/api/demande', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, sujet: SUJETS[k], ...origine, website: piege }) })
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error)
      track('devis_submitted', { service: origine.service || SUJETS[k], budget: null, has_message: true, has_phone: !form.contact.includes('@') })
      setEtat('recu')
      window.scrollTo({ top: 0, behavior: 'instant' })
    } catch (err) {
      setPanne((err as Error).message || 'L’envoi n’a pas fonctionné. Réessayez dans un instant, ou écrivez à contact@vivesmedia.com.')
      track('devis_failed', { reason: 'request_error', service: origine.service || SUJETS[k] })
      setEtat('erreur')
    }
  }

  const v = {
    titre: ['ChatGPT parle-t-il de vous ?', 'Parlons de votre site', 'Trouvons ce qui bloque', 'Je vous aide à choisir'][k],
    texte: ['Je lui pose trois questions de vos clients. Vous recevez ses réponses, avec les entreprises qu’il cite.', 'Dites-moi ce que vous faites. Vous recevez une proposition claire : un site, un prix, un délai.', 'Dites-moi ce qui vous inquiète. Je vous indique l’audit utile, ou je vous dis si vous n’en avez pas besoin.', 'Dites-moi ce que vous faites. Vous recevez une seule recommandation, avec son prix.'][k],
    bouton: etat === 'envoi' ? 'Envoi en cours…' : k === 0 ? 'Recevoir mon test' : 'Envoyer ma demande',
    suite: k === 0 ? 'Vous recevez les réponses de ChatGPT et Gemini.' : 'Vous recevez une proposition avec un prix.',
    sujets: NOMS.map((nom, i) => ({ nom, on: i === k, fond: i === k ? '#141414' : '#ffffff', encre: i === k ? '#ffffff' : '#141414', bord: i === k ? '#141414' : '#a5a5a0', choisir: () => { setK(i); setOrigine({ service: '', formule: '' }) } })),
    champs: CHAMPS.map(([id, nom, exemple, erreur, auto]) => {
      const faux = essai && !juste(id)
      return { id, nom, exemple, erreur, auto, valeur: form[id], faux, trait: faux ? '2px solid #b32d00' : '1px solid #8a8a84', ecrire: (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!commence) { setCommence(true); track('devis_started', { source: origine.service ? 'preselected' : 'direct', service: origine.service || SUJETS[k] }) }
        setForm(f => ({ ...f, [id]: e.target.value }))
      } }
    }),
    envoyer, saisie: etat !== 'recu', recu: etat === 'recu', nomClient: form.nom.trim().split(' ')[0],
  }

  return (
<div className="ge ge-f">
<div style={{ fontFamily: "var(--font-inter-tight), 'Helvetica Neue', Arial, sans-serif", background: "#141414", color: "#fff", fontSize: "18px", lineHeight: "1.5", overflowX: "clip" }}>
<div style={{ height: "80px" }}></div>
<div className="haut" style={{ maxWidth: "1320px", margin: "0 auto", padding: "72px 20px 88px", boxSizing: "border-box", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(460px, 100%), 1fr))", gap: "40px 72px", alignItems: "start" }}>
<div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
<h1 style={{ margin: "0", fontFamily: "var(--font-archivo), Arial, sans-serif", fontWeight: "500", fontSize: "clamp(42px, 5.1vw, 74px)", lineHeight: "1", letterSpacing: "-0.045em" }} key={v.titre}><span className="roule"><span>{v.titre}</span></span></h1>
<p style={{ margin: "0", fontSize: "21px", lineHeight: "1.45", color: "#d0d0cb", maxWidth: "27em" }} key={v.texte} className="arrive">{v.texte}</p>
<div className="pc" style={{ display: "flex", gap: "18px", alignItems: "center", marginTop: "20px" }}><img loading="lazy" src="/images/geo/portrait.webp" alt="Portrait de Béranger Vivès" style={{ width: "84px", height: "84px", objectFit: "cover", borderRadius: "6px" }} /><p style={{ margin: "0" }}><strong>Béranger Vivès</strong><br /><span style={{ color: "#d0d0cb" }}>Je vous réponds sous 24 h ouvrées</span></p></div>
</div>
<div className="carte" style={{ background: "#fff", color: "#141414", borderRadius: "6px", padding: "36px" }}>
{v.saisie && <>
<form noValidate={true} onSubmit={v.envoyer} style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
<fieldset style={{ border: "0", margin: "0", padding: "0" }}><legend style={{ fontWeight: "600", padding: "0", marginBottom: "10px" }}>Votre demande</legend>
<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>{v.sujets.map((s, i) => <Fragment key={i}><button type="button" onClick={s.choisir} aria-pressed={s.on} style={{ minHeight: "46px", padding: "0 16px", borderRadius: "6px", border: `1px solid ${s.bord}`, background: s.fond, color: s.encre, font: "600 16px var(--font-inter-tight), Arial, sans-serif", cursor: "pointer" }}>{s.nom}</button></Fragment>)}</div></fieldset>
<input type="text" name="website" value={piege} onChange={e => setPiege(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] w-px h-px opacity-0" />
{v.champs.map((c, i) => <Fragment key={i}>
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
<label htmlFor={c.id} style={{ fontWeight: "600" }}>{c.nom}</label>
<input id={c.id} type="text" name={c.id} autoComplete={c.auto} aria-describedby={c.faux ? `${c.id}-erreur` : undefined} value={c.valeur} onChange={c.ecrire} placeholder={c.exemple} aria-invalid={c.faux} style={{ boxSizing: "border-box", width: "100%", height: "56px", padding: "0 16px", border: c.trait, borderRadius: "6px", background: "#fff", color: "#141414", font: "400 18px var(--font-inter-tight), Arial, sans-serif" }} />
{c.faux && <><p role="alert" id={`${c.id}-erreur`} style={{ margin: "0", color: "#b32d00", fontWeight: "500", fontSize: "16px" }}>{c.erreur}</p></>}
</div>
</Fragment>)}
{etat === 'erreur' && <p role="alert" style={{ margin: 0, color: "#b32d00", fontWeight: 500, fontSize: 16 }}>{panne}</p>}
<button className="b" type="submit" disabled={etat === 'envoi'} style={{ minHeight: "58px", border: "0", borderRadius: "6px", background: "#FF5C22", color: "#141414", font: "600 18px var(--font-inter-tight), Arial, sans-serif", cursor: "pointer" }}>{v.bouton}</button>
<p style={{ margin: "0", fontSize: "15px", color: "#5c5c58" }}>Gratuit, sans engagement. Vos informations servent seulement à vous répondre.</p>
</form>
</>}
{v.recu && <>
<div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
<svg className="recu" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><circle cx="36" cy="36" r="36" fill="#FF5C22" /><path d="M21 37l11 11 20-23" fill="none" stroke="#141414" strokeWidth="5" pathLength="1" /></svg>
<h2 style={{ margin: "0", font: "500 44px/1.05 var(--font-archivo), Arial, sans-serif", letterSpacing: "-0.04em" }}>C’est reçu, merci {v.nomClient}</h2>
<div className="suite" style={{ borderTop: "1px solid #d9d9d5" }}><p style={{ margin: "0", padding: "16px 0", borderBottom: "1px solid #d9d9d5" }}><strong>Aujourd’hui.</strong>{' '}Je lis votre demande.</p><p style={{ margin: "0", padding: "16px 0", borderBottom: "1px solid #d9d9d5" }}><strong>Sous 24 h ouvrées.</strong>{' '}Je vous réponds moi-même.</p><p style={{ margin: "0", padding: "16px 0", borderBottom: "1px solid #d9d9d5" }}><strong>Ensuite.</strong>{' '}{v.suite}</p></div>

</div>
</>}
</div>
</div>
</div>
</div>
  )
}
