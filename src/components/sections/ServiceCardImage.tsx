import { resolveServiceImage } from '@/lib/serviceImages'
import { cn } from '@/lib/utils'
import type { Service } from '@/types'

interface ServiceCardImageProps {
  service: Service
  /** First visible cards in grid — load sooner */
  priority?: boolean
  className?: string
}

export function ServiceDetailImage({ service }: { service: Service }) {
  const { gallerySrc, objectPosition, alt } = resolveServiceImage(service)
  return (
    <img
      src={gallerySrc}
      alt={alt}
      width={1400}
      height={1050}
      sizes="(max-width: 768px) 100vw, 480px"
      className="aspect-[4/3] w-full rounded-xl object-cover"
      style={{ objectPosition }}
      loading="lazy"
      decoding="async"
    />
  )
}

export function ServiceCardImage({ service, priority = false, className }: ServiceCardImageProps) {
  const { src, objectPosition, alt } = resolveServiceImage(service)

  return (
    <div className={cn('relative aspect-[16/11] overflow-hidden bg-bg-elevated', className)}>
      <img
        src={src}
        alt={alt}
        width={1400}
        height={963}
        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 400px"
        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
        style={{ objectPosition }}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface from-0% via-surface/55 via-35% to-transparent to-70%"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent"
        aria-hidden
      />
    </div>
  )
}