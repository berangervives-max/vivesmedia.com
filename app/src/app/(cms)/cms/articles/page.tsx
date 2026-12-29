'use client'
import { useState, useEffect, useCallback, type FormEvent } from 'react'
import { articlesService } from '@/services/supabase.service'
import { createClient } from '@/lib/supabase'
import type { Article } from '@/types'
import { enhanceArticleHtml } from '@/lib/article-html'
import { Btn, Champ, Chargement, Erreur, Etat, Ligne, Onglets, Tete, Vide, confirmer, jour, message, pluriel, toast } from '@/components/cms/ui'
import { Coche, Image, Retour } from '@/components/cms/contenu'

/** Upload une image vers le bucket Supabase `realisations` (dossier articles/) → URL publique. */
async function uploadArticleImage(file: File): Promise<string> {
  const sb = createClient()
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
  const path = `articles/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  const { error } = await sb.storage.from('realisations').upload(path, file, { cacheControl: '3600', upsert: false })
  if (error) throw error
  return sb.storage.from('realisations').getPublicUrl(path).data.publicUrl
}

const EMPTY: Omit<Article, 'id' | 'created_at' | 'updated_at'> = {
  titre: '', slug: '', extrait: '', contenu: '', categorie: '', tags: '',
  date_pub: new Date().toISOString().slice(0, 10), publie: false, image_url: '', meta_title: '', meta_desc: ''
}

function toSlug(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

const ETATS = { publie: 'En ligne', programme: 'Programmé', brouillon: 'Brouillon' } as const
type Vue = keyof typeof ETATS | 'tous'
/** Programmé : date à venir. En ligne : publié, date passée. Le reste est un brouillon. */
function etatDe(a: { publie: boolean; date_pub?: string | null }): keyof typeof ETATS {
  const d = (a.date_pub || '').slice(0, 10)
  if (a.publie && d > new Date().toISOString().slice(0, 10)) return 'programme'
  return a.publie ? 'publie' : 'brouillon'
}
type Saisie = Omit<Article, 'id' | 'created_at' | 'updated_at'>

export default function ArticlesPage() {
  const [liste, setListe] = useState<Article[] | null>(null)
  const [erreur, setErreur] = useState(false)
  const [vue, setVue] = useState<Vue>('tous')
  const [edit, setEdit] = useState<{ id: string | null; f: Saisie } | null>(null)
  const [occupe, setOccupe] = useState(false)
  const [apercu, setApercu] = useState(false)
  const [stats, setStats] = useState<Record<string, { clicks: number; impressions: number; position: number }>>({})
  const charger = useCallback(() => articlesService.getAll().then(l => { setListe(l); setErreur(false) }).catch(() => setErreur(true)), [])
  useEffect(() => { charger(); fetch('/api/cms/article-stats').then(r => r.json()).then(d => setStats(d.stats || {})).catch(() => {}) }, [charger])

  const indexer = (slug: string) => fetch('/api/cms/index-article', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: `https://vivesmedia.com/blog/${slug}` }) }).then(r => r.json())
  const signaler = async (slug: string) => { try { const d = await indexer(slug); if (!d?.google?.ok && !d?.indexnow?.ok) throw 0; toast.success('Article signalé aux moteurs de recherche.') } catch { toast.error('Les moteurs de recherche n’ont pas répondu.') } }
  const ouvrir = (a?: Article) => { setApercu(false); window.scrollTo(0, 0); setEdit({ id: a?.id ?? null, f: a ? { titre: a.titre, slug: a.slug, extrait: a.extrait || '', contenu: a.contenu || '', categorie: a.categorie || '', tags: a.tags || '', date_pub: a.date_pub || EMPTY.date_pub, publie: a.publie, image_url: a.image_url || '', meta_title: a.meta_title || '', meta_desc: a.meta_desc || '' } : { ...EMPTY } }) }
  const enregistrer = async (e: FormEvent) => {
    e.preventDefault(); if (!edit) return; setOccupe(true)
    try {
      if (edit.id) await articlesService.update(edit.id, edit.f); else await articlesService.create(edit.f)
      if (etatDe(edit.f) === 'publie') indexer(edit.f.slug).catch(() => {})
      setEdit(null); toast.success('Article enregistré.'); charger()
    } catch (x) { toast.error(message(x)) } finally { setOccupe(false) }
  }
  const basculer = async (a: Article) => { try { await articlesService.update(a.id, { publie: !a.publie }); if (!a.publie) indexer(a.slug).catch(() => {}); toast.success(a.publie ? 'Article retiré du site.' : 'Article publié.'); setEdit(null); charger() } catch (x) { toast.error(message(x)) } }
  const supprimer = async (a: Article) => { if (!(await confirmer({ titre: 'Supprimer cet article ?', texte: `« ${a.titre} » sera effacé définitivement.`, action: 'Supprimer', danger: true }))) return; try { await articlesService.delete(a.id); toast.success('Article supprimé.'); setEdit(null); charger() } catch (x) { toast.error(message(x)) } }

  if (edit) {
    const { f } = edit, poser = (c: Partial<Saisie>) => setEdit(p => p && { ...p, f: { ...p.f, ...c } })
    const actuel = liste?.find(a => a.id === edit.id)
    return (
      <>
        <Retour onClick={() => setEdit(null)}>Articles</Retour>
        <Tete titre={actuel ? 'Modifier l’article' : 'Écrire un article'} actions={actuel && <>{etatDe(actuel) === 'publie' && <><Btn v="contour" externe href={`/blog/${actuel.slug}`}>Voir en ligne</Btn><Btn v="texte" onClick={() => signaler(actuel.slug)}>Signaler à Google</Btn></>}</>} />
        <form onSubmit={enregistrer} className="bo-form">
          <Champ label="Titre" large><input className="bo-in" required value={f.titre} onChange={e => poser({ titre: e.target.value, ...(edit.id ? {} : { slug: toSlug(e.target.value) }) })} /></Champ>
          <Champ label="Adresse de la page" aide={`vivesmedia.com/blog/${f.slug || '…'}`}><input className="bo-in" required value={f.slug} onChange={e => poser({ slug: e.target.value })} /></Champ>
          <Champ label="Catégorie"><input className="bo-in" value={f.categorie} onChange={e => poser({ categorie: e.target.value })} /></Champ>
          <Champ label="Résumé" large><textarea className="bo-in" rows={3} value={f.extrait} onChange={e => poser({ extrait: e.target.value })} /></Champ>
          <Image label="Image de couverture" value={f.image_url || ''} envoyer={uploadArticleImage} onChange={v => poser({ image_url: v })} />
          <Champ label="Texte de l’article, en HTML" large><textarea className="bo-in" rows={16} value={f.contenu} onChange={e => poser({ contenu: e.target.value })} /></Champ>
          <div className="large"><Btn v="texte" onClick={() => setApercu(v => !v)}>{apercu ? 'Masquer l’aperçu' : 'Voir l’aperçu'}</Btn>
            {apercu && <div className="bo-encart article-content" style={{ background: '#FFFFFF', border: '1px solid var(--cms-border)', marginTop: 14 }} dangerouslySetInnerHTML={{ __html: enhanceArticleHtml(f.contenu) || '<p>Aucun texte.</p>' }} />}</div>
          <Champ label="Titre pour Google"><input className="bo-in" value={f.meta_title} onChange={e => poser({ meta_title: e.target.value })} /></Champ>
          <Champ label="Description pour Google"><input className="bo-in" value={f.meta_desc} onChange={e => poser({ meta_desc: e.target.value })} /></Champ>
          <Champ label="Date de publication" aide="Une date à venir programme l’article."><input className="bo-in" type="date" value={f.date_pub} onChange={e => poser({ date_pub: e.target.value })} /></Champ>
          <Coche checked={f.publie} onChange={v => poser({ publie: v })}>Visible sur le site</Coche>
          <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" onClick={() => setEdit(null)}>Annuler</Btn>{actuel && <Btn v="texte" onClick={() => supprimer(actuel)}>Supprimer</Btn>}</div>
        </form>
      </>
    )
  }
  const n = (v: Vue) => (liste || []).filter(a => v === 'tous' || etatDe(a) === v).length
  const vues = (liste || []).filter(a => vue === 'tous' || etatDe(a) === vue)
  const clics = Object.values(stats).reduce((s, v) => s + (v.clicks || 0), 0)
  return (
    <>
      <Tete titre="Articles" actions={<Btn onClick={() => ouvrir()}>Écrire un article</Btn>}>{liste ? `${pluriel(n('publie'), 'article')} en ligne${clics ? `, ${pluriel(clics, 'visite')} depuis Google sur 90 jours` : ''}.` : null}</Tete>
      {erreur ? <Erreur quoi="Les articles" onRetry={charger} /> : !liste ? <Chargement /> : <>
        <Onglets label="Filtrer" value={vue} onChange={setVue} items={[{ k: 'tous', l: 'Tous', n: n('tous') }, { k: 'publie', l: 'En ligne', n: n('publie') }, { k: 'programme', l: 'Programmés', n: n('programme') }, { k: 'brouillon', l: 'Brouillons', n: n('brouillon') }]} />
        {vues.length ? <div className="bo-liste">{vues.map(a => {
          const s = stats[`/blog/${a.slug}`], e = etatDe(a)
          return <Ligne key={a.id} onClick={() => ouvrir(a)} titre={a.titre} sous={[a.categorie, jour(a.date_pub)].filter(Boolean).join(', ')} milieu={s?.impressions ? <><strong>{pluriel(s.clicks, 'clic')} Google</strong><span>Position {s.position}, {pluriel(s.impressions, 'affichage')}</span></> : ''} etat={<Etat>{ETATS[e]}</Etat>} fin={<button type="button" onClick={() => basculer(a)}>{a.publie ? 'Retirer' : 'Publier'}</button>} />
        })}</div> : <Vide titre="Aucun article ici." />}
      </>}
    </>
  )
}
