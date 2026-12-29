'use client'
import { useEffect, useState } from 'react'
import { X, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { BOOKING, BOOKING_EVENT } from '@/lib/booking'
import { track } from '@/lib/analytics'

// Un seul planning : le visiteur choisit un créneau, pas un outil.
const PLANNING = `${BOOKING.calendly}?hide_gdpr_banner=1&embed_type=Inline&primary_color=141414`

export default function BookingModal() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener(BOOKING_EVENT, onOpen)
    return () => window.removeEventListener(BOOKING_EVENT, onOpen)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    if (open) {
      document.addEventListener('keydown', onKey)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog" aria-modal="true" aria-label="Réserver un appel"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5"
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-black/55" />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            className="relative w-full max-w-2xl bg-white rounded-md overflow-hidden shadow-2xl flex flex-col"
            style={{ maxHeight: '90vh' }}
            onClick={e => e.stopPropagation()}
          >
            {/* En-tête */}
            <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b" style={{ borderColor: '#F1F3F5' }}>
              <div className="flex items-center gap-3">
                <div>
                  <h2 className="font-bold text-3xl leading-none" style={{ color: '#101114' }}>Réservez votre appel</h2>
                  <p className="text-sm mt-1" style={{ color: '#565a66' }}>30 minutes, gratuit et sans engagement</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Fermer" className="p-1.5 rounded-lg transition-colors hover:bg-black/5 shrink-0">
                <X className="w-5 h-5" style={{ color: '#6B7280' }} />
              </button>
            </div>

            {/* Planning en direct */}
            <div className="flex-1 overflow-hidden px-5 sm:px-6 py-4">
              <div className="w-full h-full rounded-md overflow-hidden flex items-center justify-center" style={{ border: '1px solid #F1F3F5', minHeight: 480 }}>
                <iframe
                    src={PLANNING}
                    title="Choisir un créneau"
                    className="w-full h-full"
                    style={{ height: '60vh', minHeight: 480, border: 'none' }}
                  />
              </div>
            </div>

            {/* Repli : ouvrir dans un onglet (si l'embed est bloqué côté outil) */}
            <div className="px-5 sm:px-6 pb-5">
              <a href={BOOKING.calendly} target="_blank" rel="noopener noreferrer" className="vm-lien"
                onClick={() => track('cta_clicked', { location: 'booking_modal', label: 'Ouvrir Calendly', destination: BOOKING.calendly })}>
                Ouvrir le planning dans un onglet <ExternalLink aria-hidden />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
