import Image from 'next/image'
import Link from 'next/link'
import { Fragment } from 'react'
import { ArrowRight } from 'lucide-react'

type Vue = [src: string, l: number, h: number]
const E = '/images/vm/ecrans/', D = '/images/vm/details/'
/** Chaque projet montre de vrais morceaux de son site : deux colonnes qui glissent en sens opposé, ses choix et ses couleurs. */
const PROJETS: { slug: string; nom: string[]; statut: string; texte: string; fond: string; faits: [string, string][]; couleurs: string[]; pc: string; mobile: string; a: Vue[]; b: Vue[] }[] = [
  { slug: 'vives-reports', nom: ['Vives', 'Reports'], statut: 'Site client', texte: 'Un guide touristique à Rome reçoit ses demandes de visite en ligne.', fond: '#0d1514',
    faits: [['4 langues', 'français, anglais, italien, espagnol'], ['6 étapes', 'pour décrire son voyage, sans long formulaire'], ['Un bouton', 'Réserver, visible sur toutes les pages']],
    couleurs: ['#0A0A0A', '#E63946', '#FACC15', '#FFFFFF'], pc: `${E}vives-reports.webp`, mobile: `${E}vives-reports-mobile.webp`,
    a: [[`${D}vr-projets.webp`, 1400, 634], [`${D}vr-villes.webp`, 1400, 558], [`${D}vr-chiffres.webp`, 1400, 415]], b: [[`${D}vr-visites.webp`, 709, 745], [`${D}vr-contact.webp`, 479, 640]] },
  { slug: 'yannis-amielh', nom: ['Yannis', 'Amielh'], statut: 'Site client', texte: 'Le book d’un mannequin, ouvert comme une campagne de mode.', fond: '#17100f',
    faits: [['4 registres', 'éditorial, campagne, défilé, lifestyle'], ['Plein écran', 'chaque photo a la place d’une affiche'], ['Booking', 'toujours sous le pouce, sur téléphone']],
    couleurs: ['#121211', '#FF3D1F', '#E9A23B', '#F4F2EE'], pc: `${E}yannis.webp`, mobile: `${E}yannis-mobile.webp`,
    a: [[`${D}ya-1.webp`, 1400, 1026], [`${D}ya-4.webp`, 1400, 907], [`${E}yannis-2.webp`, 1440, 900]], b: [[`${D}ya-2.webp`, 900, 1174], [`${D}ya-3.webp`, 900, 1178]] },
  { slug: 'cadence', nom: ['Cadence'], statut: 'Concept', texte: 'Un studio de sport imaginé de bout en bout, du nom de la marque au site.', fond: '#141414',
    faits: [['6 disciplines', 'une page pour chacune, du running au yoga'], ['3 profils', 'pour savoir par où commencer'], ['Essai offert', 'visible dès l’arrivée sur le site']],
    couleurs: ['#000000', '#151515', '#7F7C81', '#F9F9F9'], pc: `${E}cadence.webp`, mobile: `${E}cadence-mobile.webp`,
    a: [[`${D}ca-1.webp`, 1400, 776], [`${D}ca-2.webp`, 1400, 1219], [`${D}ca-3.webp`, 1400, 516]], b: [[`${D}ca-4.webp`, 900, 1246]] },
  { slug: 'marine-caro', nom: ['Marine', 'Caro'], statut: 'Concept', texte: 'Une architecte en Provence, présentée comme une revue d’architecture.', fond: '#10141b',
    faits: [['3 entrées', 'construire, rénover, restaurer'], ['Les photos', 'donnent la couleur, le site reste neutre'], ['Une demande', 'déjà triée quand elle arrive']],
    couleurs: ['#000000', '#707070', '#F6F6F1', '#FFFFFF'], pc: `${E}marine.webp`, mobile: `${E}marine-mobile.webp`,
    a: [[`${D}ma-3.webp`, 1400, 852], [`${D}ma-2.webp`, 1400, 1045], [`${D}ma-4.webp`, 1400, 619]], b: [[`${D}ma-1.webp`, 890, 981], [`${D}ma-5.webp`, 790, 674]] },
  { slug: 'sesame-informatique', nom: ['Sésame', 'Informatique'], statut: 'Concept', texte: 'Un logiciel de gestion pour les négociants, compris en quelques secondes.', fond: '#0c2230',
    faits: [['8 modules', 'réunis dans une seule grille'], ['Par métier', 'une page pour l’électricité, le bois, le sanitaire, le carrelage'], ['Une démo', 'à réserver depuis chaque écran']],
    couleurs: ['#0F2C3C', '#2563EB', '#F7F7F7', '#FFFFFF'], pc: `${E}sesame.webp`, mobile: `${E}sesame-mobile.webp`,
    a: [[`${D}se-1.webp`, 1800, 1040], [`${D}se-4.webp`, 1184, 950]], b: [[`${D}se-2.webp`, 1000, 1205]] },
]
const V = ({ v, sizes }: { v: Vue; sizes: string }) => <span className="st-v"><Image src={v[0]} alt="" width={v[1]} height={v[2]} sizes={sizes} quality={90} /></span>

export default function Projets() {
  return PROJETS.map((p, n) => {
    const nom = p.nom.join(' ')
    return (
      <Fragment key={p.slug}>
        <i data-repere aria-hidden="true" />
        <section className="st-p" style={{ background: p.fond }} aria-label={`Projet ${nom}`}>
          <div className="st-m">
            <div className="st-c st-c1">
              <span className="st-v"><Image src={p.pc} alt={`Le site ${nom} sur ordinateur`} width={1440} height={900} sizes="(max-width: 900px) 62vw, 42vw" quality={90} /></span>
              {p.a.map(v => <V key={v[0]} v={v} sizes="(max-width: 900px) 62vw, 42vw" />)}
            </div>
            <div className="st-c st-c2">
              {p.b.slice(0, 1).map(v => <V key={v[0]} v={v} sizes="(max-width: 900px) 40vw, 22vw" />)}
              <span className="st-v st-tel"><Image src={p.mobile} alt={`Le site ${nom} sur téléphone`} width={900} height={1948} sizes="(max-width: 900px) 40vw, 22vw" quality={90} /></span>
              {p.b.slice(1).map(v => <V key={v[0]} v={v} sizes="(max-width: 900px) 40vw, 22vw" />)}
            </div>
          </div>
          <div className="st-g">
            <div className="st-t">
              <p className="st-s">{p.statut}<span aria-hidden="true">{n + 1} / {PROJETS.length}</span></p>
              <h2>{p.nom.map(x => <span className="st-l" key={x}><span>{x}</span></span>)}</h2>
              <p className="st-x">{p.texte}</p>
              <dl>{p.faits.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
              <div className="st-b">
                <Link href={`/realisations/${p.slug}`} className="vm-btn">Voir le projet <ArrowRight aria-hidden /></Link>
                <ul aria-label="Couleurs du site">{p.couleurs.map(c => <li key={c} style={{ background: c }}><span className="sr-only">{c}</span></li>)}</ul>
              </div>
            </div>
          </div>
        </section>
        <div className="st-r" aria-hidden="true" />
      </Fragment>
    )
  })
}
