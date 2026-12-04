import { t, getLang } from './i18n'
const loc = () => (getLang() === 'it' ? 'it-IT' : 'en-GB')
export function fmtDate(ms: number, withTime = false) {
  return new Intl.DateTimeFormat(loc(), withTime
    ? { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'long', year: 'numeric' }).format(ms)
}
/** short postmark date: "2 Dec" this year, "12 Nov 2025" otherwise */
export function fmtDateShort(ms: number) {
  const sameYear = new Date(ms).getFullYear() === new Date().getFullYear()
  return new Intl.DateTimeFormat(loc(), sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' }).format(ms).replace(/\.$/, '')
}
/** "12 days, 4 hours" style duration, coarse on purpose */
export function fmtDuration(ms: number) {
  if (ms <= 0) return t('app.dur.now')
  const m = Math.floor(ms / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24)
  if (d >= 1) return t(d === 1 ? 'app.dur.day' : 'app.dur.days', { n: d }) + (h % 24 ? ', ' + t(h % 24 === 1 ? 'app.dur.hour' : 'app.dur.hours', { n: h % 24 }) : '')
  if (h >= 1) return t(h === 1 ? 'app.dur.hour' : 'app.dur.hours', { n: h }) + (m % 60 ? ', ' + t('app.dur.min', { n: m % 60 }) : '')
  return t('app.dur.min', { n: Math.max(1, m) })
}
export const fmtKm = (km: number) => new Intl.NumberFormat(loc(), { maximumFractionDigits: 0 }).format(km) + ' km'
/** "Saturday 12 December" */
export function fmtDay(ms: number) {
  return new Intl.DateTimeFormat(loc(), { weekday: 'long', day: 'numeric', month: 'long' }).format(ms)
}
