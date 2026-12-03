// Shared definitions for the keepsakes. The pictures themselves are painted procedurally, once, by
// ./keeps (see keeps/render.ts) and shown through KeepsakeArt in ../keepsakes.tsx.
import type { ReactNode } from 'react'

export type KeepsakeGroup = 'flowers' | 'leaves' | 'feathers' | 'papers' | 'objects'
export const KEEPSAKE_GROUPS: KeepsakeGroup[] = ['flowers', 'leaves', 'feathers', 'papers', 'objects']

export interface KeepsakeDef {
  id: string
  nameKey: string
  kind: 'flower' | 'keepsake'
  group: KeepsakeGroup
  /** no longer used: the artwork is painted by ./keeps; kept optional for compatibility */
  art?: ReactNode
}

export const keep = (id: string, group: KeepsakeGroup): KeepsakeDef =>
  ({ id, nameKey: 'composer.keep.' + id, kind: group === 'flowers' || group === 'leaves' ? 'flower' : 'keepsake', group })
