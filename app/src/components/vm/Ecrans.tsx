import Image from 'next/image'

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
  return <Image quality={90} src={src} alt={alt} fill sizes={sizes} priority={priority} className="vm-cap" />
}
