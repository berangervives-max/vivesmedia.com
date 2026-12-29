import type { ComponentType, CSSProperties } from 'react'

export type Kpi = { label: string; value: string | number; hint?: string; icon?: ComponentType<{ className?: string; style?: CSSProperties }>; color?: string }

/** Rangée de chiffres, aux couleurs du back-office. */
export default function Kpis({ items }: { items: Kpi[] }) {
  if (!items.length) return null
  return <div className="bo-chiffres">{items.map(k => <div key={k.label}><b>{k.value}</b><span>{k.label}{k.hint ? `, ${k.hint}` : ''}</span></div>)}</div>
}
