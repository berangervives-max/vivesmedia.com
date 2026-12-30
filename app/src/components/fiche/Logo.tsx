/* eslint-disable @next/next/no-img-element -- petits logos SVG */
export const Logo = ({ n, t = 24, alt = '' }: { n: string; t?: number; alt?: string }) => <img src={`/images/vm/outils/${n}.svg`} alt={alt} width={t} height={t} style={{ width: t, height: t, objectFit: 'contain' }} />
