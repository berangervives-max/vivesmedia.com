import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

export const metadata: Metadata = {
  title: "Liens affiliés et partenariats",
  description: "Transparence sur les liens d’affiliation et les partenariats de vivesmedia.com. Nous ne recommandons que des outils que nous utilisons réellement, sans surcoût pour vous.",
  alternates: { canonical: 'https://vivesmedia.com/divulgation' },
}

const SECTIONS = [
  {
    num: '01',
    title: "Liens d’affiliation",
    desc: "Certains liens présents sur ce site (notamment dans les articles de blog) sont des liens d’affiliation. Si vous effectuez un achat via l’un de ces liens, vivesmedia.com peut percevoir une commission — sans aucun surcoût pour vous. Le prix que vous payez reste identique.",
  },
  {
    num: '02',
    title: 'Une recommandation, jamais une publicité déguisée',
    desc: "Je ne recommande que des outils, services ou plateformes que j’utilise réellement dans mon travail ou que je considère sincèrement utiles. Une commission ne change jamais mon avis : si un outil n’est pas bon, il n’apparaît pas ici.",
  },
  {
    num: '03',
    title: 'Partenariats & certifications',
    desc: "vivesmedia.com est partenaire de certaines plateformes technologiques (e-commerce, hébergement, outils marketing). Ces partenariats me permettent de vous offrir un accompagnement à jour et certifié. Ils sont signalés en toute transparence sur le site.",
  },
  {
    num: '04',
    title: 'Votre confiance avant tout',
    desc: "La transparence fait partie de mes valeurs (clarté, zéro jargon). Pour toute question sur un lien ou un partenariat, écrivez-moi : je vous répondrai avec plaisir.",
  },
]

export default function DivulgationPage() {
  return (
    <div className="min-h-screen bg-background pt-28 pb-20">
      <div className="max-w-3xl mx-auto px-6">
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground leading-tight mb-6">
            Liens affiliés et partenariats
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Je préfère jouer cartes sur table. Voici comment fonctionnent les liens et partenariats que vous croisez sur vivesmedia.com.
          </p>
        </div>

        <div className="space-y-6 mb-16">
          {SECTIONS.map((s) => (
            <div key={s.num} className="p-6 rounded-2xl border border-border bg-white">
              <h2 className="text-lg font-bold text-foreground mb-2">{s.title}</h2>
              <p className="text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="vm-noir rounded-2xl p-10">
          <h3 className="text-2xl font-bold text-white mb-3">Une question ?</h3>
          <p className="mb-6">Écrivez-moi, je réponds sous 24 h.</p>
          <Link href="/contact" className="vm-btn">
            Me contacter <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
