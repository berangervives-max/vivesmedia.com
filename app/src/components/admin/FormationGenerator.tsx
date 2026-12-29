'use client'
import { useState, type FormEvent } from 'react'
import { PHASE_LABELS, PHASE_ORDER, type ProjectPhase } from '@/types/hub'
import { Btn, Champ, toast } from '@/components/cms/ui'

const TYPES = [['ecommerce-shopify', 'Boutique Shopify'], ['site-vitrine', 'Site vitrine'], ['portfolio', 'Portfolio'], ['refonte', 'Refonte']]
const SUJETS = ['Découvrir l’espace client', 'Prendre en main Shopify', 'Ajouter des produits', 'Traiter les commandes', 'Lire ses statistiques', 'Valider les maquettes', 'Bases du référencement']

export default function FormationGenerator() {
  const [f, setF] = useState({ subject: '', phase: 'livraison' as ProjectPhase, projectType: 'ecommerce-shopify', clientSector: '', level: 'debutant' })
  const [occupe, setOccupe] = useState(false)
  const [texte, setTexte] = useState('')
  const poser = (c: Partial<typeof f>) => setF(p => ({ ...p, ...c }))
  async function rediger(e: FormEvent) {
    e.preventDefault(); setOccupe(true); setTexte('')
    try {
      const r = await fetch('/api/cms/ai/formation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, clientSector: f.clientSector || undefined }) })
      const d = await r.json(); if (!r.ok || !d.content) throw 0
      setTexte(d.content)
    } catch { toast.error('Le module n’a pas été rédigé. Réessayez.') } finally { setOccupe(false) }
  }
  return (
    <section className="bo-section"><h2>Préparer un module de formation</h2>
      <p className="bo-note" style={{ marginBottom: 22 }}>Un premier texte est rédigé automatiquement. Relisez-le avant de le donner au client.</p>
      <form onSubmit={rediger} className="bo-form">
        <Champ label="Sujet" large><input className="bo-in" required list="sujets-formation" value={f.subject} onChange={e => poser({ subject: e.target.value })} /></Champ>
        <datalist id="sujets-formation">{SUJETS.map(s => <option key={s} value={s} />)}</datalist>
        <Champ label="Type de projet"><select className="bo-in" value={f.projectType} onChange={e => poser({ projectType: e.target.value })}>{TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Champ>
        <Champ label="Étape du projet"><select className="bo-in" value={f.phase} onChange={e => poser({ phase: e.target.value as ProjectPhase })}>{PHASE_ORDER.map(p => <option key={p} value={p}>{PHASE_LABELS[p]}</option>)}</select></Champ>
        <Champ label="Métier du client" aide="Facultatif"><input className="bo-in" value={f.clientSector} onChange={e => poser({ clientSector: e.target.value })} /></Champ>
        <Champ label="Niveau"><select className="bo-in" value={f.level} onChange={e => poser({ level: e.target.value })}><option value="debutant">Débutant</option><option value="intermediaire">Intermédiaire</option></select></Champ>
        <div className="bo-form-pied"><Btn type="submit" v="contour" disabled={occupe}>{occupe ? 'Rédaction…' : 'Rédiger le module'}</Btn></div>
      </form>
      {texte && <div className="bo-encart" style={{ marginTop: 28 }}><p className="bo-message">{texte}</p><Btn v="texte" className="ajout" onClick={() => navigator.clipboard.writeText(texte).then(() => toast.success('Texte copié.'), () => toast.error('La copie a échoué.'))}>Copier le texte</Btn></div>}
    </section>
  )
}
