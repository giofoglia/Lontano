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

/** pixels per unit (a keepsake is 100 x 140 units): pictures are painted at the smallest of these that is sharp */
export const SCALES = [1.2, 1.8, 2.6, 3.8, 5.4]
export function scaleFor(cssWidth: number, dpr: number) {
  const need = (cssWidth * Math.min(3, Math.max(1, dpr))) / 100 / 0.94
  return SCALES.find(s => s >= need) ?? SCALES[SCALES.length - 1]
}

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

export const hasPainter = (id: string) => id in PAINTERS

export function paintKeepsake(id: string, S: number, wantMaps = false): { canvas: HTMLCanvasElement; maps?: Maps } | null {
  const fn = PAINTERS[id]
  if (!fn) return null
  const p = new Painter(id, S)
  fn(p)
  return bake(p, wantMaps)
}

// Finished pictures are kept as blob URLs for the session and, in production, in the Cache API so
// that the next visit does not paint them again. Bump VERSION whenever a painter changes.
const VERSION = 'k3'
const STORE = 'lontano-keepsakes'
const persist = !import.meta.env.DEV && typeof caches !== 'undefined'
const urls = new Map<string, Promise<string | null>>()
const done = new Map<string, string>()
let chain: Promise<unknown> = Promise.resolve()
const pause = () => new Promise<void>(r => { const s = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler; if (s?.yield) s.yield().then(r); else setTimeout(r, 0) })

async function fromStore(key: string): Promise<Blob | null> {
  if (!persist) return null
  try { const c = await caches.open(STORE); const r = await c.match('/__keepsakes/' + key); return r ? await r.blob() : null } catch { return null }
}
function toStore(key: string, b: Blob) {
  if (!persist) return
  caches.open(STORE).then(c => c.put('/__keepsakes/' + key, new Response(b, { headers: { 'content-type': b.type } }))).catch(() => {})
}

/** the URL if this picture is already finished */
export const peekKeepsake = (id: string, S: number) => done.get(id + '@' + S) ?? null

/** Blob URL of a keepsake picture; painted once, one at a time, off the critical path. */
export function keepsakeUrl(id: string, S: number): Promise<string | null> {
  const key = id + '@' + S
  let u = urls.get(key)
  if (!u) {
    const cached = fromStore(VERSION + '/' + key)
    u = chain.then(() => cached).then(async hit => {
      let b = hit
      if (!b) {
        await fontsReady(); await pause()
        const out = paintKeepsake(id, S)
        if (!out) return null
        b = await new Promise<Blob | null>(res => out.canvas.toBlob(res, 'image/webp', 0.9))
        if (b) toStore(VERSION + '/' + key, b)
      }
      if (!b) return null
      const url = URL.createObjectURL(b); done.set(key, url); return url
    }).catch(() => null)
    chain = u
    urls.set(key, u)
  }
  return u
}
