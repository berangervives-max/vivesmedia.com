'use client'
import { useCallback, useEffect, useState } from 'react'
import { newsletterService } from '@/services/supabase.service'
import { createClient } from '@/lib/supabase'
import { Btn, Champ, Etat, Ligne, Tete, Vide, confirmer, jour, message, pluriel, toast } from '@/components/cms/ui'

type Campagne = { id: string; subject: string; sent: number; at: string; opens: number }
const MODELES = [
  { k: 'article', l: 'Nouvel article', objet: '{{titre}}', texte: 'Bonjour,\n\nJe viens de publier un article sur le site : {{titre}}.\n\nVous pouvez le lire ici : {{lien}}\n\nBonne lecture,\nBéranger Vives\nvivesmedia.com' },
  { k: 'nouveau', l: 'Nouveauté', objet: 'Du nouveau chez Vives Media : {{titre}}', texte: 'Bonjour,\n\n{{titre}}\n\n{{description}}\n\nPour en parler, répondez simplement à cet email.\n\nBéranger Vives\nvivesmedia.com' },
]
const NOMS: Record<string, string> = { titre: 'Titre', lien: 'Lien', description: 'Description' }

export default function CampagnesPage() {
  const [abonnes, setAbonnes] = useState<number | null>(null)
  const [objet, setObjet] = useState('')
  const [texte, setTexte] = useState('')
  const [vars, setVars] = useState<Record<string, string>>({})
  const [occupe, setOccupe] = useState<'' | 'test' | 'envoi'>('')
  const [passees, setPassees] = useState<Campagne[]>([])

  const charger = useCallback(() => {
    createClient().from('automation_logs').select('type,payload,created_at').in('type', ['campagne', 'email_open']).order('created_at', { ascending: false }).limit(300).then(({ data }) => {
      const rows = (data ?? []) as { type: string; payload: Record<string, unknown> | null; created_at: string }[]
      const vus: Record<string, number> = {}
      for (const r of rows) { const c = r.type === 'email_open' && r.payload?.campaign as string; if (c) vus[c] = (vus[c] || 0) + 1 }
      setPassees(rows.filter(r => r.type === 'campagne').map(r => { const p = r.payload || {}, id = (p.id as string) || r.created_at; return { id, subject: (p.subject as string) || 'Sans objet', sent: (p.sent as number) || 0, at: (p.at as string) || r.created_at, opens: vus[id] || 0 } }))
    })
  }, [])
  useEffect(() => { charger(); newsletterService.getAll().then(n => setAbonnes(n.filter(x => x.actif).length)).catch(() => setAbonnes(null)) }, [charger])

  const noms = [...new Set([...`${objet} ${texte}`.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]))]
  const remplir = (t: string) => t.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k]?.trim() || `[${NOMS[k] || k}]`)
  const manque = noms.filter(n => !vars[n]?.trim())
  const pret = !!objet.trim() && !!texte.trim() && !manque.length

  const envoyer = async (test: boolean) => {
    if (!test && !(await confirmer({ titre: `Envoyer à ${pluriel(abonnes!, 'personne')} ?`, texte: `« ${remplir(objet)} » part tout de suite. Un envoi ne peut pas être rattrapé.`, action: 'Envoyer maintenant' }))) return
    setOccupe(test ? 'test' : 'envoi')
    try {
      const r = await fetch('/api/cms/campagne', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject: remplir(objet), body: remplir(texte), test }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.error || 'L’email n’est pas parti.')
      if (test) toast.success('Email de test envoyé dans votre boîte.')
      else { toast.success(`Envoyé à ${pluriel(d.sent, 'personne')}.`); setObjet(''); setTexte(''); setVars({}); setTimeout(charger, 800) }
    } catch (e) { toast.error(message(e)) } finally { setOccupe('') }
  }

  return (
    <>
      <Tete titre="Écrire aux abonnés">{abonnes === null ? null : abonnes ? `Cet email partira à ${pluriel(abonnes, 'abonné')} de la newsletter.` : 'Aucun abonné pour l’instant. Vous pouvez préparer votre texte et vous envoyer un test.'}</Tete>
      <div className="bo-fiche">
        <div className="bo-pile">
          <Champ label="Partir d’un modèle"><select className="bo-in" value="" onChange={e => { const m = MODELES.find(x => x.k === e.target.value); if (m) { setObjet(m.objet); setTexte(m.texte) } }}><option value="">Page blanche</option>{MODELES.map(m => <option key={m.k} value={m.k}>{m.l}</option>)}</select></Champ>
          {noms.map(n => <Champ key={n} label={NOMS[n] || n}><input className="bo-in" value={vars[n] || ''} onChange={e => setVars(p => ({ ...p, [n]: e.target.value }))} /></Champ>)}
          <Champ label="Objet"><input className="bo-in" value={objet} onChange={e => setObjet(e.target.value)} /></Champ>
          <Champ label="Message"><textarea className="bo-in" rows={12} value={texte} onChange={e => setTexte(e.target.value)} /></Champ>
          <div className="bo-rang">
            <Btn v="contour" disabled={!pret || !!occupe} onClick={() => envoyer(true)}>{occupe === 'test' ? 'Envoi…' : 'M’envoyer un test'}</Btn>
            <Btn disabled={!pret || !abonnes || !!occupe} onClick={() => envoyer(false)}>{occupe === 'envoi' ? 'Envoi…' : 'Envoyer aux abonnés'}</Btn>
          </div>
          {!pret && (objet || texte) && <p className="bo-note">{manque.length ? `Il reste à remplir : ${manque.map(n => (NOMS[n] || n).toLowerCase()).join(', ')}.` : 'L’objet et le message sont nécessaires.'}</p>}
        </div>
        <aside className="bo-cote bo-seul-grand">
          <h2>Aperçu</h2>
          <div className="bo-encart" style={{ marginTop: 14 }}><h3>{objet ? remplir(objet) : 'Objet de l’email'}</h3><p style={{ whiteSpace: 'pre-wrap', marginTop: 12, overflowWrap: 'anywhere' }}>{texte ? remplir(texte) : 'Votre texte s’affiche ici pendant que vous l’écrivez.'}</p></div>
        </aside>
      </div>
      <section className="bo-section"><h2>Déjà envoyés</h2>
        {passees.length ? <div className="bo-liste">{passees.map(c => <Ligne key={c.id} titre={c.subject} sous={jour(c.at)} milieu={pluriel(c.sent, 'destinataire')} etat={<Etat>{c.opens ? pluriel(c.opens, 'ouverture') : 'Aucune ouverture'}</Etat>} />)}</div> : <Vide titre="Aucun envoi pour l’instant." />}
      </section>
    </>
  )
}
