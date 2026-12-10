import { Facebook, MapPin, Phone } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Container } from '@/components/common/Container'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeading } from '@/components/common/SectionHeading'
import { SitePhones } from '@/components/common/SitePhones'
import { ensureBranches, formatPhoneDisplay, toTelHref } from '@/lib/constants'
import type { SiteSettings } from '@/types'

interface LocationsProps {
  settings: SiteSettings
}

export function Locations({ settings }: LocationsProps) {
  const branches = ensureBranches(settings)

  return (
    <section id="locations" className="section-pad relative bg-bg-elevated">
      <Container>
        <SectionHeading
          eyebrow="Our Locations"
          title="All Six Locations"
          subtitle="Quick reference for every branch — tap Directions or scroll up to Branches for photos and highlights."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch, i) => (
            <Reveal key={branch.id} delay={i * 0.04}>
              <article className="flex h-full flex-col rounded-2xl border border-border bg-white p-6 shadow-card transition duration-300 hover:border-primary/30">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
                  <MapPin className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="font-display text-xl font-semibold text-heading">{branch.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{branch.address}</p>
                <div className="mt-4 flex gap-2 text-sm text-muted-light">
                  <Phone className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                  {branch.phone ? (
                    <a href={toTelHref(branch.phone)} className="transition hover:text-primary">
                      {formatPhoneDisplay(branch.phone)}
                    </a>
                  ) : (
                    <SitePhones settings={settings} showLabels />
                  )}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {branch.googleMapsUrl && (
                    <Button
                      href={branch.googleMapsUrl}
                      variant="outline"
                      size="sm"
                      className="!translate-y-0 hover:!translate-y-0"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Directions
                    </Button>
                  )}
                  {branch.messengerUrl && (
                    <Button
                      href={branch.messengerUrl}
                      variant="secondary"
                      size="sm"
                      className="!translate-y-0 hover:!translate-y-0"
                    >
                      <Facebook className="h-3.5 w-3.5" />
                      Message
                    </Button>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}