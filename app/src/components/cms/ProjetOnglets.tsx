'use client'
import { useState, type ReactNode } from 'react'
import { Onglets } from './ui'

/** Les onglets d'un projet. Le contenu est préparé par la page, côté serveur. */
export default function ProjetOnglets({ items }: { items: { k: string; l: string; n?: number; c: ReactNode }[] }) {
  const [vue, setVue] = useState(items[0].k)
  return <div className="bo-section"><Onglets label="Rubriques du projet" value={vue} onChange={setVue} items={items.map(({ k, l, n }) => ({ k, l, n }))} />{items.map(i => <div key={i.k} hidden={i.k !== vue} style={{ paddingTop: 28 }}>{i.c}</div>)}</div>
}
