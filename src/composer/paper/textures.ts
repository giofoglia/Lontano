// Code-drawn paper textures. Every texture is generated once on a canvas, turned into a blob URL and cached,
// so sheets and envelopes only ever composite a small repeating bitmap (no live SVG filters on scrolling content).
import { useEffect, useState } from 'react'
import { rng } from '../geometry'

/** Fine surface of a paper stock: fibre, tooth, laid lines. Tiles every GRAIN_TILE logical px. */
export type GrainKind = 'wove' | 'laid' | 'rag' | 'handmade' | 'vellum' | 'onion' | 'kraft' | 'pulp' | 'card' | 'linen' | 'ribbed' | 'creased' | 'flecked'
/** Slow, sheet-sized unevenness: tone clouds, foxing, tide lines. Tiles every MOTTLE_W x MOTTLE_H logical px. */
export type MottleKind = 'soft' | 'aged' | 'foxed' | 'tea' | 'parchment' | 'vellum' | 'kraft' | 'carbon' | 'pulp' | 'crinkle' | 'stained'

export const GRAIN_TILE = 192
export const MOTTLE_W = 600
export const MOTTLE_H = 840
export const MARBLE_TILE = 150

const G = 384 // texels of a grain tile (2 per logical px)

/** Grains taken from scans of real sheets (public/paper/grain-*.webp), one texel per logical px. */
export const PHOTO_TILE = 512
const PHOTO_GRAINS = new Set<string>(['wove', 'card', 'kraft', 'laid', 'linen', 'rag', 'onion', 'handmade', 'vellum', 'pulp', 'ribbed', 'creased', 'flecked'])
/** sheet-sized stains photographed from real old letters (public/paper/mottle-*.webp) */
const PHOTO_MOTTLES = new Set<string>(['stained'])
/** the repeat of a grain, in logical px */
export const grainTile = (kind: string) => (PHOTO_GRAINS.has(kind) ? PHOTO_TILE : GRAIN_TILE)

// ---------- periodic value noise ----------
function noise(w: number, h: number, cx: number, cy: number, seed: number): Float32Array {
  cx = Math.max(1, Math.min(w, Math.round(cx))); cy = Math.max(1, Math.min(h, Math.round(cy)))
  const r = rng(seed * 7919 + cx * 31 + cy)
  const lat = new Float32Array(cx * cy)
  for (let i = 0; i < lat.length; i++) lat[i] = r()
  const out = new Float32Array(w * h)
  const x0 = new Int32Array(w), x1 = new Int32Array(w), xf = new Float32Array(w)
  for (let x = 0; x < w; x++) {
    const u = (x / w) * cx, i = Math.floor(u), f = u - i
    x0[x] = i % cx; x1[x] = (i + 1) % cx; xf[x] = f * f * (3 - 2 * f)
  }
  for (let y = 0; y < h; y++) {
    const v = (y / h) * cy, j = Math.floor(v), g0 = v - j, g = g0 * g0 * (3 - 2 * g0)
    const r0 = (j % cy) * cx, r1 = ((j + 1) % cy) * cx
    const o = y * w
    for (let x = 0; x < w; x++) {
      const a = lat[r0 + x0[x]], b = lat[r0 + x1[x]], c = lat[r1 + x0[x]], d = lat[r1 + x1[x]]
      const f = xf[x]
      out[o + x] = a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g
    }
  }
  return out
}

function canvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return c
}

interface FibreOpts { n: number; len: [number, number]; width: [number, number]; curl?: number; angle?: number; spread?: number; alpha?: [number, number] }
/** Random short fibres drawn with wrap-around; returns coverage 0..1 per texel. */
function fibres(size: number, o: FibreOpts, seed: number): Float32Array {
  const out = new Float32Array(size * size)
  const c = canvas(size, size)
  const ctx = c?.getContext('2d', { willReadFrequently: true })
  if (!c || !ctx) return out
  const r = rng(seed)
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, size, size)
  ctx.lineCap = 'round'
  const [a0, a1] = o.alpha ?? [0.5, 1]
  for (let i = 0; i < o.n; i++) {
    const x = r() * size, y = r() * size
    const ang = o.angle === undefined ? r() * Math.PI : o.angle + (r() - 0.5) * (o.spread ?? 0.5)
    const len = o.len[0] + r() * (o.len[1] - o.len[0])
    const curl = (r() - 0.5) * (o.curl ?? 0.8) * len
    const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len
    const mx = x + dx / 2 - Math.sin(ang) * curl, my = y + dy / 2 + Math.cos(ang) * curl
    ctx.strokeStyle = `rgba(255,255,255,${(a0 + r() * (a1 - a0)).toFixed(3)})`
    ctx.lineWidth = o.width[0] + r() * (o.width[1] - o.width[0])
    for (let ox = -size; ox <= size; ox += size) for (let oy = -size; oy <= size; oy += size) {
      if (x + ox + len < -4 || x + ox - len > size + 4 || y + oy + len < -4 || y + oy - len > size + 4) continue
      ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.quadraticCurveTo(mx + ox, my + oy, x + dx + ox, y + dy + oy); ctx.stroke()
    }
  }
  const d = ctx.getImageData(0, 0, size, size).data
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4] / 255
  return out
}

/** Light a height field from the top left and add a tone field; negative = darker, positive = lighter. */
function shade(size: number, h: Float32Array, t: Float32Array | null, relief: number, dark: [number, number, number], maxA = 0.6): HTMLCanvasElement | null {
  const c = canvas(size, size)
  const ctx = c?.getContext('2d')
  if (!c || !ctx) return null
  const img = ctx.createImageData(size, size)
  const d = img.data
  for (let y = 0; y < size; y++) {
    const yu = ((y + size - 1) % size) * size, yd = ((y + 1) % size) * size, yo = y * size
    for (let x = 0; x < size; x++) {
      const xl = (x + size - 1) % size, xr = (x + 1) % size
      let v = ((h[yo + xr] - h[yo + xl]) + (h[yd + x] - h[yu + x])) * relief
      if (t) v += t[yo + x]
      const i = (yo + x) * 4
      if (v >= 0) { d[i] = 255; d[i + 1] = 253; d[i + 2] = 246; d[i + 3] = Math.min(maxA, v) * 255 }
      else { d[i] = dark[0]; d[i + 1] = dark[1]; d[i + 2] = dark[2]; d[i + 3] = Math.min(maxA, -v) * 255 }
    }
  }
  ctx.putImageData(img, 0, 0)
  return c
}

const WARM: [number, number, number] = [72, 50, 22]

function grain(kind: GrainKind): HTMLCanvasElement | null {
  const S = G, n = S * S
  const h = new Float32Array(n), t = new Float32Array(n)
  const add = (dst: Float32Array, src: Float32Array, k: number, bias = 0) => { for (let i = 0; i < n; i++) dst[i] += (src[i] - bias) * k }
  const white = noise(S, S, S, S, 11), fine = noise(S, S, 192, 192, 12), mid = noise(S, S, 96, 96, 13)
  let relief = 0.2
  let dark = WARM
  switch (kind) {
    case 'wove': {
      add(h, white, 0.35); add(h, fine, 0.6); add(h, mid, 0.5); add(h, noise(S, S, 40, 40, 14), 0.5)
      add(t, noise(S, S, 14, 14, 15), -0.035, 0.5)
      relief = 0.16
      break
    }
    case 'card': {
      add(h, white, 0.25); add(h, fine, 0.4); add(h, mid, 0.25)
      add(t, noise(S, S, 10, 10, 15), -0.02, 0.5)
      relief = 0.11
      break
    }
    case 'laid': {
      add(h, white, 0.28); add(h, fine, 0.45); add(h, mid, 0.35)
      const wob = noise(S, S, 5, 24, 16), wob2 = noise(S, S, 3, 48, 17)
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const i = y * S + x
        // laid lines every 4 logical px, with a density that wanders along each wire
        const rib = Math.cos((y / 8) * Math.PI * 2)
        const k = 0.35 + 0.9 * wob[i]
        h[i] += rib * 0.38 * k
        t[i] -= (rib * 0.5 + 0.5) * 0.028 * (0.5 + wob2[i])
        // chain lines every 64 logical px
        const cxd = Math.abs(((x + 64) % 128) - 64)
        if (cxd < 3) { const f = 1 - cxd / 3; h[i] -= f * 0.5; t[i] -= f * f * 0.05 }
      }
      add(t, noise(S, S, 12, 12, 18), -0.03, 0.5)
      relief = 0.15
      break
    }
    case 'linen': {
      add(h, white, 0.25); add(h, fine, 0.3)
      const a = noise(S, S, 48, 6, 19), b = noise(S, S, 6, 48, 20)
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const i = y * S + x
        h[i] += Math.cos((x / 6) * Math.PI * 2) * (0.15 + 0.5 * a[i]) + Math.cos((y / 6) * Math.PI * 2) * (0.15 + 0.5 * b[i])
      }
      relief = 0.13
      break
    }
    case 'rag': {
      add(h, white, 0.3); add(h, fine, 0.6); add(h, mid, 0.9); add(h, noise(S, S, 44, 44, 21), 1.3); add(h, noise(S, S, 20, 20, 22), 0.9)
      add(h, fibres(S, { n: 200, len: [12, 40], width: [0.6, 1.2], curl: 0.9 }, 23), 0.5)
      add(t, noise(S, S, 9, 9, 24), -0.045, 0.5)
      relief = 0.19
      break
    }
    case 'handmade': {
      add(h, white, 0.3); add(h, fine, 0.6); add(h, mid, 1.0); add(h, noise(S, S, 36, 36, 25), 1.7); add(h, noise(S, S, 14, 14, 26), 1.2)
      add(h, fibres(S, { n: 360, len: [10, 50], width: [0.6, 1.4], curl: 1.2 }, 27), 0.7)
      add(t, fibres(S, { n: 50, len: [6, 36], width: [0.7, 1.4], curl: 1.4, alpha: [0.3, 0.9] }, 28), -0.16)
      add(t, noise(S, S, 7, 7, 29), -0.07, 0.5)
      relief = 0.21
      break
    }
    case 'vellum': {
      add(h, white, 0.2); add(h, fine, 0.3); add(h, noise(S, S, 60, 60, 30), 0.3)
      const fol = noise(S, S, 48, 48, 33)
      // hair follicles: a fine, uneven stipple
      for (let i = 0; i < n; i++) if (white[i] > 0.9) t[i] -= (white[i] - 0.9) * 1.1 * fol[i]
      relief = 0.12
      dark = [96, 66, 26]
      break
    }
    case 'onion': {
      // the tile only carries the fine, slightly glassy surface; the cockling is sheet-sized (see the 'crinkle' mottle)
      add(h, white, 0.3); add(h, fine, 0.45); add(h, noise(S, S, 70, 70, 35), 0.5)
      const r3 = noise(S, S, 40, 36, 37)
      for (let i = 0; i < n; i++) h[i] += Math.abs(r3[i] - 0.5) * 1.3
      relief = 0.16
      dark = [60, 55, 45]
      break
    }
    case 'kraft': {
      add(h, white, 0.45); add(h, fine, 0.8); add(h, noise(S, S, 10, 150, 38), 1.5); add(h, noise(S, S, 30, 192, 39), 0.8)
      add(h, fibres(S, { n: 420, len: [20, 90], width: [0.8, 1.8], curl: 0.35, angle: 0, spread: 0.5 }, 40), 1.2)
      add(t, noise(S, S, 5, 120, 41), -0.1, 0.5)
      add(t, fibres(S, { n: 260, len: [16, 80], width: [0.7, 1.5], curl: 0.3, angle: 0, spread: 0.6, alpha: [0.3, 1] }, 42), -0.15)
      add(t, fibres(S, { n: 200, len: [12, 60], width: [0.7, 1.4], curl: 0.3, angle: 0, spread: 0.7, alpha: [0.3, 1] }, 43), 0.13)
      relief = 0.2
      dark = [58, 36, 14]
      break
    }
    case 'pulp': {
      add(h, white, 0.5); add(h, fine, 0.9); add(h, mid, 0.9); add(h, noise(S, S, 50, 50, 44), 0.8)
      add(t, fibres(S, { n: 320, len: [2, 9], width: [0.8, 1.8], curl: 1, alpha: [0.25, 1] }, 45), -0.2)
      add(t, fibres(S, { n: 160, len: [2, 8], width: [0.8, 1.5], curl: 1, alpha: [0.3, 1] }, 46), 0.16)
      add(t, noise(S, S, 12, 12, 47), -0.06, 0.5)
      relief = 0.2
      dark = [62, 44, 20]
      break
    }
  }
  return shade(S, h, t, relief, dark)
}

interface MottleOpts {
  clouds: number; light?: number; fox?: number; tide?: number; blots?: number
  /** vein-like darker lines (skins) */
  veins?: number
  /** cockled, crinkled relief lit from the top left (thin papers) */
  crinkle?: number
  color: [number, number, number]; foxColor?: [number, number, number]; seed: number
}
const MOTTLES: Record<MottleKind, MottleOpts> = {
  soft: { clouds: 0.05, light: 0.05, color: [120, 88, 40], seed: 3 },
  aged: { clouds: 0.13, light: 0.05, fox: 26, color: [128, 86, 30], seed: 5 },
  stained: { clouds: 0.12, light: 0.04, fox: 60, color: [128, 86, 30], seed: 89 }, // drawn from a photograph; this is the fallback
  foxed: { clouds: 0.12, light: 0.04, fox: 190, blots: 5, color: [130, 84, 30], foxColor: [142, 78, 26], seed: 8 },
  tea: { clouds: 0.1, tide: 0.2, fox: 14, color: [124, 78, 24], seed: 13 },
  parchment: { clouds: 0.2, light: 0.1, fox: 40, blots: 4, veins: 0.09, color: [122, 80, 26], seed: 21 },
  vellum: { clouds: 0.1, light: 0.12, veins: 0.07, color: [150, 104, 44], seed: 34 },
  crinkle: { clouds: 0.03, light: 0.03, crinkle: 1, color: [70, 62, 48], seed: 233 },
  kraft: { clouds: 0.1, light: 0.05, color: [70, 42, 12], seed: 55 },
  carbon: { clouds: 0.05, blots: 7, color: [56, 50, 110], foxColor: [50, 46, 120], seed: 89 },
  pulp: { clouds: 0.1, light: 0.03, fox: 20, color: [110, 86, 46], seed: 144 },
}

function mottle(kind: MottleKind): HTMLCanvasElement | null {
  const o = MOTTLES[kind]
  const W = 300, H = 420, n = W * H
  const c = canvas(W, H)
  const ctx = c?.getContext('2d')
  if (!c || !ctx) return null
  const a = noise(W, H, 3, 4, o.seed), b = noise(W, H, 7, 9, o.seed + 1), d2 = noise(W, H, 17, 23, o.seed + 2), e = noise(W, H, 40, 56, o.seed + 3)
  const tideN = o.tide ? noise(W, H, 2, 3, o.seed + 4) : null
  const veinA = o.veins ? noise(W, H, 4, 5, o.seed + 5) : null, veinB = o.veins ? noise(W, H, 9, 12, o.seed + 6) : null
  let ridge: Float32Array | null = null
  if (o.crinkle) {
    // crumpled and smoothed out again: flat facets, each tilted a little differently to the light, with fine creases between them
    let sd = (o.seed * 2654435761) >>> 0
    const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296 }
    const P = 64
    const px = new Float32Array(P), py = new Float32Array(P), tilt = new Float32Array(P)
    for (let k = 0; k < P; k++) { px[k] = rnd() * W; py[k] = rnd() * H; tilt[k] = rnd() - 0.5 }
    ridge = new Float32Array(n)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let d1 = 1e9, d2b = 1e9, k1 = 0
      for (let k = 0; k < P; k++) {
        let dx = Math.abs(x - px[k]), dy = Math.abs(y - py[k])
        if (dx > W / 2) dx = W - dx
        if (dy > H / 2) dy = H - dy
        const dd = dx * dx + dy * dy
        if (dd < d1) { d2b = d1; d1 = dd; k1 = k } else if (dd < d2b) d2b = dd
      }
      const gap = Math.sqrt(d2b) - Math.sqrt(d1)
      const crease = Math.max(0, 1 - gap / 2.2)
      ridge[y * W + x] = (tilt[k1] * 0.05 + crease * crease * (tilt[k1] > 0 ? 0.05 : -0.06)) * o.crinkle
    }
  }
  const img = ctx.createImageData(W, H)
  const d = img.data
  for (let i = 0; i < n; i++) {
    const cl = a[i] * 0.5 + b[i] * 0.3 + d2[i] * 0.14 + e[i] * 0.06 // 0..1, mean .5
    let v = (cl - 0.5) * 2 * o.clouds * 1.6 // + darker, - lighter
    if (v < 0) v *= (o.light ?? 0) / Math.max(0.001, o.clouds)
    if (tideN && o.tide) {
      const q = tideN[i] * 0.75 + b[i] * 0.25
      // inside the stain a little darker, with a sharp dark rim where the tea dried
      const inside = q > 0.56 ? 1 : 0
      const rim = Math.max(0, 1 - Math.abs(q - 0.56) * 55)
      const rim2 = Math.max(0, 1 - Math.abs(q - 0.66) * 70)
      v += inside * o.tide * 0.32 + rim * rim * o.tide * (0.5 + e[i]) * 0.9 + rim2 * rim2 * o.tide * 0.35
    }
    if (veinA && veinB && o.veins) {
      const v1 = 1 - Math.min(1, Math.abs(veinA[i] - 0.5) * 16), v2 = 1 - Math.min(1, Math.abs(veinB[i] - 0.5) * 22)
      v += (v1 * v1 + v2 * v2 * 0.5) * o.veins * (0.4 + b[i])
    }
    if (ridge) v += ridge[i]
    const j = i * 4
    if (v >= 0) { d[j] = o.color[0]; d[j + 1] = o.color[1]; d[j + 2] = o.color[2]; d[j + 3] = Math.min(0.7, v) * 255 }
    else { d[j] = 255; d[j + 1] = 252; d[j + 2] = 240; d[j + 3] = Math.min(0.5, -v) * 255 }
  }
  ctx.putImageData(img, 0, 0)
  // foxing and blots, drawn with wrap-around so the tile repeats down a long sheet
  const r = rng(o.seed * 131 + 7)
  const fc = o.foxColor ?? [140, 84, 30]
  const spot = (x: number, y: number, rad: number, alpha: number, col: [number, number, number]) => {
    for (let ox = -W; ox <= W; ox += W) for (let oy = -H; oy <= H; oy += H) {
      const px = x + ox, py = y + oy
      if (px + rad < 0 || px - rad > W || py + rad < 0 || py - rad > H) continue
      const g = ctx.createRadialGradient(px, py, 0, px, py, rad)
      g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${alpha})`)
      g.addColorStop(0.45, `rgba(${col[0]},${col[1]},${col[2]},${alpha * 0.55})`)
      g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`)
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill()
    }
  }
  if (o.fox) {
    // foxing gathers in loose clusters
    const clusters = Array.from({ length: Math.max(3, Math.round(o.fox / 14)) }, () => [r() * W, r() * H, 20 + r() * 60])
    for (let i = 0; i < o.fox; i++) {
      const cl = clusters[Math.floor(r() * clusters.length)]
      const far = r() < 0.3
      const x = far ? r() * W : cl[0] + (r() + r() - 1) * cl[2], y = far ? r() * H : cl[1] + (r() + r() - 1) * cl[2]
      const big = r() < 0.12
      spot(x, y, big ? 3 + r() * 5 : 0.7 + r() * 2.2, big ? 0.1 + r() * 0.12 : 0.2 + r() * 0.3, fc)
    }
  }
  if (o.blots) for (let i = 0; i < o.blots; i++) spot(r() * W, r() * H, 14 + r() * 40, 0.05 + r() * 0.08, fc)
  return c
}

function inkMask(kind: 'pen' | 'type'): HTMLCanvasElement | null {
  const S = G, n = S * S
  const c = canvas(S, S)
  const ctx = c?.getContext('2d')
  if (!c || !ctx) return null
  const white = noise(S, S, S, S, 61), fine = noise(S, S, 192, 192, 62), mid = noise(S, S, 64, 64, 63)
  const blot = noise(S, S, 22, 26, 64), band = noise(S, S, 5, 40, 65)
  const img = ctx.createImageData(S, S)
  const d = img.data
  for (let i = 0; i < n; i++) {
    let a: number
    if (kind === 'pen') {
      // sparse paper-coloured specks where the nib skipped the valleys of the tooth, plus a slow change in ink load
      a = Math.max(0, white[i] * 0.45 + fine[i] * 0.55 - 0.69) * 2.4 + Math.max(0, mid[i] - 0.5) * 0.16 + Math.max(0, blot[i] - 0.45) * 0.14
      a = Math.min(0.5, a)
    } else {
      // a typewriter ribbon: grainier, with soft patches where the key struck lightly
      a = Math.max(0, white[i] * 0.5 + fine[i] * 0.5 - 0.6) * 2.6 + Math.max(0, blot[i] - 0.42) * 0.55 + Math.max(0, band[i] - 0.5) * 0.25
      a = Math.min(0.62, a)
    }
    const j = i * 4
    d[j] = d[j + 1] = d[j + 2] = 255; d[j + 3] = a * 255
  }
  ctx.putImageData(img, 0, 0)
  return c
}

export const MARBLE_PALETTES: Record<string, string[]> = {
  blue: ['#22395a', '#3d5f86', '#e9dfc4', '#a8452f', '#c9a24a', '#1a2a44', '#6f8fae'],
  red: ['#7d2a22', '#b5553c', '#f0e2c2', '#27405e', '#d7a94e', '#5a1a18', '#e3b09a'],
  green: ['#22483c', '#4f7c62', '#efe4c6', '#8a5a2c', '#d9b65c', '#18332b', '#9fbe9a'],
  rose: ['#9a4a62', '#d79aa6', '#f6ead8', '#6a7fa6', '#e3c178', '#7a2f4a', '#f1c9c9'],
}
const rgb = (hex: string) => { const v = parseInt(hex.slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255] }

function marble(name: string): HTMLCanvasElement | null {
  const pal = (MARBLE_PALETTES[name] ?? MARBLE_PALETTES.blue).map(rgb)
  const S = 300
  const c = canvas(S, S)
  const ctx = c?.getContext('2d')
  if (!c || !ctx) return null
  const w1 = noise(S, S, 3, 3, 71), w2 = noise(S, S, 7, 7, 72), w3 = noise(S, S, 19, 19, 73), w4 = noise(S, S, 60, 60, 74)
  const img = ctx.createImageData(S, S)
  const d = img.data
  // band table: colour index and width
  const bands = [0, 2, 1, 5, 2, 3, 0, 4, 2, 6, 1, 2, 5, 0, 2, 3]
  const nb = bands.length
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x
    // combed stone marbling: bands bent by slow noise, with a finer comb on top
    const comb = Math.sin(((x / S) * 12 + (w2[i] - 0.5) * 1.5) * Math.PI * 2) * 0.09
    let ph = (y / S) * 3 + (x / S) * 1 + (w1[i] - 0.5) * 2.6 + (w2[i] - 0.5) * 1.1 + (w3[i] - 0.5) * 0.3 + comb
    ph = (ph - Math.floor(ph)) * nb
    const k = Math.floor(ph), f = ph - k
    const a = pal[bands[k % nb]], b = pal[bands[(k + 1) % nb]]
    const e = f > 0.9 ? (f - 0.9) / 0.1 : 0
    // thin pale veins between the bands
    const vein = f > 0.86 && f < 0.94 ? 1 - Math.abs(f - 0.9) / 0.04 : 0
    const g = 0.92 + w4[i] * 0.16
    const j = i * 4
    for (let q = 0; q < 3; q++) {
      let v = a[q] + (b[q] - a[q]) * e
      v = v + (240 - v) * vein * 0.55
      d[j + q] = Math.max(0, Math.min(255, v * g))
    }
    d[j + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return c
}

function build(key: string): HTMLCanvasElement | null {
  const [type, name] = key.split(':')
  if (type === 'grain') return grain(name as GrainKind)
  if (type === 'mottle') return mottle(name as MottleKind)
  if (type === 'ink') return inkMask(name as 'pen' | 'type')
  if (type === 'marble') return marble(name)
  return null
}

const cache = new Map<string, string>()
const pending = new Map<string, Promise<string | undefined>>()
let queue: Promise<unknown> = Promise.resolve()

/** The cached URL of a texture, if it has been generated already. */
export function texUrl(key: string): string | undefined { return cache.get(key) }

/** Generate a texture off the critical path (one per task) and cache its blob URL. */
export function requestTex(key: string): Promise<string | undefined> {
  const hit = cache.get(key)
  if (hit) return Promise.resolve(hit)
  const [type, name] = key.split(':')
  if (type === 'grain' && PHOTO_GRAINS.has(name)) {
    const url = `${import.meta.env.BASE_URL}paper/grain-${name}.webp`
    cache.set(key, url)
    return Promise.resolve(url)
  }
  if (type === 'mottle' && PHOTO_MOTTLES.has(name)) {
    const url = `${import.meta.env.BASE_URL}paper/mottle-${name}.webp`
    cache.set(key, url)
    return Promise.resolve(url)
  }
  let p = pending.get(key)
  if (!p) {
    p = new Promise<string | undefined>(resolve => {
      queue = queue.then(() => new Promise<void>(next => {
        setTimeout(() => {
          let c: HTMLCanvasElement | null = null
          try { c = build(key) } catch { c = null }
          if (!c) { resolve(undefined); next(); return }
          const done = (url?: string) => { if (url) cache.set(key, url); resolve(url); next() }
          try {
            c.toBlob(b => done(b ? URL.createObjectURL(b) : undefined), 'image/png')
          } catch { done(undefined) }
        }, 0)
      }))
    })
    pending.set(key, p)
  }
  return p
}

/** URL of a generated texture; undefined until it is ready (the caller simply renders without it). */
export function useTex(key: string | null | undefined | false): string | undefined {
  const [, bump] = useState(0)
  useEffect(() => {
    if (!key || cache.has(key)) return
    let live = true
    requestTex(key).then(() => { if (live) bump(n => n + 1) })
    return () => { live = false }
  }, [key])
  return key ? cache.get(key) : undefined
}

export const cssUrl = (u: string | undefined) => (u ? `url("${u}")` : undefined)
