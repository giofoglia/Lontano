// Loose leaves.
import { M, TAU, circle, lerp, place, poly } from './engine'
import type { Painter, Pt } from './engine'
import { blade, css, curve, petal, rough, stem } from './brushes'
import type { HSL } from './brushes'
import type { Paint } from './flora'
import { leaflet } from './flora'

/** a pointed, toothed lobe from the leaf base */
const lobe = (P: (x: number, y: number) => Pt, L: number, w: number): Pt[] =>
  [[0, 0], [w * 0.22, L * 0.2], [w * 0.5, L * 0.36], [w * 0.42, L * 0.44], [w * 1.0, L * 0.56], [w * 0.62, L * 0.66], [w * 0.8, L * 0.74], [w * 0.36, L * 0.84], [w * 0.4, L * 0.9], [0, L],
    [-w * 0.4, L * 0.9], [-w * 0.36, L * 0.84], [-w * 0.8, L * 0.74], [-w * 0.62, L * 0.66], [-w * 1.0, L * 0.56], [-w * 0.42, L * 0.44], [-w * 0.5, L * 0.36], [-w * 0.22, L * 0.2]].map(([x, y]) => P(x, y))

const maple: Paint = p => {
  p.lift = 0.5
  const bx = 49, by = 88, tilt = -7
  const lobes = [[0, 66, 15], [-47, 55, 13], [50, 52, 12.5], [-98, 34, 9], [104, 31, 8.5]]
  const path = new Path2D(), ribs: { pts: Pt[]; w: number }[] = []
  for (const [a, L, w] of lobes) {
    const P = place(bx, by, tilt + a + p.j(3)), pts = rough(p, lobe(P, L * p.u(0.94, 1.04), w), 0.7, 2)
    pts[0] = [bx, by]; path.addPath(poly(pts))
    ribs.push({ pts: curve([P(0, 0), P(p.j(1.5), L * 0.5), P(0, L * 0.97)], 14), w: L / 60 })
  }
  stem(p, [[bx, by], [bx + 3, by + 14], [bx + 1, by + 30], [bx + 6, by + 44]], 1.0, 1.5, [14, 50, 30])
  const base: HSL = [22, 78, 46]
  blade(p, path, { col: base, col2: [8, 74, 40], from: [bx, by], to: [bx - 8, by - 62], ribs, vein: [36, 60, 62], side: { n: 9, len: 13, ang: 44 }, holes: 2, edge: 0.9,
    spots: [{ c: [44, 90, 54], n: 12, r: 0.22, a: 0.75 }, { c: [354, 70, 32], n: 9, r: 0.2, a: 0.7 }, { c: [28, 60, 22], n: 14, r: 0.045, a: 0.8 }, { c: [80, 50, 40], n: 3, r: 0.14, a: 0.4 }] })
}


/** outline from a width profile along an axis: left and right margins wander independently */
function outline(p: Painter, P: (x: number, y: number) => Pt, L: number, wl: (t: number) => number, wr: (t: number) => number, n = 60): Pt[] {
  const l: Pt[] = [], r: Pt[] = []
  for (let i = 0; i <= n; i++) { const t = i / n; l.push(P(-wl(t) * (1 + p.j(0.015)), t * L)); r.push(P(wr(t) * (1 + p.j(0.015)), t * L)) }
  return [...r, ...l.reverse()]
}

const fern: Paint = p => {
  p.lift = 0.45; p.ks = 0.35
  const rach = curve([[56, 137], [52, 104], [50, 66], [54, 30], [62, 6]], 60)
  const N = 15
  for (let i = 0; i < N; i++) {
    const t = 0.12 + (i / N) * 0.86, k = Math.min(rach.length - 2, Math.floor(t * rach.length)), [x, y] = rach[k], [x2, y2] = rach[k + 1]
    const ang = Math.atan2(x2 - x, -(y2 - y)) * 180 / Math.PI, env = Math.sin(Math.PI * Math.pow(1 - t, 0.75)) * 0.85 + 0.15
    for (const side of [-1, 1]) {
      const off = side > 0 ? 0 : 1.6, L = (26 * env + 3) * p.u(0.92, 1.05), dry = t < 0.25 ? p.u(0.3, 0.9) : p.u(0, 0.25)
      const col: HSL = [lerp(96, 46, dry), lerp(34, 40, dry), lerp(30, 36, dry)]
      // each pinna is a row of rounded pinnules
      const a = ang + side * (68 - t * 22) + p.j(4), P = place(x, y - off, a)
      const nP = Math.max(2, Math.round(L / 3.6))
      for (let j = nP - 1; j >= 0; j--) {
        const u = j / nP, [px, py] = P(0, L * u + 1), s = (1 - u * 0.7) * (L / 26)
        for (const sd of [-1, 1]) petal(p, px, py, 6 * s + 1.2, 1.7 * s + 0.45, a + sd * 58 + p.j(6), { col: [col[0] + p.j(4), col[1], col[2] + p.j(3)], tip: [col[0] - 6, col[1], col[2] + 4], k: 0.95, veins: 3, va: 0.25, a: 1, blend: 'source-over', h: 0.3, edge: 0.9, wob: 0.12 })
      }
      petal(p, ...P(0, L * 0.98), 3, 1.2, a, { col, k: 1, veins: 2, a: 1, blend: 'source-over', h: 0.3, edge: 0.9 })
      p.line(poly(curve([P(0, 0), P(p.j(0.6), L * 0.5), P(0, L)], 8), false), css(col, 0.9, -8), 0.35, { h: 0.5, m: M.leaf })
    }
  }
  stem(p, [[56, 137], [52, 104], [50, 66], [54, 30], [62, 6]], 1.4, 0.3, [40, 34, 30])
}

const ginkgo: Paint = p => {
  p.lift = 0.5; p.ks = 0.4
  const bx = 48, by = 100, R = 52, pts: Pt[] = []
  const notch = p.u(-6, 6)
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, a = lerp(-128, -36, t) + p.j(0.4), rad = R * (1 - 0.22 * Math.exp(-((t - 0.5 - notch / 200) ** 2) / 0.0012)) * (0.97 + 0.03 * Math.sin(t * 37)) * (1 + p.j(0.012))
    pts.push([bx + Math.cos(a * Math.PI / 180) * rad * (t < 0.5 ? 1.02 : 0.96), by + Math.sin(a * Math.PI / 180) * rad * 0.88])
  }
  // the two straight sides of the wedge, down to the stalk
  const e0 = pts[0], e1 = pts[pts.length - 1]
  for (let i = 1; i <= 8; i++) pts.push([lerp(e1[0], bx, i / 8) + p.j(0.2), lerp(e1[1], by, i / 8)])
  for (let i = 7; i >= 1; i--) pts.push([lerp(e0[0], bx, i / 8) + p.j(0.2), lerp(e0[1], by, i / 8)])
  stem(p, [[bx, by - 3], [bx + 2, by + 12], [bx - 1, by + 24], [bx + 4, by + 34]], 1.1, 1.3, [50, 46, 40])
  const ribs: { pts: Pt[]; w: number }[] = []
  for (let i = 0; i < 46; i++) { const t = i / 45, a = (lerp(-126, -38, t) + p.j(0.6)) * Math.PI / 180; ribs.push({ pts: curve([[bx, by], [bx + Math.cos(a) * R * 0.3, by + Math.sin(a) * R * 0.25], [bx + Math.cos(a) * R * 0.98, by + Math.sin(a) * R * 0.86]], 10), w: 0.16 }) }
  blade(p, poly(pts, true, false), { col: [48, 82, 56], col2: [40, 76, 46], from: [bx, by], to: [bx, by - 40], ribs, vein: [46, 60, 70], edge: 1, smoothNet: true,
    spots: [{ c: [34, 70, 38], n: 7, r: 0.18, a: 0.55 }, { c: [62, 50, 50], n: 4, r: 0.22, a: 0.35 }, { c: [28, 50, 24], n: 10, r: 0.03, a: 0.8 }] })
}

const oak: Paint = p => {
  p.lift = 0.5
  const P = place(48, 128, 8), L = 112, lobes = 5.2
  const env = (t: number) => Math.sin(Math.PI * Math.pow(t, 0.8)) * (0.75 + 0.25 * t) * 26 + 1.5
  const lob = (ph: number) => (t: number) => t < 0.06 ? 1 + t * 20 : env(t) * (0.3 + 0.7 * Math.pow(Math.abs(Math.sin(t * Math.PI * lobes + ph)), 0.45))
  const pts = outline(p, P, L, lob(0.25), lob(1.05), 90)
  stem(p, [P(0, -4), P(0.5, 6), P(0, 14)], 1.5, 1.3, [30, 40, 30])
  const ribs: { pts: Pt[]; w: number }[] = [{ pts: curve([P(0, 0), P(p.j(1), L * 0.5), P(0, L * 0.98)], 20), w: 1.1 }]
  for (const [side, ph] of [[-1, 0.25], [1, 1.05]] as [number, number][]) for (let k = 0; k < 6; k++) {
    const t = (k + 0.5 - ph / Math.PI) / lobes; if (t < 0.1 || t > 0.93) continue
    ribs.push({ pts: curve([P(0, t * L), P(side * env(t) * 0.5, t * L + 6), P(side * env(t) * 0.92, t * L + 9)], 8), w: 0.5 })
  }
  blade(p, poly(pts, true, true), { col: [36, 52, 40], col2: [24, 56, 30], from: P(0, 0), to: P(0, L), ribs, vein: [40, 40, 58], side: { n: 5, len: 7, ang: 50 }, edge: 1, holes: 1,
    spots: [{ c: [62, 40, 40], n: 5, r: 0.2, a: 0.45 }, { c: [20, 50, 22], n: 10, r: 0.1, a: 0.5 }, { c: [26, 40, 18], n: 20, r: 0.03, a: 0.85 }] })
}

const olive: Paint = p => {
  p.lift = 0.5; p.ks = 0.4
  const twig = curve([[30, 137], [40, 108], [48, 76], [56, 44], [66, 10]], 60)
  stem(p, [[30, 137], [40, 108], [48, 76], [56, 44], [66, 10]], 1.5, 0.5, [40, 18, 40])
  for (let i = 0; i < 13; i++) {
    const t = 0.08 + i * 0.07, k = Math.floor(t * (twig.length - 1)), [x, y] = twig[k], side = i % 2 ? 1 : -1
    const under = p.r() < 0.35, L = 26 * (1 - t * 0.45) * p.u(0.85, 1.1)
    const c: HSL = under ? [78, 10, 66] : [84, 18, 36 + p.j(4)]
    leaflet(p, x, y, L, 2.6 + p.u(0, 0.6), 16 + side * p.u(32, 58), c, { k: 0.95, veins: under ? 4 : 7 })
  }
  // two olives, waxy and wrinkled with drying
  for (const [x, y, r] of [[47, 86, 4.3], [53, 92, 3.9]]) {
    stem(p, [[x - 3, y - 6], [x - 1, y - 3], [x, y - r * 0.9]], 0.4, 0.4, [50, 20, 40])
    const o = circle(x, y, r * 0.78, r, 0.3)
    p.lay(o, css([300, 30, 16]), { m: M.waxy, hb: 0.9, h: 0.3, sh: 1.2 })
    p.clip(o, () => { for (let j = 0; j < 9; j++) p.line(poly(curve([[x + p.j(r), y - r], [x + p.j(r), y], [x + p.j(r), y + r]], 6), false), css([300, 20, 30], 0.4), 0.3, { h: 0.5 }) })
  }
}

const ivy: Paint = p => {
  p.lift = 0.55
  const leaf = (x: number, y: number, s: number, deg: number, c: HSL) => {
    const P = place(x, y, deg, s), pts: Pt[] = []
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * TAU, lob = Math.pow(Math.abs(Math.cos(a * 2.5)), 1.6), r = 13 + 13 * lob - 6 * Math.max(0, Math.cos(a)) * (1 - lob)
      pts.push(P(Math.sin(a) * r * 1.05 * (1 + p.j(0.02)), 11 - Math.cos(a) * r * 0.95))
    }
    const ribs = [0, -55, 55, -110, 110].map((a, i) => ({ pts: curve([P(0, 0), P(Math.sin(a * Math.PI / 180) * 12, 11 + Math.cos(a * Math.PI / 180) * 10)], 8), w: i ? 0.5 : 0.7 }))
    blade(p, poly(pts, true, true), { col: c, col2: [c[0] + 6, c[1], c[2] - 4], from: P(0, 0), to: P(0, 26), ribs, vein: [70, 24, 68], side: { n: 4, len: 5, ang: 40 }, m: M.waxy, edge: 0.7,
      spots: [{ c: [40, 40, 34], n: 3, r: 0.18, a: 0.35 }, { c: [10, 40, 30], n: 2, r: 0.2, a: 0.3 }] })
  }
  stem(p, [[78, 138], [70, 116], [60, 96], [50, 78], [40, 60]], 1.2, 0.7, [20, 26, 28])
  stem(p, [[60, 96], [70, 84], [72, 70]], 0.7, 0.5, [20, 26, 28])
  leaf(72, 70, 0.62, 12, [110, 30, 24])
  leaf(56, 90, 0.42, -60, [104, 26, 28])
  leaf(40, 58, 1.0, -8, [112, 32, 22])
}

export const LEAVES: Record<string, Paint> = { fern, ginkgo, maple, oak, olive, ivy }
