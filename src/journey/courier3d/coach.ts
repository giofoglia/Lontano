// The mail coach: an oxblood and black coach on red spoked wheels, a pair trotting in harness, the coachman on the box.
import * as THREE from 'three'
import { Lamp, PAL, Sculpt, mix, pivot, rad, type Courier, type Pose } from './kit'
import { Horse, dustFor } from './horse'

/** A spoked wheel in the XY plane (it turns about Z): rim, hub and `n` spokes, one merged mesh. */
export function spokedWheel(s: Sculpt, r: number, rim: number, spoke: number, hub: number, n = 10, width = 0.07): THREE.Mesh {
  s.torus(r - 0.03, 0.035, rim, [0, 0, 0], undefined, 22, 5)
  s.cyl(r, r, width, PAL.iron, [0, 0, 0], [90, 0, 0], 22, true) // iron tyre
  s.cyl(0.07, 0.07, width * 2.2, hub, [0, 0, 0], [90, 0, 0], 8)
  s.ball(0.05, PAL.brass, [0, 0, width * 1.15], undefined, 6)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360
    s.box([0.03, r - 0.06, 0.03], spoke, [Math.cos(rad(a + 90)) * (r - 0.03) / 2, Math.sin(rad(a + 90)) * (r - 0.03) / 2, 0], [0, 0, a])
  }
  return s.mesh()
}

export function makeCoach(): Courier {
  const root = new THREE.Group()
  const s = new Sculpt()
  // the coach is centred on the route point; the pair walks ahead of it
  const chassis = pivot([-0.6, 0, 0], root)
  const wheels: { g: THREE.Group; r: number }[] = []
  for (const [x, r] of [[0.75, 0.42], [-0.95, 0.56]] as [number, number][]) {
    for (const z of [-0.66, 0.66]) {
      const g = pivot([x, r, z], chassis)
      g.add(spokedWheel(s, r, PAL.oxbloodLight, PAL.oxblood, PAL.black, 10))
      wheels.push({ g, r })
    }
  }
  // perch, axles and the leaf springs (they stay put while the body sways above them)
  s.box([2.2, 0.07, 0.1], PAL.black, [-0.1, 0.55, 0])
  s.cyl(0.035, 0.035, 1.32, PAL.iron, [0.75, 0.42, 0], [90, 0, 0], 6)
  s.cyl(0.035, 0.035, 1.32, PAL.iron, [-0.95, 0.56, 0], [90, 0, 0], 6)
  for (const z of [-0.45, 0.45]) {
    s.torus(0.35, 0.025, PAL.black, [0.75, 0.68, z], undefined, 10, 4, Math.PI)
    s.torus(0.35, 0.025, PAL.black, [-0.95, 0.75, z], undefined, 10, 4, Math.PI)
  }
  s.box([0.06, 0.05, 1.6], PAL.black, [1.8, 0.62, 0])                    // swingle bar
  s.limb([0.7, 0.55, 0], [3.1, 1.05, 0], 0.035, 0.03, PAL.sepiaDark, 5)   // pole
  chassis.add(s.mesh())

  const body = pivot([0, 1.05, 0], chassis)
  // lower panels oxblood, upper panels black, a cream waist line, brass lamps
  s.box([1.5, 0.62, 1.12], PAL.oxblood, [-0.1, 0.1, 0])
  s.box([1.52, 0.5, 1.14], PAL.black, [-0.1, 0.66, 0])
  s.box([1.54, 0.06, 1.16], PAL.cream, [-0.1, 0.4, 0])
  for (const z of [-0.58, 0.58]) {
    s.box([0.46, 0.32, 0.02], PAL.creamDark, [-0.1, 0.68, z])            // door window
    s.box([0.3, 0.3, 0.02], PAL.creamDark, [0.42, 0.68, z])
    s.box([0.3, 0.3, 0.02], PAL.creamDark, [-0.62, 0.68, z])
    s.cyl(0.12, 0.12, 0.02, PAL.brass, [-0.1, 0.12, z * 1.01], [90, 0, 0], 12) // the crest on the door
    s.cyl(0.08, 0.08, 0.025, PAL.oxbloodDark, [-0.1, 0.12, z * 1.02], [90, 0, 0], 10)
  }
  s.box([1.62, 0.06, 1.2], PAL.black, [-0.1, 0.94, 0])                      // roof
  for (const z of [-0.5, 0.5]) s.box([1.3, 0.04, 0.04], PAL.brassDark, [-0.1, 1.1, z])  // roof rails
  for (const x of [-0.72, 0.52]) s.box([0.04, 0.04, 1.0], PAL.brassDark, [x, 1.1, 0])
  s.box([0.5, 0.26, 0.6], PAL.leather, [-0.3, 1.1, 0.12], [0, 8, 0])         // trunks on the roof
  s.box([0.36, 0.2, 0.44], PAL.sepia, [0.15, 1.08, -0.2], [0, -12, 0])
  s.box([0.46, 0.22, 0.46], PAL.cream, [0.1, 1.08, 0.24])                   // mail sacks
  s.box([0.5, 0.5, 1.0], PAL.black, [-1.06, 0.06, 0])                       // the guard's boot
  s.box([0.52, 0.06, 1.02], PAL.oxblood, [-1.06, 0.33, 0])
  // the box seat in front, high up
  s.box([0.5, 0.08, 0.9], PAL.black, [0.95, 0.68, 0])
  s.box([0.36, 0.45, 0.9], PAL.oxbloodDark, [0.92, 0.42, 0])
  s.box([0.06, 0.4, 0.9], PAL.black, [1.24, 0.5, 0], [0, 0, -20])           // footboard
  body.add(s.mesh())
  const lamps = [new Lamp(0.06, [0.72, 0.7, -0.62], body, true), new Lamp(0.06, [0.72, 0.7, 0.62], body)]
  for (const z of [-0.62, 0.62]) s.cyl(0.045, 0.06, 0.12, PAL.brassDark, [0.72, 0.6, z], undefined, 6)
  body.add(s.mesh())

  // the coachman: caped greatcoat, top hat, the reins in one hand and the whip in the other
  const man = pivot([0.98, 0.72, 0], body)
  s.limb([0, 0, 0], [0.04, 0.48, 0], 0.2, 0.17, PAL.greenDark, 9)
  s.lathe([[0.1, 0.5], [0.3, 0.38], [0.34, 0.2], [0, 0.2]], PAL.green, [0, 0, 0], undefined, 12)      // capes
  s.limb([0.0, 0.05, -0.12], [0.36, 0.02, -0.12], 0.1, 0.085, PAL.greenDark, 7)                         // thighs
  s.limb([0.0, 0.05, 0.12], [0.36, 0.02, 0.12], 0.1, 0.085, PAL.greenDark, 7)
  s.limb([0.36, 0.02, -0.12], [0.4, -0.38, -0.12], 0.07, 0.06, PAL.black, 6)
  s.limb([0.36, 0.02, 0.12], [0.4, -0.38, 0.12], 0.07, 0.06, PAL.black, 6)
  s.cyl(0.09, 0.1, 0.07, PAL.cream, [0.04, 0.55, 0], undefined, 8)                                     // muffler
  s.ball(0.11, PAL.skin, [0.05, 0.66, 0], [1, 1.05, 0.95], 9)
  s.ball(0.025, PAL.oxbloodLight, [0.155, 0.64, 0], undefined, 5)                                      // a red nose
  s.cyl(0.15, 0.15, 0.02, PAL.black, [0.04, 0.75, 0], undefined, 14)
  s.cyl(0.095, 0.085, 0.2, PAL.black, [0.04, 0.86, 0], undefined, 10)
  s.cyl(0.097, 0.097, 0.035, PAL.brass, [0.04, 0.78, 0], undefined, 10)
  man.add(s.mesh())
  const whipArm = pivot([0.05, 0.4, 0.2], man)
  s.limb([0, 0, 0], [0.26, -0.12, 0.04], 0.06, 0.05, PAL.greenDark, 6)
  s.ball(0.045, PAL.sepiaDark, [0.28, -0.12, 0.04], undefined, 5)
  s.limb([0.28, -0.12, 0.04], [0.5, 0.9, 0.1], 0.016, 0.01, PAL.sepiaDark, 4, false)                   // whip stock
  s.limb([0.5, 0.9, 0.1], [1.2, 0.95, 0.15], 0.006, 0.006, PAL.ink, 3, false)                            // lash
  whipArm.add(s.mesh())
  s.limb([0.05, 0.4, -0.2], [0.33, 0.12, -0.08], 0.06, 0.05, PAL.greenDark, 6)
  s.ball(0.045, PAL.sepiaDark, [0.34, 0.12, -0.08], undefined, 5)
  for (const z of [-0.5, 0.5]) s.limb([0.34, 0.12, -0.08], [2.7, -0.05, z], 0.01, 0.01, PAL.black, 3, false) // reins
  man.add(s.mesh())

  // the pair, abreast before the pole
  const pair: Horse[] = []
  for (const [z, coat, mane, sock] of [[-0.42, PAL.bay, PAL.ink, PAL.bay], [0.42, PAL.dapple, PAL.slateDark, PAL.dapple]] as [number, number, number, number][]) {
    const h = new Horse({ coat, dark: PAL.black, mane, sock, tack: 'harness' })
    h.root.position.set(2.35, 0, z)
    root.add(h.root)
    pair.push(h)
  }

  const dust = dustFor(root, 12)
  let ph = 0
  const tau = Math.PI * 2
  return {
    root, metres: 2.1, span: 3.2, wheelbase: 3.2, shadow: 'cast', blob: [5.2, 1.8],
    update(p: Pose) {
      const go = p.go
      const cad = 1.25 * (0.2 + 0.8 * go)
      ph = (ph + p.dt * cad) % 1
      pair[0].pose('trot', ph, go, p.t, 0)
      pair[1].pose('trot', ph + 0.04, go, p.t, 1.7)
      // ground speed of a trotting stride, turning the wheels
      const v = 2.6 * cad * go
      for (const w of wheels) w.g.rotation.z -= (v * p.dt) / w.r
      const a = tau * ph
      body.rotation.x = rad(go * 1.4 * Math.sin(2 * a + 0.6) - p.turn * 4)
      body.rotation.z = rad(go * 0.9 * Math.sin(2 * a))
      body.position.y = 1.05 + go * 0.02 * Math.sin(2 * a + 1)
      man.rotation.z = rad(go * 1.5 * Math.sin(2 * a + 1.4))
      whipArm.rotation.z = rad(mix(-30, -12 + 8 * Math.sin(a * 0.5), go))
      lamps[0].set(p.night, p.t); lamps[1].set(p.night, p.t + 1)
      dust.feed(p.dt, go > 0.6 ? 6 : 0, () => {
        const z = (Math.random() - 0.5) * 1.4
        dust.emit([-1.4 - Math.random() * 0.4, 0.05, z], [-1.2 - Math.random(), 0.3 + Math.random() * 0.3, z * 0.5], 0.08 + Math.random() * 0.05, 0.9 + Math.random() * 0.4)
      })
      dust.step(p.dt, 1.6)
    },
  }
}
