import Image from 'next/image'
import type { Bloc } from './projets'

/** Maquette filaire dessinée aux mesures de la capture qu’elle recouvre. */
export function Filaire({ blocs, w, h }: { blocs: Bloc[]; w: number; h: number }) {
  return (
    <svg className="vm-fil" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <rect width={w} height={h} fill="#fff" />
      <path d={`M0 0L${w} ${h}M${w} 0L0 ${h}`} stroke="#dfe1e6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      {blocs.map(([x, y, bw, bh, kind], i) => (
        <g key={i} className="vm-fil-b" style={{ '--i': i } as React.CSSProperties}>
          <rect x={x} y={y} width={bw} height={bh} rx={kind === 'btn' ? 8 : 2}
            fill={kind === 'btn' ? '#ff5c22' : kind === 'txt' ? '#c5c8d0' : '#101114'} />
        </g>
      ))}
    </svg>
  )
}

export function Navigateur({ url, children, className = '' }: { url: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`vm-nav-frame ${className}`}>
      <div className="vm-nav-bar" aria-hidden="true"><i /><i /><i /><span>{url}</span></div>
      <div className="vm-nav-view">{children}</div>
    </div>
  )
}

export function Telephone({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`vm-tel ${className}`}><div className="vm-tel-view">{children}</div></div>
}

export function Capture({ src, alt, sizes, priority }: { src: string; alt: string; sizes: string; priority?: boolean }) {
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="vm-cap" />
}
