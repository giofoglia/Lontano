// Brushes shared by the keepsake painters: petals, leaf blades, stems, feathers, sheets of paper.
import { FONT } from '../stampKit'
import type { FontKey } from '../stampKit'
import { M, Painter, TAU, circle, clamp, hsl, lerp, noise2, place, poly, qb } from './engine'
import type { Mat, Pt, Style } from './engine'

export type HSL = [number, number, number]
export const css = (c: HSL, a = 1, dl = 0, ds = 0, dh = 0) => hsl(c[0] + dh, c[1] + ds, c[2] + dl, a)
export const mix = (a: HSL, b: HSL, t: number): HSL => [a[0] + ((((b[0] - a[0]) % 360) + 540) % 360 - 180) * t, lerp(a[1], b[1], t), lerp(a[2], b[2], t)]

/** a band that tapers along a line of points: stems, quills, strings */
export function taper(pts: Pt[], w0: number, w1: number, wf?: (t: number) => number): Path2D {
  const L: Pt[] = [], R: Pt[] = [], n = pts.length
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const t = i / (n - 1), w = (wf ? wf(t) : lerp(w0, w1, t)) / 2, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l
    L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w])
  }
  return poly([...L, ...R.reverse()], true, false)
}
/** sample a smooth curve through a few control points */
export function curve(ctrl: Pt[], n = 24): Pt[] {
  if (ctrl.length === 2) return Array.from({ length: n + 1 }, (_, i) => [lerp(ctrl[0][0], ctrl[1][0], i / n), lerp(ctrl[0][1], ctrl[1][1], i / n)] as Pt)
  const out: Pt[] = [], m = ctrl.length
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  for (let k = 1; k < m - 1; k++) {
    const a = k === 1 ? ctrl[0] : mid(ctrl[k - 1], ctrl[k]), b = k === m - 2 ? ctrl[m - 1] : mid(ctrl[k], ctrl[k + 1]), per = Math.ceil(n / (m - 2))
    for (let i = k === 1 ? 0 : 1; i <= per; i++) out.push(qb(a, ctrl[k], b, i / per))
  }
  return out
}

/** a pressed stem: flattened, a little twisted, lit along one side */
export function stem(p: Painter, ctrl: Pt[], w0: number, w1: number, c: HSL, o: { hair?: boolean } = {}) {
  const pts = curve(ctrl, 28), body = taper(pts, w0, w1)
  p.lay(body, css(c), { m: M.leaf, hb: 0.16, h: 0.3, edge: 0.5, sh: 0.5, sha: 0.3 })
  p.line(poly(pts.map(([x, y]) => [x - w0 * 0.14, y - w0 * 0.1] as Pt), false), css(c, 0.5, 14, -6), Math.max(0.12, w1 * 0.3))
  p.line(poly(pts.map(([x, y]) => [x + w0 * 0.2, y + w0 * 0.14] as Pt), false), css(c, 0.45, -16), Math.max(0.12, w1 * 0.3))
  if (o.hair) for (let i = 2; i < pts.length - 1; i++) {
    const [x, y] = pts[i], s = i % 2 ? 1 : -1, d = new Path2D(); d.moveTo(x, y); d.lineTo(x + s * p.u(0.6, 1.2), y - p.u(0.1, 0.7))
    p.line(d, css(c, 0.6, -6), 0.1)
  }
  return pts
}

export interface PetalOpts {
  col: HSL; tip?: HSL; base?: HSL
  /** where the petal is widest: <1 near the base, >1 near the tip */
  k?: number
  notch?: number; wob?: number; bend?: number
  veins?: number; vein?: HSL; va?: number
  a?: number; blend?: GlobalCompositeOperation
  h?: number; crease?: number; edge?: number
  /** dark blotch at the base, as a fraction of the length */
  blotch?: { c: HSL; len: number; a?: number; rays?: boolean }
  sh?: number
}
/** One pressed petal from (x, y) pointing along `deg` (0 = up). Never symmetrical: both margins wander on their own. */
export function petal(p: Painter, x: number, y: number, len: number, wid: number, deg: number, o: PetalOpts) {
  const P = place(x, y, deg), N = 13, k = o.k ?? 1.15, wob = o.wob ?? 0.09, bend = (o.bend ?? 0) + p.j(0.06)
  const wl = wid * p.u(0.88, 1.08), wr = wid * p.u(0.88, 1.08), ph = p.u(0, 9), R: Pt[] = [], Lp: Pt[] = []
  const hw = (t: number) => Math.pow(Math.sin(Math.PI * Math.pow(t, k) * 0.94 + 0.04), 0.72)
  for (let i = 1; i < N; i++) {
    const t = i / N, ax = bend * len * t * t
    R.push(P(ax + wr * hw(t) * (1 + wob * noise2(ph + t * 3.1, 2.7, 1.6) * 2), t * len))
    Lp.push(P(ax - wl * hw(t) * (1 + wob * noise2(ph + t * 3.1, 7.9, 1.6) * 2), t * len))
  }
  const tipY = len * (1 - (o.notch ?? 0)), tipP = P(bend * len + p.j(wid * 0.08), tipY)
  const pts: Pt[] = [P(0, 0), ...R, ...(o.notch ? [P(bend * len + wr * 0.3, len * 1.0), tipP, P(bend * len - wl * 0.3, len * 1.0)] : [P(bend * len + wr * 0.22, len * 0.99), P(bend * len - wl * 0.22, len * 0.99)]), ...Lp.reverse()]
  const path = poly(pts, true, true), c = p.c, b0 = P(0, 0), b1 = P(bend * len, len)
  const tip = o.tip ?? o.col, g = c.createLinearGradient(b0[0], b0[1], b1[0], b1[1]), jl = p.j(3)
  g.addColorStop(0, css(o.base ?? o.col, 1, jl - 4)); g.addColorStop(0.3, css(o.col, 1, jl)); g.addColorStop(0.75, css(mix(o.col, tip, 0.6), 1, jl + 2)); g.addColorStop(1, css(tip, 1, jl))
  p.lay(path, g, { m: M.petal, h: o.h ?? 0.2, edge: o.edge ?? 0.5, a: o.a ?? 0.9, blend: o.blend ?? 'multiply', sh: o.sh ?? 0.35, sha: 0.22 })
  c.save(); c.clip(path)
  // light scatter: the middle of a pressed petal is a touch paler than its rim
  const mg = c.createRadialGradient((b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2, 0, (b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2, len * 0.6)
  mg.addColorStop(0, 'rgba(255,250,235,.16)'); mg.addColorStop(1, 'rgba(255,250,235,0)'); c.fillStyle = mg; c.fill(path)
  if (o.blotch) {
    const bl = o.blotch, bg = c.createRadialGradient(b0[0], b0[1], 0, b0[0], b0[1], len * bl.len)
    bg.addColorStop(0, css(bl.c, bl.a ?? 0.95)); bg.addColorStop(0.6, css(bl.c, (bl.a ?? 0.95) * 0.8)); bg.addColorStop(1, css(bl.c, 0)); c.fillStyle = bg; c.fill(path)
    if (bl.rays) for (let i = 0; i < 9; i++) { const e = P(lerp(-wid, wid, i / 8) * 0.7, len * bl.len * p.u(0.9, 1.35)); c.strokeStyle = css(bl.c, 0.7); c.lineWidth = 0.16; c.beginPath(); c.moveTo(b0[0], b0[1]); c.lineTo(e[0], e[1]); c.stroke() }
  }
  // veins fan out from the claw
  const nv = o.veins ?? 13, vc = o.vein ?? [o.col[0], o.col[1], Math.max(8, o.col[2] - 26)]
  for (let i = 0; i < nv; i++) {
    const f = (i + 0.5) / nv * 2 - 1, t = 1 - Math.abs(f) * 0.55 + p.j(0.04), e = P(bend * len * t * t + f * wid * hw(clamp(t, 0.05, 0.95)) * 0.96, t * len), m = P(f * wid * 0.34, t * len * 0.5)
    const d = new Path2D(); d.moveTo(b0[0], b0[1]); d.quadraticCurveTo(m[0], m[1], e[0], e[1])
    c.strokeStyle = css(vc, (o.va ?? 0.2) * p.u(0.6, 1.2)); c.lineWidth = p.u(0.07, 0.15); c.stroke(d)
    if (i % 2 === 0) { p.h.save(); p.h.clip(path); p.h.strokeStyle = 'rgb(22,0,0)'; p.h.lineWidth = 0.2; p.h.stroke(d); p.h.restore() }
  }
  // blemishes: bruises go brown, thin spots go pale
  for (let i = 0; i < 4; i++) {
    const q = P(p.j(wid * 0.7), p.u(0.2, 1) * len), r = p.u(0.1, 0.3) * wid, bg = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r)
    const dark = p.r() < 0.6; bg.addColorStop(0, dark ? 'rgba(96,60,26,.2)' : 'rgba(255,248,225,.2)'); bg.addColorStop(1, 'rgba(120,80,40,0)'); c.fillStyle = bg; c.fillRect(q[0] - r, q[1] - r, r * 2, r * 2)
  }
  c.strokeStyle = css(vc, 0.3); c.lineWidth = 0.28; c.stroke(path)
  c.restore()
  // pressing creases
  for (let i = 0; i < (o.crease ?? 1); i++) {
    const a = P(p.j(wid * 0.8), p.u(0.25, 0.9) * len), b = P(p.j(wid * 0.8), p.u(0.25, 0.9) * len), d = new Path2D(); d.moveTo(a[0], a[1]); d.lineTo(b[0], b[1])
    p.h.save(); p.h.clip(path); p.press(d, 0.5, 0.3); p.h.restore()
    c.save(); c.clip(path); c.strokeStyle = 'rgba(60,30,10,.12)'; c.lineWidth = 0.14; c.stroke(d); c.restore()
  }
  return path
}

export interface BladeOpts {
  col: HSL; col2?: HSL
  /** axis of the blade for the colour gradient */
  from: Pt; to: Pt
  /** main ribs as point lists, thickest first */
  ribs?: { pts: Pt[]; w: number }[]
  vein?: HSL
  /** side veins grown off every rib */
  side?: { n: number; len: number; ang?: number }
  /** blotches of other colours (autumn, blight) */
  spots?: { c: HSL; n: number; r: number; a?: number }[]
  holes?: number
  m?: Mat; edge?: number; a?: number; h?: number; smoothNet?: boolean
}
/** A pressed leaf blade: mottled colour, raised ribs, a net of small veins, browned margin, the odd hole. */
export function blade(p: Painter, path: Path2D, o: BladeOpts) {
  const c = p.c, g = c.createLinearGradient(o.from[0], o.from[1], o.to[0], o.to[1]), len = Math.hypot(o.to[0] - o.from[0], o.to[1] - o.from[1])
  g.addColorStop(0, css(o.col, 1, -3)); g.addColorStop(0.5, css(o.col)); g.addColorStop(1, css(o.col2 ?? o.col, 1, 2))
  p.lay(path, g, { m: o.m ?? M.leaf, h: o.h ?? 0.3, edge: o.edge ?? 0.75, a: o.a ?? 1, sh: 0.45, sha: 0.3 })
  const vc = o.vein ?? [o.col[0] + 8, o.col[1] * 0.7, o.col[2] + 16]
  c.save(); c.clip(path); p.h.save(); p.h.clip(path)
  for (const s of o.spots ?? []) for (let i = 0; i < s.n; i++) {
    const t = p.r(), q: Pt = [lerp(o.from[0], o.to[0], t) + p.j(len * 0.5), lerp(o.from[1], o.to[1], t) + p.j(len * 0.5)], r = s.r * p.u(0.4, 1.3) * len
    const bg = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); bg.addColorStop(0, css(s.c, s.a ?? 0.6, p.j(5))); bg.addColorStop(0.5, css(s.c, (s.a ?? 0.6) * 0.6)); bg.addColorStop(1, css(s.c, 0))
    c.fillStyle = bg; c.fillRect(q[0] - r, q[1] - r, r * 2, r * 2)
  }
  // areoles: the faint cells between the smallest veins
  for (let i = 0; i < len * 14; i++) {
    const t = p.r(), q: Pt = [lerp(o.from[0], o.to[0], t) + p.j(len * 0.6), lerp(o.from[1], o.to[1], t) + p.j(len * 0.6)], a = p.u(0, TAU), l = p.u(0.4, 1.3)
    c.strokeStyle = css(vc, p.u(0.08, 0.2)); c.lineWidth = 0.08; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l); c.stroke()
  }
  for (const rib of o.ribs ?? []) {
    const pts = rib.pts, n = pts.length
    if (o.side) for (let i = 1; i < o.side.n; i++) {
      const t = i / o.side.n, k = Math.min(n - 2, Math.floor(t * (n - 1))), a = pts[k], b = pts[k + 1], tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / tl, uy = (b[1] - a[1]) / tl
      for (const sgn of [-1, 1]) {
        const ang = ((o.side.ang ?? 48) + p.j(7)) * Math.PI / 180 * sgn, L = o.side.len * (1 - t * 0.55) * p.u(0.8, 1.15) * rib.w
        const dx = ux * Math.cos(ang) - uy * Math.sin(ang), dy = ux * Math.sin(ang) + uy * Math.cos(ang), ox = a[0] + p.j(0.4) * ux, oy = a[1] + p.j(0.4) * uy
        const d = new Path2D(); d.moveTo(ox, oy); d.quadraticCurveTo(ox + dx * L * 0.55 + ux * L * 0.05, oy + dy * L * 0.55 + uy * L * 0.05, ox + dx * L + ux * L * 0.28, oy + dy * L + uy * L * 0.28)
        c.strokeStyle = css(vc, 0.6); c.lineWidth = 0.16 * rib.w + 0.06; c.stroke(d)
        c.strokeStyle = 'rgba(30,20,6,.16)'; c.lineWidth = 0.1; c.save(); c.translate(0.12, 0.14); c.stroke(d); c.restore()
        p.h.strokeStyle = 'rgb(34,0,0)'; p.h.lineWidth = 0.22; p.h.stroke(d)
      }
    }
    const band = taper(pts, 0.75 * rib.w, 0.1)
    c.fillStyle = 'rgba(30,20,6,.2)'; c.save(); c.translate(0.14, 0.18); c.fill(band); c.restore()
    c.fillStyle = css(vc, 0.9); c.fill(band)
    p.h.fillStyle = 'rgb(70,0,0)'; p.h.fill(band)
  }
  c.restore(); p.h.restore()
  for (let i = 0; i < (o.holes ?? 0); i++) {
    const t = p.u(0.2, 0.85), q: Pt = [lerp(o.from[0], o.to[0], t) + p.j(len * 0.3), lerp(o.from[1], o.to[1], t) + p.j(len * 0.3)]
    const r = p.u(0.5, 1.3), hp = poly(Array.from({ length: 9 }, (_, k) => [q[0] + Math.cos(k / 9 * TAU) * r * p.u(0.6, 1.2), q[1] + Math.sin(k / 9 * TAU) * r * p.u(0.6, 1.2)] as Pt), true, true)
    c.save(); c.clip(path); c.strokeStyle = 'rgba(70,40,14,.55)'; c.lineWidth = 0.7; c.stroke(hp); c.restore()
    p.hole(hp)
  }
}

/** jitter a point list, with finer wobble between points (natural margins) */
export function rough(p: Painter, pts: Pt[], amp: number, sub = 2): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]
    out.push([a[0] + p.j(amp), a[1] + p.j(amp)])
    for (let k = 1; k < sub; k++) out.push([lerp(a[0], b[0], k / sub) + p.j(amp * 0.6), lerp(a[1], b[1], k / sub) + p.j(amp * 0.6)])
  }
  return out
}

// ---------- feathers ----------
export interface FeatherOpts {
  x: number; y: number; deg: number; len: number
  /** half widths of the two vanes */
  wid: number; wid2?: number
  bend?: number
  /** colour of a barb at t along the quill (0 base, 1 tip), u along the barb (0 quill, 1 edge), side -1 / 1 */
  col: (t: number, u: number, side: number) => HSL
  shaft?: HSL; fluff?: HSL
  splits?: number
  /** loose, separate barbs (peacock, ostrich) */
  loose?: number
  down?: number
  profile?: (t: number) => number
  sheen?: Mat
  density?: number
}
export function feather(p: Painter, o: FeatherOpts) {
  const P = place(o.x, o.y, o.deg), len = o.len, bend = o.bend ?? 0.08, q0 = 0.13, down = o.down ?? 0.3
  const ax = (t: number): Pt => [bend * len * Math.sin(t * Math.PI * 0.5) ** 2 * 1.0 - bend * len * 0.0, t * len]
  const tan = (t: number) => { const a = ax(Math.max(0, t - 0.01)), b = ax(Math.min(1, t + 0.01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
  const prof = o.profile ?? ((t: number) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.55) * (0.72 + 0.28 * t) * (t > 0.9 ? 1 - (t - 0.9) * 3 : 1))
  const N = Math.round(len * (o.density ?? 3.4)), sp = (len * (1 - q0)) / N
  p.lift = Math.max(p.lift, 0.7)
  for (const side of [-1, 1]) {
    const wid = side < 0 ? o.wid : o.wid2 ?? o.wid * 0.62
    // barbs hang together in locks; where two locks part, the vane splits
    const splits = new Set<number>(); for (let i = 0; i < (o.splits ?? 5); i++) splits.add(Math.round(p.u(0.2, 0.95) * N))
    let lockA = 0, lockL = 1, gap = 0
    for (let i = 0; i < N; i++) {
      const t = q0 + (1 - q0) * (i / N), f = (t - q0) / (1 - q0)
      if (splits.has(i)) { lockA = p.j(5); lockL = p.u(0.9, 1.06); gap = 2 }
      const isDown = f < down, dn = isDown ? 1 - f / down : 0
      const [ox, oy] = ax(t), [tx, ty] = tan(t)
      const ang = (lerp(52, 22, Math.pow(f, 0.8)) + lockA + p.j(isDown ? 9 : 1.2) + dn * 16) * Math.PI / 180
      let L = wid * prof(f) * lockL * (1 + p.j(isDown ? 0.25 : 0.03))
      if (gap > 0) { L *= gap === 2 ? 0.9 : 0.96; gap-- }
      if (o.loose && p.r() < o.loose) continue
      // direction: the tangent turned outwards by `ang`
      const dx = tx * Math.cos(ang) + side * ty * Math.sin(ang), dy = ty * Math.cos(ang) - side * tx * Math.sin(ang)
      const cx = ox + dx * L * 0.5 + side * ty * L * 0.16, cy = oy + dy * L * 0.5 - side * tx * L * 0.16
      const ex = ox + dx * L + tx * L * (0.22 + dn * p.j(0.4)), ey = oy + dy * L + ty * L * (0.22 + dn * p.j(0.4))
      const A = P(ox, oy), Cc = P(cx + (isDown ? p.j(L * 0.2) : 0), cy), E = P(ex, ey), SEG = isDown ? 3 : 6, jl = p.j(3.5)
      let prev = A
      for (let s = 1; s <= SEG; s++) {
        const u = s / SEG, pt = qb(A, Cc, E, u), d = new Path2D(); d.moveTo(prev[0], prev[1]); d.lineTo(pt[0], pt[1])
        const base = o.col(f, u - 0.5 / SEG, side), cc = isDown && o.fluff ? mix(base, o.fluff, dn * 0.85) : base
        const w = isDown ? lerp(sp * 1.5, 0.12, dn) * (1 - u * 0.6) : sp * 1.5 * (1 - u * u * 0.45)
        p.line(d, css(cc, isDown ? lerp(0.95, 0.5, dn) : 1, jl - (isDown ? 0 : (u > 0.9 ? 4 : 0))), w, { m: o.sheen ?? M.barb, h: isDown ? 0.12 : 0.2 })
        prev = pt
      }
      // the gap between neighbouring barbs, where the paper shows as a dark hair-line
      if (!isDown && i % 2 === 0) { const d = new Path2D(); d.moveTo(A[0], A[1]); d.quadraticCurveTo(Cc[0], Cc[1], E[0], E[1]); p.c.strokeStyle = 'rgba(20,14,8,.16)'; p.c.lineWidth = 0.07; p.c.save(); p.c.translate(sp * 0.4, sp * 0.45); p.c.stroke(d); p.c.restore(); p.press(d, 0.3, 0.12) }
    }
  }
  // wisps of down at the base
  if (o.fluff) for (let i = 0; i < 46; i++) {
    const t = q0 + p.u(0, down * 0.75) * (1 - q0), [ox, oy] = ax(t), side = i % 2 ? 1 : -1, L = o.wid * p.u(0.35, 0.95), a = p.u(0.4, 1.3)
    const A = P(ox, oy), Cc = P(ox + side * L * 0.6 * Math.sin(a) + p.j(1.5), oy + L * 0.5 * Math.cos(a) + p.j(1.5)), E = P(ox + side * L * Math.sin(a) + p.j(2), oy + L * Math.cos(a) * 0.8 + p.j(3))
    const d = new Path2D(); d.moveTo(A[0], A[1]); d.quadraticCurveTo(Cc[0], Cc[1], E[0], E[1])
    p.line(d, css(o.fluff, p.u(0.25, 0.6), p.j(4)), p.u(0.08, 0.16), { h: 0.05 })
  }
  // quill
  const sh = o.shaft ?? [42, 30, 82], pts = Array.from({ length: 40 }, (_, i) => { const t = i / 39 * 0.985; const [x, y] = ax(t); return P(x, y) })
  const wf = (t: number) => (t < q0 ? lerp(0.95, 1.25, t / q0) : lerp(1.25, 0.12, Math.pow((t - q0) / (1 - q0), 0.7)))
  const quill = taper(pts, 1, 0.1, wf)
  p.lay(quill, css(sh), { m: M.horn, hb: 0.3, h: 0.5, sh: 0.3, sha: 0.35 })
  p.c.save(); p.c.clip(quill)
  p.line(poly(pts.map(([x, y]) => [x + 0.3, y + 0.25] as Pt), false), css(sh, 0.6, -30, 10), 0.3)
  p.line(poly(pts.map(([x, y]) => [x - 0.22, y - 0.2] as Pt), false), 'rgba(255,255,255,.55)', 0.14)
  const tg = p.c.createLinearGradient(pts[0][0], pts[0][1], pts[8][0], pts[8][1]); tg.addColorStop(0, 'rgba(255,250,235,.7)'); tg.addColorStop(1, 'rgba(255,250,235,0)'); p.c.fillStyle = tg; p.c.fill(quill)
  p.c.restore()
}

// ---------- paper ----------
export interface SheetOpts {
  col?: string; torn?: string; amp?: number; r?: number; thick?: number; m?: Mat; edge?: number; sh?: number
  /** clipped corners, as on railway tickets */
  cut?: number
}
/** Outline of a sheet; torn sides ('t','r','b','l') get a ragged, fibrous edge. */
export function sheetPath(p: Painter, x: number, y: number, w: number, h: number, o: SheetOpts = {}): Path2D {
  const torn = o.torn ?? '', amp = o.amp ?? 0.9
  if (!torn && !o.cut) { const d = new Path2D(); d.roundRect(x, y, w, h, o.r ?? 0.5); return d }
  const pts: Pt[] = [], k = o.cut ?? 0
  const side = (key: string, x0: number, y0: number, x1: number, y1: number) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = torn.includes(key) ? Math.round(L / 0.7) : 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L; let drift = 0
    for (let i = 0; i < n; i++) { const t = i / n * L; drift = drift * 0.86 + p.j(amp * 0.5); const off = torn.includes(key) && i ? drift + p.j(amp * 0.25) : 0; pts.push([x0 + ux * t - uy * off, y0 + uy * t + ux * off]) }
  }
  side('t', x + k, y, x + w - k, y); if (k) pts.push([x + w - k, y]); side('r', x + w, y + k, x + w, y + h - k); if (k) pts.push([x + w, y + h - k])
  side('b', x + w - k, y + h, x + k, y + h); if (k) pts.push([x + k, y + h]); side('l', x, y + h - k, x, y + k); if (k) pts.push([x, y + k])
  return poly(pts)
}
/** Lay a sheet of paper or card and return its outline. */
export function sheet(p: Painter, x: number, y: number, w: number, h: number, o: SheetOpts = {}): Path2D {
  const path = sheetPath(p, x, y, w, h, o)
  p.lay(path, o.col ?? '#ece2c8', { m: o.m ?? M.paper, h: o.thick ?? 0.4, edge: o.edge ?? 0.55, sh: o.sh })
  // long fibres
  p.c.save(); p.c.clip(path)
  for (let i = 0; i < w * h * 0.035; i++) {
    const fx = x + p.r() * w, fy = y + p.r() * h, a = p.u(0, TAU), l = p.u(0.6, 2.4)
    p.c.strokeStyle = p.r() < 0.5 ? 'rgba(255,252,240,.22)' : 'rgba(90,64,34,.13)'; p.c.lineWidth = 0.07
    p.c.beginPath(); p.c.moveTo(fx, fy); p.c.quadraticCurveTo(fx + Math.cos(a) * l * 0.5 + p.j(0.3), fy + Math.sin(a) * l * 0.5 + p.j(0.3), fx + Math.cos(a) * l, fy + Math.sin(a) * l); p.c.stroke()
  }
  p.c.restore()
  return path
}
/** rusty freckles of old paper, and the odd damp stain */
export function foxing(p: Painter, clip: Path2D, x: number, y: number, w: number, h: number, n = 8, stain = 0) {
  const c = p.c; c.save(); c.clip(clip)
  for (let i = 0; i < n + stain; i++) {
    const big = i >= n, fx = x + p.r() * w, fy = y + p.r() * h, r = big ? p.u(5, 11) : 0.3 + p.r() * p.r() * 2
    const g = c.createRadialGradient(fx, fy, 0, fx, fy, r)
    if (big) { g.addColorStop(0, 'rgba(150,108,50,.05)'); g.addColorStop(0.82, 'rgba(150,108,50,.1)'); g.addColorStop(0.92, 'rgba(120,80,30,.2)'); g.addColorStop(1, 'rgba(120,80,30,0)') }
    else { g.addColorStop(0, `rgba(140,86,34,${p.u(0.2, 0.5)})`); g.addColorStop(1, 'rgba(150,100,44,0)') }
    c.fillStyle = g; c.beginPath(); c.ellipse(fx, fy, r, r * p.u(0.7, 1), p.u(0, 3), 0, TAU); c.fill()
  }
  c.restore()
}
/** a fold: a valley in the relief (the light does the rest) and a line of scuffed fibres */
export function crease(p: Painter, clip: Path2D, x0: number, y0: number, x1: number, y1: number, depth = 0.5) {
  const d = new Path2D(); d.moveTo(x0, y0); d.lineTo(x1, y1)
  p.h.save(); p.h.clip(clip); p.press(d, depth * 0.35, 1.5); p.press(d, depth * 0.45, 0.7); p.press(d, depth * 0.5, 0.25); p.h.restore()
  p.c.save(); p.c.clip(clip); p.c.setLineDash([p.u(1, 3), p.u(0.3, 1.2), p.u(2, 5), p.u(0.2, 0.8)])
  p.c.strokeStyle = 'rgba(255,250,236,.4)'; p.c.lineWidth = 0.22; p.c.stroke(d); p.c.restore()
}

export interface TextOpts { font?: FontKey; col?: string; a?: number; anchor?: CanvasTextAlign; rot?: number; fit?: number; ls?: number; weight?: number; italic?: boolean; press?: number; spread?: number; blend?: GlobalCompositeOperation }
/** A line of print or handwriting. `press` sinks it into the paper like letterpress; `fit` caps its width. */
export function text(p: Painter, s: string, x: number, y: number, size: number, o: TextOpts = {}) {
  const font = `${o.italic ? 'italic ' : ''}${o.weight ?? 400} ${size}px ${FONT[o.font ?? 'serif']}`
  const draw = (c: CanvasRenderingContext2D, fn: () => void) => {
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * Math.PI / 180); c.font = font; c.textAlign = o.anchor ?? 'center'
    if (o.ls && 'letterSpacing' in c) (c as unknown as { letterSpacing: string }).letterSpacing = o.ls + 'px'
    fn(); c.restore()
  }
  draw(p.c, () => {
    const c = p.c; c.globalCompositeOperation = o.blend ?? 'multiply'; c.fillStyle = o.col ?? '#2e2218'
    c.globalAlpha = (o.a ?? 0.88) * 0.35; c.strokeStyle = c.fillStyle; c.lineWidth = o.spread ?? size * 0.05; c.strokeText(s, 0, 0, o.fit)
    c.globalAlpha = o.a ?? 0.88; c.fillText(s, 0, 0, o.fit)
  })
  if (o.press) draw(p.h, () => { p.h.globalCompositeOperation = 'multiply'; p.h.fillStyle = `rgb(${Math.round(255 * (1 - o.press!))},255,255)`; p.h.fillText(s, 0, 0, o.fit); p.h.lineWidth = size * 0.06; p.h.strokeStyle = p.h.fillStyle; p.h.strokeText(s, 0, 0, o.fit) })
}
/** a printed rule or border; pressed in like the type */
export function rule(p: Painter, d: Path2D, col: string, w: number, a = 0.85, press = 0.25) {
  p.c.save(); p.c.globalCompositeOperation = 'multiply'; p.c.globalAlpha = a; p.c.strokeStyle = col; p.c.lineWidth = w; p.c.lineCap = 'butt'; p.c.stroke(d); p.c.restore()
  if (press) p.press(d, press, w)
}
/** worn patches where the ink has rubbed away */
export function wear(p: Painter, clip: Path2D, x: number, y: number, w: number, h: number, n: number, col = 'rgba(240,230,205,') {
  const c = p.c; c.save(); c.clip(clip)
  for (let i = 0; i < n; i++) { const fx = x + p.r() * w, fy = y + p.r() * h, r = p.u(0.3, 1.6), g = c.createRadialGradient(fx, fy, 0, fx, fy, r); g.addColorStop(0, col + p.u(0.15, 0.5) + ')'); g.addColorStop(1, col + '0)'); c.fillStyle = g; c.fillRect(fx - r, fy - r, r * 2, r * 2) }
  c.restore()
}
export { circle }
export type { Style }
