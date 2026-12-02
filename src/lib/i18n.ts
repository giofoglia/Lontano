// Tiny i18n. Each module registers its own dictionary: registerStrings({ en: {...}, it: {...} })
// Keys should be prefixed per module ("journey.", "composer.", "app.") to avoid clashes.
import { useSyncExternalStore } from 'react'
import type { Lang } from '../types'

const KEY = 'lontano.lang'
const dict: Record<Lang, Record<string, string>> = { en: {}, it: {} }
let lang: Lang = (localStorage.getItem(KEY) as Lang) || (navigator.language?.startsWith('it') ? 'it' : 'en')
const subs = new Set<() => void>()

export function registerStrings(d: Partial<Record<Lang, Record<string, string>>>) {
  for (const l of Object.keys(d) as Lang[]) Object.assign(dict[l], d[l])
}
export const getLang = () => lang
export function setLang(l: Lang) {
  lang = l
  localStorage.setItem(KEY, l)
  document.documentElement.lang = l
  subs.forEach(f => f())
}
/** t('key', { n: 3 }) replaces {n}. Falls back to English, then the key. */
export function t(key: string, vars?: Record<string, string | number>) {
  let s = dict[lang][key] ?? dict.en[key] ?? key
  if (vars) for (const k in vars) s = s.replaceAll(`{${k}}`, String(vars[k]))
  return s
}
/** Hook: returns t and re-renders on language change. */
export function useT() {
  useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => lang)
  return t
}
export function useLang() {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => lang)
}
