import type { Metadata } from 'next'
import { Ouverture } from '@/components/vm/Blocs'
import Desinscription from '@/components/ui/Desinscription'

export const metadata: Metadata = { title: 'Se désinscrire de la lettre', robots: { index: false, follow: false } }

export default async function Page({ searchParams }: { searchParams: Promise<{ j?: string }> }) {
  const { j } = await searchParams
  return (
    <>
      <Ouverture titre="Se désinscrire" texte="Confirmez, et vous ne recevrez plus la lettre mensuelle." />
      <div className="vm-w" style={{ paddingBlock: 'clamp(48px,7vw,96px)' }}><Desinscription jeton={j ?? ''} /></div>
    </>
  )
}
