// Small things: metal, cloth, shell.
import { M, TAU, circle, lerp, poly, rect, seg } from './engine'
import type { Painter, Pt } from './engine'
import { css, curve, taper } from './brushes'
import type { HSL } from './brushes'
import type { Paint } from './flora'

/** tarnish and rust: blotches of other colours on a metal shape */
function patina(p: Painter, clip: Path2D, x: number, y: number, w: number, h: number, cols: HSL[], n: number) {
  const c = p.c; c.save(); c.clip(clip)
  for (let i = 0; i < n; i++) { const fx = x + p.r() * w, fy = y + p.r() * h, r = p.u(0.6, 3.4), g = c.createRadialGradient(fx, fy, 0, fx, fy, r), k = cols[i % cols.length]; g.addColorStop(0, css(k, p.u(0.25, 0.6), p.j(6))); g.addColorStop(1, css(k, 0)); c.fillStyle = g; c.fillRect(fx - r, fy - r, r * 2, r * 2) }
  c.restore()
}

const key: Paint = p => {
  p.lift = 1.7; p.kb = 3.4; p.round = 1.0; p.ks = 0.8
  const iron: HSL = [34, 22, 30], m = M.metal
  // a loop of faded thread through the bow, drawn first so it lies under the key
  const th = curve([[30, 30], [16, 22], [10, 40], [20, 58], [31, 40], [34, 33]], 30)
  p.line(poly(th, false), css([8, 46, 34]), 0.9, { m: M.thread, hb: 0.12, h: 0.5, sh: 0.5 })
  for (let i = 0; i < th.length - 1; i++) p.line(seg(th[i][0] - 0.3, th[i][1] - 0.2, th[i + 1][0] + 0.3, th[i + 1][1] + 0.3), css([8, 40, 22], 0.5), 0.14)
  p.tf(50, 70, 28, 1, () => {
    const body = new Path2D()
    // bow: a trefoil ring
    const bow = new Path2D(); bow.ellipse(0, -44, 15, 12.5, 0, 0, TAU)
    for (const [hx, hy, r] of [[-6, -46.5, 4.6], [6, -46.5, 4.6], [0, -38.5, 3.4]]) { bow.moveTo(hx + r, hy); bow.arc(hx, hy, r, 0, TAU, true) }
    body.addPath(bow)
    // shank, widening to the collar, with turned rings
    body.addPath(taper([[0, -32], [0, -22], [0, 52]], 0, 0, t => (t < 0.12 ? lerp(6.2, 4.2, t / 0.12) : 4.2)))
    for (const [yy, ww, hh] of [[-30, 8, 3], [-25.5, 6.6, 1.6], [22, 5.6, 1.4], [52, 5.2, 2]]) body.addPath(rect(-ww / 2, yy - hh / 2, ww, hh, 0.6))
    // bit with its wards
    const bit = poly([[1.5, 28], [17, 28], [17, 33], [12.5, 33], [12.5, 37], [17, 37], [17, 48], [9, 48], [9, 43.5], [5.5, 43.5], [5.5, 48], [1.5, 48]])
    body.addPath(bit)
    p.lay(body, css(iron), { m, hb: 0.62, h: 0.25, edge: 0.3, sh: 0.4 })
    p.lay(bit, null, { h: 0.5 })
    patina(p, body, -18, -58, 40, 112, [[22, 55, 26], [30, 40, 16], [40, 30, 44], [16, 60, 32], [190, 14, 30]], 150)
    // pitting, and the lathe's grooves on the shank
    for (let i = 0; i < 70; i++) p.press(circle(p.j(15), p.u(-56, 52), p.u(0.12, 0.4)), 0.8)
    for (const yy of [-28.6, -24, -20.5, 20.5, 23.5, 50]) p.press(seg(-4, yy, 4, yy), 0.6, 0.3)
    p.c.save(); p.c.clip(body); p.c.strokeStyle = 'rgba(16,10,4,.5)'; p.c.lineWidth = 0.25; for (const yy of [-28.6, -24, -20.5, 20.5, 23.5, 50]) p.c.stroke(seg(-4, yy, 4, yy)); p.c.restore()
  })
}

/** a flat length of woven ribbon between two points: weave, selvedge, soft undulation */
function band(p: Painter, a: Pt, b: Pt, w: number, c: HSL, o: { back?: boolean; sh?: number } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy, ny = ux
  const q = (s: number, t: number): Pt => [a[0] + ux * s + nx * t, a[1] + uy * s + ny * t]
  const path = poly([q(0, -w / 2), q(L, -w / 2), q(L, w / 2), q(0, w / 2)]), col = o.back ? [c[0], c[1] * 0.8, c[2] - 7] as HSL : c
  const g = p.c.createLinearGradient(...q(0, -w / 2), ...q(0, w / 2)); g.addColorStop(0, css(col, 1, -5)); g.addColorStop(0.2, css(col, 1, 3)); g.addColorStop(0.55, css(col, 1, 6)); g.addColorStop(1, css(col, 1, -6))
  p.lay(path, g, { m: M.silk, h: 0.5, hb: 0.1, sh: o.sh ?? 0, sha: 0.5 })
  p.clip(path, () => {
    // the cloth never lies quite flat: slow waves along its length
    for (let s = p.u(2, 6); s < L; s += p.u(5, 12)) p.line(poly([q(s, -w), q(s + p.j(3), w)], false), null, p.u(3, 7), { hb: p.u(0.05, 0.14) })
    // warp threads, and the tighter selvedge on both rims
    for (let t = -w / 2; t < w / 2; t += 0.3) p.line(poly([q(0, t), q(L, t)], false), css(col, p.u(0.05, 0.22), p.r() < 0.5 ? 12 : -14), 0.14, { h: 0.06 })
    for (let s = 0; s < L; s += 0.5) p.line(poly([q(s, -w / 2), q(s, w / 2)], false), css(col, 0.07, -20), 0.1)
    for (const t of [-w / 2 + 0.5, w / 2 - 0.5]) p.line(poly([q(0, t), q(L, t)], false), css(col, 0.55, -12), 0.7, { h: 0.2 })
  })
  return { path, q, L }
}
/** loose threads where a ribbon was cut */
function fray(p: Painter, a: Pt, b: Pt, dir: Pt, c: HSL, n = 22) {
  for (let i = 0; i < n; i++) {
    const t = p.r(), x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), l = p.u(0.6, 2.6), d = new Path2D()
    d.moveTo(x, y); d.quadraticCurveTo(x + dir[0] * l * 0.5 + p.j(0.5), y + dir[1] * l * 0.5 + p.j(0.5), x + dir[0] * l + p.j(0.8), y + dir[1] * l + p.j(0.8))
    p.line(d, css(c, p.u(0.5, 0.95), p.j(8)), 0.13, { m: M.silk, h: 0.2 })
  }
}

const ribbon: Paint = p => {
  p.lift = 0.8; p.kb = 2.2; p.round = 1.6
  const c: HSL = [212, 40, 50], w = 15
  // three straight runs, folded flat where they turn
  const A: Pt = [22, 128], B: Pt = [60, 22], C: Pt = [30, 34], D: Pt = [80, 124]
  const s1 = band(p, A, B, w, c)
  // swallow-tail cut
  p.hole(poly([s1.q(-0.5, -w / 2 - 1), s1.q(6, 0), s1.q(-0.5, w / 2 + 1)])); fray(p, s1.q(0, -w / 2), s1.q(6, 0), [-0.5, 0.8], c); fray(p, s1.q(6, 0), s1.q(0, w / 2), [-0.5, 0.8], c)
  const s2 = band(p, [66, 17], [22, 31], w, c, { back: true, sh: 1.2 })
  void s2
  const s3 = band(p, C, D, w, c, { sh: 1.4 })
  p.hole(poly([s3.q(s3.L + 0.5, -w / 2 - 1), s3.q(s3.L - 6, 0), s3.q(s3.L + 0.5, w / 2 + 1)])); fray(p, s3.q(s3.L, -w / 2), s3.q(s3.L - 6, 0), [0.4, 0.9], c); fray(p, s3.q(s3.L - 6, 0), s3.q(s3.L, w / 2), [0.4, 0.9], c)
  // pressed fold lines
  for (const [a, b] of [[s1.q(s1.L - 9, -w / 2), s1.q(s1.L - 1, w / 2)], [s3.q(2, -w / 2), s3.q(9, w / 2)]] as [Pt, Pt][]) { p.press(seg(...a, ...b), 0.5, 0.5); p.line(seg(...a, ...b), 'rgba(255,255,255,.25)', 0.2) }
  // a faint water stain
  p.c.save(); p.c.clip(s3.path); const g = p.c.createRadialGradient(62, 96, 2, 62, 96, 9); g.addColorStop(0, 'rgba(120,100,60,0)'); g.addColorStop(0.85, 'rgba(120,100,60,.16)'); g.addColorStop(1, 'rgba(120,100,60,0)'); p.c.fillStyle = g; p.c.fillRect(50, 84, 24, 24); p.c.restore()
}

export const OBJECTS: Record<string, Paint> = { key, ribbon }
export { patina, band, fray, circle }
