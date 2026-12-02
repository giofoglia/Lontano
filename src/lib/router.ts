import { useSyncExternalStore } from 'react'
const sub = (f: () => void) => { window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f) }
/** Hash router: returns path segments, e.g. "#/letter/abc" -> ['letter','abc'] */
export function useRoute(): string[] {
  const h = useSyncExternalStore(sub, () => location.hash)
  return h.replace(/^#\/?/, '').split('/').filter(Boolean)
}
export function go(path: string) { location.hash = '#/' + path.replace(/^\//, ''); window.scrollTo(0, 0) }
