// A horse with four articulated legs (gallop under the post rider, trot in harness), and the post rider himself.
import * as THREE from 'three'
import { Lamp, PAL, Puffs, Sculpt, cycle, mix, pivot, rad, type Courier, type Pose, type V3 } from './kit'

export type Gait = 'gallop' | 'trot'

interface Leg { up: THREE.Group; low: THREE.Group; hoof: THREE.Group }

// joint angles in degrees over one stride of a leg; phase 0 is the hoof striking the ground.
// fore: shoulder swing (+ forward), knee (- folds the cannon back)
// hind: hip swing (+ forward), hock (+ folds the cannon forward and up)
const CURVES: Record<Gait, { fu: (p: number) => number; fl: (p: number) => number; hu: (p: number) => number; hl: (p: number) => number; ff: (p: number) => number }> = {
  gallop: {
    fu: cycle([[0, 30], [0.26, -34], [0.42, -24], [0.7, 44], [0.9, 40]]),
    fl: cycle([[0, 0], [0.24, -4], [0.45, -100], [0.6, -84], [0.82, -12], [0.93, 0]]),
    hu: cycle([[0, 40], [0.26, -30], [0.46, -14], [0.78, 42], [0.92, 44]]),
    hl: cycle([[0, 10], [0.24, -6], [0.48, 78], [0.68, 52], [0.9, 12]]),
    ff: cycle([[0, 0], [0.24, -20], [0.45, -60], [0.8, -10], [0.95, 8]]),
  },
  trot: {
    fu: cycle([[0, 22], [0.45, -22], [0.6, -12], [0.82, 30], [0.94, 26]]),
    fl: cycle([[0, 0], [0.42, -4], [0.62, -78], [0.78, -50], [0.94, 0]]),
    hu: cycle([[0, 24], [0.45, -22], [0.62, -8], [0.84, 26], [0.95, 26]]),
    hl: cycle([[0, 6], [0.42, -4], [0.64, 56], [0.8, 30], [0.95, 6]]),
    ff: cycle([[0, 0], [0.42, -16], [0.62, -45], [0.9, 0]]),
  },
}
/** when each hoof strikes within the stride: near (left) fore, off fore, near hind, off hind */
const BEATS: Record<Gait, [number, number, number, number]> = {
  gallop: [0.42, 0.56, 0, 0.13],
  trot: [0, 0.5, 0.5, 0],
}

export interface HorseOpts { coat: number; dark: number; mane: number; sock?: number; tack: 'saddle' | 'harness'; blaze?: boolean }

export class Horse {
  readonly root = new THREE.Group()
  /** carries the barrel: bobs and pitches; riders and saddlery hang from it */
  readonly body: THREE.Group
  private neck: THREE.Group
  private head: THREE.Group
  private tail: THREE.Group[] = []
  private mane: THREE.Group[] = []
  private legs: Leg[] = []
  private ears: THREE.Group

  constructor(o: HorseOpts) {
    const { coat, dark, mane } = o
    const sock = o.sock ?? coat
    const body = this.body = pivot([0, 1.15, 0], this.root)
    const s = new Sculpt()
    s.ball(0.37, coat, [0, 0, 0], [1.75, 0.93, 0.84], 14)
    s.ball(0.37, coat, [0.42, 0.02, 0], [1.0, 1.02, 0.8], 12)
    s.ball(0.39, coat, [-0.47, 0.05, 0], [1.08, 1.0, 0.88], 12)
    s.ball(0.2, coat, [0.2, 0.3, 0], [1.6, 0.6, 0.6], 8) // withers
    if (o.tack === 'saddle') {
      s.ball(0.3, PAL.leather, [-0.03, 0.27, 0], [1.05, 0.42, 1.0], 10)
      s.box([0.5, 0.05, 0.74], PAL.oxbloodDark, [-0.03, 0.2, 0])                 // saddle cloth
      s.box([0.5, 0.36, 0.03], PAL.oxbloodDark, [-0.03, 0.06, 0.315], [8, 0, 0])
      s.box([0.5, 0.36, 0.03], PAL.oxbloodDark, [-0.03, 0.06, -0.315], [-8, 0, 0])
      s.ball(0.1, PAL.leather, [-0.28, 0.4, 0], [0.7, 1, 2.2], 8)               // cantle
      s.ball(0.07, PAL.leather, [0.22, 0.4, 0], [0.8, 1, 1.4], 8)               // pommel
      s.torus(0.345, 0.022, PAL.sepiaDark, [0.1, -0.02, 0], [0, 90, 0], 16, 5)   // girth
    } else {
      // collar, pad and traces
      s.torus(0.34, 0.07, PAL.black, [0.5, 0.06, 0], [0, 90, -14], 16, 6)
      s.torus(0.34, 0.025, PAL.brass, [0.56, 0.07, 0], [0, 90, -14], 16, 5)
      s.torus(0.36, 0.03, PAL.black, [0.05, 0, 0], [0, 90, 0], 16, 5)
      s.box([0.2, 0.06, 0.3], PAL.oxblood, [0.05, 0.35, 0])
      s.torus(0.38, 0.026, PAL.black, [-0.62, 0.02, 0], [0, 90, 20], 14, 5, Math.PI)
      for (const z of [-0.33, 0.33]) s.limb([0.5, -0.02, z], [-0.9, -0.14, z], 0.02, 0.02, PAL.black, 5, false)
    }
    body.add(s.mesh())

    // neck and head
    const neck = this.neck = pivot([0.56, 0.2, 0], body)
    s.limb([-0.05, -0.08, 0], [0.4, 0.56, 0], 0.26, 0.15, coat, 10)
    s.plate([[-0.1, 0.16], [0.02, 0.36], [0.2, 0.62], [0.37, 0.74], [0.42, 0.66], [0.3, 0.5], [0.12, 0.22], [0.0, 0.05]], 0.07, mane)
    neck.add(s.mesh())
    for (let i = 0; i < 3; i++) {
      // locks of mane that lift in the wind
      const lock = pivot([0.06 + i * 0.12, 0.34 + i * 0.13, 0], neck)
      s.plate([[0, 0], [-0.2, 0.02], [-0.3, -0.1], [-0.16, -0.12], [-0.04, -0.1]], 0.06, mane)
      lock.add(s.mesh())
      this.mane.push(lock)
    }
    const head = this.head = pivot([0.4, 0.58, 0], neck)
    s.limb([-0.02, 0.02, 0], [0.34, -0.24, 0], 0.15, 0.095, coat, 9)
    s.ball(0.1, o.blaze ? PAL.cream : coat, [0.38, -0.27, 0], [1, 0.9, 0.95], 8)
    s.ball(0.13, coat, [0.02, -0.06, 0], [1.1, 1.1, 0.95], 8)       // jowl
    if (o.blaze) s.ball(0.06, PAL.cream, [0.2, -0.02, 0], [2.4, 0.6, 0.7], 6, [0, 0, -38])
    for (const z of [-0.105, 0.105]) s.ball(0.028, PAL.black, [0.1, 0.02, z], undefined, 6)
    for (const z of [-0.07, 0.07]) s.ball(0.018, PAL.black, [0.45, -0.3, z], undefined, 5)
    // bridle
    s.torus(0.105, 0.016, PAL.black, [0.28, -0.19, 0], [0, 90, -38], 10, 4)
    s.torus(0.155, 0.016, PAL.black, [0.03, -0.03, 0], [0, 90, 40], 10, 4)
    for (const z of [-0.11, 0.11]) {
      s.limb([0.27, -0.2, z], [0.04, 0.0, z * 1.25], 0.013, 0.013, PAL.black, 4, false)
      s.ball(0.022, PAL.brass, [0.29, -0.22, z], undefined, 5)
    }
    s.plate([[-0.06, 0.1], [0.04, 0.2], [0.14, 0.12], [0.1, 0.04]], 0.05, mane, [0, 0, 0]) // forelock
    head.add(s.mesh())
    const ears = this.ears = pivot([-0.03, 0.13, 0], head)
    for (const z of [-0.075, 0.075]) s.cone(0.04, 0.14, coat, [0, 0.06, z], [z > 0 ? 14 : -14, 0, 10], 6)
    ears.add(s.mesh())
    if (o.tack === 'saddle') {
      // reins, from the bit back to the rider's hands
      for (const z of [-0.12, 0.12]) s.limb([0.68, 0.36, z], [-0.26, 0.26, z * 1.1], 0.012, 0.012, PAL.black, 4, false)
      neck.add(s.mesh())
    }

    // tail: three links
    let tp: THREE.Object3D = body
    const tl: [V3, V3, number, number][] = [[[-0.84, 0.2, 0], [-0.22, -0.02, 0], 0.07, 0.1], [[-0.22, -0.02, 0], [-0.28, -0.04, 0], 0.1, 0.085], [[-0.28, -0.04, 0], [-0.3, -0.03, 0], 0.085, 0.015]]
    for (const [at, to, ra, rb] of tl) {
      const g = pivot(at, tp)
      s.limb([0, 0, 0], to, ra, rb, mane, 7)
      g.add(s.mesh())
      this.tail.push(g); tp = g
    }

    // legs: near (left, -Z) and off (right, +Z)
    for (const z of [-0.2, 0.2]) {
      const up = pivot([0.44, -0.2, z], body)
      s.limb([0, 0.06, 0], [0, -0.45, 0], 0.125, 0.07, coat, 8)
      up.add(s.mesh())
      const low = pivot([0, -0.45, 0], up)
      s.ball(0.075, coat, [0, 0, 0], undefined, 7)
      s.limb([0, 0, 0], [0, -0.36, 0], 0.062, 0.052, z < 0 ? sock : coat, 7)
      low.add(s.mesh())
      const hoof = pivot([0, -0.37, 0], low)
      s.ball(0.062, z < 0 ? sock : coat, [0, 0, 0], undefined, 6)
      s.cyl(0.062, 0.088, 0.13, dark, [0.02, -0.065, 0], [0, 0, -8], 8)
      hoof.add(s.mesh())
      this.legs.push({ up, low, hoof })
    }
    for (const z of [-0.21, 0.21]) {
      const up = pivot([-0.5, -0.1, z], body)
      s.limb([0.02, 0.06, 0], [-0.07, -0.26, 0], 0.2, 0.13, coat, 9)
      s.limb([-0.07, -0.26, 0], [-0.15, -0.52, 0], 0.12, 0.07, coat, 8)
      up.add(s.mesh())
      const low = pivot([-0.15, -0.52, 0], up)
      s.ball(0.075, coat, [0, 0, 0], undefined, 7)
      s.limb([0, 0, 0], [0.07, -0.39, 0], 0.064, 0.052, z > 0 ? sock : coat, 7)
      low.add(s.mesh())
      const hoof = pivot([0.07, -0.4, 0], low)
      s.ball(0.062, z > 0 ? sock : coat, [0, 0, 0], undefined, 6)
      s.cyl(0.062, 0.088, 0.13, dark, [0.02, -0.065, 0], [0, 0, -8], 8)
      hoof.add(s.mesh())
      this.legs.push({ up, low, hoof })
    }
  }

  /** `ph` is the stride phase (0..1, wraps), `go` blends from the standing pose into the gait. */
  pose(gait: Gait, ph: number, go: number, t: number, seed = 0) {
    const c = CURVES[gait], beats = BEATS[gait]
    const gal = gait === 'gallop'
    const tau = Math.PI * 2
    // standing: square, with one hind leg resting on its toe
    const rest: [number, number, number][] = [[2, 0, 0], [-3, 0, 0], [4, 0, 0], [-7, 18, -22]]
    for (let i = 0; i < 4; i++) {
      const p = ph - beats[i]
      const fore = i < 2
      const L = this.legs[i]
      const u = fore ? c.fu(p) : c.hu(p), l = fore ? c.fl(p) : c.hl(p), f = c.ff(p) * (fore ? 1 : -0.6)
      L.up.rotation.z = rad(mix(rest[i][0], u, go))
      L.low.rotation.z = rad(mix(rest[i][1], l, go))
      L.hoof.rotation.z = rad(mix(rest[i][2], f, go))
    }
    const b = this.body
    const idle = Math.sin(t * 0.9 + seed)
    if (gal) {
      // rocks over the stride: up in front as the hinds gather, flattening as the fores reach
      b.rotation.z = rad(go * (5.5 * Math.cos(tau * (ph - 0.04)) - 1))
      b.position.y = 1.15 + go * (0.05 + 0.085 * Math.sin(tau * (ph - 0.62)))
    } else {
      b.rotation.z = rad(go * 1.2 * Math.sin(tau * 2 * ph))
      b.position.y = 1.15 + go * 0.035 * Math.cos(tau * 2 * (ph - 0.08)) + (1 - go) * 0.004 * idle
    }
    const nod = gal ? Math.sin(tau * (ph - 0.3)) : Math.sin(tau * 2 * (ph - 0.2))
    this.neck.rotation.z = rad(mix(4 + 2.5 * idle, (gal ? -19 : -8) + (gal ? 7 : 3) * nod, go))
    this.head.rotation.z = rad(mix(-12 - 2 * idle, (gal ? 12 : -8) - (gal ? 5 : 2) * nod, go))
    this.ears.rotation.z = rad(mix(6 * Math.max(0, Math.sin(t * 0.6 + seed * 3)) , gal ? -38 : -8, go))
    // tail: hangs at rest with a lazy swish, streams out behind at the gallop
    const sw = Math.sin(t * 1.7 + seed * 2) * Math.max(0, Math.sin(t * 0.31 + seed))
    const wave = (k: number) => Math.sin(tau * (ph * (gal ? 1 : 2) - k * 0.18))
    this.tail[0].rotation.z = rad(mix(62, gal ? -16 + 7 * wave(0) : 34 + 5 * wave(0), go))
    this.tail[1].rotation.z = rad(mix(14, gal ? 4 + 9 * wave(1) : 12 + 6 * wave(1), go))
    this.tail[2].rotation.z = rad(mix(8, gal ? 6 + 12 * wave(2) : 10 + 8 * wave(2), go))
    this.tail[0].rotation.y = rad(mix(16 * sw, 5 * wave(0.7), go))
    this.tail[1].rotation.y = rad(mix(10 * sw, 7 * wave(1.6), go))
    for (let i = 0; i < 3; i++) {
      this.mane[i].rotation.z = rad(mix(-58, (gal ? -4 : -40) + (gal ? 14 : 7) * Math.sin(tau * (ph * 2 - i * 0.21)), go))
    }
  }
}

/** dust kicked up behind hooves or wheels */
export function dustFor(parent: THREE.Object3D, n = 10): Puffs {
  return new Puffs(n, 0xcdb68e, 0.38, parent)
}

/** The post rider: oxblood coat, tricorn, saddlebags and a lantern at the saddle bow. */
export function makeHorseRider(): Courier {
  const root = new THREE.Group()
  const horse = new Horse({ coat: PAL.chestnut, dark: PAL.black, mane: PAL.ink, sock: PAL.cream, tack: 'saddle', blaze: true })
  root.add(horse.root)
  const body = horse.body
  const s = new Sculpt()

  // saddlebags, blanket roll and the mail pouch: fixed to the horse
  for (const z of [-1, 1]) {
    s.box([0.36, 0.3, 0.13], PAL.cream, [-0.36, 0.1, z * 0.37], [z * 9, 0, 0])
    s.box([0.38, 0.14, 0.14], PAL.leather, [-0.36, 0.2, z * 0.375], [z * 9, 0, 0])
    s.box([0.05, 0.2, 0.15], PAL.sepiaDark, [-0.36, 0.14, z * 0.38], [z * 9, 0, 0])
    s.ball(0.03, PAL.brass, [-0.36, 0.09, z * 0.45], undefined, 6)
  }
  s.cyl(0.085, 0.085, 0.62, PAL.blue, [-0.4, 0.36, 0], [90, 0, 0], 8)
  for (const z of [-0.2, 0.2]) s.torus(0.088, 0.014, PAL.sepiaDark, [-0.4, 0.36, z], [0, 0, 0], 8, 4)
  body.add(s.mesh())
  const lamp = new Lamp(0.05, [0.3, 0.2, -0.36], body, true)
  s.cyl(0.03, 0.045, 0.12, PAL.brassDark, [0.3, 0.2, -0.36], undefined, 6)
  body.add(s.mesh())

  // legs grip the horse
  const legs: THREE.Group[] = []
  for (const z of [-1, 1]) {
    const thigh = pivot([-0.06, 0.4, z * 0.15], body)
    s.limb([0, 0, 0], [0.3, -0.16, z * 0.17], 0.105, 0.085, PAL.cream, 7)
    thigh.add(s.mesh())
    const shin = pivot([0.3, -0.16, z * 0.17], thigh)
    s.limb([0, 0, 0], [-0.1, -0.4, z * 0.03], 0.085, 0.07, PAL.black, 7)
    s.limb([-0.1, -0.42, z * 0.03], [0.07, -0.47, z * 0.03], 0.065, 0.055, PAL.black, 6)
    s.cyl(0.095, 0.085, 0.07, PAL.sepiaDark, [-0.02, -0.06, z * 0.01], [0, 0, -14], 8)
    s.box([0.14, 0.02, 0.1], PAL.brass, [-0.02, -0.5, z * 0.03])          // stirrup
    s.limb([-0.03, -0.5, z * 0.03], [-0.16, -0.02, -z * 0.04], 0.012, 0.012, PAL.sepiaDark, 4, false)
    shin.add(s.mesh())
    legs.push(thigh, shin)
  }

  // torso rises and falls in the saddle
  const torso = pivot([-0.08, 0.42, 0], body)
  s.limb([0, 0, 0], [0.02, 0.5, 0], 0.19, 0.2, PAL.oxblood, 9)
  s.cyl(0.2, 0.3, 0.26, PAL.oxblood, [-0.04, -0.02, 0], [0, 0, 6], 9)               // coat skirt
  s.plate([[-0.14, 0.02], [-0.44, -0.22], [-0.36, -0.3], [-0.1, -0.14]], 0.34, PAL.oxbloodDark) // coat tails over the cantle
  s.box([0.03, 0.46, 0.05], PAL.cream, [0.2, 0.28, 0], [0, 0, -3])                  // shirt front
  for (let i = 0; i < 4; i++) s.ball(0.022, PAL.brass, [0.215, 0.12 + i * 0.1, 0.06], undefined, 5)
  s.torus(0.2, 0.03, PAL.sepiaDark, [0.01, 0.1, 0], [90, 0, 0], 10, 5)             // belt
  s.limb([0.12, 0.52, -0.2], [-0.12, 0.1, 0.2], 0.022, 0.022, PAL.leather, 5, false) // pouch strap
  s.box([0.1, 0.22, 0.24], PAL.leather, [-0.2, 0.12, 0.12], [0, 0, 8])              // pouch on the back hip
  s.torus(0.1, 0.022, PAL.brass, [-0.22, 0.34, -0.06], [0, 80, 20], 10, 5)         // post horn
  s.cone(0.07, 0.12, PAL.brass, [-0.24, 0.24, -0.15], [150, 0, 0], 7)
  s.cyl(0.085, 0.1, 0.1, PAL.cream, [0.03, 0.6, 0], undefined, 8)                   // stock
  torso.add(s.mesh())
  const head = pivot([0.04, 0.68, 0], torso)
  s.ball(0.125, PAL.skin, [0, 0.09, 0], [1, 1.05, 0.95], 9)
  s.ball(0.03, PAL.skin, [0.125, 0.07, 0], undefined, 5)
  s.ball(0.118, PAL.sepiaDark, [-0.035, 0.09, 0], [1, 1, 1], 8)                     // hair
  s.limb([-0.12, 0.05, 0], [-0.2, -0.06, 0], 0.035, 0.02, PAL.sepiaDark, 5)        // queue
  s.cyl(0.115, 0.125, 0.1, PAL.black, [0, 0.23, 0], undefined, 9)
  // tricorn brim: three turned-up flaps
  s.plate([[0.3, 0], [-0.17, 0.27], [-0.17, -0.27]], 0.03, PAL.black, [0, 0.18, 0], [90, 0, 0])
  s.box([0.34, 0.09, 0.025], PAL.black, [0.06, 0.22, 0.125], [18, -30, 0])
  s.box([0.34, 0.09, 0.025], PAL.black, [0.06, 0.22, -0.125], [-18, 30, 0])
  s.box([0.025, 0.09, 0.44], PAL.black, [-0.17, 0.22, 0], [0, 0, 16])
  s.ball(0.035, PAL.brass, [0.03, 0.25, 0.13], undefined, 5)
  head.add(s.mesh())
  const arms: THREE.Group[] = []
  for (const z of [-1, 1]) {
    const upper = pivot([0.03, 0.46, z * 0.22], torso)
    s.limb([0, 0, 0], [0.1, -0.27, z * 0.03], 0.075, 0.065, PAL.oxblood, 7)
    s.ball(0.085, PAL.oxblood, [0, 0, 0], undefined, 7)
    upper.add(s.mesh())
    const fore = pivot([0.1, -0.27, z * 0.03], upper)
    s.limb([0, 0, 0], [0.25, 0.0, -z * 0.09], 0.063, 0.052, PAL.oxblood, 7)
    s.cyl(0.062, 0.062, 0.06, PAL.cream, [0.22, 0, -z * 0.08], [0, 0, 90], 7)
    s.ball(0.055, PAL.sepiaDark, [0.29, 0, -z * 0.1], undefined, 6)
    fore.add(s.mesh())
    arms.push(upper, fore)
  }

  const dust = dustFor(root)
  let ph = 0
  const tau = Math.PI * 2
  return {
    root, metres: 2.4, span: 2.5, wheelbase: 1.8, shadow: 'cast', blob: [2.6, 1.1],
    update(p: Pose) {
      ph = (ph + p.dt * 1.75 * (0.25 + 0.75 * p.go)) % 1
      const go = p.go
      horse.pose('gallop', ph, go, p.t)
      // the rider goes with the horse: forward in a half seat, giving with the stride
      const rise = Math.sin(tau * (ph - 0.55))
      torso.position.y = 0.42 + go * (0.05 + 0.035 * rise)
      torso.rotation.z = rad(mix(1.5 * Math.sin(p.t * 0.8), -24 - 5 * Math.cos(tau * (ph - 0.1)) + 5, go)) - horse.body.rotation.z * 0.6
      head.rotation.z = rad(mix(0, 15, go))
      head.rotation.y = rad((1 - go) * 22 * Math.sin(p.t * 0.33))
      for (let i = 0; i < 2; i++) {
        arms[i * 2].rotation.z = rad(mix(8, 34 + 7 * Math.sin(tau * (ph - 0.3)), go))
        arms[i * 2 + 1].rotation.z = rad(mix(4, 2 - 9 * Math.sin(tau * (ph - 0.3)), go))
        legs[i * 2].rotation.z = rad(go * (4 + 3 * rise))
        legs[i * 2 + 1].rotation.z = rad(mix(0, -16 + 5 * rise, go))
      }
      lamp.set(p.night, p.t)
      dust.feed(p.dt, go > 0.6 ? 7 : 0, () => {
        const z = (Math.random() - 0.5) * 0.5
        dust.emit([-0.6 - Math.random() * 0.3, 0.05, z], [-1.4 - Math.random(), 0.35 + Math.random() * 0.4, z * 1.5], 0.055 + Math.random() * 0.04, 0.7 + Math.random() * 0.3)
      })
      dust.step(p.dt, 1.6)
    },
  }
}
