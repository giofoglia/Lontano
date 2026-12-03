// Keepsakes, part two: paper ephemera and small things (painted in ./keeps/papers and objects).
import { keep } from './keepKit'
import type { KeepsakeDef } from './keepKit'

export const KEEPS_2: KeepsakeDef[] = [
  ...['ticket', 'steamer', 'theatre', 'tram', 'luggage-label', 'calling-card', 'playing-card', 'map', 'music', 'clipping', 'telegram', 'recipe', 'bookmark', 'postcard'].map(id => keep(id, 'papers')),
  ...['ribbon', 'thread', 'lace', 'seahorse', 'shell', 'coin', 'wing', 'key', 'teatag', 'matchbook', 'sketch', 'silhouette', 'tag'].map(id => keep(id, 'objects')),
]
