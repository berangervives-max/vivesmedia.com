'use client'
// Éléments communs du back-office (charte V2). Styles : app/(cms)/cms.css
import Link from 'next/link'
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'

export { toast } from 'sonner'

type Variante = 'encre' | 'contour' | 'texte' | 'danger'
type BtnProps = { v?: Variante; href?: string; externe?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>
export function Btn({ v = 'encre', href, externe, children, className = '', type = 'button', ...p }: BtnProps) {
  const cls = `bo-btn bo-btn-${v} ${className}`.trim()
  if (href && externe) return <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
  if (href && /^(tel|mailto|sms):/.test(href)) return <a href={href} className={cls} onClick={p.onClick as never}>{children}</a>
  if (href) return <Link href={href} className={cls}>{children}</Link>
  return <button type={type} className={cls} {...p}>{children}</button>
}

export function Tete({ titre, children, actions, retour }: { titre: ReactNode; children?: ReactNode; actions?: ReactNode; retour?: { href: string; label: string } }) {
  return (
    <>
      {retour && <Link href={retour.href} className="bo-retour">{retour.label}</Link>}
      <header className="bo-tete">
        <div className="bo-tete-texte"><h1>{titre}</h1>{children && <p>{children}</p>}</div>
        {actions && <div className="bo-tete-actions">{actions}</div>}
      </header>
    </>
  )
}

export function Onglets<K extends string>({ items, value, onChange, label }: { items: { k: K; l: string; n?: number; mobile?: boolean }[]; value: K; onChange: (k: K) => void; label: string }) {
  return (
    <div className="bo-onglets" role="group" aria-label={label}>
      {items.map(i => (
        <button key={i.k} type="button" className={i.mobile ? "bo-seul-mobile" : undefined} aria-pressed={value === i.k} onClick={() => onChange(i.k)}>
          {i.l}{i.n !== undefined && <span>{i.n.toLocaleString('fr-FR')}</span>}
        </button>
      ))}
    </div>
  )
}

/** État écrit. `du` ajoute le seul repère orange du back-office : une réponse est attendue. */
export function Etat({ du, children }: { du?: boolean; children: ReactNode }) {
  return <span className="bo-etat" data-du={du || undefined}>{du && <i className="bo-point" aria-hidden />}{children}</span>
}

export function Ligne({ href, onClick, titre, sous, milieu, etat, fin }: { href?: string; onClick?: () => void; titre: ReactNode; sous?: ReactNode; milieu?: ReactNode; etat?: ReactNode; fin?: ReactNode }) {
  return (
    <div className={`bo-ligne${milieu === undefined ? ' deux' : ''}`} data-lien={href || onClick ? '' : undefined}>
      <div style={{ minWidth: 0 }}>
        {href ? <Link href={href} className="bo-l-titre">{titre}</Link>
          : onClick ? <button type="button" onClick={onClick} className="bo-l-titre">{titre}</button>
            : <span className="bo-l-titre">{titre}</span>}
        {sous && <div className="bo-l-sous">{sous}</div>}
      </div>
      {milieu !== undefined && <div className="bo-l-mid">{milieu}</div>}
      <div style={{ minWidth: 0 }}>{typeof etat === 'string' ? <Etat>{etat}</Etat> : etat}</div>
      <div className="bo-l-fin">{fin}</div>
    </div>
  )
}

export function Vide({ titre, children, action }: { titre: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="bo-vide"><strong>{titre}</strong>{children && <p>{children}</p>}{action}</div>
}
export const Chargement = () => <p className="bo-note" role="status" style={{ padding: '28px 0' }}>Chargement…</p>
export function Erreur({ onRetry, quoi = 'Les données' }: { onRetry?: () => void; quoi?: string }) {
  return <Vide titre={`${quoi} n’ont pas pu être chargées.`} action={onRetry && <Btn v="contour" onClick={onRetry}>Réessayer</Btn>}>Rien n’est perdu. La base de données n’a pas répondu.</Vide>
}

export function Champ({ label, aide, erreur, large, children }: { label: string; aide?: ReactNode; erreur?: string; large?: boolean; children: ReactNode }) {
  return (
    <label className={`bo-champ${large ? ' large' : ''}`}>
      <span className="bo-lab">{label}</span>{children}
      {erreur ? <span className="bo-err" role="alert">{erreur}</span> : aide ? <span className="bo-aide">{aide}</span> : null}
    </label>
  )
}

export function Chiffres({ items }: { items: { v: ReactNode; l: string }[] }) {
  return <div className="bo-chiffres">{items.map(i => <div key={i.l}><b>{i.v}</b><span>{i.l}</span></div>)}</div>
}

export function Infos({ items }: { items: [string, ReactNode][] }) {
  const pleins = items.filter(([, v]) => v !== '' && v !== null && v !== undefined && v !== false)
  if (!pleins.length) return <p className="bo-note">Rien de renseigné.</p>
  return <dl className="bo-infos">{pleins.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
}

// ── Confirmation : `if (!(await confirmer({...}))) return` ──
type Demande = { titre: string; texte?: string; action: string; danger?: boolean }
let ouvrir: ((d: Demande, r: (ok: boolean) => void) => void) | null = null
export const confirmer = (d: Demande) => new Promise<boolean>(r => (ouvrir ? ouvrir(d, r) : r(false)))

export function Confirmation() {
  const ref = useRef<HTMLDialogElement>(null)
  const rep = useRef<(ok: boolean) => void>(() => {})
  const [d, setD] = useState<Demande | null>(null)
  useEffect(() => {
    ouvrir = (dem, r) => { rep.current(false); rep.current = r; setD(dem); ref.current?.showModal() }
    return () => { ouvrir = null }
  }, [])
  const fin = (ok: boolean) => { const r = rep.current; rep.current = () => {}; ref.current?.close(); r(ok) }
  return (
    <dialog ref={ref} className="bo-dialogue" aria-labelledby="bo-dlg" onClose={() => fin(false)}>
      <h2 id="bo-dlg">{d?.titre}</h2>
      <p>{d?.texte}</p>
      <div><Btn v={d?.danger ? 'danger' : 'encre'} onClick={() => fin(true)}>{d?.action}</Btn><Btn v="texte" onClick={() => fin(false)}>Annuler</Btn></div>
    </dialog>
  )
}

// ── Formats ──
export const euro = (n: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2 }).format(Number(n) || 0)
export const jour = (iso?: string | null, an = true) => iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', ...(an ? { year: 'numeric' } : {}) }) : ''
export const quand = (iso: string) => new Date(iso).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
export const moment = (iso: string) => new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export function ilYA(iso: string) {
  const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 864e5)
  return n <= 0 ? 'aujourd’hui' : n === 1 ? 'hier' : n < 31 ? `il y a ${n} jours` : `le ${jour(iso)}`
}
export const pluriel = (n: number, un: string, plusieurs = `${un}s`) => `${n.toLocaleString('fr-FR')} ${n > 1 ? plusieurs : un}`
export const message = (e: unknown) => (e instanceof Error ? e.message : (e as { message?: string })?.message) || 'Une erreur est survenue.'
/** Valeur d'un champ date et heure (heure locale de l'ordinateur) vers une date complète. */
export const versIso = (local: string) => new Date(local).toISOString()
export const versChamp = (iso: string) => { const d = new Date(iso); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` }
