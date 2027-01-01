'use client'
import { useEffect, useRef } from 'react'
import { compter } from './mouvement'

/** Un nombre qui rejoint sa nouvelle valeur au lieu de sauter. */
export default function Nombre({ v }: { v: number }) {
  const e = useRef<HTMLSpanElement>(null)
  const avant = useRef(v)
  useEffect(() => { const de = avant.current; avant.current = v; return compter(e.current, de, v, 500) }, [v])
  return <span ref={e} style={{ fontVariantNumeric: 'tabular-nums' }}>{v}</span>
}
