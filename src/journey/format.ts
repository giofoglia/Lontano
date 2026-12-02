import { getLang, t } from '../lib/i18n'

const H = 3600000, D = 86400000

/** Locale for dates: the viewer's own locale when it matches the app language, else the app language. */
export function viewerLocale(): string {
  const lang = getLang()
  const nav = typeof navigator !== 'undefined' ? navigator.language : ''
  return nav && nav.toLowerCase().startsWith(lang) ? nav : lang
}

/** "about 12 days" style duration (without the "about"). */
export function roughDuration(ms: number): string {
  if (ms < 1.5 * H) return t('journey.dur.minutes', { n: Math.max(1, Math.round(ms / 60000 / 5) * 5 || 1) })
  if (ms < 36 * H) { const n = Math.round(ms / H); return n === 1 ? t('journey.dur.hour') : t('journey.dur.hours', { n }) }
  if (ms < 21 * D) { const n = Math.round(ms / D); return n === 1 ? t('journey.dur.day') : t('journey.dur.days', { n }) }
  if (ms < 75 * D) return t('journey.dur.weeks', { n: Math.round(ms / (7 * D)) })
  return t('journey.dur.months', { n: Math.round(ms / (30.4 * D)) })
}

export function fmtKm(km: number): string {
  const n = km < 10 ? Math.round(km * 10) / 10 : Math.round(km)
  return n.toLocaleString(viewerLocale())
}

export function fmtDateTime(ms: number): string {
  return new Intl.DateTimeFormat(viewerLocale(), { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(ms)
}

export function fmtDate(ms: number): string {
  return new Intl.DateTimeFormat(viewerLocale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(ms)
}

/** Arrival date for the tariff board: with the hour when it is soon. */
export function fmtArrival(ms: number, fromNow: number): string {
  const soon = fromNow < 3 * D
  return new Intl.DateTimeFormat(viewerLocale(), soon
    ? { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' }).format(ms)
}

export function splitCountdown(ms: number): { d: number; h: number; m: number; s: number } {
  const x = Math.max(0, Math.floor(ms / 1000))
  return { d: Math.floor(x / 86400), h: Math.floor((x % 86400) / 3600), m: Math.floor((x % 3600) / 60), s: x % 60 }
}
