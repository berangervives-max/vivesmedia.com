'use client'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { socialMesuresService, socialPostsService } from '@/services/supabase.service'
import type { SocialAbonnes, SocialMesure, SocialPlateforme, SocialPost } from '@/types'
import { cleVisites, dernieres, engagement, interactions, lienSuivi, lireExportLinkedIn, lireExportProfil, retrouver, type Chiffre, type Compte, type LigneExport } from '@/lib/social-mesures'
import { Btn, Champ, Chargement, Chiffres, Erreur, Etat, Infos, Ligne, Onglets, Tete, Vide, confirmer, ilYA, jour, message, moment, pluriel, toast } from '@/components/cms/ui'
import { Retour } from '@/components/cms/contenu'

type Visites = { linkedin: number; instagram: number; demandes: number; parPost: Record<string, number> }
type Etats = { instagram: { compte: string; expire_le: string; releve_le: string | null; erreur: string | null } | null; visites: Visites | null }
type Donnees = { posts: SocialPost[]; mesures: SocialMesure[]; abonnes: SocialAbonnes[] }
type Reseau = 'tous' | SocialPlateforme
type Tri = 'date' | 'vues' | 'interactions' | 'engagement'

const RESEAU: Record<SocialPlateforme, string> = { linkedin: 'LinkedIn', instagram: 'Instagram' }
const VIDE: Omit<SocialMesure, 'id' | 'post_id' | 'releve_le' | 'source'> = { vues: null, portee: null, clics: null, reactions: null, commentaires: null, partages: null, enregistrements: null, abonnes: null, visites_profil: null, interactions: null }
const LIBELLE: Record<Exclude<Compte, 'interactions'>, string> = { vues: 'Vues', portee: 'Personnes touchées', reactions: 'Réactions', commentaires: 'Commentaires', partages: 'Partages', enregistrements: 'Enregistrements', clics: 'Clics', abonnes: 'Nouveaux abonnés', visites_profil: 'Visites du profil' }
const ORDRE = Object.keys(LIBELLE) as (keyof typeof LIBELLE)[]
const nb = (n: number, d = 0) => n.toLocaleString('fr-FR', { maximumFractionDigits: d })
const pct = (n: number | null) => n === null ? 'Aucune' : `${nb(n, 1)} %`
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const depuis = (jours: number) => ymd(new Date(Date.now() - jours * 864e5))
const midi = (d: string) => `${d}T12:00:00`
const quandPost = (p: SocialPost) => `${p.date_prevue || '9999-12-31'}T${p.heure || '12:00'}`
const paru = (p: SocialPost) => p.statut === 'publie' || (p.statut === 'planifie' && +new Date(quandPost(p)) < Date.now())
const leJour = (p: SocialPost) => p.date_prevue ? jour(midi(p.date_prevue), false) : 'date inconnue'
const heure = (p: SocialPost) => p.heure.replace(/^0/, '').replace(':00', ' h').replace(':', ' h ')
const story = (p: SocialPost) => p.format.startsWith('story')
const ou = (p: SocialPost) => RESEAU[p.plateforme] + (story(p) ? ', story' : '')

export default function PostsPage() {
  const [d, setD] = useState<Donnees | null>(null)
  const [etats, setEtats] = useState<Etats | null>(null)
  const [erreur, setErreur] = useState(false)
  const [reseau, setReseau] = useState<Reseau>('tous')
  const [periode, setPeriode] = useState(90)
  const [tri, setTri] = useState<Tri>('date')
  const [vue, setVue] = useState<string>('liste') // liste, maj, ou l'identifiant d'un post
  const charger = useCallback(() => Promise.all([socialPostsService.getAll(), socialMesuresService.getAll(), socialMesuresService.abonnes()])
    .then(([posts, mesures, abonnes]) => { setD({ posts, mesures, abonnes }); setErreur(false) }).catch(() => setErreur(true)), [])
  const chargerEtats = useCallback((jours: number) => fetch(`/api/cms/reseaux?jours=${jours}`).then(r => r.ok ? r.json() : Promise.reject()).then(setEtats).catch(() => setEtats({ instagram: null, visites: null })), [])
  useEffect(() => { charger() }, [charger])
  useEffect(() => { chargerEtats(periode) }, [chargerEtats, periode])
  const aller = (v: string) => { window.scrollTo(0, 0); setVue(v) }
  const der = useMemo(() => dernieres(d?.mesures || []), [d])

  if (!d) return <><Tete titre="Posts" />{erreur ? <Erreur quoi="Les statistiques" onRetry={charger} /> : <Chargement />}</>
  if (vue === 'maj') return <MiseAJour d={d} der={der} etats={etats} retour={() => aller('liste')} fini={() => { charger(); chargerEtats(periode) }} />
  const ouvert = d.posts.find(p => p.id === vue)
  if (ouvert) return <Detail key={ouvert.id} p={ouvert} d={d} der={der} visites={etats?.visites ?? null} retour={() => aller('liste')} ouvrir={aller} fini={charger} />

  const debut = depuis(periode), du = (p: SocialPost) => reseau === 'tous' || p.plateforme === reseau
  const parus = d.posts.filter(p => du(p) && paru(p) && (p.date_prevue || '9999') >= debut)
  const mesures = parus.filter(p => der.has(p.id)), vuesDe = (p: SocialPost) => der.get(p.id)?.vues || 0
  const vues = mesures.reduce((s, p) => s + vuesDe(p), 0), inter = mesures.reduce((s, p) => s + interactions(der.get(p.id)), 0)
  const v = etats?.visites, visites = v ? (reseau === 'tous' ? v.linkedin + v.instagram : v[reseau]) : null
  const suivants = d.posts.filter(p => !paru(p) && p.date_prevue && p.date_prevue >= depuis(0) && du(p)).sort((a, b) => quandPost(a).localeCompare(quandPost(b)))
  const valeur = (p: SocialPost) => { const m = der.get(p.id); return tri === 'vues' ? m?.vues ?? -1 : tri === 'interactions' ? (m ? interactions(m) : -1) : engagement(m) ?? -1 }
  const liste = [...parus].sort((a, b) => tri === 'date' ? quandPost(b).localeCompare(quandPost(a)) : valeur(b) - valeur(a))
  const chrono = [...mesures].sort((a, b) => quandPost(a).localeCompare(quandPost(b))).slice(-40), max = Math.max(...chrono.map(vuesDe), 1)
  const tete = [...chrono].sort((a, b) => vuesDe(b) - vuesDe(a))[0]
  const li = new Set(d.posts.filter(p => p.plateforme === 'linkedin').map(p => p.id))
  const releveLi = d.mesures.filter(m => li.has(m.post_id)).map(m => m.releve_le).sort().pop()
  const ig = etats?.instagram
  const sujets = reseau === 'tous' ? comparer(mesures, der) : []

  return (
    <>
      <Tete titre="Posts" actions={<Btn onClick={() => aller('maj')}>Mettre à jour les chiffres</Btn>}>
        {`LinkedIn : ${releveLi ? `relevé ${ilYA(midi(releveLi))}` : 'aucun relevé pour l’instant'}. Instagram : ${!etats ? 'vérification en cours' : !ig ? 'compte à relier' : ig.erreur ? 'relevé arrêté' : ig.releve_le ? `relevé ${ilYA(ig.releve_le)}` : 'compte relié'}.`}
      </Tete>
      <div className="bo-posts-filtres">
        <Onglets label="Réseau" value={reseau} onChange={setReseau} items={[{ k: 'tous', l: 'Tous' }, { k: 'linkedin', l: 'LinkedIn' }, { k: 'instagram', l: 'Instagram' }]} />
        <select className="bo-in" aria-label="Période" value={periode} onChange={e => setPeriode(+e.target.value)}><option value={30}>30 derniers jours</option><option value={90}>90 derniers jours</option><option value={365}>12 derniers mois</option></select>
      </div>

      {!parus.length ? (
        <Vide titre={suivants[0] ? `Premier post le ${leJour(suivants[0])} à ${heure(suivants[0])}.` : 'Aucun post publié sur cette période.'}>{suivants[0] ? `Ses résultats s’afficheront ici. ${pluriel(suivants.length, 'publication')} au programme.` : 'Choisissez une période plus longue ou un autre réseau.'}</Vide>
      ) : <>
        {mesures.length > 0 && <Chiffres items={[
          { v: nb(vues), l: 'Vues' },
          { v: nb(inter), l: 'Interactions' },
          { v: pct(vues ? (inter / vues) * 100 : null), l: 'Interactions pour 100 vues' },
          { v: visites === null ? 'Indisponible' : nb(visites), l: 'Visites du site' },
          { v: v ? nb(v.demandes) : 'Indisponible', l: 'Demandes de devis, deux réseaux' },
        ]} />}
        {tete ? <section>
          <h2>{chrono.length > 1 ? `Le plus vu : « ${tete.titre} »` : 'Un premier post est mesuré'}</h2>
          <div className="bo-barres trente bo-barres-posts" role="img" aria-label={`Vues par post, du ${leJour(chrono[0])} au ${leJour(chrono[chrono.length - 1])}`}>{chrono.map(p => <div key={p.id} data-fort={p.id === tete.id || undefined} title={`${p.titre}, ${ou(p)}, ${leJour(p)} : ${pluriel(vuesDe(p), 'vue')}`}><i style={{ height: `${(vuesDe(p) / max) * 100}%` }} /></div>)}</div>
          <p className="bo-axe"><span>{leJour(chrono[0])}</span><span>{pluriel(vuesDe(tete), 'vue')} au plus haut</span><span>{leJour(chrono[chrono.length - 1])}</span></p>
        </section> : <Vide titre="Des posts sont parus, leurs chiffres manquent." action={<Btn v="contour" onClick={() => aller('maj')}>Relever les chiffres</Btn>}>Déposez l’export de LinkedIn ou reliez Instagram pour les afficher.</Vide>}

        {sujets.length > 0 && <section className="bo-section"><h2>{conclure(sujets)}</h2>
          <div className="bo-face"><p><span>Vues par sujet</span><b>LinkedIn</b><b>Instagram</b></p>{sujets.slice(0, 8).map(s => <div key={s.titre}><span>{s.titre}</span><b data-fort={s.li > s.ig || undefined}>{nb(s.li)}</b><b data-fort={s.ig > s.li || undefined}>{nb(s.ig)}</b></div>)}</div>
        </section>}

        <section className="bo-section">
          <div className="bo-posts-filtres"><h2>{pluriel(parus.length, 'post publié', 'posts publiés')}</h2>
            <select className="bo-in" aria-label="Classement" value={tri} onChange={e => setTri(e.target.value as Tri)}><option value="date">Du plus récent au plus ancien</option><option value="vues">Les plus vus</option><option value="interactions">Le plus d’interactions</option><option value="engagement">Interactions pour 100 vues</option></select></div>
          <div className="bo-liste">{liste.map(p => { const m = der.get(p.id); return (
            <Ligne key={p.id} onClick={() => aller(p.id)} titre={p.titre || 'Sans titre'} sous={`${ou(p)}, ${leJour(p)}`}
              milieu={m ? `${pluriel(m.vues || 0, 'vue')}, ${pluriel(interactions(m), 'interaction')}${v?.parPost[cleVisites(p)] ? `, ${pluriel(v.parPost[cleVisites(p)], 'visite')}` : ''}` : 'Chiffres à relever'}
              etat={m && m.vues ? `${pct(engagement(m))} d’interactions` : ''}
              fin={<button type="button" onClick={() => aller(p.id)}>Détail</button>} />) })}</div>
        </section>
      </>}

      {suivants.length > 0 && <section className="bo-section"><h2>Prochains posts</h2><div className="bo-liste">{suivants.slice(0, 4).map(p => <Ligne key={p.id} onClick={() => aller(p.id)} titre={p.titre || 'Sans titre'} sous={ou(p)} etat={`${leJour(p)}, ${heure(p)}`} fin={<button type="button" onClick={() => aller(p.id)}>Détail</button>} />)}</div></section>}
    </>
  )
}

// Le même sujet part sur les deux réseaux : li-07 et ig-07 se comparent.
type Sujet = { titre: string; li: number; ig: number }
function comparer(posts: SocialPost[], der: Map<string, SocialMesure>): Sujet[] {
  return posts.filter(p => p.cle?.startsWith('li-')).flatMap(p => { const q = posts.find(x => x.cle === p.cle!.replace('li-', 'ig-')); return q ? [{ titre: p.titre, li: der.get(p.id)?.vues || 0, ig: der.get(q.id)?.vues || 0 }] : [] }).sort((a, b) => b.li + b.ig - a.li - a.ig)
}
function conclure(s: Sujet[]) {
  const li = s.filter(x => x.li > x.ig).length, ig = s.filter(x => x.ig > x.li).length
  if (li === ig) return 'Les deux réseaux font jeu égal'
  const [nom, n] = li > ig ? ['LinkedIn', li] : ['Instagram', ig]
  return s.length === 1 ? `Ce sujet est plus vu sur ${nom}` : `${nom} fait plus de vues sur ${n === s.length ? `les ${n} sujets` : `${pluriel(n, 'sujet')} sur ${s.length}`}`
}

function Detail({ p, d, der, visites, retour, ouvrir, fini }: { p: SocialPost; d: Donnees; der: Map<string, SocialMesure>; visites: Visites | null; retour: () => void; ouvrir: (id: string) => void; fini: () => void }) {
  const m = der.get(p.id), vus = d.mesures.filter(x => x.post_id === p.id).sort((a, b) => a.releve_le.localeCompare(b.releve_le)).slice(-30)
  const [saisie, setSaisie] = useState<Record<string, string> | null>(null)
  const [occupe, setOccupe] = useState(false)
  const jumeau = p.cle?.startsWith('li-') ? p.cle.replace('li-', 'ig-') : p.cle?.startsWith('ig-') ? p.cle.replace('ig-', 'li-') : null
  const autre = jumeau ? d.posts.find(x => x.cle === jumeau) : undefined, ma = autre && der.get(autre.id)
  const max = Math.max(...vus.map(r => r.vues || 0), 1), lien = lienSuivi(p), n = visites?.parPost[cleVisites(p)] || 0
  const [avant, apres] = vus.slice(-2)
  const copier = () => navigator.clipboard.writeText(lien).then(() => toast.success('Lien copié.')).catch(() => toast.error('Le lien n’a pas pu être copié.'))
  const enregistrer = async (e: FormEvent) => {
    e.preventDefault(); if (!saisie) return
    const c: Chiffre = {}; for (const k of ORDRE) { const t = (saisie[k] || '').trim(); c[k] = t === '' ? null : Number(t) }
    setOccupe(true)
    try { await socialMesuresService.enregistrer([{ ...VIDE, ...c, post_id: p.id, releve_le: ymd(), source: 'saisie' }]); toast.success('Chiffres enregistrés.'); setSaisie(null); fini() } catch (x) { toast.error(message(x)) } finally { setOccupe(false) }
  }
  return (
    <>
      <Retour onClick={retour}>Posts</Retour>
      <Tete titre={p.titre || 'Sans titre'} actions={p.url_publiee ? <Btn externe href={p.url_publiee}>Voir le post</Btn> : undefined}>{`${ou(p)}, ${paru(p) ? 'publié' : 'prévu'} le ${leJour(p)}${p.heure ? ` à ${heure(p)}` : ''}.${m ? ` Chiffres relevés ${ilYA(midi(m.releve_le))}.` : ''}`}</Tete>
      {m ? <>
        <Chiffres items={[{ v: nb(m.vues || 0), l: 'Vues' }, ...(m.portee !== null ? [{ v: nb(m.portee), l: 'Personnes touchées' }] : []), { v: nb(interactions(m)), l: 'Interactions' }, { v: pct(engagement(m)), l: 'Interactions pour 100 vues' }]} />
        <div className="bo-duo egal">
          <section className="bo-infos-deux"><h2>Le détail</h2>{m.interactions !== null ? <p className="bo-note">Le fichier de votre profil donne le total des interactions, sans séparer réactions, commentaires et partages. Vous pouvez les saisir plus bas.</p> : <Infos items={ORDRE.filter(k => k !== 'vues' && k !== 'portee' && m[k] !== null).map(k => [LIBELLE[k], nb(m[k]!)])} />}</section>
          {apres ? <section><h2>{(apres.vues || 0) > (avant.vues || 0) ? `${pluriel((apres.vues || 0) - (avant.vues || 0), 'vue')} de plus au dernier relevé` : 'Il ne gagne plus de vues'}</h2>
            <div className="bo-barres trente" role="img" aria-label="Total des vues à chaque relevé">{vus.map(r => <div key={r.id} title={`${jour(midi(r.releve_le), false)} : ${pluriel(r.vues || 0, 'vue')}`}><i style={{ height: `${((r.vues || 0) / max) * 100}%` }} /></div>)}</div>
            <p className="bo-axe"><span>{jour(midi(vus[0].releve_le), false)}</span><span>Total des vues</span><span>{jour(midi(apres.releve_le), false)}</span></p></section>
            : <section><h2>L’évolution</h2><p className="bo-note">Elle s’affichera au deuxième relevé.</p></section>}
        </div>
      </> : <Vide titre={paru(p) ? 'Les chiffres de ce post ne sont pas encore relevés.' : 'Ce post n’est pas encore publié.'} />}
      {autre && <section className="bo-section"><h2>Le même sujet sur {RESEAU[autre.plateforme]}</h2><div className="bo-liste"><Ligne onClick={() => ouvrir(autre.id)} titre={autre.titre} sous={leJour(autre)} milieu={ma ? `${pluriel(ma.vues || 0, 'vue')}, ${pluriel(interactions(ma), 'interaction')}` : paru(autre) ? 'Chiffres à relever' : 'Pas encore publié'} etat={ma?.vues ? `${pct(engagement(ma))} d’interactions` : ''} fin={<button type="button" onClick={() => ouvrir(autre.id)}>Détail</button>} /></div></section>}
      <section className="bo-section"><h2>{n ? `${pluriel(n, 'visite')} du site depuis ce post` : 'Compter les visites de ce post'}</h2>
        <p className="bo-note">{p.lien.includes('utm_') ? 'Ce lien est dans le post : chaque visite venue de lui est comptée ici.' : 'Une visite est rattachée à ce post seulement si ce lien y figure.'}</p>
        <p className="bo-lien-suivi">{lien}</p><div className="bo-rang"><Btn v="contour" onClick={copier}>Copier le lien</Btn></div></section>
      {paru(p) && <section className="bo-section"><h2>Corriger les chiffres</h2>
        {!saisie ? <><p className="bo-note">Utile si un post manque dans le fichier de LinkedIn ou si le relevé Instagram est arrêté.</p><div className="bo-rang" style={{ marginTop: 18 }}><Btn v="contour" onClick={() => setSaisie(Object.fromEntries(ORDRE.map(k => [k, m?.[k] == null ? '' : String(m[k])])))}>Saisir les chiffres</Btn></div></>
          : <form onSubmit={enregistrer} className="bo-form" style={{ marginTop: 18 }}>{ORDRE.map(k => <Champ key={k} label={LIBELLE[k]}><input className="bo-in" type="number" min={0} step={1} required={k === 'vues'} inputMode="numeric" value={saisie[k]} onChange={e => setSaisie({ ...saisie, [k]: e.target.value })} /></Champ>)}
            <div className="bo-form-pied"><Btn type="submit" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</Btn><Btn v="texte" onClick={() => setSaisie(null)}>Annuler</Btn></div></form>}
      </section>}
    </>
  )
}

function MiseAJour({ d, der, etats, retour, fini }: { d: Donnees; der: Map<string, SocialMesure>; etats: Etats | null; retour: () => void; fini: () => void }) {
  const [lignes, setLignes] = useState<LigneExport[] | null>(null)
  const [refus, setRefus] = useState('')
  const [occupe, setOccupe] = useState('')
  const [abonnes, setAbonnes] = useState('')
  const [jeton, setJeton] = useState('')
  const ig = etats?.instagram
  const lire = async (f?: File) => {
    if (!f) return
    setRefus(''); setLignes(null)
    try {
      const X = await import('xlsx'), c = X.read(await f.arrayBuffer(), { type: 'array' })
      const feuilles = c.SheetNames.map(n => X.utils.sheet_to_json<unknown[]>(c.Sheets[n], { header: 1, raw: true, defval: '' }))
      const l = lireExportLinkedIn(feuilles) || lireExportProfil(feuilles, ymd())
      if (!l) setRefus('Aucun post trouvé dans ce fichier. Exportez les statistiques de votre profil, onglet Contenu.')
      else if (!l.length) setRefus('Ce fichier ne contient aucun post. Choisissez une période plus longue sur LinkedIn.')
      else setLignes(l)
    } catch { setRefus('Ce fichier n’a pas pu être lu. Déposez-le tel que LinkedIn le donne.') }
  }
  // Une période trop courte donne des totaux plus bas que ceux déjà relevés : ces lignes sont laissées de côté.
  const lus = (lignes || []).map(l => ({ l, p: retrouver(d.posts, 'linkedin', { externe_id: l.externe_id, texte: l.titre, dates: l.dates }) }))
  // Un profil contient aussi des posts personnels : seuls ceux du programme sont gardés.
  const ailleurs = lus.filter(({ l, p }) => !p && !l.titre)
  // Deux posts le même jour, sans texte pour les départager : mieux vaut ne rien enregistrer que se tromper.
  const doubles = lus.filter(({ l, p }) => p && !l.titre && !p.externe_id && lus.filter(y => y.p === p).length > 1)
  const courts = lus.filter(({ l, p }) => p && (l.titre || p.externe_id) && (der.get(p.id)?.vues || 0) > (l.chiffres.vues || 0)), bons = lus.filter(x => !courts.includes(x) && !ailleurs.includes(x) && !doubles.includes(x))
  const connus = bons.filter(x => x.p).length, neufs = bons.length - connus
  const importer = async () => {
    setOccupe('li')
    try {
      const mesures = new Map<string, Omit<SocialMesure, 'id'>>()
      for (const { l, p } of bons) {
        const q = p || await socialPostsService.create({ plateforme: 'linkedin', format: 'post', titre: l.titre.split('\n')[0].slice(0, 90) || 'Post sans texte', legende: l.titre, hashtags: '', lien: '', visuel_url: '', visuels: [], date_prevue: l.date, heure: '', statut: 'publie', externe_id: l.externe_id || null, url_publiee: l.lien || null })
        if (p && (p.statut !== 'publie' || !p.externe_id)) await socialPostsService.update(p.id, { legende: l.titre.length > p.legende.length ? l.titre : p.legende, statut: 'publie', externe_id: p.externe_id || l.externe_id || null, url_publiee: l.lien || p.url_publiee || null })
        mesures.set(q.id, { ...VIDE, ...l.chiffres, post_id: q.id, releve_le: ymd(), source: 'export_linkedin' })
      }
      if (mesures.size) await socialMesuresService.enregistrer([...mesures.values()])
      toast.success(`${pluriel(mesures.size, 'post mis à jour', 'posts mis à jour')}.`); setLignes(null)
    } catch (x) { toast.error(message(x)) } finally { setOccupe(''); fini() }
  }
  const noter = async (e: FormEvent) => { e.preventDefault(); setOccupe('ab'); try { await socialMesuresService.noterAbonnes({ reseau: 'linkedin', releve_le: ymd(), abonnes: Number(abonnes) }); toast.success('Nombre d’abonnés enregistré.'); setAbonnes(''); fini() } catch (x) { toast.error(message(x)) } finally { setOccupe('') } }
  const agir = async (action: string, corps: object = {}) => {
    setOccupe(action)
    try {
      const r = await fetch('/api/cms/reseaux', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...corps }) }), j = await r.json()
      if (!r.ok) throw new Error(j.error)
      toast.success(action === 'deconnecter' ? 'Le relevé Instagram est arrêté.' : `${pluriel(j.posts || 0, 'post relevé', 'posts relevés')} sur Instagram.`); setJeton('')
    } catch (x) { toast.error(message(x)) } finally { setOccupe(''); fini() }
  }
  const couper = async () => { if (await confirmer({ titre: 'Arrêter le relevé Instagram ?', texte: 'Les chiffres déjà relevés restent. Il faudra un nouveau jeton pour reprendre.', action: 'Arrêter le relevé', danger: true })) agir('deconnecter') }
  const dernierAb = (r: SocialPlateforme) => d.abonnes.filter(a => a.reseau === r).pop(), abLi = dernierAb('linkedin'), abIg = dernierAb('instagram')
  return (
    <>
      <Retour onClick={retour}>Posts</Retour>
      <Tete titre="Mettre à jour les chiffres">Une fois relié, Instagram se relève seul chaque matin. LinkedIn demande un fichier, une fois par semaine.</Tete>
      <div className="bo-duo egal">
        <section><h2>LinkedIn</h2>
          <ol className="bo-etapes"><li>Ouvrez les <a href="https://www.linkedin.com/analytics/creator/content/" target="_blank" rel="noopener noreferrer">statistiques de votre profil</a>, onglet Contenu.</li><li>Choisissez une période qui commence avant votre premier post, puis cliquez sur Exporter.</li><li>Déposez ici le fichier téléchargé, sans l’ouvrir.</li></ol>
          <Champ label="Fichier de LinkedIn" erreur={refus || undefined}><input className="bo-fichier" type="file" accept=".xls,.xlsx,.csv" onChange={e => { lire(e.target.files?.[0]); e.target.value = '' }} /></Champ>
          {lignes && <div className="bo-lu"><p><strong>{pluriel(lignes.length, 'post lu', 'posts lus')} dans le fichier.</strong> {connus > 0 && `${pluriel(connus, 'reconnu')} dans votre programme. `}{neufs > 0 && `${pluriel(neufs, 'nouveau sera ajouté', 'nouveaux seront ajoutés')}. `}{ailleurs.length > 0 && `${pluriel(ailleurs.length, 'post personnel laissé', 'posts personnels laissés')} de côté. `}{doubles.length > 0 && `${pluriel(doubles.length, 'post publié', 'posts publiés')} le même jour : saisissez leurs chiffres depuis leur fiche. `}{courts.length > 0 && `${pluriel(courts.length, 'post laissé', 'posts laissés')} de côté : la période du fichier est trop courte, ses chiffres sont plus bas que les précédents.`}</p>
            <div className="bo-rang"><Btn disabled={!!occupe || !bons.length} onClick={importer}>{occupe === 'li' ? 'Enregistrement…' : 'Enregistrer ces chiffres'}</Btn><Btn v="texte" onClick={() => setLignes(null)}>Annuler</Btn></div></div>}
          <form onSubmit={noter} className="bo-abonnes"><Champ label="Abonnés de la page" aide={abLi ? `${nb(abLi.abonnes)} le ${jour(midi(abLi.releve_le))}` : 'Affiché sous le nom de la page'}><input className="bo-in" type="number" min={0} required inputMode="numeric" value={abonnes} onChange={e => setAbonnes(e.target.value)} /></Champ><Btn v="contour" type="submit" disabled={!!occupe}>Noter</Btn></form>
        </section>
        <section><h2>Instagram</h2>
          {!etats ? <Chargement /> : ig && <>
            <Infos items={[['Compte', `@${ig.compte}`], ['Abonnés', abIg ? nb(abIg.abonnes) : ''], ['Dernier relevé', ig.releve_le ? moment(ig.releve_le) : 'Aucun'], ['Accès', `Valable jusqu’au ${jour(ig.expire_le)}, renouvelé seul`], ['Problème', ig.erreur && <Etat du>{ig.erreur}</Etat>]]} />
            <div className="bo-rang" style={{ marginTop: 22 }}><Btn v="contour" disabled={!!occupe} onClick={() => agir('relever')}>{occupe === 'relever' ? 'Relevé en cours…' : 'Relever maintenant'}</Btn><Btn v="texte" disabled={!!occupe} onClick={couper}>Arrêter le relevé</Btn></div>
          </>}
          {etats && (!ig || ig.erreur) && <form style={{ marginTop: ig ? 32 : 0 }} onSubmit={e => { e.preventDefault(); agir('connecter', { jeton }) }}>
            <ol className="bo-etapes"><li>Dans l’application Instagram, passez le compte en professionnel.</li><li>Sur <a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener noreferrer">Meta for Developers</a>, créez une application avec le produit Instagram.</li><li>Ajoutez-y votre compte, puis cliquez sur Générer un jeton.</li><li>Collez ce jeton ici. Il est chiffré et ne sert qu’à lire les chiffres.</li></ol>
            <Champ label="Jeton Instagram"><input className="bo-in" type="password" autoComplete="off" required value={jeton} onChange={e => setJeton(e.target.value)} /></Champ>
            <div className="bo-rang" style={{ marginTop: 18 }}><Btn type="submit" disabled={!!occupe}>{occupe === 'connecter' ? 'Vérification…' : 'Relier le compte'}</Btn></div>
          </form>}
        </section>
      </div>
      <p className="bo-note bo-section">Une interaction est une réaction, un commentaire, un partage, un enregistrement ou un clic. Quand un post part de votre profil, LinkedIn ne compte rien sur la page qui le cosigne. Les stories ne donnent leurs chiffres que pendant 24 heures : elles sont relevées le lendemain matin.</p>
    </>
  )
}
