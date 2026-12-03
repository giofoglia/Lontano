// Loose leaves.
import { place, poly } from './engine'
import type { Pt } from './engine'
import { blade, curve, rough, stem } from './brushes'
import type { HSL } from './brushes'
import type { Paint } from './flora'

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

export const LEAVES: Record<string, Paint> = { maple }
