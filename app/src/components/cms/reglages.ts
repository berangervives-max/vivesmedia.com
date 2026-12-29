// Réglages de l'entreprise, enregistrés dans ce navigateur (lus aussi par les factures PDF).
export const CLE_REGLAGES = 'vivesmedia-cms-settings'
export const REGLAGES = {
  entreprise: 'vivesmedia.com — Béranger Vives', siret: '', adresse: 'Avignon, France', tva: 'TVA non applicable, art. 293 B du CGI',
  emailContact: 'contact@vivesmedia.com', telephone: '', prefixeFacture: '',
  mentionsFacture: 'Paiement à réception. Pénalités de retard : 3× le taux d\'intérêt légal. Indemnité forfaitaire de recouvrement : 40€.',
  delaiPaiement: '30', googleReviewUrl: '', calendlyUrl: 'https://calendly.com/vivesmedia', calcomUrl: 'https://cal.com/vivesmediacom',
  googleAgendaUrl: 'https://calendar.google.com/calendar/r/eventedit?text=Appel%20d%C3%A9couverte%20vivesmedia&description=Appel%20d%C3%A9couverte%2030%20minutes%20avec%20vivesmedia.com%20-%20Full%20remote',
}
export type Reglages = typeof REGLAGES
export const lireReglages = (): Reglages => { try { return { ...REGLAGES, ...JSON.parse(localStorage.getItem(CLE_REGLAGES) || '{}') } } catch { return REGLAGES } }
