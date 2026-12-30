'use client'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

const E = [
  { t: 'Votre entreprise', v: 'Vous donnez l’adresse de votre site.', g: 'Le guide prépare vos textes, vos liens et vos recherches.' },
  { t: 'Trouver la fiche', v: 'Vous collez une recherche dans ChatGPT.', g: 'Le guide dit quoi faire si la fiche existe, si elle manque ou si quelqu’un la gère déjà.' },
  { t: 'Prouver votre lien', v: 'Vous ajoutez une ligne chez votre fournisseur de domaine.', g: 'Le guide trouve ce fournisseur, ouvre sa page et vérifie que la ligne est visible.' },
  { t: 'Préparer les textes', v: 'Vous relisez.', g: 'La demande est déjà écrite dans ChatGPT. Le guide range la réponse, case par case.' },
  { t: 'Vérifier votre identité', v: 'Vous présentez votre pièce d’identité à OpenAI.', g: 'Le guide ouvre la page officielle de votre entreprise et signale les erreurs de saisie.' },
  { t: 'Remplir et publier', v: 'Vous collez, vous contrôlez, vous publiez.', g: 'Votre logo et votre photo ressortent au bon format.' },
  { t: 'Suivre les résultats', v: 'Vous regardez vos chiffres une fois par mois.', g: 'La formule pour Data Studio et les questions à poser sont prêtes.' },
]

/** Sur ordinateur, l’écran du guide reste en place et change avec l’étape. Sur téléphone, les étapes glissent. */
export default function SeptEtapes() {
  const [n, setN] = useState(0)
  const liste = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const li = [...(liste.current?.children ?? [])] as HTMLElement[]
    let f = 0
    const maj = () => {
      f = 0
      const l = liste.current
      if (!l) return
      // Téléphone : la carte la plus proche du bord gauche. Ordinateur : l’étape au milieu de l’écran.
      const glisse = l.scrollWidth > l.clientWidth + 10
      const d = li.map(e => { const r = e.getBoundingClientRect(); return glisse ? Math.abs(r.left - 20) : Math.abs((r.top + r.bottom) / 2 - innerHeight / 2) })
      setN(d.indexOf(Math.min(...d)))
    }
    const on = () => { f ||= requestAnimationFrame(maj) }
    const l = liste.current
    maj(); addEventListener('scroll', on, { passive: true }); l?.addEventListener('scroll', on, { passive: true })
    return () => { removeEventListener('scroll', on); l?.removeEventListener('scroll', on); cancelAnimationFrame(f) }
  }, [])
  return (
    <div className="fe">
      <ol ref={liste}>
        {E.map((e, i) => (
          <li key={e.t} data-on={i === n}>
            <span className="fe-m"><Image quality={90} src={`/images/vm/guide/mobile-${i + 1}.webp`} alt="" width={780} height={1440} sizes="(max-width: 900px) 78vw, 1px" /></span>
            <h3><span>{i + 1}</span>{e.t}</h3>
            <dl><div><dt>Vous</dt><dd>{e.v}</dd></div><div><dt>Le guide</dt><dd>{e.g}</dd></div></dl>
          </li>
        ))}
      </ol>
      <p className="fe-c" aria-hidden="true">{n + 1} sur 7<i><b style={{ transform: `scaleX(${(n + 1) / 7})` }} /></i></p>
      <div className="fe-e">
        <div>
          {E.map((e, i) => <Image key={e.t} quality={90} data-on={i === n} data-av={i < n} src={`/images/vm/guide/pc-${i + 1}.webp`} alt={i === n ? `Le guide à l’étape « ${e.t} »` : ''} width={2040} height={1275} sizes="(max-width: 900px) 1px, 60vw" />)}
        </div>
      </div>
    </div>
  )
}
