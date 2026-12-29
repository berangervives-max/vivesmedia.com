'use client'
import { useState } from 'react'
import type { FileCategory } from '@/types/hub'
import { Champ, Ligne, confirmer, jour, toast } from '@/components/cms/ui'

type Fichier = { id: string; name: string; category: string; size_bytes?: number | null; uploaded_at: string }
const TYPES: [FileCategory, string][] = [['file', 'Document'], ['maquette', 'Maquette'], ['invoice', 'Facture']]
const poids = (o: number) => o < 1048576 ? `${Math.max(1, Math.round(o / 1024))} Ko` : `${(o / 1048576).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`

export default function FileUpload({ projectId, initialFiles }: { projectId: string; initialFiles: Fichier[] }) {
  const [fichiers, setFichiers] = useState(initialFiles)
  const [type, setType] = useState<FileCategory>('file')
  const [occupe, setOccupe] = useState(false)
  const url = `/hub/api/admin/projects/${projectId}/files`
  async function deposer(f?: File) {
    if (!f) return
    setOccupe(true)
    try {
      const corps = new FormData(); corps.append('file', f); corps.append('category', type)
      const r = await fetch(url, { method: 'POST', body: corps }); if (!r.ok) throw 0
      const d = await r.json(); setFichiers(p => [d.file, ...p]); toast.success('Fichier déposé, le client est prévenu.')
    } catch { toast.error('Le fichier n’a pas été déposé.') } finally { setOccupe(false) }
  }
  async function supprimer(f: Fichier) {
    if (!(await confirmer({ titre: 'Supprimer ce fichier ?', texte: `« ${f.name} » disparaîtra aussi de l’espace du client.`, action: 'Supprimer', danger: true }))) return
    const r = await fetch(url, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fileId: f.id }) }).catch(() => null)
    if (r?.ok) { setFichiers(p => p.filter(x => x.id !== f.id)); toast.success('Fichier supprimé.') } else toast.error('Le fichier n’a pas été supprimé.')
  }
  return (
    <>
      <div className="bo-rang" style={{ alignItems: 'flex-end', marginBottom: 28 }}>
        <Champ label="Type de fichier"><select className="bo-in" value={type} onChange={e => setType(e.target.value as FileCategory)}>{TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Champ>
        <label className="bo-btn bo-btn-encre bo-fichier">{occupe ? 'Envoi…' : 'Déposer un fichier'}<input type="file" disabled={occupe} onChange={e => { deposer(e.target.files?.[0]); e.target.value = '' }} /></label>
      </div>
      {fichiers.length ? <div className="bo-liste">{fichiers.map(f => <Ligne key={f.id} titre={f.name} sous={TYPES.find(t => t[0] === f.category)?.[1]} milieu={f.size_bytes ? poids(f.size_bytes) : ''} etat={jour(f.uploaded_at)} fin={<button type="button" onClick={() => supprimer(f)}>Supprimer</button>} />)}</div> : <p className="bo-note">Aucun fichier déposé.</p>}
    </>
  )
}
