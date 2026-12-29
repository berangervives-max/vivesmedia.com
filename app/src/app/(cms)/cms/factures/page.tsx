'use client'
import { useCallback, useEffect, useState } from 'react'
import { facturesService } from '@/services/supabase.service'
import type { Facture } from '@/types'
import { ETATS_FACTURE, enRetard } from '@/components/cms/facture'
import { Btn, Chargement, Chiffres, Erreur, Etat, Ligne, Onglets, Tete, Vide, euro, jour, pluriel } from '@/components/cms/ui'

type Vue = 'attente' | 'brouillon' | 'payee' | 'tous'
const vueDe = (f: Facture): Vue | null => f.statut === 'envoyee' || f.statut === 'en_retard' ? 'attente' : f.statut === 'annulee' ? null : f.statut

export default function FacturesPage() {
  const [liste, setListe] = useState<Facture[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [vue, setVue] = useState<Vue>('tous')
  const charger = useCallback(() => facturesService.getAll().then(l => { setListe(l); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger() }, [charger])
  const de = (v: Vue) => (liste || []).filter(f => v === 'tous' || vueDe(f) === v)
  const somme = (l: Facture[]) => l.reduce((s, f) => s + Number(f.montant_ttc), 0)
  const retard = (liste || []).filter(enRetard)
  const an = new Date().getFullYear()
  const vues = de(vue)

  return (
    <>
      <Tete titre="Factures" actions={<><Btn href="/cms/factures/nouvelle">Créer une facture</Btn><Btn v="texte" externe href="https://app.pennylane.com">Ouvrir Pennylane</Btn></>} />
      {erreur ? <Erreur quoi="Les factures" onRetry={charger} /> : !liste ? <Chargement /> : !liste.length ? <Vide titre="Aucune facture pour le moment.">Créez la première : le numéro et l’échéance sont remplis d’avance.</Vide> : <>
        <Chiffres items={[{ v: euro(somme(de('payee').filter(f => new Date(f.date_emission).getFullYear() === an))), l: `Payé en ${an}` }, { v: euro(somme(de('attente'))), l: 'En attente de paiement' }, { v: euro(somme(retard)), l: retard.length ? `En retard, ${pluriel(retard.length, 'facture')}` : 'En retard' }]} />
        <Onglets label="Filtrer les factures" value={vue} onChange={setVue} items={[{ k: 'tous', l: 'Toutes', n: liste.length }, { k: 'attente', l: 'En attente', n: de('attente').length }, { k: 'brouillon', l: 'Brouillons', n: de('brouillon').length }, { k: 'payee', l: 'Payées', n: de('payee').length }]} />
        {!vues.length ? <Vide titre="Aucune facture ici." /> : <div className="bo-liste" style={{ borderTop: 0 }}>{vues.map(f => (
          <Ligne key={f.id} href={`/cms/factures/${f.id}`} titre={f.client_nom || 'Client à préciser'} sous={`${f.numero}, ${jour(f.date_emission)}`}
            milieu={<><strong className="bo-montant">{euro(f.montant_ttc)}</strong>{f.date_echeance && vueDe(f) === 'attente' && <span>À payer avant le {jour(f.date_echeance, false)}</span>}</>}
            etat={<Etat du={enRetard(f)}>{enRetard(f) ? 'En retard' : ETATS_FACTURE[f.statut]}</Etat>} fin={<a href={`/cms/factures/${f.id}`}>Ouvrir</a>} />
        ))}</div>}
      </>}
    </>
  )
}
