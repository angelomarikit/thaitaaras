import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Container } from '@/components/common/Container'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeading } from '@/components/common/SectionHeading'
import { SitePhones } from '@/components/common/SitePhones'
import { allDaysOpen24Hours } from '@/lib/businessHours'
import { branchesForShowcaseSlider, ensureBranches } from '@/lib/branches'
import { cn } from '@/lib/utils'
import type { BranchLocation, SiteSettings } from '@/types'

const BRANCH_IMAGE_POSITION: Record<string, string> = {
  'branch-bacoor': 'center 35%',
  'branch-alabang': 'center 40%',
  'branch-los-banos': 'center 42%',
  'branch-masapang': 'center 45%',
  'branch-pagsanjan': 'center 38%',
  'branch-bay': 'center 42%',
}

interface BranchesProps {
  settings: SiteSettings
}

interface BranchSlideProps {
  branch: BranchLocation
  settings: SiteSettings
  open24: boolean
  index: number
}

function BranchSlide({ branch, settings, open24, index }: BranchSlideProps) {
  const hasImage = Boolean(branch.imageUrl?.trim())

  return (
    <article
      className={cn(
        'group grid h-full overflow-hidden rounded-3xl border border-border bg-white shadow-card',
        'grid-rows-[minmax(220px,38vh)_auto] sm:grid-rows-none sm:grid-cols-2 sm:min-h-[min(420px,70vh)]',
      )}
    >
      <div className="relative min-h-[220px] overflow-hidden sm:min-h-[360px]">
        {hasImage ? (
          <img
            src={branch.imageUrl}
            alt={`${branch.name} branch — Thai Taaras Body Massage Spa`}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
            style={{ objectPosition: BRANCH_IMAGE_POSITION[branch.id] ?? 'center center' }}
            loading={index === 0 ? 'eager' : 'lazy'}
            decoding="async"
            sizes="(max-width: 1024px) 92vw, 480px"
          />
        ) : (
          <div className="relative flex h-full min-h-[220px] flex-col items-center justify-center bg-gradient-to-br from-primary/25 via-surface to-bg px-6 text-center">
            <div className="pointer-events-none absolute inset-0 low-poly-overlay opacity-25" />
            <MapPin className="relative h-12 w-12 text-violet/40" aria-hidden />
            <p className="relative mt-4 font-display text-3xl text-heading">{branch.name}</p>
            <p className="relative mt-2 text-sm text-muted">Branch photo coming soon</p>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-white/15 to-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-white/10 sm:to-white/85" />
        <div className="absolute left-4 top-4 rounded-full border border-primary/25 bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary backdrop-blur-sm">
          {branch.name} Branch
        </div>
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet">
          Thai Taaras Body Massage Spa
        </p>
        <h3 className="mt-2 font-display text-2xl text-heading sm:text-3xl">{branch.name}</h3>
        {branch.tagline && (
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{branch.tagline}</p>
        )}
        <ul className="mt-5 space-y-2.5 text-sm text-muted-light">
          <li className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            <span>{branch.address}</span>
          </li>
          <li className="flex flex-wrap items-start gap-x-2 gap-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-violet">Call</span>
            <SitePhones settings={settings} showLabels variant="inline" />
          </li>
          {open24 && (
            <li className="flex items-center gap-2 text-primary-light">
              <Clock className="h-4 w-4 shrink-0 text-primary" aria-hidden />
              Open 24 hours · 7 days a week
            </li>
          )}
        </ul>
        <div className="mt-6 flex flex-wrap gap-2.5">
          {branch.googleMapsUrl && (
            <Button href={branch.googleMapsUrl} size="sm" className="sm:!px-5">
              <MapPin className="h-4 w-4" />
              Get directions
            </Button>
          )}
          <Button href="#contact" variant="secondary" size="sm" className="sm:!px-5">
            Book at this branch
          </Button>
        </div>
      </div>
    </article>
  )
}

export function Branches({ settings }: BranchesProps) {
  const branches = branchesForShowcaseSlider(ensureBranches(settings))
  const open24 = allDaysOpen24Hours(settings.businessHours)
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current
      if (!track) return
      const clamped = Math.max(0, Math.min(index, branches.length - 1))
      const slide = track.children.item(clamped) as HTMLElement | null
      slide?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
      setActive(clamped)
    },
    [branches.length],
  )

  useEffect(() => {
    const track = trackRef.current
    if (!track || !branches.length) return

    const onScroll = () => {
      const trackRect = track.getBoundingClientRect()
      const centerX = trackRect.left + trackRect.width / 2
      let closest = 0
      let minDist = Number.POSITIVE_INFINITY
      Array.from(track.children).forEach((child, index) => {
        const r = (child as HTMLElement).getBoundingClientRect()
        const dist = Math.abs(r.left + r.width / 2 - centerX)
        if (dist < minDist) {
          minDist = dist
          closest = index
        }
      })
      setActive(closest)
    }

    onScroll()
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => track.removeEventListener('scroll', onScroll)
  }, [branches.length])

  if (!branches.length) return null

  return (
    <section id="branches" className="section-pad relative overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-primary/8 blur-3xl" />
      <Container className="relative">
        <SectionHeading
          eyebrow="Our Branches"
          title="Visit Us in Person"
          subtitle="Swipe or use the arrows to explore all six Thai Taaras branches — skillful massage and spa care across Cavite, Muntinlupa, Laguna, and Manila, open 24/7."
        />

        <Reveal>
          <div className="mt-10 flex items-center justify-end gap-2 sm:mt-12">
            <span className="mr-auto hidden text-sm text-muted sm:inline">
              {active + 1} / {branches.length}
            </span>
            <button
              type="button"
              aria-label="Previous branch"
              onClick={() => scrollToIndex(active - 1)}
              disabled={active === 0}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-heading shadow-sm transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next branch"
              onClick={() => scrollToIndex(active + 1)}
              disabled={active === branches.length - 1}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-heading shadow-sm transition hover:border-primary/40 hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </Reveal>

        <div className="relative mt-5 sm:mt-6">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-white to-transparent sm:w-16" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-white to-transparent sm:w-16" />
          <div
            ref={trackRef}
            className={cn(
              'flex gap-5 overflow-x-auto scroll-smooth px-1 pb-4 pt-1',
              'snap-x snap-mandatory',
              '[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            )}
            aria-roledescription="carousel"
            aria-label="Branch locations"
          >
            {branches.map((branch, index) => (
              <div
                key={branch.id}
                className={cn(
                  'snap-center shrink-0 transition-opacity duration-300',
                  'w-[min(100%,920px)] max-w-[92vw] sm:max-w-none',
                  'sm:w-[min(88%,920px)] lg:w-[min(78%,960px)]',
                  index === active ? 'opacity-100' : 'opacity-[0.88]',
                )}
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${branches.length}`}
              >
                <BranchSlide
                  branch={branch}
                  settings={settings}
                  open24={open24}
                  index={index}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-2" role="tablist" aria-label="Choose branch">
          {branches.map((branch, index) => (
            <button
              key={branch.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Go to ${branch.name} branch`}
              onClick={() => scrollToIndex(index)}
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                index === active
                  ? 'w-8 bg-primary'
                  : 'w-2 bg-violet/30 hover:bg-violet/55',
              )}
            />
          ))}
        </div>
      </Container>
    </section>
  )
}