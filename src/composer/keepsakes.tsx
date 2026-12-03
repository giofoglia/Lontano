// Public entry point of the keepsake catalogue. The artwork lives in ./catalog/keeps*.tsx.
import { KEEPSAKE_GROUPS } from './catalog/keepKit'
import type { KeepsakeDef, KeepsakeGroup } from './catalog/keepKit'
import { KEEPS_1 } from './catalog/keeps1'
import { KEEPS_2 } from './catalog/keeps2'
import './catalog.css'
import './catalog/strings'

export type { KeepsakeDef, KeepsakeGroup }
export { KEEPSAKE_GROUPS }

export const KEEPSAKES: KeepsakeDef[] = [...KEEPS_1, ...KEEPS_2]

export const keepsakeGroupKey = (g: KeepsakeGroup) => 'composer.keepGroup.' + g

/** Catalogue grouped for the pickers, in display order. */
export function keepsakesByGroup(): { group: KeepsakeGroup; nameKey: string; keepsakes: KeepsakeDef[] }[] {
  return KEEPSAKE_GROUPS.map(group => ({ group, nameKey: keepsakeGroupKey(group), keepsakes: KEEPSAKES.filter(k => k.group === group) })).filter(g => g.keepsakes.length)
}

const byId = new Map(KEEPSAKES.map(k => [k.id, k]))
export function keepsakeById(id: string): KeepsakeDef | undefined {
  return byId.get(id)
}

export function KeepsakeArt({ id, width = 80, className }: { id: string; width?: number | string; className?: string }) {
  const k = keepsakeById(id)
  if (!k) return null
  return (
    <svg className={className} width={width} viewBox="0 0 100 140" aria-hidden="true" style={{ aspectRatio: '100 / 140', height: 'auto', overflow: 'visible' }}>
      {k.art}
    </svg>
  )
}
