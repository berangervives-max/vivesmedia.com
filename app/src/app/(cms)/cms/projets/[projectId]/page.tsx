import { notFound } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { PHASE_LABELS, PHASE_ORDER, phaseIndex, TICKET_STATUS_LABELS, TICKET_PRIORITY_LABELS, type ProjectPhase } from '@/types/hub'
import PhaseSelector from '@/components/admin/PhaseSelector'
import FileUpload from '@/components/admin/FileUpload'
import VideoManager from '@/components/admin/VideoManager'
import ReviewButton from '@/components/admin/ReviewButton'
import EnrollmentPanel from '@/components/admin/EnrollmentPanel'
import FormationGenerator from '@/components/admin/FormationGenerator'
import ProjetOnglets from '@/components/cms/ProjetOnglets'
import { Btn, Etat, Ligne, Tete, Vide } from '@/components/cms/ui'

const jour = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' })

export default async function ProjetPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = await params
  const sb = await createServerSupabaseClient()
  const { data: projet } = await sb.from('projects').select('*, clients(id, name, email, company)').eq('id', projectId).single()
  if (!projet) notFound()
  const client = Array.isArray(projet.clients) ? projet.clients[0] : projet.clients
  const { data: acces } = client?.id ? await sb.from('course_enrollments').select('course_slug').eq('client_id', client.id) : { data: [] as { course_slug: string }[] }
  const [{ data: historique }, { data: fichiers }, { data: videos }, { data: tickets }, { data: form }] = await Promise.all([
    sb.from('phase_history').select('*').eq('project_id', projectId).order('changed_at', { ascending: false }),
    sb.from('files').select('*').eq('project_id', projectId).order('uploaded_at', { ascending: false }),
    sb.from('training_videos').select('*').eq('project_id', projectId).order('position'),
    sb.from('tickets').select('*').eq('project_id', projectId).order('created_at', { ascending: false }),
    sb.from('onboarding_forms').select('id').eq('project_id', projectId).maybeSingle(),
  ])
  const phase = projet.current_phase as ProjectPhase, ici = phaseIndex(phase)
  const ouverts = (tickets ?? []).filter(t => t.status === 'open' || t.status === 'in_progress').length

  return (
    <>
      <Tete titre={projet.name} retour={{ href: '/cms/projets', label: 'Projets' }} actions={(phase === 'livraison' || phase === 'maintenance') && <ReviewButton projectId={projectId} />}>{[client?.name, client?.company !== client?.name && client?.company, client?.email].filter(Boolean).join(', ')}</Tete>
      <ol className="bo-phases" aria-label="Avancement">{PHASE_ORDER.map((p, i) => <li key={p} data-fait={i <= ici ? '' : undefined} aria-current={i === ici ? 'step' : undefined}>{PHASE_LABELS[p]}</li>)}</ol>
      <PhaseSelector projectId={projectId} currentPhase={phase} clientEmail={client?.email ?? ''} />
      <ProjetOnglets items={[
        { k: 'fichiers', l: 'Fichiers', n: fichiers?.length ?? 0, c: <FileUpload projectId={projectId} initialFiles={fichiers ?? []} /> },
        { k: 'tickets', l: 'Demandes du client', n: ouverts, c: tickets?.length ? <div className="bo-liste">{tickets.map(t => <Ligne key={t.id} titre={t.title} sous={jour(t.created_at)} milieu={t.description} etat={<Etat du={t.status === 'open'}>{TICKET_STATUS_LABELS[t.status as keyof typeof TICKET_STATUS_LABELS]}</Etat>} fin={t.priority === 'high' ? TICKET_PRIORITY_LABELS.high : ''} />)}</div> : <Vide titre="Aucune demande du client." /> },
        { k: 'formulaire', l: 'Questionnaire', c: <><p className="bo-note" style={{ marginBottom: 20 }}>{form ? 'Le questionnaire de démarrage est visible dans l’espace du client.' : 'Le questionnaire de démarrage recueille les informations du client avant de commencer.'}</p><Btn v="contour" href={`/cms/projets/${projectId}/form`}>{form ? 'Modifier le questionnaire' : 'Créer le questionnaire'}</Btn></> },
        { k: 'formation', l: 'Formation', n: videos?.length ?? 0, c: <><VideoManager projectId={projectId} initialVideos={videos ?? []} />{client?.id && <EnrollmentPanel clientId={client.id} initialEnrolled={(acces ?? []).map(e => e.course_slug)} />}<FormationGenerator /></> },
        { k: 'historique', l: 'Historique', c: historique?.length ? <div className="bo-liste">{historique.map(h => <Ligne key={h.id} titre={PHASE_LABELS[h.phase as ProjectPhase]} sous={h.note} etat={jour(h.changed_at)} />)}</div> : <Vide titre="Aucun changement d’étape." /> },
      ]} />
    </>
  )
}
