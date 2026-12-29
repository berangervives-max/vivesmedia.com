'use client'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { commandesService, devisService, facturesService, leadsService, proposalsService } from '@/services/supabase.service'
import type { Commande, Devis, Facture, Lead, Proposal } from '@/types'
import { enClair, normTel } from '@/components/cms/contact'
import { enRetard } from '@/components/cms/facture'
import { Btn, Chargement, Chiffres, Erreur, Etat, Ligne, Tete, Vide, euro, ilYA, jour, pluriel } from '@/components/cms/ui'

type Rdv = { id: string; title: string; start: string; allDay: boolean; location?: string; hangoutLink?: string }
type Envoi = { id: string; prospectId: string; nom?: string; entreprise?: string; when: string; statut: string; statutReel?: string | null }
type Action = { id: string; nom: string; entreprise?: string; prochaine_action?: string; prochaine_action_le: string }
type Tache = { id: string; titre: ReactNode; sous: ReactNode; etat: string; du?: boolean; href: string; fin: string }

const debutMois = (recul: number) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() - recul, 1) }
const dansMois = (iso: string, recul: number) => { const d = new Date(iso); return d >= debutMois(recul) && d < debutMois(recul - 1) }
const estAujourdhui = (iso: string) => new Date(iso).toDateString() === new Date().toDateString()
const heure = (iso: string) => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
const json = <T,>(url: string, defaut: T) => fetch(url).then(r => (r.ok ? r.json() : defaut)).catch(() => defaut) as Promise<T>

export default function AujourdhuiPage() {
  const [base, setBase] = useState<{ devis: Devis[]; factures: Facture[]; commandes: Commande[]; leads: Lead[]; props: Proposal[]; actions: Action[]; actifs: number } | null>(null)
  const [erreur, setErreur] = useState(false)
  const [rdv, setRdv] = useState<Rdv[]>([])
  const [envois, setEnvois] = useState<Envoi[]>([])

  const charger = useCallback(() => {
    const sb = createClient()
    // Limite locale, pas UTC : une action du jour doit apparaître dès minuit en France.
    const d = new Date(); const ce = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    Promise.all([
      devisService.getAll(), facturesService.getAll(), commandesService.getAll(),
      leadsService.getAll().catch(() => [] as Lead[]), proposalsService.getAll().catch(() => [] as Proposal[]),
      // Ces colonnes n'existent qu'une fois la prospection installée : sans elles, liste vide.
      Promise.resolve(sb.from('site_clients').select('id,nom,entreprise,prochaine_action,prochaine_action_le').lte('prochaine_action_le', ce).order('prochaine_action_le').limit(20)).then(r => (r.data ?? []) as Action[], () => []),
      Promise.resolve(sb.from('site_clients').select('id', { count: 'exact', head: true }).eq('statut', 'actif')).then(r => r.count ?? 0, () => 0),
    ]).then(([devis, factures, commandes, leads, props, actions, actifs]) => { setBase({ devis, factures, commandes, leads, props, actions, actifs }); setErreur(false) }).catch(() => setErreur(true))
    json<{ events?: Rdv[] }>('/api/cms/agenda', {}).then(r => setRdv((r.events ?? []).filter(e => estAujourdhui(e.start))))
    json<{ items?: Envoi[] }>('/api/cms/scheduled', {}).then(r => setEnvois((r.items ?? []).filter(i => estAujourdhui(i.when) && (i.statutReel ? i.statutReel === 'scheduled' : i.statut === 'programmé'))))
  }, [])
  useEffect(() => { charger() }, [charger])

  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  if (erreur) return <><Tete titre="Aujourd’hui" /><Erreur onRetry={charger} /></>
  if (!base) return <><Tete titre="Aujourd’hui" /><Chargement /></>

  const { devis, factures, commandes, leads, props, actions, actifs } = base
  // La demande qui attend depuis le plus longtemps passe en tête, avec son message.
  const demandes = devis.filter(d => d.statut === 'nouveau').sort((a, b) => a.created_at.localeCompare(b.created_at))
  const une = demandes[0]
  const taches: Tache[] = [
    ...demandes.slice(1).map(d => ({ id: `d${d.id}`, titre: d.nom, sous: `${d.service || 'Demande de devis'}, reçue ${ilYA(d.created_at)}`, etat: 'Attend une réponse', du: true, href: `/cms/devis/${d.id}`, fin: 'Répondre' })),
    ...leads.filter(l => l.statut === 'nouveau').slice(0, 5).map(l => ({ id: `l${l.id}`, titre: l.email, sous: `Email laissé sur le site ${ilYA(l.created_at)}`, etat: 'À contacter', du: true, href: '/cms/leads', fin: 'Voir' })),
    ...rdv.map(e => ({ id: `r${e.id}`, titre: e.title, sous: e.location || 'Rendez-vous', etat: e.allDay ? 'Journée' : heure(e.start), href: '/cms/agenda', fin: 'Voir' })),
    ...actions.map(a => ({ id: `a${a.id}`, titre: a.entreprise || a.nom, sous: a.prochaine_action || 'À recontacter', etat: estAujourdhui(a.prochaine_action_le) ? 'Prévu aujourd’hui' : `Prévu le ${jour(a.prochaine_action_le, false)}`, href: `/cms/clients/${a.id}`, fin: 'Ouvrir' })),
    ...factures.filter(enRetard).map(f => ({ id: `f${f.id}`, titre: `${f.client_nom}, ${euro(f.montant_ttc)}`, sous: `Facture ${f.numero}, échéance ${f.date_echeance ? `le ${jour(f.date_echeance, false)}` : 'dépassée'}`, etat: 'En retard', href: `/cms/factures/${f.id}`, fin: 'Relancer' })),
    ...props.filter(p => p.statut === 'a_valider').map(p => ({ id: `p${p.id}`, titre: p.titre || 'Proposition', sous: 'Proposition à relire', etat: 'À valider', href: '/cms/validation', fin: 'Relire' })),
    ...envois.map(e => ({ id: `e${e.id}`, titre: e.entreprise || e.nom || 'Contact', sous: 'Email programmé', etat: `Part à ${heure(e.when)}`, href: '/cms/programmes', fin: 'Voir' })),
  ]

  const payees = factures.filter(f => f.statut === 'payee')
  const cmd = commandes.filter(c => c.statut === 'paye')
  const encaisse = (r: number) => payees.filter(f => dansMois(f.created_at, r)).reduce((s, f) => s + Number(f.montant_ttc), 0) + cmd.filter(c => dansMois(c.created_at, r)).reduce((s, c) => s + Number(c.montant), 0)
  const attente = factures.filter(f => f.statut === 'envoyee' || f.statut === 'en_retard').reduce((s, f) => s + Number(f.montant_ttc), 0)
  const mois = [5, 4, 3, 2, 1, 0].map(r => ({ l: debutMois(r).toLocaleDateString('fr-FR', { month: 'short' }), v: encaisse(r) }))
  const max = Math.max(...mois.map(m => m.v), 1)
  const mouvements = [
    ...devis.map(d => ({ id: `d${d.id}`, t: d.nom, s: 'Demande de devis', le: d.created_at, href: `/cms/devis/${d.id}` })),
    ...payees.map(f => ({ id: `f${f.id}`, t: f.client_nom, s: `Facture ${f.numero}, ${euro(f.montant_ttc)}`, le: f.created_at, href: `/cms/factures/${f.id}` })),
    ...cmd.map(c => ({ id: `c${c.id}`, t: c.client_nom || c.client_email || 'Client', s: `Paiement en ligne, ${euro(c.montant)}`, le: c.created_at, href: '/cms/commandes' })),
  ].sort((a, b) => b.le.localeCompare(a.le)).slice(0, 6)
  const dus = taches.filter(t => t.du).length + (une ? 1 : 0)

  return (
    <>
      <Tete titre="Aujourd’hui" actions={<><Btn href="/cms/clients/nouveau">Ajouter un contact</Btn><Btn v="contour" href="/cms/factures/nouvelle">Créer une facture</Btn></>}>
        {date[0].toUpperCase() + date.slice(1)}. {dus ? `${pluriel(dus, 'personne')} ${dus > 1 ? 'attendent' : 'attend'} votre réponse.` : 'Personne n’attend de réponse.'}
      </Tete>
      {une && (
        <section className="bo-une">
          <div>
            <Etat du>Attend une réponse, reçue {ilYA(une.created_at)}</Etat>
            <h2>{une.nom}</h2>
            <p className="bo-une-objet">{[une.service, enClair(une.budget)].filter(Boolean).join(', ')}</p>
            <div className="bo-rang"><Btn href={`/cms/devis/${une.id}`}>Lire et répondre</Btn>{une.telephone && <Btn v="contour" href={`tel:${normTel(une.telephone)}`}>Appeler</Btn>}</div>
          </div>
          {une.message && <blockquote>{une.message}</blockquote>}
        </section>
      )}
      {taches.length ? <div className="bo-liste">{taches.map(t => <Ligne key={t.id} href={t.href} titre={t.titre} sous={t.sous} etat={<Etat du={t.du}>{t.etat}</Etat>} fin={<Link href={t.href} tabIndex={-1} aria-hidden>{t.fin}</Link>} />)}</div>
        : une ? null : <Vide titre="Rien à faire aujourd’hui.">Les nouvelles demandes, les rendez-vous et les factures en retard s’affichent ici.</Vide>}

      <section className="bo-section">
        <h2>Ce mois-ci</h2>
        <Chiffres items={[
          { v: euro(encaisse(0)), l: 'Encaissé' }, { v: euro(attente), l: 'En attente de paiement' },
          { v: devis.filter(d => dansMois(d.created_at, 0)).length, l: 'Demandes de devis' }, { v: actifs, l: 'Clients actifs' },
        ]} />
      </section>
      <div className="bo-duo">
        <section>
          <h2>Encaissé sur six mois</h2>
          <div className="bo-barres" role="img" aria-label={mois.map(m => `${m.l} : ${euro(m.v)}`).join(', ')}>
            {mois.map((m, i) => <div key={i}><b>{m.v ? euro(Math.round(m.v)) : ''}</b><i style={{ height: `${(m.v / max) * 72}%` }} /><span>{m.l}</span></div>)}
          </div>
        </section>
        <section>
          <h2>Derniers mouvements</h2>
          {mouvements.length ? <ul className="bo-mvt">{mouvements.map(m => <li key={m.id}><Link href={m.href}><strong>{m.t}</strong><span>{m.s}</span></Link><time dateTime={m.le}>{jour(m.le, false)}</time></li>)}</ul> : <p className="bo-note">Aucun mouvement pour l’instant.</p>}
        </section>
      </div>
    </>
  )
}
