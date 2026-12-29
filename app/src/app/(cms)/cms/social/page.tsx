'use client'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { socialPostsService } from '@/services/supabase.service'
import type { SocialFormat, SocialPlateforme, SocialPost, SocialStatut } from '@/types'
import VoiceInput from '@/components/cms/VoiceInput'
import { Btn, Champ, Chargement, Erreur, Etat, Ligne, Onglets, Tete, Vide, confirmer, message, pluriel, toast } from '@/components/cms/ui'
import { Repeteur, Retour } from '@/components/cms/contenu'

type Saisie = Omit<SocialPost, 'id' | 'created_at' | 'updated_at'>
const RESEAU: Record<SocialPlateforme, string> = { linkedin: 'LinkedIn', instagram: 'Instagram' }
const FORMATS: Record<SocialPlateforme, [SocialFormat, string][]> = {
  linkedin: [['carrousel', 'Carrousel PDF'], ['post', 'Texte et image'], ['video', 'Vidéo']],
  instagram: [['carrousel', 'Carrousel'], ['post', 'Image'], ['reel', 'Reel hors grille'], ['reel_grille', 'Reel sur la grille'], ['story', 'Story'], ['story_alaune', 'Story à la une']],
}
const AIDE: Record<SocialFormat, string> = {
  carrousel: '1080 × 1350 px. Une idée par page, une seule action à la fin.',
  post: '1080 × 1350 px. L’idée principale dès la première ligne.',
  video: '1920 × 1080 ou 1080 × 1080 px, avec sous-titres.',
  reel: '1080 × 1920 px, moins de 60 secondes, avec sous-titres.',
  reel_grille: '1080 × 1920 px, moins de 60 secondes, avec sous-titres.',
  story: '1080 × 1920 px. Un lien cliquable est possible.',
  story_alaune: '1080 × 1920 px. Reste en haut du profil.',
}
const STATUTS: Record<SocialStatut, string> = { idee: 'Idée', a_valider: 'À valider', planifie: 'Planifié', publie: 'Publié' }
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const NEUF = (): Saisie => ({ plateforme: 'linkedin', format: 'carrousel', titre: '', legende: '', hashtags: '', lien: '', visuel_url: '', visuels: [], date_prevue: ymd(new Date()), heure: '09:00', statut: 'idee' })
const nomFormat = (p: SocialPost) => FORMATS[p.plateforme]?.find(f => f[0] === p.format)?.[1] || p.format
type Vue = 'avenir' | 'publies' | 'grille'

export default function ReseauxPage() {
  const [liste, setListe] = useState<SocialPost[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [vue, setVue] = useState<Vue>('avenir')
  const [edit, setEdit] = useState<{ id: string | null; f: Saisie } | null>(null)
  const [occupe, setOccupe] = useState(false)
  const charger = useCallback(() => socialPostsService.getAll().then(l => { setListe(l); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger() }, [charger])

  const ouvrir = (p?: SocialPost) => { window.scrollTo(0, 0); setEdit({ id: p?.id ?? null, f: p ? { plateforme: p.plateforme, format: p.format, titre: p.titre || '', legende: p.legende || '', hashtags: p.hashtags || '', lien: p.lien || '', visuel_url: p.visuel_url || '', visuels: p.visuels || [], date_prevue: p.date_prevue, heure: p.heure || '09:00', statut: p.statut } : NEUF() }) }
  const enregistrer = async (e: FormEvent) => {
    e.preventDefault(); if (!edit) return; setOccupe(true)
    const f = { ...edit.f, visuels: edit.f.visuels.filter(Boolean) }
    try { if (edit.id) await socialPostsService.update(edit.id, f); else await socialPostsService.create(f); setEdit(null); toast.success('Publication enregistrée.'); charger() } catch (x) { toast.error(message(x)) } finally { setOccupe(false) }
  }
  const supprimer = async (id: string, titre: string) => { if (!(await confirmer({ titre: 'Supprimer cette publication ?', texte: `« ${titre || 'Sans titre'} » sera effacée du calendrier. Un post déjà publié reste sur le réseau.`, action: 'Supprimer', danger: true }))) return; try { await socialPostsService.delete(id); toast.success('Publication supprimée.'); setEdit(null); charger() } catch (x) { toast.error(message(x)) } }

  if (edit) {
    const { f } = edit, poser = (c: Partial<Saisie>) => setEdit(p => p && { ...p, f: { ...p.f, ...c } })
    return (
      <>
        <Retour onClick={() => setEdit(null)}>Réseaux</Retour>
        <Tete titre={edit.id ? 'Modifier la publication' : 'Préparer une publication'} />
        <form onSubmit={enregistrer} className="bo-form">
          <Champ label="Réseau"><select className="bo-in" value={f.plateforme} onChange={e => { const r = e.target.value as SocialPlateforme; poser({ plateforme: r, format: FORMATS[r][0][0] }) }}>{Object.entries(RESEAU).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Champ>
          <Champ label="Format" aide={AIDE[f.format]}><select className="bo-in" value={f.format} onChange={e => poser({ format: e.target.value as SocialFormat })}>{FORMATS[f.plateforme].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Champ>
          <Champ label="Titre" aide="Pour vous repérer, il n’est pas publié" large><input className="bo-in" required value={f.titre} onChange={e => poser({ titre: e.target.value })} /></Champ>
          <Champ label="Texte" aide={pluriel(f.legende.length, 'caractère')} large><textarea className="bo-in" rows={8} value={f.legende} onChange={e => poser({ legende: e.target.value })} /></Champ>
          <div className="large"><VoiceInput onResult={t => poser({ legende: f.legende ? `${f.legende} ${t}` : t })} label="Dicter le texte" /></div>
          <Champ label="Hashtags"><input className="bo-in" value={f.hashtags} onChange={e => poser({ hashtags: e.target.value })} /></Champ>
          <Champ label="Lien"><input className="bo-in" type="url" value={f.lien} onChange={e => poser({ lien: e.target.value })} /></Champ>
          <Champ label="Adresse du visuel" large><input className="bo-in" value={f.visuel_url} onChange={e => poser({ visuel_url: e.target.value })} /></Champ>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {f.visuel_url && <a className="large" href={f.visuel_url} target="_blank" rel="noopener noreferrer"><img className="bo-vignette" src={f.visuel_url} alt="Visuel de la publication" style={{ margin: 0 }} /></a>}
          {f.format === 'carrousel' && <Repeteur titre="Pages suivantes du carrousel" ajouter="Ajouter une page" items={f.visuels.map(url => ({ url }))} neuf={{ url: '' }} onChange={v => poser({ visuels: v.map(x => x.url) })}>{(x, set) => <Champ label="Adresse de l’image"><input className="bo-in" value={x.url} onChange={e => set({ url: e.target.value })} /></Champ>}</Repeteur>}
          <Champ label="Date"><input className="bo-in" type="date" value={f.date_prevue || ''} onChange={e => poser({ date_prevue: e.target.value || null })} /></Champ>
          <Champ label="Heure"><input className="bo-in" type="time" value={f.heure} onChange={e => poser({ heure: e.target.value })} /></Champ>
          <Champ label="Avancement" aide="Rien ne part tout seul : la publication se fait sur le réseau"><select className="bo-in" value={f.statut} onChange={e => poser({ statut: e.target.value as SocialStatut })}>{Object.entries(STATUTS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Champ>
          <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" onClick={() => setEdit(null)}>Annuler</Btn>{edit.id && <Btn v="texte" onClick={() => supprimer(edit.id!, f.titre)}>Supprimer</Btn>}</div>
        </form>
      </>
    )
  }
  const l = liste || [], cle = (p: SocialPost) => `${p.date_prevue || '9999'}${p.heure || ''}`
  const avenir = l.filter(p => p.statut !== 'publie').sort((a, b) => cle(a).localeCompare(cle(b)))
  const publies = l.filter(p => p.statut === 'publie').sort((a, b) => cle(b).localeCompare(cle(a)))
  const grille = l.filter(p => p.plateforme === 'instagram' && ['post', 'carrousel', 'reel_grille'].includes(p.format)).sort((a, b) => cle(b).localeCompare(cle(a)))
  const jours = Object.entries((vue === 'publies' ? publies : avenir).reduce<Record<string, SocialPost[]>>((a, p) => { const k = p.date_prevue || ''; (a[k] ||= []).push(p); return a }, {}))
  return (
    <>
      <Tete titre="Réseaux" actions={<Btn onClick={() => ouvrir()}>Préparer une publication</Btn>}>Vos publications LinkedIn et Instagram, jour par jour.</Tete>
      {erreur ? <Erreur quoi="Les publications" onRetry={charger} /> : !liste ? <Chargement /> : <>
        <Onglets label="Affichage" value={vue} onChange={setVue} items={[{ k: 'avenir', l: 'À venir', n: avenir.length }, { k: 'publies', l: 'Publiées', n: publies.length }, { k: 'grille', l: 'Grille Instagram' }]} />
        {vue === 'grille' ? (grille.length ? <div className="bo-grille">{grille.map(p => (
          // eslint-disable-next-line @next/next/no-img-element
          <button key={p.id} type="button" onClick={() => ouvrir(p)} aria-label={p.titre || nomFormat(p)}>{p.visuel_url ? <img src={p.visuel_url} alt="" /> : <span>{p.titre || nomFormat(p)}</span>}</button>
        ))}</div> : <Vide titre="Aucune publication sur la grille.">Les images, carrousels et reels de la grille Instagram apparaîtront ici.</Vide>)
          : jours.length ? <div style={{ paddingTop: 36 }}>{jours.map(([d, ps]) => (
            <section key={d} className="bo-jour"><h2>{d ? new Date(`${d}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase()) : 'Sans date'}</h2>
              <div className="bo-liste">{ps.map(p => <Ligne key={p.id} onClick={() => ouvrir(p)} titre={p.titre || 'Sans titre'} sous={[d && p.heure, RESEAU[p.plateforme]].filter(Boolean).join(', ')} milieu={nomFormat(p)} etat={<Etat du={p.statut === 'a_valider'}>{STATUTS[p.statut]}</Etat>} fin={<button type="button" onClick={() => ouvrir(p)}>{p.statut === 'a_valider' ? 'Relire' : 'Modifier'}</button>} />)}</div></section>
          ))}</div> : <Vide titre={vue === 'publies' ? 'Aucune publication pour l’instant.' : 'Rien de prévu.'} />}
      </>}
    </>
  )
}
