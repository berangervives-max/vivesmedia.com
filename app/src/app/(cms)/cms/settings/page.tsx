'use client'
import { useEffect, useState, type FormEvent } from 'react'
import { Btn, Champ, Tete, toast } from '@/components/cms/ui'
import { CLE_REGLAGES, REGLAGES, lireReglages, type Reglages } from '@/components/cms/reglages'

type Champs = [keyof Reglages, string, string?, string?][]
const BLOCS: { titre: string; champs: Champs }[] = [
  { titre: 'Entreprise', champs: [['entreprise', 'Nom'], ['siret', 'SIRET'], ['adresse', 'Adresse'], ['tva', 'TVA'], ['emailContact', 'Email de contact', undefined, 'email'], ['telephone', 'Téléphone', undefined, 'tel']] },
  { titre: 'Factures', champs: [['prefixeFacture', 'Début du numéro', `Laissez vide pour suivre l’année : VM-${new Date().getFullYear()}-`], ['delaiPaiement', 'Délai de paiement', 'En jours', 'number'], ['mentionsFacture', 'Mentions en bas de facture']] },
  { titre: 'Liens', champs: [['calendlyUrl', 'Prise de rendez-vous', 'Page Calendly donnée aux prospects', 'url'], ['googleAgendaUrl', 'Création d’un rendez-vous', 'Bouton de l’agenda', 'url'], ['googleReviewUrl', 'Avis Google', 'Utilisé pour demander un avis', 'url']] },
]

export default function ReglagesPage() {
  const [r, setR] = useState<Reglages>(REGLAGES)
  const [change, setChange] = useState(false)
  useEffect(() => { setR(lireReglages()) }, [])
  const poser = (k: keyof Reglages, v: string) => { setR(p => ({ ...p, [k]: v })); setChange(true) }
  const enregistrer = (e: FormEvent) => {
    e.preventDefault()
    try { localStorage.setItem(CLE_REGLAGES, JSON.stringify(r)); setChange(false); toast.success('Réglages enregistrés.') } catch { toast.error('Ce navigateur refuse l’enregistrement.') }
  }
  return (
    <form onSubmit={enregistrer}>
      <Tete titre="Réglages">Ces informations servent aux factures et aux boutons du back-office. Elles sont gardées sur cet ordinateur.</Tete>
      {BLOCS.map((b, i) => (
        <section key={b.titre} className={i ? 'bo-section' : undefined}><h2 style={{ marginBottom: 20 }}>{b.titre}</h2>
          <div className="bo-form">{b.champs.map(([k, l, aide, type]) => <Champ key={k} label={l} aide={aide} large={k === 'mentionsFacture'}>{k === 'mentionsFacture' ? <textarea className="bo-in" rows={3} value={r[k]} onChange={e => poser(k, e.target.value)} /> : <input className="bo-in" type={type || 'text'} value={r[k]} onChange={e => poser(k, e.target.value)} />}</Champ>)}</div></section>
      ))}
      <div className="bo-form-pied" style={{ marginTop: 32 }}><Btn type="submit" disabled={!change}>Enregistrer</Btn>{change && <span className="bo-note">Modifications non enregistrées</span>}</div>
    </form>
  )
}
