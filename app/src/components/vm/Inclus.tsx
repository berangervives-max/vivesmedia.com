import { BadgeCheck, BarChart3, Bell, BookOpen, Check, CreditCard, Download, FileText, Gauge, GraduationCap, LayoutGrid, LifeBuoy, Lock, Mail, MapPin, MessageSquare, Palette, Plug, RefreshCw, Search, Server, Settings2, ShieldCheck, ShoppingCart, Smartphone, SlidersHorizontal, Upload, Users, Video } from 'lucide-react'
import Arrivee from './Arrivee'
import { net } from './texte'
import './inclus.css'

// L’icône suit le sujet de la ligne ; la première règle qui correspond l’emporte.
const ICONES: [RegExp, typeof Check][] = [
  [/paiement|carte/i, CreditCard], [/stock/i, RefreshCw], [/import|tableur/i, Upload], [/pdf|fiches techniques/i, Download],
  [/filtre/i, SlidersHorizontal], [/commande|panier|boutique/i, ShoppingCart], [/formation|séance|cahier/i, GraduationCap], [/enregistrement/i, Video],
  [/design/i, Palette], [/ville|fiche google/i, MapPin], [/page(s)? (légales|juridiques)/i, FileText], [/rapport/i, BarChart3], [/analytics|positions?/i, BarChart3],
  [/hébergement|sauvegarde/i, Server], [/sécuris/i, Lock], [/sécurité|mises à jour/i, ShieldCheck], [/surveillance|alerte/i, Bell],
  [/email|relance|formulaire/i, Mail], [/question|consignes|message/i, MessageSquare], [/assistance|support/i, LifeBuoy], [/téléphone|mobile/i, Smartphone],
  [/google|recherche|trouvable/i, Search], [/outils|relié/i, Plug], [/client|demandes/i, Users], [/gestion|modifications|corrections/i, Settings2],
  [/blog|guide/i, BookOpen], [/pages?|catalogue|produits/i, LayoutGrid], [/vitesse/i, Gauge],
]
const icone = (t: string) => ICONES.find(([r]) => r.test(t))?.[1] ?? BadgeCheck

export default function Inclus({ items, exclus }: { items: { title: string; desc: string }[]; exclus?: string[] }) {
  return (
    <Arrivee className="inc" seuil={0.12}>
      <ul>
        {items.map((f, i) => {
          const I = icone(f.title)
          return <li key={f.title} style={{ ['--i' as string]: i }}><span className="inc-i" aria-hidden="true"><I /></span><div><h3>{net(f.title)}</h3><p>{net(f.desc)}</p></div></li>
        })}
      </ul>
      {exclus && <div className="inc-x"><b>Non compris</b><ul>{exclus.map(x => <li key={x}>{net(x)}</li>)}</ul></div>}
    </Arrivee>
  )
}
