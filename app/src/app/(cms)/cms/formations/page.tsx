'use client'
import { useCallback, useEffect, useState } from 'react'
import { coursesService } from '@/services/courses.service'
import { courseLessonCount, type CourseRow } from '@/types/courses'
import { Btn, Chargement, Erreur, Etat, Ligne, Tete, Vide, message, pluriel, toast } from '@/components/cms/ui'

export default function FormationsPage() {
  const [liste, setListe] = useState<CourseRow[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const charger = useCallback(() => coursesService.getAll().then(l => { setListe(l); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger() }, [charger])
  const basculer = async (r: CourseRow) => { try { await coursesService.setPublished(r.slug, !r.published); toast.success(r.published ? 'Formation masquée aux clients.' : 'Formation visible par les clients.'); charger() } catch (x) { toast.error(message(x)) } }
  return (
    <>
      <Tete titre="Formations" actions={<Btn href="/cms/formations/new">Créer une formation</Btn>}>Les cours que vos clients suivent dans leur espace.</Tete>
      {erreur ? <Erreur quoi="Les formations" onRetry={charger} /> : !liste ? <Chargement /> : liste.length ? <div className="bo-liste">{liste.map(r => (
        <Ligne key={r.slug} href={`/cms/formations/${r.slug}`} titre={r.data?.title || r.slug} sous={r.data?.tagline} milieu={`${pluriel(r.data?.modules?.length ?? 0, 'module')}, ${pluriel(r.data ? courseLessonCount(r.data) : 0, 'leçon')}`} etat={<Etat>{r.published ? 'Visible' : 'Masquée'}</Etat>} fin={<button type="button" onClick={() => basculer(r)}>{r.published ? 'Masquer' : 'Publier'}</button>} />
      ))}</div> : <Vide titre="Aucune formation pour l’instant.">Une formation se compose de modules, de leçons et de questions.</Vide>}
    </>
  )
}
