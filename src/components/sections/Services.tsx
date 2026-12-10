import { useMemo, useState } from 'react'
import { Clock } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Container } from '@/components/common/Container'
import { Modal } from '@/components/common/Modal'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeading } from '@/components/common/SectionHeading'
import {
  ServiceCardImage,
  ServiceDetailImage,
} from '@/components/sections/ServiceCardImage'
import { SERVICE_CATEGORY_ORDER } from '@/data/mockData'
import { formatDuration } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { Service } from '@/types'

interface ServicesProps {
  services: Service[]
}

function durationText(service: Service): string {
  return service.durationLabel?.trim() || formatDuration(service.duration)
}

export function Services({ services }: ServicesProps) {
  const categories = useMemo(() => {
    const present = new Set(services.map((s) => s.category))
    const ordered = SERVICE_CATEGORY_ORDER.filter((c) => present.has(c))
    const extras = [...present].filter(
      (c) => !(SERVICE_CATEGORY_ORDER as readonly string[]).includes(c),
    )
    return [...ordered, ...extras]
  }, [services])

  const [activeCategory, setActiveCategory] = useState<string>(categories[0] ?? '')
  const [selected, setSelected] = useState<Service | null>(null)

  const currentCategory = categories.includes(activeCategory)
    ? activeCategory
    : (categories[0] ?? '')

  const filtered = services.filter((s) => s.category === currentCategory)

  return (
    <section id="services" className="section-pad relative">
      <Container>
        <SectionHeading
          eyebrow="Our Services"
          title="Wellness Treatments Crafted for You"
          subtitle="Browse by category and choose the treatment that fits your wellness needs."
        />

        <div
          className="mb-8 flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Service categories"
        >
          {categories.map((category) => {
            const selectedTab = category === currentCategory
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedTab}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 text-sm transition',
                  selectedTab
                    ? 'border-primary bg-primary text-white shadow-primary'
                    : 'border-border bg-bg-elevated text-violet hover:border-primary/30 hover:bg-surface-hover',
                )}
              >
                {category}
              </button>
            )
          })}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" role="tabpanel">
          {filtered.map((service, index) => (
            <Reveal key={service.id} delay={index * 0.04}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-card transition duration-500 hover:-translate-y-1 hover:border-primary/25">
                <div className="relative">
                  <ServiceCardImage service={service} priority={index < 2} />
                  {service.featured && (
                    <span className="absolute left-3 top-3 z-10 rounded-md border border-border bg-white/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-violet shadow-sm">
                      Featured
                    </span>
                  )}
                </div>
                <div className="relative flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl text-heading">{service.name}</h3>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted">
                      <Clock className="h-3.5 w-3.5 text-primary" />
                      {durationText(service)}
                    </span>
                  </div>
                  <p className="mb-5 flex-1 text-sm leading-relaxed text-muted">
                    {service.shortDescription}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    onClick={() => setSelected(service)}
                  >
                    {service.ctaLabel || 'View Details'}
                  </Button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">No services in this category yet.</p>
        )}
      </Container>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name} size="xl">
        {selected && (
          <div className="grid gap-6 md:grid-cols-2">
            <ServiceDetailImage service={selected} />
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-3 text-sm text-muted">
                <span className="rounded-md border border-primary/25 bg-surface-hover px-2 py-1 text-primary">
                  {selected.category}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4 text-primary" />
                  {durationText(selected)}
                </span>
              </div>
              <p className="leading-relaxed text-muted">{selected.description}</p>
              {selected.benefits.length > 0 && (
                <div className="mt-5">
                  <h4 className="mb-2 text-sm font-semibold uppercase tracking-wider text-violet">
                    Highlights
                  </h4>
                  <ul className="space-y-1.5 text-sm text-muted">
                    {selected.benefits.map((b) => (
                      <li key={b}>• {b}</li>
                    ))}
                  </ul>
                </div>
              )}
              {selected.inclusions.length > 0 && (
                <div className="mt-4">
                  <h4 className="mb-2 text-sm font-semibold uppercase tracking-wider text-violet">
                    Inclusions
                  </h4>
                  <ul className="space-y-1.5 text-sm text-muted">
                    {selected.inclusions.map((b) => (
                      <li key={b}>• {b}</li>
                    ))}
                  </ul>
                </div>
              )}
              <Button href="#booking" className="mt-6">
                Book This Service
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
