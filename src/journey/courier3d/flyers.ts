// The flyers: a carrier pigeon with its message tube, and an oxblood and cream mail biplane.
// Both fly above the route (their shadow falls straight below, on the line), bank into turns and land at rest.
import * as THREE from 'three'
import { Lamp, PAL, Sculpt, clamp01, mix, pivot, rad, type Courier, type Pose } from './kit'

export function makePigeon(): Courier {
  const root = new THREE.Group()
  const s = new Sculpt()
  const fly = pivot([0, 0, 0], root)      // altitude and banking
  const body = pivot([0, 0, 0], fly)
  s.ball(0.2, PAL.slate, [0, 0, 0], [1.55, 1.0, 1.0], 12)
  s.ball(0.19, PAL.dove, [-0.02, 0.04, 0], [1.45, 0.9, 0.9], 10)
  s.ball(0.17, PAL.slate, [0.12, -0.02, 0], [1.1, 0.95, 0.95], 10)               // breast
  s.ball(0.13, PAL.green, [0.28, 0.1, 0], [1, 1.1, 0.95], 9)                      // the iridescent neck
  s.ball(0.11, PAL.oxbloodDark, [0.27, 0.07, 0], [0.9, 0.9, 1.04], 8)              // a purple sheen below it
  s.plate([[0, 0], [-0.42, 0.14], [-0.52, 0.0], [-0.42, -0.14]], 0.04, PAL.slate, [-0.22, 0.02, 0], [90, 0, 0]) // tail fan
  s.box([0.06, 0.02, 0.26], PAL.slateDark, [-0.66, 0.02, 0])                      // tail bar
  for (const z of [-1, 1]) s.limb([0.02, -0.15, z * 0.06], [-0.1, -0.26, z * 0.06], 0.025, 0.02, PAL.oxbloodLight, 5)
  s.cyl(0.035, 0.035, 0.11, PAL.brass, [-0.06, -0.24, 0.06], [0, 0, 70], 8)       // the message tube
  s.cyl(0.033, 0.033, 0.06, PAL.paper, [-0.06, -0.24, 0.06], [0, 0, 70], 8)
  body.add(s.mesh())
  const head = pivot([0.36, 0.2, 0], body)
  s.ball(0.1, PAL.slate, [0, 0, 0], [1.1, 1, 0.95], 9)
  s.cone(0.03, 0.1, PAL.black, [0.13, -0.02, 0], [0, 0, -90], 6)
  s.ball(0.03, PAL.cream, [0.1, 0.0, 0], [1, 0.6, 1.6], 5)                          // cere
  for (const z of [-1, 1]) s.ball(0.022, PAL.oxbloodLight, [0.05, 0.03, z * 0.07], undefined, 5)
  head.add(s.mesh())
  // two-jointed wings, folded at rest
  const wings: { a: THREE.Group; b: THREE.Group; side: number }[] = []
  for (const side of [-1, 1]) {
    const a = pivot([0.06, 0.1, side * 0.13], body)
    s.plate([[0.16, 0], [0.14, 0.4], [-0.1, 0.46], [-0.24, 0.3], [-0.26, 0]], 0.035, PAL.dove, [0, 0, 0], [side * 90, 0, 0])
    s.box([0.06, 0.02, 0.36], PAL.slateDark, [-0.06, 0.01, side * 0.24])                 // wing bar
    a.add(s.mesh())
    const b = pivot([0, 0, side * 0.44], a)
    s.plate([[0.14, 0], [0.04, 0.3], [-0.12, 0.54], [-0.26, 0.52], [-0.3, 0.3], [-0.1, 0]], 0.03, PAL.dove, [0, 0, 0], [side * 90, 0, 0])
    s.plate([[-0.02, 0.26], [-0.12, 0.54], [-0.26, 0.52], [-0.3, 0.3], [-0.2, 0.2]], 0.036, PAL.slateDark, [0, 0, 0], [side * 90, 0, 0]) // dark primaries
    b.add(s.mesh())
    wings.push({ a, b, side })
  }

  let ph = 0, glide = 0, bank = 0, hop = 0
  return {
    root, metres: 2.2, span: 2, wheelbase: 1.2, shadow: 'under', blob: [0.9, 1.1],
    update(p: Pose) {
      const go = p.go
      // bursts of flapping between short glides
      const cycleT = (p.t % 6.5) / 6.5
      const wantGlide = go > 0.9 && cycleT > 0.62 ? 1 : 0
      glide += (wantGlide - glide) * (1 - Math.exp(-p.dt / 0.25))
      ph = (ph + p.dt * mix(5.2, 1.2, glide) * (0.3 + 0.7 * go)) % 1
      const flap = Math.sin(Math.PI * 2 * ph)
      for (const w of wings) {
        const up = mix(mix(-4 + 42 * flap, 10, glide), -14, 1 - go)
        w.a.rotation.x = rad(w.side * -up)
        w.a.rotation.y = rad(-w.side * 82 * (1 - go)) // swept back along the body at rest
        w.b.rotation.x = rad(w.side * -mix(mix(-4 + 22 * Math.sin(Math.PI * 2 * ph - 0.9), -4, glide), 4, 1 - go))
        w.b.rotation.y = rad(-w.side * 6 * (1 - go))
      }
      bank += (Math.max(-1, Math.min(1, p.turn * 1.8)) * 38 - bank) * (1 - Math.exp(-p.dt / 0.4))
      fly.position.y = go * (3.2 + 0.08 * Math.sin(p.t * 1.1)) + go * (1 - glide) * 0.06 * flap + 0.3 * (1 - go)
      fly.rotation.x = rad(bank * go)
      body.rotation.z = rad(go * (6 - 4 * glide) + (1 - go) * 4)
      // at rest: little walks and pecks
      hop = Math.max(0, Math.sin(p.t * 2.3)) ** 6
      head.rotation.z = rad(mix(-18 * hop + 8 * Math.sin(p.t * 3), -10, go))
      head.position.x = 0.36 + (1 - go) * 0.04 * Math.sin(p.t * 4.4) * clamp01(1 - hop)
    },
  }
}

export function makeBiplane(): Courier {
  const root = new THREE.Group()
  const s = new Sculpt()
  const fly = pivot([0, 0, 0], root)
  const plane = pivot([0, 0, 0], fly)
  // fuselage, cowling, tail
  s.lathe([[0.0, -2.6], [0.12, -2.5], [0.32, -1.2], [0.42, 0.0], [0.42, 0.7], [0.36, 1.0], [0.0, 1.05]], PAL.oxblood, [0, 0.95, 0], [0, 0, -90], 12)
  s.cyl(0.43, 0.38, 0.45, PAL.brass, [1.0, 0.95, 0], [0, 0, 90], 14)                     // cowling
  s.cyl(0.18, 0.2, 0.14, PAL.iron, [1.25, 0.95, 0], [0, 0, 90], 10)
  s.box([4.0, 0.05, 0.86], PAL.cream, [-0.6, 1.0, 0])                                   // a cream stripe
  s.plate([[0, 0], [0.5, 0], [0.2, 0.62], [-0.15, 0.6]], 0.05, PAL.oxblood, [-2.55, 1.12, 0])     // fin
  s.plate([[0.1, 0.0], [0.2, 0.3], [-0.06, 0.52], [-0.12, 0.2]], 0.055, PAL.cream, [-2.6, 1.14, 0])
  s.plate([[0.5, -1.0], [0.5, 1.0], [-0.1, 0.85], [-0.25, 0], [-0.1, -0.85]], 0.05, PAL.cream, [-2.35, 1.05, 0], [90, 0, 0]) // tailplane
  // wings: cream fabric with oxblood tips and roundels of brass
  const wing = (y: number, span: number, x: number) => {
    s.box([1.05, 0.08, span], PAL.cream, [x, y, 0])
    s.box([1.07, 0.085, 0.4], PAL.oxblood, [x, y, span / 2 - 0.2]); s.box([1.07, 0.085, 0.4], PAL.oxblood, [x, y, -span / 2 + 0.2])
    for (const z of [-1, 1]) s.cyl(0.26, 0.26, 0.09, PAL.brass, [x, y, z * (span / 2 - 0.85)], undefined, 14)
    for (const z of [-1, 1]) s.cyl(0.14, 0.14, 0.1, PAL.oxbloodDark, [x, y, z * (span / 2 - 0.85)], undefined, 12)
  }
  wing(2.05, 6.2, 0.35)
  wing(0.62, 5.6, 0.15)
  for (const z of [-1.1, 1.1, -2.4, 2.4]) {
    s.limb([0.55, 0.66, z], [0.6, 2.02, z * 1.02], 0.03, 0.03, PAL.sepiaDark, 5, false)
    s.limb([-0.05, 0.66, z], [0.0, 2.02, z * 1.02], 0.03, 0.03, PAL.sepiaDark, 5, false)
  }
  for (const z of [-0.35, 0.35]) s.limb([0.6, 1.3, z], [0.45, 2.02, z * 1.6], 0.025, 0.025, PAL.sepiaDark, 4, false) // cabane
  s.limb([0.6, 0.66, -2.4], [0.0, 2.02, -1.1], 0.008, 0.008, PAL.ink, 3, false)      // bracing wires
  s.limb([0.6, 0.66, 2.4], [0.0, 2.02, 1.1], 0.008, 0.008, PAL.ink, 3, false)
  // undercarriage
  for (const z of [-0.5, 0.5]) {
    s.limb([0.6, 0.62, z * 0.6], [0.45, 0.28, z], 0.03, 0.03, PAL.sepiaDark, 4, false)
    s.limb([0.05, 0.62, z * 0.6], [0.45, 0.28, z], 0.03, 0.03, PAL.sepiaDark, 4, false)
    s.cyl(0.26, 0.26, 0.11, PAL.black, [0.45, 0.28, z], [90, 0, 0], 14)
    s.cyl(0.13, 0.13, 0.12, PAL.creamDark, [0.45, 0.28, z], [90, 0, 0], 10)
  }
  s.cyl(0.02, 0.02, 1.0, PAL.iron, [0.45, 0.28, 0], [90, 0, 0], 4)
  s.limb([-2.4, 0.95, 0], [-2.55, 0.62, 0], 0.025, 0.02, PAL.sepiaDark, 4)          // tail skid
  // the pilot: leather helmet, brass goggles, a white scarf; mail sacks in the front cockpit
  s.torus(0.25, 0.04, PAL.leather, [-0.75, 1.33, 0], [90, 0, 0], 12, 5)
  s.ball(0.17, PAL.leather, [-0.8, 1.5, 0], [1, 1.05, 0.95], 9)
  s.ball(0.1, PAL.skin, [-0.68, 1.47, 0], [0.8, 0.9, 1], 6)
  for (const z of [-0.07, 0.07]) s.cyl(0.045, 0.045, 0.05, PAL.brass, [-0.62, 1.54, z], [0, 0, 90], 8)
  s.plate([[0, 0], [-0.6, 0.06], [-0.75, -0.06], [-0.1, -0.08]], 0.03, PAL.paper, [-0.9, 1.38, 0.1])
  s.box([0.36, 0.2, 0.42], PAL.cream, [0.0, 1.38, 0])
  s.box([0.2, 0.05, 0.42], PAL.leather, [0.0, 1.49, 0])
  plane.add(s.mesh())
  // the propeller and its blur
  const prop = pivot([1.36, 0.95, 0], plane)
  s.box([0.06, 1.7, 0.12], PAL.sepiaDark, [0, 0, 0], [0, 20, 0])
  s.ball(0.08, PAL.brass, [0.04, 0, 0], undefined, 8)
  prop.add(s.mesh())
  const blurMat = new THREE.MeshBasicMaterial({ color: 0x5a4030, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
  const blur = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.86, 24), blurMat)
  blur.rotation.y = Math.PI / 2
  blur.position.set(1.4, 0.95, 0)
  blur.userData.noShadow = true
  plane.add(blur)
  const lamp = new Lamp(0.06, [0.35, 2.05, -3.1], plane)
  const lampR = new Lamp(0.06, [0.35, 2.05, 3.1], plane)

  let bank = 0, spin = 0
  return {
    root, metres: 2.6, span: 6.5, wheelbase: 4, shadow: 'under', blob: [3.6, 5.6],
    update(p: Pose) {
      const go = p.go
      const rpm = mix(3.5, 28, go)
      spin += p.dt * rpm
      prop.rotation.x = spin
      // at speed the blades vanish into a blur disc
      const k = clamp01((rpm - 10) / 12)
      blurMat.opacity = 0.32 * k
      prop.visible = k < 0.95 || Math.floor(p.t * 30) % 3 === 0
      bank += (Math.max(-1, Math.min(1, p.turn * 1.6)) * 34 - bank) * (1 - Math.exp(-p.dt / 0.6))
      fly.position.y = go * (4.6 + 0.15 * Math.sin(p.t * 0.7))
      fly.rotation.x = rad(bank * go)
      // on the ground it sits on its tail skid, nose up
      plane.rotation.z = rad(mix(11, 1.5 * Math.sin(p.t * 0.5), go))
      lamp.set(p.night * 0.7, p.t); lampR.set(p.night * 0.7, p.t + 1)
    },
  }
}
