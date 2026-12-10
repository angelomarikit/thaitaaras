import type { BusinessHour } from '@/types'

/** Default schedule — open around the clock, every day. */
export const OPEN_24_7_HOURS: BusinessHour[] = [
  { day: 'Monday', open: '00:00', close: '23:59', closed: false, open24Hours: true },
  { day: 'Tuesday', open: '00:00', close: '23:59', closed: false, open24Hours: true },
  { day: 'Wednesday', open: '00:00', close: '23:59', closed: false, open24Hours: true },
  { day: 'Thursday', open: '00:00', close: '23:59', closed: false, open24Hours: true },
  { day: 'Friday', open: '00:00', close: '23:59', closed: false, open24Hours: true },
  { day: 'Saturday', open: '00:00', close: '23:59', closed: false, open24Hours: true },
  { day: 'Sunday', open: '00:00', close: '23:59', closed: false, open24Hours: true },
]

export function isOpen24HoursDay(h: BusinessHour): boolean {
  return Boolean(h.open24Hours) || (h.open === '00:00' && h.close === '23:59' && !h.closed)
}

export function allDaysOpen24Hours(hours: BusinessHour[]): boolean {
  return hours.length > 0 && hours.every((h) => !h.closed && isOpen24HoursDay(h))
}

export function formatBusinessHoursLine(h: BusinessHour): string {
  if (h.closed) return 'Closed'
  if (isOpen24HoursDay(h)) return 'Open 24 hours'
  if (h.open && h.close) return `${h.open} – ${h.close}`
  return 'Open'
}

/** Legacy Kocoon / placeholder hours before Road Ways 24/7 update. */
export function hoursUseLegacySchedule(hours: BusinessHour[]): boolean {
  return hours.some(
    (h) => h.open === '10:00 AM' && h.close === '10:00 PM' && !h.open24Hours,
  )
}