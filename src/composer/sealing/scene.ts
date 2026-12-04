// The candle-lit desk, in three.js. Loaded lazily by SealingCeremony (this module and three end up
// in their own chunk). Everything on screen is a pure function of a timeline Frame, see timeline.ts.
import * as THREE from 'three'
import type { LetterDesign } from '../../types'
import { fontById } from '../fonts'
import { luminance, shade } from '../geometry'
import { envelopeStyleById } from '../envelopes'
import { resolvePaper } from '../papers'
import { DROPS, DROP_FALL, DROP_FORM, TL, dropImpact, dropStart } from './timeline'
import type { Frame } from './timeline'
import {
  ENV_UNITS, RELIEF_PAD, candleGlowCanvas, envelopeBackCanvas, envelopeLiningCanvas, flapInnerCanvas, flapOuterCanvas,
  glowCanvas, handleWoodCanvas, letterCanvas, reliefCanvases, shadowCanvas, woodCanvas,
} from './textures'
import type { EnvelopeLook } from './textures'
import { waxFinish } from './wax'

export interface SceneInput {
  canvas: HTMLCanvasElement
  design: LetterDesign
  senderName: string
  senderPlace: string
  /** white-on-transparent emblem, upright (see emblem.ts) */
  emblem: HTMLCanvasElement
  width: number
  height: number
  dpr: number
  /** smaller shadow map and relief texture (phones) */
  lite: boolean
}

export interface SealingScene {
  resize(width: number, height: number, dpr: number): void
  render(frame: Frame): void
  setPixelRatio(dpr: number): void
  stats(): { calls: number; triangles: number; geometries: number; textures: number; programs: number; dpr: number }
  /** the WebGL context went away: GPU objects are gone, nothing may be deleted any more */
  lost(): void
  /** frees every GPU resource; returns what three still counts as alive (should be all zero) */
  dispose(): { geometries: number; textures: number }
}

// ---------------------------------------------------------------- small maths
const PI = Math.PI
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const seg = (s: number, a: number, b: number) => clamp01((s - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)
const smoother = (t: number) => t * t * t * (t * (6 * t - 15) + 10)
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const inQuad = (t: number) => t * t
const sq = (x: number) => x * x
const h1 = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
/** smooth 1D value noise in 0..1 */
const vnoise = (x: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return h1(i) * (1 - u) + h1(i + 1) * u }

// ---------------------------------------------------------------- layout of the desk (1 unit is about 7 cm)
const ENV_W = 3.2, ENV_H = 2.1
const Y_BASE = 0.004, Y_LETTER = 0.011, Y_BODY = 0.018, Y_FLAP = 0.024
const SEAL = new THREE.Vector3(0, Y_FLAP + 0.0015, (117 - 105) / 100)
const CANDLE = new THREE.Vector3(-1.98, 0, -1.5)
const FLAME_Y = 1.86
const FLAME = new THREE.Vector3(CANDLE.x, FLAME_Y, CANDLE.z)
const STAMP_R = 0.21
const STAMP_REST = new THREE.Vector3(2.22, 0, -0.62)
const STICK_L = 1.7, STICK_R = 0.085
const STICK_REST_TIP = new THREE.Vector3(1.95, STICK_R + 0.002, 0.78)
const STICK_REST_AXIS = new THREE.Vector3(0.52, 0, -0.85).normalize()
const UP = new THREE.Vector3(0, 1, 0)

const FLAME_VERT = /* glsl */`
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`

const NOISE_GLSL = /* glsl */`
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}`

const FLAME_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uGust;
${NOISE_GLSL}
void main() {
  float y = vUv.y;
  float x = (vUv.x - 0.5) * 2.0;
  float t = uTime;
  // the flame breathes: it stretches and shortens a little
  float len = 0.84 + 0.06 * sin(t * 9.1 + 1.3 * sin(t * 2.3)) + 0.07 * noise(vec2(t * 3.1, 7.0)) + uGust * 0.08;
  float yy = y / len;
  // sideways sway that grows towards the tip
  float sway = (noise(vec2(y * 2.2 - t * 2.6, t * 0.6)) - 0.5) * 0.46 + (noise(vec2(y * 5.5 - t * 5.0, 4.0 + t)) - 0.5) * 0.18;
  sway += uGust * 0.4 * sin(t * 13.0);
  x -= sway * yy * yy;
  float w = 0.62 * pow(clamp(yy, 0.0, 1.0), 0.45) * pow(clamp(1.0 - yy, 0.0, 1.0), 0.8);
  w = max(w, 0.11 * (1.0 - smoothstep(0.0, 0.13, yy)));
  float d = abs(x) / max(w, 0.0001);
  float body = (1.0 - smoothstep(0.58, 1.0, d)) * step(yy, 1.0) * smoothstep(0.0, 0.035, y);
  float core = 1.0 - smoothstep(0.0, 0.8, d);
  vec3 cEdge = vec3(1.0, 0.40, 0.05);
  vec3 cMid = vec3(1.0, 0.72, 0.24);
  vec3 cCore = vec3(1.0, 0.96, 0.80);
  vec3 col = mix(cEdge, cMid, smoothstep(0.05, 0.55, core));
  float hot = smoothstep(0.3, 0.85, core) * smoothstep(0.12, 0.34, yy) * (1.0 - 0.5 * smoothstep(0.62, 1.0, yy));
  col = mix(col, cCore, hot);
  // blue mantle at the base and the dim zone around the wick
  float base = 1.0 - smoothstep(0.03, 0.28, yy);
  col = mix(col, vec3(0.15, 0.36, 1.0), base * (0.4 + 0.6 * smoothstep(0.2, 0.95, d)));
  float dim = base * (1.0 - smoothstep(0.1, 0.8, d));
  float alpha = body * (1.0 - 0.7 * dim) * mix(1.0, 0.72, smoothstep(0.55, 1.0, yy));
  gl_FragColor = vec4(col * alpha * 1.2, alpha);
}`

const SMOKE_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uOpacity;
${NOISE_GLSL}
void main() {
  float y = vUv.y;
  float x = (vUv.x - 0.5) * 2.0;
  float t = uTime;
  float n = noise(vec2(x * 1.4 + sin(y * 3.0 + t * 0.5) * 0.6, y * 3.0 - t * 0.7));
  float n2 = noise(vec2(x * 4.0 + n * 2.0, y * 7.0 - t * 1.4));
  float centre = sin(y * 4.2 - t * 0.9) * 0.26 * y + (n - 0.5) * 0.55 * y;
  float dd = abs(x - centre);
  float a = (1.0 - smoothstep(0.0, 0.07 + 0.38 * y, dd)) * (0.35 + 0.65 * n2) * smoothstep(0.0, 0.12, y) * (1.0 - smoothstep(0.35, 1.0, y));
  a *= uOpacity;
  gl_FragColor = vec4(vec3(0.80, 0.72, 0.62) * a, a);
}`

export function createSealingScene(input: SceneInput): SealingScene {
  const { design } = input
  const envd = design.envelope
  const style = envelopeStyleById(envd.styleId)
  const envColor = /^#[0-9a-f]{6}$/i.test(envd.color || '') ? envd.color : style.color
  const dark = luminance(envColor) < 0.4
  const font = fontById(design.fontId)
  const look: EnvelopeLook = {
    color: envColor, dark, edge: shade(envColor, dark ? 0.25 : -0.22), border: style.border, lining: style.lining,
    ink: dark && luminance(design.inkColor) < 0.4 ? '#f1e8d6' : design.inkColor,
    family: font.family, fontScale: font.scale, name: input.senderName, place: input.senderPlace,
    paperColor: resolvePaper(design).color, inkColor: design.inkColor,
  }
  const finish = waxFinish(envd.sealColor)

  const renderer = new THREE.WebGLRenderer({ canvas: input.canvas, antialias: !input.lite || input.dpr < 2, alpha: false, stencil: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(input.dpr)
  renderer.setSize(input.width, input.height, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.18
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  // on a phone the six-sided candle shadow is redrawn only when something in the scene has moved
  if (input.lite) renderer.shadowMap.autoUpdate = false
  let shadowAt = NaN, shadowWall = -1
  const BG = 0x070403
  renderer.setClearColor(BG, 1)
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(BG)
  scene.fog = new THREE.Fog(BG, 7.5, 19)

  // ---- resource bookkeeping, so that dispose() can free every GPU object
  const geos: THREE.BufferGeometry[] = []
  const mats: THREE.Material[] = []
  const texs: THREE.Texture[] = []
  const G = <T extends THREE.BufferGeometry>(g: T) => { geos.push(g); return g }
  const M = <T extends THREE.Material>(m: T) => { mats.push(m); return m }
  const canvasTex = (c: HTMLCanvasElement, srgb = true) => {
    const t = new THREE.CanvasTexture(c)
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = maxAniso
    texs.push(t)
    return t
  }

  // ---------------------------------------------------------------- environment (reflections in brass and wax)
  let envRT: THREE.WebGLRenderTarget | null = null
  let contextLost = false
  const buildEnvironment = () => {
    const s = new THREE.Scene()
    const made: (THREE.BufferGeometry | THREE.Material)[] = []
    const add = (geo: THREE.BufferGeometry, color: [number, number, number], side: THREE.Side = THREE.FrontSide) => {
      const mat = new THREE.MeshBasicMaterial({ side })
      mat.color.setRGB(color[0], color[1], color[2])
      made.push(geo, mat)
      const m = new THREE.Mesh(geo, mat)
      s.add(m)
      return m
    }
    add(new THREE.SphereGeometry(30, 24, 12), [0.02, 0.012, 0.008], THREE.BackSide)
    // the flame and its halo
    add(new THREE.SphereGeometry(0.16, 12, 8), [46, 26, 9]).position.copy(FLAME)
    add(new THREE.SphereGeometry(0.75, 16, 10), [1.6, 0.75, 0.22]).position.copy(FLAME)
    // the desk, brighter where the candle stands
    const desk = add(new THREE.PlaneGeometry(40, 40), [0.07, 0.03, 0.013]); desk.rotation.x = -PI / 2; desk.position.y = -0.02
    const pool = add(new THREE.CircleGeometry(3.2, 24), [0.42, 0.19, 0.07]); pool.rotation.x = -PI / 2; pool.position.set(CANDLE.x, -0.01, CANDLE.z)
    // a tall window with moonlight, far to the right, and a dim warm wall behind the viewer
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
      const pane = add(new THREE.PlaneGeometry(1.5, 1.7), [0.5, 0.72, 1.25])
      pane.position.set(11, 3.2 + j * 1.9, -3 + i * 1.7); pane.rotation.y = -PI / 2
    }
    const wall = add(new THREE.PlaneGeometry(24, 9), [0.06, 0.035, 0.02]); wall.position.set(0, 4, 13); wall.rotation.y = PI
    const pm = new THREE.PMREMGenerator(renderer)
    const rt = pm.fromScene(s, 0.03, 0.1, 80, { size: 128, position: new THREE.Vector3(0, 0.4, 0.1) })
    pm.dispose()
    made.forEach(x => x.dispose())
    envRT = rt
    scene.environment = rt.texture
    scene.environmentIntensity = 0.9
  }
  buildEnvironment()

  // ---------------------------------------------------------------- desk
  const woodTex = canvasTex(woodCanvas())
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping
  woodTex.repeat.set(4, 4)
  const woodBump = canvasTex(woodTex.image as HTMLCanvasElement, false)
  woodBump.wrapS = woodBump.wrapT = THREE.RepeatWrapping
  woodBump.repeat.set(4, 4)
  const desk = new THREE.Mesh(
    G(new THREE.PlaneGeometry(28, 28)),
    M(new THREE.MeshStandardMaterial({ map: woodTex, bumpMap: woodBump, bumpScale: 0.6, roughness: 0.46, metalness: 0, envMapIntensity: 0.9 })),
  )
  desk.rotation.x = -PI / 2
  desk.receiveShadow = true
  scene.add(desk)

  const shadowRound = canvasTex(shadowCanvas('round'), false)
  const shadowRect = canvasTex(shadowCanvas('rect'), false)
  const contact = (tex: THREE.Texture, w: number, d: number, opacity: number) => {
    const m = new THREE.Mesh(G(new THREE.PlaneGeometry(w, d)), M(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity, depthWrite: false, color: 0x000000, fog: false })))
    m.rotation.x = -PI / 2
    m.renderOrder = 1
    return m
  }

  // ---------------------------------------------------------------- envelope and letter
  /** Flat piece in the XZ plane from a polygon that is star-shaped around its centroid; faces +Y. */
  const flat = (pts: [number, number][], uv: (x: number, z: number) => [number, number], centre?: [number, number]) => {
    const c = centre ?? [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length]
    const all = [c, ...pts]
    const pos: number[] = [], nor: number[] = [], uvs: number[] = [], idx: number[] = []
    for (const [x, z] of all) { pos.push(x, 0, z); nor.push(0, 1, 0); uvs.push(...uv(x, z)) }
    for (let i = 0; i < pts.length; i++) {
      const a = 1 + i, b = 1 + ((i + 1) % pts.length)
      const ax = all[a][0] - c[0], az = all[a][1] - c[1], bx = all[b][0] - c[0], bz = all[b][1] - c[1]
      // (a x b).y = az*bx - ax*bz; keep the triangle facing up
      if (az * bx - ax * bz > 0) idx.push(0, a, b); else idx.push(0, b, a)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    g.setIndex(idx)
    return G(g)
  }
  const EX = (u: number) => (u - 160) / 100, EZ = (v: number) => (v - 105) / 100
  const uvBody = (x: number, z: number): [number, number] => [(x + ENV_W / 2) / ENV_W, 1 - (z + ENV_H / 2) / ENV_H]
  const paperMat = (map: THREE.Texture, side: THREE.Side = THREE.FrontSide) =>
    M(new THREE.MeshStandardMaterial({ map, roughness: 0.93, metalness: 0, side, envMapIntensity: 0.35 }))

  const envelope = new THREE.Group()
  envelope.rotation.y = 0
  scene.add(envelope)
  const envShadow = contact(shadowRect, (ENV_W * 128) / 92, (ENV_H * 128) / 92, 0.6)
  envShadow.position.set(0.02, 0.0016, 0.03)
  envelope.add(envShadow)

  const rect: [number, number][] = [[-1.6, -1.05], [1.6, -1.05], [1.6, 1.05], [-1.6, 1.05]]
  const base = new THREE.Mesh(flat(rect, uvBody), paperMat(canvasTex(envelopeLiningCanvas(look))))
  base.position.y = Y_BASE
  base.receiveShadow = true
  envelope.add(base)

  const lw = ENV_UNITS.letterW / 100, lh = ENV_UNITS.letterH / 100
  const letter = new THREE.Mesh(
    flat([[-lw / 2, -lh / 2], [lw / 2, -lh / 2], [lw / 2, lh / 2], [-lw / 2, lh / 2]], (x, z) => [(x + lw / 2) / lw, 1 - (z + lh / 2) / lh]),
    paperMat(canvasTex(letterCanvas(look))),
  )
  letter.receiveShadow = true
  envelope.add(letter)
  const LETTER_Z0 = -1.72, LETTER_Z1 = -0.03

  const body = new THREE.Mesh(
    flat([[EX(0), EZ(0)], [EX(160), EZ(104)], [EX(320), EZ(0)], [EX(320), EZ(210)], [EX(0), EZ(210)]], uvBody, [0, 0.45]),
    paperMat(canvasTex(envelopeBackCanvas(look))),
  )
  body.position.y = Y_BODY
  body.receiveShadow = true
  envelope.add(body)

  const flapPts: [number, number][] = [[0, 0], [320, 0], [173, 113]]
  for (const t of [0.2, 0.4, 0.5, 0.6, 0.8]) {
    const a = 1 - t
    flapPts.push([a * a * 173 + 2 * a * t * 160 + t * t * 147, a * a * 113 + 2 * a * t * 123 + t * t * 113])
  }
  flapPts.push([147, 113])
  const flapGeo = flat(flapPts.map(([u, v]) => [EX(u), v / 100] as [number, number]), (x, z) => [(x + 1.6) / 3.2, 1 - (z * 100) / ENV_UNITS.flapH], [0, 0.4])
  const flapPivot = new THREE.Group()
  flapPivot.position.set(0, Y_FLAP, -ENV_H / 2)
  const flapOuter = new THREE.Mesh(flapGeo, paperMat(canvasTex(flapOuterCanvas(look))))
  flapOuter.castShadow = true
  flapOuter.receiveShadow = true
  ;(flapOuter.material as THREE.MeshStandardMaterial).shadowSide = THREE.DoubleSide
  const flapGlow = flapOuter.material as THREE.MeshStandardMaterial
  flapGlow.emissive = new THREE.Color(look.color).multiply(new THREE.Color(1, 0.62, 0.3))
  flapGlow.emissiveIntensity = 0
  const flapInner = new THREE.Mesh(flapGeo, paperMat(canvasTex(flapInnerCanvas(look)), THREE.BackSide))
  flapInner.receiveShadow = true
  flapPivot.add(flapOuter, flapInner)
  envelope.add(flapPivot)

  // ---------------------------------------------------------------- candle
  const candle = new THREE.Group()
  candle.position.copy(CANDLE)
  scene.add(candle)
  const brass = M(new THREE.MeshStandardMaterial({ color: 0xc79a45, metalness: 1, roughness: 0.27, envMapIntensity: 1.5 }))
  const V2 = (r: number, y: number) => new THREE.Vector2(r, y)
  const holder = new THREE.Mesh(G(new THREE.LatheGeometry([
    V2(0, 0), V2(0.5, 0), V2(0.545, 0.03), V2(0.565, 0.085), V2(0.55, 0.105), V2(0.515, 0.075), V2(0.26, 0.045), V2(0.228, 0.07),
    V2(0.222, 0.3), V2(0.262, 0.318), V2(0.262, 0.345), V2(0.195, 0.345), V2(0.19, 0.1), V2(0, 0.1),
  ], 44)), brass)
  holder.castShadow = true
  holder.receiveShadow = true
  const ring = new THREE.Mesh(G(new THREE.TorusGeometry(0.125, 0.026, 10, 26)), brass)
  const ringA = PI * 1.12
  ring.position.set(Math.cos(ringA) * 0.66, 0.115, Math.sin(ringA) * 0.66)
  ring.rotation.y = -ringA
  ring.castShadow = true
  candle.add(holder, ring)
  const holderShadow = contact(shadowRound, 2.5, 2.5, 0.62)
  holderShadow.position.y = 0.0018
  candle.add(holderShadow)

  const glowTexV = canvasTex(candleGlowCanvas())
  const tallowMat = M(new THREE.MeshPhysicalMaterial({
    color: 0xe8d6ae, roughness: 0.5, metalness: 0, sheen: 0.4, sheenColor: new THREE.Color(0xffd9a0), sheenRoughness: 0.6,
    emissive: 0xffffff, emissiveMap: glowTexV, emissiveIntensity: 0.9, envMapIntensity: 0.6,
  }))
  const candleGeo = G(new THREE.LatheGeometry([
    V2(0.17, 0.1), V2(0.172, 0.16), V2(0.172, 0.6), V2(0.172, 1.0), V2(0.172, 1.3), V2(0.172, 1.44), V2(0.168, 1.49), V2(0.156, 1.516),
    V2(0.136, 1.522), V2(0.11, 1.512), V2(0.075, 1.496), V2(0, 1.49),
  ], 40))
  {
    const p = candleGeo.attributes.position as THREE.BufferAttribute, uv = candleGeo.attributes.uv as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      const a = Math.atan2(z, x)
      const top = smooth(seg(y, 1.36, 1.5))
      // an uneven, slightly slumped rim
      p.setY(i, y + top * (0.012 * Math.sin(2 * a + 1) + 0.006 * Math.sin(3 * a + 2.4) - 0.02 * Math.exp(-sq(Math.atan2(Math.sin(a - 0.9), Math.cos(a - 0.9))) * 2.2)))
      uv.setY(i, clamp01((y - 0.1) / 1.42))
    }
    candleGeo.computeVertexNormals()
  }
  const candleBody = new THREE.Mesh(candleGeo, tallowMat)
  // no cast shadow: a point light at the flame would throw a hard black disc around the foot of the candle,
  // where a real flame (a soft, tall source over translucent wax) only leaves a gentle dimness
  candleBody.receiveShadow = true
  candle.add(candleBody)
  const dripMat = M(new THREE.MeshPhysicalMaterial({ color: 0xe9dcc0, roughness: 0.42, emissive: 0x6a3208, emissiveIntensity: 0.5, envMapIntensity: 0.6 }))
  // runs of wax down the side: a tapering bead, half sunk into the candle
  const dripGeo = G(new THREE.SphereGeometry(1, 12, 10))
  {
    const p = dripGeo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      // teardrop: heavy at the bottom, drawn out to a thin trail above
      const k = y > 0 ? 1 - 0.72 * smooth(clamp01(y)) : 1
      p.setXYZ(i, p.getX(i) * k, y > 0 ? y * 3.2 : y, p.getZ(i) * k)
    }
    dripGeo.computeVertexNormals()
  }
  for (const [a, top, len, w] of [[0.9, 1.5, 0.3, 0.036], [2.5, 1.5, 0.14, 0.03], [4.25, 1.49, 0.5, 0.04], [5.5, 1.5, 0.1, 0.026], [3.3, 1.2, 0.2, 0.028]] as const) {
    const d = new THREE.Mesh(dripGeo, dripMat)
    d.position.set(Math.cos(a) * 0.166, top - len, Math.sin(a) * 0.166)
    d.scale.set(w, len / 3.2, w * 0.62)
    d.rotation.y = -a + PI / 2
    candle.add(d)
  }
  const meltPool = new THREE.Mesh(G(new THREE.CircleGeometry(0.112, 28)), M(new THREE.MeshPhysicalMaterial({
    color: 0xf2d79a, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0xc06a1a, emissiveIntensity: 0.75, envMapIntensity: 1.2,
  })))
  meltPool.rotation.x = -PI / 2
  meltPool.position.y = 1.503
  candle.add(meltPool)
  const wickCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.49, 0), new THREE.Vector3(0.003, 1.56, 0), new THREE.Vector3(0.018, 1.62, 0.004), new THREE.Vector3(0.042, 1.655, 0.008)])
  const wick = new THREE.Mesh(G(new THREE.TubeGeometry(wickCurve, 10, 0.011, 6)), M(new THREE.MeshStandardMaterial({ color: 0x120d09, roughness: 1 })))
  const ember = new THREE.Mesh(G(new THREE.SphereGeometry(0.012, 8, 6)), M(new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.6, 0.42, 0.08), fog: false })))
  ember.position.set(0.042, 1.655, 0.008)
  candle.add(wick, ember)

  const flameMat = M(new THREE.ShaderMaterial({
    vertexShader: FLAME_VERT, fragmentShader: FLAME_FRAG, uniforms: { uTime: { value: 0 }, uGust: { value: 0 } },
    transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false,
  }))
  const flameGeo = G(new THREE.PlaneGeometry(0.56, 0.6))
  flameGeo.translate(0, 0.3, 0)
  const flame = new THREE.Mesh(flameGeo, flameMat)
  flame.position.set(0.01, 1.575, 0)
  flame.renderOrder = 6
  candle.add(flame)
  const smokeMat = M(new THREE.ShaderMaterial({
    vertexShader: FLAME_VERT, fragmentShader: SMOKE_FRAG, uniforms: { uTime: { value: 0 }, uOpacity: { value: 0.11 } },
    transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false,
  }))
  const smokeGeo = G(new THREE.PlaneGeometry(0.7, 1.9))
  smokeGeo.translate(0, 0.95, 0)
  const smoke = new THREE.Mesh(smokeGeo, smokeMat)
  smoke.position.set(0.01, 2.08, 0)
  smoke.renderOrder = 5
  candle.add(smoke)
  const glowTex = canvasTex(glowCanvas())
  const halo = (scale: number, opacity: number) => {
    const sp = new THREE.Sprite(M(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, opacity, fog: false, toneMapped: false })))
    sp.scale.setScalar(scale)
    sp.position.set(0.01, FLAME_Y - 0.02, 0)
    sp.renderOrder = 7
    candle.add(sp)
    return sp
  }
  const halo1 = halo(1.25, 0.5), halo2 = halo(4.6, 0.16)

  // the candle is the key light and the only shadow caster
  const key = new THREE.PointLight(0xffa858, 16, 0, 2)
  key.position.copy(FLAME)
  key.castShadow = true
  key.shadow.mapSize.setScalar(input.lite ? 512 : 1024)
  key.shadow.camera.near = 0.06
  key.shadow.camera.far = 14
  key.shadow.bias = -0.0025
  key.shadow.normalBias = 0.012
  key.shadow.radius = input.lite ? 3 : 4
  scene.add(key)
  // a dim cool fill: moonlight from a window to the right, and a breath of ambient
  const fill = new THREE.DirectionalLight(0x7f95c8, 0.42)
  fill.position.set(6, 5, 1.5)
  scene.add(fill)
  scene.add(new THREE.HemisphereLight(0x39445c, 0x1c0f07, 0.5))

  // ---------------------------------------------------------------- sealing wax: stick, drops, pool
  const waxColor = new THREE.Color(finish.color)
  const wax2 = new THREE.Color(finish.color2 ?? finish.color)
  const heatGlow = new THREE.Color().setRGB(0.9, 0.24, 0.04).lerp(waxColor, 0.6)
  const heatUniform = { value: heatGlow }
  const stickMat = M(new THREE.MeshPhysicalMaterial({
    color: waxColor, roughness: finish.metallic ? 0.3 : 0.36, metalness: finish.metallic ? 0.75 : 0,
    clearcoat: 0.55, clearcoatRoughness: 0.28, envMapIntensity: 1,
  }))
  stickMat.onBeforeCompile = shader => {
    shader.uniforms.uHeatColor = heatUniform
    shader.vertexShader = 'attribute float aHeat;\nvarying float vHeat;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvHeat = aHeat;')
    shader.fragmentShader = 'varying float vHeat;\nuniform vec3 uHeatColor;\n' + shader.fragmentShader
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n\troughnessFactor = mix(roughnessFactor, 0.07, clamp(vHeat * 1.6, 0.0, 1.0));')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += uHeatColor * vHeat * vHeat * 0.42;')
  }
  stickMat.customProgramCacheKey = () => 'lontano-stick'

  const NRING = 36, NSEG = 14, CAP = 0.075
  const ringT: number[] = []
  for (let k = 0; k < NRING; k++) ringT.push(STICK_L * Math.pow(k / (NRING - 1), 2.1))
  const stickGeo = G(new THREE.BufferGeometry())
  const stickPos = new Float32Array((NRING * NSEG + 1) * 3)
  const stickHeat = new Float32Array(NRING * NSEG + 1)
  {
    const idx: number[] = []
    for (let k = 0; k < NRING - 1; k++) for (let j = 0; j < NSEG; j++) {
      const a = k * NSEG + j, b = k * NSEG + ((j + 1) % NSEG), c = a + NSEG, d = b + NSEG
      idx.push(a, c, b, b, c, d)
    }
    const last = (NRING - 1) * NSEG, cap = NRING * NSEG
    for (let j = 0; j < NSEG; j++) idx.push(last + j, cap, last + ((j + 1) % NSEG))
    stickGeo.setIndex(idx)
    stickGeo.setAttribute('position', new THREE.BufferAttribute(stickPos, 3).setUsage(THREE.DynamicDrawUsage))
    stickGeo.setAttribute('aHeat', new THREE.BufferAttribute(stickHeat, 1).setUsage(THREE.DynamicDrawUsage))
  }
  const stick = new THREE.Mesh(stickGeo, stickMat)
  stick.castShadow = true
  stick.frustumCulled = false
  scene.add(stick)
  let stickKey = ''
  const gLocal = new THREE.Vector3()
  const qInv = new THREE.Quaternion()
  const shapeStick = (heat: number, bulge: number) => {
    qInv.copy(stick.quaternion).invert()
    gLocal.set(0, -1, 0).applyQuaternion(qInv)
    const key2 = heat.toFixed(3) + '|' + bulge.toFixed(3) + '|' + gLocal.x.toFixed(2) + gLocal.y.toFixed(2) + gLocal.z.toFixed(2)
    if (key2 === stickKey) return
    stickKey = key2
    for (let k = 0; k < NRING; k++) {
      const t = ringT[k]
      let r = t < CAP ? STICK_R * Math.sqrt(1 - sq(1 - t / CAP)) : STICK_R
      const soft = heat * smooth(1 - clamp01(t / 0.3))
      r *= 1 + heat * 0.14 * Math.exp(-sq((t - 0.07) / 0.06)) + bulge * 0.2 * Math.exp(-sq((t - 0.04) / 0.045))
      const sag = 0.055 * soft * soft + bulge * 0.03 * smooth(1 - clamp01(t / 0.14))
      const hv = heat * smooth(1 - clamp01(t / 0.4))
      for (let j = 0; j < NSEG; j++) {
        const a = (j / NSEG) * PI * 2, o = (k * NSEG + j) * 3
        // a faintly squared section, like a pressed stick of wax
        const rr = r * (1 + 0.035 * Math.cos(4 * a) * (1 - soft))
        stickPos[o] = Math.cos(a) * rr + gLocal.x * sag
        stickPos[o + 1] = t + gLocal.y * sag
        stickPos[o + 2] = Math.sin(a) * rr + gLocal.z * sag
        stickHeat[k * NSEG + j] = hv
      }
    }
    const o = NRING * NSEG * 3
    stickPos[o] = 0; stickPos[o + 1] = STICK_L; stickPos[o + 2] = 0
    stickHeat[NRING * NSEG] = 0
    stickGeo.attributes.position.needsUpdate = true
    stickGeo.attributes.aHeat.needsUpdate = true
    stickGeo.computeVertexNormals()
  }

  const moltenColor = waxColor.clone().multiplyScalar(1.05)
  const moltenMat = M(new THREE.MeshPhysicalMaterial({
    color: moltenColor, roughness: 0.1, metalness: finish.metallic ? 0.6 : 0, clearcoat: 1, clearcoatRoughness: 0.04,
    emissive: heatGlow, emissiveIntensity: 0.22, envMapIntensity: 1.3,
  }))
  const dropGeo = G(new THREE.SphereGeometry(1, 14, 10))
  const threadGeo = G(new THREE.CylinderGeometry(1, 0.55, 1, 6, 1, true))
  threadGeo.translate(0, -0.5, 0)
  const drops: { ball: THREE.Mesh; thread: THREE.Mesh }[] = []
  for (let i = 0; i < DROPS; i++) {
    const ball = new THREE.Mesh(dropGeo, moltenMat), thread = new THREE.Mesh(threadGeo, moltenMat)
    ball.castShadow = true
    ball.visible = thread.visible = false
    scene.add(ball, thread)
    drops.push({ ball, thread })
  }

  // The stick is hand-held over the flap, so each drop lands a little off centre: the pool is the
  // smooth union of the five blobs they leave, which is what makes its outline irregular.
  const blobs = Array.from({ length: DROPS }, (_, i) => {
    const a = 0.9 + i * 2.4, dist = [0.012, 0.062, 0.076, 0.07, 0.084][i] ?? 0.07
    return { x: Math.cos(a) * dist, z: Math.sin(a) * dist, rf: [0.15, 0.172, 0.19, 0.203, 0.214][i] ?? 0.2, t: dropImpact(i) }
  })

  const relief = reliefCanvases(input.emblem, input.lite ? 512 : 768)
  const reliefNormal = canvasTex(relief.normal, false)
  const reliefShade = canvasTex(relief.shade, false)
  const reliefUniform = { value: 0 }
  const poolMat = M(new THREE.MeshPhysicalMaterial({
    color: 0xffffff, vertexColors: true, roughness: 0.14, metalness: finish.metallic ? 0.6 : 0, clearcoat: 1, clearcoatRoughness: 0.05,
    emissive: heatGlow, emissiveIntensity: 0.16, envMapIntensity: 1.3,
    map: reliefShade, normalMap: reliefNormal, clearcoatNormalMap: reliefNormal,
  }))
  poolMat.normalScale.set(0, 0)
  poolMat.clearcoatNormalScale.set(0, 0)
  poolMat.onBeforeCompile = shader => {
    shader.uniforms.uRelief = reliefUniform
    shader.fragmentShader = 'uniform float uRelief;\n' + shader.fragmentShader.replace('#include <map_fragment>',
      '#ifdef USE_MAP\n\tdiffuseColor.rgb *= mix(vec3(1.0), texture2D(map, vMapUv).rgb, uRelief);\n#endif')
  }
  poolMat.customProgramCacheKey = () => 'lontano-pool'

  const NRI = 9, NRO = 36, NR = NRI + NRO, NS = 112, QS = 0.5
  const ringQ: number[] = [0]
  for (let k = 1; k <= NRI; k++) ringQ.push((QS * k) / NRI)
  for (let k = 1; k <= NRO; k++) { const t = k / NRO; ringQ.push(QS + (1 - QS) * lerp(t, 0.5 - 0.5 * Math.cos(PI * t), 0.6)) }
  const PV = 1 + NR * NS
  const poolPos = new Float32Array(PV * 3), poolCol = new Float32Array(PV * 3), poolUv = new Float32Array(PV * 2)
  const poolGeo = G(new THREE.BufferGeometry())
  {
    const idx: number[] = []
    for (let i = 0; i < NS; i++) idx.push(0, 1 + ((i + 1) % NS), 1 + i)
    for (let k = 0; k < NR - 1; k++) for (let i = 0; i < NS; i++) {
      const a = 1 + k * NS + i, b = 1 + k * NS + ((i + 1) % NS), c = a + NS, d = b + NS
      idx.push(a, b, c, b, d, c)
    }
    poolGeo.setIndex(idx)
    poolGeo.setAttribute('position', new THREE.BufferAttribute(poolPos, 3).setUsage(THREE.DynamicDrawUsage))
    poolGeo.setAttribute('color', new THREE.BufferAttribute(poolCol, 3).setUsage(THREE.DynamicDrawUsage))
    poolGeo.setAttribute('uv', new THREE.BufferAttribute(poolUv, 2).setUsage(THREE.DynamicDrawUsage))
  }
  const pool = new THREE.Mesh(poolGeo, poolMat)
  pool.position.copy(SEAL)
  pool.receiveShadow = true
  pool.frustumCulled = false
  pool.visible = false
  scene.add(pool)
  const poolShadow = contact(shadowRound, 1, 1, 0.5)
  poolShadow.position.set(SEAL.x + 0.012, SEAL.y - 0.0006, SEAL.z + 0.014)
  poolShadow.visible = false
  scene.add(poolShadow)

  const cosT = new Float32Array(NS), sinT = new Float32Array(NS)
  for (let i = 0; i < NS; i++) { cosT[i] = Math.cos((i / NS) * PI * 2); sinT[i] = Math.sin((i / NS) * PI * 2) }
  const Rm = new Float32Array(NS), Rp = new Float32Array(NS), Hrim = new Float32Array(NS)
  const edgeTint = waxColor.clone().multiplyScalar(1.45).add(new THREE.Color().setRGB(0.07, 0.025, 0.006))
  let poolKey = ''
  /** Height of the molten pool right now (used to land the drops and seat the seal). */
  let poolTop = 0
  let poolFloor = 0.03
  const R_UV = STAMP_R * RELIEF_PAD
  const blobR = new Float32Array(DROPS)
  /** Spread of every blob at show time s, and from it the height of the bead and of the pressed field. */
  const measurePool = (s: number, depth: number) => {
    let vol = 0
    for (let j = 0; j < DROPS; j++) {
      const b = blobs[j]
      const g = s < b.t ? -1 : outCubic(clamp01((s - b.t) / 0.5))
      blobR[j] = g < 0 ? 0 : b.rf * (0.34 + 0.66 * g)
      if (g >= 0) vol += 0.35 + 0.65 * g
    }
    poolTop = 0.03 + 0.055 * Math.pow(vol / DROPS, 0.8)
    poolFloor = 0.036 - 0.014 * depth
  }
  const shapePool = (s: number, press: number, depth: number, cool: number) => {
    const key2 = s.toFixed(3) + '|' + press.toFixed(4) + '|' + depth.toFixed(3) + '|' + cool.toFixed(2)
    if (key2 === poolKey) return
    poolKey = key2
    const br = blobR, Hm = poolTop, hf = poolFloor
    let rMax = 0
    for (let i = 0; i < NS; i++) {
      const ux = cosT[i], uz = sinT[i], th = (i / NS) * PI * 2
      let acc = 0
      for (let j = 0; j < DROPS; j++) {
        if (br[j] <= 0) continue
        const b = blobs[j]
        const along = b.x * ux + b.z * uz, across = b.x * uz - b.z * ux
        const disc = br[j] * br[j] - across * across
        if (disc <= 0) continue
        const rho = along + Math.sqrt(disc)
        if (rho > 0) acc += Math.pow(rho, 8)
      }
      const wob = 1 + 0.03 * Math.sin(3 * th + 1.3) + 0.022 * Math.sin(5 * th + 4.1) + 0.014 * Math.sin(8 * th + 2.2)
      Rm[i] = Math.pow(acc, 1 / 8) * wob
      // where the wax escapes when it is squeezed: two generous lobes and some smaller ones
      const lobe = (c: number, wdt: number) => { const d = Math.atan2(Math.sin(th - c), Math.cos(th - c)); return Math.exp(-d * d * wdt) }
      const lobes = 0.5 + 0.3 * Math.sin(2 * th + 0.6) + 0.2 * Math.sin(3 * th + 2.9) + 0.9 * lobe(2.2, 7) + 0.6 * lobe(5.1, 9) + 0.35 * lobe(0.5, 14)
      Rp[i] = Math.max(Rm[i] * (1.05 + 0.1 * depth) + 0.05 * depth * lobes, STAMP_R + 0.05 + 0.012 * lobes)
      Hrim[i] = (0.058 + 0.02 * depth) * (0.85 + 0.2 * clamp01(lobes))
      if (Rp[i] > rMax) rMax = Rp[i]
    }
    const p = press
    const base0 = waxColor, mix2 = finish.color2 != null
    for (let k = 0; k <= NR; k++) {
      const q = ringQ[k]
      const count = k === 0 ? 1 : NS
      for (let i = 0; i < count; i++) {
        const v = k === 0 ? 0 : 1 + (k - 1) * NS + i
        // molten: a bead with a steep rounded edge
        const rm = q * Rm[i]
        let hm = Hm * Math.pow(1 - Math.pow(q, 2.6), 0.6)
        const xm = cosT[i] * rm, zm = sinT[i] * rm
        if (p < 1) {
          for (let j = 0; j < DROPS; j++) {
            const tau = s - blobs[j].t
            if (tau <= 0 || tau > 0.9) continue
            const d = Math.hypot(xm - blobs[j].x, zm - blobs[j].z)
            const pin = Math.sqrt(Math.max(0, 1 - q * q))
            hm += pin * (0.022 * Math.exp(-tau * 7) * Math.exp(-sq(d / 0.07)) + 0.007 * Math.exp(-tau * 4.5) * Math.cos(34 * d - 26 * tau) * Math.exp(-d * 5))
          }
        }
        // pressed: a flat field under the die and a rim of squeezed-out wax around it
        let rp: number, hp: number
        if (q <= QS) { rp = (q / QS) * STAMP_R; hp = hf }
        else {
          const rho = (q - QS) / (1 - QS)
          rp = STAMP_R + rho * (Rp[i] - STAMP_R)
          const wall = smooth(seg(rho, 0, 0.17))
          hp = lerp(hf, Hrim[i] * Math.pow(1 - Math.pow(rho, 2.4), 0.55), wall)
        }
        const r = lerp(rm, rp, p), h = Math.max(0, lerp(hm, hp, p))
        const x = cosT[i] * r, z = sinT[i] * r
        poolPos[v * 3] = x; poolPos[v * 3 + 1] = h; poolPos[v * 3 + 2] = z
        poolUv[v * 2] = 0.5 + x / (2 * R_UV); poolUv[v * 2 + 1] = 0.5 - z / (2 * R_UV)
        // thin wax at the edge lets the paper glow through
        const thin = (1 - smooth(seg(h, 0.003, 0.028))) * (0.55 - 0.3 * cool)
        let cr = base0.r, cg = base0.g, cb = base0.b
        if (mix2) {
          // a few swirled veins of the second colour, not even stripes
          const sw = 0.5 + 0.5 * Math.sin(7 * x + 3.2 * Math.sin(6 * z + 2.5 * x) + 1.6 * Math.sin(9 * x - 5 * z) + 1.3 * Math.atan2(z, x))
          const m = Math.pow(sw, 3.2) * 0.78
          cr = lerp(cr, wax2.r, m); cg = lerp(cg, wax2.g, m); cb = lerp(cb, wax2.b, m)
        }
        const dim = 1.04 - 0.16 * cool
        poolCol[v * 3] = lerp(cr, edgeTint.r, thin) * dim
        poolCol[v * 3 + 1] = lerp(cg, edgeTint.g, thin) * dim
        poolCol[v * 3 + 2] = lerp(cb, edgeTint.b, thin) * dim
      }
    }
    poolGeo.attributes.position.needsUpdate = true
    poolGeo.attributes.color.needsUpdate = true
    poolGeo.attributes.uv.needsUpdate = true
    poolGeo.computeVertexNormals()
    const rs = lerp(Math.max(0.08, Rm[0]), rMax, p)
    poolShadow.scale.setScalar(rs * 2.75)
  }

  // ---------------------------------------------------------------- the seal: brass die, turned handle
  const stamp = new THREE.Group()
  scene.add(stamp)
  const hr = STAMP_R - 0.004
  const die = new THREE.Mesh(G(new THREE.LatheGeometry([
    V2(0, 0), V2(hr - 0.006, 0), V2(hr, 0.007), V2(hr, 0.066), V2(hr - 0.012, 0.08), V2(hr - 0.012, 0.09), V2(hr - 0.03, 0.1), V2(0.13, 0.118),
    V2(0.1, 0.15), V2(0.088, 0.2), V2(0.09, 0.238), V2(0.108, 0.25), V2(0.112, 0.272), V2(0.108, 0.294), V2(0.09, 0.304), V2(0.09, 0.33),
    V2(0.1, 0.338), V2(0.1, 0.39), V2(0.094, 0.398), V2(0, 0.398),
  ], 48)), brass)
  die.castShadow = true
  die.receiveShadow = true
  const handleTex = canvasTex(handleWoodCanvas())
  handleTex.wrapS = THREE.RepeatWrapping
  handleTex.repeat.set(2, 1)
  const handle = new THREE.Mesh(G(new THREE.LatheGeometry([
    V2(0.088, 0.39), V2(0.082, 0.43), V2(0.097, 0.47), V2(0.1, 0.5), V2(0.086, 0.54), V2(0.078, 0.6), V2(0.092, 0.7), V2(0.125, 0.81),
    V2(0.152, 0.92), V2(0.162, 1.02), V2(0.156, 1.11), V2(0.132, 1.19), V2(0.092, 1.245), V2(0.045, 1.272), V2(0, 1.28),
  ], 40)), M(new THREE.MeshPhysicalMaterial({ map: handleTex, roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.2, envMapIntensity: 1.1 })))
  handle.castShadow = true
  stamp.add(die, handle)
  const stampShadow = contact(shadowRound, 0.95, 0.95, 0.6)
  stampShadow.position.set(STAMP_REST.x, 0.0018, STAMP_REST.z)
  scene.add(stampShadow)

  // ---------------------------------------------------------------- camera
  const camera = new THREE.PerspectiveCamera(30, input.width / Math.max(1, input.height), 0.2, 80)
  interface Shot { t: number; target: THREE.Vector3; az: number; el: number; fit: THREE.Vector3[]; wide?: THREE.Vector3[]; mul?: number; dist?: number; look?: THREE.Vector3 }
  const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  const deg = PI / 180
  const envCorners = [P(-1.6, 0, -1.05), P(1.6, 0, -1.05), P(1.6, 0, 1.05), P(-1.6, 0, 1.05)]
  const candleFit = [P(CANDLE.x, 2.3, CANDLE.z), P(CANDLE.x - 0.55, 0, CANDLE.z)]
  const toolsFit = [P(2.75, 0, 0.3), P(STAMP_REST.x + 0.1, 1.28, STAMP_REST.z)]
  const aroundSeal = (rx: number, rz: number, top: number) => [P(-rx, 0, SEAL.z - rz), P(rx, 0, SEAL.z - rz), P(-rx, 0, SEAL.z + rz), P(rx, 0, SEAL.z + rz), P(0, top, SEAL.z)]
  const establish = { target: P(-0.25, 0.35, -0.5), az: 7 * deg, el: 37 * deg, fit: [...envCorners, P(0, 0, -2.26), ...candleFit], wide: toolsFit }
  const heatShot = { target: P(FLAME.x + 0.22, FLAME_Y + 0.02, FLAME.z), az: 16 * deg, el: 11 * deg, fit: [P(FLAME.x - 0.5, 1.3, FLAME.z), P(FLAME.x + 0.95, 2.5, FLAME.z), P(FLAME.x, 1.22, FLAME.z)] }
  const dripShot = { target: P(0.05, 0.3, SEAL.z), az: -9 * deg, el: 31 * deg, fit: aroundSeal(0.6, 0.42, 0.95) }
  const pressShot = { target: P(0, 0.42, SEAL.z), az: 12 * deg, el: 25 * deg, fit: aroundSeal(0.72, 0.45, 1.95) }
  const revealShot = { target: P(0, 0.02, SEAL.z), az: 5 * deg, el: 54 * deg, fit: aroundSeal(0.6, 0.5, 0.1) }
  const finalShot = { target: P(-0.22, 0.2, -0.3), az: 3 * deg, el: 46 * deg, fit: [...envCorners, P(CANDLE.x, 2.2, CANDLE.z), P(CANDLE.x - 0.3, 0, CANDLE.z)] }
  const shots: Shot[] = [
    { t: 0, ...establish, mul: 1.06 },
    { t: TL.stickA, ...establish },
    { t: TL.heatA - 0.1, ...heatShot },
    { t: TL.heatB - 0.05, ...heatShot, mul: 0.92 },
    { t: TL.dripA - 0.02, ...dripShot },
    { t: TL.dripB - 0.2, ...dripShot, mul: 0.9, az: -5 * deg },
    { t: TL.hoverB - 0.1, ...pressShot },
    { t: TL.plungeB + 0.12, ...pressShot, mul: 0.985 },
    { t: TL.liftB + 0.15, ...revealShot },
    { t: TL.pullA, ...revealShot, mul: 0.95, az: 1 * deg },
    { t: TL.pullB, ...finalShot },
  ]
  const camDir = new THREE.Vector3(), camRight = new THREE.Vector3(), camUp = new THREE.Vector3(), tmp = new THREE.Vector3()
  const basis = (az: number, el: number) => {
    camDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
    camRight.crossVectors(UP, camDir).normalize()
    camUp.crossVectors(camDir, camRight)
  }
  /** The content is kept clear of the caption at the bottom and of the skip button at the top (NDC). */
  const MARGIN = { x: 0.9, top: 0.8, bottom: 0.58 }
  let aspect = 1
  const solveShots = () => {
    aspect = input.width / Math.max(1, input.height)
    camera.aspect = aspect
    // a longer lens on wide screens, a little wider on tall phones so that props keep their presence
    camera.fov = aspect < 0.8 ? 34 : 30
    camera.updateProjectionMatrix()
    const tanV = Math.tan((camera.fov * deg) / 2), tanH = tanV * aspect
    for (const sh of shots) {
      basis(sh.az, sh.el)
      const pts = aspect > 1.25 && sh.wide ? [...sh.fit, ...sh.wide] : sh.fit
      const look = (sh.look ??= new THREE.Vector3()).copy(sh.target)
      let d = 1
      // fit the points into the safe window, slide the target so that they sit centred in it, repeat
      for (let pass = 0; pass < 5; pass++) {
        d = 0.5
        for (const p of pts) {
          tmp.subVectors(p, look)
          const xc = tmp.dot(camRight), yc = tmp.dot(camUp), along = tmp.dot(camDir)
          d = Math.max(d, along + Math.abs(xc) / (tanH * MARGIN.x), along + (yc > 0 ? yc / (tanV * MARGIN.top) : -yc / (tanV * MARGIN.bottom)))
        }
        let x0 = 9, x1 = -9, y0 = 9, y1 = -9
        for (const p of pts) {
          tmp.subVectors(p, look)
          const z = d - tmp.dot(camDir)
          const xn = tmp.dot(camRight) / (z * tanH), yn = tmp.dot(camUp) / (z * tanV)
          x0 = Math.min(x0, xn); x1 = Math.max(x1, xn); y0 = Math.min(y0, yn); y1 = Math.max(y1, yn)
        }
        look.addScaledVector(camRight, ((x0 + x1) / 2) * d * tanH * 0.9)
        look.addScaledVector(camUp, ((y0 + y1) / 2 - (MARGIN.top - MARGIN.bottom) / 2) * d * tanV * 0.9)
      }
      sh.dist = d * (sh.mul ?? 1)
    }
  }
  solveShots()
  const camTarget = new THREE.Vector3()
  const placeCamera = (s: number, wall: number, thump: number) => {
    let i = 0
    while (i < shots.length - 2 && s >= shots[i + 1].t) i++
    const a = shots[i], b = shots[i + 1]
    const u = smoother(seg(s, a.t, b.t))
    const az = lerp(a.az, b.az, u) + 0.006 * Math.sin(wall * 0.37), el = lerp(a.el, b.el, u) + 0.004 * Math.sin(wall * 0.29 + 1)
    const dist = lerp(a.dist!, b.dist!, u)
    camTarget.lerpVectors(a.look!, b.look!, u)
    basis(az, el)
    camera.position.copy(camTarget).addScaledVector(camDir, dist)
    camera.up.copy(UP)
    camera.lookAt(camTarget)
    if (thump !== 0) {
      camera.position.y -= thump * 0.007 * dist
      camera.rotateZ(thump * 0.006 * Math.sin(wall * 61))
      camera.rotateX(-thump * 0.004)
    }
  }

  // ---------------------------------------------------------------- per-frame update
  const stickAxis = new THREE.Vector3(), stickTip = new THREE.Vector3()
  const heatTip = P(FLAME.x + 0.035, FLAME_Y + 0.17, FLAME.z + 0.02), heatAxis = P(0.8, 0.4, 0.45).normalize()
  const dripTip = P(SEAL.x, SEAL.y + 0.66, SEAL.z), dripAxis = P(0.74, 0.6, 0.3).normalize()
  const qA = new THREE.Quaternion(), qB = new THREE.Quaternion()
  const quatOf = (q: THREE.Quaternion, axis: THREE.Vector3) => q.setFromUnitVectors(UP, axis)
  const move = (out: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3, u: number, arc: number) => {
    out.lerpVectors(a, b, u)
    out.y += Math.sin(u * PI) * arc
    return out
  }
  /** Where the tip wanders while dripping (hand held, never perfectly still). */
  const dripWander = (s: number, out: THREE.Vector3) => {
    // pass over each blob centre as its drop lets go
    let x = 0, z = 0, wsum = 0
    for (let i = 0; i < DROPS; i++) {
      const w = Math.exp(-sq((s - (dropStart(i) + DROP_FORM)) / 0.2))
      x += blobs[i].x * w; z += blobs[i].z * w; wsum += w
    }
    const k = wsum > 1e-4 ? Math.min(1, wsum) / wsum : 0
    out.set(dripTip.x + x * k, dripTip.y + 0.012 * Math.sin(s * 3.1), dripTip.z + z * k)
    return out
  }
  const tipWorld = new THREE.Vector3(), vA = new THREE.Vector3(), vB = new THREE.Vector3()
  const stampPos = new THREE.Vector3()
  const hoverPos = P(SEAL.x, SEAL.y + 0.52, SEAL.z)
  const liftPos = P(SEAL.x + 0.1, SEAL.y + 0.75, SEAL.z - 0.05)

  const update = (f: Frame) => {
    const { s, wall } = f
    const flick0 = 1 + 0.085 * (vnoise(wall * 7.3) - 0.5) * 2 + 0.07 * (vnoise(wall * 2.1 + 10) - 0.5) * 2 + 0.03 * Math.sin(wall * 23)

    // --- letter and flap
    const slip = smoother(seg(s, TL.slipA, TL.slipB))
    letter.position.set(lerp(0.05, 0, slip), Y_LETTER, lerp(LETTER_Z0, LETTER_Z1, slip))
    letter.rotation.y = lerp(-0.045, 0, slip)
    const fl = seg(s, TL.flapA, TL.flapB)
    const closed = fl < 1 ? smooth(fl) : 1
    const phi = (1 - closed) * (PI - 0.006)
    flapPivot.rotation.x = -phi
    flapPivot.position.y = lerp(0.006, Y_FLAP, smooth(seg(closed, 0.5, 1)))
    flapGlow.emissiveIntensity = 0.3 * Math.pow(Math.sin(phi), 2) * flick0

    // --- flame and light
    // seconds since the die hit the wax (show time stands still while it is held down)
    const pressT = s >= TL.plungeB ? f.hold + (s - TL.plungeB) : -1
    const thump = pressT >= 0 && pressT < 0.6 ? Math.exp(-pressT * 9) * Math.cos(pressT * 38) : 0
    const gust = Math.max(0, thump) * 0.9 + 0.25 * smooth(seg(s, TL.heatA - 0.5, TL.heatA)) * (1 - smooth(seg(s, TL.heatB, TL.heatB + 0.6)))
    const flick = flick0
    key.intensity = 16 * flick * (1 + gust * 0.12)
    // the light sways with the flame; on a phone it holds still so its shadows need not be redrawn every frame
    if (input.lite) key.position.set(FLAME.x, FLAME_Y, FLAME.z)
    else key.position.set(FLAME.x + 0.02 * (vnoise(wall * 3.3 + 5) - 0.5) * 2, FLAME_Y + 0.016 * (vnoise(wall * 4.1 + 9) - 0.5) * 2, FLAME.z + 0.02 * (vnoise(wall * 2.9 + 2) - 0.5) * 2)
    flameMat.uniforms.uTime.value = wall
    flameMat.uniforms.uGust.value = gust
    smokeMat.uniforms.uTime.value = wall
    halo1.material.opacity = 0.5 * flick
    halo2.material.opacity = 0.16 * flick
    halo1.scale.setScalar(1.25 * (0.96 + 0.08 * flick))
    const yaw = Math.atan2(camera.position.x - CANDLE.x, camera.position.z - CANDLE.z)
    flame.rotation.y = yaw
    smoke.rotation.y = yaw
    tallowMat.emissiveIntensity = 0.9 * flick

    // --- wax stick: rest, to the flame, over the flap, back to rest
    const toFlame = smoother(seg(s, TL.stickA, TL.heatA - 0.05))
    const toFlap = smoother(seg(s, TL.heatB + 0.05, TL.dripA - 0.05))
    const away = smoother(seg(s, TL.dripB, TL.dripB + 1.05))
    if (toFlap <= 0) {
      move(stickTip, STICK_REST_TIP, heatTip, toFlame, 0.5)
      stick.quaternion.slerpQuaternions(quatOf(qA, STICK_REST_AXIS), quatOf(qB, heatAxis), toFlame)
      if (toFlame >= 1) { stickTip.y += 0.012 * Math.sin(wall * 2.3); stickTip.x += 0.008 * Math.sin(wall * 1.7) }
    } else if (away <= 0) {
      move(stickTip, heatTip, dripWander(s, vA), toFlap, 0.28)
      stick.quaternion.slerpQuaternions(quatOf(qA, heatAxis), quatOf(qB, dripAxis), toFlap)
      // hand held: the stick is never quite still, also while it waits for the next drop
      if (toFlap >= 1) { stickTip.y += 0.007 * Math.sin(wall * 2.1); stickTip.x += 0.005 * Math.sin(wall * 1.5 + 1) }
    } else {
      move(stickTip, dripWander(TL.dripB, vA), STICK_REST_TIP, away, 0.45)
      stick.quaternion.slerpQuaternions(quatOf(qA, dripAxis), quatOf(qB, STICK_REST_AXIS), away)
    }
    stick.position.copy(stickTip)
    const heat = smooth(seg(s, TL.heatA, TL.heatB)) * (1 - 0.85 * smooth(seg(s, TL.dripB + 0.2, TL.dripB + 2.6)))
    // the drop that is forming right now swells the tip
    let bulge = 0
    for (let i = 0; i < DROPS; i++) {
      const tau = s - dropStart(i)
      if (tau > 0 && tau < DROP_FORM + 0.08) bulge = Math.max(bulge, tau < DROP_FORM ? smooth(tau / DROP_FORM) : 1 - (tau - DROP_FORM) / 0.08)
    }
    shapeStick(heat, bulge)
    stickAxis.set(0, 1, 0).applyQuaternion(stick.quaternion)
    // lowest point of the softened tip, where drops let go
    tipWorld.copy(stickTip).addScaledVector(stickAxis, 0.035)
    tipWorld.y -= 0.055 * heat * heat + STICK_R * 0.55

    // --- pool, then the drops that feed it
    const stampDown = inQuad(seg(s, TL.hoverB, TL.plungeB))
    const firstImpact = blobs[0].t
    pool.visible = poolShadow.visible = s >= firstImpact
    const cool = smooth(seg(s, TL.plungeB + 0.2, TL.coolB))
    let press = 0
    if (s >= firstImpact) {
      // the die squeezes the bead by how far its face has sunk below the top of the molten wax
      const sPool = Math.min(s, TL.hoverB)
      measurePool(sPool, f.depth)
      const faceY = lerp(hoverPos.y - SEAL.y, poolFloor, stampDown)
      press = s >= TL.plungeB ? 1 : s <= TL.hoverB ? 0 : clamp01((poolTop - faceY) / Math.max(1e-4, poolTop - poolFloor))
      shapePool(sPool, press, f.depth, cool)
    }
    for (let i = 0; i < DROPS; i++) {
      const d = drops[i], tau = s - dropStart(i)
      if (tau <= 0 || tau >= DROP_FORM + DROP_FALL) { d.ball.visible = d.thread.visible = false; continue }
      d.ball.visible = true
      if (tau < DROP_FORM) {
        const g = smooth(tau / DROP_FORM)
        const r = 0.026 + 0.024 * g
        d.ball.position.set(tipWorld.x, tipWorld.y - 0.01 - 0.05 * g, tipWorld.z)
        d.ball.scale.set(r, r * (1.1 + 0.35 * g), r)
        d.thread.visible = false
      } else {
        const u = (tau - DROP_FORM) / DROP_FALL
        // the tip was here when the drop let go
        dripWander(dropStart(i) + DROP_FORM, vB)
        const y0 = tipWorld.y - 0.06, y1 = SEAL.y + (i === 0 ? 0.03 : poolTop * 0.7)
        const y = lerp(y0, y1, u * u)
        const bx = SEAL.x + blobs[i].x, bz = SEAL.z + blobs[i].z
        d.ball.position.set(lerp(tipWorld.x, bx, u), y, lerp(tipWorld.z, bz, u))
        const squash = u > 0.88 ? (u - 0.88) / 0.12 : 0
        d.ball.scale.set(0.048 * (1 - 0.2 * u + 0.6 * squash), 0.048 * (1.25 + 0.7 * u - 0.9 * squash), 0.048 * (1 - 0.2 * u + 0.6 * squash))
        // the thread of wax that follows the drop, thinning until it snaps
        const tr = 0.013 * (1 - smooth(seg(u, 0.25, 0.8)))
        d.thread.visible = tr > 0.0008
        if (d.thread.visible) {
          d.thread.position.set(tipWorld.x, tipWorld.y - 0.02, tipWorld.z)
          vA.set(d.ball.position.x - tipWorld.x, d.ball.position.y - (tipWorld.y - 0.02), d.ball.position.z - tipWorld.z)
          const len = vA.length()
          d.thread.quaternion.setFromUnitVectors(vB.set(0, -1, 0), vA.normalize())
          d.thread.scale.set(tr, len, tr)
        }
      }
    }
    // from molten gloss to cool satin
    const hot = 1 - cool
    poolMat.roughness = lerp(finish.metallic ? 0.34 : 0.4, 0.13, hot)
    poolMat.clearcoat = lerp(0.3, 1, hot)
    poolMat.clearcoatRoughness = lerp(0.3, 0.05, hot)
    poolMat.emissiveIntensity = 0.16 * hot * hot * (1 - 0.5 * seg(s, TL.dripB, TL.hoverB))
    const reliefOn = s >= TL.plungeB ? 1 : press > 0.98 ? 1 : 0
    reliefUniform.value = reliefOn
    const ns = reliefOn * (0.75 + 0.75 * f.depth)
    poolMat.normalScale.set(ns, ns)
    poolMat.clearcoatNormalScale.set(ns * 0.8, ns * 0.8)

    // --- the seal
    const toHover = smoother(seg(s, TL.stampA, TL.hoverB - 0.05))
    const lift = seg(s, TL.plungeB, TL.liftB)
    if (s <= TL.plungeB) {
      move(stampPos, STAMP_REST, hoverPos, toHover, 0.55)
      if (toHover >= 1 && s <= TL.hoverB) stampPos.y += 0.014 * Math.sin(wall * 2.6)
      stampPos.y = lerp(stampPos.y, SEAL.y + poolFloor, stampDown)
      stamp.rotation.set(0.05 * Math.sin(toHover * PI), 0, -0.07 * Math.sin(toHover * PI))
      // rocking the die while it is held down
      if (stampDown >= 1) stamp.rotation.set(0.012 * Math.sin(f.hold * 5.2), 0, 0.012 * Math.sin(f.hold * 4.1 + 1))
    } else {
      // peel straight up first (the wax lets go), then swing back to its place on the desk
      const up = outCubic(seg(lift, 0, 0.42)), back = smoother(seg(s, TL.plungeB + 0.42, TL.liftB + 0.75))
      vA.set(SEAL.x, SEAL.y + poolFloor, SEAL.z).lerp(liftPos, up)
      move(stampPos, vA, STAMP_REST, back, 0.3)
      stamp.rotation.set(0.05 * Math.sin(back * PI), 0, -0.1 * Math.sin(back * PI) - 0.03 * Math.sin(up * PI))
    }
    stamp.position.copy(stampPos)
    const offDesk = clamp01(Math.hypot(stampPos.x - STAMP_REST.x, stampPos.z - STAMP_REST.z) * 3 + stampPos.y * 3)
    ;(stampShadow.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - offDesk)

    placeCamera(s, wall, thump)
  }

  let last: Frame | null = null
  const api: SealingScene = {
    resize(width, height, dpr) {
      input.width = width; input.height = height
      renderer.setPixelRatio(dpr)
      renderer.setSize(width, height, false)
      solveShots()
      shadowAt = NaN
      if (last) api.render(last)
    },
    setPixelRatio(dpr) {
      renderer.setPixelRatio(dpr)
      renderer.setSize(input.width, input.height, false)
    },
    render(frame) {
      last = frame
      update(frame)
      // while a gesture is awaited the show stands still but the hand still sways a little: a few shadow updates a second cover that
      if (input.lite && (frame.s !== shadowAt || frame.wall - shadowWall > 0.12)) { renderer.shadowMap.needsUpdate = true; shadowAt = frame.s; shadowWall = frame.wall }
      renderer.render(scene, camera)
    },
    stats() {
      const i = renderer.info
      return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, programs: i.programs?.length ?? 0, dpr: renderer.getPixelRatio() }
    },
    lost() { contextLost = true },
    dispose() {
      if (!contextLost) {
        geos.forEach(g => g.dispose())
        mats.forEach(m => m.dispose())
        texs.forEach(t => t.dispose())
        key.shadow.dispose()
        envRT?.dispose()
      }
      scene.environment = null
      renderer.renderLists.dispose()
      const left = { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }
      renderer.dispose()
      if (!contextLost) renderer.forceContextLoss()
      return left
    },
  }
  return api
}
