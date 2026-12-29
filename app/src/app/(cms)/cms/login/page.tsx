'use client'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Btn, Champ } from '@/components/cms/ui'
import { Symbole } from '@/components/cms/Symbole'

type Mode = 'login' | 'forgot' | 'sent' | 'recovery' | 'mfa'
const TITRES: Record<Mode, string> = { login: 'Connexion', mfa: 'Code de vérification', forgot: 'Mot de passe oublié', sent: 'Email envoyé', recovery: 'Nouveau mot de passe' }

export default function CmsLoginPage() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [voir, setVoir] = useState(false)
  const [mfaCode, setMfaCode] = useState('')
  const [facteur, setFacteur] = useState({ factorId: '', challengeId: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const [sb] = useState(() => createClient())

  // Arrivée par le lien reçu par email : choix du nouveau mot de passe.
  useEffect(() => {
    const { data: sub } = sb.auth.onAuthStateChange(event => { if (event === 'PASSWORD_RECOVERY') setMode('recovery') })
    return () => sub.subscription.unsubscribe()
  }, [sb])
  const aller = (m: Mode) => { setMode(m); setError('') }

  const connexion = async (e: FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    const { error } = await sb.auth.signInWithPassword({ email, password })
    if (error) { setError(/fetch|network/i.test(error.message) ? 'Connexion impossible. Vérifiez votre accès à internet.' : 'Email ou mot de passe incorrect.'); setLoading(false); return }
    // Double authentification : demander le code à 6 chiffres si elle est active.
    try {
      const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel()
      if (aal?.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
        const { data: factors } = await sb.auth.mfa.listFactors()
        const totp = factors?.totp?.[0]
        if (totp) {
          const { data: ch, error: chErr } = await sb.auth.mfa.challenge({ factorId: totp.id })
          if (!chErr && ch) { setFacteur({ factorId: totp.id, challengeId: ch.id }); setMode('mfa'); setLoading(false); return }
        }
      }
    } catch { /* pas de double authentification : connexion normale */ }
    router.replace('/cms/dashboard')
  }
  const code = async (e: FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true)
    const { error } = await sb.auth.mfa.verify({ ...facteur, code: mfaCode.trim() })
    setLoading(false)
    if (error) { setError('Code incorrect ou expiré. Saisissez le code affiché maintenant.'); return }
    router.replace('/cms/dashboard')
  }
  const oubli = async (e: FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/cms/login` })
    setLoading(false)
    if (error) { setError('L’email n’est pas parti. Réessayez dans une minute.'); return }
    setMode('sent')
  }
  const nouveau = async (e: FormEvent) => {
    e.preventDefault(); setError('')
    if (password.length < 8) { setError('Le mot de passe doit compter au moins 8 caractères.'); return }
    if (password !== password2) { setError('Les deux mots de passe sont différents.'); return }
    setLoading(true)
    const { error } = await sb.auth.updateUser({ password })
    setLoading(false)
    if (error) { setError('Le mot de passe n’a pas été changé. Demandez un nouveau lien.'); return }
    router.replace('/cms/dashboard')
  }

  const mdp = (label: string, v: string, set: (s: string) => void, auto: string, aide?: ReactNode) => (
    <Champ label={label} aide={aide}><input className="bo-in" type={voir ? 'text' : 'password'} value={v} onChange={e => set(e.target.value)} required autoComplete={auto} aria-invalid={!!error || undefined} /></Champ>
  )
  const adresse = <Champ label="Email"><input className="bo-in" type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username" aria-invalid={(!!error && mode === 'login') || undefined} /></Champ>
  const afficher = <label className="bo-coche"><input type="checkbox" checked={voir} onChange={e => setVoir(e.target.checked)} />Afficher le mot de passe</label>
  const alerte = error && <p className="bo-alerte" role="alert">{error}</p>

  return (
    <div className="bo-entree">
      <div className="bo-entree-marque"><Symbole /></div>
      <main>
        <h1>{TITRES[mode]}</h1>
        {mode === 'login' && <form onSubmit={connexion} className="bo-pile">{adresse}{mdp('Mot de passe', password, setPassword, 'current-password')}{afficher}{alerte}
          <div className="bo-rang"><Btn type="submit" disabled={loading}>{loading ? 'Connexion…' : 'Se connecter'}</Btn><Btn v="texte" onClick={() => aller('forgot')}>Mot de passe oublié</Btn></div></form>}
        {mode === 'mfa' && <form onSubmit={code} className="bo-pile"><Champ label="Code à 6 chiffres" aide="Il s’affiche dans votre application d’authentification."><input className="bo-in" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={mfaCode} onChange={e => setMfaCode(e.target.value.replace(/\D/g, ''))} required autoFocus /></Champ>{alerte}
          <Btn type="submit" disabled={loading || mfaCode.length < 6}>{loading ? 'Vérification…' : 'Valider'}</Btn></form>}
        {mode === 'forgot' && <form onSubmit={oubli} className="bo-pile"><p className="bo-note">Vous recevrez un lien pour choisir un nouveau mot de passe.</p>{adresse}{alerte}
          <div className="bo-rang"><Btn type="submit" disabled={loading}>{loading ? 'Envoi…' : 'Recevoir le lien'}</Btn><Btn v="texte" onClick={() => aller('login')}>Annuler</Btn></div></form>}
        {mode === 'sent' && <div className="bo-pile"><p className="bo-note">Si un compte existe pour {email}, le lien arrive dans quelques minutes. Regardez aussi les courriers indésirables.</p><Btn v="contour" onClick={() => aller('login')}>Revenir à la connexion</Btn></div>}
        {mode === 'recovery' && <form onSubmit={nouveau} className="bo-pile">{mdp('Nouveau mot de passe', password, setPassword, 'new-password', '8 caractères au minimum.')}{mdp('Le même, une seconde fois', password2, setPassword2, 'new-password')}{afficher}{alerte}
          <Btn type="submit" disabled={loading}>{loading ? 'Enregistrement…' : 'Enregistrer'}</Btn></form>}
      </main>
    </div>
  )
}
