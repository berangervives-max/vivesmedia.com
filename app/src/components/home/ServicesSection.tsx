'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import SceneService from '@/components/vm/ScenesServices'

type S = { slug: string; titre: string; prix: string; alt?: string; texte: string; inclus: string[] }
const GROUPES: { nom: string; services: S[] }[] = [
  {
    nom: 'Créer un site',
    services: [
      { slug: 'site-vitrine', titre: 'Site vitrine', prix: 'dès 1 800 €', alt: 'ou 89 €/mois', texte: 'Il présente votre activité, sort sur Google dans votre ville et transforme la visite en demande de contact.', inclus: ['5 pages sur mesure', 'Hébergement offert la première année', 'Formation pour le modifier seul'] },
      { slug: 'site-catalogue', titre: 'Site catalogue', prix: 'dès 2 740 €', alt: 'ou 119 €/mois', texte: 'Votre gamme se consulte et se filtre en ligne. Le client demande un devis depuis la fiche du produit.', inclus: ['Jusqu’à 250 produits', 'Fiches techniques en PDF', 'Devis par produit'] },
      { slug: 'site-ecommerce', titre: 'Site e-commerce', prix: 'dès 3 840 €', alt: 'ou 149 €/mois', texte: 'Une boutique complète : catalogue, paiement, stocks et suivi des commandes, prête le jour du lancement.', inclus: ['Paiement par carte et PayPal', 'Jusqu’à 50 produits', '6 mois d’assistance'] },
    ],
  },
  {
    nom: 'Être trouvé',
    services: [
      { slug: 'seo', titre: 'Référencement Google', prix: '274 €/mois', texte: 'Je travaille les recherches qui amènent de vrais clients, puis je mesure la progression chaque mois.', inclus: ['Analyse complète du site', 'Pages et articles ciblés', 'Rapport mensuel'] },
      { slug: 'visibilite-ia', titre: 'Visibilité dans les IA', prix: '490 €/mois', texte: 'Quand un client demande conseil à ChatGPT ou Perplexity, votre entreprise doit faire partie de la réponse.', inclus: ['Relevé de vos citations', 'Contenus faciles à citer', 'Suivi mensuel'] },
      { slug: 'video-contenu-ia', titre: 'Vidéos et contenus', prix: 'dès 490 €/mois', texte: 'Des vidéos courtes pour vos réseaux, produites avec l’IA et montées à votre image, sans tournage.', inclus: ['8 à 16 vidéos par mois', 'Textes et sous-titres', 'Calendrier de publication'] },
    ],
  },
  {
    nom: 'Gagner du temps',
    services: [
      { slug: 'crm-automatisation', titre: 'Automatisation', prix: 'Sur devis', texte: 'Une demande arrive : elle est triée, le devis se prépare et la relance part au bon moment.', inclus: ['Relances automatiques', 'Suivi des clients', 'Vos outils reliés entre eux'] },
      { slug: 'formation-ia', titre: 'Formation à l’IA', prix: 'dès 290 €', texte: 'Deux heures en visio sur vos propres tâches. Vous repartez avec des méthodes utilisables le lendemain.', inclus: ['Séance individuelle', 'Exercices et modèles', 'Enregistrement fourni'] },
      { slug: 'maintenance', titre: 'Maintenance', prix: 'dès 55 €/mois', texte: 'Le site reste à jour, sauvegardé et surveillé. Vous demandez une modification, je m’en occupe.', inclus: ['Mises à jour de sécurité', 'Sauvegardes', '1 h de modifications par mois'] },
    ],
  },
]
const TOUS = GROUPES.flatMap(g => g.services)

export default function ServicesSection({ sansTitre = false }: { sansTitre?: boolean }) {
  const [actif, setActif] = useState(TOUS[0].slug)
  const rail = useRef<HTMLDivElement>(null)

  // Sur téléphone, les groupes déplacent le rail de cartes au lieu de changer de panneau.
  const versGroupe = (slug: string) => {
    const r = rail.current
    const c = r?.querySelector<HTMLElement>(`[data-slug="${slug}"]`)
    if (r && c) r.scrollTo({ left: c.offsetLeft - 20, behavior: 'smooth' })
  }
  const auDefilement = () => {
    const r = rail.current
    if (!r || r.scrollWidth <= r.clientWidth) return
    const cartes = [...r.querySelectorAll<HTMLElement>('[data-slug]')]
    const x = r.scrollLeft + 40
    const c = cartes.filter(e => e.offsetLeft <= x).pop()
    if (c?.dataset.slug && c.dataset.slug !== actif) setActif(c.dataset.slug)
  }
  const groupeActif = GROUPES.findIndex(g => g.services.some(s => s.slug === actif))
  const rang = TOUS.findIndex(s => s.slug === actif) + 1

  return (
    <section id="services" className="vm-s">
      <div className="vm-w">
        {sansTitre ? <h2 className="sr-only">Les services</h2> : (
        <div className="vm-tete">
          <h2>De quoi votre entreprise a besoin&nbsp;?</h2>
          <p>Neuf services, un seul interlocuteur. Les prix sont affichés, vous pouvez en prendre un seul ou les combiner.</p>
        </div>
        )}
        <div className="vm-groupes" role="group" aria-label="Familles de services">
          {GROUPES.map((g, i) => <button key={g.nom} type="button" aria-pressed={i === groupeActif} onClick={() => versGroupe(g.services[0].slug)}>{g.nom}</button>)}
        </div>
        <div className="vm-serv">
          <div className="vm-serv-l">
            {GROUPES.map(g => (
              <div key={g.nom}>
                <h3>{g.nom}</h3>
                {g.services.map(s => (
                  <button key={s.slug} type="button" aria-pressed={s.slug === actif} aria-controls={`service-${s.slug}`} onClick={() => setActif(s.slug)}>
                    <span>{s.titre}</span><span>{s.prix}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="vm-serv-p" ref={rail} onScroll={auDefilement}>
            {TOUS.map(s => (
              <article key={s.slug} id={`service-${s.slug}`} data-slug={s.slug} data-on={s.slug === actif}>
                <SceneService slug={s.slug} />
                <div className="vm-serv-t">
                  <div><h3>{s.titre}</h3><p>{s.texte}</p></div>
                  <div className="vm-serv-b">
                    <p className="vm-prix">{s.prix}{s.alt && <small>{s.alt}</small>}</p>
                    <ul>{s.inclus.map(x => <li key={x}>{x}</li>)}</ul>
                  </div>
                  <Link href={`/services/${s.slug}`} className="vm-lien">Voir le service <span className="sr-only">{s.titre}</span><ArrowRight aria-hidden /></Link>
                </div>
              </article>
            ))}
          </div>
          <p className="vm-compte" aria-hidden="true">{rang} sur {TOUS.length}</p>
        </div>
      </div>
    </section>
  )
}
