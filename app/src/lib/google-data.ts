// Accès serveur aux données Google (Search Console + GA4) via compte de service.
// Clé lue depuis GOOGLE_SA_KEY_B64 (base64 du JSON). Aucune dépendance externe.
import 'server-only'
import crypto from 'node:crypto'

const GA4_PROPERTY_ID = '516900135'
const GSC_SITE = 'https://vivesmedia.com/'

type ServiceAccount = {
  client_email: string
  private_key: string
  token_uri: string
}

function getServiceAccount(): ServiceAccount | null {
  const b64 = process.env.GOOGLE_SA_KEY_B64
  if (!b64) return null
  try {
    return JSON.parse(Buffer.from(b64, 'base64').toString('utf8'))
  } catch {
    return null
  }
}

function base64url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

// Cache de token en mémoire (par scope) pour éviter de re-signer à chaque appel.
const tokenCache = new Map<string, { token: string; exp: number }>()

async function getAccessToken(scope: string): Promise<string | null> {
  const sa = getServiceAccount()
  if (!sa) return null

  const cached = tokenCache.get(scope)
  const now = Math.floor(Date.now() / 1000)
  if (cached && cached.exp > now + 60) return cached.token

  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claim = base64url(
    JSON.stringify({ iss: sa.client_email, scope, aud: sa.token_uri, iat: now, exp: now + 3600 }),
  )
  const signature = base64url(
    crypto.createSign('RSA-SHA256').update(`${header}.${claim}`).sign(sa.private_key),
  )
  const jwt = `${header}.${claim}.${signature}`

  const res = await fetch(sa.token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  })
  const json = (await res.json()) as { access_token?: string }
  if (!json.access_token) return null
  tokenCache.set(scope, { token: json.access_token, exp: now + 3500 })
  return json.access_token
}

export type GscRow = { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }
export type DayPoint = { date: string; [k: string]: number | string }
export type GscData = {
  available: boolean
  totals: { clicks: number; impressions: number; ctr: number; position: number }
  topQueries: GscRow[]
  topPages: GscRow[]
  series: DayPoint[]
}

function dateStr(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10)
}

async function gscQuery(token: string, body: object): Promise<{ rows?: GscRow[] }> {
  const res = await fetch(
    `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_SITE)}/searchAnalytics/query`,
    { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) },
  )
  if (!res.ok) return {}
  return res.json()
}

/** Données Search Console sur les 28 derniers jours (J-3 → J-31, délai Google). */
export async function getGscData(): Promise<GscData> {
  const empty: GscData = { available: false, totals: { clicks: 0, impressions: 0, ctr: 0, position: 0 }, topQueries: [], topPages: [], series: [] }
  const token = await getAccessToken('https://www.googleapis.com/auth/webmasters.readonly')
  if (!token) return empty

  const startDate = dateStr(31)
  const endDate = dateStr(3)

  const [totalsRes, queriesRes, pagesRes, dateRes] = await Promise.all([
    gscQuery(token, { startDate, endDate }),
    gscQuery(token, { startDate, endDate, dimensions: ['query'], rowLimit: 25 }),
    gscQuery(token, { startDate, endDate, dimensions: ['page'], rowLimit: 10 }),
    gscQuery(token, { startDate, endDate, dimensions: ['date'], rowLimit: 60 }),
  ])

  const t = totalsRes.rows?.[0]
  return {
    available: true,
    totals: t
      ? { clicks: t.clicks, impressions: t.impressions, ctr: t.ctr, position: t.position }
      : { clicks: 0, impressions: 0, ctr: 0, position: 0 },
    topQueries: queriesRes.rows ?? [],
    topPages: pagesRes.rows ?? [],
    series: (dateRes.rows ?? []).map((r) => ({ date: r.keys[0].slice(5), clics: r.clicks, impressions: r.impressions })),
  }
}

/** Stats Search Console par page (URL) sur ~90 jours — pour les stats par article. */
export async function getGscPages(rowLimit = 200): Promise<GscRow[]> {
  const token = await getAccessToken('https://www.googleapis.com/auth/webmasters.readonly')
  if (!token) return []
  const res = await gscQuery(token, { startDate: dateStr(90), endDate: dateStr(3), dimensions: ['page'], rowLimit })
  return res.rows ?? []
}

export type Ga4Data = {
  available: boolean
  reason?: string
  realtimeUsers: number
  last7: { activeUsers: number; sessions: number; pageViews: number }
  last30: { activeUsers: number; sessions: number; pageViews: number }
  trendSessionsPct: number
  series: DayPoint[]
  topSources: { source: string; sessions: number }[]
  topPages: { path: string; views: number }[]
}

async function ga4Report(token: string, body: object): Promise<{ rows?: { dimensionValues?: { value: string }[]; metricValues: { value: string }[] }[]; error?: { message: string } }> {
  const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY_ID}:runReport`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  return res.json()
}

/** Données GA4 (trafic + temps réel). Renvoie available:false tant que la Data API n'est pas activée. */
export async function getGa4Data(): Promise<Ga4Data> {
  const empty: Ga4Data = { available: false, realtimeUsers: 0, last7: { activeUsers: 0, sessions: 0, pageViews: 0 }, last30: { activeUsers: 0, sessions: 0, pageViews: 0 }, trendSessionsPct: 0, series: [], topSources: [], topPages: [] }
  const token = await getAccessToken('https://www.googleapis.com/auth/analytics.readonly')
  if (!token) return empty

  const metrics = [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }]
  const [r7, r30, daily, sources, pages, rt] = await Promise.all([
    ga4Report(token, { dateRanges: [{ startDate: '7daysAgo', endDate: 'today' }], metrics }),
    ga4Report(token, { dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }], metrics }),
    ga4Report(token, { dateRanges: [{ startDate: '29daysAgo', endDate: 'today' }], dimensions: [{ name: 'date' }], metrics: [{ name: 'sessions' }, { name: 'activeUsers' }], orderBys: [{ dimension: { dimensionName: 'date' } }] }),
    ga4Report(token, { dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }], dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], limit: 6 }),
    ga4Report(token, { dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }], dimensions: [{ name: 'pagePath' }], metrics: [{ name: 'screenPageViews' }], limit: 8, orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }] }),
    fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY_ID}:runRealtimeReport`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ metrics: [{ name: 'activeUsers' }] }),
    }).then((r) => r.json()).catch(() => ({})),
  ])

  if (r7.error) {
    const apiOff = /has not been used|disabled|SERVICE_DISABLED/i.test(r7.error.message)
    return { ...empty, reason: apiOff ? 'data-api-disabled' : r7.error.message }
  }

  const m = (r: typeof r7, i: number) => Number(r.rows?.[0]?.metricValues?.[i]?.value ?? 0)
  const series: DayPoint[] = (daily.rows ?? []).map((row) => {
    const d = row.dimensionValues?.[0]?.value ?? '' // YYYYMMDD
    return { date: `${d.slice(4, 6)}-${d.slice(6, 8)}`, sessions: Number(row.metricValues[0].value), visiteurs: Number(row.metricValues[1].value) }
  })
  // tendance : 7 derniers jours vs 7 précédents (sur la série)
  const ses = series.map((p) => Number(p.sessions))
  const last7 = ses.slice(-7).reduce((a, b) => a + b, 0)
  const prev7 = ses.slice(-14, -7).reduce((a, b) => a + b, 0)
  const trendSessionsPct = prev7 > 0 ? Math.round(((last7 - prev7) / prev7) * 100) : 0

  return {
    available: true,
    realtimeUsers: Number((rt as { rows?: { metricValues: { value: string }[] }[] }).rows?.[0]?.metricValues?.[0]?.value ?? 0),
    last7: { activeUsers: m(r7, 0), sessions: m(r7, 1), pageViews: m(r7, 2) },
    last30: { activeUsers: m(r30, 0), sessions: m(r30, 1), pageViews: m(r30, 2) },
    trendSessionsPct,
    series,
    topSources: (sources.rows ?? []).map((row) => ({ source: row.dimensionValues?.[0]?.value ?? '—', sessions: Number(row.metricValues[0].value) })),
    topPages: (pages.rows ?? []).map((row) => ({ path: row.dimensionValues?.[0]?.value ?? '—', views: Number(row.metricValues[0].value) })),
  }
}

export type VisitesReseaux = { linkedin: number; instagram: number; demandes: number; parPost: Record<string, number> }
/** Visites et demandes de devis venues de LinkedIn et d'Instagram, et visites par post quand le lien suivi est utilisé. */
export async function getVisitesReseaux(jours: number): Promise<VisitesReseaux | null> {
  const token = await getAccessToken('https://www.googleapis.com/auth/analytics.readonly')
  if (!token) return null
  const filtre = { filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'PARTIAL_REGEXP', value: 'linkedin|lnkd|instagram|^ig$', caseSensitive: false } } }
  const dateRanges = [{ startDate: `${jours}daysAgo`, endDate: 'today' }]
  const [v, d, q] = await Promise.all([
    ga4Report(token, { dateRanges, dimensions: [{ name: 'sessionSource' }, { name: 'sessionCampaignName' }], metrics: [{ name: 'sessions' }], dimensionFilter: filtre, limit: 500 }),
    ga4Report(token, { dateRanges, dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }], dimensionFilter: { andGroup: { expressions: [filtre, { filter: { fieldName: 'eventName', stringFilter: { value: 'devis_submitted' } } }] } } }),
    // La bio Instagram ouvre /liens : le post choisi se lit dans l’adresse de la page suivante, pas dans l’origine de la visite.
    ga4Report(token, { dateRanges, dimensions: [{ name: 'pagePathPlusQueryString' }], metrics: [{ name: 'sessions' }], dimensionFilter: { filter: { fieldName: 'pagePathPlusQueryString', stringFilter: { matchType: 'CONTAINS', value: 'utm_source=instagram' } } }, limit: 1000 }),
  ])
  if (v.error) return null
  const r: VisitesReseaux = { linkedin: 0, instagram: 0, demandes: Number(d.rows?.[0]?.metricValues[0].value ?? 0), parPost: {} }
  for (const l of v.rows ?? []) {
    const [source, campagne] = (l.dimensionValues ?? []).map(x => x.value), n = Number(l.metricValues[0].value)
    const reseau = /linkedin|lnkd/i.test(source) ? 'linkedin' : 'instagram', k = `${reseau}:${campagne}`
    r[reseau] += n
    if (campagne && !campagne.startsWith('(')) r.parPost[k] = (r.parPost[k] || 0) + n
  }
  const choisis: Record<string, number> = {}
  for (const l of q.rows ?? []) {
    const c = new URLSearchParams(l.dimensionValues?.[0]?.value.split('?')[1]).get('utm_campaign')
    if (c) choisis[`instagram:${c}`] = (choisis[`instagram:${c}`] || 0) + Number(l.metricValues[0].value)
  }
  for (const [k, n] of Object.entries(choisis)) r.parPost[k] = Math.max(r.parPost[k] || 0, n)
  return r
}

export type PostHogData = {
  available: boolean
  recordingsCount: number
  avgSessionSec: number
  bounceRate: number
  rageClicks: number
  deadClicks: number
  topClicks: { label: string; count: number }[]
  frictionPages: { path: string; rage: number }[]
  series: DayPoint[]
  devices: { device: string; sessions: number }[]
  errors: { message: string; type: string; page: string; count: number }[]
  vitals: { lcp: number; cls: number; inp: number; fcp: number; slowest: { path: string; lcp: number }[] }
  entryPages: { path: string; count: number }[]
  exitPages: { path: string; count: number }[]
  channels: { channel: string; count: number }[]
}

async function hogql(sql: string): Promise<unknown[][] | null> {
  const key = process.env.POSTHOG_PERSONAL_API_KEY
  const pid = process.env.POSTHOG_PROJECT_ID
  if (!key || !pid) return null
  const res = await fetch(`https://eu.posthog.com/api/projects/${pid}/query/`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: { kind: 'HogQLQuery', query: sql } }),
  })
  if (!res.ok) return null
  const json = (await res.json()) as { results?: unknown[][] }
  return json.results ?? null
}

export type FunnelStep = { key: string; label: string; count: number }
export type FunnelData = {
  available: boolean
  periodDays: number
  conseil: FunnelStep[]
  achat: FunnelStep[]
  events: Record<string, number>
}

/** Funnel de conversion (30 j) à partir des events PostHog — pour voir où ça décroche. */
export async function getFunnelData(): Promise<FunnelData> {
  const empty: FunnelData = { available: false, periodDays: 30, conseil: [], achat: [], events: {} }
  const rows = await hogql(
    `SELECT event, count() FROM events
     WHERE timestamp > now() - INTERVAL 30 DAY
     AND event IN ('$pageview','service_viewed','pricing_viewed','devis_started','devis_submitted','checkout_started','checkout_completed','newsletter_subscribed','cta_clicked')
     GROUP BY event`
  )
  if (!rows) return empty
  const m: Record<string, number> = {}
  for (const r of rows) m[String(r[0])] = Number(r[1]) || 0
  return {
    available: true,
    periodDays: 30,
    conseil: [
      { key: '$pageview', label: 'Visites', count: m['$pageview'] || 0 },
      { key: 'service_viewed', label: 'Pages services vues', count: m['service_viewed'] || 0 },
      { key: 'devis_started', label: 'Devis commencés', count: m['devis_started'] || 0 },
      { key: 'devis_submitted', label: 'Devis envoyés', count: m['devis_submitted'] || 0 },
    ],
    achat: [
      { key: 'service_viewed', label: 'Pages services vues', count: m['service_viewed'] || 0 },
      { key: 'checkout_started', label: 'Paiements démarrés', count: m['checkout_started'] || 0 },
      { key: 'checkout_completed', label: 'Achats finalisés', count: m['checkout_completed'] || 0 },
    ],
    events: m,
  }
}

export type Insight = {
  severity: 'opportunity' | 'warning' | 'good'
  title: string
  detail: string
  action: string
}

/** Génère des axes d'amélioration concrets à partir des données réelles. */
export function buildInsights(gsc: GscData, ga4: Ga4Data, ph: PostHogData): Insight[] {
  const out: Insight[] = []

  // 1. Mots-clés en page 2 (position 8-20) avec impressions = opportunités de remontée
  const page2 = gsc.topQueries
    .filter((q) => q.position > 7.5 && q.position <= 20 && q.impressions >= 3)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 3)
  for (const q of page2) {
    out.push({
      severity: 'opportunity',
      title: `« ${q.keys[0]} » est en position ${q.position.toFixed(0)}`,
      detail: `${q.impressions} affichages et ${q.clicks} clic${q.clicks > 1 ? 's' : ''}. La première page de Google est proche.`,
      action: `Créez ou enrichissez une page consacrée à cette recherche.`,
    })
  }

  // 2. Fort potentiel : beaucoup d'impressions, CTR faible, déjà en page 1
  const lowCtr = gsc.topQueries
    .filter((q) => q.position <= 10 && q.impressions >= 10 && q.ctr < 0.03)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 2)
  for (const q of lowCtr) {
    out.push({
      severity: 'warning',
      title: `« ${q.keys[0]} » s’affiche mais attire peu de clics`,
      detail: `Position ${q.position.toFixed(0)}, ${q.impressions} affichages, ${(q.ctr * 100).toFixed(1).replace('.', ',')} % de clics.`,
      action: `Réécrivez le titre et la description de la page dans Google.`,
    })
  }

  // 3. Tendance de trafic GA4
  if (ga4.available) {
    if (ga4.trendSessionsPct >= 15) {
      out.push({ severity: 'good', title: `Trafic en hausse de ${ga4.trendSessionsPct} %`, detail: `Les visites des 7 derniers jours dépassent celles de la semaine précédente.`, action: `Repérez la source ou la page à l’origine de cette hausse.` })
    } else if (ga4.trendSessionsPct <= -15) {
      out.push({ severity: 'warning', title: `Trafic en baisse de ${Math.abs(ga4.trendSessionsPct)} %`, detail: `Les visites reculent par rapport à la semaine précédente.`, action: `Vérifiez qu’aucune page importante n’a chuté dans Google.` })
    }
  }

  // 4. Dépendance au trafic Direct (peu d'acquisition)
  const total = ga4.topSources.reduce((a, s) => a + s.sessions, 0)
  const direct = ga4.topSources.find((s) => /direct/i.test(s.source))
  if (total > 0 && direct && direct.sessions / total > 0.7) {
    out.push({
      severity: 'opportunity',
      title: 'La plupart des visites arrivent en direct',
      detail: `${Math.round((direct.sessions / total) * 100)} % des visites arrivent sans passer par Google ni par un réseau social.`,
      action: `Publiez des contenus ciblés et partagez-les sur LinkedIn et Instagram.`,
    })
  }

  // 5. Page star à capitaliser
  if (gsc.topPages[0] && gsc.topPages[0].clicks > 0) {
    const p = gsc.topPages[0]
    out.push({
      severity: 'good',
      title: 'Votre page la plus cliquée dans Google',
      detail: `${p.keys[0].replace('https://vivesmedia.com', '') || '/'} a reçu ${p.clicks} clics pour ${p.impressions} affichages.`,
      action: `Ajoutez des liens depuis cette page vers vos prestations.`,
    })
  }

  // 6. Indexation jeune
  if (gsc.totals.impressions < 50) {
    out.push({
      severity: 'opportunity',
      title: 'Le site s’affiche encore peu dans Google',
      detail: `Moins de 50 affichages en 28 jours.`,
      action: `Demandez l’indexation de vos pages principales dans la Search Console.`,
    })
  }

  return out.slice(0, 6)
}

async function phRecordingsCount(): Promise<number> {
  const key = process.env.POSTHOG_PERSONAL_API_KEY
  const pid = process.env.POSTHOG_PROJECT_ID
  if (!key || !pid) return 0
  try {
    const r = await fetch(`https://eu.posthog.com/api/projects/${pid}/session_recordings?limit=1`, { headers: { Authorization: `Bearer ${key}` } })
    if (!r.ok) return 0
    const j = (await r.json()) as { results?: unknown[] }
    return (j.results ?? []).length
  } catch {
    return 0
  }
}

/** Stats PostHog orientées COMPORTEMENT/UX (et non trafic, déjà couvert par GA4). */
export async function getPostHogData(): Promise<PostHogData> {
  const empty: PostHogData = { available: false, recordingsCount: 0, avgSessionSec: 0, bounceRate: 0, rageClicks: 0, deadClicks: 0, topClicks: [], frictionPages: [], series: [], devices: [], errors: [], vitals: { lcp: 0, cls: 0, inp: 0, fcp: 0, slowest: [] }, entryPages: [], exitPages: [], channels: [] }
  try {
    const [sessions, rage, dead, clicks, friction, daily, devices, recCount, errs, vitG, vitSlow, entry, exit, channels] = await Promise.all([
      hogql("SELECT avg(session.$session_duration) AS dur, count() AS n, countIf(session.$pageview_count <= 1) AS bounces FROM sessions AS session WHERE session.$start_timestamp > now() - INTERVAL 30 DAY"),
      hogql("SELECT count() AS c FROM events WHERE event = '$rageclick' AND properties.$pathname NOT LIKE '/cms%' AND properties.$pathname NOT LIKE '/hub%' AND timestamp > now() - INTERVAL 30 DAY"),
      hogql("SELECT count() AS c FROM events WHERE event = '$dead_click' AND properties.$pathname NOT LIKE '/cms%' AND properties.$pathname NOT LIKE '/hub%' AND timestamp > now() - INTERVAL 30 DAY"),
      hogql("SELECT properties.$el_text AS el, count() AS c FROM events WHERE event = '$autocapture' AND properties.$event_type = 'click' AND isNotNull(properties.$el_text) AND properties.$el_text != '' AND properties.$el_text NOT LIKE '%vivesmedia%' AND properties.$el_text != '.com' AND length(properties.$el_text) > 2 AND properties.$pathname NOT LIKE '/cms%' AND properties.$pathname NOT LIKE '/hub%' AND timestamp > now() - INTERVAL 30 DAY GROUP BY el ORDER BY c DESC LIMIT 8"),
      hogql("SELECT properties.$pathname AS p, count() AS c FROM events WHERE event = '$rageclick' AND properties.$pathname NOT LIKE '/cms%' AND properties.$pathname NOT LIKE '/hub%' AND timestamp > now() - INTERVAL 30 DAY GROUP BY p ORDER BY c DESC LIMIT 5"),
      hogql("SELECT toDate(timestamp) AS d, count() AS pv, count(DISTINCT person_id) AS v FROM events WHERE event = '$pageview' AND timestamp > now() - INTERVAL 30 DAY GROUP BY d ORDER BY d"),
      hogql("SELECT properties.$device_type AS device, count(DISTINCT $session_id) AS s FROM events WHERE timestamp > now() - INTERVAL 30 DAY AND device != '' GROUP BY device ORDER BY s DESC LIMIT 4"),
      phRecordingsCount(),
      hogql("SELECT properties.$exception_message AS msg, properties.$exception_type AS typ, properties.$pathname AS page, count() AS c FROM events WHERE event = '$exception' AND properties.$pathname NOT LIKE '/cms%' AND timestamp > now() - INTERVAL 30 DAY GROUP BY msg, typ, page ORDER BY c DESC LIMIT 8"),
      hogql("SELECT round(quantile(0.75)(properties.$web_vitals_LCP_value)) AS lcp, round(quantile(0.75)(properties.$web_vitals_CLS_value), 3) AS cls, round(quantile(0.75)(properties.$web_vitals_INP_value)) AS inp, round(quantile(0.75)(properties.$web_vitals_FCP_value)) AS fcp FROM events WHERE event = '$web_vitals' AND timestamp > now() - INTERVAL 30 DAY"),
      hogql("SELECT properties.$pathname AS p, round(quantile(0.75)(properties.$web_vitals_LCP_value)) AS lcp FROM events WHERE event = '$web_vitals' AND properties.$web_vitals_LCP_value > 0 AND properties.$pathname NOT LIKE '/cms%' AND properties.$pathname NOT LIKE '/hub%' AND timestamp > now() - INTERVAL 30 DAY GROUP BY p ORDER BY lcp DESC LIMIT 6"),
      hogql("SELECT session.$entry_pathname AS p, count() AS c FROM sessions AS session WHERE session.$start_timestamp > now() - INTERVAL 30 DAY AND session.$entry_pathname NOT LIKE '/cms%' AND session.$entry_pathname NOT LIKE '/hub%' GROUP BY p ORDER BY c DESC LIMIT 6"),
      hogql("SELECT session.$end_pathname AS p, count() AS c FROM sessions AS session WHERE session.$start_timestamp > now() - INTERVAL 30 DAY AND session.$end_pathname NOT LIKE '/cms%' AND session.$end_pathname NOT LIKE '/hub%' GROUP BY p ORDER BY c DESC LIMIT 6"),
      hogql("SELECT session.$channel_type AS ch, count() AS c FROM sessions AS session WHERE session.$start_timestamp > now() - INTERVAL 30 DAY AND ch != '' GROUP BY ch ORDER BY c DESC LIMIT 8"),
    ])
    if (!sessions) return empty
    const n = Number(sessions[0]?.[1] ?? 0)
    const bounces = Number(sessions[0]?.[2] ?? 0)
    return {
      available: true,
      recordingsCount: recCount,
      avgSessionSec: Math.round(Number(sessions[0]?.[0] ?? 0)),
      bounceRate: n > 0 ? Math.round((bounces / n) * 100) : 0,
      rageClicks: Number(rage?.[0]?.[0] ?? 0),
      deadClicks: Number(dead?.[0]?.[0] ?? 0),
      topClicks: (clicks ?? []).map((row) => ({ label: String(row[0] ?? '').slice(0, 40), count: Number(row[1]) })),
      frictionPages: (friction ?? []).map((row) => ({ path: String(row[0] ?? '/') || '/', rage: Number(row[1]) })),
      series: (daily ?? []).map((row) => ({ date: String(row[0] ?? '').slice(5), vues: Number(row[1]), visiteurs: Number(row[2]) })),
      devices: (devices ?? []).map((row) => ({ device: String(row[0] ?? '—') || '—', sessions: Number(row[1]) })),
      errors: (errs ?? []).map((row) => ({ message: String(row[0] ?? '').slice(0, 160), type: String(row[1] ?? ''), page: String(row[2] ?? '/') || '/', count: Number(row[3]) })),
      vitals: {
        lcp: Number(vitG?.[0]?.[0] ?? 0),
        cls: Number(vitG?.[0]?.[1] ?? 0),
        inp: Number(vitG?.[0]?.[2] ?? 0),
        fcp: Number(vitG?.[0]?.[3] ?? 0),
        slowest: (vitSlow ?? []).map((row) => ({ path: String(row[0] ?? '/') || '/', lcp: Number(row[1]) })),
      },
      entryPages: (entry ?? []).map((row) => ({ path: String(row[0] ?? '/') || '/', count: Number(row[1]) })),
      exitPages: (exit ?? []).map((row) => ({ path: String(row[0] ?? '/') || '/', count: Number(row[1]) })),
      channels: (channels ?? []).map((row) => ({ channel: String(row[0] ?? '—') || '—', count: Number(row[1]) })),
    }
  } catch {
    return empty
  }
}

// ── AGENDA (Google Calendar) ──────────────────────────────────
// Le compte de service lit l'agenda SI le calendrier est partagé avec son email
// (compte Gmail perso => pas de délégation domaine). Échoue proprement sinon.
export type AgendaEvent = { id: string; title: string; start: string; end?: string; allDay: boolean; location?: string; hangoutLink?: string; htmlLink?: string }
export type AgendaResult =
  | { ok: true; events: AgendaEvent[] }
  | { ok: false; reason: 'no_sa' | 'forbidden' | 'error'; saEmail?: string; calendarId: string }

type GCalItem = {
  id: string
  summary?: string
  location?: string
  hangoutLink?: string
  htmlLink?: string
  start?: { dateTime?: string; date?: string }
  end?: { dateTime?: string; date?: string }
}

export function getServiceAccountEmail(): string | null {
  return getServiceAccount()?.client_email ?? null
}

export async function getUpcomingEvents(max = 8): Promise<AgendaResult> {
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'berangervives@gmail.com'
  const sa = getServiceAccount()
  if (!sa) return { ok: false, reason: 'no_sa', calendarId }
  const token = await getAccessToken('https://www.googleapis.com/auth/calendar.readonly')
  if (!token) return { ok: false, reason: 'error', saEmail: sa.client_email, calendarId }
  const params = new URLSearchParams({
    timeMin: new Date().toISOString(),
    maxResults: String(max),
    singleEvents: 'true',
    orderBy: 'startTime',
  })
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params.toString()}`,
    { headers: { Authorization: `Bearer ${token}` } },
  )
  if (!res.ok) {
    return { ok: false, reason: res.status === 403 || res.status === 404 ? 'forbidden' : 'error', saEmail: sa.client_email, calendarId }
  }
  const json = (await res.json()) as { items?: GCalItem[] }
  const events: AgendaEvent[] = (json.items ?? []).map((e) => ({
    id: e.id,
    title: e.summary || '(sans titre)',
    start: e.start?.dateTime || e.start?.date || '',
    end: e.end?.dateTime || e.end?.date,
    allDay: !e.start?.dateTime,
    location: e.location,
    hangoutLink: e.hangoutLink,
    htmlLink: e.htmlLink,
  }))
  return { ok: true, events }
}
