'use client'
import { Symbole } from '@/components/cms/Symbole'
import '../cms.css'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { Toaster } from 'sonner'
import { createClient } from '@/lib/supabase'
import { Confirmation } from '@/components/cms/ui'

// Neuf entrées. Les adresses des écrans n'ont pas changé : les anciennes pages
// deviennent des sous-parties, affichées en haut de chaque rubrique.
const MENU: { label: string; court?: string; pages: [string, string][] }[] = [
  { label: 'Aujourd’hui', pages: [['/cms/dashboard', 'Aujourd’hui'], ['/cms/validation', 'À valider'], ['/cms/agenda', 'Agenda']] },
  { label: 'Contacts', pages: [['/cms/clients', 'Contacts'], ['/cms/prospection', 'Prospection'], ['/cms/enrichissement', 'Coordonnées']] },
  { label: 'Demandes', pages: [['/cms/devis', 'Demandes de devis'], ['/cms/leads', 'Emails laissés']] },
  { label: 'Projets', pages: [['/cms/projets', 'Projets'], ['/cms/formations', 'Formations']] },
  { label: 'Factures', pages: [['/cms/factures', 'Factures'], ['/cms/commandes', 'Paiements']] },
  { label: 'Emails', pages: [['/cms/suivi', 'Suivi'], ['/cms/programmes', 'Programmés'], ['/cms/campagnes', 'Campagnes'], ['/cms/newsletter', 'Abonnés']] },
  { label: 'Site', pages: [['/cms/realisations', 'Réalisations'], ['/cms/articles', 'Articles'], ['/cms/services', 'Offres'], ['/cms/temoignages', 'Témoignages'], ['/cms/social', 'Réseaux']] },
  { label: 'Rapports', pages: [['/cms/stats', 'Activité'], ['/cms/trafic', 'Visites'], ['/cms/posts', 'Posts']] },
  { label: 'Réglages', pages: [['/cms/settings', 'Général'], ['/cms/automations', 'Automatisations'], ['/cms/securite', 'Sécurité']] },
]
const BARRE = ['Aujourd’hui', 'Contacts', 'Demandes', 'Factures']


export default function CmsLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [checking, setChecking] = useState(true)
  const [tiroir, setTiroir] = useState(false)
  const [attente, setAttente] = useState(false)
  const connexion = pathname === '/cms/login'

  useEffect(() => {
    if (connexion) return
    const sb = createClient()
    sb.auth.getSession()
      .then(({ data: { session } }) => {
        // Seul l'admin accède au CMS : les clients du Hub partagent le même Supabase Auth
        if (!session || session.user?.email !== 'berangervives@gmail.com') router.replace('/cms/login')
        else setChecking(false)
      })
      .catch(() => {
        // Session illisible ou corrompue : on ne reste jamais bloqué sur l'écran de chargement.
        router.replace('/cms/login')
      })
  }, [router, connexion])

  // Repère orange du menu : au moins une demande sans réponse.
  useEffect(() => {
    if (connexion || checking) return
    const sb = createClient()
    Promise.all(['devis', 'leads'].map(t => sb.from(t).select('id').eq('statut', 'nouveau').limit(1)))
      .then(r => setAttente(r.some(x => !!x.data?.length))).catch(() => {})
  }, [connexion, checking, pathname])

  // Sur mobile, la sous-partie ouverte reste visible dans la barre qui défile.
  useEffect(() => { document.querySelector('.bo-sous [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }) }, [pathname, checking])

  const deconnexion = async () => {
    await createClient().auth.signOut()
    router.replace('/cms/login')
  }

  if (connexion) return <div className="cms-shell bo">{children}</div>
  if (checking) return <div className="cms-shell bo" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}><p className="bo-note" role="status">Ouverture…</p></div>

  const rubrique = MENU.find(m => m.pages.some(([h]) => pathname === h || pathname.startsWith(h + '/')))
  const surListe = rubrique?.pages.some(([h]) => h === pathname)
  const Lien = ({ m, courant }: { m: typeof MENU[number]; courant?: boolean }) => (
    <Link href={m.pages[0][0]} aria-current={courant ? 'page' : undefined} onClick={() => setTiroir(false)}>
      {m.label}{m.label === 'Demandes' && attente && <i className="bo-point" title="Une demande attend une réponse" />}
    </Link>
  )

  return (
    <div className="cms-shell bo">
      <aside className="bo-menu">
        <Link href="/cms/dashboard" className="bo-menu-logo" aria-label="Vives Media, accueil"><Symbole c="#FFFFFF" /></Link>
        <nav aria-label="Menu">{MENU.map(m => <Lien key={m.label} m={m} courant={m === rubrique} />)}</nav>
        <div className="bo-menu-bas">
          <Link href="/" target="_blank">Voir le site</Link>
          <button type="button" onClick={deconnexion}>Se déconnecter</button>
        </div>
      </aside>

      <div className="bo-page">
        <div className="bo-haut"><Link href="/cms/dashboard" aria-label="Vives Media, accueil"><Symbole c="#141414" /></Link><Link href="/" target="_blank">Voir le site</Link></div>
        <main>
          {rubrique && surListe && rubrique.pages.length > 1 && (
            <nav className="bo-sous" aria-label={rubrique.label}>
              {rubrique.pages.map(([h, l]) => <Link key={h} href={h} aria-current={h === pathname ? 'page' : undefined}>{l}</Link>)}
            </nav>
          )}
          {children}
        </main>
      </div>

      {tiroir && (
        <nav className="bo-tiroir" aria-label="Menu complet">
          {MENU.map(m => <Lien key={m.label} m={m} />)}
          <Link href="/" target="_blank" className="petit" style={{ marginTop: 20 }}>Voir le site</Link>
          <button type="button" className="petit" onClick={deconnexion}>Se déconnecter</button>
        </nav>
      )}
      <nav className="bo-barre" aria-label="Accès rapide">
        {MENU.filter(m => BARRE.includes(m.label)).map(m => <Lien key={m.label} m={m} courant={m === rubrique && !tiroir} />)}
        <button type="button" aria-expanded={tiroir} aria-current={tiroir || (rubrique && !BARRE.includes(rubrique.label)) ? 'page' : undefined} onClick={() => setTiroir(t => !t)}>{tiroir ? 'Fermer' : 'Menu'}</button>
      </nav>

      <Toaster position="bottom-right" mobileOffset={{ bottom: 84 }} duration={5000} />
      <Confirmation />
    </div>
  )
}
