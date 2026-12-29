'use client'
import { useState, useRef, useEffect, useCallback } from 'react'

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Dictée vocale via l'API navigateur (Web Speech API) — 100 % gratuit, sans clé,
 * fonctionne dans Chrome. Bouton Enregistrer → Arrêter ; le texte transcrit
 * (fr-FR) est renvoyé en continu via onResult. Réutilisable partout (cockpit de
 * validation, fiches, réponses…).
 */
export default function VoiceInput({
  onResult,
  label = 'Dicter',
  className = '',
}: {
  onResult: (text: string) => void
  label?: string
  className?: string
}) {
  const [supported, setSupported] = useState(true)
  const [listening, setListening] = useState(false)
  const recRef = useRef<any>(null)
  const finalRef = useRef('')
  // On garde le callback dans une ref pour ne PAS recréer la reconnaissance à chaque rendu.
  const cbRef = useRef(onResult)
  useEffect(() => { cbRef.current = onResult }, [onResult])

  useEffect(() => {
    const SR = (typeof window !== 'undefined') && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
    if (!SR) { setSupported(false); return }
    const rec = new SR()
    rec.lang = 'fr-FR'
    rec.continuous = true
    rec.interimResults = true
    rec.onresult = (e: any) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) finalRef.current += t + ' '
        else interim += t
      }
      cbRef.current((finalRef.current + interim).trim())
    }
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    recRef.current = rec
    return () => { try { rec.stop() } catch { /* déjà arrêté */ } }
  }, [])

  const toggle = useCallback(() => {
    const rec = recRef.current
    if (!rec) return
    if (listening) {
      try { rec.stop() } catch { /* noop */ }
      setListening(false)
    } else {
      finalRef.current = ''
      try { rec.start(); setListening(true) } catch { /* déjà démarré */ }
    }
  }, [listening])

  if (!supported) return null
  return <button type="button" onClick={toggle} aria-pressed={listening} className={`bo-btn bo-btn-contour ${className}`}>{listening ? 'Arrêter la dictée' : label}</button>
}
