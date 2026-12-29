'use client'
import { useState, useEffect, useCallback, type FormEvent } from 'react'
import { realisationsService } from '@/services/supabase.service'
import { createClient } from '@/lib/supabase'
import type { Realisation } from '@/types'
import { Btn, Champ, Chargement, Erreur, Etat, Ligne, Tete, Vide, confirmer, message, pluriel, toast } from '@/components/cms/ui'
import { Coche, Image, Repeteur, Retour } from '@/components/cms/contenu'

type Form = Omit<Realisation, 'id' | 'created_at' | 'updated_at'>

const EMPTY: Form = {
  slug: '', name: '', type: '', year: new Date().getFullYear().toString(), tags: [],
  hero_image: '', live_url: '', intro: '', context_client: '', context_problem: '',
  solution: [], results: [], gallery: [], stack: [], services: [], publie: false, ordre: 0,
}

function toSlug(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** Upload un fichier vers le bucket Supabase `realisations` et renvoie l'URL publique. */
async function uploadToBucket(file: File, slug: string): Promise<string> {
  const sb = createClient()
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `${slug || 'rea'}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  const { error } = await sb.storage.from('realisations').upload(path, file, { cacheControl: '3600', upsert: false })
  if (error) throw error
  return sb.storage.from('realisations').getPublicUrl(path).data.publicUrl
}

export default function RealisationsPage() {
  const [liste, setListe] = useState<Realisation[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [edit, setEdit] = useState<{ id: string | null; f: Form } | null>(null)
  const [occupe, setOccupe] = useState(false)
  const charger = useCallback(() => realisationsService.getAll().then(l => { setListe(l); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger() }, [charger])

  const ouvrir = (r?: Realisation) => { window.scrollTo(0, 0); setEdit({ id: r?.id ?? null, f: r ? {
    slug: r.slug, name: r.name, type: r.type || '', year: r.year || '', tags: r.tags || [], hero_image: r.hero_image || '', live_url: r.live_url || '', intro: r.intro || '',
    context_client: r.context_client || '', context_problem: r.context_problem || '', solution: r.solution || [], results: r.results || [], gallery: r.gallery || [],
    stack: r.stack || [], services: r.services || [], publie: r.publie, ordre: r.ordre ?? 0 } : { ...EMPTY } }) }
  const enregistrer = async (e: FormEvent) => {
    e.preventDefault(); if (!edit) return; setOccupe(true)
    // Les listes se nettoient à l'enregistrement : la saisie d'une virgule ou d'un espace reste libre.
    const net = (l: string[]) => l.map(t => t.trim()).filter(Boolean), f = { ...edit.f, tags: net(edit.f.tags), stack: net(edit.f.stack) }
    try { if (edit.id) await realisationsService.update(edit.id, f); else await realisationsService.create(f); setEdit(null); toast.success('Réalisation enregistrée.'); charger() }
    catch (x) { toast.error(message(x)) } finally { setOccupe(false) }
  }
  const basculer = async (r: Realisation) => { try { await realisationsService.update(r.id, { publie: !r.publie }); toast.success(r.publie ? 'Projet retiré du site.' : 'Projet publié.'); charger() } catch (x) { toast.error(message(x)) } }
  const supprimer = async (r: Realisation) => { if (!(await confirmer({ titre: 'Supprimer ce projet ?', texte: `« ${r.name} » sera effacé définitivement.`, action: 'Supprimer', danger: true }))) return; try { await realisationsService.delete(r.id); toast.success('Projet supprimé.'); setEdit(null); charger() } catch (x) { toast.error(message(x)) } }

  if (edit) {
    const { f } = edit, poser = (c: Partial<Form>) => setEdit(p => p && { ...p, f: { ...p.f, ...c } })
    const envoyer = (file: File) => uploadToBucket(file, f.slug), actuel = liste?.find(r => r.id === edit.id)
    return (
      <>
        <Retour onClick={() => setEdit(null)}>Réalisations</Retour>
        <Tete titre={actuel ? actuel.name : 'Ajouter un projet'} />
        <form onSubmit={enregistrer} className="bo-form">
          <Champ label="Nom du projet"><input className="bo-in" required value={f.name} onChange={e => poser({ name: e.target.value, ...(edit.id ? {} : { slug: toSlug(e.target.value) }) })} /></Champ>
          <Champ label="Type de site"><input className="bo-in" value={f.type} onChange={e => poser({ type: e.target.value })} /></Champ>
          <Champ label="Adresse de la page" aide={`vivesmedia.com/realisations/${f.slug || '…'}`}><input className="bo-in" required value={f.slug} onChange={e => poser({ slug: e.target.value })} /></Champ>
          <Champ label="Année"><input className="bo-in" inputMode="numeric" value={f.year} onChange={e => poser({ year: e.target.value })} /></Champ>
          <Champ label="Lien du site"><input className="bo-in" type="url" value={f.live_url} onChange={e => poser({ live_url: e.target.value })} /></Champ>
          <Champ label="Mots-clés" aide="Séparés par des virgules"><input className="bo-in" value={f.tags.join(',')} onChange={e => poser({ tags: e.target.value ? e.target.value.split(',') : [] })} /></Champ>
          <Champ label="Présentation" large><textarea className="bo-in" rows={3} value={f.intro} onChange={e => poser({ intro: e.target.value })} /></Champ>
          <Image label="Image principale" value={f.hero_image || ''} envoyer={envoyer} onChange={v => poser({ hero_image: v })} />
          <Champ label="Le client" large><textarea className="bo-in" rows={3} value={f.context_client} onChange={e => poser({ context_client: e.target.value })} /></Champ>
          <Champ label="Son problème" large><textarea className="bo-in" rows={3} value={f.context_problem} onChange={e => poser({ context_problem: e.target.value })} /></Champ>
          <Repeteur titre="Ce qui a été fait" ajouter="Ajouter une étape" items={f.solution} neuf={{ title: '', desc: '' }} onChange={v => poser({ solution: v })}>{(s, set) => <>
            <Champ label="Titre"><input className="bo-in" value={s.title} onChange={e => set({ title: e.target.value })} /></Champ><Champ label="Description"><textarea className="bo-in" rows={2} value={s.desc} onChange={e => set({ desc: e.target.value })} /></Champ></>}</Repeteur>
          <Repeteur titre="Résultats chiffrés" ajouter="Ajouter un chiffre" items={f.results} neuf={{ value: '', label: '' }} onChange={v => poser({ results: v })}>{(s, set) => <>
            <Champ label="Chiffre"><input className="bo-in" value={s.value} onChange={e => set({ value: e.target.value })} /></Champ><Champ label="Ce qu’il mesure"><input className="bo-in" value={s.label} onChange={e => set({ label: e.target.value })} /></Champ></>}</Repeteur>
          <Repeteur titre="Galerie" ajouter="Ajouter une image" items={f.gallery} neuf={{ src: '', caption: '', mobile: false }} onChange={v => poser({ gallery: v })}>{(g, set) => <>
            <Image label="Image" value={g.src} envoyer={envoyer} onChange={v => set({ src: v })} /><Champ label="Légende"><input className="bo-in" value={g.caption} onChange={e => set({ caption: e.target.value })} /></Champ>
            <Champ label="Pourquoi ce choix" aide="Facultatif"><input className="bo-in" value={g.rationale || ''} onChange={e => set({ rationale: e.target.value })} /></Champ>
            <Image label="Version d’avant, pour comparer" value={g.before || ''} envoyer={envoyer} onChange={v => set({ before: v || undefined })} /><Coche checked={!!g.mobile} onChange={v => set({ mobile: v })}>Capture de téléphone</Coche></>}</Repeteur>
          <Repeteur titre="Prestations liées" ajouter="Ajouter un lien" items={f.services} neuf={{ label: '', href: '' }} onChange={v => poser({ services: v })}>{(s, set) => <>
            <Champ label="Nom"><input className="bo-in" value={s.label} onChange={e => set({ label: e.target.value })} /></Champ><Champ label="Page"><input className="bo-in" value={s.href} onChange={e => set({ href: e.target.value })} /></Champ></>}</Repeteur>
          <Champ label="Outils utilisés" aide="Séparés par des virgules"><input className="bo-in" value={f.stack.join(',')} onChange={e => poser({ stack: e.target.value ? e.target.value.split(',') : [] })} /></Champ>
          <Champ label="Place dans la liste" aide="1 s’affiche en premier"><input className="bo-in" type="number" value={f.ordre} onChange={e => poser({ ordre: Number(e.target.value) })} /></Champ>
          <Coche checked={f.publie} onChange={v => poser({ publie: v })}>Visible sur le site</Coche>
          <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" onClick={() => setEdit(null)}>Annuler</Btn>{actuel && <Btn v="texte" onClick={() => supprimer(actuel)}>Supprimer</Btn>}</div>
        </form>
      </>
    )
  }
  return (
    <>
      <Tete titre="Réalisations" actions={<Btn onClick={() => ouvrir()}>Ajouter un projet</Btn>}>{liste ? `${pluriel(liste.filter(r => r.publie).length, 'projet')} en ligne depuis le back-office. Les autres projets du site sont écrits dans son code.` : null}</Tete>
      {erreur ? <Erreur quoi="Les projets" onRetry={charger} /> : !liste ? <Chargement /> : liste.length ? <div className="bo-liste">{liste.map(r => (
        <Ligne key={r.id} onClick={() => ouvrir(r)} titre={r.name} sous={[r.type, r.year].filter(Boolean).join(', ')} etat={<Etat>{r.publie ? 'En ligne' : 'Brouillon'}</Etat>} fin={<button type="button" onClick={() => basculer(r)}>{r.publie ? 'Retirer' : 'Publier'}</button>} />
      ))}</div> : <Vide titre="Aucun projet dans la base." />}
    </>
  )
}
