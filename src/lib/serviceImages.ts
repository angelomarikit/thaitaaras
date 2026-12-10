import type { Service } from '@/types'

export const SERVICE_IMAGES_BASE = '/images/services'

/** Card image layout per service slug — keeps faces/hands in frame. */
export const SERVICE_IMAGE_LAYOUT: Record<
  string,
  { file: string; galleryFile?: string; objectPosition: string; alt: string }
> = {
  'auto-massage-chair': {
    file: 'automated-massage-chair.webp',
    objectPosition: 'center 45%',
    alt: 'Luxury Thai spa reception and relaxation lounge with warm golden lighting',
  },
  'kws-signature-massage': {
    file: 'traditional-thai-massage.webp',
    objectPosition: 'center 35%',
    alt: 'Therapist performing traditional Thai massage on a relaxed guest in a tropical spa room',
  },
  'kws-combination-massage': {
    file: 'full-body-oil-massage.webp',
    objectPosition: 'center 30%',
    alt: 'Full-body oil massage with a professional therapist applying warm oil to the back',
  },
  'kws-thai-massage': {
    file: 'traditional-thai-massage.webp',
    galleryFile: 'thai-stretching-massage.webp',
    objectPosition: '60% 35%',
    alt: 'Traditional dry Thai massage with focused pressure and assisted stretching techniques',
  },
  'kws-shiatsu-massage': {
    file: 'back-and-shoulder-massage.webp',
    objectPosition: 'center 40%',
    alt: 'Serene Thai-inspired treatment room prepared for back and shoulder massage',
  },
  'kws-swedish-massage': {
    file: 'full-body-oil-massage.webp',
    galleryFile: 'aromatherapy-massage.webp',
    objectPosition: '55% 28%',
    alt: 'Relaxing Swedish-style oil massage in a candlelit tropical wellness spa',
  },
  'kws-signature-massage-plus': {
    file: 'hot-stone-massage.webp',
    objectPosition: 'center 32%',
    alt: 'Hot stone massage with smooth heated stones placed along the spine',
  },
  'kws-combination-massage-plus': {
    file: 'herbal-compress-massage.webp',
    objectPosition: 'center 30%',
    alt: 'Herbal compress massage using traditional Thai luk pra kob compress balls',
  },
  'kws-swedish-massage-plus': {
    file: 'hot-stone-massage.webp',
    galleryFile: 'aromatherapy-massage.webp',
    objectPosition: 'left center',
    alt: 'Swedish massage enhanced with hot stone therapy in a warm spa setting',
  },
  'kws-signature-massage-deluxe': {
    file: 'thai-stretching-massage.webp',
    objectPosition: 'center 55%',
    alt: 'Premium outdoor Thai spa pavilion with massage table and tropical garden views',
  },
  'kws-combination-massage-deluxe': {
    file: 'spa-wellness-essentials.webp',
    objectPosition: 'center 50%',
    alt: 'Tranquil tropical spa courtyard with massage table and wellness essentials',
  },
  'hot-stone-or-ventosa-therapy': {
    file: 'hot-stone-massage.webp',
    objectPosition: 'right center',
    alt: 'Therapeutic hot stone placement during a professional spa treatment',
  },
  'ear-candling-therapy': {
    file: 'head-and-scalp-massage.webp',
    objectPosition: 'center 60%',
    alt: 'Calm tropical spa retreat with stone basin, towels, and relaxation essentials',
  },
  'hand-spa': {
    file: 'hand-massage.webp',
    objectPosition: 'center 55%',
    alt: 'Spa still life with massage oils, hot stones, herbal compresses, and tropical flowers',
  },
  'foot-spa': {
    file: 'foot-reflexology.webp',
    objectPosition: 'center 35%',
    alt: 'Foot reflexology massage performed by a skilled therapist in a serene spa',
  },
  'manicure': {
    file: 'hand-massage.webp',
    galleryFile: 'spa-wellness-essentials.webp',
    objectPosition: '70% 50%',
    alt: 'Nourishing hand and nail care essentials arranged in a tropical spa setting',
  },
  'pedicure': {
    file: 'foot-reflexology.webp',
    galleryFile: 'head-and-scalp-massage.webp',
    objectPosition: '45% 40%',
    alt: 'Refreshing foot spa and reflexology care in a warmly lit wellness room',
  },
}

export function serviceImageUrl(file: string): string {
  return `${SERVICE_IMAGES_BASE}/${file}`
}

export function resolveServiceImage(service: Service): {
  src: string
  gallerySrc: string
  objectPosition: string
  alt: string
} {
  const layout = SERVICE_IMAGE_LAYOUT[service.slug]
  const src = layout
    ? serviceImageUrl(layout.file)
    : service.imageUrl || serviceImageUrl('spa-wellness-essentials.webp')
  const gallerySrc = layout?.galleryFile
    ? serviceImageUrl(layout.galleryFile)
    : service.galleryImageUrl || src
  const useCard =
    service.imageUrl?.includes('/images/services/') ||
    service.imageUrl?.includes('thai-taaras-media') ||
    service.imageUrl?.includes('road-ways-media') ||
    (service.imageUrl?.startsWith('http') && !service.imageUrl.includes('/spa/'))
  const useGallery =
    service.galleryImageUrl?.includes('/images/services/') ||
    service.galleryImageUrl?.includes('thai-taaras-media') ||
    service.galleryImageUrl?.includes('road-ways-media') ||
    (service.galleryImageUrl?.startsWith('http') && !service.galleryImageUrl.includes('/spa/'))

  return {
    src: useCard ? service.imageUrl : src,
    gallerySrc: useGallery ? service.galleryImageUrl : gallerySrc,
    objectPosition: layout?.objectPosition ?? 'center center',
    alt: layout?.alt ?? `${service.name} at Thai Taaras Body Massage Spa`,
  }
}