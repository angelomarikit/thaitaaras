import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { Container } from '@/components/common/Container'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeading } from '@/components/common/SectionHeading'
import { branchTabLabel } from '@/lib/constants'
import { isBrokenUploadUrl } from '@/lib/imageUpload'
import { cn } from '@/lib/utils'
import type { StaffMember } from '@/types'

interface TeamProps {
  staff: StaffMember[]
  branchNames?: string[]
}

function hasFeedback(url: string | undefined): boolean {
  return Boolean(url && !isBrokenUploadUrl(url))
}

export function Team({ staff, branchNames }: TeamProps) {
  const tabs = useMemo(() => {
    if (branchNames?.length) return branchNames
    const fromStaff = [...new Set(staff.map((m) => m.branch).filter(Boolean))]
    return fromStaff.length ? fromStaff : ['Bacoor']
  }, [branchNames, staff])

  const [activeBranch, setActiveBranch] = useState(tabs[0] ?? 'Bacoor')
  const [preview, setPreview] = useState<{ name: string; url: string } | null>(null)

  const filtered = useMemo(
    () => staff.filter((member) => member.branch === activeBranch),
    [staff, activeBranch],
  )

  return (
    <section id="team" className="section-pad relative">
      <Container>
        <SectionHeading
          eyebrow="Our Team"
          title="Meet Our Wellness Therapists"
          subtitle="Experienced professionals dedicated to your comfort, care, and lasting relaxation."
        />

        <div
          className="mb-8 flex gap-2 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Team branches"
        >
          {tabs.map((branch) => {
            const selected = branch === activeBranch
            return (
              <button
                key={branch}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveBranch(branch)}
                className={cn(
                  'shrink-0 rounded-full border px-4 py-2 text-sm uppercase tracking-wider transition',
                  selected
                    ? 'border-primary bg-primary text-white shadow-primary'
                    : 'border-border bg-bg-elevated text-violet hover:border-primary/30 hover:bg-surface-hover',
                )}
              >
                {branchTabLabel(branch)}
              </button>
            )
          })}
        </div>

        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">
            Therapists for {branchTabLabel(activeBranch)} will appear here soon.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" role="tabpanel">
            {filtered.map((member, i) => {
              const feedback = hasFeedback(member.feedbackImageUrl)
              return (
                <Reveal key={member.id} delay={i * 0.05}>
                  <article className="group overflow-hidden rounded-2xl border border-border bg-white shadow-card">
                    <div className="relative aspect-[3/4] overflow-hidden bg-bg-elevated">
                      {!isBrokenUploadUrl(member.imageUrl) ? (
                        <img
                          src={member.imageUrl}
                          alt={member.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-muted">
                          Photo coming soon
                        </div>
                      )}
                      {feedback && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreview({ name: member.name, url: member.feedbackImageUrl })
                          }
                          className="absolute -bottom-3 -right-2 z-10 w-[46%] max-w-[9rem] rotate-6 rounded-md border border-border bg-white p-1 shadow-lg transition hover:rotate-3 hover:scale-105"
                          aria-label={`View guest feedback for ${member.name}`}
                        >
                          <img
                            src={member.feedbackImageUrl}
                            alt=""
                            className="aspect-[3/4] w-full rounded object-cover"
                          />
                          <span className="mt-1 block text-center text-[9px] font-semibold uppercase tracking-wider text-bg">
                            Guest feedback
                          </span>
                        </button>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-lg text-heading">{member.name}</h3>
                      <p className="mt-1 text-xs font-medium uppercase tracking-wider text-violet">
                        {member.position}
                      </p>
                      <p className="mt-2 line-clamp-3 text-sm text-muted">{member.bio}</p>
                      <p className="mt-3 text-xs uppercase tracking-wider text-muted-light">
                        {member.yearsExperience}+ years · {member.specialty}
                      </p>
                    </div>
                  </article>
                </Reveal>
              )
            })}
          </div>
        )}
      </Container>

      {preview ? (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Customer feedback for ${preview.name}`}
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full border border-white/20 bg-black/40 p-2 text-cream transition hover:bg-black/60"
            aria-label="Close feedback preview"
            onClick={() => setPreview(null)}
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={preview.url}
            alt={`Customer feedback for ${preview.name}`}
            className="max-h-[88vh] max-w-full rounded-md border border-white/30 bg-white object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}
    </section>
  )
}