// The foot courier: a postman in a sepia coat and oxblood cape, satchel on the hip, a brass-shod staff in hand.
import * as THREE from 'three'
import { Lamp, PAL, Sculpt, mix, pivot, rad, type Courier, type Pose } from './kit'

export function makeWalker(): Courier {
  const root = new THREE.Group()
  const s = new Sculpt()
  const hips = pivot([0, 0.93, 0], root)

  // legs: breeches, cream stockings, black buckled shoes
  const legs: { thigh: THREE.Group; shin: THREE.Group; foot: THREE.Group }[] = []
  for (const z of [-0.1, 0.1]) {
    const thigh = pivot([0, 0, z], hips)
    s.limb([0, 0.02, 0], [0, -0.44, 0], 0.085, 0.065, PAL.tan, 8)
    thigh.add(s.mesh())
    const shin = pivot([0, -0.44, 0], thigh)
    s.limb([0, 0, 0], [0, -0.42, 0], 0.06, 0.045, PAL.cream, 7)
    s.cyl(0.066, 0.066, 0.05, PAL.oxblood, [0, -0.02, 0], undefined, 7) // garter
    shin.add(s.mesh())
    const foot = pivot([0, -0.44, 0], shin)
    s.box([0.24, 0.07, 0.1], PAL.black, [0.06, -0.02, 0])
    s.box([0.04, 0.02, 0.06], PAL.brass, [0.1, 0.02, 0])
    foot.add(s.mesh())
    legs.push({ thigh, shin, foot })
  }

  // torso: long coat with skirts, oxblood shoulder cape, satchel on the left hip on a strap from the right shoulder
  const torso = pivot([0, 0.02, 0], hips)
  s.lathe([[0.0, -0.02], [0.17, -0.02], [0.19, 0.12], [0.2, 0.3], [0.2, 0.46], [0.13, 0.56], [0, 0.58]], PAL.sepia, [0, 0, 0], undefined, 12)
  s.lathe([[0.17, 0.02], [0.23, -0.2], [0.27, -0.42], [0.0, -0.42]], PAL.sepiaDark, [-0.02, 0, 0], undefined, 12) // coat skirt
  s.lathe([[0.1, 0.6], [0.25, 0.5], [0.31, 0.3], [0.0, 0.3]], PAL.oxblood, [0, 0, 0], undefined, 12)           // cape
  s.torus(0.19, 0.025, PAL.leather, [0, 0.06, 0], [90, 0, 0], 12, 5)                                           // belt
  s.box([0.04, 0.05, 0.06], PAL.brass, [0.19, 0.06, 0])
  s.limb([0.1, 0.5, 0.17], [0.05, 0.02, -0.25], 0.022, 0.022, PAL.leather, 5, false)                           // strap
  s.limb([-0.1, 0.5, 0.15], [-0.08, 0.02, -0.25], 0.022, 0.022, PAL.leather, 5, false)
  s.box([0.3, 0.26, 0.11], PAL.leather, [0, -0.08, -0.26])                                                     // satchel
  s.box([0.31, 0.12, 0.12], PAL.sepiaDark, [0, 0.0, -0.265])
  s.ball(0.035, PAL.brass, [0.0, -0.04, -0.33], undefined, 6)
  s.box([0.12, 0.1, 0.02], PAL.paper, [0.06, 0.08, -0.21], [0, 0, 12])                                         // letters peeping out
  torso.add(s.mesh())

  const head = pivot([0, 0.6, 0], torso)
  s.cyl(0.06, 0.07, 0.08, PAL.skin, [0, 0.02, 0], undefined, 7)
  s.ball(0.12, PAL.skin, [0.01, 0.15, 0], [1, 1.08, 0.95], 10)
  s.ball(0.028, PAL.skin, [0.125, 0.14, 0], undefined, 5)                    // nose
  s.ball(0.115, PAL.sepiaDark, [-0.03, 0.17, 0], [1, 0.95, 1.02], 9)          // hair
  s.cyl(0.33, 0.33, 0.025, PAL.black, [0, 0.25, 0], undefined, 16)            // broad brim
  s.lathe([[0.13, 0], [0.12, 0.13], [0.08, 0.17], [0, 0.18]], PAL.black, [0, 0.26, 0], undefined, 12)
  s.cyl(0.135, 0.135, 0.04, PAL.oxblood, [0, 0.29, 0], undefined, 12)          // hat band
  s.plate([[0, 0], [-0.12, 0.08], [-0.28, 0.14], [-0.16, 0.04]], 0.02, PAL.cream, [-0.06, 0.32, 0.1])  // feather
  head.add(s.mesh())

  const arms: { up: THREE.Group; fore: THREE.Group }[] = []
  for (const z of [-1, 1]) {
    const up = pivot([0, 0.47, z * 0.23], torso)
    s.ball(0.075, PAL.sepia, [0, 0, 0], undefined, 7)
    s.limb([0, 0, 0], [0, -0.3, 0], 0.065, 0.055, PAL.sepia, 7)
    up.add(s.mesh())
    const fore = pivot([0, -0.3, 0], up)
    s.limb([0, 0, 0], [0, -0.26, 0], 0.055, 0.045, PAL.sepia, 7)
    s.cyl(0.058, 0.058, 0.06, PAL.cream, [0, -0.25, 0], undefined, 7)
    s.ball(0.05, PAL.skin, [0, -0.31, 0], undefined, 6)
    fore.add(s.mesh())
    arms.push({ up, fore })
  }
  // the staff, held in the right hand
  const staff = pivot([0, -0.31, 0], arms[1].fore)
  s.cyl(0.024, 0.026, 1.7, PAL.leather, [0, 0.0, 0], undefined, 6)
  s.ball(0.045, PAL.brass, [0, 0.86, 0], undefined, 7)
  s.cone(0.026, 0.08, PAL.iron, [0, -0.88, 0], [180, 0, 0], 6)
  staff.add(s.mesh())
  // a little lantern hung from the satchel for the night roads
  const lamp = new Lamp(0.04, [0.12, -0.22, -0.3], torso, true)
  s.cyl(0.026, 0.04, 0.08, PAL.brassDark, [0.12, -0.22, -0.3], undefined, 6)
  torso.add(s.mesh())

  let ph = 0
  const tau = Math.PI * 2
  return {
    root, metres: 2.6, span: 2, wheelbase: 0.8, shadow: 'cast', blob: [0.9, 0.8],
    update(p: Pose) {
      const go = p.go
      ph = (ph + p.dt * 0.9 * (0.3 + 0.7 * go)) % 1
      const a = tau * ph
      for (let i = 0; i < 2; i++) {
        const q = a + (i ? Math.PI : 0)
        const L = legs[i]
        const swing = 26 * Math.sin(q)
        // the knee folds as the leg swings through, straight at the strike
        const knee = -Math.max(0, Math.sin(q + 1.2)) * 52 - 4
        L.thigh.rotation.z = rad(mix(i ? -2 : 3, swing, go))
        L.shin.rotation.z = rad(mix(-2, knee, go))
        L.foot.rotation.z = rad(mix(0, Math.max(-14, -swing * 0.4) - knee * 0.25, go))
        L.thigh.rotation.x = rad(i ? -3 : 3)
      }
      // up over each straight leg, down at each stride: twice a stride
      hips.position.y = 0.93 + go * (0.03 * Math.cos(2 * a) - 0.015) + (1 - go) * 0.004 * Math.sin(p.t * 1.3)
      hips.rotation.y = rad(go * 6 * Math.sin(a))
      torso.rotation.y = rad(-go * 9 * Math.sin(a))
      torso.rotation.z = rad(mix(0, -7, go))
      torso.rotation.x = rad(go * 2.5 * Math.sin(a))
      head.rotation.z = rad(mix(-3, 5, go))
      head.rotation.y = rad((1 - go) * 28 * Math.sin(p.t * 0.4) * Math.max(0, Math.sin(p.t * 0.17)) + go * 6 * Math.sin(a))
      // left arm swings against the left leg; the right carries the staff, planting it every stride
      const la = arms[0], ra = arms[1]
      la.up.rotation.z = rad(mix(2, -24 * Math.sin(a), go))
      la.up.rotation.x = rad(-8)
      la.fore.rotation.z = rad(mix(6, 22 + 12 * Math.sin(a), go))
      const plant = Math.sin(a + 0.4)
      ra.up.rotation.z = rad(mix(18, 22 + 16 * plant, go))
      ra.up.rotation.x = rad(mix(12, 14, go))
      ra.fore.rotation.z = rad(mix(62, 50 + 12 * plant, go))
      staff.rotation.z = rad(mix(-78, -70 - 10 * plant, go))
      staff.rotation.x = rad(-8)
      lamp.set(p.night, p.t)
    },
  }
}
