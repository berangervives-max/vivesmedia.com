/** Un email complet, ou un numéro d’au moins 10 chiffres. Même règle dans la page et sur le serveur. */
export const emailValide = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.trim())
export const telephoneValide = (x: string) => /^[+\d\s.()-]+$/.test(x.trim()) && /^\d{10,15}$/.test(x.replace(/\D/g, ''))
export const contactValide = (x: string) => emailValide(x) || telephoneValide(x)
