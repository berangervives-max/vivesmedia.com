'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { crmService, clientsService, type ClientDossier as Dossier } from '@/services/supabase.service'
import type { Client } from '@/types'
import ContactForm from './ContactForm'
import { POTENTIEL, POUR, STATUTS, colonnes, enClair, estMobile, lire, modeleAnalyse, modeles, normTel, notesLisibles, smsPropose, telLisible, type Contact, type Modele } from './contact'
import { Btn, Champ, Chargement, Etat, Infos, Ligne, Onglets, Tete, Vide, confirmer, euro, ilYA, jour, message, pluriel, quand, toast, versChamp, versIso } from './ui'

type Onglet = 'infos' | 'email' | 'sms' | 'suivi' | 'dossier' | 'notes'
type Act = { id: string; type: string; payload: { subject?: string; link?: string; note?: string; at?: string; scheduled?: boolean } | null; created_at: string }
type Audit = { ok?: boolean; unreachable?: boolean; error?: string; audit?: { score: number; responseMs: number; builder?: string; viewport?: boolean; isHttps?: boolean }; findings?: { level: 'ok' | 'warn' | 'bad'; label: string }[]; emailLines?: string[] }

export const ACTES: Record<string, string> = { prospect_email: 'Email envoyé', email_open: 'Email ouvert', email_click: 'Lien cliqué', email_bounce: 'Email refusé', prospect_call: 'Appel', prospect_sms: 'SMS envoyé', prospect_whatsapp: 'WhatsApp' }
const DEVIS: Record<string, string> = { nouveau: 'Nouvelle demande', contacte: 'Contacté', en_cours: 'En cours', accepte: 'Accepté', refuse: 'Refusé' }
const FACT: Record<string, string> = { brouillon: 'Brouillon', envoyee: 'Envoyée', payee: 'Payée', en_retard: 'En retard', annulee: 'Annulée' }
const PAIE: Record<string, string> = { en_attente: 'En attente', paye: 'Payé', rembourse: 'Remboursé', annule: 'Annulé' }
const poster = async (url: string, body: unknown) => {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error || 'L’envoi n’a pas abouti.')
  return d
}

export default function ClientDossier({ client: c, onChange, recharger }: { client: Contact; onChange: (c: Contact) => void; recharger: () => Promise<void> }) {
  const router = useRouter()
  const i = useMemo(() => lire(c), [c])
  const [onglet, setOnglet] = useState<Onglet>('email')
  const [modifier, setModifier] = useState(false)
  const [dossier, setDossier] = useState<Dossier | null>(null)
  const [actes, setActes] = useState<Act[] | null>(null)

  useEffect(() => {
    const p = new URLSearchParams(location.search)
    if (p.get('modifier')) setModifier(true)
    else if (!p.get('ecrire') && matchMedia('(max-width: 899px)').matches) setOnglet('infos')
  }, [])
  const chargerActes = useCallback(() => {
    const qs = new URLSearchParams({ pid: c.id }); if (c.email) qs.set('email', c.email)
    return fetch(`/api/cms/prospect-activity?${qs}`).then(r => r.json()).then(d => setActes(d.events || [])).catch(() => setActes([]))
  }, [c.id, c.email])
  useEffect(() => { chargerActes() }, [chargerActes])
  useEffect(() => { crmService.getDossier(c.email).then(setDossier).catch(() => setDossier({ devis: [], factures: [], commandes: [] })) }, [c.email])

  const maj = async (patch: Partial<Contact>) => { const r = await clientsService.update(c.id, patch as Partial<Client>); onChange(r as Contact) }
  // Relit les notes juste avant d'écrire : un envoi programmé vient d'y ajouter son repère.
  const tracer = async (canal: 'EMAIL' | 'SMS', dest?: string) => {
    const { createClient } = await import('@/lib/supabase')
    const { data } = await createClient().from('site_clients').select('notes').eq('id', c.id).single()
    await maj({ notes: `${data?.notes || ''} · ${canal} ENVOYÉ le ${new Date().toLocaleDateString('fr-FR')}`, ...(dest && !c.email ? { email: dest } : {}), ...(colonnes(c) ? { dernier_contact_le: new Date().toISOString() } : {}) })
  }
  const statut = async (s: Client['statut']) => { try { await maj({ statut: s }); toast.success(`Statut : ${STATUTS[s]}.`) } catch (e) { toast.error(message(e)) } }
  const supprimer = async () => {
    if (!(await confirmer({ titre: `Supprimer ${i.entreprise} ?`, texte: 'La fiche et ses notes seront effacées définitivement.', action: 'Supprimer', danger: true }))) return
    try { await clientsService.delete(c.id); toast.success('Fiche supprimée.'); router.replace('/cms/clients') } catch (e) { toast.error(message(e)) }
  }
  const noter = (kind: 'call' | 'sms' | 'whatsapp') => { poster('/api/cms/prospect-activity', { clientId: c.id, email: c.email || null, phone: i.mobile || i.fixe || null, kind }).then(chargerActes).catch(() => {}) }

  if (modifier) return (
    <>
      <Tete titre={`Modifier ${i.entreprise}`} />
      <ContactForm contact={c} onFini={r => { onChange(r); setModifier(false); router.replace(`/cms/clients/${c.id}`) }} onAnnuler={() => setModifier(false)} />
      <div className="bo-section"><Btn v="danger" onClick={supprimer}>Supprimer la fiche</Btn></div>
    </>
  )

  const tel = i.mobile || i.fixe
  const nb = dossier ? dossier.devis.length + dossier.factures.length + dossier.commandes.length : undefined
  const recherche = encodeURIComponent(`${i.entreprise} ${i.ville}`)
  const du = !!c.prochaine_action_le && c.prochaine_action_le.slice(0, 10) <= new Date().toISOString().slice(0, 10)
  const cote = (
    <>
      <section>
        <h2>Coordonnées</h2>
        <Infos items={[
          ['Email', c.email && <a href={`mailto:${c.email}`}>{c.email}</a>],
          ['Mobile', i.mobile && <a href={`tel:${normTel(i.mobile)}`}>{telLisible(i.mobile)}</a>],
          ['Téléphone fixe', i.fixe && <a href={`tel:${normTel(i.fixe)}`}>{telLisible(i.fixe)}</a>],
          ['Site', i.site ? <a href={i.site} target="_blank" rel="noopener noreferrer">{i.site.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a> : i.sansSite && 'Aucun site trouvé'],
          ['Ville', [i.cp, i.ville].filter(Boolean).join(' ')],
        ]} />
        {(!c.email || !tel) && <p className="bo-note" style={{ marginTop: 12 }}>Chercher ce qui manque : <a href={`https://www.google.com/search?q=${recherche}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>Google</a>, <a href={`https://www.google.com/maps/search/${recherche}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>Maps</a>, <a href={`https://www.pagesjaunes.fr/annuaire/chercherlespros?quoiqui=${encodeURIComponent(i.entreprise)}&ou=${encodeURIComponent(i.ville || 'Vaucluse')}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>Pages Jaunes</a></p>}
      </section>
      <section>
        <h2>Entreprise</h2>
        <Infos items={[
          ['Dirigeant', i.dirigeant], ['Contact', c.nom !== c.entreprise && c.nom !== i.entreprise && c.nom.toLowerCase() !== (c.entreprise || c.nom).toLowerCase() ? [c.nom, c.fonction].filter(Boolean).join(', ') : c.fonction],
          ['Activité', i.activite], ['Création', i.creation], ['Effectif', i.effectif], ['Chiffre d’affaires', i.ca && `${i.ca} € en ${i.caAn}`],
          ['SIREN', i.siren && <a href={`https://annuaire-entreprises.data.gouv.fr/entreprise/${i.siren}`} target="_blank" rel="noopener noreferrer">{i.siren}</a>],
        ]} />
      </section>
      <section>
        <h2>Prospection</h2>
        <Infos items={[
          ['Potentiel', POTENTIEL[i.potentiel]], ['Contacté pour', c.contacte_pour && POUR[c.contacte_pour]], ['Origine', c.origine],
          ['Dernier contact', i.dernier && jour(i.dernier)], ['Dans la base depuis', jour(c.created_at)],
        ]} />
      </section>
    </>
  )

  return (
    <>
      <Tete titre={i.entreprise} retour={{ href: '/cms/clients', label: 'Contacts' }} actions={<>
        {tel && <Btn href={`tel:${normTel(tel)}`} onClick={() => noter('call')}>Appeler</Btn>}
        {tel && <Btn v="contour" externe href={`https://wa.me/33${normTel(tel).replace(/^0/, '')}?text=${encodeURIComponent(smsPropose(c))}`}><span onClick={() => noter('whatsapp')}>WhatsApp</span></Btn>}
        <Btn v={tel ? 'texte' : 'encre'} onClick={() => setModifier(true)}>{c.email || tel ? 'Modifier' : 'Compléter la fiche'}</Btn>
      </>}>{[c.secteur && c.secteur[0].toUpperCase() + c.secteur.slice(1), i.ville].filter(Boolean).join(', ') || 'Métier et ville à compléter'}</Tete>

      <div className="bo-rang" style={{ marginBottom: 28 }}>
        <select className="bo-in" style={{ width: 170 }} aria-label="Statut du contact" value={c.statut} onChange={e => statut(e.target.value as Client['statut'])}>{Object.entries(STATUTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        {c.prochaine_action && <Etat du={du}>{c.prochaine_action}{c.prochaine_action_le && `, ${jour(c.prochaine_action_le, false)}`}</Etat>}
        {!c.prochaine_action && <Etat>{i.contacte ? (i.dernier ? `Dernier contact ${ilYA(i.dernier)}` : 'Déjà contacté') : 'Pas encore contacté'}</Etat>}
      </div>

      <div className="bo-fiche">
        <div style={{ minWidth: 0 }}>
          <Onglets label="Parties de la fiche" value={onglet} onChange={setOnglet} items={[
            { k: 'infos', l: 'Infos', mobile: true }, { k: 'email', l: 'Email' }, ...(tel ? [{ k: 'sms' as const, l: 'SMS' }] : []),
            { k: 'suivi', l: 'Suivi', n: actes?.length }, { k: 'dossier', l: 'Devis et factures', n: nb }, { k: 'notes', l: 'Notes' },
          ]} />
          <div className="bo-corps">
            {onglet === 'infos' && <div className="bo-cote">{cote}</div>}
            <div hidden={onglet !== 'email'}><Email c={c} site={i.site} audite={i.audit} onEnvoye={async (dest, prog) => { if (prog) await recharger(); else await tracer('EMAIL', dest); chargerActes() }} onNotes={n => maj({ notes: n })} /></div>
            {onglet === 'sms' && <Sms c={c} tel={tel} onEnvoye={async () => { await tracer('SMS'); chargerActes() }} noter={() => noter('sms')} />}
            {onglet === 'suivi' && (!actes ? <Chargement /> : !actes.length ? <Vide titre="Aucun échange pour le moment.">Les emails, leur ouverture, les appels et les SMS s’affichent ici.</Vide> : (
              <div className="bo-liste">{actes.map(a => { const d = a.payload?.at || a.created_at; return <Ligne key={a.id} titre={a.payload?.scheduled && new Date(d) > new Date() ? 'Email programmé' : ACTES[a.type] || 'Action'} sous={a.payload?.subject || a.payload?.link || a.payload?.note} etat={<Etat>{quand(d)}</Etat>} /> })}</div>
            ))}
            {onglet === 'dossier' && (!dossier ? <Chargement /> : !nb ? <Vide titre="Aucun devis ni facture.">Ils sont rattachés à la fiche par l’adresse email.</Vide> : (
              <div className="bo-liste">
                {dossier.devis.map(d => <Ligne key={d.id} href={`/cms/devis/${d.id}`} titre={enClair(d.service) || 'Demande de devis'} sous={`Demande reçue le ${jour(d.created_at)}`} etat={<Etat du={d.statut === 'nouveau'}>{DEVIS[d.statut]}</Etat>} />)}
                {dossier.factures.map(f => <Ligne key={f.id} href={`/cms/factures/${f.id}`} titre={`Facture ${f.numero}, ${euro(f.montant_ttc)}`} sous={jour(f.date_emission)} etat={<Etat du={f.statut === 'en_retard'}>{FACT[f.statut]}</Etat>} />)}
                {dossier.commandes.map(o => <Ligne key={o.id} titre={`${o.service || 'Paiement'}, ${euro(o.montant)}`} sous={jour(o.created_at)} etat={<Etat>{PAIE[o.statut]}</Etat>} />)}
              </div>
            ))}
            {onglet === 'notes' && <Notes c={c} onSave={n => maj({ notes: n })} />}
          </div>
        </div>
        <aside className="bo-cote bo-seul-grand">{cote}</aside>
      </div>
    </>
  )
}

function Email({ c, site, audite, onEnvoye, onNotes }: { c: Contact; site: string; audite: string; onEnvoye: (dest: string, programme: boolean) => Promise<void>; onNotes: (n: string) => Promise<void> }) {
  const base = useMemo(() => modeles(c), [c])
  const [tous, setTous] = useState<Modele[]>(base)
  const [k, setK] = useState(base[0].k)
  const [dest, setDest] = useState(c.email || '')
  const [objet, setObjet] = useState(base[0].objet)
  const [corps, setCorps] = useState(base[0].corps)
  const [quandEnvoyer, setQuand] = useState('')
  const [occupe, setOccupe] = useState('')
  const [fait, setFait] = useState('')
  const [err, setErr] = useState('')
  const [audit, setAudit] = useState<Audit | null>(null)
  useEffect(() => { setDest(d => d || c.email || '') }, [c.email])

  const [jourEnvoi, setJourEnvoi] = useState('')
  const prendre = (m: Modele) => { setK(m.k); setObjet(m.objet); setCorps(m.corps); setFait('') }
  const envoyer = async (programme: boolean) => {
    const to = dest.trim()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) { setErr('Indiquez une adresse complète.'); return }
    if (!objet.trim() || !corps.trim()) { toast.error('L’objet et le message sont nécessaires.'); return }
    if (programme && !(new Date(quandEnvoyer).getTime() > Date.now() + 60000)) { toast.error('Choisissez une date à venir.'); return }
    if (!(await confirmer({ titre: programme ? 'Programmer cet email ?' : 'Envoyer cet email maintenant ?', texte: `À ${to}, depuis contact@vivesmedia.com${programme ? `, ${quand(versIso(quandEnvoyer))}` : ''}. Objet : ${objet}`, action: programme ? 'Programmer' : 'Envoyer' }))) return
    setOccupe(programme ? 'prog' : 'envoi')
    try {
      await poster('/api/cms/prospect-email', { to, subject: objet, body: corps, kind: k, clientId: c.id, ...(programme ? { scheduledAt: versIso(quandEnvoyer) } : {}) })
      setFait(programme ? `Email programmé pour ${quand(versIso(quandEnvoyer))}.` : `Email envoyé à ${to}.`)
      toast.success(programme ? 'Email programmé.' : 'Email envoyé.')
      await onEnvoye(to, programme).catch(e => toast.error(`Email parti, mais la fiche n’a pas été mise à jour : ${message(e)}`))
    } catch (e) { toast.error(message(e)) } finally { setOccupe('') }
  }
  // Un prospect ne reçoit rien directement : l'email passe par l'écran Prospection, où il se valide.
  const prospect = c.statut === 'prospect'
  const preparer = async () => {
    if (!c.email || dest.trim().toLowerCase() !== c.email.trim().toLowerCase()) { setErr('Enregistrez d’abord cette adresse dans la fiche.'); return }
    if (!objet.trim() || !corps.trim() || !jourEnvoi) { toast.error('L’objet, le message et la date sont nécessaires.'); return }
    setOccupe('prog')
    try {
      const sb = createClient()
      const { data: deja, error: e1 } = await sb.from('prospection_envois').select('etape').eq('client_id', c.id)
      if (e1) throw e1
      const etapes = (deja || []).map(x => x.etape)
      if (etapes.includes('relance')) throw new Error('Un premier email et une relance existent déjà pour ce contact. Retrouvez-les dans Prospection.')
      const { error } = await sb.from('prospection_envois').insert({ client_id: c.id, etape: etapes.includes('premier') ? 'relance' : 'premier', destinataire: c.email.trim(), objet: objet.trim(), texte: corps.trim(), date_prevue: jourEnvoi })
      if (error) throw error
      setFait('Email prêt à valider.'); toast.success('Email ajouté à Prospection.')
    } catch (e) { toast.error(message(e)) } finally { setOccupe('') }
  }
  const analyser = async () => {
    setOccupe('audit'); setAudit(null)
    try {
      const a: Audit = await poster('/api/cms/site-audit', { url: site }); setAudit(a)
      if (a.ok && a.audit) await onNotes(`${c.notes || ''} · AUDIT ${new Date().toLocaleDateString('fr-FR')}: ${a.audit.score}/100 (${a.audit.builder || 'site'}, ${(a.audit.responseMs / 1000).toFixed(1)}s${a.audit.viewport ? '' : ', non responsive'}${a.audit.isHttps ? '' : ', sans HTTPS'})`)
    } catch (e) { setAudit({ error: message(e) }) } finally { setOccupe('') }
  }
  const reprendre = () => { const m = modeleAnalyse(c, audit?.emailLines || []); setTous([...base, m]); prendre(m) }
  const points = (audit?.findings || []).filter(f => f.level !== 'ok')

  return (
    <div className="bo-pile">
      {fait ? <div className="bo-encart" role="status"><strong>{fait}</strong><p className="bo-note" style={{ margin: '4px 0 12px' }}>{prospect ? <Link href="/cms/prospection" style={{ color: 'var(--cms-ink)', textDecoration: 'underline', textUnderlineOffset: 4 }}>Le relire et le valider</Link> : 'L’ouverture et les clics apparaîtront dans le suivi.'}</p><Btn v="texte" onClick={() => setFait('')}>Écrire un autre email</Btn></div> : <>
        <div className="bo-form" style={{ maxWidth: 'none' }}>
          <Champ label="Modèle"><select className="bo-in" value={k} onChange={e => prendre(tous.find(m => m.k === e.target.value)!)}>{tous.map(m => <option key={m.k} value={m.k}>{m.label}</option>)}</select></Champ>
          <Champ label="Destinataire" erreur={err} aide={!c.email ? 'L’adresse sera ajoutée à la fiche après l’envoi.' : undefined}><input type="email" className="bo-in" value={dest} aria-invalid={!!err || undefined} onChange={e => { setDest(e.target.value); setErr('') }} /></Champ>
          <Champ label="Objet" large><input className="bo-in" value={objet} onChange={e => setObjet(e.target.value)} /></Champ>
          <Champ label="Message" large><textarea className="bo-in" rows={13} value={corps} onChange={e => setCorps(e.target.value)} /></Champ>
        </div>
        {prospect ? <div className="bo-encart"><Champ label="Date d’envoi souhaitée" aide="Rien ne part avant votre validation dans Prospection."><input type="date" className="bo-in" value={jourEnvoi} onChange={e => setJourEnvoi(e.target.value)} /></Champ><div className="bo-rang" style={{ marginTop: 18 }}><Btn disabled={!!occupe} onClick={preparer}>{occupe === 'prog' ? 'Enregistrement…' : 'Préparer cet email'}</Btn></div></div> : <>
        <div className="bo-rang">
          <Btn disabled={!!occupe} onClick={() => envoyer(false)}>{occupe === 'envoi' ? 'Envoi…' : 'Envoyer'}</Btn>
          <Btn v="texte" onClick={() => { navigator.clipboard?.writeText(`${objet}\n\n${corps}`).then(() => toast.success('Email copié.')) }}>Copier</Btn>
          <Btn v="texte" href={`mailto:${dest.trim()}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`}>Ouvrir dans ma messagerie</Btn>
        </div>
        <div className="bo-encart">
          <Champ label="Ou choisir le jour et l’heure de l’envoi"><span style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><input type="datetime-local" className="bo-in" style={{ flex: '1 1 220px', width: 'auto' }} min={versChamp(new Date().toISOString())} value={quandEnvoyer} onChange={e => setQuand(e.target.value)} /><Btn v="contour" disabled={!quandEnvoyer || !!occupe} onClick={() => envoyer(true)}>{occupe === 'prog' ? 'Programmation…' : 'Programmer'}</Btn></span></Champ>
        </div>
        </>}
      </>}
      {site && <div style={{ borderTop: '1px solid var(--cms-border)', paddingTop: 24 }}>
        <h3>Analyse de leur site</h3>
        <p className="bo-note" style={{ margin: '4px 0 14px' }}>Vérifie la sécurité, la vitesse, l’affichage mobile et les informations lues par Google{audite ? `. Dernier résultat : ${audite}` : ''}.</p>
        {audit && (audit.error || audit.unreachable ? <p style={{ color: 'var(--cms-danger-fg)', marginBottom: 14 }}>{audit.error || 'Le site ne répond pas.'}</p> : <>
          <p style={{ fontWeight: 600 }}>{audit.audit?.score} sur 100, {points.length ? pluriel(points.length, 'point') + ' à revoir' : 'rien à signaler'}</p>
          <ul style={{ margin: '8px 0 18px', paddingLeft: 20, listStyle: 'disc' }}>{points.map(f => <li key={f.label} style={{ padding: '3px 0' }}>{f.label.replace(/ — | → /g, ', ')}</li>)}</ul>
        </>)}
        <div className="bo-rang">{!!audit?.emailLines?.length && !fait && <Btn v="contour" onClick={reprendre}>Écrire l’email avec ces points</Btn>}<Btn v={audit ? 'texte' : 'contour'} disabled={!!occupe} onClick={analyser}>{occupe === 'audit' ? 'Analyse…' : audit ? 'Relancer l’analyse' : 'Analyser le site'}</Btn></div>
      </div>}
    </div>
  )
}

function Sms({ c, tel, onEnvoye, noter }: { c: Contact; tel: string; onEnvoye: () => Promise<void>; noter: () => void }) {
  const [t, setT] = useState(() => smsPropose(c))
  const [occupe, setOccupe] = useState(false)
  const [fait, setFait] = useState(false)
  const envoyer = async () => {
    if (!(await confirmer({ titre: 'Envoyer ce SMS ?', texte: `Au ${telLisible(tel)}, signé « vivesmedia ». Coût : environ 0,05 € par SMS.`, action: 'Envoyer' }))) return
    setOccupe(true)
    try { await poster('/api/cms/prospect-sms', { to: tel, text: t, clientId: c.id }); setFait(true); toast.success('SMS envoyé.'); await onEnvoye() } catch (e) { toast.error(message(e)) } finally { setOccupe(false) }
  }
  return (
    <div className="bo-pile">
      <Champ label={`Message au ${telLisible(tel)}`} aide={`${pluriel(t.length, 'caractère')}, soit ${pluriel(Math.max(1, Math.ceil(t.length / 160)), 'SMS', 'SMS')}. Envoi possible de 8 h à 20 h, sauf le dimanche.`}><textarea className="bo-in" rows={5} maxLength={480} value={t} onChange={e => { setT(e.target.value); setFait(false) }} /></Champ>
      <div className="bo-rang">
        <Btn disabled={occupe || fait || !t.trim()} onClick={envoyer}>{fait ? 'SMS envoyé' : occupe ? 'Envoi…' : 'Envoyer le SMS'}</Btn>
        {estMobile(tel) && <Btn v="texte" href={`sms:${normTel(tel)}?body=${encodeURIComponent(t)}`} onClick={noter}>Envoyer depuis mon téléphone</Btn>}
      </div>
    </div>
  )
}

function Notes({ c, onSave }: { c: Contact; onSave: (n: string) => Promise<void> }) {
  const [t, setT] = useState('')
  const [occupe, setOccupe] = useState(false)
  const lues = notesLisibles(c.notes)
  const ajouter = async () => {
    setOccupe(true)
    try { await onSave(`${new Date().toLocaleDateString('fr-FR')} : ${t.trim()}\n${c.notes || ''}`); setT(''); toast.success('Note ajoutée.') } catch (e) { toast.error(message(e)) } finally { setOccupe(false) }
  }
  return (
    <div className="bo-pile">
      <Champ label="Ajouter une note"><textarea className="bo-in" rows={3} value={t} onChange={e => setT(e.target.value)} /></Champ>
      <Btn v="contour" disabled={!t.trim() || occupe} onClick={ajouter}>Ajouter la note</Btn>
      {lues && <div style={{ borderTop: '1px solid var(--cms-border)', paddingTop: 22 }}><p className="bo-message" style={{ fontSize: 16 }}>{lues}</p></div>}
    </div>
  )
}
