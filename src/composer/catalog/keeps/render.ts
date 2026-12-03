// Renders keepsakes to cached bitmaps. Loaded lazily (dynamic import) by ../../keepsakes.tsx.
import { Painter, bake } from './engine'
import type { Maps } from './engine'
import { FLORA } from './flora'
import type { Paint } from './flora'
import { LEAVES } from './leaves'
import { PLUMES } from './plumes'
import { PAPERS } from './papers'
import { OBJECTS } from './objects'

export const PAINTERS: Record<string, Paint> = { ...FLORA, ...LEAVES, ...PLUMES, ...PAPERS, ...OBJECTS }

/** pixels per unit: a keepsake is 100 x 140 units */
export const TIERS = { thumb: 2.6, full: 6 }
export type Tier = keyof typeof TIERS

let fonts: Promise<unknown> | null = null
/** the printed keepsakes need their typefaces before they are painted */
function fontsReady() {
  if (!fonts) {
    const want = ['600 12px Oswald', '12px Rye', '800 12px "Playfair Display"', '12px "Special Elite"', '12px "EB Garamond"', 'italic 12px "EB Garamond"', '12px "La Belle Aurore"', '12px Cinzel', '12px "Pinyon Script"', '12px UnifrakturMaguntia', '12px "IM Fell English SC"']
    const load = typeof document !== 'undefined' && document.fonts ? Promise.all(want.map(f => document.fonts.load(f).catch(() => null))) : Promise.resolve()
    fonts = Promise.race([load, new Promise(r => setTimeout(r, 2500))])
  }
  return fonts
}

export function paintKeepsake(id: string, S: number, wantMaps = false): { canvas: HTMLCanvasElement; maps?: Maps } | null {
  const fn = PAINTERS[id]
  if (!fn) return null
  const p = new Painter(id, S)
  fn(p)
  return bake(p, wantMaps)
}

const urls = new Map<string, Promise<string | null>>()
let chain: Promise<unknown> = Promise.resolve()
const pause = () => new Promise<void>(r => { const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler; if (s?.yield) s.yield().then(r); else setTimeout(r, 0) })

/** Blob URL of a keepsake picture; painted once, one at a time, off the critical path. */
export function keepsakeUrl(id: string, tier: Tier): Promise<string | null> {
  const key = id + '@' + tier
  let u = urls.get(key)
  if (!u) {
    u = chain.then(fontsReady).then(pause).then(() => {
      const out = paintKeepsake(id, TIERS[tier])
      if (!out) return null
      return new Promise<string | null>(res => out.canvas.toBlob(b => res(b ? URL.createObjectURL(b) : null), 'image/webp', 0.92))
    }).catch(() => null)
    chain = u
    urls.set(key, u)
  }
  return u
}
