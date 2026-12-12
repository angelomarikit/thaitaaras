import { messengerUrlForBranchName } from '@/lib/branches'
import type { SiteSettings } from '@/types'

/** Site slug used to scope all CMS data within a shared Supabase project. */
export const SITE_SLUG =
  (import.meta.env.VITE_SITE_SLUG as string | undefined) ?? 'thai-taaras-wellness-spa'

/** Older Supabase seeds — used for site id + admin login compatibility. */
export const LEGACY_SITE_SLUGS = [
  'road-ways-thai-wellness-spa',
  'kocoon-wellness-spa',
] as const

export const SITE_URL =
  (import.meta.env.VITE_SITE_URL as string | undefined) ??
  'https://thai-taaras-wellness-spa.vercel.app'

/** Primary booking lines — Globe & Smart (stored as digits for tel: links). */
export const PHONE_GLOBE = '09773352499'
export const PHONE_SMART = '09517367018'
export const DEFAULT_PHONE = PHONE_GLOBE
export const DEFAULT_PHONE_TEL = `tel:${DEFAULT_PHONE}`

export const DEFAULT_ADDRESS = 'Bacoor, Cavite'

/** Marketing copy: provinces and metro areas Thai Taaras serves. */
export const SERVICE_REGIONS =
  'Cavite, Muntinlupa, Laguna, and Manila' as const
export const DEFAULT_BUSINESS_NAME = 'Thai Taaras Wellness Spa'
export const DEFAULT_LOGO_URL = '/thai-taaras-logo.png'
export const SITE_EMAIL = 'thaitaaras@gmail.com'

export { DEFAULT_BRANCHES, ensureBranches, branchTabLabel, messengerUrlForBranchName } from '@/lib/branches'

export function toTelHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (!digits) return 'Contact branch for number'
  if (digits.length === 11 && digits.startsWith('09')) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`
  }
  return phone
}

export type SitePhoneLine = { label: 'Globe' | 'Smart'; phone: string }

/** Distinct Globe / Smart entries for display and tel: links. */
export function sitePhoneLines(settings: SiteSettings): SitePhoneLine[] {
  const globe = (settings.phoneGlobe || settings.phone || '').replace(/\D/g, '')
  const smart = (settings.phoneSmart || '').replace(/\D/g, '')
  const lines: SitePhoneLine[] = []
  if (globe) lines.push({ label: 'Globe', phone: globe })
  if (smart && smart !== globe) lines.push({ label: 'Smart', phone: smart })
  return lines
}

export const PLACEHOLDER_PHONE = '09000000000'

export function settingsUsePlaceholderPhone(settings: SiteSettings): boolean {
  const digits = (n: string) => n.replace(/\D/g, '')
  return (
    digits(settings.phone) === PLACEHOLDER_PHONE ||
    digits(settings.phoneGlobe || settings.phone) === PLACEHOLDER_PHONE
  )
}

/**
 * Build a Facebook Messenger deep link (no Facebook App / Graph API required).
 */
export function buildMessengerLink(pageUrlOrId: string, prefilledText?: string): string {
  const raw = pageUrlOrId.trim()
  if (!raw) return ''

  const cleaned = raw.split('#')[0].split('?')[0]

  const threadId = cleaned.match(/facebook\.com\/messages\/t\/(\d+)/i)?.[1]
  const mMeId = cleaned.match(/m\.me\/([^/?#]+)/i)?.[1]
  const pagePath = cleaned.match(/facebook\.com\/(?:profile\.php\?id=)?([^/?#]+)/i)?.[1]
  const bareId = !/^https?:\/\//i.test(cleaned) ? cleaned.replace(/^@/, '') : null

  const pageKey = threadId || mMeId || (pagePath && pagePath !== 'messages' ? pagePath : null) || bareId
  if (!pageKey) return ''

  const draft = prefilledText?.trim()
  if (draft) {
    const text = draft.slice(0, 1000)
    return `https://m.me/${pageKey}?text=${encodeURIComponent(text)}`
  }

  if (threadId) return `https://www.facebook.com/messages/t/${threadId}`
  return `https://m.me/${pageKey}`
}

export function messengerUrlForBranch(settings: SiteSettings, branchName: string): string {
  return messengerUrlForBranchName(settings, branchName)
}

/** Build inquiry draft text for Messenger (clipboard / paste — always reliable). */
export function formatInquiryMessengerText(input: {
  branch: string
  name: string
  phone: string
  email?: string
  service: string
  preferredDate: string
  message: string
}): string {
  const lines = [
    `Hello Thai Taaras Body Massage Spa (${input.branch} branch)!`,
    ``,
    `Name: ${input.name}`,
    `Phone: ${input.phone}`,
    input.email?.trim() ? `Email: ${input.email.trim()}` : null,
    `Service: ${input.service}`,
    `Preferred date: ${input.preferredDate}`,
    ``,
    `Message:`,
    input.message,
  ]
  return lines.filter((line) => line !== null).join('\n')
}

export function formatInquiryMessengerTextShort(input: {
  branch: string
  name: string
  phone: string
  email?: string
  service: string
  preferredDate: string
  message: string
}): string {
  const parts = [
    `Hi Thai Taaras (${input.branch})!`,
    `Name: ${input.name}`,
    `Phone: ${input.phone}`,
    input.email?.trim() ? `Email: ${input.email.trim()}` : null,
    `Service: ${input.service}`,
    `Date: ${input.preferredDate}`,
    `Msg: ${input.message}`,
  ].filter((p): p is string => Boolean(p))
  return parts.join(' · ').slice(0, 280)
}

/** Open Messenger; fall back if the browser blocks window.open. */
export function openMessengerChat(url: string): boolean {
  if (!url) return false
  const popup = window.open(url, '_blank', 'noopener,noreferrer')
  if (popup) return true
  window.location.assign(url)
  return true
}