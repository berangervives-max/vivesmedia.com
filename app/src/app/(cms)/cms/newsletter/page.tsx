'use client'
import { useCallback, useEffect, useState } from 'react'
import { newsletterService } from '@/services/supabase.service'
import type { Newsletter } from '@/types'
import { Btn, Chargement, Erreur, Etat, Ligne, Onglets, Tete, Vide, jour, pluriel } from '@/components/cms/ui'

export default function NewsletterPage() {
  const [liste, setListe] = useState<Newsletter[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [vue, setVue] = useState<'actifs' | 'partis'>('actifs')
  const charger = useCallback(() => { newsletterService.getAll().then(l => { setListe(l); setErreur(false) }).catch(() => setErreur(true)) }, [])
  useEffect(() => { charger() }, [charger])
  const exporter = () => {
    // Point-virgule et BOM : ouverture directe dans Excel en français.
    const csv = '\uFEFF' + ['Email;Inscription;Inscrit', ...liste!.map(s => `${s.email};${new Date(s.date_inscription).toLocaleDateString('fr-FR')};${s.actif ? 'oui' : 'non'}`)].join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'abonnes-newsletter.csv'; a.click(); URL.revokeObjectURL(a.href)
  }
  const actifs = (liste || []).filter(s => s.actif), partis = (liste || []).filter(s => !s.actif), vues = vue === 'actifs' ? actifs : partis
  return (
    <>
      <Tete titre="Abonnés" actions={<><Btn href="/cms/campagnes">Écrire aux abonnés</Btn>{!!liste?.length && <Btn v="texte" onClick={exporter}>Exporter la liste</Btn>}</>}>{liste ? `${pluriel(actifs.length, 'personne')} ${actifs.length > 1 ? 'reçoivent' : 'reçoit'} votre newsletter.` : null}</Tete>
      {erreur ? <Erreur quoi="Les abonnés" onRetry={charger} /> : !liste ? <Chargement /> : <>
        <Onglets label="Filtrer" value={vue} onChange={setVue} items={[{ k: 'actifs', l: 'Abonnés', n: actifs.length }, { k: 'partis', l: 'Désabonnés', n: partis.length }]} />
        {vues.length ? <div className="bo-liste">{vues.map(s => <Ligne key={s.id} titre={s.email} etat={<Etat>{jour(s.date_inscription)}</Etat>} />)}</div> : <Vide titre={vue === 'actifs' ? 'Aucun abonné pour l’instant.' : 'Personne ne s’est désabonné.'}>{vue === 'actifs' ? 'Les inscriptions faites sur le site arrivent ici.' : undefined}</Vide>}
      </>}
    </>
  )
}
