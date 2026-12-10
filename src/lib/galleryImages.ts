/** Object-position hints for gallery WebP assets (faces / hands in frame). */
export const GALLERY_IMAGE_POSITION: Record<string, string> = {
  '/images/services/automated-massage-chair.webp': 'center 50%',
  '/images/services/traditional-thai-massage.webp': 'center 35%',
  '/images/services/full-body-oil-massage.webp': 'center 30%',
  '/images/services/hot-stone-massage.webp': 'center 32%',
  '/images/services/herbal-compress-massage.webp': 'center 30%',
  '/images/services/foot-reflexology.webp': 'center 35%',
  '/images/services/head-and-scalp-massage.webp': 'center 55%',
  '/images/services/back-and-shoulder-massage.webp': 'center 40%',
  '/images/services/aromatherapy-massage.webp': 'center 50%',
  '/images/services/thai-stretching-massage.webp': 'center 55%',
  '/images/services/hand-massage.webp': 'center 55%',
  '/images/services/spa-wellness-essentials.webp': 'center 50%',
}

export function galleryObjectPosition(imageUrl: string): string {
  return GALLERY_IMAGE_POSITION[imageUrl] ?? 'center center'
}