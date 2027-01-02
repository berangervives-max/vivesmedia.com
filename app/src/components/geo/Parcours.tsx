'use client'
/* eslint-disable @next/next/no-img-element -- logos et captures déjà au bon format */
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, BarChart3, Check, Inbox, Send, UserRound } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'
import type { Prix } from './Accueil'
import './parcours.css'

const logo = (n: string) => <img key={n} src={`/images/vm/outils/${n}.svg`} alt="" width={24} height={24} />

// Trois situations, dans l'ordre du parcours : le visiteur choisit la sienne, la scène et les services suivent.
export default function Parcours({ prix }: { prix: Prix }) {
  const [i, setI] = useState(0)
  const etapes: { nom: string; besoin: string; logos: string[]; services: [string, string, string, string][] }[] = [
    { nom: 'Construire', besoin: 'Je n’ai pas de site, ou il date', logos: ['wordpress', 'shopify', 'prestashop'], services: [
      ['Site vitrine', 'Être compris et contacté', `dès ${prix.vitrine}`, '/services/site-vitrine'],
      ['Site catalogue', 'Montrer vos produits', `dès ${prix.catalogue}`, '/services/site-catalogue'],
      ['Site e-commerce', 'Vendre en ligne', `dès ${prix.ecommerce}`, '/services/site-ecommerce'],
      ['Maintenance', 'Le garder à jour et protégé', 'dès 55 €/mois', '/services/maintenance'],
    ] },
    { nom: 'Rendre visible', besoin: 'On ne me trouve pas', logos: ['google', 'chatgpt', 'gemini'], services: [
      ['Fiches et guides', 'Votre fiche Google ou ChatGPT', 'dès 49 €', '/services/guides'],
      ['Suivi GEO', 'Une page travaillée par mois', '490 €/mois', '/services/seo'],
      ['Reprise de 10 pages', 'Réécrire vos pages clés', '1 490 €', '/services/reprise-de-pages'],
    ] },
    { nom: 'Automatiser', besoin: 'Je perds du temps à tout suivre', logos: ['hubspot', 'n8n', 'make'], services: [
      ['Parcours email', 'Relancer sans y penser', '2 400 €', '/services/parcours-email'],
      ['Automatisation', 'Fini la double saisie', 'dès 800 €', '/services/crm-automatisation'],
      ['Tableau de bord', 'Vos chiffres sur un écran', '1 900 €', '/services/tableau-de-bord'],
      ['Connecteur IA', 'Votre IA branchée à vos outils', 'dès 2 900 €', '/services/connecteur-ia'],
    ] },
  ]
  const e = etapes[i]
  return (
    <section className="prc" aria-labelledby="prc-t">
      <div className="prc-w">
        <h2 id="prc-t">Du site à la visibilité</h2>
        <p className="prc-sous">Choisissez ce qui vous bloque aujourd’hui.</p>
        <div className="prc-choix" role="group" aria-label="Votre situation" style={{ ['--i' as string]: i }}>
          {etapes.map((x, n) => (
            <button key={x.nom} type="button" aria-pressed={n === i} data-fait={n <= i || undefined} onClick={() => setI(n)}>
              <span className="prc-n">{n + 1}</span>
              <strong>{x.nom}</strong>
              <span className="prc-b">{x.besoin}</span>
            </button>
          ))}
        </div>
        <Arrivee className="prc-scene" seuil={0.2}>
          <div className="prc-image" key={i}>
            {i === 0 && <div className="prc-site" aria-hidden="true">
              <div className="prc-nav"><i /><i /><i /><span>vivesreports.com</span></div>
              <img className="prc-pc" src="/images/vm/ecrans/vives-reports.webp" alt="" loading="lazy" />
              <img className="prc-tel" src="/images/vm/ecrans/vives-reports-mobile.webp" alt="" loading="lazy" />
            </div>}
            {i === 1 && <div className="prc-vis" aria-hidden="true">
              <svg viewBox="0 0 300 200" preserveAspectRatio="none"><path d="M50 40C50 120 150 80 150 150" /><path d="M150 40V150" /><path d="M250 40C250 120 150 80 150 150" /></svg>
              <span className="prc-s prc-s1">{logo('google')}Google</span>
              <span className="prc-s prc-s2">{logo('chatgpt')}ChatGPT</span>
              <span className="prc-s prc-s3">{logo('gemini')}Gemini</span>
              <span className="prc-vous"><strong>Votre entreprise</strong><span><Check />trouvée et citée</span></span>
            </div>}
            {i === 2 && <ol className="prc-flux" aria-hidden="true">
              <li><Inbox /><span><strong>Une demande arrive</strong>Formulaire du site</span></li>
              <li>{logo('hubspot')}<span><strong>La fiche client se crée</strong>Sans rien recopier</span></li>
              <li><Send /><span><strong>La réponse part</strong>Puis la relance</span></li>
              <li><BarChart3 /><span><strong>Vos chiffres sont à jour</strong>Tableau de bord</span></li>
            </ol>}
            <p className="prc-note">{i === 0 ? 'Vives Reports, le site de mon frère' : 'Exemple de fonctionnement'}<span aria-hidden="true">{e.logos.map(logo)}</span></p>
          </div>
          <ul className="prc-services" key={`s${i}`}>
            {e.services.map(([nom, quoi, p, href], n) => (
              <li key={nom} style={{ ['--d' as string]: n }}><Link href={href}><span><strong>{nom}</strong>{quoi}</span><b>{p}</b><ArrowRight aria-hidden /></Link></li>
            ))}
          </ul>
        </Arrivee>
        <Link className="prc-audit" href="/services/diagnostic"><span><strong>Vous hésitez ? Commencez par l’audit de site, 490 €.</strong> Le prix est déduit si je fais la suite.</span><ArrowRight aria-hidden /></Link>
        <p className="prc-x">Vous préférez apprendre&nbsp;: <Link href="/services/formation-ia">la formation à l’IA</Link>. Tout comparer&nbsp;: <Link href="/services">offres et prix</Link>.</p>
      </div>
    </section>
  )
}
