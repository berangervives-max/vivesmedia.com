'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PHASE_LABELS, PHASE_ORDER, type ProjectPhase } from '@/types/hub'
import { Btn, Champ, message, toast } from '@/components/cms/ui'

export default function PhaseSelector({ projectId, currentPhase, clientEmail }: { projectId: string; currentPhase: ProjectPhase; clientEmail: string }) {
  const router = useRouter()
  const [phase, setPhase] = useState<ProjectPhase>(currentPhase)
  const [note, setNote] = useState('')
  const [occupe, setOccupe] = useState(false)
  const change = phase !== currentPhase
  async function valider() {
    setOccupe(true)
    try {
      const r = await fetch(`/hub/api/admin/projects/${projectId}/phase`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phase, note }) })
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'L’étape n’a pas été modifiée.')
      toast.success(`Projet passé à l’étape ${PHASE_LABELS[phase]}.`); setNote(''); router.refresh()
    } catch (e) { toast.error(message(e)) } finally { setOccupe(false) }
  }
  return (
    <div className="bo-form">
      <Champ label="Étape du projet"><select className="bo-in" value={phase} onChange={e => setPhase(e.target.value as ProjectPhase)}>{PHASE_ORDER.map(p => <option key={p} value={p}>{PHASE_LABELS[p]}</option>)}</select></Champ>
      {change && <><Champ label="Mot pour le client" aide="Facultatif"><input className="bo-in" value={note} onChange={e => setNote(e.target.value)} /></Champ>
        <div className="large bo-rang"><Btn onClick={valider} disabled={occupe}>{occupe ? 'Envoi…' : 'Changer l’étape et prévenir le client'}</Btn><Btn v="texte" onClick={() => setPhase(currentPhase)}>Annuler</Btn>{clientEmail && <span className="bo-note">Un email partira à {clientEmail}.</span>}</div></>}
    </div>
  )
}
