import { useEffect, useState } from 'react'
import { MapPin, Menu, Phone, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { BookAppointmentModal } from '@/components/common/BookAppointmentModal'
import { Button } from '@/components/common/Button'
import { Container } from '@/components/common/Container'
import { SitePhones } from '@/components/common/SitePhones'
import { DEFAULT_LOGO_URL, ensureBranches } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { SiteSettings } from '@/types'

const BRAND = 'Thai Taaras Body Massage Spa'

const NAV_LEFT = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#services', label: 'Services' },
  { href: '#team', label: 'Our Team' },
]

const NAV_RIGHT = [
  { href: '#gallery', label: 'Gallery' },
  { href: '#branches', label: 'Branches' },
  { href: '#contact', label: 'Contact' },
]

const NAV_ALL = [...NAV_LEFT, ...NAV_RIGHT]

interface HeaderProps {
  settings: SiteSettings
}

export function Header({ settings }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)

  const branchCount = ensureBranches(settings).length
  const logoSrc = settings.logoUrl || DEFAULT_LOGO_URL

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  function openBooking() {
    setMobileOpen(false)
    setBookingOpen(true)
  }

  function NavLink({ href, label }: { href: string; label: string }) {
    return (
      <a
        href={href}
        className="text-sm font-medium text-muted transition hover:text-primary"
      >
        {label}
      </a>
    )
  }

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b transition-all duration-300',
          scrolled
            ? 'border-border bg-white/95 shadow-[0_8px_30px_rgba(48,29,50,0.06)] backdrop-blur-md'
            : 'border-transparent bg-white/90 backdrop-blur-sm',
        )}
      >
        <Container className="relative py-3.5 sm:py-4 lg:py-4">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <a href="#home" className="shrink-0" aria-label={`${BRAND} home`}>
              <img
                src={logoSrc}
                alt={BRAND}
                className="h-14 w-auto max-w-[min(300px,68vw)] object-contain object-left sm:h-16"
                width={360}
                height={64}
              />
            </a>
            <Button type="button" size="sm" className="hidden sm:inline-flex" onClick={openBooking}>
              Book
            </Button>
            <button
              type="button"
              className="inline-flex rounded-md border border-border p-2 text-heading"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          <div className="hidden lg:flex lg:items-center lg:gap-6 xl:gap-8">
            <a href="#home" className="group shrink-0" aria-label={`${BRAND} home`}>
              <img
                src={logoSrc}
                alt={BRAND}
                className="h-16 w-auto max-w-[min(420px,36vw)] object-contain object-left transition duration-300 group-hover:opacity-95 xl:h-[4.75rem] 2xl:h-20"
                width={420}
                height={80}
              />
            </a>

            <nav
              className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-5 gap-y-2 xl:gap-x-6"
              aria-label="Primary"
            >
              {NAV_ALL.map((link) => (
                <NavLink key={link.href} {...link} />
              ))}
            </nav>

            <div className="flex shrink-0 items-center gap-4 xl:gap-5">
              <div className="hidden shrink-0 items-center gap-3 border-r border-border pr-5 xl:flex">
                <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                <div className="text-[11px] leading-tight text-muted">
                  <SitePhones settings={settings} showLabels linkClassName="hover:text-primary" />
                  <a
                    href="#branches"
                    className="mt-0.5 flex items-center gap-1 transition hover:text-violet"
                  >
                    <MapPin className="h-3 w-3 text-primary" aria-hidden />
                    <span className="text-violet">{branchCount} branches</span>
                  </a>
                </div>
              </div>
              <Button type="button" size="sm" onClick={openBooking}>
                Book Appointment
              </Button>
            </div>
          </div>
        </Container>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-plum/40 backdrop-blur-sm"
              aria-label="Close menu overlay"
              onClick={() => setMobileOpen(false)}
            />
            <motion.nav
              aria-label="Mobile"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="absolute inset-y-0 right-0 flex w-[min(100%,22rem)] flex-col border-l border-border bg-white px-6 pb-8 pt-24 shadow-card"
            >
              <div className="mb-6 flex justify-start border-b border-border pb-5">
                <img
                  src={logoSrc}
                  alt={BRAND}
                  className="h-16 w-auto max-w-[min(320px,85vw)] object-contain object-left"
                />
              </div>
              <div className="flex flex-1 flex-col gap-1">
                {NAV_ALL.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-3 py-3 text-base font-medium text-heading transition hover:bg-surface-hover hover:text-primary"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <div className="space-y-3 border-t border-border pt-5">
                <div className="flex items-start gap-2 text-sm text-muted">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <SitePhones settings={settings} showLabels linkClassName="hover:text-primary" />
                </div>
                <Button type="button" className="w-full" size="md" onClick={openBooking}>
                  Book Appointment
                </Button>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>

      <BookAppointmentModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        settings={settings}
      />
    </>
  )
}