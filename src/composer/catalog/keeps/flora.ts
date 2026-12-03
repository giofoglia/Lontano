// Pressed flowers.
import { M, TAU, circle, lerp, place, poly } from './engine'
import type { Painter, Pt } from './engine'
import { blade, css, curve, foxing, petal, sheet, stem, text } from './brushes'
import type { HSL } from './brushes'

export type Paint = (p: Painter) => void

/** specks of pollen and sap left on the page around a flower */
export function pollen(p: Painter, x: number, y: number, r: number, n: number, c: HSL = [42, 70, 45]) {
  for (let i = 0; i < n; i++) {
    const a = p.u(0, TAU), d = r * Math.sqrt(p.r()) * 1.2
    p.c.fillStyle = css(c, p.u(0.12, 0.45), p.j(8)); p.c.beginPath(); p.c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, p.u(0.08, 0.26), 0, TAU); p.c.fill()
  }
}
/** a small simple leaf on a flower stem */
export function leaflet(p: Painter, x: number, y: number, len: number, wid: number, deg: number, c: HSL, o: { k?: number; veins?: number } = {}) {
  return petal(p, x, y, len, wid, deg, { col: c, tip: [c[0] - 6, c[1], c[2] + 4], k: o.k ?? 0.9, veins: o.veins ?? 11, va: 0.3, a: 1, blend: 'source-over', h: 0.34, edge: 0.8, crease: 0, wob: 0.07 })
}
/** a ring of stamens: filaments with a blob of anther each */
export function stamens(p: Painter, x: number, y: number, r0: number, r1: number, n: number, fil: HSL, anther: HSL) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + p.j(0.2), r = p.u(r0, r1), ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r, d = new Path2D()
    d.moveTo(x + Math.cos(a) * r0 * 0.3, y + Math.sin(a) * r0 * 0.3); d.quadraticCurveTo(x + Math.cos(a + 0.3) * r * 0.6, y + Math.sin(a + 0.3) * r * 0.6, ex, ey)
    p.line(d, css(fil, 0.8), 0.14, { h: 0.1 })
    p.lay(circle(ex, ey, p.u(0.28, 0.5), p.u(0.2, 0.34), a), css(anther, 1, p.j(8)), { h: 0.3, m: M.chalk, sh: 0.2 })
  }
}

const GREEN: HSL = [84, 26, 34], OLIVE: HSL = [72, 30, 36]

const poppy: Paint = p => {
  p.lift = 0.45
  const cx = 47, cy = 45
  stem(p, [[55, 134], [52, 110], [58, 86], [50, 62], [48, 48]], 1.5, 1.0, [78, 22, 36], { hair: true })
  // a bud on a side stalk
  stem(p, [[56, 100], [66, 92], [74, 80], [73, 70]], 0.9, 0.6, [78, 22, 36], { hair: true })
  petal(p, 73, 72, 9, 3.4, -14, { col: [80, 24, 38], tip: [70, 26, 30], k: 0.9, a: 1, blend: 'source-over', veins: 7, h: 0.5 })
  petal(p, 73.6, 66, 4, 1.6, -8, { col: [6, 70, 40], a: 0.95, veins: 4 })
  leaflet(p, 54, 112, 20, 3.4, -112, GREEN, { k: 0.8 }); leaflet(p, 56, 100, 15, 2.6, 66, OLIVE, { k: 0.8 })
  const red: HSL = [5, 74, 44], deep: HSL = [356, 70, 30], bl = { c: [300, 30, 9] as HSL, len: 0.34, rays: true }
  petal(p, cx, cy, 30, 20, 172, { col: deep, tip: [8, 70, 40], blotch: bl, veins: 26, crease: 3, wob: 0.16, k: 1.4, a: 0.9 })
  petal(p, cx, cy, 28, 21, -82, { col: red, tip: [10, 78, 48], blotch: bl, veins: 26, crease: 3, wob: 0.16, k: 1.4, a: 0.86 })
  petal(p, cx, cy, 29, 20, 84, { col: [2, 72, 42], tip: [12, 76, 50], blotch: bl, veins: 26, crease: 3, wob: 0.16, k: 1.4, a: 0.86 })
  petal(p, cx, cy + 1, 30, 22, 4, { col: red, tip: [14, 80, 52], blotch: bl, veins: 28, crease: 4, wob: 0.18, k: 1.4, a: 0.84 })
  stamens(p, cx, cy, 2.6, 6.2, 54, [280, 20, 14], [270, 14, 22])
  // seed capsule, seen from above: a ribbed disc
  p.lay(circle(cx, cy, 3.3), css([76, 26, 34]), { m: M.waxy, hb: 0.5, h: 0.4, sh: 0.6 })
  for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU, d = new Path2D(); d.moveTo(cx, cy); d.lineTo(cx + Math.cos(a) * 3.1, cy + Math.sin(a) * 3.1); p.line(d, css([60, 30, 16], 0.85), 0.34, { h: 0.5 }) }
  pollen(p, cx, cy, 13, 90, [280, 12, 22])
}

/** a heart-shaped leaf (notch at the stalk) with its ribs */
function heartLeaf(p: Painter, x: number, y: number, L: number, deg: number, c: HSL) {
  const P = place(x, y, deg), pts: Pt[] = [], k = L / 17
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, hx = 16 * Math.sin(a) ** 3, hy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); pts.push(P(hx * k * 0.55 * (1 + p.j(0.04)), (5 - hy) * k * 0.62 * (1 + p.j(0.03)))) }
  const ribs = [0, -34, 34, -66, 66].map((a, i) => ({ pts: curve([P(0, 0), P(Math.sin(a * Math.PI / 180) * L * 0.3, L * 0.3), P(Math.sin(a * Math.PI / 180) * L * (i ? 0.52 : 0.05), L * (i ? 0.62 - Math.abs(a) * 0.004 : 0.98))], 10), w: i ? 0.45 : 0.7 }))
  blade(p, poly(pts, true, true), { col: c, col2: [c[0] - 8, c[1], c[2] + 3], from: P(0, 0), to: P(0, L), ribs, side: { n: 6, len: 7 }, spots: [{ c: [44, 50, 34], n: 5, r: 0.2, a: 0.35 }], edge: 0.85 })
}

const violetFlower = (p: Painter, x: number, y: number, s: number, deg: number) => {
  const v: HSL = [266, 44, 36], v2: HSL = [274, 46, 44]
  for (const [a, l, w] of [[-34, 11, 5.4], [36, 11.5, 5.2]]) petal(p, x, y, l * s, w * s, deg + a, { col: v, tip: v2, veins: 12, k: 1.3 })
  for (const [a, l, w] of [[-108, 10, 5], [110, 10.4, 4.8]]) petal(p, x, y, l * s, w * s, deg + a, { col: [262, 40, 40], tip: v2, veins: 12, k: 1.3, blotch: { c: [270, 50, 16], len: 0.4, a: 0.5, rays: true } })
  petal(p, x, y, 12 * s, 6.2 * s, deg + 180, { col: [270, 42, 46], tip: [262, 44, 38], base: [50, 60, 86], veins: 14, k: 1.3, blotch: { c: [48, 50, 88], len: 0.3, a: 0.9 }, vein: [270, 60, 14], va: 0.5 })
  p.lay(circle(x, y, 0.9 * s), css([36, 80, 46]), { h: 0.4, m: M.chalk })
}
const violet: Paint = p => {
  p.lift = 0.4
  stem(p, [[50, 136], [47, 110], [52, 84], [43, 58], [33, 44]], 0.9, 0.5, [84, 20, 38])
  stem(p, [[52, 136], [58, 112], [66, 92], [68, 70], [62, 60]], 0.9, 0.5, [80, 22, 36])
  stem(p, [[49, 134], [40, 122], [30, 116]], 0.8, 0.5, [84, 20, 38]); stem(p, [[52, 134], [62, 126], [72, 122]], 0.8, 0.5, [84, 20, 38])
  heartLeaf(p, 30, 116, 22, -78, [88, 28, 32]); heartLeaf(p, 72, 122, 19, 82, [80, 30, 34]); heartLeaf(p, 50, 118, 15, -8, [92, 24, 30])
  violetFlower(p, 33, 43, 1.25, -26); violetFlower(p, 62, 59, 1.05, 24)
  pollen(p, 34, 44, 7, 30); pollen(p, 62, 60, 6, 22)
}

const pansy: Paint = p => {
  p.lift = 0.4
  const cx = 49, cy = 50
  stem(p, [[53, 136], [50, 114], [54, 96], [50, 72], [49, 56]], 1.4, 0.9, [84, 24, 36])
  leaflet(p, 52, 120, 22, 4.6, -108, GREEN); leaflet(p, 53, 104, 18, 4, 58, OLIVE); leaflet(p, 51, 96, 13, 3, -40, [92, 24, 30])
  const up: HSL = [272, 48, 24], ye: HSL = [46, 82, 58], bl = { c: [278, 50, 13] as HSL, len: 0.62, a: 0.95, rays: true }
  petal(p, cx, cy, 27, 15, -36, { col: up, tip: [280, 44, 32], veins: 20, crease: 2, k: 1.5, wob: 0.12 })
  petal(p, cx, cy, 27, 15.5, 34, { col: [268, 50, 22], tip: [276, 44, 30], veins: 20, crease: 2, k: 1.5, wob: 0.12 })
  petal(p, cx, cy + 1, 23, 13.5, -106, { col: ye, tip: [50, 78, 66], blotch: bl, veins: 18, k: 1.4, crease: 2, a: 0.92, vein: [30, 60, 30] })
  petal(p, cx, cy + 1, 23, 13.5, 104, { col: [44, 84, 56], tip: [50, 78, 66], blotch: bl, veins: 18, k: 1.4, crease: 2, a: 0.92, vein: [30, 60, 30] })
  petal(p, cx, cy + 2, 25, 17, 178, { col: [48, 86, 60], tip: [52, 80, 70], blotch: { ...bl, len: 0.55 }, veins: 22, k: 1.5, crease: 3, a: 0.92, vein: [30, 60, 30] })
  p.lay(circle(cx, cy + 1.6, 1.5, 1.1), css([32, 90, 50]), { h: 0.5, m: M.chalk }); p.lay(poly([[cx - 1.3, cy + 2.6], [cx, cy + 5.4], [cx + 1.3, cy + 2.6]]), css([60, 40, 92], 0.9), { h: 0.2 })
  pollen(p, cx, cy + 4, 9, 50, [40, 80, 46])
}

const floret = (p: Painter, x: number, y: number, s: number, c: HSL, eye: HSL, rot: number) => {
  for (let i = 0; i < 5; i++) petal(p, x, y, 3 * s, 1.75 * s, rot + i * 72 + p.j(7), { col: c, tip: [c[0] - 6, c[1], c[2] + 8], base: [c[0], 30, 88], veins: 4, k: 1.5, crease: 0, sh: 0.15, wob: 0.12, a: 0.95 })
  p.lay(circle(x, y, 0.72 * s), css(eye), { h: 0.5, m: M.chalk }); p.lay(circle(x, y, 0.3 * s), css([30, 70, 30], 0.8), {})
}
const forgetmenot: Paint = p => {
  p.lift = 0.35
  const g: HSL = [86, 22, 38]
  stem(p, [[50, 136], [47, 112], [52, 90], [45, 64], [36, 42]], 1.0, 0.4, g, { hair: true }); stem(p, [[47, 84], [56, 70], [62, 52]], 0.6, 0.35, g, { hair: true })
  stem(p, [[46, 68], [36, 62], [26, 62]], 0.5, 0.3, g); stem(p, [[50, 100], [60, 96], [71, 84]], 0.6, 0.3, g)
  leaflet(p, 49, 124, 24, 3.6, -100, [90, 24, 34]); leaflet(p, 50, 112, 22, 3.4, 74, [84, 26, 36]); leaflet(p, 49, 94, 15, 2.6, -56, [92, 22, 32])
  const blue: HSL = [212, 58, 62]
  const spots: [number, number, number][] = [[36, 41, 1.15], [44, 34, 1], [29, 48, 0.95], [62, 51, 1.1], [68, 43, 0.9], [56, 45, 0.9], [26, 62, 1], [20, 69, 0.8], [71, 84, 1], [77, 77, 0.85], [40, 51, 0.8], [50, 27, 0.7]]
  spots.forEach(([x, y, s], i) => floret(p, x, y, s * 1.25, i % 4 === 3 ? [224, 46, 56] : i % 5 === 4 ? [300, 30, 66] : blue, [50, 86, 62], i * 31))
  // unopened buds, pink as they always are
  for (const [x, y] of [[53, 22], [47, 21], [73, 37], [16, 74], [80, 72]]) petal(p, x, y, 2.4, 1, p.j(40), { col: [330, 40, 62], veins: 2, crease: 0, a: 0.95 })
}

const lavender: Paint = p => {
  p.lift = 0.5
  const stalks: [number, number][] = [[38, -9], [50, 1], [61, 9]]
  for (const [x, tilt] of stalks) {
    const P = place(50, 128, tilt), top = 108
    stem(p, [P(x - 50, 0), P(x - 50 + p.j(1.5), 50), P(x - 50, top - 22)], 0.9, 0.6, [80, 16, 44])
    leaflet(p, ...P(x - 50, 22), 17, 1.2, tilt - 24, [84, 14, 46], { veins: 2 }); leaflet(p, ...P(x - 50, 34), 15, 1.1, tilt + 22, [88, 12, 48], { veins: 2 })
    // whorls of little calyces up the spike
    for (let i = 0; i < 9; i++) {
      const yy = top - 60 + i * 5.6 + (i > 6 ? 0 : 0), n = i > 6 ? 3 : 5, sp = 3.4 - i * 0.22
      for (let k = 0; k < n; k++) { const f = n === 1 ? 0 : (k / (n - 1)) * 2 - 1, [bx, by] = P(x - 50 + f * sp * 0.4, yy); petal(p, bx, by, p.u(3.6, 4.6), 1.25, tilt + f * 46 + p.j(8), { col: [262, 28, 40 + p.j(6)], tip: [270, 34, 52], base: [250, 16, 36], veins: 4, k: 1.0, crease: 0, sh: 0.2, a: 0.96, wob: 0.14 }) }
    }
  }
  // tied with a turn of linen thread
  for (let i = 0; i < 4; i++) p.line(poly(curve([[42, 112 + i * 0.9], [50, 114.5 + i * 0.9 + p.j(0.3)], [58, 112.4 + i * 0.9]], 8), false), css([40, 30, 66 + p.j(6)]), 0.55, { m: M.thread, h: 0.6, sh: 0.3 })
  p.line(poly(curve([[57, 113], [64, 118], [61, 126]], 8), false), css([40, 30, 66]), 0.45, { m: M.thread, h: 0.5, sh: 0.3 })
  p.line(poly(curve([[56, 114], [66, 112], [72, 117]], 8), false), css([40, 30, 62]), 0.45, { m: M.thread, h: 0.5, sh: 0.3 })
  pollen(p, 50, 60, 22, 40, [268, 30, 44])
}

const daisy: Paint = p => {
  p.lift = 0.4
  const cx = 48, cy = 44
  stem(p, [[54, 136], [50, 110], [55, 86], [49, 60], [48, 48]], 1.3, 0.9, [86, 26, 38], { hair: true })
  leaflet(p, 52, 124, 18, 4.6, -98, GREEN, { k: 1.3 }); leaflet(p, 53, 114, 15, 4, 70, OLIVE, { k: 1.3 }); leaflet(p, 52, 106, 11, 3, -50, [92, 24, 32], { k: 1.3 })
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 19; i++) {
    const a = (i / 19) * 360 + ring * 9 + p.j(4), l = p.u(19, 23) * (ring ? 0.9 : 1)
    if (p.r() < 0.06) continue
    petal(p, cx, cy, l, 2.7, a, { col: [48, 26, 91 - ring * 2], tip: [44, 30, 95], base: [56, 40, 80], veins: 5, notch: 0.05, k: 1.5, crease: 0, vein: [40, 20, 56], va: 0.3, a: 0.96, sh: 0.3, wob: 0.14, bend: p.j(0.08), edge: 0.8 })
  }
  // the disc: hundreds of tiny florets in spirals
  p.lay(circle(cx, cy, 6.6), css([42, 78, 44]), { m: M.chalk, hb: 0.25, h: 0.3, sh: 0.5 })
  for (let i = 0; i < 230; i++) { const r = Math.sqrt(i / 230) * 6.3, a = i * 2.39996; p.lay(circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.32), css([lerp(30, 46, r / 6.3), 80, lerp(30, 52, r / 6.3) + p.j(5)]), { h: 0.5 }) }
  pollen(p, cx, cy, 11, 70, [42, 80, 48])
}

const edelweiss: Paint = p => {
  p.lift = 0.5
  // this one is still on its herbarium slip
  const card = sheet(p, 10, 8, 80, 124, { col: '#e6dcc0', torn: 'b', amp: 0.7, thick: 0.4 })
  foxing(p, card, 10, 8, 80, 124, 16, 2)
  const cx = 50, cy = 52, wool: HSL = [56, 12, 80]
  stem(p, [[52, 118], [50, 98], [52, 80], [50, 58]], 1.7, 1.3, [70, 12, 58])
  for (const [yy, a, l] of [[112, -118, 16], [106, 62, 15], [96, -130, 12], [90, 50, 11]]) petal(p, 51, yy, l, 2.2, a, { col: [74, 12, 60], tip: [66, 12, 68], veins: 3, a: 1, blend: 'source-over', h: 0.4, crease: 0, k: 0.9 })
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < (ring ? 6 : 9); i++) {
    const a = (i / (ring ? 6 : 9)) * 360 + ring * 28 + p.j(9), l = (ring ? 13 : 21) * p.u(0.8, 1.1)
    const path = petal(p, cx, cy, l, 3.6 - ring * 0.6, a, { col: wool, tip: [52, 14, 86], base: [60, 14, 70], veins: 3, k: 0.85, a: 1, blend: 'source-over', h: 0.5, crease: 0, sh: 0.5, wob: 0.16, vein: [50, 10, 56] })
    // felt: the bracts are covered in white wool
    p.c.save(); p.c.clip(path); for (let k = 0; k < 110; k++) { const q = place(cx, cy, a)(p.j(3.6), p.u(0, l)), an = p.u(0, TAU); p.c.strokeStyle = p.r() < 0.6 ? 'rgba(255,255,250,.5)' : 'rgba(120,110,80,.22)'; p.c.lineWidth = 0.08; p.c.beginPath(); p.c.moveTo(q[0], q[1]); p.c.lineTo(q[0] + Math.cos(an) * 0.9, q[1] + Math.sin(an) * 0.9); p.c.stroke() } p.c.restore()
  }
  for (const [x, y, r] of [[0, 0, 3.6], [-5, -2.4, 2.4], [4.8, -2.8, 2.4], [-2.6, 4.8, 2.4], [4, 4.2, 2.2], [0, -5.6, 2]]) {
    p.lay(circle(cx + x, cy + y, r), css([50, 40, 56]), { m: M.chalk, hb: 0.3, h: 0.4, sh: 0.4 })
    for (let i = 0; i < r * 14; i++) { const a = p.u(0, TAU), d = Math.sqrt(p.r()) * r * 0.9; p.lay(circle(cx + x + Math.cos(a) * d, cy + y + Math.sin(a) * d, 0.26), css([46, 50, 40 + p.j(10)]), { h: 0.4 }) }
  }
  // gummed strip and the collector's hand
  p.tf(51, 86, 5, 1, () => { const s = sheet(p, -7, -1.8, 14, 3.6, { col: '#f3ecd6', thick: 0.3, sh: 0.4, edge: 0.3 }); void s })
  text(p, 'Leontopodium alpinum', 86, 121, 6.2, { font: 'hand', anchor: 'right', col: '#3a2c1c', a: 0.8, fit: 62 })
  text(p, 'm. 2100, agosto', 86, 128.4, 4.4, { font: 'hand', anchor: 'right', col: '#3a2c1c', a: 0.7 })
}

const clover: Paint = p => {
  p.lift = 0.35
  const cx = 49, cy = 56, g: HSL = [104, 32, 30]
  stem(p, [[58, 136], [54, 112], [52, 88], [49, 60]], 1.0, 0.7, [90, 26, 38])
  for (const [a, l] of [[-48, 27], [44, 26], [-136, 25], [132, 24]]) {
    const path = petal(p, cx, cy, l, 14.5, a + p.j(4), { col: g, tip: [98, 34, 34], base: [96, 30, 26], veins: 30, notch: 0.1, k: 1.6, a: 1, blend: 'source-over', h: 0.3, edge: 0.9, crease: 1, vein: [80, 40, 62], va: 0.42, wob: 0.07 })
    // the pale chevron every clover leaflet carries
    const P = place(cx, cy, a); p.c.save(); p.c.clip(path); p.c.strokeStyle = 'rgba(200,220,170,.3)'; p.c.lineWidth = 2.2; p.c.stroke(poly([P(-11, l * 0.5), P(0, l * 0.74), P(11, l * 0.5)], false, true))
    p.c.strokeStyle = 'rgba(230,220,170,.8)'; p.c.lineWidth = 0.3; p.c.stroke(poly([P(0, 0), P(0, l * 0.88)], false)); p.c.restore(); p.line(poly([P(0, 0), P(0, l * 0.88)], false), null, 0.3, { h: 0.25 })
  }
  // one leaflet was nibbled, one has a rust spot
  p.hole(circle(cx - 20, cy - 13, 1.5, 1.1)); p.c.fillStyle = 'rgba(110,70,20,.5)'; p.c.beginPath(); p.c.arc(cx + 13, cy + 16, 1.2, 0, TAU); p.c.fill()
}

const rosepetals: Paint = p => {
  p.lift = 0.6; p.ks = 0.4
  const set: [number, number, number, number, number, HSL][] = [[28, 52, 30, 21, -24, [348, 56, 42]], [72, 46, 28, 20, 38, [352, 60, 48]], [48, 92, 31, 22, 170, [344, 52, 38]], [80, 106, 24, 17, 100, [356, 56, 52]], [22, 112, 22, 16, -120, [340, 50, 44]]]
  for (const [x, y, l, w, a, c] of set) {
    const path = petal(p, x, y, l, w, a, { col: c, tip: [c[0] - 6, c[1] + 6, c[2] - 8], base: [46, 60, 84], veins: 30, k: 1.75, notch: 0.06, a: 0.97, blend: 'source-over', h: 0.3, crease: 4, wob: 0.14, edge: 1, sh: 0.6, va: 0.26 })
    // dried rims curl up and catch the light
    p.h.save(); p.h.clip(path); p.h.strokeStyle = 'rgb(120,0,0)'; p.h.lineWidth = 1.0; p.h.stroke(path); p.h.restore()
    p.c.save(); p.c.clip(path); p.c.strokeStyle = 'rgba(70,20,20,.35)'; p.c.lineWidth = 1.6; p.c.stroke(path); p.c.restore()
  }
}

const buttercup: Paint = p => {
  p.lift = 0.4
  const g: HSL = [88, 28, 36]
  stem(p, [[50, 136], [48, 112], [52, 90], [44, 66], [36, 44]], 1.0, 0.5, g, { hair: true }); stem(p, [[50, 96], [60, 80], [68, 62], [66, 50]], 0.8, 0.45, g, { hair: true }); stem(p, [[46, 78], [34, 76], [24, 82]], 0.6, 0.4, g)
  // deeply cut leaves
  for (const [x, y, rot, s] of [[52, 118, -70, 1], [51, 108, 66, 0.85], [24, 82, -100, 0.6]]) for (const a of [-52, 0, 52]) for (const b of [-18, 0, 18]) leaflet(p, x, y, (a ? 13 : 16) * s * (b ? 0.9 : 1), 2.1 * s, rot + a + b, [92, 30, 32 + p.j(4)], { k: 1.5, veins: 3 })
  const fl = (x: number, y: number, s: number, rot: number) => {
    for (let i = 0; i < 5; i++) petal(p, x, y, 10.5 * s, 6.6 * s, rot + i * 72 + p.j(6), { col: [50, 92, 54], tip: [54, 94, 60], base: [44, 90, 44], veins: 13, k: 1.6, a: 0.95, crease: 1, vein: [36, 80, 34], sh: 0.4 })
    // buttercup petals are lacquered: let them shine
    p.g.fillStyle = 'rgb(110,120,40)'; p.g.beginPath(); p.g.arc(x, y, 9.5 * s, 0, TAU); p.g.fill()
    stamens(p, x, y, 1.2 * s, 3.2 * s, 26, [56, 70, 44], [44, 86, 46])
    p.lay(circle(x, y, 1.3 * s), css([70, 50, 40]), { h: 0.5, m: M.chalk })
  }
  fl(36, 43, 1.25, 10); fl(66, 50, 1, 40)
  petal(p, 76, 96, 8, 4.4, 130, { col: [50, 88, 56], veins: 9, k: 1.6 })
  pollen(p, 36, 44, 9, 50, [44, 86, 46]); pollen(p, 66, 50, 7, 30, [44, 86, 46])
}

export const FLORA: Record<string, Paint> = { violet, pansy, forgetmenot, lavender, daisy, poppy, edelweiss, clover, rosepetals, buttercup }
export { GREEN, OLIVE, heartLeaf }
