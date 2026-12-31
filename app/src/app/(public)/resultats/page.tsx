import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Ouverture } from '@/components/vm/Blocs'
import CtaSection from '@/components/home/CtaSection'
import Compteur from '@/components/resultats/Compteur'
import Parcours from '@/components/resultats/Parcours'
import { Barres, Connecteur, Pages, Rapport } from '@/components/resultats/Schemas'

export const metadata: Metadata = {
  title: 'Résultats : référencement, HubSpot, Power BI et connecteur IA',
  description: 'Clics Google +31 %, formulaires +105 % : ce que mes actions ont changé en entreprise, du diagnostic au connecteur IA, avec la source de chaque chiffre.',
  alternates: { canonical: 'https://vivesmedia.com/resultats' },
}

const CHAPITRES = [
  { id: 'analyse', nom: 'Analyse de l’existant', titre: 'Trouver les pages qui comptent',
    avant: 'Un site de plusieurs centaines de pages, et personne pour dire lesquelles travailler en premier.',
    fait: ['1 451 pages passées en revue, titres et liens compris', '27 pages réécrites, là où un effort court rapporte', '346 liens corrigés sur 125 pages'],
    chiffres: [{ n: 31, a: '+', p: ' %', t: 'de clics Google sur ces 27 pages' }], plus: 'Leur position moyenne passe de 7,4 à 6,6 dans les résultats.',
    source: 'Search Console, 19 octobre au 1er novembre comparés au 7 au 20 décembre 2026.', visuel: <Pages />, service: ['Reprise de 10 pages, 1 490 €', '/services/reprise-de-pages'] },
  { id: 'parcours', nom: 'Parcours client', titre: 'Ne plus laisser une demande sans suite',
    avant: 'Un visiteur télécharge un document ou demande un échantillon, puis plus rien ne se passe.',
    fait: ['Tous les points de contact des sites relevés', 'Quatre situations dessinées, de la première visite au service client', 'Un message pour chaque métier'],
    chiffres: [{ n: 90, a: '+', p: ' %', t: 'de contacts qui acceptent le suivi, en un mois' }], plus: '',
    source: 'HubSpot, 25 novembre au 23 décembre 2026.', visuel: <Parcours />, service: ['Parcours email, 2 400 €', '/services/parcours-email'] },
  { id: 'hubspot', nom: 'HubSpot', titre: 'Des emails qui partent au bon moment',
    avant: 'Des formulaires traités à la main et un seul message pour tous les métiers.',
    fait: ['30 envois et parcours automatiques créés', 'Un essai sur un petit groupe avant chaque lancement', 'Une version par métier'],
    chiffres: [{ n: 105, a: '+', p: ' %', t: 'de formulaires reçus' }, { n: 98, a: '', p: ' %', t: 'des emails de lancement arrivés à destination' }], plus: '',
    source: 'HubSpot, 1er au 21 décembre 2025 et 2026.', visuel: <Barres />, service: ['Parcours email, 2 400 €', '/services/parcours-email'] },
  { id: 'power-bi', nom: 'Power BI', titre: 'Un rapport qui répond à des questions',
    avant: 'Des chiffres exportés outil par outil, que personne ne pouvait comparer.',
    fait: ['HubSpot, Salesforce, Analytics et Search Console réunis', 'Sept pages, une question de l’équipe par page', 'Des totaux contrôlés avec l’outil d’origine'],
    chiffres: [{ n: 7, a: '', p: '', t: 'questions, une réponse par page' }], plus: 'Un guide de passation permet à l’équipe de continuer sans moi.',
    source: 'Mise à jour automatique chaque matin à 6 h.', visuel: <Rapport />, service: ['Tableau de bord, 1 900 €', '/services/tableau-de-bord'] },
  { id: 'connecteur', nom: 'Connecteur IA', titre: 'Une IA qui répond avec les bonnes données',
    avant: 'Interrogé sur la marque, un assistant IA répond de mémoire et peut se tromper.',
    fait: ['Un connecteur entre les assistants IA et les outils publics de la marque', 'Les mêmes questions posées avec, puis sans connecteur', 'Un renvoi vers un conseiller humain quand il le faut'],
    chiffres: [{ n: 5, a: '', p: '', t: 'profils de clients testés, du chantier au bureau d’études' }], plus: 'Le parcours complet fonctionne dans Le Chat et Claude.',
    source: 'Projet en phase d’essai, décembre 2026.', visuel: <Connecteur />, service: ['Connecteur IA, dès 2 900 €', '/services/connecteur-ia'] },
]

export default function ResultatsPage() {
  return (
    <>
      <Ouverture titre="Ce que mes actions ont changé" texte="En parallèle de Vives Media, je travaille au marketing d’un groupe industriel. Cinq actions, avec la source de chaque chiffre. Ce groupe n’est pas un client de l’agence." />
      <nav className="rp-n" aria-label="Les cinq actions"><div className="vm-w">{CHAPITRES.map(c => <a key={c.id} href={`#${c.id}`}>{c.nom}</a>)}</div></nav>
      {CHAPITRES.map((c, n) => (
        <section key={c.id} id={c.id} className={`rp ${n % 2 ? 'vm-gris' : ''} ${c.id === 'connecteur' ? 'rp-k' : ''}`}>
          <div className="vm-w">
            <div className="rp-t"><p>{c.nom}</p><h2>{c.titre}</h2><p>{c.avant}</p></div>
            <div className="rp-v">{c.visuel}</div>
            <div className="rp-f"><h3>Ce que j’ai fait</h3><ul>{c.fait.map(f => <li key={f}>{f}</li>)}</ul><Link href={c.service[1]} className="vm-lien">Le même travail pour vous : {c.service[0]} <ArrowRight aria-hidden /></Link></div>
            <div className="rp-r"><h3>Ce qui a changé</h3><div>{c.chiffres.map(x => <p key={x.t}><b><Compteur n={x.n} avant={x.a} apres={x.p} /></b>{x.t}</p>)}</div>{c.plus && <p>{c.plus}</p>}<small>{c.source}</small></div>
          </div>
        </section>
      ))}
      <CtaSection sansPhoto />
    </>
  )
}
