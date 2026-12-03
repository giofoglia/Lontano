// Small things: metal, cloth, shell.
import { M, TAU, circle, lerp, noise2, poly, rect, seg } from './engine'
import type { Painter, Pt } from './engine'
import { crease, css, curve, rule, sheet, taper, text, wear } from './brushes'
import { FONT } from '../stampKit'
import { age, pen, pencil, plate, rubber } from './papers'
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
  const th = curve([[66, 26], [52, 12], [34, 18], [26, 40], [40, 50], [58, 36], [66, 27]], 40)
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


/** lettering raised out of the surface (coins, embossing) */
function emboss(p: Painter, s: string, x: number, y: number, size: number, o: { rot?: number; font?: keyof typeof FONT; h?: number; col?: string } = {}) {
  for (const c of [p.h, p.c]) {
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.font = `600 ${size}px ${FONT[o.font ?? 'caps']}`; c.textAlign = 'center'
    if (c === p.h) { c.fillStyle = `rgb(${Math.round((o.h ?? 0.8) * 255)},0,0)`; c.fillText(s, 0, 0) } else { c.globalAlpha = 0.22; c.fillStyle = o.col ?? '#fff3d8'; c.fillText(s, 0, 0) }
    c.restore()
  }
}
/** text set round a circle, reading clockwise from the top */
function ringText(p: Painter, s: string, cx: number, cy: number, r: number, size: number, span: number) {
  for (let i = 0; i < s.length; i++) { const a = -span / 2 + (i + 0.5) * (span / s.length); emboss(p, s[i], cx + Math.sin(a) * r, cy - Math.cos(a) * r, size, { rot: a }) }
}

const thread: Paint = p => {
  p.lift = 0.9; p.kb = 2.6; p.ks = 0.6
  p.tf(50, 70, -12, 1, () => {
    // a card winder, notched at both ends
    const w = 46, h = 92, x = -w / 2, y = -h / 2, pts: Pt[] = []
    for (const [yy, dir] of [[y, 1], [y + h, -1]] as [number, number][]) {
      const row: Pt[] = [[x, yy], [x + 8, yy], [x + 12, yy + dir * 7], [x + w - 12, yy + dir * 7], [x + w - 8, yy], [x + w, yy]]
      pts.push(...(dir > 0 ? row : row.reverse()))
    }
    const card = poly(pts)
    p.lay(card, '#b9ab8c', { m: M.card, h: 0.9, edge: 0.6 })
    sheet(p, x + 5, y + 10, w - 10, 14, { col: '#ece2c6', thick: 0.3 })
    text(p, 'COTONE PERLÉ', 0, y + 16, 4, { font: 'sans', col: '#3a2a1a', press: 0.3, ls: 0.3 })
    text(p, 'N° 321  rosso', 0, y + 21.5, 3.6, { font: 'type', col: '#8a1e18', press: 0.3 })
    age(p, card, x, y, w, h, 0.7)
    // the thread, wound round and round the waist
    const red: HSL = [356, 64, 38]
    for (let i = 0; i < 70; i++) {
      const yy = y + 30 + i * 0.62 + p.j(0.2), sl = p.j(0.8)
      p.line(seg(x - 0.6, yy + sl, x + w + 0.6, yy - sl), css(red, 1, p.j(5) + (i % 3 ? 0 : -6)), 0.75, { m: M.thread, hb: 0.5, h: 0.55 })
      if (i % 2) p.line(seg(x, yy + sl - 0.2, x + w, yy - sl - 0.2), 'rgba(255,210,200,.18)', 0.18)
    }
    // the loose end, tucked in a notch and wandering off
    p.line(poly(curve([[x + w - 10, y + 7], [x + w - 4, y + 22], [x + w + 6, y + 30], [x + w + 2, y + 42], [x + w + 8, y + 54]], 30), false), css(red), 0.6, { m: M.thread, h: 0.6, sh: 0.4, sha: 0.35 })
  })
}

const lace: Paint = p => {
  p.lift = 0.6; p.ks = 0.9; p.kb = 1
  const cream: HSL = [44, 34, 88], cx = 50, cy = 68
  // the outline of the scrap: a scalloped edge along the bottom, cut roughly elsewhere
  const out: Pt[] = []
  for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI; out.push([cx + Math.cos(a) * 44 + p.j(1.2), cy + Math.sin(a) * 52 + p.j(1.2)]) }
  for (let i = 0; i <= 6; i++) { const x0 = cx + 44 - i * (88 / 6); for (let k = 1; k < 8; k++) { const a = k / 8 * Math.PI; out.push([x0 - (1 - Math.cos(a)) * (88 / 12), cy + 14 + Math.sin(a) * 7]) } }
  const shape = poly(out, true, true)
  p.clip(shape, () => {
    // the net ground: a mesh of twisted threads
    for (let k = -120; k < 120; k += 3.2) {
      p.line(seg(cx + k - 60, cy - 70, cx + k + 60, cy + 70), css(cream, 0.95), 0.32, { m: M.thread, h: 0.5 })
      p.line(seg(cx + k + 60, cy - 70, cx + k - 60, cy + 70), css(cream, 0.95), 0.32, { m: M.thread, h: 0.5 })
    }
  })
  // flower motifs in close cloth stitch, outlined with a heavier gimp thread
  const flower = (x: number, y: number, r: number) => {
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + p.j(0.05), pe = circle(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.42, r * 0.26, a)
      p.lay(pe, css(cream, 1, -2), { m: M.thread, h: 0.8, hb: 0.3 })
      p.clip(pe, () => { for (let k = -r; k < r; k += 0.5) p.line(seg(x - r, y + k, x + r, y + k), css(cream, 0.4, -12), 0.12) })
      p.line(pe, css(cream, 1, 4), 0.55, { m: M.thread, hb: 0.6, h: 1 })
    }
    p.lay(circle(x, y, r * 0.22), css(cream, 1, -4), { h: 1, hb: 0.6, m: M.thread })
  }
  for (const [x, y, r] of [[50, 54, 14], [26, 38, 9], [74, 38, 9], [30, 72, 8], [70, 72, 8], [50, 24, 8]]) flower(x, y, r)
  // scallops and picots along the edge
  for (let i = 0; i < 6; i++) {
    const x0 = cx - 44 + i * (88 / 6) + 88 / 12, arc = new Path2D(); arc.ellipse(x0, cy + 14, 88 / 12, 7, 0, 0, Math.PI)
    p.line(arc, css(cream, 1, 3), 1.1, { m: M.thread, hb: 0.6, h: 1 })
    for (let k = 1; k < 4; k++) { const a = k / 4 * Math.PI; p.lay(circle(x0 + Math.cos(a) * 88 / 12, cy + 14 + Math.sin(a) * 7 + 1, 0.8), css(cream), { h: 0.8, m: M.thread }) }
  }
  // the cut threads where it was snipped from something larger
  for (let i = 0; i < 40; i++) { const a = Math.PI + p.r() * Math.PI, x0 = cx + Math.cos(a) * 44, y0 = cy + Math.sin(a) * 52, d = new Path2D(); d.moveTo(x0, y0); d.lineTo(x0 + Math.cos(a) * p.u(0.5, 2.5) + p.j(0.6), y0 + Math.sin(a) * p.u(0.5, 2.5)); p.line(d, css(cream, 0.9), 0.25, { h: 0.4 }) }
  p.brown = [0.86, 0.76, 0.58]
}

const seahorse: Paint = p => {
  p.lift = 1.2; p.kb = 3.2; p.round = 1.4; p.ks = 0.6
  const ochre: HSL = [32, 44, 50], spine = curve([[58, 30], [63, 44], [60, 62], [52, 80], [52, 96], [58, 108], [62, 118], [58, 128], [50, 129], [46, 122], [51, 116]], 90)
  const n = spine.length, wl = (t: number) => t < 0.42 ? lerp(6, 11.5, Math.sin(t / 0.42 * Math.PI * 0.8)) : lerp(9, 0.8, Math.pow((t - 0.42) / 0.58, 0.7)), wr = (t: number) => t < 0.42 ? lerp(6, 8.5, t / 0.42) : lerp(8, 0.8, Math.pow((t - 0.42) / 0.58, 0.7))
  const L: Pt[] = [], R: Pt[] = []
  for (let i = 0; i < n; i++) {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, t = i / (n - 1)
    L.push([spine[i][0] - nx * wl(t), spine[i][1] - ny * wl(t)]); R.push([spine[i][0] + nx * wr(t), spine[i][1] + ny * wr(t)])
  }
  // dorsal fin, fine and see-through, behind the body
  for (let k = 0; k < 16; k++) { const i = 30 + k, d = new Path2D(); d.moveTo(R[i][0], R[i][1]); d.lineTo(R[i][0] + 6 - k * 0.1, R[i][1] - 3 + k * 0.2); p.line(d, css([36, 40, 62], 0.55), 0.3, { h: 0.2 }) }
  const body = poly([...L, ...R.reverse()], true, true); R.reverse()
  p.lay(body, css(ochre), { m: M.horn, hb: 0.95, h: 0.4, edge: 0.6 })
  // bony rings, each with a knob on the back and the belly
  for (let i = 2; i < n - 2; i += 2) {
    const d = seg(L[i][0], L[i][1], R[i][0], R[i][1]), t = i / n
    p.line(d, css(ochre, 0.55, -22), 0.35, { h: 0 }); p.press(d, 0.7, 0.45)
    p.line(seg(L[i + 1][0], L[i + 1][1], R[i + 1][0], R[i + 1][1]), css(ochre, 0.3, 14), 0.4)
    if (t < 0.85) for (const q of [L[i], R[i]]) p.lay(circle(q[0], q[1], 0.9 - t * 0.6), css(ochre, 1, -6), { h: 0.8, hb: 0.3, m: M.horn })
  }
  p.c.save(); p.c.clip(body); for (let i = 0; i < 260; i++) { p.c.fillStyle = css([30 + p.j(8), 40, p.r() < 0.5 ? 30 : 70], p.u(0.1, 0.3)); p.c.beginPath(); p.c.arc(p.u(35, 75), p.u(20, 130), p.u(0.2, 0.9), 0, TAU); p.c.fill() } p.c.restore()
  // the head: snout, coronet, eye
  const head = circle(55, 25, 8.5, 7, -0.3), snout = taper(curve([[50, 26], [41, 28], [33, 31]], 10), 4.6, 2.8)
  p.lay(snout, css(ochre, 1, -3), { m: M.horn, hb: 0.6, h: 0.4, edge: 0.6 })
  p.lay(circle(33.2, 31.2, 1.6, 1.8), css(ochre, 1, -14), { hb: 0.5, m: M.horn })
  p.lay(head, css(ochre, 1, 2), { m: M.horn, hb: 1, h: 0.4, edge: 0.6 })
  for (const [x, y, r] of [[56, 16.5, 1.6], [60, 17.5, 1.3], [52, 17.5, 1.2], [63, 22, 1.1]]) p.lay(circle(x, y, r), css(ochre, 1, -4), { h: 0.9, hb: 0.4, m: M.horn })
  p.lay(circle(52, 24, 1.6), css([30, 30, 18]), { h: 0.9, m: M.waxy }); p.lay(circle(51.5, 23.5, 0.5), 'rgba(255,240,210,.6)')
  for (let i = 0; i < 6; i++) p.line(seg(55 + i * 0.9, 27, 57 + i * 1.2, 33), css(ochre, 0.4, -16), 0.25, { h: 0.3 })
}

const shell: Paint = p => {
  p.lift = 1.5; p.kb = 3.6; p.round = 1.8; p.ks = 0.6
  const hx = 50, hy = 114, R = 60, N = 17, base: HSL = [24, 52, 74], band: HSL = [12, 56, 56]
  const ang = (t: number) => (-150 + t * 120) * Math.PI / 180
  const out: Pt[] = [[hx, hy]]
  for (let i = 0; i <= N * 8; i++) { const t = i / (N * 8), bump = 1 + 0.022 * Math.cos(t * N * TAU), r = R * bump * (0.92 + 0.08 * Math.sin(t * Math.PI)); out.push([hx + Math.cos(ang(t)) * r, hy + Math.sin(ang(t)) * r * 0.95]) }
  const fan = poly(out, true, true)
  // the ears at the hinge
  p.lay(poly([[hx - 18, hy - 12], [hx - 2, hy - 13], [hx, hy + 2], [hx - 15, hy - 2]]), css(base, 1, -4), { m: M.horn, hb: 0.4, h: 0.4, edge: 0.5 })
  p.lay(poly([[hx + 18, hy - 12], [hx + 2, hy - 13], [hx, hy + 2], [hx + 15, hy - 2]]), css(base, 1, -6), { m: M.horn, hb: 0.4, h: 0.4, edge: 0.5 })
  const g = p.c.createRadialGradient(hx, hy, 4, hx, hy, R); g.addColorStop(0, css([30, 40, 82])); g.addColorStop(0.5, css(base)); g.addColorStop(1, css([18, 50, 64]))
  p.lay(fan, g, { m: M.horn, hb: 0.6, h: 0.3, edge: 0.5 })
  p.clip(fan, () => {
    // growth bands, coloured and ridged
    for (let k = 0; k < 26; k++) { const r = 8 + k * 2.1 + p.j(0.5), arc = new Path2D(); arc.ellipse(hx, hy, r, r * 0.95, 0, -Math.PI, 0); if (k % 5 === 2 || k % 7 === 0) p.line(arc, css(band, 0.35, p.j(6)), p.u(0.8, 1.8)); p.line(arc, css(base, 0.35, -18), 0.18, { h: 0.6 }) }
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N, a = ang(t), d = taper([[hx, hy], [hx + Math.cos(a) * R * 1.05, hy + Math.sin(a) * R]], 0.6, 5.4)
      p.lay(d, null, { hb: 0.7 })
      const lit = Math.cos(a + 2.2)
      p.line(seg(hx, hy, hx + Math.cos(a) * R, hy + Math.sin(a) * R), lit > 0 ? 'rgba(255,248,236,.25)' : 'rgba(90,40,20,.15)', 1.4)
    }
  })
}

const coin: Paint = p => {
  p.lift = 1.1; p.kb = 2.4; p.ks = 1.1; p.round = 0.6
  const cx = 50, cy = 70, r = 34, bronze: HSL = [28, 46, 36]
  const disc = circle(cx, cy, r)
  const g = p.c.createRadialGradient(cx - 10, cy - 12, 2, cx, cy, r); g.addColorStop(0, css(bronze, 1, 12)); g.addColorStop(1, css(bronze, 1, -6))
  p.lay(disc, g, { m: M.metal, hb: 0.5, h: 0.3 })
  // raised rim and beading
  const ring = circle(cx, cy, r - 0.3); ring.ellipse(cx, cy, r - 3.2, r - 3.2, 0, 0, TAU, true)
  p.lay(ring, null, { h: 0.9 })
  for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; p.lay(circle(cx + Math.cos(a) * (r - 4.6), cy + Math.sin(a) * (r - 4.6), 0.55), null, { h: 0.7 }) }
  ringText(p, "REGNO D'ITALIA", cx, cy, r - 9, 5, 2.4)
  emboss(p, '10', cx, cy + 6, 22, { font: 'didone', h: 0.9 })
  emboss(p, 'CENT.', cx, cy + 15, 5.4)
  emboss(p, '1926', cx, cy + 25, 4.6)
  // a wreath of wheat ears
  for (const sd of [-1, 1]) for (let k = 0; k < 9; k++) { const a = Math.PI / 2 + sd * (0.5 + k * 0.17), x = cx + Math.cos(a) * (r - 11), y = cy + Math.sin(a) * (r - 11) - 4; p.lay(circle(x, y, 1.8, 0.9, a + sd * 1.2), null, { h: 0.8 }); p.c.fillStyle = 'rgba(255,230,190,.12)'; p.c.fill(circle(x, y, 1.8, 0.9, a + sd * 1.2)) }
  // a century in pockets: dark in the hollows, brown and green patina, rubbed bright on the high points
  patina(p, disc, cx - r, cy - r, 2 * r, 2 * r, [[24, 40, 18], [30, 30, 14], [150, 30, 34], [20, 50, 26]], 240)
  for (let i = 0; i < 40; i++) { const a = p.u(0, TAU), d = p.u(0, r - 2); p.line(seg(cx + Math.cos(a) * d, cy + Math.sin(a) * d, cx + Math.cos(a) * d + p.j(5), cy + Math.sin(a) * d + p.j(5)), 'rgba(255,230,200,.18)', 0.12, { h: 0 }) }
  for (let i = 0; i < 6; i++) { const a = p.u(0, TAU), d = p.u(5, r - 5); p.press(circle(cx + Math.cos(a) * d, cy + Math.sin(a) * d, p.u(0.4, 1.1)), 0.8) }
  p.brown = [0.7, 0.72, 0.62]
}

const wing: Paint = p => {
  p.lift = 0.5; p.ks = 0.4
  const cream: HSL = [50, 66, 80], black: HSL = [28, 18, 11]
  const R: Pt = [68, 102]
  // forewing and hindwing of a swallowtail, the hindwing with its tail
  const outerF: Pt[] = curve([[10, 16], [40, 20], [64, 38], [80, 60], [86, 84]], 30)
  const fore = poly([R, [50, 76], [30, 46], [14, 24], ...outerF, [80, 96]], true, true)
  const outerH: Pt[] = curve([[86, 110], [87, 124], [80, 131], [70, 130], [56, 128], [46, 122]], 30)
  const hind = poly([[70, 96], [82, 100], ...outerH.slice(0, 14), [82, 136], [80, 142], [76, 141], [76, 133], ...outerH.slice(14), [44, 112], [56, 104]], true, true)
  for (const [shape, outer, bars] of [[hind, outerH, 0], [fore, outerF, 1]] as [Path2D, Pt[], number][]) {
    p.lay(shape, css(cream), { m: M.silk, h: 0.25, edge: 0.4 })
    p.clip(shape, () => {
      // scales: a fine dust of tiles in two tones
      for (let i = 0; i < 2400; i++) { const x = p.u(10, 92), y = p.u(10, 144); p.c.fillStyle = css(cream, p.u(0.15, 0.45), p.j(14)); p.c.fillRect(x, y, 0.55, 0.4) }
      // the tiger bars across the forewing
      if (bars) for (const [t, wd] of [[0.18, 5], [0.38, 4], [0.6, 6]] as [number, number][]) { const a2 = outer[Math.floor(t * (outer.length - 1))]; p.line(poly(curve([[lerp(13, 68, t * 0.9), lerp(22, 100, t * 0.9)], [lerp(a2[0], 50, 0.4), lerp(a2[1], 60, 0.4)], [a2[0] + 2, a2[1] - 2]], 10), false), css(black, 0.92), wd, { h: 0.1 }) }
      // the dark margin, with a row of pale crescents in it
      p.line(poly(outer, false), css(black, 0.95), 13, { h: 0.1 })
      for (let i = 2; i < outer.length - 2; i += 4) { const [ox, oy] = outer[i]; const dx = R[0] - ox, dy = R[1] - oy, l = Math.hypot(dx, dy); p.lay(circle(ox + dx / l * 3.6, oy + dy / l * 3.6, 1.8, 1.1, Math.atan2(dy, dx) + Math.PI / 2), css(bars ? cream : [212, 60, 62], 0.9)) }
      // veins from the root to the margin
      for (let i = 0; i < outer.length; i += 4) { const e = outer[i]; p.line(poly(curve([R, [lerp(R[0], e[0], 0.5) + p.j(2), lerp(R[1], e[1], 0.5) + p.j(2)], e], 14), false), css(black, 0.85), 0.55, { h: 0.5 }) }
      if (!bars) { p.lay(circle(52, 122, 3.2, 2.6), css([18, 80, 52], 0.95)); p.lay(circle(52, 122, 1.4), css(black, 0.95)) }
      p.c.globalCompositeOperation = 'multiply'; const g = p.c.createRadialGradient(R[0], R[1], 0, R[0], R[1], 22); g.addColorStop(0, 'rgba(40,30,20,.75)'); g.addColorStop(1, 'rgba(40,30,20,0)'); p.c.fillStyle = g; p.c.fillRect(0, 0, 100, 145); p.c.globalCompositeOperation = 'source-over'
    })
  }
  // worn spots where the scales have rubbed off and the membrane shows
  for (let i = 0; i < 5; i++) { p.c.save(); p.c.clip(fore); p.c.fillStyle = 'rgba(200,190,160,.4)'; p.c.fill(circle(p.u(28, 66), p.u(36, 86), p.u(1, 3), p.u(0.8, 2), p.r())); p.c.restore() }
  for (let i = 0; i < 3; i++) p.hole(circle(p.u(20, 60), p.u(20, 44), p.u(0.4, 1)))
  void noise2
}

const teatag: Paint = p => {
  p.lift = 0.6; p.ks = 0.6
  // the string, from where the bag was torn away
  p.line(poly(curve([[52, 58], [46, 76], [60, 96], [44, 112], [56, 138]], 50), false), css([40, 30, 82]), 0.65, { m: M.thread, h: 0.5, sh: 0.4, sha: 0.3 })
  p.tf(51, 40, -7, 1, () => {
    const w = 40, h = 34, x = -w / 2, y = -h / 2
    const card = sheet(p, x, y, w, h, { col: '#efe7d1', m: M.card, thick: 0.7, r: 0.6, edge: 0.5 })
    plate(p, card, rect(x, y, w, 9), 'rgba(30,70,60,.85)', 0.4, -0.3)
    text(p, 'TÈ NERO', 0, y + 6.6, 5, { font: 'sans', col: '#efe7d1', blend: 'source-over', weight: 600, ls: 0.6, a: 0.95 })
    text(p, 'Ceylon', 0, y + 18, 7, { font: 'script', col: '#1e3a32', press: 0.3 })
    text(p, 'tre minuti', 0, y + 25, 3.4, { font: 'serif', italic: true, col: '#1e3a32' })
    // the tea crept up from the bag
    p.c.save(); p.c.clip(card); p.c.globalCompositeOperation = 'multiply'; const g = p.c.createLinearGradient(0, y + h, 0, y + h - 14); g.addColorStop(0, 'rgba(150,96,40,.55)'); g.addColorStop(0.85, 'rgba(150,96,40,.25)'); g.addColorStop(1, 'rgba(150,96,40,0)'); p.c.fillStyle = g; p.c.fillRect(x, y + h - 14, w, 14); p.c.restore()
    // the staple
    const st = rect(-3.5, y + h - 6, 7, 1.1, 0.5)
    p.lay(st, css([210, 8, 62]), { m: M.metal, hb: 0.6, h: 0.6, sh: 0.25, sha: 0.4 })
    age(p, card, x, y, w, h, 0.5)
  })
}

const matchbook: Paint = p => {
  p.lift = 1.1; p.ks = 0.8; p.kb = 1.6
  p.tf(50, 70, 6, 1, () => {
    const w = 52, h = 96, x = -w / 2, y = -h / 2
    // the cover, with the flap tucked in front at the bottom
    const card = sheet(p, x, y, w, h, { col: '#b4262a', m: M.card, thick: 0.8, r: 1.2, edge: 0.5 })
    plate(p, card, rect(x + 4, y + 6, w - 8, 54, 1), 'rgba(242,226,190,.95)', 0, 0)
    rule(p, rect(x + 5.5, y + 7.5, w - 11, 51, 0.8), '#b4262a', 0.5)
    text(p, 'CAFFÈ', 0, y + 22, 6, { font: 'caps', col: '#1e1a18', weight: 600, ls: 1, press: 0.4 })
    text(p, 'della Posta', 0, y + 32, 9, { font: 'script', col: '#b4262a', press: 0.35 })
    // a steaming cup, printed in gold, a hair out of register
    plate(p, card, rect(-7, y + 39, 14, 9, 2), 'rgba(196,150,60,.95)', 0.6, 0.4)
    plate(p, card, circle(9, y + 43, 3, 2.6), 'rgba(196,150,60,.95)', 0.6, 0.4)
    text(p, 'TORINO', 0, y + 55, 4, { font: 'sans', col: '#1e1a18', ls: 1.2 })
    const flap = rect(x, y + h - 22, w, 22, 1)
    p.lay(flap, '#a82024', { m: M.card, h: 1, sh: 0.8, sha: 0.4, edge: 0.6 })
    // the striker: gritty, scored by matches
    const strip = rect(x + 3, y + h - 34, w - 6, 8)
    p.lay(strip, '#4a3226', { m: M.chalk, h: 0.6 })
    p.clip(strip, () => { for (let i = 0; i < 300; i++) { p.c.fillStyle = `rgba(${p.r() < 0.5 ? '20,10,6' : '140,110,90'},${p.u(0.3, 0.8)})`; p.c.fillRect(x + 3 + p.r() * (w - 6), y + h - 34 + p.r() * 8, 0.35, 0.35) }; for (let i = 0; i < 8; i++) { const xx = x + p.u(6, w - 6); p.c.strokeStyle = 'rgba(200,190,170,.5)'; p.c.lineWidth = 0.4; p.c.beginPath(); p.c.moveTo(xx, y + h - 33); p.c.lineTo(xx + p.u(-2, 4), y + h - 27); p.c.stroke() } })
    p.lay(rect(-3, y + h - 15, 6, 1.1, 0.5), css([210, 8, 62]), { m: M.metal, hb: 0.6, h: 0.6, sh: 0.25 })
    text(p, 'chiudere prima di accendere', 0, y + h - 6, 2.8, { font: 'serif', italic: true, col: '#f2e2be', blend: 'source-over', a: 0.75 })
    wear(p, card, x, y, w, h, 60, 'rgba(230,200,180,')
    crease(p, card, x, y + h - 22, x + w, y + h - 22, 0.6)
  })
}

/** pencil shading: parallel strokes clipped to a shape, a little graphite shine */
function hatch(p: Painter, shape: Path2D, ang: number, gap: number, a: number) {
  const ux = Math.cos(ang), uy = Math.sin(ang)
  p.clip(shape, () => { for (let k = -160; k < 160; k += gap * p.u(0.8, 1.2)) p.line(seg(50 + ux * -90 - uy * k, 70 + uy * -90 + ux * k, 50 + ux * 90 - uy * k, 70 + uy * 90 + ux * k), `rgba(52,50,48,${Math.min(0.95, a * 1.5 * p.u(0.6, 1))})`, 0.28, { m: [0.25, 0.4, 0.2] }) })
}
const sketch: Paint = p => {
  p.lift = 0.45; p.ks = 0.5
  p.tf(50, 70, 4, 1, () => {
    const w = 86, h = 112, x = -w / 2, y = -h / 2
    const card = sheet(p, x, y, w, h, { col: '#ece4cc', thick: 0.4, edge: 0.5, torn: 'l', amp: 0.9 })
    // a bell tower over the roofs, as drawn from a window
    p.c.save(); p.c.translate(-50, -70)
    const tower = rect(46, 26, 13, 58), roof = poly([[44.5, 26], [52.5, 12], [60.5, 26]]), houses = poly([[18, 84], [18, 66], [30, 58], [42, 66], [42, 76], [62, 76], [62, 64], [72, 58], [84, 64], [84, 84]]), hills = poly(curve([[10, 70], [26, 54], [44, 60], [66, 50], [92, 62], [92, 72], [10, 72]], 30))
    hatch(p, hills, -0.5, 1.6, 0.25)
    hatch(p, tower, 0.95, 1.2, 0.5); hatch(p, poly([[53, 26], [59, 26], [59, 84], [53, 84]]), -0.6, 0.9, 0.55)
    hatch(p, roof, 0.4, 0.8, 0.7); hatch(p, houses, 1.1, 1.3, 0.38)
    for (const s of [tower, roof, houses]) for (let k = 0; k < 2; k++) { p.c.save(); p.c.translate(p.j(0.3), p.j(0.3)); p.line(s, 'rgba(48,46,44,.6)', 0.3, { m: [0.3, 0.4, 0.2], h: 0.1 }); p.c.restore() }
    for (const [wx, wy] of [[49, 32], [55, 32], [49, 46], [24, 70], [34, 70], [68, 68], [76, 68]]) p.lay(rect(wx, wy, 2.4, 4), 'rgba(40,38,36,.7)')
    for (let i = 0; i < 9; i++) p.line(poly(curve([[p.u(18, 84), 92 + i * 2], [p.u(18, 84), 93 + i * 2], [p.u(18, 84), 92 + i * 2]], 6), false), 'rgba(60,58,56,.25)', 0.25)
    // birds
    for (const [bx, by] of [[30, 30], [36, 26], [70, 34]]) p.line(poly([[bx - 2, by], [bx, by + 1], [bx + 2, by - 0.4]], false), 'rgba(50,48,46,.7)', 0.3)
    p.c.restore()
    pencil(p, 'Siena, dalla finestra', x + w - 6, y + h - 6, 4.6, -2, 'right')
    // a smudge where the hand rested
    p.c.save(); p.c.clip(card); const g = p.c.createRadialGradient(x + 20, y + h - 18, 1, x + 20, y + h - 18, 14); g.addColorStop(0, 'rgba(80,78,76,.14)'); g.addColorStop(1, 'rgba(80,78,76,0)'); p.c.fillStyle = g; p.c.fillRect(x, y + h - 34, 36, 34); p.c.restore()
    age(p, card, x, y, w, h, 0.6)
  })
}

const silhouette: Paint = p => {
  p.lift = 0.6; p.ks = 0.8
  p.tf(50, 70, -3, 1, () => {
    const w = 76, h = 100, x = -w / 2, y = -h / 2
    const card = sheet(p, x, y, w, h, { col: '#e8dcc0', m: M.card, thick: 1, r: 1, edge: 0.6 })
    // a bevelled oval window in the mount
    const oval = circle(0, -4, 26, 36)
    p.lay(oval, '#f0e8d4', { m: M.paper })
    p.press(oval, 0.4); const bev = circle(0, -4, 27.5, 37.5); bev.ellipse(0, -4, 26, 36, 0, 0, TAU, true); p.lay(bev, '#d8cba8', { h: 0.5 })
    // the cut black paper profile, glued down
    const pts: Pt[] = [[12, 30], [11, 22], [14, 14], [16, 4], [20, -8], [16, -20], [8, -28], [0, -30], [-8, -26], [-12, -20], [-14, -14], [-13, -11], [-17, -6], [-15, -4], [-14, -2], [-16, 0], [-14, 2], [-14, 6], [-12, 8], [-8, 9], [-7, 14], [-8, 22], [-14, 30]]
    const prof = poly(pts.map(([px, py]) => [px * 0.95, py - 2] as Pt), true, true)
    p.lay(prof, '#151313', { m: [0.12, 0.3, 0.3], h: 0.5, sh: 0.3, sha: 0.4 })
    p.lay(circle(12, -22, 7, 6), '#151313', { m: [0.12, 0.3, 0.3], h: 0.5 })
    p.c.save(); p.c.clip(oval); p.line(prof, 'rgba(255,255,255,.08)', 0.35); p.c.restore()
    text(p, 'Nonna Ida, 1902', 0, y + h - 9, 5, { font: 'hand', col: '#4a463e', a: 0.7 })
    rule(p, rect(x + 3, y + 3, w - 6, h - 6), '#8a6a3a', 0.25, 0.5, 0.3)
    age(p, card, x, y, w, h, 0.8)
  })
}

const tag: Paint = p => {
  p.lift = 0.6; p.ks = 0.6
  p.line(poly(curve([[50, 14], [40, 4], [30, 10], [36, 20], [50, 15], [64, 6], [76, 2]], 40), false), css([38, 30, 66]), 0.9, { m: M.thread, h: 0.6, hb: 0.2, sh: 0.5, sha: 0.35 })
  p.tf(50, 74, 0, 1, () => {
    const w = 52, h = 112, x = -w / 2, y = -h / 2 + 4, k = 9
    const card = sheet(p, x, y, w, h, { col: '#cfb489', m: M.card, thick: 0.8, cut: k, edge: 0.6 })
    // the reinforced eyelet
    const ring = circle(0, y + 9, 5.6); p.lay(ring, '#d9c194', { m: M.card, h: 1, sh: 0.4, sha: 0.3 })
    p.hole(circle(0, y + 9, 2.2))
    for (let i = 0; i < 6; i++) p.line(seg(x + 6, y + 30 + i * 9, x + w - 6, y + 30 + i * 9), 'rgba(90,70,40,.45)', 0.25)
    pen(p, 'Sig.ra G. Rossi', x + 7, y + 28, 6, -1, '#1e2440', 'left')
    pen(p, 'Pensione Bencistà', x + 7, y + 37, 5, -1, '#1e2440', 'left')
    pen(p, 'Fiesole, Firenze', x + 7, y + 46, 5.5, -1, '#1e2440', 'left')
    rubber(p, 4, y + 80, 12, 'FERROVIE * BAGAGLI *', 'FIRENZE', '120,40,40', 12, 0.5)
    crease(p, card, x, y + 64, x + w, y + 60, 0.9)
    age(p, card, x, y, w, h, 1)
  })
}

export const OBJECTS: Record<string, Paint> = { key, ribbon, thread, lace, seahorse, shell, coin, wing, teatag, matchbook, sketch, silhouette, tag }
export { patina, band, fray, circle }
