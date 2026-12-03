// Railway mail: a black and brass locomotive, its tender and an oxblood travelling post office,
// the cars following the track behind the engine, the smoke trailing away.
import * as THREE from 'three'
import { Lamp, PAL, Puffs, Sculpt, pivot, rad, type Courier, type Pose } from './kit'

function axleSet(s: Sculpt, r: number, x: number, track: number, color: number, parent: THREE.Object3D, spokes = 8): THREE.Group[] {
  const out: THREE.Group[] = []
  for (const z of [-track, track]) {
    const g = pivot([x, r, z], parent)
    s.cyl(r, r, 0.08, color, [0, 0, 0], [90, 0, 0], 16)
    s.torus(r - 0.02, 0.03, PAL.steel, [0, 0, z > 0 ? 0.045 : -0.045], undefined, 16, 4)
    s.cyl(0.07, 0.07, 0.12, PAL.brass, [0, 0, 0], [90, 0, 0], 8)
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * 360
      s.box([0.045, r * 0.8, 0.03], PAL.black, [Math.cos(rad(a + 90)) * r * 0.42, Math.sin(rad(a + 90)) * r * 0.42, z > 0 ? 0.045 : -0.045], [0, 0, a])
    }
    g.add(s.mesh())
    out.push(g)
  }
  return out
}

export function makeTrain(): Courier {
  const root = new THREE.Group()
  const s = new Sculpt()
  const loco = pivot([0, 0, 0], root)
  const G = 0.62 // half the gauge, to the wheel faces

  // ── the locomotive (its centre on the route point) ──
  s.cyl(0.5, 0.5, 2.7, PAL.black, [0.35, 1.32, 0], [0, 0, 90], 16)          // boiler
  for (const x of [-0.5, 0.3, 1.1]) s.cyl(0.515, 0.515, 0.06, PAL.brass, [x, 1.32, 0], [0, 0, 90], 16) // bands
  s.cyl(0.54, 0.54, 0.5, PAL.iron, [1.75, 1.3, 0], [0, 0, 90], 16)          // smokebox
  s.cyl(0.4, 0.4, 0.04, PAL.steel, [2.02, 1.3, 0], [0, 0, 90], 14)
  s.lathe([[0.17, 0], [0.15, 0.3], [0.17, 0.56], [0.27, 0.72], [0.3, 0.8], [0.0, 0.8]], PAL.black, [1.7, 1.72, 0], undefined, 12) // chimney
  s.torus(0.28, 0.03, PAL.brass, [1.7, 2.5, 0], [90, 0, 0], 12, 4)
  s.lathe([[0.24, 0], [0.24, 0.12], [0.16, 0.3], [0, 0.34]], PAL.brass, [0.55, 1.78, 0], undefined, 12)                       // dome
  s.cyl(0.08, 0.09, 0.26, PAL.brass, [-0.35, 1.9, 0], undefined, 8)                                                         // safety valve
  s.box([3.9, 0.08, 1.5], PAL.black, [0.3, 0.86, 0])                        // running plate
  s.box([0.16, 0.42, 1.6], PAL.oxblood, [2.3, 0.72, 0])                     // buffer beam
  for (const z of [-0.5, 0.5]) { s.cyl(0.07, 0.07, 0.22, PAL.steel, [2.48, 0.72, z], [0, 0, 90], 8); s.cyl(0.14, 0.14, 0.04, PAL.steel, [2.6, 0.72, z], [0, 0, 90], 10) }
  s.box([0.2, 0.06, 0.3], PAL.brass, [2.3, 0.98, 0])
  for (const z of [-0.6, 0.6]) s.box([1.2, 0.32, 0.12], PAL.iron, [1.55, 0.7, z])   // cylinders
  // the cab
  s.box([1.0, 1.05, 1.5], PAL.green, [-1.4, 1.42, 0])
  s.box([1.15, 0.08, 1.66], PAL.black, [-1.45, 2.0, 0])
  for (const z of [-0.76, 0.76]) s.box([0.42, 0.42, 0.02], PAL.creamDark, [-1.25, 1.6, z])
  s.box([0.03, 0.36, 0.5], PAL.creamDark, [-0.89, 1.65, 0.38]); s.box([0.03, 0.36, 0.5], PAL.creamDark, [-0.89, 1.65, -0.38])
  s.box([1.02, 0.08, 1.52], PAL.brass, [-1.4, 1.02, 0])
  for (const z of [-0.7, 0.7]) s.box([3.0, 0.32, 0.06], PAL.green, [0.2, 0.68, z])  // valances
  // the driver leaning out
  s.ball(0.1, PAL.skin, [-1.25, 1.95, 0.8], undefined, 7)
  s.cyl(0.11, 0.11, 0.06, PAL.blueDark, [-1.25, 2.04, 0.8], undefined, 8)
  loco.add(s.mesh())
  const lamp = new Lamp(0.07, [2.3, 1.05, 0], loco, true)
  s.cyl(0.08, 0.09, 0.16, PAL.black, [2.3, 1.05, 0], undefined, 8)
  loco.add(s.mesh())

  // wheels: a little leading bogie and two coupled drivers each side
  const spin: { g: THREE.Group; r: number }[] = []
  for (const x of [1.95, 1.45]) for (const g of axleSet(s, 0.3, x, G, PAL.green, loco, 6)) spin.push({ g, r: 0.3 })
  const drivers = [0.35, -0.95]
  for (const x of drivers) for (const g of axleSet(s, 0.6, x, G, PAL.green, loco, 12)) spin.push({ g, r: 0.6 })
  const CRANK = 0.28
  const rods: THREE.Group[] = []
  for (const z of [-1, 1]) {
    const rod = pivot([0, 0, z * (G + 0.1)], loco)
    s.box([1.42, 0.07, 0.04], PAL.steel, [-0.3, 0, 0])
    s.ball(0.05, PAL.brass, [0.35, 0, 0], undefined, 6); s.ball(0.05, PAL.brass, [-0.95, 0, 0], undefined, 6)
    rod.add(s.mesh())
    rods.push(rod)
  }

  // ── the tender and the travelling post office ──
  const tender = pivot([0, 0, 0], root)
  s.box([2.3, 0.85, 1.5], PAL.green, [0, 1.25, 0])
  s.box([2.32, 0.07, 1.52], PAL.brass, [0, 1.66, 0])
  s.box([1.9, 0.18, 1.3], PAL.black, [0.1, 1.74, 0])                       // coal
  s.box([2.4, 0.08, 1.4], PAL.black, [0, 0.8, 0])
  tender.add(s.mesh())
  for (const x of [0.65, -0.65]) for (const g of axleSet(s, 0.36, x, G, PAL.green, tender, 8)) spin.push({ g, r: 0.36 })
  const van = pivot([0, 0, 0], root)
  s.box([4.2, 1.25, 1.55], PAL.oxblood, [0, 1.48, 0])
  s.box([4.22, 0.16, 1.57], PAL.cream, [0, 1.62, 0])                       // the cream waist band
  s.box([4.4, 0.1, 1.68], PAL.black, [0, 2.14, 0])                         // roof
  s.box([3.4, 0.22, 0.9], PAL.black, [0, 2.28, 0])                          // clerestory
  for (const z of [-0.79, 0.79]) {
    for (const x of [-1.5, -0.5, 0.5, 1.5]) s.box([0.5, 0.3, 0.02], PAL.creamDark, [x, 1.88, z])
    s.box([0.6, 0.8, 0.02], PAL.oxbloodDark, [0, 1.3, z])                   // sliding door
    s.cyl(0.13, 0.13, 0.02, PAL.brass, [1.4, 1.25, z * 1.01], [90, 0, 0], 12) // the crest
    s.box([0.5, 0.36, 0.03], PAL.leather, [-1.55, 1.42, z * 1.02])          // the mail-bag net
  }
  s.box([4.4, 0.08, 1.4], PAL.black, [0, 0.82, 0])
  van.add(s.mesh())
  for (const x of [1.4, -1.4]) for (const g of axleSet(s, 0.36, x, G, PAL.black, van, 8)) spin.push({ g, r: 0.36 })
  const tail = new Lamp(0.06, [-2.2, 1.0, 0.45], van)
  const cars = [{ g: tender, d: 3.55 }, { g: van, d: 7.1 }]

  // smoke and steam, blown back along the track
  const smoke = new Puffs(26, 0x8a8178, 0.5, root)
  let travelled = 0
  let crankA = 0
  return {
    root, metres: 3.0, span: 6, wheelbase: 3.8, shadow: 'cast', blob: [4.6, 1.9],
    update(p: Pose) {
      const go = p.go
      const v = 5.5 * go
      travelled += v * p.dt
      crankA -= (v * p.dt) / 0.6
      for (const w of spin) w.g.rotation.z -= (v * p.dt) / w.r
      for (const rod of rods) rod.position.set(Math.cos(crankA + (rod.position.z > 0 ? Math.PI / 2 : 0)) * CRANK, 0.6 + Math.sin(crankA + (rod.position.z > 0 ? Math.PI / 2 : 0)) * CRANK, rod.position.z)
      loco.position.y = go * 0.012 * Math.sin(travelled * 3.1)
      for (const c of cars) {
        // each car rides on the track itself, its two bogies on the line
        const a = p.behind(c.d - 1.1), b = p.behind(c.d + 1.1)
        c.g.position.set((a.x + b.x) / 2, go * 0.01 * Math.sin(travelled * 2.7 + c.d), (a.z + b.z) / 2)
        c.g.rotation.y = Math.atan2(-(a.z - b.z), a.x - b.x)
      }
      lamp.set(p.night, p.t); tail.set(p.night, p.t + 2)
      // a puff for every beat of the pistons at speed; a lazy wisp standing in the station
      smoke.feed(p.dt, go > 0.3 ? 2.2 + 2.5 * go : 0.8, () => {
        const j = () => (Math.random() - 0.5) * 0.25
        smoke.emit([1.7 + j(), 2.55, j()], [-v * 0.55 - 0.4 + j(), 1.4 + Math.random() * 0.6, j() * 2], 0.22 + Math.random() * 0.1, 3.2 + Math.random())
      })
      smoke.step(p.dt, 0.5, 0.25)
    },
  }
}
