'use client'
import { useCallback, useEffect, useState } from 'react'
import { Btn, Etat, Ligne, Onglets, Tete, Vide, confirmer, ilYA, message, moment, toast } from '@/components/cms/ui'

type Meta = { id: string; onglet: string; cible: string; label: string; desc: string; cadence: string }
type Log = { type: string; payload: Record<string, unknown> | null; created_at: string }
const RYTHME: Record<string, string> = { quotidien: 'Chaque jour', hebdo: 'Chaque lundi', mensuel: 'Le 1er du mois' }
const GROUPES: Record<string, string> = { Ventes: 'Ventes', Marketing: 'Contenu du site', Pilotage: 'Rapports', 'Hub Clients': 'Projets', Outils: 'Technique' }
// Seuls des nombres et des noms courts sortent du journal : jamais de données brutes à l'écran.
const resume = (p: Log['payload']) => { const n = p?.count ?? p?.n; return typeof n === 'number' ? (n ? `${n} ${n > 1 ? 'éléments traités' : 'élément traité'}` : 'Rien à faire') : typeof p?.numero === 'string' ? `Facture ${p.numero}` : typeof p?.email === 'string' ? p.email : '' }

export default function AutomationsBoard({ meta }: { meta: Meta[] }) {
  const [logs, setLogs] = useState<Log[]>([])
  const [occupe, setOccupe] = useState('')
  const groupes = Object.keys(GROUPES).filter(g => meta.some(m => m.onglet === g))
  const [vue, setVue] = useState<string>(groupes[0] || 'journal')
  const charger = useCallback(() => fetch('/api/cms/automations/journal').then(r => (r.ok ? r.json() : { logs: [] })).then(d => setLogs(d.logs ?? [])).catch(() => {}), [])
  useEffect(() => { charger() }, [charger])
  const dernier: Record<string, string> = {}
  for (const l of logs) dernier[l.type] ??= l.created_at
  const nom = Object.fromEntries(meta.map(m => [m.id, m.label]))

  const appeler = async (id: string, url: string, corps: unknown, ok: string) => {
    setOccupe(id)
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || d.ok === false) throw new Error(d.error || 'Le lancement a échoué.')
      toast.success(ok); setTimeout(charger, 600)
    } catch (e) { toast.error(message(e)) } finally { setOccupe('') }
  }
  const lancer = async (m: Meta) => { if (await confirmer({ titre: 'Lancer maintenant ?', texte: `« ${m.label} » s’exécute pour de vrai, envois d’emails compris.`, action: 'Lancer' })) appeler(m.id, '/api/cms/automations/run', { id: m.id }, 'Exécution terminée.') }

  return (
    <>
      <Tete titre="Automatisations" actions={<Btn v="contour" disabled={!!occupe} onClick={() => appeler('test', '/api/cms/test-email', {}, 'Email de test envoyé dans votre boîte.')}>{occupe === 'test' ? 'Envoi…' : 'M’envoyer un email de test'}</Btn>}>{meta.length} tâches se lancent seules, chaque matin, chaque lundi ou chaque premier du mois.</Tete>
      <Onglets label="Filtrer les automatisations" value={vue} onChange={setVue} items={[...groupes.map(g => ({ k: g, l: GROUPES[g], n: meta.filter(m => m.onglet === g).length })), { k: 'journal', l: 'Journal' }]} />
      {vue === 'journal' ? (logs.length ? <div className="bo-liste">{logs.slice(0, 40).map((l, i) => <Ligne key={i} titre={nom[l.type] || l.type.replace(/_/g, ' ')} sous={resume(l.payload)} etat={<Etat>{moment(l.created_at)}</Etat>} />)}</div> : <Vide titre="Aucune exécution enregistrée." />)
        : <div className="bo-liste">{meta.filter(m => m.onglet === vue).map(m => (
          <div key={m.id} className="bo-ligne bo-auto">
            <div style={{ minWidth: 0 }}><h3>{m.label}</h3><p className="bo-note">{m.desc}</p></div>
            <div><Etat>{RYTHME[m.cadence] || 'Chaque jour'}</Etat><div className="bo-l-sous">{dernier[m.id] ? `Dernière fois ${ilYA(dernier[m.id])}` : 'Pas encore lancée'}</div></div>
            <div className="bo-l-fin"><button type="button" disabled={!!occupe} onClick={() => lancer(m)}>{occupe === m.id ? 'En cours…' : 'Lancer'}</button></div>
          </div>
        ))}</div>}
    </>
  )
}
