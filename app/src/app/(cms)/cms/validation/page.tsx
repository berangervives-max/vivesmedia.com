'use client'
import { useCallback, useEffect, useState } from 'react'
import { proposalsService } from '@/services/supabase.service'
import type { Proposal, ProposalType } from '@/types'
import VoiceInput from '@/components/cms/VoiceInput'
import { Btn, Champ, Chargement, Erreur, Etat, Ligne, Onglets, Tete, Vide, ilYA, message, pluriel, toast } from '@/components/cms/ui'

const TYPE: Record<ProposalType, string> = { post_social: 'Post pour les réseaux', email: 'Email', campagne: 'Campagne', visuel: 'Visuel', veille: 'Veille', autre: 'Action' }

/** Propositions préparées par les automatisations. Rien ne part sans une validation ici. */
export default function ValidationPage() {
  const [liste, setListe] = useState<Proposal[] | null>(null)
  const [erreur, setErreur] = useState<'' | 'table' | 'reseau'>('')
  const [vue, setVue] = useState<'a_valider' | 'traites'>('a_valider')
  const [occupe, setOccupe] = useState('')
  const [modif, setModif] = useState<{ id: string; texte: string } | null>(null)
  const charger = useCallback(() => proposalsService.getAll().then(l => { setListe(l); setErreur('') }).catch(e => setErreur(/proposals/.test(e?.message || '') ? 'table' : 'reseau')), [])
  useEffect(() => { charger() }, [charger])

  const agir = async (p: Proposal, champs: Partial<Proposal>, ok: string) => {
    setOccupe(p.id)
    try { await proposalsService.update(p.id, champs); setListe(l => l!.map(x => x.id === p.id ? { ...x, ...champs } : x)); setModif(null); toast.success(ok) }
    catch (e) { toast.error(message(e)) } finally { setOccupe('') }
  }
  const attente = (liste || []).filter(p => p.statut === 'a_valider')
  const traites = (liste || []).filter(p => p.statut !== 'a_valider')

  return (
    <>
      <Tete titre="À valider">{liste ? `${attente.length ? `${pluriel(attente.length, 'proposition')} à relire. ` : ''}Rien ne part sans votre accord.` : null}</Tete>
      {erreur === 'table' ? <Vide titre="Cet écran n’est pas encore installé.">La table des propositions manque dans la base. Le fichier supabase/proposals.sql du projet la crée.</Vide>
        : erreur ? <Erreur quoi="Les propositions" onRetry={charger} /> : !liste ? <Chargement /> : <>
          <Onglets label="Filtrer" value={vue} onChange={setVue} items={[{ k: 'a_valider', l: 'À valider', n: attente.length }, { k: 'traites', l: 'Traitées', n: traites.length }]} />
          {vue === 'a_valider' ? (attente.length ? attente.map(p => (
            <article key={p.id} className="bo-prop">
              <div className="bo-prop-texte">
                <p className="bo-note">{TYPE[p.type] || 'Proposition'}, {ilYA(p.created_at)}</p>
                <h2>{p.titre || 'Sans titre'}</h2>
                {p.contenu && <p className="bo-message">{p.contenu}</p>}
                {p.modif_demandee && modif?.id !== p.id && <p className="bo-encart"><strong>Modification demandée. </strong>{p.modif_demandee}</p>}
                {(p.recherche || p.ton || p.retombees) && <details className="bo-plus"><summary>Pourquoi cette proposition</summary>
                  {([['Recherche', p.recherche], ['Ton', p.ton], ['Effet attendu', p.retombees]] as const).filter(([, t]) => t).map(([l, t]) => <div key={l}><h3>{l}</h3><p>{t}</p></div>)}</details>}
                {modif?.id === p.id ? (
                  <div className="bo-pile">
                    <Champ label="Que faut-il changer ?"><textarea className="bo-in" rows={3} autoFocus value={modif.texte} onChange={e => setModif({ id: p.id, texte: e.target.value })} /></Champ>
                    <div className="bo-rang"><Btn disabled={!modif.texte.trim() || occupe === p.id} onClick={() => agir(p, { modif_demandee: modif.texte.trim() }, 'Demande enregistrée.')}>Enregistrer la demande</Btn><VoiceInput onResult={t => setModif({ id: p.id, texte: t })} /><Btn v="texte" onClick={() => setModif(null)}>Annuler</Btn></div>
                  </div>
                ) : (
                  <div className="bo-rang">
                    <Btn disabled={occupe === p.id} onClick={() => agir(p, { statut: 'valide' }, 'Proposition validée.')}>Valider</Btn>
                    <Btn v="contour" onClick={() => setModif({ id: p.id, texte: p.modif_demandee || '' })}>Demander un changement</Btn>
                    <Btn v="texte" disabled={occupe === p.id} onClick={() => agir(p, { statut: 'refuse' }, 'Proposition refusée.')}>Refuser</Btn>
                    {p.cible_url && <Btn v="texte" href={p.cible_url}>Ouvrir l’écran lié</Btn>}
                  </div>
                )}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.visuel_url && <img src={p.visuel_url} alt={`Visuel proposé : ${p.titre}`} />}
            </article>
          )) : <Vide titre="Rien à valider.">Les prochains textes et visuels préparés pour vous arriveront ici.</Vide>)
            : traites.length ? <div className="bo-liste">{traites.map(p => <Ligne key={p.id} titre={p.titre || 'Sans titre'} sous={`${TYPE[p.type] || 'Proposition'}, ${ilYA(p.updated_at || p.created_at)}`} etat={<Etat>{p.statut === 'valide' ? 'Validée' : 'Refusée'}</Etat>} fin={<button type="button" onClick={() => agir(p, { statut: 'a_valider' }, 'De nouveau à valider.')}>Reprendre</button>} />)}</div>
              : <Vide titre="Aucune proposition traitée." />}
        </>}
    </>
  )
}
