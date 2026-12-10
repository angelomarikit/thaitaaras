import { formatPhoneDisplay, sitePhoneLines, toTelHref } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { SiteSettings } from '@/types'

interface SitePhonesProps {
  settings: SiteSettings
  className?: string
  linkClassName?: string
  /** stack: one line per carrier; inline: separated by middot */
  variant?: 'stack' | 'inline'
  showLabels?: boolean
}

export function SitePhones({
  settings,
  className,
  linkClassName,
  variant = 'stack',
  showLabels = true,
}: SitePhonesProps) {
  const lines = sitePhoneLines(settings)
  if (!lines.length) return null

  const link = cn('transition hover:text-primary', linkClassName)

  if (variant === 'inline') {
    return (
      <span className={cn('inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1', className)}>
        {lines.map((line, i) => (
          <span key={line.phone} className="inline-flex items-center gap-x-3">
            {i > 0 && <span className="text-border" aria-hidden>·</span>}
            <a href={toTelHref(line.phone)} className={link}>
              {showLabels && (
                <span className="mr-1 text-violet">{line.label}</span>
              )}
              {formatPhoneDisplay(line.phone)}
            </a>
          </span>
        ))}
      </span>
    )
  }

  return (
    <span className={cn('inline-flex flex-col gap-0.5', className)}>
      {lines.map((line) => (
        <a key={line.phone} href={toTelHref(line.phone)} className={link}>
          {showLabels && (
            <span className="mr-1 text-violet">{line.label}</span>
          )}
          {formatPhoneDisplay(line.phone)}
        </a>
      ))}
    </span>
  )
}