'use client'
// Éléments des formulaires de contenu : image, case, liste répétée.
import { useState, type ReactNode } from 'react'
import { Btn, message, toast } from './ui'

export const Retour = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => <button type="button" className="bo-retour" onClick={onClick}>{children}</button>

export const Coche = ({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) => (
  <label className="bo-coche"><input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />{children}</label>
)

export function Image({ label, value, onChange, envoyer }: { label: string; value: string; onChange: (url: string) => void; envoyer: (f: File) => Promise<string> }) {
  const [occupe, setOccupe] = useState(false)
  const choisir = async (f?: File) => {
    if (!f) return
    setOccupe(true)
    try { onChange(await envoyer(f)) } catch (e) { toast.error(`L’image n’a pas été envoyée. ${message(e)}`) } finally { setOccupe(false) }
  }
  return (
    <div className="bo-champ large">
      <span className="bo-lab">{label}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value && <img src={value} alt="" className="bo-vignette" />}
      <div className="bo-rang">
        <label className="bo-btn bo-btn-contour bo-fichier">{occupe ? 'Envoi…' : value ? 'Remplacer' : 'Choisir une image'}<input type="file" accept="image/*" disabled={occupe} onChange={e => { choisir(e.target.files?.[0]); e.target.value = '' }} /></label>
        <input className="bo-in" style={{ flex: '1 1 220px', width: 'auto' }} aria-label={`${label}, adresse`} placeholder="ou l’adresse d’une image" value={value} onChange={e => onChange(e.target.value)} />
        {value && <Btn v="texte" onClick={() => onChange('')}>Retirer</Btn>}
      </div>
    </div>
  )
}

export function Repeteur<T extends object>({ titre, ajouter, items, neuf, onChange, ordre, children }: { ordre?: boolean; titre: string; ajouter: string; items: T[]; neuf: T | (() => T); onChange: (v: T[]) => void; children: (item: T, set: (c: Partial<T>) => void) => ReactNode }) {
  return (
    <fieldset className="large bo-repete">
      <legend>{titre}</legend>
      {items.map((x, i) => (
        <div key={i}>{children(x, c => onChange(items.map((y, j) => (j === i ? { ...y, ...c } : y))))}<div className="bo-rang"><Btn v="texte" onClick={() => onChange(items.filter((_, j) => j !== i))}>Retirer</Btn>{ordre && i > 0 && <Btn v="texte" onClick={() => { const v = [...items]; [v[i - 1], v[i]] = [v[i], v[i - 1]]; onChange(v) }}>Monter</Btn>}</div></div>
      ))}
      <Btn v="contour" onClick={() => onChange([...items, typeof neuf === 'function' ? neuf() : { ...neuf }])}>{ajouter}</Btn>
    </fieldset>
  )
}
