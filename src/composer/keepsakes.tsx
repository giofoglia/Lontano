// Public entry point of the keepsake catalogue. The pictures are painted by ./catalog/keeps.
import { KEEPSAKE_GROUPS } from './catalog/keepKit'
import type { KeepsakeDef, KeepsakeGroup } from './catalog/keepKit'
import { KEEPS_1 } from './catalog/keeps1'
import { KEEPS_2 } from './catalog/keeps2'
import './catalog.css'
import './catalog/strings'
import { KeepImg } from './catalog/keeps/view'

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

/** A keepsake as a photograph-like picture of the real object resting on the page, with its shadow.
 *  Painted once per size into a cached bitmap (see ./catalog/keeps/render.ts). */
export function KeepsakeArt({ id, width = 80, className, alt, eager }: { id: string; width?: number | string; className?: string; alt?: string; eager?: boolean }) {
  if (!keepsakeById(id)) return null
  return <KeepImg id={id} width={width} className={className} alt={alt} eager={eager} />
}

export { KeepsakeStage } from './catalog/keeps/view'
