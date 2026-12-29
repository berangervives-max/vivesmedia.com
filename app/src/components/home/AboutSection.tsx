import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function AboutSection() {
  return (
    <section className="vm-s vm-moi">
      <div className="vm-w vm-moi-g">
        <div className="vm-moi-p">
          <Image src="/images/vm/portrait.webp" alt="Béranger Vivès" width={1107} height={1200} sizes="(max-width: 900px) 80vw, 40vw" />
        </div>
        <div className="vm-moi-t">
          <h2>Vous parlez à la personne qui fait le site</h2>
          <p>Je m’appelle Béranger Vivès, je suis basé à Avignon. Je conçois, j’écris et je développe votre site moi-même, du premier appel à la mise en ligne.</p>
          <p>Avant Vives Media, j’ai géré des sites, des campagnes et des boutiques en ligne pour des marques de moto, d’auto et de nautisme. Je sais ce qui se passe après la mise en ligne, quand il faut vendre.</p>
          <ul className="vm-marques" aria-label="Entreprises pour lesquelles j’ai travaillé">
            <li><Image src="/images/about/logos/ducati.png" alt="Ducati" width={180} height={101} /></li>
            <li><Image src="/images/about/logos/matos-import.png" alt="Matos Import" width={329} height={120} /></li>
            <li><Image src="/images/about/logos/hurier-moto.jpg" alt="Hurier Moto" width={120} height={115} /></li>
          </ul>
          <Link href="/a-propos" className="vm-lien">Mon parcours <ArrowRight aria-hidden /></Link>
        </div>
      </div>
    </section>
  )
}
