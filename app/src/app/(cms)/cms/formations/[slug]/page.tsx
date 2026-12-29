'use client'
import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { coursesService } from '@/services/courses.service'
import type { CourseRow } from '@/types/courses'
import CourseEditor from '@/components/cms/CourseEditor'
import { Btn, Chargement, Erreur, Vide } from '@/components/cms/ui'

export default function FormationPage() {
  const slug = useParams<{ slug: string }>().slug
  const [f, setF] = useState<CourseRow | null | undefined>()
  const [erreur, setErreur] = useState(false)
  const charger = useCallback(() => coursesService.getOne(slug).then(r => { setF(r); setErreur(false) }).catch(() => setErreur(true)), [slug])
  useEffect(() => { charger() }, [charger])
  if (erreur) return <Erreur quoi="La formation" onRetry={charger} />
  if (f === undefined) return <Chargement />
  if (!f?.data) return <Vide titre="Cette formation n’existe pas ou plus." action={<Btn v="contour" href="/cms/formations">Voir les formations</Btn>} />
  return <CourseEditor initial={f.data} isNew={false} publie={f.published} position={f.position} />
}
