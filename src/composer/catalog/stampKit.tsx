// Engraver's toolkit for the Lontano stamps: perforations, hatching, lathe-work (guilloche),
// lettering and the shared paper textures. Everything is generated geometry: no image files.
import type { ReactNode } from 'react'
import { hash, rng } from '../geometry'

export type StampSeries =
  | 'couriers' | 'harbours' | 'mountains' | 'cities' | 'flora' | 'fauna' | 'heavens'
  | 'allegories' | 'numerals' | 'labels' | 'commemoratives' | 'shapes' | 'early'

export const STAMP_SERIES: StampSeries[] = [
  'couriers', 'harbours', 'mountains', 'cities', 'flora', 'fauna', 'heavens',
  'allegories', 'numerals', 'labels', 'commemoratives', 'shapes', 'early',
]

export interface StampDef {
  id: string
  nameKey: string
  /** themed series the stamp belongs to (the pickers group by it) */
  series: StampSeries
  ink: string
  /** second printing colour of two-colour designs */
  ink2?: string
  /** paper tone; defaults to a cream wove */
  paper?: string
  /** invented denomination */
  value: string
  /** invented currency: passi, miglia, leghe */
  unit?: string
  /** size of the piece of paper in stamp units (a standard definitive is 60 x 72) */
  w: number
  h: number
  shape: 'rect' | 'triangle' | 'diamond'
  /** perforation pitch in units, or an imperforate / rouletted edge */
  perf: number | 'imperf' | 'roulette'
  /** how far the design sits off-centre between the perforations */
  shift?: [number, number]
  /** toned gum showing through */
  toned?: boolean
  /** the whole printed design */
  art: (c: Ctx) => ReactNode
  /** legacy accessor: the design drawn flat in the given colours */
  motif: (ink: string, paper: string) => ReactNode
}

export const PAPER = '#f4ecd8'

// ---------- small maths ----------
export const f2 = (n: number) => String(Math.round(n * 100) / 100)
const rgb = (hex: string): [number, number, number] => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  const n = m ? parseInt(m[1], 16) : 0x808080
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
/** Mix hex colour a towards b by t (0..1). */
export function mix(a: string, b: string, t: number) {
  const A = rgb(a), B = rgb(b)
  const c = (i: number) => Math.round(A[i] + (B[i] - A[i]) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')
  return '#' + c(0) + c(1) + c(2)
}
const memo = new Map<string, string>()
function cached(key: string, make: () => string) {
  let v = memo.get(key)
  if (v === undefined) { v = make(); memo.set(key, v) }
  return v
}

// ---------- perforations ----------
type Pt = [number, number]

/** Outline of a perforated polygon (clockwise points): a row of round holes centred on every edge. */
export function perfPoly(pts: Pt[], pitch: number, r: number, seed = 1): string {
  const R = rng(seed)
  const n = pts.length
  let d = ''
  for (let e = 0; e < n; e++) {
    const a = pts[e], b = pts[(e + 1) % n]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len
    const holes = Math.max(2, Math.round(len / pitch))
    const step = len / holes
    if (e === 0) d += `M${f2(a[0] + ux * r)},${f2(a[1] + uy * r)}`
    for (let i = 1; i < holes; i++) {
      const rr = r * (0.88 + R() * 0.2)
      const cx = a[0] + ux * step * i, cy = a[1] + uy * step * i
      d += `L${f2(cx - ux * rr)},${f2(cy - uy * rr)}A${f2(rr)},${f2(rr)} 0 0 0 ${f2(cx + ux * rr)},${f2(cy + uy * rr)}`
    }
    const c = pts[(e + 2) % n]
    const l2 = Math.hypot(c[0] - b[0], c[1] - b[1])
    const vx = (c[0] - b[0]) / l2, vy = (c[1] - b[1]) / l2
    d += `L${f2(b[0] - ux * r)},${f2(b[1] - uy * r)}A${f2(r)},${f2(r)} 0 0 0 ${f2(b[0] + vx * r)},${f2(b[1] + vy * r)}`
  }
  return d + 'Z'
}

/** Scissor-cut outline: nearly straight edges, never quite square. */
export function cutPoly(pts: Pt[], seed: number, wobble = 0.7): string {
  const R = rng(seed)
  const j = () => (R() - 0.5) * 2 * wobble
  const q = pts.map(p => [p[0] + j(), p[1] + j()] as Pt)
  let d = ''
  q.forEach((p, i) => {
    const nx = q[(i + 1) % q.length]
    d += (i ? 'L' : 'M') + f2(p[0]) + ',' + f2(p[1])
    if (R() < 0.5) { const t = 0.3 + R() * 0.4; d += `L${f2(p[0] + (nx[0] - p[0]) * t + j() * 0.4)},${f2(p[1] + (nx[1] - p[1]) * t + j() * 0.4)}` }
  })
  return d + 'Z'
}

/** Rouletted outline: fine saw teeth left by a pricked line torn apart. */
export function roulettePoly(pts: Pt[], pitch = 1.5, depth = 0.45): string {
  let d = ''
  pts.forEach((a, e) => {
    const b = pts[(e + 1) % pts.length]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const n = Math.round(len / pitch)
    const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len
    for (let i = 0; i < n; i++) {
      const t = (i / n) * len, o = i % 2 ? depth : 0
      d += (d ? 'L' : 'M') + f2(a[0] + ux * t + uy * o) + ',' + f2(a[1] + uy * t - ux * o)
    }
  })
  return d + 'Z'
}

export function stampPoints(def: Pick<StampDef, 'w' | 'h' | 'shape'>): Pt[] {
  const { w, h } = def
  if (def.shape === 'triangle') return [[w / 2, 0], [w, h], [0, h]]
  if (def.shape === 'diamond') return [[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]]
  return [[0, 0], [w, 0], [w, h], [0, h]]
}

export function stampOutline(def: StampDef): string {
  return cached('o:' + def.id, () => {
    const pts = stampPoints(def), seed = hash('perf' + def.id)
    if (def.perf === 'imperf') return cutPoly(pts, seed)
    if (def.perf === 'roulette') return roulettePoly(pts)
    return perfPoly(pts, def.perf, def.perf * 0.3, seed)
  })
}

// ---------- hatching ----------
export interface HatchOpts {
  /** direction of the lines in degrees (0 is horizontal) */
  angle?: number
  /** distance between lines; a pair makes the tone fade from the first value to the second */
  gap?: number | [number, number]
  /** line weight */
  sw?: number
  /** add a second set of lines across the first */
  cross?: boolean | number
  ink?: string
  /** area the lines must cover: x0, y0, x1, y1 */
  box?: [number, number, number, number]
  /** flat tone laid under the lines, 0..1 */
  base?: number
  /** wavy lines: amplitude and wavelength */
  wave?: [number, number]
  opacity?: number
  /** treat inner sub-paths as holes */
  evenodd?: boolean
}

/** Parallel lines covering a box, as one path. */
export function hatchLines(box: [number, number, number, number], angle: number, gap: number | [number, number], wave?: [number, number]): string {
  const [x0, y0, x1, y1] = box
  const th = (angle * Math.PI) / 180
  const dx = Math.cos(th), dy = Math.sin(th), nx = -dy, ny = dx
  const corners: Pt[] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
  const ts = corners.map(p => p[0] * nx + p[1] * ny), ss = corners.map(p => p[0] * dx + p[1] * dy)
  const t0 = Math.min(...ts), t1 = Math.max(...ts), s0 = Math.min(...ss), s1 = Math.max(...ss)
  const g0 = typeof gap === 'number' ? gap : gap[0], g1 = typeof gap === 'number' ? gap : gap[1]
  let d = '', t = t0 + g0 * 0.5, guard = 0
  while (t < t1 && guard++ < 600) {
    if (wave) {
      const [amp, len] = wave
      const steps = Math.max(2, Math.ceil(((s1 - s0) / len) * 6))
      const ph = (guard * 2.4) % 6.283
      for (let i = 0; i <= steps; i++) {
        const s = s0 + ((s1 - s0) * i) / steps
        const o = amp * Math.sin((s / len) * 6.283 + ph)
        d += (i ? 'L' : 'M') + f2(dx * s + nx * (t + o)) + ' ' + f2(dy * s + ny * (t + o))
      }
    } else {
      d += `M${f2(dx * s0 + nx * t)} ${f2(dy * s0 + ny * t)}L${f2(dx * s1 + nx * t)} ${f2(dy * s1 + ny * t)}`
    }
    const k = (t - t0) / Math.max(0.001, t1 - t0)
    t += g0 + (g1 - g0) * k
  }
  return d
}

// ---------- lathe-work ----------
/** A sine wave from one point to another. */
export function wave(x0: number, y0: number, x1: number, y1: number, amp: number, cycles: number, phase = 0): string {
  const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len
  const steps = Math.max(4, Math.round(cycles * 10))
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const s = (len * i) / steps, o = amp * Math.sin((i / steps) * cycles * 6.2832 + phase)
    d += (i ? 'L' : 'M') + f2(x0 + ux * s - uy * o) + ' ' + f2(y0 + uy * s + ux * o)
  }
  return d
}
/** Several interlaced waves: a guilloche ribbon. */
export function braid(x0: number, y0: number, x1: number, y1: number, amp: number, cycles: number, strands = 2): string {
  let d = ''
  for (let j = 0; j < strands; j++) d += wave(x0, y0, x1, y1, amp, cycles, (j * 6.2832) / strands)
  return d
}
/** Wavy rings woven around a centre: the classic lathe rosette. rx/ry make it oval. */
export function rosette(cx: number, cy: number, R: number, amp: number, lobes: number, strands = 2, ry?: number): string {
  return cached(`r:${cx},${cy},${R},${amp},${lobes},${strands},${ry}`, () => {
    const k = ry === undefined ? 1 : ry / R
    const steps = Math.max(48, lobes * 9)
    let d = ''
    for (let j = 0; j < strands; j++) {
      const ph = (j * 6.2832) / strands
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * 6.2832
        const rad = R + amp * Math.sin(lobes * a + ph)
        d += (i ? 'L' : 'M') + f2(cx + rad * Math.cos(a)) + ' ' + f2(cy + rad * k * Math.sin(a))
      }
      d += 'Z'
    }
    return d
  })
}
/** Spirograph curve (hypotrochoid), for dense engine-turned medallions. */
export function spiro(cx: number, cy: number, R: number, lobes: number, depth: number, turns = 1): string {
  return cached(`s:${cx},${cy},${R},${lobes},${depth},${turns}`, () => {
    const steps = Math.round(lobes * 14 * turns)
    let d = ''
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * 6.2832 * turns
      const rad = R * (1 - depth + depth * Math.abs(Math.cos((lobes * a) / (2 * turns))))
      d += (i ? 'L' : 'M') + f2(cx + rad * Math.cos(a)) + ' ' + f2(cy + rad * Math.sin(a))
    }
    return d + 'Z'
  })
}
/** Radiating lines between two radii. */
export function rays(cx: number, cy: number, r0: number, r1: number, n: number, rot = 0, r1b?: number): string {
  let d = ''
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832 + rot, rr = r1b !== undefined && i % 2 ? r1b : r1
    d += `M${f2(cx + r0 * Math.cos(a))} ${f2(cy + r0 * Math.sin(a))}L${f2(cx + rr * Math.cos(a))} ${f2(cy + rr * Math.sin(a))}`
  }
  return d
}
export function starPoints(cx: number, cy: number, R: number, r: number, n = 5, rot = -90): string {
  const pts: string[] = []
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R, a = (Math.PI / n) * i + (rot * Math.PI) / 180
    pts.push(f2(cx + rad * Math.cos(a)) + ',' + f2(cy + rad * Math.sin(a)))
  }
  return pts.join(' ')
}
export const ell = (cx: number, cy: number, rx: number, ry = rx) =>
  `M${f2(cx - rx)} ${f2(cy)}A${rx} ${ry} 0 1 1 ${f2(cx + rx)} ${f2(cy)}A${rx} ${ry} 0 1 1 ${f2(cx - rx)} ${f2(cy)}Z`
export const rect = (x: number, y: number, w: number, h: number) => `M${f2(x)} ${f2(y)}h${f2(w)}v${f2(h)}h${f2(-w)}Z`

// ---------- lettering ----------
export const FONT = {
  /** inscriptional capitals, as cut by a letter engraver */
  caps: `'Cinzel', 'IM Fell English SC', 'Trajan Pro', Georgia, serif`,
  sc: `'IM Fell English SC', 'IM Fell English', Georgia, serif`,
  /** condensed grotesque of the later typographed issues */
  sans: `'Oswald', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif`,
  serif: `'EB Garamond', Georgia, serif`,
  didone: `'Playfair Display', 'Bodoni MT', Didot, Georgia, serif`,
  slab: `'Rye', 'Rockwell', 'Courier New', serif`,
  type: `'Special Elite', 'Courier New', monospace`,
  script: `'Pinyon Script', 'Snell Roundhand', cursive`,
  hand: `'La Belle Aurore', 'Homemade Apple', cursive`,
  black: `'UnifrakturMaguntia', 'Old English Text MT', 'IM Fell English', serif`,
}
export type FontKey = keyof typeof FONT

export interface TextOpts {
  font?: FontKey
  fill?: string
  /** force the string to this width, so the setting survives a fallback typeface */
  fit?: number
  weight?: number
  ls?: number
  anchor?: 'start' | 'middle' | 'end'
  italic?: boolean
  opacity?: number
  rotate?: number
}

// ---------- drawing context ----------
export class Ctx {
  k: string
  k2: string
  p: string
  private cnt = { n: 0 }
  def: StampDef
  flat: boolean
  constructor(def: StampDef, flat: boolean, ink?: string, paper?: string) {
    this.def = def
    this.flat = flat
    this.k = ink ?? def.ink
    this.k2 = def.ink2 ?? this.k
    this.p = paper ?? def.paper ?? PAPER
  }
  uid(tag = 'c') { return `ls-${this.def.id}-${tag}${this.cnt.n++}` }
  /** The same plate inked in another colour (shares the id counter). */
  inked(ink: string): Ctx {
    const c = Object.create(this) as Ctx
    c.k = ink
    return c
  }
  /** ink thinned towards the paper */
  tint(a: number, ink = this.k) { return mix(this.p, ink, a) }

  /** Fill a shape with engraved lines. In flat mode it becomes the equivalent even tone. */
  hatch(d: string, o: HatchOpts = {}): ReactNode {
    const { angle = 45, gap = 1.1, sw = 0.3, cross, ink = this.k, base = 0, wave: wv, opacity, evenodd } = o
    const rule = evenodd ? 'evenodd' : undefined
    const g = typeof gap === 'number' ? gap : (gap[0] + gap[1]) / 2
    if (this.flat) {
      const cov = Math.min(0.92, base + (sw / g) * (cross ? 1.8 : 1) * 1.05)
      return <path d={d} fill={this.tint(cov, ink)} opacity={opacity} fillRule={rule} />
    }
    const id = this.uid('h')
    const box = o.box ?? [0, 0, this.def.w, this.def.h]
    let lines = hatchLines(box, angle, gap, wv)
    if (cross) lines += hatchLines(box, typeof cross === 'number' ? cross : angle + 90, gap)
    return (
      <g opacity={opacity}>
        {base > 0 && <path d={d} fill={this.tint(base, ink)} fillRule={rule} />}
        <clipPath id={id}><path d={d} clipRule={rule} /></clipPath>
        <path d={lines} clipPath={`url(#${id})`} fill="none" stroke={ink} strokeWidth={sw} />
      </g>
    )
  }
  /** Thin stroked lathe-work. */
  line(d: string, sw = 0.3, ink = this.k, opacity?: number): ReactNode {
    return <path d={d} fill="none" stroke={ink} strokeWidth={this.flat ? sw * 1.15 : sw} strokeLinejoin="round" strokeLinecap="round" opacity={opacity} />
  }
  /** Lathe-work that would turn to mush in a thumbnail: replaced by a tone there. */
  fine(d: string, sw = 0.22, ink = this.k, flatShape?: string, flatTone = 0.3): ReactNode {
    if (this.flat) return flatShape ? <path d={flatShape} fill={this.tint(flatTone, ink)} /> : null
    return <path d={d} fill="none" stroke={ink} strokeWidth={sw} />
  }
  text(s: string, x: number, y: number, size: number, o: TextOpts = {}): ReactNode {
    const { font = 'caps', fill = this.k, fit, weight = font === 'caps' ? 700 : font === 'sans' ? 600 : 400, ls, anchor = 'middle', italic, opacity, rotate } = o
    return (
      <text x={x} y={y} textAnchor={anchor} fill={fill} opacity={opacity} textLength={fit} lengthAdjust={fit ? 'spacingAndGlyphs' : undefined}
        transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined}
        style={{ fontFamily: FONT[font], fontSize: size, fontWeight: weight, letterSpacing: fit ? undefined : ls, fontStyle: italic ? 'italic' : undefined }}>{s}</text>
    )
  }
  /** Lettering set along a path (give the path left to right). */
  arcText(s: string, d: string, size: number, o: TextOpts = {}): ReactNode {
    const { font = 'caps', fill = this.k, fit, weight = font === 'caps' ? 700 : font === 'sans' ? 600 : 400, ls } = o
    const id = this.uid('t')
    return (
      <>
        <path id={id} d={d} fill="none" />
        <text fill={fill} textAnchor="middle" style={{ fontFamily: FONT[font], fontSize: size, fontWeight: weight, letterSpacing: fit ? undefined : ls }}>
          <textPath href={`#${id}`} startOffset="50%" textLength={fit} lengthAdjust={fit ? 'spacingAndGlyphs' : undefined}>{s}</textPath>
        </text>
      </>
    )
  }
  /** A picture area: children are drawn in a local w x h box and clipped to it (or to a custom shape). */
  window(x: number, y: number, w: number, h: number, children: ReactNode, shape?: string): ReactNode {
    const id = this.uid('w')
    return (
      <g transform={`translate(${x} ${y})`}>
        <clipPath id={id}><path d={shape ?? rect(0, 0, w, h)} /></clipPath>
        <g clipPath={`url(#${id})`}>{children}</g>
      </g>
    )
  }
}

// ---------- shared paper textures (generated once, on a canvas) ----------
function tile(size: number, draw: (g: CanvasRenderingContext2D, r: () => number, each: (x: number, y: number, fn: (x: number, y: number) => void) => void) => void, seed: number): string {
  try {
    const c = document.createElement('canvas')
    c.width = c.height = size
    const g = c.getContext('2d')
    if (!g) return ''
    const each = (x: number, y: number, fn: (x: number, y: number) => void) => {
      for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) fn(x + ox, y + oy)
    }
    draw(g, rng(seed), each)
    return c.toDataURL('image/png')
  } catch { return '' }
}

function paperTile() {
  return tile(256, (g, r, each) => {
    for (let i = 0; i < 200; i++) {
      const x = r() * 256, y = r() * 256, s = 5 + r() * 22
      g.fillStyle = r() < 0.6 ? `rgba(120,84,36,${0.012 + r() * 0.028})` : `rgba(255,250,236,${0.03 + r() * 0.05})`
      each(x, y, (px, py) => { g.beginPath(); g.ellipse(px, py, s, s * (0.5 + r() * 0.5), r() * 3, 0, 6.3); g.fill() })
    }
    for (let i = 0; i < 520; i++) {
      const x = r() * 256, y = r() * 256, a = r() * 6.3, l = 3 + r() * 13, bend = (r() - 0.5) * 6
      g.strokeStyle = r() < 0.55 ? `rgba(104,74,38,${0.05 + r() * 0.13})` : `rgba(255,253,244,${0.12 + r() * 0.3})`
      g.lineWidth = 0.35 + r() * 0.55
      each(x, y, (px, py) => {
        g.beginPath(); g.moveTo(px, py)
        g.quadraticCurveTo(px + Math.cos(a) * l * 0.5 - Math.sin(a) * bend, py + Math.sin(a) * l * 0.5 + Math.cos(a) * bend, px + Math.cos(a) * l, py + Math.sin(a) * l)
        g.stroke()
      })
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(90,60,25,${0.05 + r() * 0.14})`
      g.fillRect(r() * 256, r() * 256, 0.6 + r() * 0.8, 0.6 + r() * 0.8)
    }
  }, 77)
}

function inkTile() {
  // pale flecks and soft thin patches: what a slightly dry inking leaves behind
  return tile(256, (g, r, each) => {
    for (let i = 0; i < 36; i++) {
      const x = r() * 256, y = r() * 256, s = 8 + r() * 26
      const grad = (px: number, py: number) => {
        const gr = g.createRadialGradient(px, py, 0, px, py, s)
        gr.addColorStop(0, `rgba(250,244,228,${0.05 + r() * 0.07})`); gr.addColorStop(1, 'rgba(250,244,228,0)')
        g.fillStyle = gr; g.fillRect(px - s, py - s, s * 2, s * 2)
      }
      each(x, y, grad)
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(250,244,228,${0.25 + r() * 0.5})`
      const s = 0.5 + r() * r() * 1.8
      g.fillRect(r() * 256, r() * 256, s, s * (0.6 + r() * 0.8))
    }
  }, 31)
}

function strikeTile() {
  // luminance mask for hand-struck postmarks: mostly solid, with starved patches and pinholes
  return tile(256, (g, r, each) => {
    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 46; i++) {
      const x = r() * 256, y = r() * 256, s = 10 + r() * 34, dark = r() < 0.62
      each(x, y, (px, py) => {
        const gr = g.createRadialGradient(px, py, 0, px, py, s)
        gr.addColorStop(0, dark ? `rgba(40,40,40,${0.35 + r() * 0.4})` : `rgba(255,255,255,${0.5 + r() * 0.4})`); gr.addColorStop(1, dark ? 'rgba(40,40,40,0)' : 'rgba(255,255,255,0)')
        g.fillStyle = gr; g.fillRect(px - s, py - s, s * 2, s * 2)
      })
    }
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`
      const s = 0.6 + r() * r() * 2.6
      g.fillRect(r() * 256, r() * 256, s, s)
    }
  }, 53)
}

export const DEFS_ID = 'lontano-stationery-defs'

/** Install the shared textures once per document. Everything that uses them has a fallback. */
export function installSharedDefs() {
  if (typeof document === 'undefined' || document.getElementById(DEFS_ID)) return
  const host = document.body ?? document.documentElement
  if (!host) return
  const paper = paperTile(), ink = inkTile(), strike = strikeTile()
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('id', DEFS_ID)
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none')
  const img = (id: string, href: string, size: number) => href
    ? `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><image href="${href}" width="${size}" height="${size}" preserveAspectRatio="none"/></pattern>` : ''
  svg.innerHTML = `<defs>
    ${img('lsPaperTex', paper, 58)}${img('lsInkTex', ink, 47)}${img('lsStrikeTex', strike, 86)}
    <radialGradient id="lsAge" cx="46%" cy="44%" r="72%"><stop offset=".45" stop-color="#96692a" stop-opacity="0"/><stop offset=".82" stop-color="#96692a" stop-opacity=".07"/><stop offset="1" stop-color="#855618" stop-opacity=".22"/></radialGradient>
    <radialGradient id="lsGum" cx="62%" cy="58%" r="70%"><stop offset="0" stop-color="#b98432" stop-opacity=".2"/><stop offset=".6" stop-color="#b98432" stop-opacity=".1"/><stop offset="1" stop-color="#8a5a1c" stop-opacity=".26"/></radialGradient>
    ${strike ? `<mask id="lsStrike" maskUnits="userSpaceOnUse" x="-50" y="-50" width="500" height="400"><rect x="-50" y="-50" width="500" height="400" fill="url(#lsStrikeTex)"/></mask>` : ''}
  </defs>`
  host.appendChild(svg)
}
installSharedDefs()

// ---------- catalogue helper ----------
export type StampSpec = Pick<StampDef, 'id' | 'series' | 'ink' | 'value' | 'art'> & Partial<Omit<StampDef, 'nameKey' | 'motif'>>

export function stamp(spec: StampSpec): StampDef {
  const def: StampDef = {
    w: 60, h: 72, shape: 'rect', perf: 5, unit: 'PASSI', ...spec,
    nameKey: 'composer.stamp.' + spec.id,
    motif: (ink, paper) => def.art(new Ctx(def, true, ink, paper)),
  }
  return def
}
