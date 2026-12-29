'use client'
import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import type { FormField, FormFieldType } from '@/types/hub'
import { Btn, Champ, Chargement, Erreur, Tete, confirmer, toast } from '@/components/cms/ui'
import { Coche, Repeteur } from '@/components/cms/contenu'

const TYPES: [FormFieldType, string][] = [['text', 'Texte court'], ['textarea', 'Texte long'], ['select', 'Un choix dans une liste'], ['multiselect', 'Plusieurs choix'], ['url', 'Lien'], ['file', 'Lien vers un fichier']]

export default function QuestionnairePage() {
  const router = useRouter()
  const projectId = useParams().projectId as string
  const url = `/hub/api/admin/projects/${projectId}/form`, retour = `/cms/projets/${projectId}`
  const [id, setId] = useState<string | null>(null)
  const [titre, setTitre] = useState('Questionnaire de démarrage')
  const [champs, setChamps] = useState<FormField[]>([])
  const [etat, setEtat] = useState<'charge' | 'pret' | 'erreur'>('charge')
  const [occupe, setOccupe] = useState(false)
  const charger = useCallback(() => fetch(url).then(async r => {
    if (!r.ok) throw 0
    const { form } = await r.json()
    if (form) { setId(form.id); setTitre(form.title); setChamps(form.fields ?? []) }
    setEtat('pret')
  }).catch(() => setEtat('erreur')), [url])
  useEffect(() => { charger() }, [charger])

  async function enregistrer(e: React.FormEvent) {
    e.preventDefault(); setOccupe(true)
    try {
      const fields = champs.map(c => ({ ...c, options: c.options?.map(o => o.trim()).filter(Boolean) }))
      const r = await fetch(url, { method: id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, title: titre, fields }) })
      if (!r.ok) throw 0
      const d = await r.json(); if (!id) setId(d.form.id)
      toast.success('Questionnaire enregistré.')
    } catch { toast.error('Le questionnaire n’a pas été enregistré.') } finally { setOccupe(false) }
  }
  async function supprimer() {
    if (!(await confirmer({ titre: 'Supprimer ce questionnaire ?', texte: 'Les réponses déjà données par le client seront effacées aussi.', action: 'Supprimer', danger: true }))) return
    const r = await fetch(url, { method: 'DELETE' }).catch(() => null)
    if (r?.ok) { toast.success('Questionnaire supprimé.'); router.push(retour) } else toast.error('Le questionnaire n’a pas été supprimé.')
  }
  return (
    <>
      <Tete titre="Questionnaire" retour={{ href: retour, label: 'Projet' }}>Le client y répond depuis son espace, avant le début du projet.</Tete>
      {etat === 'charge' ? <Chargement /> : etat === 'erreur' ? <Erreur quoi="Les questions" onRetry={charger} /> : (
        <form onSubmit={enregistrer} className="bo-form">
          <Champ label="Titre" large><input className="bo-in" required value={titre} onChange={e => setTitre(e.target.value)} /></Champ>
          <Repeteur titre="Questions" ajouter="Ajouter une question" items={champs} neuf={() => ({ id: crypto.randomUUID(), type: 'text', label: '', required: false } as FormField)} onChange={setChamps}>{(c, set) => <>
            <Champ label="Question"><input className="bo-in" required value={c.label} onChange={e => set({ label: e.target.value })} /></Champ>
            <Champ label="Type de réponse"><select className="bo-in" value={c.type} onChange={e => set({ type: e.target.value as FormFieldType })}>{TYPES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Champ>
            {(c.type === 'select' || c.type === 'multiselect') && <Champ label="Choix possibles" aide="Un par ligne"><textarea className="bo-in" rows={4} value={(c.options ?? []).join('\n')} onChange={e => set({ options: e.target.value.split('\n') })} /></Champ>}
            <Champ label="Exemple de réponse" aide="Facultatif"><input className="bo-in" value={c.placeholder ?? ''} onChange={e => set({ placeholder: e.target.value })} /></Champ>
            <Coche checked={!!c.required} onChange={v => set({ required: v })}>Réponse obligatoire</Coche></>}</Repeteur>
          <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" href={retour}>Annuler</Btn>{id && <Btn v="texte" onClick={supprimer}>Supprimer</Btn>}</div>
        </form>)}
    </>
  )
}
