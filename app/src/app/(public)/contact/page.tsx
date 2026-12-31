'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowUpRight, AlertCircle, Check } from 'lucide-react'
import { track } from '@/lib/analytics'
import { openBooking } from '@/lib/booking'
import { Ouverture } from '@/components/vm/Blocs'
import { net } from '@/components/vm/texte'
import { BESOINS } from '@/data/offres-data'

/** Icône WhatsApp (bulle officielle) — pas d’emoji, cohérent avec le reste des icônes du site. */
function WhatsAppIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style}>
      <path d="M12 2C6.5 2 2 6.5 2 12c0 1.9.5 3.6 1.5 5.2L2 22l4.9-1.5C8.5 21.5 10.2 22 12 22c5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .9.9-2.9-.2-.3C4.2 15 3.8 13.5 3.8 12c0-4.5 3.7-8.2 8.2-8.2s8.2 3.7 8.2 8.2-3.7 8.2-8.2 8.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.7.8-.8.9-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.5-.5-1-1.1-1.4-1.8-.1-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.1.2-.3.2-.4.1-.2 0-.3 0-.5-.1-.1-.6-1.5-.8-2-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 2 3 4.8 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3z"/>
    </svg>
  )
}

/** Code de vérification en 6 cases séparées (pattern standard OTP) plutôt qu’un champ texte générique. */
function OtpInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '')

  const setDigit = (i: number, d: string) => {
    const tous = d.replace(/\D/g, '')
    // Code proposé par le clavier du téléphone : il arrive en entier dans la première case.
    if (tous.length >= 6) { onChange(tous.slice(0, 6)); refs.current[5]?.focus(); return }
    const clean = tous.slice(-1)
    const next = digits.slice()
    next[i] = clean
    onChange(next.join('').replace(/\s+$/, ''))
    if (clean && i < 5) refs.current[i + 1]?.focus()
  }
  const onKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus()
  }
  const onPaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted) { e.preventDefault(); onChange(pasted); refs.current[Math.min(pasted.length, 5)]?.focus() }
  }

  return (
    <div className="flex gap-2" onPaste={onPaste} role="group" aria-label="Code de vérification à 6 chiffres">
      {digits.map((d, i) => (
        <input key={i} ref={el => { refs.current[i] = el }} value={d} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
          name={`otp-${i}`} id={`otp-${i}`} aria-label={`Chiffre ${i + 1} sur 6`}
          onChange={e => setDigit(i, e.target.value)} onKeyDown={e => onKeyDown(i, e)}
          className="w-11 h-13 sm:w-12 sm:h-14 rounded-md border-2 border-border text-center text-lg font-semibold tabular-nums focus:outline-none focus:border-foreground/40 focus:ring-2 transition-colors"
          style={{ ['--tw-ring-color' as string]: '#141414', borderColor: d ? '#141414' : '#bbbbb7', background: '#fff' }} />
      ))}
    </div>
  )
}

const choix = (besoin: string) => (BESOINS.find(b => b.id === besoin)?.offres ?? []).filter(o => o.id !== 'guides').map(o => ({ id: o.id, label: net(o.nom), desc: net(o.prix) }))
/** Les offres vendues sur devis ou en ligne, rangées comme sur /services. Les guides s’achètent directement. */
const GROUPES = [
  { nom: 'Commencer', types: [{ id: 'a-definir', label: 'Je ne sais pas encore', desc: 'On en parle ensemble' }, ...choix('commencer')] },
  ...BESOINS.slice(1).map(b => ({ nom: b.court, types: choix(b.id) })),
]
const PROJECT_TYPES = GROUPES.flatMap(g => g.types)
/** Le budget n’est demandé que si le prix dépend du projet. */
const PRIX_VARIABLE = ['', 'a-definir', 'site-vitrine', 'site-catalogue', 'site-ecommerce', 'crm-automatisation']

const BUDGETS = [
  { id: 'moins-1500', label: 'Moins de 1 500 €', desc: 'Petit projet' },
  { id: '1500-3000', label: '1 500 à 3 000 €', desc: 'Site vitrine ou mission' },
  { id: '3000-6000', label: '3 000 à 6 000 €', desc: 'Catalogue ou boutique' },
  { id: '6000-plus', label: 'Plus de 6 000 €', desc: 'Projet sur mesure' },
  { id: 'non-defini', label: 'Pas encore défini', desc: 'Le devis m’aidera' },
]

const EMPTY = { nom: '', email: '', telephone: '', service: '', budget: '', message: '', website: '' }

const emailValid = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  // Vérification email par code (anti-faux email)
  const [erreur, setErreur] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [token, setToken] = useState('')
  const [code, setCode] = useState('')
  const [codeMsg, setCodeMsg] = useState<{ ok: boolean; text: string } | null>(null)
  // Chemin faible friction : rappel (nom + tél)
  const [rNom, setRNom] = useState('')
  const [rTel, setRTel] = useState('')
  const [rStatus, setRStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle')
  const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP || '').replace(/[^\d]/g, '')

  const sendRappel = async (e: React.FormEvent) => {
    e.preventDefault()
    setRStatus('loading')
    try {
      const r = await fetch('/api/rappel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom: rNom, telephone: rTel }) })
      if (!r.ok) throw new Error()
      track('devis_started', { source: 'rappel' })
      setRStatus('ok')
    } catch { setRStatus('error') }
  }

  const sendCode = async () => {
    if (!emailValid(form.email)) { setCodeMsg({ ok: false, text: 'Entrez un email valide d’abord.' }); return }
    setSending(true); setCodeMsg(null)
    try {
      const r = await fetch('/api/devis/send-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email }) })
      const d = await r.json().catch(() => ({}))
      if (r.ok && d.token) { setToken(d.token); setCodeSent(true); setCodeMsg({ ok: true, text: `Code envoyé à ${form.email}. Regardez aussi dans les indésirables.` }) }
      else setCodeMsg({ ok: false, text: d.error || 'Envoi impossible.' })
    } catch { setCodeMsg({ ok: false, text: 'Erreur réseau.' }) }
    finally { setSending(false) }
  }

  // Présélectionne le service (?service=) et la formule choisie (?formule=) passés par les boutons "Choisir"
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const param = params.get('service')
    const formule = params.get('formule')
    setForm(p => ({
      ...p,
      service: param && PROJECT_TYPES.some(t => t.id === param) ? param : p.service,
      message: formule ? `Formule souhaitée : ${formule}.\n\n${p.message}` : p.message,
    }))
  }, [])

  const startedRef = useRef(false)
  const set = (k: string, v: string) => {
    if (!startedRef.current) {
      startedRef.current = true
      track('devis_started', { source: form.service ? 'preselected' : 'direct', service: form.service || null })
    }
    if (k === 'email') { setCodeSent(false); setToken(''); setCode(''); setCodeMsg(null) }
    setForm(p => ({ ...p, [k]: v }))
  }
  const demandeBudget = PRIX_VARIABLE.includes(form.service)
  const filledCount = [form.service, form.budget || !demandeBudget, form.nom, form.email].filter(Boolean).length
  const progress = Math.round((filledCount / 4) * 100)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    try {
      const res = await fetch('/api/devis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, budget: demandeBudget ? form.budget : '', code, token }) })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error)
      track('devis_submitted', {
        service: form.service || null,
        budget: (demandeBudget && form.budget) || null,
        has_message: !!form.message.trim(),
        has_phone: !!form.telephone.trim(),
      })
      setStatus('success')
      // La page change de hauteur : sans remonter, le visiteur ne voit que le pied de page.
      window.scrollTo({ top: 0, behavior: 'instant' })
    } catch (err) {
      setErreur((err as Error).message || 'L’envoi n’a pas fonctionné. Réessayez dans un instant.')
      track('devis_failed', { reason: 'request_error', service: form.service || null })
      setStatus('error')
    }
  }

  if (status === 'success') return (
    <>
      <Ouverture titre="Votre demande est bien arrivée" texte={`Un email de confirmation vient de partir vers ${form.email}.`} />
      <div className="vm-w vm-c-ok" role="status">
        <ol className="vm-c-s"><li>Je lis votre demande</li><li>Vous recevez un devis sous 24 h, du lundi au vendredi</li><li>On en parle, sans engagement</li></ol>
        <div className="vm-c-ok-b">
          <button type="button" onClick={openBooking} className="vm-btn">Choisir un créneau de 30 min</button>
          <Link href="/realisations" className="vm-btn vm-btn-l">Voir les réalisations</Link>
        </div>
      </div>
    </>
  )

  return (
    <>
      <Ouverture titre="Parlez-moi de votre projet" texte="Deux minutes pour répondre, un devis gratuit sous 24 h." />
      <div className="vm-w vm-c">
        <div>
        <div className="vm-c-j" aria-hidden="true"><i style={{ transform: `scaleX(${progress / 100})` }} /></div>

        <form onSubmit={handleSubmit} className="vm-c-f">
          {/* Honeypot anti-bot : invisible pour un humain, rempli par les bots */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
            value={form.website} onChange={e => set('website', e.target.value)}
            className="absolute left-[-9999px] top-0 w-px h-px opacity-0" />
          <div className="vm-c-b">
            <h2>De quoi avez-vous besoin&nbsp;?</h2>
            {GROUPES.map(g => (
              <div key={g.nom} role="group" aria-label={g.nom}>
                <p className="vm-c-n">{g.nom}</p>
                <div className="vm-c-g">
                  {g.types.map(t => (
                    <button key={t.id} type="button" onClick={() => set('service', t.id)}
                      aria-pressed={form.service === t.id} className='vm-c-o'>
                      <p className="text-sm font-semibold text-foreground">{t.label}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {demandeBudget && <div className="vm-c-b">
            <h2>Budget estimé</h2>
            <div className="vm-c-g">
              {BUDGETS.map(b => (
                <button key={b.id} type="button" onClick={() => set('budget', b.id)}
                  aria-pressed={form.budget === b.id} className='vm-c-o'>
                  <p className="text-sm font-semibold text-foreground">{b.label}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{b.desc}</p>
                </button>
              ))}
            </div>
          </div>}

          <div className="vm-c-b space-y-5">
            <h2>Vos coordonnées</h2>
            <div className="grid md:grid-cols-2 gap-5">
              {[['Nom *', 'nom', 'text', true], ['Email *', 'email', 'email', true], ['Téléphone *', 'telephone', 'tel', true]].map(([label, name, type, req]) => (
                <div key={String(name)}>
                  <label htmlFor={`c-${name}`}>{String(label)}</label>
                  <input id={`c-${name}`} autoComplete={name === 'nom' ? 'name' : name === 'telephone' ? 'tel' : 'email'} required={Boolean(req)} type={String(type)} value={form[name as keyof typeof form]}
                    onChange={e => set(String(name), e.target.value)}
                    className="vm-champ" />
                </div>
              ))}
            </div>
            {/* Vérification email (anti-faux email) par code */}
            <div className="rounded-xl p-5" style={{ background: 'var(--g)' }}>
              {!codeSent ? (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[200px]">
                    <p className="text-sm font-semibold text-foreground">Confirmer votre email</p>
                    <p className="text-sm text-muted-foreground">Un code à 6 chiffres vous sera envoyé pour valider votre adresse.</p>
                  </div>
                  <button type="button" onClick={sendCode} disabled={sending || !emailValid(form.email)}
                    className="vm-btn">
                    {sending ? 'Envoi…' : 'Recevoir mon code'}
                  </button>
                </div>
              ) : (
                <div>
                  <label className="text-sm font-medium text-foreground block mb-2">Code reçu par email</label>
                  <div className="flex items-center gap-4 flex-wrap">
                    <OtpInput value={code} onChange={v => setCode(v)} />
                    {code.length === 6
                      ? <span className="text-sm text-green-600 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Prêt</span>
                      : <button type="button" onClick={sendCode} disabled={sending} className="text-sm underline text-muted-foreground">Renvoyer le code</button>}
                  </div>
                </div>
              )}
              {codeMsg && <p className="text-sm mt-3" style={{ color: codeMsg.ok ? '#16A34A' : '#DC2626' }}>{codeMsg.text}</p>}
            </div>

            <div>
              <label htmlFor="c-message">Votre projet en quelques mots</label>
              <textarea id="c-message" value={form.message} onChange={e => set('message', e.target.value)} rows={4} placeholder="Votre activité, ce que le site doit faire, une date si vous en avez une"
                className="vm-champ" />
            </div>
          </div>

          {status === 'error' && (
            <div role="alert" className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 flex-shrink-0" /> {erreur}
            </div>
          )}

          <button type="submit" disabled={status === 'loading' || !form.nom || !form.email || !form.telephone || !codeSent || code.length !== 6}
            className="vm-btn vm-c-e">
            {status === 'loading' ? 'Envoi en cours...' : !codeSent ? 'Confirmez d’abord votre email' : code.length !== 6 ? 'Saisissez le code reçu' : <><span>Envoyer ma demande</span><ArrowUpRight className="w-4 h-4" /></>}
          </button>
          <p className="text-sm text-center text-muted-foreground ">Vous recevez une confirmation par email juste après l’envoi, puis ma réponse sous 24 h.</p>
        </form>
        </div>
        <aside>
        {/* Chemin RAPIDE (faible friction) — alternative au formulaire long. Même carte blanche que le reste de la page. */}
        <div className="vm-c-r">
          <h2>Vous préférez parler ?</h2>
          <p>Laissez votre prénom et votre numéro, je vous rappelle.</p>
          {rStatus === 'ok' ? (
            <p className="text-sm flex items-center gap-2 text-white"><Check className="w-4 h-4" /> Merci {rNom} ! Je vous rappelle très vite.</p>
          ) : (
            <div className="grid gap-3">
              <form onSubmit={sendRappel} className="grid gap-3">
                <input value={rNom} onChange={e => setRNom(e.target.value)} required aria-label="Prénom" autoComplete="given-name" placeholder="Prénom"
                  className="vm-champ" />
                <input value={rTel} onChange={e => setRTel(e.target.value)} required inputMode="tel" aria-label="Téléphone" autoComplete="tel" placeholder="Téléphone"
                  className="vm-champ" />
                <button type="submit" disabled={rStatus === 'loading' || !rNom || !rTel}
                  className="vm-btn vm-btn-rappel">
                  {rStatus === 'loading' ? '…' : 'Être rappelé'}
                </button>
              </form>
              {WHATSAPP && (
                <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap border border-border text-foreground hover:border-foreground/30 transition-colors">
                  <WhatsAppIcon className="w-4 h-4" style={{ color: '#25D366' }} /> WhatsApp
                </a>
              )}
            </div>
          )}
          {rStatus === 'error' && <p className="text-xs mt-2 text-white">L’envoi n’a pas fonctionné. Réessayez ou utilisez le formulaire.</p>}
        </div>
          <button type="button" onClick={openBooking} className="vm-btn vm-btn-l">Choisir un créneau de 30 min</button>
          <h2>Et ensuite ?</h2>
          <ol className="vm-c-s"><li>Je lis votre demande</li><li>Vous recevez un devis sous 24 h</li><li>On en parle, sans engagement</li></ol>
          <a href="mailto:contact@vivesmedia.com" className="vm-lien">contact@vivesmedia.com</a>
        </aside>
      </div>
    </>
  )
}
