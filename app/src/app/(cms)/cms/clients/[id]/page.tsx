'use client'
import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import ClientDossier from '@/components/cms/ClientDossier'
import type { Contact } from '@/components/cms/contact'
import { Btn, Chargement, Erreur, Tete, Vide } from '@/components/cms/ui'

export default function FichePage() {
  const { id } = useParams<{ id: string }>()
  const [c, setC] = useState<Contact | null | undefined>(undefined)
  const [erreur, setErreur] = useState(false)
  const charger = useCallback(async () => {
    const { data, error } = await createClient().from('site_clients').select('*').eq('id', id).maybeSingle()
    setErreur(!!error); setC((data as Contact) ?? null)
  }, [id])
  useEffect(() => { charger() }, [charger])
  if (c) return <ClientDossier client={c} onChange={setC} recharger={charger} />
  return (
    <>
      <Tete titre="Contact" retour={{ href: '/cms/clients', label: 'Contacts' }} />
      {c === undefined ? <Chargement /> : erreur ? <Erreur quoi="La fiche" onRetry={charger} /> : <Vide titre="Cette fiche n’existe plus." action={<Btn v="contour" href="/cms/clients">Voir les contacts</Btn>} />}
    </>
  )
}
