// Stroke engines of the four writing instruments.
// A stroke is stored as raw input samples (StrokeData) and rendered by walking a midpoint quadratic spline through
// them and laying down "stamps" at even arc length. All randomness is seeded per stroke and consumed in stamp order,
// so replaying the same data (undo, redo, resize, live drawing in any batch size) reproduces the same texture.
import { rng } from '../geometry'

export type ToolId = 'pencil' | 'pen' | 'quill' | 'fountain'
export const TOOLS: ToolId[] = ['pencil', 'pen', 'quill', 'fountain']
/** every instrument comes in three sizes (pencil: grades HB, 2B, 4B) */
export const SIZES = 3

export interface StrokeData {
  tool: ToolId
  size: number
  color: string
  seed: number
  /** ink held by the nib at pen-down, 0..1 (dip pen and quill) */
  load: number
  /** the nib was freshly dipped before this stroke */
  dipped: boolean
  /** samples carry real stylus pressure */
  real: boolean
  /** flat samples: x, y, pressure 0..1, ms since pen-down, tilt 0..1 (0 = upright) */
  pts: number[]
}
export const STRIDE = 5

const PENCIL = [
  { w: 1.1, dark: 0.6, color: '#56565c' },
  { w: 1.45, dark: 0.8, color: '#45454b' },
  { w: 2.05, dark: 0.97, color: '#343439' },
]
const PEN = [{ hair: 0.4, max: 2.3 }, { hair: 0.48, max: 3.2 }, { hair: 0.6, max: 4.5 }]
const QUILL = [{ w: 2.7, t: 0.5 }, { w: 3.9, t: 0.58 }, { w: 5.5, t: 0.7 }]
const FOUNTAIN = [1.2, 1.75, 2.55]
const PEN_CAP = 1250
const QUILL_CAP = 620
/** below this the nib is dipped again at the next pen-down */
export const REDIP: Record<ToolId, number> = { pencil: 0, fountain: 0, pen: 0.2, quill: 0.26 }
// broad edge held at 40 degrees: the edge runs up and to the right
const EX = Math.cos((40 * Math.PI) / 180), EY = -Math.sin((40 * Math.PI) / 180)
const NX = -EY, NY = EX

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const sizeOf = (d: StrokeData) => Math.max(0, Math.min(SIZES - 1, Math.round(d.size) || 0))

function h1(seed: number, i: number) {
  let x = Math.imul(seed ^ Math.imul(i | 0, 0x9e3779b1), 0x85ebca6b)
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16
  return (x >>> 0) / 4294967296
}
/** smooth 1D value noise, 0..1 */
function n1(seed: number, x: number) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f)
  const a = h1(seed, i)
  return a + (h1(seed, i + 1) - a) * u
}

function rgbOf(color: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim()) ?? /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(color.trim())
  if (!m) return [40, 36, 34]
  const hex = m.length === 2 ? m[1] : m[1] + m[1] + m[2] + m[2] + m[3] + m[3]
  const n = parseInt(hex, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const darkCache = new Map<string, string>()
/** the colour of pooled, wetter ink */
function darker(color: string) {
  let d = darkCache.get(color)
  if (!d) { const [r, g, b] = rgbOf(color); d = `rgb(${Math.round(r * 0.6)},${Math.round(g * 0.6)},${Math.round(b * 0.6)})`; darkCache.set(color, d) }
  return d
}

// ---- paper tooth: a fixed, tiling height field; graphite (and a nearly dry nib) only catches its peaks ----
const TS = 384
const LEVELS = 6
const COVER = [0.2, 0.34, 0.5, 0.66, 0.82, 0.95]
let field: Float32Array | null = null
function toothField() {
  if (field) return field
  const r = rng(0x70077)
  const n = TS * TS
  const a = new Float32Array(n)
  const half = TS / 2, q = TS / 4
  const b = new Float32Array(half * half), c = new Float32Array(q * q)
  for (let i = 0; i < n; i++) a[i] = r()
  for (let i = 0; i < b.length; i++) b[i] = r()
  for (let i = 0; i < c.length; i++) c[i] = r()
  const bil = (g: Float32Array, m: number, x: number, y: number) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0
    const xa = ((x0 % m) + m) % m, xb = (xa + 1) % m, ya = ((y0 % m) + m) % m, yb = (ya + 1) % m
    return (g[ya * m + xa] * (1 - fx) + g[ya * m + xb] * fx) * (1 - fy) + (g[yb * m + xa] * (1 - fx) + g[yb * m + xb] * fx) * fy
  }
  const v = new Float32Array(n)
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    v[y * TS + x] = 0.42 * a[y * TS + x] + 0.4 * bil(b, half, x / 2, y / 2) + 0.18 * bil(c, q, x / 4, y / 4)
  }
  // rank-normalise so each level covers a known share of the paper
  const sorted = Float32Array.from(v).sort()
  field = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    let lo = 0, hi = n - 1
    const val = v[i]
    while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] < val) lo = mid + 1; else hi = mid }
    field[i] = lo / n
  }
  return field
}
const patterns = new Map<string, CanvasPattern | string>()
function tooth(color: string, level: number): CanvasPattern | string {
  const lv = Math.max(0, Math.min(LEVELS - 1, level | 0))
  const key = color + '|' + lv
  const hit = patterns.get(key)
  if (hit) return hit
  let out: CanvasPattern | string = color
  try {
    const f = toothField()
    const c = document.createElement('canvas')
    c.width = c.height = TS
    const ctx = c.getContext('2d')!
    const img = ctx.createImageData(TS, TS)
    const [r, g, b] = rgbOf(color)
    const th = 1 - COVER[lv]
    for (let i = 0; i < f.length; i++) {
      const o = i * 4
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b
      img.data[o + 3] = Math.round(sat((f[i] - th) / 0.16 + 0.5) * 255)
    }
    ctx.putImageData(img, 0, 0)
    const p = ctx.createPattern(c, 'repeat')
    if (p) { p.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, 0, 0])); out = p }
  } catch { /* no canvas patterns: plain colour */ }
  patterns.set(key, out)
  return out
}

type Ctx = CanvasRenderingContext2D

/** Renders one stroke incrementally: push samples into data.pts, call consume(); call end() at pen-up. */
export class StrokeRenderer {
  readonly d: StrokeData
  /** ink left in the nib */
  level: number
  private i = 0
  private nv: number[] = []
  private carry = 0
  private gap = 0
  private s = 0
  private pS = -1
  private wS = -1
  private rr = 0
  private k = 0
  private lastV = 0
  private rand: () => number
  private sz: number
  private dark: string

  constructor(d: StrokeData) {
    this.d = d
    this.level = d.load
    this.rand = rng(d.seed)
    this.sz = sizeOf(d)
    this.dark = darker(d.color)
  }

  /** render every sample not rendered yet */
  consume(ctx: Ctx) {
    const P = this.d.pts, n = P.length / STRIDE
    if (this.i >= n) return
    ctx.globalCompositeOperation = 'source-over'
    while (this.i < n) {
      const k = this.i++, o = k * STRIDE
      if (k === 0) { this.nv.push(0); continue }
      const dist = Math.hypot(P[o] - P[o - STRIDE], P[o + 1] - P[o - STRIDE + 1])
      const dt = Math.max(1, P[o + 3] - P[o - STRIDE + 3])
      const raw = Math.min(8, dist / dt)
      if (k === 1) { this.nv[0] = raw; this.nv.push(raw) } else this.nv.push(this.nv[k - 1] + (raw - this.nv[k - 1]) * 0.45)
      if (k === 1) {
        this.start(ctx, P[0], P[1])
        this.seg(ctx, P[0], P[1], (P[0] + P[o]) / 2, (P[1] + P[o + 1]) / 2, (P[0] + P[o]) / 2, (P[1] + P[o + 1]) / 2, 0, 0, 0, 1)
      } else {
        const a = o - 2 * STRIDE, b = o - STRIDE
        const x0 = (P[a] + P[b]) / 2, y0 = (P[a + 1] + P[b + 1]) / 2, x1 = (P[b] + P[o]) / 2, y1 = (P[b + 1] + P[o + 1]) / 2
        this.seg(ctx, x0, y0, P[b], P[b + 1], x1, y1, k - 2, k - 1, k - 1, k)
        const cx = 0.25 * x0 + 0.5 * P[b] + 0.25 * x1, cy = 0.25 * y0 + 0.5 * P[b + 1] + 0.25 * y1
        if (dt > 110) this.linger(ctx, cx, cy, dt)
        if (this.d.tool === 'quill') {
          // an abrupt change of direction at speed flicks ink off the quill
          const ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], bx = P[o] - P[b], by = P[o + 1] - P[b + 1]
          const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by)
          if (la > 3 && lb > 3 && this.nv[k - 1] > 1.3 && (ax * bx + ay * by) / (la * lb) < 0.15 && this.level > 0.3 && this.rand() < 0.75) {
            this.splatter(ctx, cx, cy, ax / la, ay / la, this.nv[k - 1])
          }
        }
      }
    }
    ctx.globalAlpha = 1
  }

  /** pen-up: finish the last half segment and the end of the stroke */
  end(ctx: Ctx) {
    this.consume(ctx)
    const P = this.d.pts, n = P.length / STRIDE
    if (!n) return
    ctx.globalCompositeOperation = 'source-over'
    const o = (n - 1) * STRIDE
    if (n === 1) this.dot(ctx, P[0], P[1], P[2], P[4])
    else {
      const b = o - STRIDE
      const mx = (P[b] + P[o]) / 2, my = (P[b + 1] + P[o + 1]) / 2
      this.seg(ctx, mx, my, (mx + P[o]) / 2, (my + P[o + 1]) / 2, P[o], P[o + 1], n - 2, n - 1, n - 1, n - 1)
      this.finish(ctx, P[o], P[o + 1], P[o] - P[b], P[o + 1] - P[b + 1])
    }
    ctx.globalAlpha = 1
  }

  // walk a quadratic Bezier, stamping at even arc length; attributes blend from the mean of nodes (a0,a1) to (b0,b1)
  private seg(ctx: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, a0: number, a1: number, b0: number, b1: number) {
    const P = this.d.pts, v = this.nv
    const at = (i: number, j: number, f: number) => (P[i * STRIDE + f] + P[j * STRIDE + f]) / 2
    const pA = at(a0, a1, 2), pB = at(b0, b1, 2), tA = at(a0, a1, 4), tB = at(b0, b1, 4)
    const vA = (v[a0] + v[a1]) / 2, vB = (v[b0] + v[b1]) / 2
    const len = (Math.hypot(x1 - x0, y1 - y0) + Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy)) / 2
    if (len < 1e-4) return
    const n = Math.max(1, Math.ceil(len / 1.2))
    let px = x0, py = y0
    for (let j = 1; j <= n; j++) {
      const t = j / n, u = 1 - t
      const qx = u * u * x0 + 2 * u * t * cx + t * t * x1, qy = u * u * y0 + 2 * u * t * cy + t * t * y1
      const d = Math.hypot(qx - px, qy - py)
      if (d > 1e-6) {
        const dx = (qx - px) / d, dy = (qy - py) / d
        let pos = 0
        while (this.carry + (d - pos) >= this.gap) {
          pos += this.gap - this.carry
          this.carry = 0
          const tt = (j - 1 + pos / d) / n
          this.stamp(ctx, px + dx * pos, py + dy * pos, dx, dy, pA + (pB - pA) * tt, vA + (vB - vA) * tt, tA + (tB - tA) * tt)
          this.s += this.gap
          this.k++
        }
        this.carry += d - pos
      }
      px = qx; py = qy
    }
  }

  private stamp(ctx: Ctx, x: number, y: number, dx: number, dy: number, pr: number, v: number, tilt: number) {
    this.lastV = v
    switch (this.d.tool) {
      case 'pencil': this.pencil(ctx, x, y, pr, v, tilt); break
      case 'pen': this.pen(ctx, x, y, dx, dy, pr, v); break
      case 'quill': this.quill(ctx, x, y, dx, dy, pr, v); break
      default: this.fountain(ctx, x, y, dx, dy, pr, v)
    }
  }
  private ease(target: number, dist: number) {
    if (this.pS < 0) this.pS = target
    else this.pS += (target - this.pS) * (1 - Math.exp(-Math.max(this.gap, 0.05) / dist))
    return this.pS
  }

  // ---------- graphite ----------
  private pencil(ctx: Ctx, x: number, y: number, pr: number, v: number, tilt: number) {
    const g = PENCIL[this.sz], d = this.d
    let pT = d.real ? pr : Math.max(0.42, 0.86 - 0.13 * v)
    if (!d.real) pT *= 0.62 + 0.38 * sat(this.s / 5)
    const p = this.ease(pT, 2)
    const tf = sat((tilt - 0.36) / 0.45)
    const w = g.w * (0.72 + 0.6 * p) * (1 + 2.8 * tf) * (0.88 + 0.24 * n1(d.seed, this.s / 2.3))
    const e = sat((p * (1 - 0.5 * tf) * (d.real ? 1.12 : 1)) / (1 + 0.13 * v))
    const lv = Math.round(e * g.dark * (LEVELS - 0.4) + (this.rand() - 0.5) * 0.9 - 0.2)
    const D = sat((0.26 + 0.74 * e) * g.dark)
    this.gap = Math.max(0.3, w * 0.22)
    ctx.fillStyle = tooth(g.color, lv)
    ctx.globalAlpha = Math.min(D, 1 - Math.pow(1 - D, this.gap / w))
    const jx = (this.rand() - 0.5) * 0.3, jy = (this.rand() - 0.5) * 0.3
    ctx.beginPath(); ctx.arc(x + jx, y + jy, w / 2, 0, 6.2832); ctx.fill()
  }

  // ---------- steel dip pen ----------
  private pen(ctx: Ctx, x: number, y: number, dx: number, dy: number, pr: number, v: number) {
    const c = PEN[this.sz], d = this.d
    // the tines open on the pull (downstroke) and close on the push
    const dirT = Math.pow(sat(dy * 1.12 + 0.07), 1.6)
    const pT = d.real ? Math.pow(pr, 1.35) * (0.7 + 0.3 * dirT) : dirT * (1 - 0.4 * sat(v / 3.2))
    if (this.pS < 0) this.pS = Math.min(pT, 0.12)
    const p = this.ease(pT, 2.4)
    const dry = sat(this.level / 0.6)
    const wet = d.dipped ? Math.exp(-this.s / 7) : 0
    let w = c.hair * (0.8 + 0.2 * dry) + (c.max - c.hair) * Math.pow(p, 1.25) * (0.45 + 0.55 * dry)
    w *= (1 + 0.24 * wet) * (0.95 + 0.1 * n1(d.seed, this.s / 3))
    let D = 0.5 + 0.47 * dry
    D += (1 - D) * wet
    this.gap = Math.max(0.2, w * 0.14)
    const scratch = this.level < 0.24
    ctx.fillStyle = scratch ? tooth(d.color, 1 + Math.floor((this.level / 0.24) * 4.99)) : d.color
    if (this.rr <= 0 && v > 1.9 && w > c.hair * 2.3 && this.rand() < this.gap * 0.02) this.rr = 6 + this.rand() * 16
    if (this.rr > 0 && w > c.hair * 1.9) {
      // railroading: the ink film breaks and each tine draws its own line
      this.rr -= this.gap
      const r = c.hair * 0.42, off = w / 2 - r
      ctx.globalAlpha = Math.min(D, 1 - Math.pow(1 - D, this.gap / (2 * r)))
      ctx.beginPath()
      ctx.arc(x - dy * off, y + dx * off, r, 0, 6.2832)
      ctx.arc(x + dy * off, y - dx * off, r, 0, 6.2832)
      ctx.fill()
    } else {
      this.rr = 0
      ctx.globalAlpha = Math.min(D, 1 - Math.pow(1 - D, this.gap / w))
      ctx.beginPath(); ctx.arc(x, y, w / 2, 0, 6.2832); ctx.fill()
      if (wet > 0.25) {
        ctx.fillStyle = this.dark; ctx.globalAlpha *= wet * 0.8
        ctx.beginPath(); ctx.arc(x, y, w / 2, 0, 6.2832); ctx.fill()
      }
    }
    this.wS = w
    this.level = Math.max(0, this.level - (this.gap * (0.3 + (0.7 * w) / c.max)) / PEN_CAP)
  }

  // ---------- goose quill, cut to a broad edge ----------
  private quill(ctx: Ctx, x: number, y: number, dx: number, dy: number, pr: number, v: number) {
    const c = QUILL[this.sz], d = this.d
    const p = this.ease(d.real ? 0.68 + 0.46 * pr : 1 - 0.14 * sat(v / 3), 2.5)
    const dry = Math.max(0.3, sat(this.level / 0.55))
    const wet = d.dipped ? Math.exp(-this.s / 6) : 0
    const W = c.w * p * (0.74 + 0.26 * dry) * (1 + 0.08 * wet)
    const t = c.t * (0.78 + 0.3 * dry) + 0.45 * wet
    const ce = Math.abs(dx * EX + dy * EY), cn = Math.abs(dx * NX + dy * NY)
    const chord = Math.min(W / Math.max(ce, 0.02), t / Math.max(cn, 0.02))
    this.gap = Math.max(0.2, Math.min(0.8, chord * 0.22))
    const D = 0.5 + 0.46 * dry
    ctx.globalAlpha = Math.min(D, 1 - Math.pow(1 - D, this.gap / chord))
    const s = this.s
    // the cut of a feather is never quite clean: both ends of the edge wander
    const a0 = -W / 2 - (n1(d.seed + 1, s / 1.1) - 0.5) * 0.45 - (n1(d.seed + 3, s / 5) - 0.5) * 0.45
    const a1 = W / 2 + (n1(d.seed + 2, s / 1.1) - 0.5) * 0.45 + (n1(d.seed + 4, s / 5) - 0.5) * 0.45
    ctx.strokeStyle = this.level < 0.16 ? tooth(d.color, 2 + Math.floor((this.level / 0.16) * 3.99)) : d.color
    ctx.lineWidth = t; ctx.lineCap = 'round'
    ctx.beginPath()
    if (dry >= 1) { ctx.moveTo(x + EX * a0, y + EY * a0); ctx.lineTo(x + EX * a1, y + EY * a1) } else {
      // running dry, the barbs of the slit starve one by one and the stroke breaks into streaks
      const B = 6
      let open = false
      for (let b = 0; b < B; b++) {
        const on = dry > 0.74 * n1(d.seed + 20 + b * 7, s / 12 + b * 3.1) + 0.12 * h1(d.seed, 50 + b)
        if (on && !open) { const f = a0 + ((a1 - a0) * b) / B; ctx.moveTo(x + EX * f, y + EY * f); open = true }
        if (open && (!on || b === B - 1)) { const f = a0 + ((a1 - a0) * (on ? b + 1 : b)) / B; ctx.lineTo(x + EX * f, y + EY * f); open = false }
      }
    }
    ctx.stroke()
    this.wS = W
    const lw = W * cn + t * ce
    this.level = Math.max(0, this.level - (this.gap * (0.25 + (0.75 * lw) / c.w) * (0.35 + 0.65 * dry)) / QUILL_CAP)
  }

  // ---------- fountain pen ----------
  private fountain(ctx: Ctx, x: number, y: number, dx: number, dy: number, pr: number, v: number) {
    const base = FOUNTAIN[this.sz], d = this.d
    const wT = base * (1.12 - 0.3 * sat(v / 2.4)) * (d.real ? 0.84 + 0.34 * pr : 1)
    if (this.wS < 0) this.wS = wT
    else this.wS += (wT - this.wS) * (1 - Math.exp(-this.gap / 3))
    const w = this.wS
    const sh = 0.6 * n1(d.seed, this.s / 34) + 0.4 * n1(d.seed ^ 0x51, this.s / 8)
    let D = 0.97 - 0.2 * sh - 0.1 * sat(v / 2.6)
    if (this.s < 4) D = Math.max(D, 0.97)
    this.gap = Math.max(0.22, w * 0.14)
    const a = Math.min(D, 1 - Math.pow(1 - D, this.gap / w))
    ctx.fillStyle = d.color
    ctx.globalAlpha = a
    ctx.beginPath(); ctx.arc(x, y, w / 2, 0, 6.2832); ctx.fill()
    if ((this.k & 1) === 0) {
      // the wet line creeps a hair's breadth into the paper
      ctx.globalAlpha = a * 0.11
      ctx.beginPath(); ctx.arc(x, y, w / 2 + 0.3 + 0.25 * n1(d.seed + 9, this.s / 1.7), 0, 6.2832); ctx.fill()
    }
    if (this.rand() < this.gap * 0.07) {
      // now and then a paper fibre wicks a little ink sideways
      const side = this.rand() < 0.5 ? 1 : -1, len = 0.3 + this.rand() * 0.6, lean = (this.rand() - 0.5) * 0.9
      const ox = -dy * side, oy = dx * side
      ctx.globalAlpha = 0.22
      ctx.strokeStyle = d.color; ctx.lineWidth = 0.28; ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x + ox * w * 0.42, y + oy * w * 0.42)
      ctx.lineTo(x + ox * (w * 0.5 + len) + dx * lean, y + oy * (w * 0.5 + len) + dy * lean)
      ctx.stroke()
    }
  }

  private blob(ctx: Ctx, x: number, y: number, r: number, a: number) {
    ctx.fillStyle = this.dark
    ctx.globalAlpha = a * 0.6
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill()
    ctx.globalAlpha = a
    ctx.beginPath(); ctx.arc(x, y, r * 0.68, 0, 6.2832); ctx.fill()
  }
  private nibPool(ctx: Ctx, x: number, y: number, W: number, t: number, a: number) {
    ctx.strokeStyle = this.dark; ctx.lineCap = 'round'; ctx.lineWidth = t; ctx.globalAlpha = a
    ctx.beginPath(); ctx.moveTo(x - (EX * W) / 2, y - (EY * W) / 2); ctx.lineTo(x + (EX * W) / 2, y + (EY * W) / 2); ctx.stroke()
  }

  /** the pen touches the paper */
  private start(ctx: Ctx, x: number, y: number) {
    const d = this.d
    if (d.tool === 'fountain') this.blob(ctx, x, y, FOUNTAIN[this.sz] * 0.6, 0.55)
    else if (d.tool === 'pen' && d.dipped && h1(d.seed, 99) < 0.3) {
      // a freshly dipped nib sometimes lets go of a drop
      const c = PEN[this.sz], r = c.max * (0.24 + 0.16 * h1(d.seed, 98))
      const ox = (h1(d.seed, 97) - 0.5) * r * 0.7, oy = (h1(d.seed, 96) - 0.5) * r * 0.7
      ctx.fillStyle = d.color; ctx.globalAlpha = 0.95
      ctx.beginPath(); ctx.ellipse(x + ox, y + oy, r, r * (0.8 + 0.2 * h1(d.seed, 95)), h1(d.seed, 94) * 3.14, 0, 6.2832); ctx.fill()
      this.blob(ctx, x + ox, y + oy, r * 0.85, 0.7)
    } else if (d.tool === 'quill' && this.level > 0.5) {
      const c = QUILL[this.sz]
      this.nibPool(ctx, x, y, c.w * 0.8, c.t + (d.dipped ? 0.9 : 0.4), d.dipped ? 0.6 : 0.3)
    }
  }
  /** the pen rested for dt ms: ink keeps flowing into the paper */
  private linger(ctx: Ctx, x: number, y: number, dt: number) {
    const d = this.d
    if (d.tool === 'pencil') return
    const f = sat(dt / 700)
    if (d.tool === 'fountain') this.blob(ctx, x, y, (Math.max(this.wS, 0.5) / 2) * (1.2 + 0.55 * f), 0.5 + 0.4 * f)
    else if (d.tool === 'pen') { if (this.level > 0.3) this.blob(ctx, x, y, Math.max(this.wS, PEN[this.sz].hair * 1.6) / 2 + 0.25 + 0.5 * f, 0.5 + 0.3 * f) }
    else if (this.level > 0.3) {
      const c = QUILL[this.sz]
      this.nibPool(ctx, x, y, Math.max(this.wS, c.w * 0.7) * 0.9, c.t + 0.8 + 1.3 * f, 0.45 + 0.35 * f)
    }
  }
  private splatter(ctx: Ctx, x: number, y: number, dx: number, dy: number, v: number) {
    const n = 2 + Math.floor(this.rand() * 5)
    ctx.fillStyle = this.d.color
    for (let i = 0; i < n; i++) {
      const ang = Math.atan2(dy, dx) + (this.rand() - 0.5) * 1.1
      const dist = 3 + this.rand() * (7 + Math.min(4, v) * 5)
      const r = (0.22 + this.rand() * 0.75) * (1 - dist / 60)
      ctx.globalAlpha = 0.75 + this.rand() * 0.2
      ctx.beginPath()
      ctx.ellipse(x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, r * (1 + this.rand() * 0.7), r, ang, 0, 6.2832)
      ctx.fill()
    }
  }
  private finish(ctx: Ctx, x: number, y: number, dx: number, dy: number) {
    const d = this.d, v = this.lastV
    if (d.tool === 'fountain') { if (v < 0.9) this.blob(ctx, x, y, Math.max(this.wS, 0.5) * 0.56, 0.5 * (1 - v / 0.9)) }
    else if (d.tool === 'quill') {
      const l = Math.hypot(dx, dy)
      if (v > 2.4 && l > 0 && this.level > 0.3 && this.rand() < 0.6) this.splatter(ctx, x, y, dx / l, dy / l, v)
      else if (v < 0.5 && this.level > 0.4) this.nibPool(ctx, x, y, Math.max(this.wS, 1) * 0.8, QUILL[this.sz].t + 0.5, 0.3)
    }
  }
  /** a single tap */
  private dot(ctx: Ctx, x: number, y: number, pr: number, tilt: number) {
    const d = this.d
    this.start(ctx, x, y)
    if (d.tool === 'pen') {
      const c = PEN[this.sz], r = c.hair * 0.9 + (c.max - c.hair) * 0.2 * (d.real ? pr : 0.6)
      const dry = sat(this.level / 0.6)
      ctx.fillStyle = d.color; ctx.globalAlpha = 0.5 + 0.47 * dry
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill()
      this.level = Math.max(0, this.level - 2 / PEN_CAP)
      return
    }
    for (let i = 0; i < 5; i++) { this.stamp(ctx, x, y + i * 0.08, 0, 1, pr, 0, tilt); this.s += this.gap; this.k++ }
    if (d.tool === 'fountain') this.blob(ctx, x, y, FOUNTAIN[this.sz] * 0.66, 0.6)
  }
}

/** Render a stored stroke from scratch. */
export function renderStroke(ctx: Ctx, d: StrokeData) {
  const r = new StrokeRenderer(d)
  r.end(ctx)
  return r
}

/** How far (logical px) a stroke of this tool can reach beyond its samples. */
export function reach(tool: ToolId, size: number) {
  const s = Math.max(0, Math.min(SIZES - 1, Math.round(size) || 0))
  return tool === 'pencil' ? PENCIL[s].w * 2.5 : tool === 'pen' ? PEN[s].max : tool === 'quill' ? QUILL[s].w * 0.8 : FOUNTAIN[s]
}

/** A small scripted flourish (two loops and a tail) drawn with the real engine: the sample on the pen tray. */
export function sampleStroke(tool: ToolId, size: number, color: string, w: number, h: number): StrokeData {
  const pts: number[] = []
  const n = 90, r = h * 0.3, x0 = 5 + r, x1 = w - 5 - r
  let t = 0, lx = 0, ly = 0
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const th = -Math.PI * 0.75 + u * Math.PI * 4.6
    const x = x0 + (x1 - x0) * u + r * Math.sin(th) * 0.9, y = h * 0.52 - r * Math.cos(th)
    if (i) t += Math.hypot(x - lx, y - ly) / 0.55
    lx = x; ly = y
    pts.push(x, y, 0.5, t, 0)
  }
  return { tool, size, color, seed: 0x5eed + TOOLS.indexOf(tool) * 977 + size * 131, load: 1, dipped: false, real: false, pts }
}
