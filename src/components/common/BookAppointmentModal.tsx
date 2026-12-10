import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { SitePhones } from '@/components/common/SitePhones'
import {
  ensureBranches,
  formatPhoneDisplay,
  SITE_EMAIL,
  sitePhoneLines,
  toTelHref,
} from '@/lib/constants'
import type { SiteSettings } from '@/types'

interface BookAppointmentModalProps {
  open: boolean
  onClose: () => void
  settings: SiteSettings
}

function toWhatsAppHref(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (!digits) return ''
  const intl = digits.startsWith('0') ? `63${digits.slice(1)}` : digits
  return `https://wa.me/${intl}`
}

export function BookAppointmentModal({ open, onClose, settings }: BookAppointmentModalProps) {
  const branches = ensureBranches(settings)
  const mainEmail = settings.email || SITE_EMAIL
  const mainLines = sitePhoneLines(settings)
  const mainPhone = mainLines[0]?.phone ?? settings.phoneGlobe ?? settings.phone

  return (
    <Modal open={open} onClose={onClose} title="Message Us" size="md">
      <div className="space-y-6">
        <p className="text-sm text-muted">
          Choose a branch and reach us through your preferred channel.
        </p>

        <div className="rounded-xl border border-border bg-bg-elevated p-5">
          <div className="mb-3 flex items-center gap-2">
            <Phone className="h-4 w-4 text-primary" />
            <h4 className="font-display text-lg text-heading">Main line</h4>
          </div>
          <SitePhones settings={settings} showLabels className="text-sm text-muted-light" />
          <a
            href={`mailto:${mainEmail}`}
            className="mt-3 flex items-center gap-2 text-sm text-muted-light transition hover:text-primary"
          >
            <Mail className="h-4 w-4 text-primary" />
            {mainEmail}
          </a>
        </div>

        <div className="max-h-[50vh] space-y-4 overflow-y-auto pr-1">
          {branches.map((branch) => {
            const phone = branch.phone || mainPhone
            const wa = toWhatsAppHref(phone)
            const showBothLines = !branch.phone
            return (
              <div
                key={branch.id}
                className="rounded-xl border border-border bg-bg-elevated p-5"
              >
                <div className="mb-3 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <h4 className="font-display text-lg text-heading">{branch.name}</h4>
                </div>
                <p className="mb-3 text-sm text-muted">{branch.address}</p>
                <ul className="space-y-3 text-sm text-muted-light">
                  {showBothLines ? (
                    <li className="flex gap-3">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <SitePhones settings={settings} showLabels />
                    </li>
                  ) : (
                    phone && (
                      <li>
                        <a
                          href={toTelHref(phone)}
                          className="flex items-start gap-3 transition hover:text-primary"
                        >
                          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                          {formatPhoneDisplay(phone)}
                        </a>
                      </li>
                    )
                  )}
                  {wa && (
                    <li>
                      <a
                        href={wa}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-start gap-3 transition hover:text-primary"
                      >
                        <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        WhatsApp
                      </a>
                    </li>
                  )}
                  {branch.messengerUrl && (
                    <li>
                      <a
                        href={branch.messengerUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-start gap-3 transition hover:text-primary"
                      >
                        <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        Facebook Messenger
                      </a>
                    </li>
                  )}
                  {branch.googleMapsUrl && (
                    <li>
                      <a
                        href={branch.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-start gap-3 transition hover:text-primary"
                      >
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        Get directions
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </Modal>
  )
}