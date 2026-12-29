'use client'
import { useState, type FormEvent } from 'react'
import { Btn, Champ, Ligne, confirmer, toast } from '@/components/cms/ui'

type Video = { id: string; title: string; description?: string | null; url: string }
const VIDE = { title: '', description: '', url: '' }

export default function VideoManager({ projectId, initialVideos }: { projectId: string; initialVideos: Video[] }) {
  const [videos, setVideos] = useState(initialVideos)
  const [f, setF] = useState<typeof VIDE | null>(null)
  const [occupe, setOccupe] = useState(false)
  const appel = (method: string, corps: object) => fetch(`/hub/api/admin/projects/${projectId}/videos`, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })
  async function ajouter(e: FormEvent) {
    e.preventDefault(); if (!f) return; setOccupe(true)
    try { const r = await appel('POST', f); if (!r.ok) throw 0; const d = await r.json(); setVideos(p => [...p, d.video]); setF(null); toast.success('Vidéo ajoutée.') } catch { toast.error('La vidéo n’a pas été ajoutée.') } finally { setOccupe(false) }
  }
  async function supprimer(v: Video) {
    if (!(await confirmer({ titre: 'Supprimer cette vidéo ?', texte: `« ${v.title} » disparaîtra de l’espace du client.`, action: 'Supprimer', danger: true }))) return
    const r = await appel('DELETE', { videoId: v.id }).catch(() => null)
    if (r?.ok) { setVideos(p => p.filter(x => x.id !== v.id)); toast.success('Vidéo supprimée.') } else toast.error('La vidéo n’a pas été supprimée.')
  }
  return (
    <section>
      <h2 style={{ marginBottom: 14 }}>Vidéos du projet</h2>
      {videos.length ? <div className="bo-liste">{videos.map(v => <Ligne key={v.id} titre={v.title} sous={v.description} etat={<a href={v.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', textUnderlineOffset: 4 }}>Regarder</a>} fin={<button type="button" onClick={() => supprimer(v)}>Supprimer</button>} />)}</div> : !f && <p className="bo-note">Aucune vidéo.</p>}
      {f ? <form onSubmit={ajouter} className="bo-form" style={{ marginTop: 20 }}>
        <Champ label="Titre"><input className="bo-in" required value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Champ>
        <Champ label="Lien de la vidéo"><input className="bo-in" type="url" required value={f.url} onChange={e => setF({ ...f, url: e.target.value })} /></Champ>
        <Champ label="Description" aide="Facultatif" large><input className="bo-in" value={f.description} onChange={e => setF({ ...f, description: e.target.value })} /></Champ>
        <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Ajout…' : 'Ajouter la vidéo'}</Btn><Btn v="texte" onClick={() => setF(null)}>Annuler</Btn></div>
      </form> : <Btn v="contour" className="ajout" onClick={() => setF(VIDE)}>Ajouter une vidéo</Btn>}
    </section>
  )
}
