import './vm.css'
import './vm2.css'
import './vm3.css'
import './vm4.css'
import './offres.css'
import './catalogue.css'
import './geo.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import StickyMobileCta from '@/components/layout/StickyMobileCta'
import BookingModal from '@/components/booking/BookingModal'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="vm flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <StickyMobileCta />
      <BookingModal />
    </div>
  )
}
