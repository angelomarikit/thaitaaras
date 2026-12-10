import { Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { SitePhones } from '@/components/common/SitePhones'
import { DEFAULT_LOGO_URL, ensureBranches } from '@/lib/constants'
import type { PageContent, SiteSettings } from '@/types'

interface FooterProps {
  settings: SiteSettings
  content: PageContent
}

const QUICK_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#services', label: 'Services' },
  { href: '#team', label: 'Our Team' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#branches', label: 'Branches' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
]

export function Footer({ settings, content }: FooterProps) {
  const year = new Date().getFullYear()
  const branches = ensureBranches(settings)
  const brand = settings.businessName || 'Thai Taaras Body Massage Spa'

  return (
    <footer className="border-t border-white/10 bg-plum-deep text-white/90">
      <Container className="section-pad !pb-10 !pt-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <img
              src={settings.logoUrl || DEFAULT_LOGO_URL}
              alt={brand}
              className="mb-5 h-16 w-auto max-w-[min(280px,100%)] object-contain object-left"
              width={260}
              height={56}
            />
            <p className="text-sm leading-relaxed text-white/75">{content.footer.description}</p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary-soft">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-white/75 transition hover:text-white">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary-soft">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <a href="#services" className="hover:text-white">
                  Auto Massage Chair
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-white">
                  Traditional Massage
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-white">
                  Massage Plus & Deluxe
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-white">
                  Hand & Foot Spa
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-primary-soft">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              {branches.slice(0, 3).map((b) => (
                <li key={b.id} className="flex gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-soft" />
                  <span>
                    <span className="block text-xs font-medium uppercase tracking-wider text-primary-soft/90">
                      {b.name}
                    </span>
                    {b.address}
                  </span>
                </li>
              ))}
              {branches.length > 3 && (
                <li>
                  <a href="#locations" className="text-primary-soft hover:text-white">
                    + {branches.length - 3} more locations
                  </a>
                </li>
              )}
              <li className="flex gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary-soft" />
                <SitePhones settings={settings} showLabels linkClassName="hover:text-white" />
              </li>
              {settings.email && (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-2 hover:text-white"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-primary-soft" />
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>
            <div className="mt-5 flex gap-3">
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="rounded-full border border-white/20 p-2 text-white/75 transition hover:border-primary-soft/50 hover:text-white"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="rounded-full border border-white/20 p-2 text-white/75 transition hover:border-primary-soft/50 hover:text-white"
                >
                  <Instagram className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-white/60 sm:flex-row sm:text-left">
          <p>
            © {year} {brand}. All Rights Reserved.
          </p>
          <a href="/admin" className="transition hover:text-white">
            Admin
          </a>
        </div>
      </Container>
    </footer>
  )
}