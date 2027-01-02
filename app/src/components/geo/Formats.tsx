/* eslint-disable @next/next/no-img-element -- petites images déjà au bon format */
import Link from 'next/link'
import { ArrowRight, Check, Phone, ShoppingBag } from 'lucide-react'
import Arrivee from '@/components/vm/Arrivee'
import type { Prix } from './Accueil'
import './formats.css'

const photo = (n: string) => <img src={`/images/vm/${n}.webp`} alt="" loading="lazy" />

// Les trois formats de site : chaque carte montre ce que le visiteur du site fera.
export default function Formats({ prix }: { prix: Prix }) {
  const cartes = [
    { href: '/services/site-vitrine', nom: 'Site vitrine', texte: 'Vos clients comprennent votre métier et vous contactent.', prix: prix.vitrine, scene: (
      <div className="fmt-ecran fmt-v">
        <div className="fmt-photo"><img src="/images/services/artisane.webp" alt="" loading="lazy" /></div>
        <p><strong>Paysagiste à Avignon</strong>Jardins et terrasses</p>
        <span className="fmt-btn"><Phone />Appeler</span>
        <span className="fmt-avis"><i><Check /></i>Nouvelle demande de devis</span>
      </div>) },
    { href: '/services/site-catalogue', nom: 'Site catalogue', texte: 'Vos clients choisissent vos produits avant d’appeler.', prix: prix.catalogue, scene: (
      <div className="fmt-ecran fmt-c">
        <div className="fmt-filtres"><span>Tout</span><span>Vases</span><span>Tasses</span></div>
        <div className="fmt-grille">{photo('fiche/gres')}{photo('fiche/tasses')}{photo('fiche/assiettes')}{photo('fiche/vase')}</div>
      </div>) },
    { href: '/services/site-ecommerce', nom: 'Boutique en ligne', texte: 'Vos clients commandent et paient, même la nuit.', prix: prix.ecommerce, scene: (
      <div className="fmt-ecran fmt-b">
        <span className="fmt-panier"><ShoppingBag /><b>1</b></span>
        <div className="fmt-photo">{photo('fiche/tasses')}</div>
        <p><strong>Tasse en grès</strong>24 €</p>
        <span className="fmt-btn">Ajouter au panier</span>
        <span className="fmt-avis"><i><Check /></i>Paiement accepté<img src="/images/vm/outils/visa.svg" alt="" /></span>
      </div>) },
  ]
  return (
    <Arrivee className="fmt" seuil={0.2}>
      {cartes.map(c => (
        <Link key={c.href} href={c.href} className="fmt-carte">
          <span className="fmt-scene" aria-hidden="true">{c.scene}<small>Exemple</small></span>
          <span className="fmt-t">
            <strong>{c.nom}</strong>
            <span>{c.texte}</span>
            <span className="fmt-pied"><b><small>dès</small> {c.prix}</b><i aria-hidden="true"><ArrowRight /></i></span>
          </span>
        </Link>
      ))}
    </Arrivee>
  )
}
