/** Les textes des offres viennent de plusieurs sources (données, base) : même typographie partout. */
export const net = (s: string) =>
  s.replace(/(\d)\s*€/g, '$1\u00a0€').replace(/(\d)\s*h\b/g, '$1\u00a0h').replace(/\s+—\s+/g, ', ').replace(/\s→\s/g, ' : ')
    .replace(/sur-mesure/g, 'sur mesure').replace(/\s([?!:;%»])/g, '\u00a0$1')

export const STATUT: Record<string, 'Site client' | 'Concept'> = {
  'vives-reports': 'Site client', 'yannis-amielh': 'Site client',
  'marine-caro': 'Concept', cadence: 'Concept', stoop: 'Concept', 'sesame-informatique': 'Concept',
}
