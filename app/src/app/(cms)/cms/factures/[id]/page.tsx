'use client'
import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { facturesService } from '@/services/supabase.service'
import type { Facture, FactureLigne } from '@/types'
import { ETATS_FACTURE, enRetard, nouvelle, totaux, type FactureSaisie } from '@/components/cms/facture'
import { Btn, Champ, Chargement, Erreur, Etat, Infos, Tete, Vide, confirmer, euro, jour, message, toast } from '@/components/cms/ui'

const RETOUR = { href: '/cms/factures', label: 'Factures' }

export default function FacturePage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const neuve = id === 'nouvelle'
  const [f, setF] = useState<Facture | null | undefined>(undefined)
  const [saisie, setSaisie] = useState<FactureSaisie | null>(null)
  const [erreur, setErreur] = useState(false)
  const [occupe, setOccupe] = useState(false)

  const charger = useCallback(async () => {
    setErreur(false)
    if (neuve) {
      try {
        const p = new URLSearchParams(location.search)
        setSaisie({ ...nouvelle(await facturesService.getAll()), client_nom: p.get('client') || '', client_email: p.get('email') || '' })
      } catch { setErreur(true) }
      return
    }
    const { data, error } = await createClient().from('factures').select('*').eq('id', id).maybeSingle()
    setErreur(!!error); setF((data as Facture) ?? null)
  }, [id, neuve])
  useEffect(() => { charger() }, [charger])

  if (erreur) return <><Tete titre="Facture" retour={RETOUR} /><Erreur quoi="Les factures" onRetry={charger} /></>
  if (saisie) return <><Tete titre={neuve ? 'Créer une facture' : `Modifier ${saisie.numero}`} retour={neuve ? RETOUR : undefined} /><Formulaire depart={saisie} onAnnuler={() => neuve ? router.push('/cms/factures') : setSaisie(null)}
    onEnregistrer={async s => {
      if (neuve) { const r = await facturesService.create(s); toast.success('Facture enregistrée en brouillon.'); setSaisie(null); router.replace(`/cms/factures/${r.id}`) }
      else { setF(await facturesService.update(id, s)); setSaisie(null); toast.success('Facture enregistrée.') }
    }} /></>
  if (!f) return <><Tete titre="Facture" retour={RETOUR} />{f === undefined ? <Chargement /> : <Vide titre="Cette facture n’existe plus." action={<Btn v="contour" href="/cms/factures">Voir les factures</Btn>} />}</>

  const statut = async (s: Facture['statut']) => { try { setF(await facturesService.update(f.id, { statut: s })); toast.success(`Facture : ${ETATS_FACTURE[s].toLowerCase()}.`) } catch (e) { toast.error(message(e)) } }
  const envoyer = async () => {
    if (!f.client_email) { toast.error('Ajoutez l’email du client avant l’envoi.'); return }
    if (!(await confirmer({ titre: `Envoyer la facture ${f.numero} ?`, texte: `À ${f.client_email}, pour ${euro(f.montant_ttc)}.`, action: 'Envoyer' }))) return
    setOccupe(true)
    try {
      const r = await fetch('/api/cms/facture-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: f.id }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d.success) throw new Error(d.error || 'La facture n’est pas partie. Son statut n’a pas changé.')
      toast.success(`Facture envoyée à ${f.client_email}.`); await charger()
    } catch (e) { toast.error(message(e)) } finally { setOccupe(false) }
  }
  const supprimer = async () => {
    if (!(await confirmer({ titre: `Supprimer la facture ${f.numero} ?`, texte: 'Elle sera effacée définitivement. Une facture déjà envoyée se conserve : passez-la plutôt en « Annulée ».', action: 'Supprimer', danger: true }))) return
    try { await facturesService.delete(f.id); toast.success('Facture supprimée.'); router.replace('/cms/factures') } catch (e) { toast.error(message(e)) }
  }
  const pdf = async () => { try { await (await import('@/lib/facture-pdf-pro')).genererFacturePdfPro(f) } catch (e) { toast.error(message(e)) } }
  const attend = f.statut === 'envoyee' || f.statut === 'en_retard'

  return (
    <>
      <Tete titre={euro(f.montant_ttc)} retour={RETOUR} actions={<>
        {attend ? <Btn onClick={() => statut('payee')}>Marquer comme payée</Btn> : f.statut === 'brouillon' && <Btn disabled={occupe} onClick={envoyer}>{occupe ? 'Envoi…' : 'Envoyer au client'}</Btn>}
        {attend && <Btn v="contour" disabled={occupe} onClick={envoyer}>{occupe ? 'Envoi…' : 'Renvoyer'}</Btn>}
        <Btn v={attend || f.statut === 'brouillon' ? 'texte' : 'encre'} onClick={pdf}>Télécharger le PDF</Btn>
      </>}>Facture {f.numero}, {f.client_nom}</Tete>
      <div className="bo-rang" style={{ marginBottom: 32 }}>
        <select className="bo-in" style={{ width: 170 }} aria-label="Statut de la facture" value={f.statut} onChange={e => statut(e.target.value as Facture['statut'])}>{Object.entries(ETATS_FACTURE).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        {enRetard(f) && f.date_echeance && <Etat du>À relancer, échéance le {jour(f.date_echeance)}</Etat>}
      </div>
      <div className="bo-fiche">
        <div style={{ minWidth: 0 }}>
          <h2 style={{ marginBottom: 14 }}>Détail</h2>
          <div style={{ borderTop: '1px solid var(--cms-border)' }}>
            {f.lignes.map((l, i) => <div className="bo-total" key={i} style={{ fontWeight: 400, fontSize: 16, borderBottom: '1px solid var(--cms-border)' }}><span>{l.description || 'Sans description'}{l.quantite !== 1 && <span className="bo-note"> ({l.quantite} × {euro(l.prix_unitaire)})</span>}</span><span>{euro(l.quantite * l.prix_unitaire)}</span></div>)}
            {f.remise > 0 && <div className="bo-total"><span>Remise</span><span>{f.remise} %</span></div>}
            {f.tva_taux > 0 && <><div className="bo-total"><span>Total HT</span><span>{euro(f.montant_ht)}</span></div><div className="bo-total"><span>TVA {f.tva_taux} %</span><span>{euro(f.montant_tva)}</span></div></>}
            <div className="bo-total"><span>{f.tva_taux > 0 ? 'Total TTC' : 'Total'}</span><span>{euro(f.montant_ttc)}</span></div>
          </div>
          {f.notes && <p className="bo-message" style={{ fontSize: 16, marginTop: 20 }}>{f.notes}</p>}
          <div className="bo-rang" style={{ marginTop: 28 }}><Btn v="contour" onClick={() => { const { id: _i, created_at: _c, updated_at: _u, ...s } = f; void _i; void _c; void _u; setSaisie(s) }}>Modifier</Btn><Btn v="texte" onClick={supprimer}>Supprimer</Btn></div>
        </div>
        <aside className="bo-cote"><section><h2>Client</h2><Infos items={[['Nom', f.client_nom], ['Email', f.client_email && <a href={`mailto:${f.client_email}`}>{f.client_email}</a>], ['Adresse', f.client_adresse], ['SIRET', f.client_siret]]} /></section>
          <section><h2>Dates</h2><Infos items={[['Émise le', jour(f.date_emission)], ['À payer avant le', jour(f.date_echeance)], ['Paiement en ligne', f.stripe_payment_link && <a href={f.stripe_payment_link} target="_blank" rel="noopener noreferrer">Ouvrir le lien</a>]]} /></section></aside>
      </div>
    </>
  )
}

function Formulaire({ depart, onEnregistrer, onAnnuler }: { depart: FactureSaisie; onEnregistrer: (s: FactureSaisie) => Promise<void>; onAnnuler: () => void }) {
  const [s, setS] = useState(depart)
  const [err, setErr] = useState<Record<string, string>>({})
  const [occupe, setOccupe] = useState(false)
  const poser = (p: Partial<FactureSaisie>) => setS(x => { const n = { ...x, ...p }; return { ...n, ...totaux(n.lignes, n.remise, n.tva_taux) } })
  const ligne = (i: number, p: Partial<FactureLigne>) => poser({ lignes: s.lignes.map((l, j) => j === i ? { ...l, ...p } : l) })
  const champ = (k: 'numero' | 'client_nom' | 'client_email' | 'client_adresse' | 'client_siret' | 'date_emission' | 'date_echeance' | 'stripe_payment_link' | 'notes') => ({ className: 'bo-in', value: s[k] || '', 'aria-invalid': !!err[k] || undefined, onChange: (e: { target: { value: string } }) => { poser({ [k]: e.target.value }); setErr(x => ({ ...x, [k]: '' })) } })
  const envoyer = async (ev: React.FormEvent) => {
    ev.preventDefault()
    const e: Record<string, string> = {}
    if (!s.client_nom.trim()) e.client_nom = 'Indiquez le nom du client.'
    if (!s.numero.trim()) e.numero = 'Le numéro est obligatoire.'
    if (s.client_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s.client_email)) e.client_email = 'Cette adresse n’est pas complète.'
    if (s.date_echeance && s.date_echeance < s.date_emission) e.date_echeance = 'L’échéance précède la date d’émission.'
    if (!s.lignes.some(l => l.description.trim())) e.lignes = 'Décrivez au moins une prestation.'
    setErr(e); if (Object.keys(e).length) return
    setOccupe(true)
    try { await onEnregistrer({ ...s, date_echeance: s.date_echeance || undefined }) } catch (x) { toast.error(message(x)); setOccupe(false) }
  }
  return (
    <form onSubmit={envoyer} noValidate style={{ maxWidth: 820 }}>
      <div className="bo-form">
        <Champ label="Client" erreur={err.client_nom}><input {...champ('client_nom')} /></Champ>
        <Champ label="Email du client" erreur={err.client_email}><input type="email" {...champ('client_email')} /></Champ>
        <Champ label="Adresse"><input {...champ('client_adresse')} /></Champ>
        <Champ label="SIRET"><input inputMode="numeric" {...champ('client_siret')} /></Champ>
        <Champ label="Numéro" erreur={err.numero}><input {...champ('numero')} /></Champ>
        <Champ label="Émise le"><input type="date" {...champ('date_emission')} /></Champ>
        <Champ label="À payer avant le" erreur={err.date_echeance}><input type="date" {...champ('date_echeance')} /></Champ>
      </div>
      <section className="bo-section">
        <h2>Prestations</h2>
        <div className="bo-lignes-f bo-seul-grand bo-note" aria-hidden><span>Description</span><span>Quantité</span><span>Prix unitaire</span></div>
        {s.lignes.map((l, i) => (
          <div className="bo-lignes-f" key={i}>
            <input className="bo-in" aria-label={`Description ${i + 1}`} placeholder="Description" value={l.description} onChange={e => { ligne(i, { description: e.target.value }); setErr(x => ({ ...x, lignes: '' })) }} />
            <input className="bo-in" type="number" min={0} step="any" aria-label={`Quantité ${i + 1}`} value={l.quantite} onChange={e => ligne(i, { quantite: Number(e.target.value) })} />
            <input className="bo-in" type="number" step="any" aria-label={`Prix unitaire ${i + 1}, en euros`} value={l.prix_unitaire} onChange={e => ligne(i, { prix_unitaire: Number(e.target.value) })} />
            {s.lignes.length > 1 && <Btn v="texte" onClick={() => poser({ lignes: s.lignes.filter((_, j) => j !== i) })}>Retirer</Btn>}
          </div>
        ))}
        {err.lignes && <p role="alert" style={{ color: 'var(--cms-danger-fg)', marginTop: 8, fontSize: 14 }}>{err.lignes}</p>}
        <Btn v="contour" className="ajout" onClick={() => poser({ lignes: [...s.lignes, { description: '', quantite: 1, prix_unitaire: 0 }] })}>Ajouter une ligne</Btn>
      </section>
      <section className="bo-section bo-form">
        <Champ label="Remise, en %"><input className="bo-in" type="number" min={0} max={100} value={s.remise} onChange={e => poser({ remise: Number(e.target.value) })} /></Champ>
        <Champ label="TVA, en %" aide={s.tva_taux === 0 ? 'TVA non applicable, art. 293 B du CGI.' : undefined}><input className="bo-in" type="number" min={0} max={20} step="any" value={s.tva_taux} onChange={e => poser({ tva_taux: Number(e.target.value) })} /></Champ>
        <Champ label="Lien de paiement Stripe" aide="Facultatif. Il s’affiche dans le PDF et dans l’email." large><input type="url" {...champ('stripe_payment_link')} /></Champ>
        <Champ label="Note sur la facture" large><textarea rows={3} {...champ('notes')} /></Champ>
        <div className="large">{s.tva_taux > 0 && <><div className="bo-total" style={{ fontWeight: 400, fontSize: 16 }}><span>Total HT</span><span>{euro(s.montant_ht)}</span></div><div className="bo-total" style={{ fontWeight: 400, fontSize: 16 }}><span>TVA</span><span>{euro(s.montant_tva)}</span></div></>}<div className="bo-total"><span>{s.tva_taux > 0 ? 'Total TTC' : 'Total'}</span><span>{euro(s.montant_ttc)}</span></div></div>
        <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" onClick={onAnnuler}>Annuler</Btn></div>
      </section>
    </form>
  )
}
