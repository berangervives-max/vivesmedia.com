import Link from 'next/link'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import { PHASE_LABELS, type ProjectPhase } from '@/types/hub'
import { Btn, Etat, Ligne, Tete, Vide } from '@/components/cms/ui'

type Projet = { id: string; name: string; current_phase: ProjectPhase; updated_at: string; clients: { name?: string; email?: string } | { name?: string; email?: string }[] | null }

export default async function ProjetsPage() {
  const sb = await createServerSupabaseClient()
  const { data, error } = await sb.from('projects').select('*, clients(name, email)').order('updated_at', { ascending: false })
  const projets = (data ?? []) as Projet[]
  return (
    <>
      <Tete titre="Projets" actions={<Btn href="/cms/projets/nouveau">Ouvrir un espace client</Btn>}>Chaque projet a un espace en ligne où le client suit l’avancement et dépose ses fichiers.</Tete>
      {error ? <Vide titre="Les projets n’ont pas pu être chargés.">Rechargez la page dans un instant.</Vide>
        : !projets.length ? <Vide titre="Aucun projet pour l’instant.">Le premier espace client se crée avec un nom et un email.</Vide>
          : <div className="bo-liste">{projets.map(p => {
            const c = Array.isArray(p.clients) ? p.clients[0] : p.clients
            return <Ligne key={p.id} href={`/cms/projets/${p.id}`} titre={p.name} sous={c?.name} milieu={c?.email || ''} etat={<Etat>{PHASE_LABELS[p.current_phase] || 'À démarrer'}</Etat>} fin={<Link href={`/cms/projets/${p.id}`} tabIndex={-1} aria-hidden>Ouvrir</Link>} />
          })}</div>}
    </>
  )
}
