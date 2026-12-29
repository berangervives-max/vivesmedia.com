'use client'
import { useCallback, useEffect, useState } from 'react'
import { Btn, Chargement, Chiffres, Erreur, Ligne, Tete, moment, pluriel } from '@/components/cms/ui'

type GscRow = { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }
type Day = { date: string; [k: string]: number | string }
type Insight = { severity: string; title: string; detail: string; action: string }
type FunnelStep = { key: string; label: string; count: number }
type Data = {
  gsc: { available: boolean; totals: { clicks: number; impressions: number; ctr: number; position: number }; topQueries: GscRow[]; topPages: GscRow[]; series: Day[] }
  ga4: { available: boolean; reason?: string; realtimeUsers: number; last30: { activeUsers: number; sessions: number; pageViews: number }; trendSessionsPct: number; series: Day[]; topSources: { source: string; sessions: number }[]; topPages: { path: string; views: number }[] }
  posthog: { available: boolean; recordingsCount: number; avgSessionSec: number; bounceRate: number; rageClicks: number; deadClicks: number; topClicks: { label: string; count: number }[]; frictionPages: { path: string; rage: number }[]; series: Day[]; devices: { device: string; sessions: number }[]; errors: { message: string; type: string; page: string; count: number }[]; vitals: { lcp: number; cls: number; inp: number; fcp: number; slowest: { path: string; lcp: number }[] }; entryPages: { path: string; count: number }[]; exitPages: { path: string; count: number }[]; channels: { channel: string; count: number }[] }
  funnel?: { available: boolean; periodDays: number; conseil: FunnelStep[]; achat: FunnelStep[]; events: Record<string, number> }
  insights: Insight[]
  generatedAt: string
}

const nb = (n: number, d = 0) => n.toLocaleString('fr-FR', { maximumFractionDigits: d })
const CLAIR: Record<string, string> = { 'Organic Search': 'Moteurs de recherche', Direct: 'Accès direct', 'Organic Social': 'Réseaux sociaux', Referral: 'Liens d’autres sites', Email: 'Emails', 'Paid Search': 'Annonces Google', Unassigned: 'Non identifié', Mobile: 'Téléphone', Desktop: 'Ordinateur', Tablet: 'Tablette' }
const clair = (t: string) => CLAIR[t] || t
type Rang = { l: string; n: number; d?: string }

function Rangs({ titre, items, vide = 'Pas encore de données.' }: { titre: string; items: Rang[]; vide?: string }) {
  const max = Math.max(...items.map(i => i.n), 1)
  return (
    <section><h2>{titre}</h2>
      {items.length ? <div className="bo-jauges large">{items.map((i, k) => <div key={k}><span title={i.l}>{i.l}</span><span><i style={{ width: `${(i.n / max) * 100}%` }} /></span><b>{i.d ?? nb(i.n)}</b></div>)}</div> : <p className="bo-note">{vide}</p>}
    </section>
  )
}

export default function TraficPage() {
  const [d, setD] = useState<Data | null>(null)
  const [erreur, setErreur] = useState(false)
  const [occupe, setOccupe] = useState(false)
  const charger = useCallback(() => {
    fetch('/api/cms/trafic').then(r => r.json()).then(x => { if (x.error) throw 0; setD(x); setErreur(false) }).catch(() => setErreur(true)).finally(() => setOccupe(false))
  }, [])
  useEffect(() => { charger() }, [charger])
  if (!d) return <><Tete titre="Visites" />{erreur ? <Erreur quoi="Les mesures" onRetry={charger} /> : <Chargement />}</>

  const { ga4, gsc, posthog: ph, funnel, insights } = d
  const jours = ga4.series.map(j => ({ l: String(j.date), n: Number(j.sessions) || 0 })), max = Math.max(...jours.map(j => j.n), 1)
  const t = ga4.trendSessionsPct
  const etapes = (e: FunnelStep[]): Rang[] => e.map(x => ({ l: x.label, n: x.count }))
  return (
    <>
      <Tete titre="Visites" actions={<Btn v="contour" disabled={occupe} onClick={() => { setOccupe(true); charger() }}>{occupe ? 'Actualisation…' : 'Actualiser'}</Btn>}>{`Mesures du ${moment(d.generatedAt)}${ga4.available ? `, ${ga4.realtimeUsers ? pluriel(ga4.realtimeUsers, 'visiteur') : 'aucun visiteur'} sur le site à cet instant` : ''}.`}</Tete>
      <Chiffres items={[{ v: ga4.available ? nb(ga4.last30.sessions) : 'Indisponible', l: 'Visites en 30 jours' }, { v: ga4.available ? nb(ga4.last30.activeUsers) : 'Indisponible', l: 'Visiteurs en 30 jours' }, { v: gsc.available ? nb(gsc.totals.clicks) : 'Indisponible', l: 'Clics depuis Google en 28 jours' }, { v: gsc.totals.position ? nb(gsc.totals.position, 1) : 'Aucune', l: 'Position moyenne sur Google' }]} />
      <section>
        <h2>{!jours.length ? 'La courbe des visites n’est pas disponible' : t > 0 ? `Les visites augmentent de ${nb(t)} % sur une semaine` : t < 0 ? `Les visites baissent de ${nb(-t)} % sur une semaine` : 'Les visites sont stables sur une semaine'}</h2>
        {jours.length > 0 && <><div className="bo-barres trente" role="img" aria-label={`Visites par jour, de ${jours[0].l} à ${jours[jours.length - 1].l}`}>{jours.map((j, i) => <div key={i} title={`${j.l} : ${pluriel(j.n, 'visite')}`}><i style={{ height: `${(j.n / max) * 100}%` }} /></div>)}</div>
          <p className="bo-axe"><span>{jours[0].l}</span><span>{nb(max)} visites au plus haut</span><span>{jours[jours.length - 1].l}</span></p></>}
      </section>
      {insights.length > 0 && <section className="bo-section"><h2>À améliorer</h2><div className="bo-conseils">{insights.map((i, k) => <article key={k}><h3>{i.title}</h3><p>{i.detail}</p><p><strong>{i.action}</strong></p></article>)}</div></section>}
      {funnel?.available && <div className="bo-duo egal bo-section"><Rangs titre="De la visite au devis" items={etapes(funnel.conseil)} /><Rangs titre="De la visite à l’achat" items={etapes(funnel.achat)} /></div>}
      <div className="bo-duo egal bo-section">
        <Rangs titre="D’où viennent les visites" items={ga4.topSources.map(x => ({ l: clair(x.source), n: x.sessions }))} />
        <Rangs titre="Pages les plus vues" items={ga4.topPages.slice(0, 7).map(x => ({ l: x.path, n: x.views }))} />
      </div>
      <section className="bo-section"><h2>Recherches Google</h2>{gsc.topQueries.length ? <div className="bo-liste">{gsc.topQueries.slice(0, 8).map((q, i) => <Ligne key={i} titre={q.keys[0]} milieu={`${pluriel(q.clicks, 'clic')}, ${pluriel(q.impressions, 'affichage')}`} etat={`Position ${nb(q.position)}`} />)}</div> : <p className="bo-note">Pas encore de recherches mesurées.</p>}</section>
      {ph.available ? <>
        <section className="bo-section"><h2>Comportement des visiteurs</h2>
          <div style={{ marginTop: 20 }}><Chiffres items={[{ v: ph.avgSessionSec >= 60 ? `${Math.floor(ph.avgSessionSec / 60)} min ${ph.avgSessionSec % 60} s` : `${ph.avgSessionSec} s`, l: 'Durée moyenne d’une visite' }, { v: `${nb(ph.bounceRate)} %`, l: 'Visites d’une seule page' }, { v: nb(ph.deadClicks), l: 'Clics sans effet' }, { v: `${nb(ph.vitals.lcp / 1000, 1)} s`, l: ph.vitals.lcp > 2500 ? 'Affichage, trop lent (2,5 s visées)' : 'Affichage de la page' }]} /></div>
          <div className="bo-rang"><Btn v="contour" externe href="https://eu.posthog.com/project/192676/heatmaps">Voir les cartes de clics</Btn><Btn v="contour" externe href="https://eu.posthog.com/project/192676/replay">Revoir des visites</Btn></div></section>
        <div className="bo-duo egal bo-section">
          <Rangs titre="Ce qui est cliqué" items={ph.topClicks.slice(0, 7).map(x => ({ l: x.label, n: x.count }))} />
          <Rangs titre="Clics répétés, signe d’agacement" items={ph.frictionPages.map(x => ({ l: x.path, n: x.rage }))} vide="Aucune page ne pose problème." />
          <Rangs titre="Pages d’arrivée" items={ph.entryPages.slice(0, 6).map(x => ({ l: x.path, n: x.count }))} />
          <Rangs titre="Pages de départ" items={ph.exitPages.slice(0, 6).map(x => ({ l: x.path, n: x.count }))} />
          <Rangs titre="Appareils" items={ph.devices.map(x => ({ l: clair(x.device), n: x.sessions }))} />
          <Rangs titre="Pages les plus lentes" items={ph.vitals.slowest.map(x => ({ l: x.path, n: x.lcp, d: `${nb(x.lcp / 1000, 1)} s` }))} />
        </div>
        <section className="bo-section"><h2>Erreurs techniques</h2>{ph.errors.length ? <div className="bo-liste">{ph.errors.map((e, i) => <Ligne key={i} titre={e.message} sous={e.page} etat={`${e.count} fois`} />)}</div> : <p className="bo-note">Aucune erreur relevée sur le site en 30 jours.</p>}</section>
      </> : <p className="bo-note bo-section">Le comportement des visiteurs n’est pas mesuré : PostHog n’a pas répondu.</p>}
    </>
  )
}
