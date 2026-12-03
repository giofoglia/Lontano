// A small sculpting kit for the 3D couriers: painted lead figures built from primitives.
// Every rigid part is one merged mesh with vertex colours, so a whole rig costs a few dozen draw calls.
// Model space: +X forward, +Y up, +Z to the courier's right; units are roughly metres.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type V3 = [number, number, number]

export const PAL = {
  ink: 0x2a1c12, black: 0x1f1813, iron: 0x3d3632, steel: 0x77706a,
  sepia: 0x6b4a2e, sepiaDark: 0x4a3220, sepiaLight: 0x9a7a52, tan: 0xb89466, leather: 0x7d5230,
  oxblood: 0x8c1f1f, oxbloodDark: 0x5e1414, oxbloodLight: 0xa83a2e,
  brass: 0xc9a24a, brassDark: 0x94712a,
  cream: 0xf1e3c2, creamDark: 0xd8c59c, paper: 0xf6ecd4,
  green: 0x34493a, greenDark: 0x24342a, blue: 0x4d6470, blueDark: 0x35464f,
  skin: 0xd9a57c, chestnut: 0x7a4426, bay: 0x55301c, dapple: 0xb5ad9c, dun: 0xb08a55,
  slate: 0x8c8c88, slateDark: 0x5c5d5e, dove: 0xd9d4c6,
}

const DEG = Math.PI / 180
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3()
const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _c = new THREE.Color()

function xf(at: V3 = [0, 0, 0], rot?: V3, scale?: V3): THREE.Matrix4 {
  _e.set((rot?.[0] ?? 0) * DEG, (rot?.[1] ?? 0) * DEG, (rot?.[2] ?? 0) * DEG, 'ZYX')
  _q.setFromEuler(_e)
  return _m.compose(_p.set(at[0], at[1], at[2]), _q, _s.set(scale?.[0] ?? 1, scale?.[1] ?? 1, scale?.[2] ?? 1))
}

let paintMat: THREE.MeshLambertMaterial | null = null
/** the one material of all painted parts */
export function paint(): THREE.MeshLambertMaterial {
  if (!paintMat) { paintMat = new THREE.MeshLambertMaterial({ vertexColors: true }); paintMat.userData.shared = true }
  return paintMat
}

export class Sculpt {
  private parts: THREE.BufferGeometry[] = []

  add(g: THREE.BufferGeometry, color: number, m?: THREE.Matrix4): this {
    const geo = g.index ? g.toNonIndexed() : g
    if (geo !== g) g.dispose()
    geo.deleteAttribute('uv')
    if (m) geo.applyMatrix4(m)
    const n = geo.attributes.position.count
    _c.set(color)
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { arr[i * 3] = _c.r; arr[i * 3 + 1] = _c.g; arr[i * 3 + 2] = _c.b }
    geo.setAttribute('color', new THREE.BufferAttribute(arr, 3))
    this.parts.push(geo)
    return this
  }
  box(size: V3, color: number, at?: V3, rot?: V3): this {
    return this.add(new THREE.BoxGeometry(size[0], size[1], size[2]), color, xf(at, rot))
  }
  /** cylinder along Y: r1 at the top, r2 at the bottom */
  cyl(r1: number, r2: number, h: number, color: number, at?: V3, rot?: V3, seg = 10, open = false): this {
    return this.add(new THREE.CylinderGeometry(r1, r2, h, seg, 1, open), color, xf(at, rot))
  }
  ball(r: number, color: number, at?: V3, scale?: V3, seg = 10, rot?: V3): this {
    return this.add(new THREE.SphereGeometry(r, seg, Math.max(4, Math.round(seg * 0.7))), color, xf(at, rot, scale))
  }
  cone(r: number, h: number, color: number, at?: V3, rot?: V3, seg = 8): this {
    return this.add(new THREE.ConeGeometry(r, h, seg), color, xf(at, rot))
  }
  torus(R: number, r: number, color: number, at?: V3, rot?: V3, seg = 14, tube = 6, arc = Math.PI * 2): this {
    return this.add(new THREE.TorusGeometry(R, r, tube, seg, arc), color, xf(at, rot))
  }
  /** a tapered, round-ended limb from a (radius ra) to b (radius rb) */
  limb(a: V3, b: V3, ra: number, rb: number, color: number, seg = 8, caps = true): this {
    _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const len = _d.length() || 1e-4
    _q.setFromUnitVectors(_up, _d.normalize())
    _m.compose(_p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, _s.set(1, 1, 1))
    this.add(new THREE.CylinderGeometry(rb, ra, len, seg, 1, true), color, _m)
    if (caps) {
      this.add(new THREE.SphereGeometry(ra, seg, 4), color, xf(a))
      this.add(new THREE.SphereGeometry(rb, seg, 4), color, xf(b))
    }
    return this
  }
  /** a solid of revolution around Y from [radius, y] pairs */
  lathe(pts: [number, number][], color: number, at?: V3, rot?: V3, seg = 12): this {
    return this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), color, xf(at, rot))
  }
  /** a flat plate cut from an outline in the XY plane, `depth` thick and centred on Z */
  plate(outline: [number, number][], depth: number, color: number, at?: V3, rot?: V3): this {
    const shape = new THREE.Shape(outline.map(p => new THREE.Vector2(p[0], p[1])))
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 4 })
    g.translate(0, 0, -depth / 2)
    return this.add(g, color, xf(at, rot))
  }
  mesh(mat: THREE.Material = paint()): THREE.Mesh {
    const geo = this.parts.length ? mergeGeometries(this.parts, false) : new THREE.BufferGeometry()
    for (const p of this.parts) p.dispose()
    this.parts = []
    return new THREE.Mesh(geo, mat)
  }
  /** the merged mesh inside a pivot group placed at `at` */
  joint(at: V3 = [0, 0, 0], parent?: THREE.Object3D): THREE.Group {
    const g = new THREE.Group()
    g.position.set(at[0], at[1], at[2])
    g.add(this.mesh())
    parent?.add(g)
    return g
  }
}

export function pivot(at: V3, parent?: THREE.Object3D): THREE.Group {
  const g = new THREE.Group()
  g.position.set(at[0], at[1], at[2])
  parent?.add(g)
  return g
}

/** A periodic curve through [phase, value] keys (phases ascending in 0..1), eased between them. */
export function cycle(keys: [number, number][]): (ph: number) => number {
  const n = keys.length
  return (ph: number) => {
    const p = ph - Math.floor(ph)
    let i = n - 1
    for (let k = 0; k < n; k++) if (keys[k][0] <= p) i = k; else break
    if (p < keys[0][0]) i = n - 1
    const a = keys[i], b = keys[(i + 1) % n]
    let span = b[0] - a[0]; if (span <= 0) span += 1
    let d = p - a[0]; if (d < 0) d += 1
    const f = span > 0 ? d / span : 0
    const e = f * f * (3 - 2 * f)
    return a[1] + (b[1] - a[1]) * e
  }
}

export const rad = (deg: number) => deg * DEG
export const mix = (a: number, b: number, f: number) => a + (b - a) * f
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x))

/** A lamp: dull glass by day, a warm flame with a soft halo (and real light on the figure) by night. */
export class Lamp {
  readonly group = new THREE.Group()
  private glass: THREE.MeshBasicMaterial
  private halo: THREE.MeshBasicMaterial
  private light: THREE.PointLight | null = null
  constructor(r: number, at: V3, parent: THREE.Object3D, withLight = false) {
    this.glass = new THREE.MeshBasicMaterial({ color: 0x8a7648 })
    this.halo = new THREE.MeshBasicMaterial({ color: 0xffc860, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    const a = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), this.glass)
    const b = new THREE.Mesh(new THREE.SphereGeometry(r * 3.2, 10, 8), this.halo)
    a.userData.noShadow = b.userData.noShadow = true
    this.group.add(a, b)
    if (withLight) { this.light = new THREE.PointLight(0xffc070, 0, 7, 1.6); this.group.add(this.light) }
    this.group.position.set(at[0], at[1], at[2])
    parent.add(this.group)
  }
  set(night: number, t: number) {
    const flick = 0.9 + 0.1 * Math.sin(t * 11) * Math.sin(t * 7.3)
    this.glass.color.setRGB(mix(0.25, 1.0, night), mix(0.18, 0.78, night), mix(0.07, 0.32, night))
    this.halo.opacity = 0.34 * night * flick
    if (this.light) this.light.intensity = 9 * night * flick
  }
}

/** Soft puffs (smoke, steam, dust) as one instanced mesh of little faceted clouds. */
export class Puffs {
  readonly mesh: THREE.InstancedMesh
  private age: Float32Array
  private life: Float32Array
  private pos: Float32Array
  private vel: Float32Array
  private size: Float32Array
  private next = 0
  private acc = 0
  private dummy = new THREE.Object3D()
  /** optional mapping of a puff's rest position, e.g. to bend a smoke trail along the track */
  warp: ((p: THREE.Vector3, age: number) => void) | null = null
  readonly n: number
  constructor(n: number, color: number, opacity: number, parent: THREE.Object3D) {
    this.n = n
    const mat = new THREE.MeshLambertMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 })
    this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat, n)
    this.mesh.frustumCulled = false
    this.mesh.userData.noShadow = true
    this.age = new Float32Array(n).fill(1e9)
    this.life = new Float32Array(n).fill(1)
    this.pos = new Float32Array(n * 3); this.vel = new Float32Array(n * 3); this.size = new Float32Array(n)
    parent.add(this.mesh)
    this.step(0)
  }
  emit(at: V3, vel: V3, size: number, life: number) {
    const i = this.next; this.next = (i + 1) % this.n
    this.age[i] = 0; this.life[i] = life; this.size[i] = size
    this.pos.set(at, i * 3); this.vel.set(vel, i * 3)
  }
  /** emits `rate` puffs a second through `make` */
  feed(dt: number, rate: number, make: () => void) {
    if (rate <= 0) { this.acc = 0; return }
    this.acc += dt * rate
    let guard = 0
    while (this.acc >= 1 && guard++ < 4) { this.acc -= 1; make() }
    if (this.acc > 1) this.acc = 0
  }
  step(dt: number, drag = 0.6, rise = 0) {
    const d = this.dummy
    for (let i = 0; i < this.n; i++) {
      const a = (this.age[i] += dt), L = this.life[i]
      if (a >= L) { d.position.set(0, -50, 0); d.scale.setScalar(0); d.updateMatrix(); this.mesh.setMatrixAt(i, d.matrix); continue }
      const k = Math.exp(-drag * dt)
      for (let c = 0; c < 3; c++) { this.vel[i * 3 + c] *= k; this.pos[i * 3 + c] += this.vel[i * 3 + c] * dt }
      this.pos[i * 3 + 1] += rise * dt
      const f = a / L
      // swell quickly, then thin out
      const s = this.size[i] * (0.35 + 1.5 * Math.sqrt(f)) * (f > 0.6 ? 1 - Math.pow((f - 0.6) / 0.4, 2) : 1)
      d.position.set(this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2])
      if (this.warp) this.warp(d.position, a)
      d.rotation.set(a * 0.7 + i, a * 0.5 + i * 2.1, 0)
      d.scale.setScalar(Math.max(0, s))
      d.updateMatrix()
      this.mesh.setMatrixAt(i, d.matrix)
    }
    this.mesh.instanceMatrix.needsUpdate = true
  }
}

export interface SceneLights { set(night: number): void }
/** Light from the map's top-left (north-west), warm by day and cool at night. Scene axes: +X east, +Z south, +Y up. */
export function addLights(scene: THREE.Scene): SceneLights {
  const hemi = new THREE.HemisphereLight(0xfff6e2, 0x8f7350, 1.5)
  const sun = new THREE.DirectionalLight(0xfff0d2, 2.6)
  sun.position.set(-0.62, 1, -0.55)
  const fill = new THREE.DirectionalLight(0xc9d2d8, 0.55)
  fill.position.set(0.7, 0.35, 0.6)
  scene.add(hemi, sun, fill)
  const day = new THREE.Color(0xfff0d2), moon = new THREE.Color(0xa9b8dc)
  const sky = new THREE.Color(0xfff6e2), nightSky = new THREE.Color(0x8c9cc4)
  return {
    set(night: number) {
      sun.color.copy(day).lerp(moon, night); sun.intensity = mix(2.6, 1.5, night)
      hemi.color.copy(sky).lerp(nightSky, night); hemi.intensity = mix(1.5, 1.05, night)
      fill.intensity = mix(0.55, 0.3, night)
    },
  }
}
/** direction the sunlight travels (for the cast shadow) */
export const SUN_DIR: V3 = [0.62, -1, 0.55]

export interface Pose {
  /** seconds, monotonic */
  t: number
  dt: number
  /** 0 resting .. 1 under way (eased by the layer) */
  go: number
  night: number
  /** turn rate, radians a second, smoothed (positive = turning right) */
  turn: number
  /** where the route lies `d` model units behind the courier, in the courier's own frame */
  behind: (d: number) => { x: number; z: number; yaw: number }
}

export interface Courier {
  root: THREE.Group
  /** metres on the ground per model unit: the figure's size in the world (a figurine, two to three times life) */
  metres: number
  /** the extent (model units) the chase camera sees from behind: height, or wingspan for a flyer; kept above a few pixels when far out */
  span: number
  /** distance (model units) between the two route points that give the heading */
  wheelbase: number
  /** 'cast': slanted shadow of a figure on the ground; 'under': shadow straight below a flyer */
  shadow: 'cast' | 'under'
  /** length and width (model units) of the soft dark patch on the ground under the figure */
  blob: [number, number]
  update(p: Pose): void
}

export function disposeTree(root: THREE.Object3D) {
  root.traverse(o => {
    const m = o as THREE.Mesh
    if (m.geometry) m.geometry.dispose()
    const mat = m.material as THREE.Material | THREE.Material[] | undefined
    if (mat) for (const x of Array.isArray(mat) ? mat : [mat]) if (!x.userData.shared) x.dispose()
  })
}
