'use client'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { createClient } from '@/lib/supabase'
import { Btn, Champ, Chargement, Ligne, Tete, confirmer, toast } from '@/components/cms/ui'

type Facteur = { id: string; friendly_name?: string | null; status: string }

export default function SecuritePage() {
  const [sb] = useState(createClient)
  const [facteurs, setFacteurs] = useState<Facteur[] | null>(null)
  const [ajout, setAjout] = useState<{ id: string; qr: string; cle: string } | null>(null)
  const [code, setCode] = useState('')
  const [occupe, setOccupe] = useState(false)
  const [erreur, setErreur] = useState('')
  const charger = useCallback(async () => {
    const { data, error } = await sb.auth.mfa.listFactors()
    if (error) setErreur('L’état de la double authentification n’a pas pu être lu.')
    // `all` contient aussi les activations commencées et jamais terminées.
    setFacteurs((data?.all ?? []).filter(f => f.factor_type === 'totp') as Facteur[])
  }, [sb])
  useEffect(() => { charger() }, [charger])

  const actifs = (facteurs || []).filter(f => f.status === 'verified')
  const commencer = async () => {
    setErreur(''); setOccupe(true)
    for (const f of (facteurs || []).filter(f => f.status !== 'verified')) await sb.auth.mfa.unenroll({ factorId: f.id }).catch(() => {})
    const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: `Téléphone ${new Date().toISOString().slice(0, 16)}` })
    setOccupe(false)
    if (error || !data) { setErreur('L’activation n’a pas démarré. Réessayez dans un instant.'); return }
    setAjout({ id: data.id, qr: data.totp.qr_code, cle: data.totp.secret })
  }
  const valider = async (e: FormEvent) => {
    e.preventDefault(); if (!ajout) return
    setErreur(''); setOccupe(true)
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: ajout.id, code: code.trim() })
    setOccupe(false)
    if (error) { setErreur('Ce code n’est pas le bon. Attendez le suivant et réessayez.'); return }
    setAjout(null); setCode(''); toast.success('Double authentification activée.'); charger()
  }
  const retirer = async (id: string) => {
    if (!(await confirmer({ titre: 'Désactiver la double authentification ?', texte: 'Votre mot de passe suffira alors pour entrer dans le back-office.', action: 'Désactiver', danger: true }))) return
    const { error } = await sb.auth.mfa.unenroll({ factorId: id })
    if (error) toast.error('La désactivation a échoué.'); else toast.success('Double authentification désactivée.')
    charger()
  }
  return (
    <>
      <Tete titre="Sécurité" actions={facteurs && !actifs.length && !ajout && <Btn onClick={commencer} disabled={occupe}>{occupe ? 'Préparation…' : 'Activer'}</Btn>}>
        {actifs.length ? 'La double authentification est active. Un code de votre téléphone est demandé à chaque connexion.' : facteurs ? 'La double authentification n’est pas active. Une fois activée, un code de votre téléphone sera demandé en plus du mot de passe.' : null}
      </Tete>
      {erreur && <p className="bo-alerte" role="alert" style={{ marginBottom: 20 }}>{erreur}</p>}
      {!facteurs ? <Chargement /> : actifs.length ? <div className="bo-liste">{actifs.map(f => <Ligne key={f.id} titre={f.friendly_name || 'Application d’authentification'} etat="Active" fin={<button type="button" onClick={() => retirer(f.id)}>Désactiver</button>} />)}</div>
        : ajout && <div className="bo-duo egal">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <section><h2>1. Scannez ce code</h2><p className="bo-note">Avec Google Authenticator ou une autre application du même type.</p><img src={ajout.qr} alt="QR code d’activation" width={220} height={220} style={{ margin: '18px 0' }} /><p className="bo-note" style={{ overflowWrap: 'anywhere' }}>Ou saisissez cette clé : {ajout.cle}</p></section>
          <section><h2>2. Entrez le code affiché</h2><form onSubmit={valider} className="bo-pile"><Champ label="Code à six chiffres"><input className="bo-in" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} /></Champ><div className="bo-rang" style={{ marginTop: 20 }}><Btn type="submit" disabled={occupe || code.length < 6}>{occupe ? 'Vérification…' : 'Activer'}</Btn><Btn v="texte" onClick={() => { setAjout(null); setCode(''); setErreur('') }}>Annuler</Btn></div></form></section>
        </div>}
    </>
  )
}
