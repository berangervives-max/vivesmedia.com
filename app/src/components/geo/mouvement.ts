/** Le mouvement de Vives Media, au même endroit pour tout le site.
 *  Une idée : un point gris devient orange quand vous êtes trouvé.
 *  Caractère : décidé et stable. Ça part vite, ça se pose net, sans rebond gratuit.
 *  Règle : une animation montre un changement, une seule fois. Aucun texte n’est caché en attendant. */
export const ENTRE = 'cubic-bezier(.23, 1, .32, 1)' // ce qui arrive
export const PASSE = 'cubic-bezier(.77, 0, .175, 1)' // ce qui change de place
export const POSE = 'cubic-bezier(.3, 1.35, .5, 1)' // le point orange seulement : il dépasse un peu, puis se pose

export const calme = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const attendre = (ms: number) => new Promise<void>(r => setTimeout(r, ms))

export const jouer = (e: Element | null | undefined, images: Keyframe[], duree: number, delai = 0, easing = ENTRE) =>
  e?.animate?.(images, { duration: duree, delay: delai, easing, fill: 'backwards' })

/** Prépare une scène hors écran, puis la joue une fois quand elle arrive. Déjà visible ou mouvement réduit : rien ne bouge. */
export function scene(e: HTMLElement | null, jouerScene: (e: HTMLElement) => void, seuil = 0.45) {
  if (!e || calme() || e.getBoundingClientRect().top < window.innerHeight * 0.8) return () => {}
  e.dataset.attente = ''
  const io = new IntersectionObserver(([x]) => {
    // Un bloc plus haut que l’écran n’atteint jamais le seuil : on se fie alors à la place qu’il occupe.
    if (!x.isIntersecting || (x.intersectionRatio < seuil && x.intersectionRect.height < window.innerHeight * 0.5)) return
    io.disconnect()
    delete e.dataset.attente
    jouerScene(e)
  }, { threshold: [0, 0.15, 0.3, seuil, 0.6, 0.8] })
  io.observe(e)
  return () => { io.disconnect(); delete e.dataset.attente }
}

/** Fait défiler un nombre entier d’une valeur à l’autre. */
export function compter(e: HTMLElement | null | undefined, de: number, a: number, duree: number, delai = 0) {
  if (!e) return () => {}
  if (de === a || calme()) { e.textContent = String(a); return () => {} }
  let id = 0, t0 = 0
  e.textContent = String(de)
  const pas = (t: number) => {
    if (!t0) t0 = t + delai
    const x = Math.min(1, Math.max(0, (t - t0) / duree))
    e.textContent = String(Math.round(de + (a - de) * (1 - Math.pow(1 - x, 3))))
    if (x < 1) id = requestAnimationFrame(pas)
  }
  id = requestAnimationFrame(pas)
  return () => { cancelAnimationFrame(id); e.textContent = String(a) }
}
