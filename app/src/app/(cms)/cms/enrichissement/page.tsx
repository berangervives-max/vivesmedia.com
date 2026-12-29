'use client'
import { useCallback, useEffect, useState } from 'react'
import { Btn, Chargement, Chiffres, Erreur, Etat, Ligne, Tete, Vide, ilYA } from '@/components/cms/ui'

type Stats = { total: number; sansCoord: number; avecTel: number; avecMail: number; avecLesDeux: number; strictTraites: number; sansSite: number; recent: { entreprise: string; type: 'email' | 'tel' | 'both'; detail: string; when: string }[] }

/** Où en est la recherche des emails et téléphones, faite sur le site officiel de chaque entreprise. */
export default function CoordonneesPage() {
  const [s, setS] = useState<Stats | null>(null)
  const [erreur, setErreur] = useState(false)
  const charger = useCallback(() => { fetch('/api/cms/enrichissement').then(r => { if (!r.ok) throw 0; return r.json() }).then(d => { setS(d); setErreur(false) }).catch(() => setErreur(true)) }, [])
  useEffect(() => { charger(); const t = setInterval(() => { if (!document.hidden) charger() }, 60000); return () => clearInterval(t) }, [charger])
  if (erreur || !s) return <><Tete titre="Coordonnées" />{erreur ? <Erreur onRetry={charger} /> : <Chargement />}</>
  const pc = (n: number) => (s.total ? Math.round(n / s.total * 100) : 0), nb = (n: number) => n.toLocaleString('fr-FR')
  return (
    <>
      <Tete titre="Coordonnées" actions={<Btn v="contour" href="/cms/clients?vue=sans">Voir les contacts à compléter</Btn>}>{nb(s.total - s.sansCoord)} contacts sur {nb(s.total)} ont un email ou un téléphone. Les coordonnées viennent du site officiel de chaque entreprise.</Tete>
      <Chiffres items={[{ v: nb(s.avecTel), l: 'Avec téléphone' }, { v: nb(s.avecMail), l: 'Avec email' }, { v: nb(s.avecLesDeux), l: 'Avec les deux' }, { v: nb(s.sansCoord), l: 'Sans coordonnées' }]} />
      <section><h2>Part des contacts joignables</h2><div className="bo-jauges large" style={{ marginTop: 14 }}>
        {([['Téléphone', s.avecTel], ['Email', s.avecMail], ['Fiches déjà vérifiées', s.strictTraites]] as [string, number][]).map(([l, n]) => <div key={l}><span>{l}</span><span className="fond"><i style={{ width: `${pc(n)}%` }} /></span><b>{pc(n)} %</b></div>)}</div>
        {s.sansSite > 0 && <p className="bo-note" style={{ marginTop: 14 }}>{nb(s.sansSite)} entreprises vérifiées n’ont pas de site officiel.</p>}</section>
      <section className="bo-section"><h2>Dernières trouvailles</h2>
        {s.recent.length ? <div className="bo-liste">{s.recent.map((r, i) => <Ligne key={i} titre={r.entreprise} sous={r.type === 'both' ? 'Email et téléphone' : r.type === 'email' ? 'Email' : 'Téléphone'} milieu={r.detail} etat={<Etat>{r.when ? ilYA(r.when) : ''}</Etat>} />)}</div> : <Vide titre="Rien de nouveau.">Les emails et téléphones trouvés s’ajoutent ici.</Vide>}</section>
    </>
  )
}
