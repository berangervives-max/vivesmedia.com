'use client'
import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { clientsService, leadsService } from '@/services/supabase.service'
import type { Lead } from '@/types'
import { useRouter } from 'next/navigation'
import { Btn, Chargement, Erreur, Etat, Onglets, Tete, Vide, ilYA, message, pluriel, toast } from '@/components/cms/ui'

const ETATS: Record<Lead['statut'], string> = { nouveau: 'À contacter', contacte: 'Contacté', sans_suite: 'Sans suite' }
type Vue = Lead['statut'] | 'tous'

/** Emails laissés sur la page d'accueil, sans demande de devis. */
export default function LeadsPage() {
  const router = useRouter()
  const [liste, setListe] = useState<Lead[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [vue, setVue] = useState<Vue>('nouveau')
  const charger = useCallback(() => leadsService.getAll().then(l => { setListe(l); setErreur(false); if (!l.some(x => x.statut === 'nouveau')) setVue('tous') }).catch(() => setErreur(true)), [])
  useEffect(() => { charger() }, [charger])
  const n = (v: Vue) => liste?.filter(l => v === 'tous' || l.statut === v).length ?? 0

  const statut = async (l: Lead, s: Lead['statut']) => {
    const { error } = await createClient().from('leads').update({ statut: s }).eq('id', l.id)
    if (error) { toast.error(message(error)); return false }
    setListe(p => p!.map(x => x.id === l.id ? { ...x, statut: s } : x)); return true
  }
  const fiche = async (l: Lead) => {
    try {
      const { data } = await createClient().from('site_clients').select('id').ilike('email', l.email).limit(1)
      const id = data?.[0]?.id ?? (await clientsService.create({ nom: l.email.split('@')[0], email: l.email, telephone: '', entreprise: '', secteur: '', statut: 'prospect', notes: 'Email laissé sur la page d’accueil du site.', stripe_customer_id: '' })).id
      router.push(`/cms/clients/${id}?ecrire=1`)
    } catch (e) { toast.error(message(e)) }
  }
  const vues = (liste || []).filter(l => vue === 'tous' || l.statut === vue)
  return (
    <>
      <Tete titre="Emails laissés">{liste ? (n('nouveau') ? `${pluriel(n('nouveau'), 'personne')} à contacter. ` : '') + 'Ces visiteurs ont laissé leur adresse sur l’accueil du site, sans demander de devis.' : null}</Tete>
      {erreur ? <Erreur quoi="Les emails" onRetry={charger} /> : !liste ? <Chargement /> : <>
        <Onglets label="Filtrer" value={vue} onChange={setVue} items={[{ k: 'nouveau', l: 'À contacter', n: n('nouveau') }, { k: 'contacte', l: 'Contactés', n: n('contacte') }, { k: 'sans_suite', l: 'Sans suite', n: n('sans_suite') }, { k: 'tous', l: 'Tous', n: liste.length }]} />
        {!vues.length ? <Vide titre="Personne ici.">Les prochaines adresses laissées sur le site s’afficheront sur cet écran.</Vide> : (
          <div className="bo-liste" style={{ borderTop: 0 }}>{vues.map(l => (
            <div key={l.id} className="bo-ligne bo-ligne-lead">
              <div style={{ minWidth: 0 }}><span className="bo-l-titre">{l.email}</span><div className="bo-l-sous">Reçu {ilYA(l.created_at)}</div></div>
              <Etat du={l.statut === 'nouveau'}>{ETATS[l.statut]}</Etat>
              <div className="bo-rang">
                <select className="bo-in" style={{ width: 160 }} aria-label={`Avancement pour ${l.email}`} value={l.statut} onChange={e => statut(l, e.target.value as Lead['statut'])}>{Object.entries(ETATS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
                <Btn v="texte" onClick={() => fiche(l)}>Ouvrir une fiche</Btn>
              </div>
            </div>
          ))}</div>
        )}
      </>}
    </>
  )
}
