// Réservation d’appel : planning Calendly affiché dans une fenêtre.
// Les boutons « Réserver un appel » déclenchent l'événement, la modale (montée dans le layout public) l'écoute.

export const BOOKING = {
  calendly: 'https://calendly.com/vivesmedia',
}

export const BOOKING_EVENT = 'vm-open-booking'


export function openBooking() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(BOOKING_EVENT))
  }
}
