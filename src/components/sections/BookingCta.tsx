import { MessageCircle, Phone } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Container } from '@/components/common/Container'
import { Reveal } from '@/components/common/Reveal'
import { SitePhones } from '@/components/common/SitePhones'
import { buildMessengerLink, sitePhoneLines, toTelHref } from '@/lib/constants'
import type { BookingCtaContent, SiteSettings } from '@/types'

interface BookingCtaProps {
  content: BookingCtaContent
  settings: SiteSettings
}

export function BookingCta({ content, settings }: BookingCtaProps) {
  const primary =
    sitePhoneLines(settings)[0]?.phone ?? settings.phoneGlobe ?? settings.phone
  const messengerHref = settings.messengerUrl
    ? buildMessengerLink(settings.messengerUrl)
    : '#contact'

  return (
    <section id="booking" className="relative overflow-hidden border-y border-border bg-surface-hover">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-white to-bg-elevated" />
      <Container className="relative section-pad text-center">
        <Reveal>
          <h2 className="font-display text-3xl text-heading sm:text-5xl">{content.title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted sm:text-lg">{content.description}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href={toTelHref(primary)} size="lg">
              <Phone className="h-4 w-4" />
              {content.primaryButton}
            </Button>
            <Button href="#contact" variant="secondary" size="lg">
              {content.secondaryButton}
            </Button>
            <Button href={messengerHref} variant="outline" size="lg">
              <MessageCircle className="h-4 w-4" />
              {content.tertiaryButton}
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm tracking-wide text-violet">
            <SitePhones settings={settings} variant="inline" linkClassName="hover:text-primary" />
            <a href="#locations" className="transition hover:text-primary">
              View all locations
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}