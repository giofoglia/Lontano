// Page geometry contract shared by the composer and LetterView.
// A sheet is always laid out at a logical width of PAGE_W CSS px and scaled with a CSS transform,
// so text wraps identically at any display size and the drawing layer (same aspect as the sheet) lines up.
export const PAGE_W = 600
export const PAGE_H = 840
export const PAGE_STEP = 420
export const MARGIN_X = 54
export const MARGIN_TOP = 62
export const MARGIN_BOTTOM = 60

export function lineHeightFor(fontSize: number) {
  return Math.round(fontSize * 1.6)
}

/** Sheet height (logical px) needed for a given content height: one page, then growing by half pages. */
export function quantizeHeight(needed: number) {
  if (needed <= PAGE_H) return PAGE_H
  return PAGE_H + Math.ceil((needed - PAGE_H) / PAGE_STEP) * PAGE_STEP
}

/** Pixel density of the drawing layer for a sheet of the given logical height (long side about 1600 px). */
export function drawingScale(h: number) {
  const s = 1600 / Math.max(PAGE_W, h)
  return Math.max(1, Math.min(2, s)) * (h > 6000 ? 6000 / h : 1)
}

export function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

/** Small deterministic PRNG (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function luminance(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return 0.8
  const n = parseInt(m[1], 16)
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
}

/** Mix a hex colour towards white (amt > 0) or black (amt < 0). */
export function shade(hex: string, amt: number) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return hex
  const n = parseInt(m[1], 16)
  const t = amt > 0 ? 255 : 0
  const a = Math.abs(amt)
  const c = (v: number) => Math.round(v + (t - v) * a).toString(16).padStart(2, '0')
  return '#' + c((n >> 16) & 255) + c((n >> 8) & 255) + c(n & 255)
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}
