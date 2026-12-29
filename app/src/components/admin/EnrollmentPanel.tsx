'use client'
import { useState } from 'react'
import { COURSES } from '@/lib/courses'
import { Ligne, toast } from '@/components/cms/ui'

export default function EnrollmentPanel({ clientId, initialEnrolled }: { clientId: string; initialEnrolled: string[] }) {
  const [acces, setAcces] = useState(initialEnrolled)
  const [occupe, setOccupe] = useState('')
  async function basculer(slug: string) {
    const a = acces.includes(slug); setOccupe(slug)
    const r = await fetch('/api/cms/enroll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId, courseSlug: slug, action: a ? 'revoke' : 'grant' }) }).catch(() => null)
    if (r?.ok) { setAcces(p => a ? p.filter(s => s !== slug) : [...p, slug]); toast.success(a ? 'Accès retiré.' : 'Accès donné.') } else toast.error('L’accès n’a pas été modifié.')
    setOccupe('')
  }
  return (
    <section className="bo-section"><h2>Formations ouvertes à ce client</h2>
      <div className="bo-liste">{COURSES.map(c => { const a = acces.includes(c.slug); return <Ligne key={c.slug} titre={c.title} sous={c.tagline} etat={a ? 'Ouverte' : 'Fermée'} fin={<button type="button" disabled={occupe === c.slug} onClick={() => basculer(c.slug)}>{a ? 'Retirer' : 'Ouvrir'}</button>} /> })}</div>
    </section>
  )
}
