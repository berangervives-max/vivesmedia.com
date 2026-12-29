'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import ContactForm from '@/components/cms/ContactForm'
import { colonnes } from '@/components/cms/contact'
import { Chargement, Tete } from '@/components/cms/ui'

export default function NouveauContactPage() {
  const router = useRouter()
  const [etendu, setEtendu] = useState<boolean | null>(null)
  useEffect(() => { createClient().from('site_clients').select('*').limit(1).then(({ data }) => setEtendu(colonnes(data?.[0]))) }, [])
  return (
    <>
      <Tete titre="Ajouter un contact" retour={{ href: '/cms/clients', label: 'Contacts' }} />
      {etendu === null ? <Chargement /> : <ContactForm etendu={etendu} onFini={c => router.replace(`/cms/clients/${c.id}`)} onAnnuler={() => router.push('/cms/clients')} />}
    </>
  )
}
