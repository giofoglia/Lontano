// Keepsake renderer. Every keepsake is painted procedurally into three canvases (colour, relief,
// surface finish), then lit once from the top left as a height field: bevelled edges, raised veins,
// letterpress, metal highlights, ambient occlusion and a contact shadow all come from the relief.
// The result is cached as a bitmap; the enlarged view relights the same maps in a small shader.
import { hash, rng } from '../../geometry'

export type Ctx = CanvasRenderingContext2D
export type Style = string | CanvasGradient | CanvasPattern
/** surface finish: specular strength, shininess, grain (fibre and mottling), all 0..1 */
export type Mat = readonly [number, number, number]
export const M = {
  paper: [0.03, 0.1, 0.9], card: [0.06, 0.2, 0.55], gloss: [0.3, 0.55, 0.2], petal: [0.07, 0.15, 0.5], leaf: [0.16, 0.3, 0.45],
  waxy: [0.34, 0.45, 0.25], barb: [0.16, 0.25, 0.2], metal: [1, 0.5, 0.16], silk: [0.5, 0.3, 0.12], thread: [0.22, 0.25, 0.3],
  horn: [0.42, 0.5, 0.3], ink: [0.02, 0.1, 0.8], chalk: [0, 0.1, 1],
} satisfies Record<string, Mat>

export const W = 100, H = 140, PAD = 0
const TAU = Math.PI * 2
export { TAU }

export interface LayOpts {
  m?: Mat
  /** fine relief added (0..1 of `ks` units) */
  h?: number
  /** broad, rounded relief added (0..1 of `kb` units) */
  hb?: number
  /** how strongly the silhouette edge browns with age, 0..1 */
  edge?: number
  a?: number
  blend?: GlobalCompositeOperation
  /** cast a soft shadow on what lies beneath: blur in units */
  sh?: number
  sha?: number
}

export class Painter {
  c: Ctx; h: Ctx; g: Ctx
  r: () => number
  /** height of the object above the paper, in units: sets the drop shadow */
  lift = 0.5
  shade = 1
  ks = 0.3; kb = 2.5; round = 1.3
  /** tint of the browned edges */
  brown: [number, number, number] = [0.66, 0.5, 0.3]
  cw: number; ch: number; id: string; S: number
  constructor(id: string, S: number) {
    this.id = id; this.S = S
    this.cw = Math.round((W + PAD * 2) * S); this.ch = Math.round((H + PAD * 2) * S)
    const mk = () => {
      const cv = document.createElement('canvas'); cv.width = this.cw; cv.height = this.ch
      const x = cv.getContext('2d', { willReadFrequently: true })!
      x.setTransform(S * 0.94, 0, 0, S * 0.94, (PAD + 2.4) * S, (PAD + 3.2) * S); x.lineCap = 'round'; x.lineJoin = 'round'
      return x
    }
    this.c = mk(); this.h = mk(); this.g = mk()
    this.h.save(); this.h.setTransform(1, 0, 0, 1, 0, 0); this.h.fillStyle = '#000'; this.h.fillRect(0, 0, this.cw, this.ch); this.h.restore()
    this.h.globalCompositeOperation = 'lighter'
    this.r = rng(hash('keep2' + id))
  }
  /** random in [a, b) */
  u(a = 0, b = 1) { return a + this.r() * (b - a) }
  /** symmetric jitter */
  j(amp = 1) { return (this.r() - 0.5) * 2 * amp }
  all(fn: (x: Ctx) => void) { fn(this.c); fn(this.h); fn(this.g) }
  /** run `fn` with the three canvases moved, turned and scaled together */
  tf(x: number, y: number, deg: number, s: number | [number, number], fn: () => void) {
    this.all(c => { c.save(); c.translate(x, y); c.rotate(deg * Math.PI / 180); if (Array.isArray(s)) c.scale(s[0], s[1]); else c.scale(s, s) })
    fn()
    this.all(c => c.restore())
  }
  clip(path: Path2D, fn: () => void) { this.all(c => { c.save(); c.clip(path) }); fn(); this.all(c => c.restore()) }
  private relief(o: LayOpts) { return `rgb(${Math.round((o.h ?? 0) * 255)},${Math.round((o.hb ?? 0) * 255)},${Math.round((o.edge ?? 0) * 255)})` }
  private pre(o: LayOpts) {
    const c = this.c
    c.save(); c.globalAlpha = o.a ?? 1; if (o.blend) c.globalCompositeOperation = o.blend
    if (o.sh) {
      const m = c.getTransform(), k = Math.hypot(m.a, m.b)
      c.shadowColor = `rgba(34,20,8,${o.sha ?? 0.45})`; c.shadowBlur = o.sh * k; c.shadowOffsetX = o.sh * 0.35 * k; c.shadowOffsetY = o.sh * 0.5 * k
    }
  }
  /** fill a shape on all layers */
  lay(path: Path2D, style: Style | null, o: LayOpts = {}) {
    if (style) { this.pre(o); this.c.fillStyle = style; this.c.fill(path); this.c.restore() }
    if (o.m) { this.g.fillStyle = `rgb(${Math.round(o.m[0] * 255)},${Math.round(o.m[1] * 255)},${Math.round(o.m[2] * 255)})`; this.g.fill(path) }
    if (o.h || o.hb || o.edge) { this.h.fillStyle = this.relief(o); this.h.fill(path) }
  }
  /** stroke a line on all layers */
  line(path: Path2D, style: Style | null, w: number, o: LayOpts = {}) {
    if (style) { this.pre(o); this.c.strokeStyle = style; this.c.lineWidth = w; this.c.stroke(path); this.c.restore() }
    if (o.m) { this.g.strokeStyle = `rgb(${Math.round(o.m[0] * 255)},${Math.round(o.m[1] * 255)},${Math.round(o.m[2] * 255)})`; this.g.lineWidth = w; this.g.stroke(path) }
    if (o.h || o.hb || o.edge) { this.h.strokeStyle = this.relief(o); this.h.lineWidth = w; this.h.stroke(path) }
  }
  /** cut a hole right through */
  hole(path: Path2D) {
    for (const c of [this.c, this.g]) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(path); c.restore() }
    this.h.save(); this.h.globalCompositeOperation = 'source-over'; this.h.fillStyle = '#000'; this.h.fill(path); this.h.restore()
  }
  /** press a shape into the fine relief (letterpress, creases): depth 0..1 */
  press(path: Path2D, depth: number, w?: number) {
    const h = this.h, v = Math.round(255 * (1 - depth))
    h.save(); h.globalCompositeOperation = 'multiply'
    if (w) { h.strokeStyle = `rgb(${v},255,255)`; h.lineWidth = w; h.stroke(path) } else { h.fillStyle = `rgb(${v},255,255)`; h.fill(path) }
    h.restore()
  }
}

// ---------- small maths ----------
/** three box passes, close to a gaussian of the given radius (in pixels) */
export function blur(a: Float32Array, w: number, h: number, rad: number): Float32Array {
  const r = Math.max(1, Math.round(rad * 0.62))
  if (rad < 0.45) return a
  const t = new Float32Array(a.length), inv = 1 / (2 * r + 1)
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) {
      const o = y * w; let s = 0
      for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]
      for (let x = 0; x < w; x++) { t[o + x] = s * inv; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)] }
    }
    for (let x = 0; x < w; x++) {
      let s = 0
      for (let y = -r; y <= r; y++) s += t[Math.min(h - 1, Math.max(0, y)) * w + x]
      for (let y = 0; y < h; y++) { a[y * w + x] = s * inv; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x] }
    }
  }
  return a
}

const NT = 256
let fineT: Float32Array | null = null, lowT: Float32Array | null = null
function noiseTiles() {
  if (fineT) return
  const r = rng(90210), mk = (rad: number) => {
    const a = new Float32Array(NT * NT); for (let i = 0; i < a.length; i++) a[i] = r()
    // wrap-around blur so the tile repeats
    const t = new Float32Array(a.length)
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) { let s = 0; for (let k = -rad; k <= rad; k++) s += a[y * NT + ((x + k) & 255)]; t[y * NT + x] = s }
      for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) { let s = 0; for (let k = -rad; k <= rad; k++) s += t[((y + k) & 255) * NT + x]; a[y * NT + x] = s }
    }
    let mn = Infinity, mx = -Infinity; for (const v of a) { if (v < mn) mn = v; if (v > mx) mx = v }
    for (let i = 0; i < a.length; i++) a[i] = ((a[i] - mn) / (mx - mn)) * 2 - 1
    return a
  }
  const f1 = mk(1), f2 = mk(3)
  fineT = new Float32Array(NT * NT); for (let i = 0; i < fineT.length; i++) fineT[i] = f1[i] * 0.55 + f2[i] * 0.45
  lowT = mk(9)
}
function samp(t: Float32Array, u: number, v: number) {
  const x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0
  const a = t[(y0 & 255) * NT + (x0 & 255)], b = t[(y0 & 255) * NT + ((x0 + 1) & 255)], c = t[((y0 + 1) & 255) * NT + (x0 & 255)], d = t[((y0 + 1) & 255) * NT + ((x0 + 1) & 255)]
  return a + (b - a) * fx + (c - a + (a - b + d - c) * fx) * fy
}
/** smooth noise in -1..1 for painters, period 256 / f units */
export function noise2(x: number, y: number, f = 1) { noiseTiles(); return samp(lowT!, x * f * 6, y * f * 6) }

// light from the top left, eye straight above
const LV = (() => { const l = Math.hypot(0.5, 0.62, 0.62); return [-0.5 / l, -0.62 / l, 0.62 / l] })()
const HV = (() => { const x = LV[0], y = LV[1], z = LV[2] + 1, l = Math.hypot(x, y, z); return [x / l, y / l, z / l] })()
export const LIGHT = LV

export interface Maps { w: number; h: number; albedo: Uint8ClampedArray; nrm: Uint8Array; mat: Uint8Array; lift: number; S: number; shade: number }

/** Light the painted layers. Returns the finished picture and, if asked, the maps for live relighting. */
export function bake(p: Painter, wantMaps = false): { canvas: HTMLCanvasElement; maps?: Maps } {
  noiseTiles()
  const { cw: w, ch: hh, S } = p, n = w * hh
  const C = p.c.getImageData(0, 0, w, hh).data, Hd = p.h.getImageData(0, 0, w, hh).data, G = p.g.getImageData(0, 0, w, hh).data
  const hs = new Float32Array(n), hb = new Float32Array(n), al = new Float32Array(n)
  for (let i = 0, k = 0; i < n; i++, k += 4) { hs[i] = Hd[k] / 255; hb[i] = Hd[k + 1] / 255; al[i] = C[k + 3] / 255 }
  blur(hs, w, hh, 0.14 * S); blur(hb, w, hh, p.round * S)
  const ht = new Float32Array(n), q = 15 / S
  for (let y = 0, i = 0; y < hh; y++) for (let x = 0; x < w; x++, i++) {
    const gr = G[i * 4 + 2] / 255
    ht[i] = hs[i] * p.ks + hb[i] * p.kb + (gr ? gr * 0.028 * fineT![(((y * q) | 0) & 255) * NT + (((x * q) | 0) & 255)] : 0)
  }
  // edges: how close a pixel is to the silhouette
  const edge = blur(al.slice(), w, hh, 1.3 * S)
  const occ = blur(ht.slice(), w, hh, 1.1 * S)
  const soft = blur(al.slice(), w, hh, (0.5 + p.lift * 0.85) * S), tight = blur(al.slice(), w, hh, 0.32 * S)
  const out = new ImageData(w, hh), O = out.data
  const maps: Maps | undefined = wantMaps ? { w, h: hh, albedo: new Uint8ClampedArray(n * 4), nrm: new Uint8Array(n * 4), mat: new Uint8Array(n * 4), lift: p.lift, S, shade: p.shade } : undefined
  const sox = Math.round(p.lift * 0.55 * S), soy = Math.round(p.lift * 0.75 * S), cox = Math.round(0.22 * S), coy = Math.round(0.34 * S)
  const [bR, bG, bB] = p.brown, ql = 1.1 / S
  for (let y = 0, i = 0; y < hh; y++) for (let x = 0; x < w; x++, i++) {
    const k = i * 4, a = al[i]
    const xs = x - sox, ys = y - soy, xc = x - cox, yc = y - coy
    const sv = xs >= 0 && ys >= 0 && xs < w && ys < hh ? soft[ys * w + xs] : 0, cv = xc >= 0 && yc >= 0 && xc < w && yc < hh ? tight[yc * w + xc] : 0
    if (maps) { maps.nrm[k + 3] = soft[i] * 255; maps.mat[k + 2] = tight[i] * 255 }
    const sa = (1 - (1 - 0.5 * cv) * (1 - 0.4 * sv * (1 - Math.min(0.5, p.lift * 0.06)))) * p.shade
    if (a < 0.004) { O[k] = 26; O[k + 1] = 16; O[k + 2] = 8; O[k + 3] = sa * 255; if (maps) { maps.nrm[k] = maps.nrm[k + 1] = 128; maps.nrm[k + 2] = 255 } continue }
    const xl = x > 0 ? i - 1 : i, xr = x < w - 1 ? i + 1 : i, yu = y > 0 ? i - w : i, yd = y < hh - 1 ? i + w : i
    let nx = -(ht[xr] - ht[xl]) * 0.5 * S, ny = -(ht[yd] - ht[yu]) * 0.5 * S
    const il = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= il; ny *= il; const nz = il
    const gr = G[k + 2] / 255, eg = Hd[k + 2] / 255
    // albedo: fibre mottling and browned edges
    const mot = 1 + gr * (0.07 * samp(lowT!, x * ql, y * ql) + 0.05 * fineT![(((y * q) | 0) & 255) * NT + (((x * q) | 0) & 255)])
    const e = eg > 0 ? Math.min(1, Math.max(0, (1 - edge[i]) * 2.1 - 0.08)) * eg * (0.75 + 0.5 * samp(lowT!, x * ql * 3 + 40, y * ql * 3)) : 0
    const r0 = C[k] * mot * (1 - e + e * bR), g0 = C[k + 1] * mot * (1 - e + e * bG), b0 = C[k + 2] * mot * (1 - e + e * bB)
    const ao = 1 - Math.min(0.45, Math.max(0, (occ[i] - ht[i]) * 1.6))
    if (maps) {
      maps.albedo[k] = r0; maps.albedo[k + 1] = g0; maps.albedo[k + 2] = b0; maps.albedo[k + 3] = C[k + 3]
      maps.nrm[k] = nx * 127 + 128; maps.nrm[k + 1] = ny * 127 + 128; maps.nrm[k + 2] = ao * 255
      maps.mat[k] = G[k]; maps.mat[k + 1] = G[k + 1]
    }
    const d = Math.max(0, nx * LV[0] + ny * LV[1] + nz * LV[2]) / LV[2]
    const lit = Math.min(1.7, 0.34 + 0.66 * d) * ao
    const sp = G[k] / 255, sn = G[k + 1] / 255
    let s = 0
    if (sp > 0) { const nh = Math.max(0, nx * HV[0] + ny * HV[1] + nz * HV[2]); s = sp * Math.pow(nh, 5 + sn * sn * 190) * (0.5 + sn) }
    const tint = sp * sp, sr = 255 * (1 - tint) + r0 * 1.5 * tint, sg = 255 * (1 - tint) + g0 * 1.5 * tint, sb = 255 * (1 - tint) + b0 * 1.5 * tint
    const R = r0 * lit + sr * s, Gc = g0 * lit + sg * s, B = b0 * lit + sb * s
    // over the shadow
    const oa = a + sa * (1 - a)
    O[k] = (R * a + 26 * sa * (1 - a)) / oa; O[k + 1] = (Gc * a + 16 * sa * (1 - a)) / oa; O[k + 2] = (B * a + 8 * sa * (1 - a)) / oa; O[k + 3] = oa * 255
  }
  const cv = document.createElement('canvas'); cv.width = w; cv.height = hh
  cv.getContext('2d', { willReadFrequently: true })!.putImageData(out, 0, 0)
  return { canvas: cv, maps }
}

// ---------- geometry helpers for painters ----------
export type Pt = [number, number]
/** closed or open path through points; `smooth` rounds the corners */
export function poly(pts: Pt[], close = true, smooth = false): Path2D {
  const d = new Path2D(), n = pts.length
  if (!smooth) { pts.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y))); if (close) d.closePath(); return d }
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  if (close) {
    const m0 = mid(pts[n - 1], pts[0]); d.moveTo(m0[0], m0[1])
    for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]) }
    d.closePath()
  } else {
    d.moveTo(pts[0][0], pts[0][1])
    for (let i = 1; i < n - 1; i++) { const m = mid(pts[i], pts[i + 1]); d.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]) }
    d.lineTo(pts[n - 1][0], pts[n - 1][1])
  }
  return d
}
export const circle = (x: number, y: number, r: number, ry = r, rot = 0) => { const d = new Path2D(); d.ellipse(x, y, r, ry, rot, 0, TAU); return d }
export const rect = (x: number, y: number, w: number, h: number, r = 0) => { const d = new Path2D(); if (r) d.roundRect(x, y, w, h, r); else d.rect(x, y, w, h); return d }
export const seg = (x0: number, y0: number, x1: number, y1: number) => { const d = new Path2D(); d.moveTo(x0, y0); d.lineTo(x1, y1); return d }
/** move a local point (x right, y along the axis) to the page: origin, rotation in degrees (0 = up) */
export function place(ox: number, oy: number, deg: number, s = 1) {
  const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a)
  return (x: number, y: number): Pt => [ox + (x * ca + y * sa) * s, oy + (x * sa - y * ca) * s]
}
export const hsl = (h: number, s: number, l: number, a = 1) => `hsla(${((h % 360) + 360) % 360},${Math.max(0, Math.min(100, s))}%,${Math.max(0, Math.min(100, l))}%,${a})`
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
/** point on a quadratic Bezier */
export const qb = (a: Pt, c: Pt, b: Pt, t: number): Pt => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]
