// The writing room in real-time 3D: a dark 19th century study suggested rather than detailed, a desk
// with a leather writing slope, a candle as the only real light. Loaded lazily (it shares the three.js
// chunk with the sealing ceremony). The camera opens on the whole desk, then sits down in front of the
// sheet, where it is fitted so that the sheet in the scene lands exactly on the HTML sheet.
import * as THREE from 'three'
import { candleGlowCanvas, glowCanvas, shadowCanvas } from '../sealing/textures'
import { featherCanvas, leatherTopCanvas, paperCanvas, plasterCanvas } from './materials'

const PI = Math.PI
/** the sheet of paper in the scene, in metres (its height follows the HTML sheet) */
export const PAPER_W = 0.2
const DESK_Y = 0.76
// a writing slope just larger than the sheet, so that the candle and the inkwell stay in view when seated
const SLOPE = { w: 0.31, zf: 0.3, zb: -0.01, hf: 0.026, angle: 13 * PI / 180 }
const CANDLE = new THREE.Vector3(-0.19, DESK_Y, -0.045)
/** a chamberstick: a short candle in a wide dish, the flame low over the page */
const FLAME_H = 0.125

export interface Rect { x: number; y: number; w: number; h: number }

export interface RoomInput {
  canvas: HTMLCanvasElement
  width: number
  height: number
  dpr: number
  /** phones: fewer segments, smaller textures, no shadows */
  lite: boolean
  wood: HTMLCanvasElement
  hide: HTMLCanvasElement
  paperColor: string
  envelopeColor: string
  waxColor: string
  lit: boolean
}

export type Phase = 'hold' | 'move' | 'live'

export interface RoomScene {
  resize(w: number, h: number, dpr: number): void
  setPixelRatio(dpr: number): void
  /** the HTML sheet, in canvas pixels; the first-person camera is fitted to it */
  /** `instant`: the sheet only moved (the page scrolled): the camera follows at once, no glide */
  setTarget(r: Rect | null, instant?: boolean): void
  setLit(lit: boolean): void
  setPaperColor(c: string): void
  setPaperShown(v: boolean): void
  setEnvelopeColor(c: string): void
  setWaxColor(c: string): void
  /** start the opening: hold on the desk for `hold` s, then move in over `move` s; 0, 0 sits down at once */
  intro(hold: number, move: number): void
  skip(): void
  readonly phase: Phase
  /** 0..1 through the move (0 while holding, 1 once seated) */
  readonly progress: number
  /** advance by dt seconds and draw; returns the candle's brightness now (0 out, about 1 lit) */
  frame(dt: number): number
  pickCandle(x: number, y: number): boolean
  /** where the flame is, in canvas pixels */
  flameAt(): { x: number; y: number }
  stats(): { triangles: number; calls: number; geometries: number; textures: number }
  dispose(): void
}

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

export function createRoomScene(input: RoomInput): RoomScene {
  const lite = input.lite
  const seg = lite ? 14 : 24
  const renderer = new THREE.WebGLRenderer({ canvas: input.canvas, antialias: !lite || input.dpr < 2, alpha: false, stencil: false, powerPreference: 'default' })
  renderer.setPixelRatio(input.dpr)
  renderer.setSize(input.width, input.height, false)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.35
  renderer.shadowMap.enabled = !lite
  renderer.shadowMap.type = THREE.PCFShadowMap
  // the room does not move: the shadows are drawn once
  renderer.shadowMap.autoUpdate = false
  const BG = 0x050302
  renderer.setClearColor(BG, 1)
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(BG)
  scene.fog = new THREE.Fog(BG, 2.2, 5.5)

  const geos: THREE.BufferGeometry[] = []
  const mats: THREE.Material[] = []
  const texs: THREE.Texture[] = []
  const G = <T extends THREE.BufferGeometry>(g: T) => { geos.push(g); return g }
  const M = <T extends THREE.Material>(m: T) => { mats.push(m); return m }
  const tex = (c: HTMLCanvasElement, srgb = true, rep?: [number, number]) => {
    const t = new THREE.CanvasTexture(c)
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = maxAniso
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]) }
    texs.push(t)
    return t
  }
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = scene, cast = true, receive = true) => {
    const x = new THREE.Mesh(G(g), m)
    x.castShadow = cast; x.receiveShadow = receive
    parent.add(x)
    return x
  }

  // ------------------------------------------------------------ materials
  const woodMap = tex(input.wood, true)
  woodMap.wrapS = woodMap.wrapT = THREE.RepeatWrapping
  const deskMat = M(new THREE.MeshStandardMaterial({ map: woodMap, color: 0xa08a7a, roughness: 0.5, metalness: 0 }))
  const darkWood = M(new THREE.MeshStandardMaterial({ map: woodMap, color: 0x6a5244, roughness: 0.6 }))
  const floorMap = tex(input.wood, true, [3, 6])
  const floorMat = M(new THREE.MeshStandardMaterial({ map: floorMap, color: 0x3a2c24, roughness: 0.75 }))
  const wallMat = M(new THREE.MeshStandardMaterial({ map: tex(plasterCanvas(lite ? 128 : 256), true, [6, 3]), color: 0x8a7a6a, roughness: 0.95 }))
  const brass = M(new THREE.MeshStandardMaterial({ color: 0xc4983f, metalness: 0.75, roughness: 0.3, emissive: 0x1a0f02 }))
  const leatherTex = tex(leatherTopCanvas(input.hide, lite ? 512 : 1024, lite ? 384 : 768))
  const leatherMat = M(new THREE.MeshStandardMaterial({ map: leatherTex, roughness: 0.62, bumpMap: tex(input.hide, false, [4, 3]), bumpScale: 1.2 }))
  const paperTex = tex(paperCanvas(input.paperColor))
  const paperMat = M(new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.92, transparent: true }))
  const envMat = M(new THREE.MeshStandardMaterial({ color: input.envelopeColor, roughness: 0.88 }))
  const letterMat = M(new THREE.MeshStandardMaterial({ map: tex(paperCanvas('#e9dcc0', 128)), roughness: 0.9 }))
  const waxMat = M(new THREE.MeshStandardMaterial({ color: input.waxColor, roughness: 0.35 }))
  const glassMat = M(new THREE.MeshStandardMaterial({ color: 0x0b0f12, roughness: 0.08, metalness: 0.1 }))
  const candleMat = M(new THREE.MeshStandardMaterial({ color: 0xefe3c6, roughness: 0.55, emissive: 0xffffff, emissiveMap: tex(candleGlowCanvas()), emissiveIntensity: 1 }))
  const featherMat = M(new THREE.MeshStandardMaterial({ map: tex(featherCanvas()), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 }))
  const blackMat = M(new THREE.MeshStandardMaterial({ color: 0x151110, roughness: 0.8 }))

  // ------------------------------------------------------------ the room: a floor, a wall, a window, darkness
  const floor = mesh(new THREE.PlaneGeometry(10, 10), floorMat, scene, false, true)
  floor.rotation.x = -PI / 2
  const wall = mesh(new THREE.PlaneGeometry(8, 3.4), wallMat, scene, false, true)
  wall.position.set(0, 1.7, -0.78)
  // dado rail on the wall
  mesh(new THREE.BoxGeometry(8, 0.05, 0.03), darkWood, scene, false, true).position.set(0, 0.92, -0.765)
  // a tall window to the left, its panes faintly moonlit
  const win = new THREE.Group()
  win.position.set(-1.45, 1.55, -0.76)
  scene.add(win)
  const frameMat = M(new THREE.MeshStandardMaterial({ color: 0x2a1d14, roughness: 0.7 }))
  const paneMat = M(new THREE.MeshBasicMaterial({ color: 0x0f1522, fog: true }))
  const pane = mesh(new THREE.PlaneGeometry(0.86, 1.3), paneMat, win, false, false)
  pane.position.z = -0.005
  const bar = (w: number, h: number, x: number, y: number) => mesh(new THREE.BoxGeometry(w, h, 0.05), frameMat, win, false, true).position.set(x, y, 0.02)
  bar(1.0, 0.07, 0, 0.68); bar(1.0, 0.09, 0, -0.68); bar(0.07, 1.42, -0.465, 0); bar(0.07, 1.42, 0.465, 0)
  bar(0.03, 1.3, 0, 0); bar(0.86, 0.03, 0, 0.22); bar(0.86, 0.03, 0, -0.22)
  // a bookshelf, a silhouette in the dark to the right
  const shelf = new THREE.Group()
  shelf.position.set(1.55, 0, -0.55)
  scene.add(shelf)
  mesh(new THREE.BoxGeometry(0.9, 2.2, 0.32), blackMat, shelf, false, true).position.set(0, 1.1, 0)
  const spineMats = [0x3a1612, 0x1f2a1c, 0x3b2a14, 0x1c1f2c].map(c => M(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })))
  for (let row = 0; row < 4; row++) {
    let x = -0.4
    let k = row * 3
    while (x < 0.36) {
      const w = 0.025 + ((k * 37) % 11) / 400, h = 0.2 + ((k * 13) % 7) / 80
      mesh(new THREE.BoxGeometry(w, h, 0.22), spineMats[k % 4], shelf, false, true).position.set(x + w / 2, 0.55 + row * 0.42 + h / 2, 0.06)
      x += w + 0.004; k++
    }
  }

  // ------------------------------------------------------------ the desk
  const desk = new THREE.Group()
  scene.add(desk)
  const top = mesh(new THREE.BoxGeometry(1.5, 0.045, 0.82), deskMat, desk, true, true)
  top.position.set(0, DESK_Y - 0.0225, 0)
  mesh(new THREE.BoxGeometry(1.42, 0.13, 0.74), darkWood, desk, false, true).position.set(0, DESK_Y - 0.11, 0)
  // a drawer with two brass knobs
  const knobG = new THREE.SphereGeometry(0.014, 10, 8)
  for (const x of [-0.2, 0.2]) mesh(knobG.clone(), brass, desk, false, false).position.set(x, DESK_Y - 0.11, 0.375)
  const legPts = [[0.03, 0], [0.022, 0.08], [0.026, 0.3], [0.04, 0.42], [0.034, 0.5], [0.04, 0.58], [0.036, 0.62]].map(([r, y]) => new THREE.Vector2(r, y))
  const legG = new THREE.LatheGeometry(legPts, lite ? 8 : 12)
  for (const [x, z] of [[-0.67, -0.33], [0.67, -0.33], [-0.67, 0.33], [0.67, 0.33]]) mesh(legG.clone(), darkWood, desk, false, true).position.set(x, 0, z)
  knobG.dispose(); legG.dispose()
  // a soft shadow of the desk on the floor
  const blob = M(new THREE.MeshBasicMaterial({ map: tex(shadowCanvas('rect'), false), transparent: true, depthWrite: false, opacity: 0.8 }))
  const deskShadow = mesh(new THREE.PlaneGeometry(2.1, 1.3), blob, scene, false, false)
  deskShadow.rotation.x = -PI / 2; deskShadow.position.y = 0.002

  // ------------------------------------------------------------ the writing slope, its leather and the sheet
  const sl = SLOPE
  const tanA = Math.tan(sl.angle)
  const hb = sl.hf + (sl.zf - sl.zb) * tanA
  const prof = new THREE.Shape([new THREE.Vector2(sl.zf, 0), new THREE.Vector2(sl.zb, 0), new THREE.Vector2(sl.zb, hb), new THREE.Vector2(sl.zf, sl.hf)])
  const slopeG = new THREE.ExtrudeGeometry(prof, { depth: sl.w, bevelEnabled: false })
  slopeG.rotateY(-PI / 2)
  slopeG.translate(sl.w / 2, DESK_Y, 0)
  mesh(slopeG, deskMat, desk, true, true)
  const zc = (sl.zf + sl.zb) / 2
  const slope = new THREE.Group()
  slope.position.set(0, DESK_Y + sl.hf + (sl.zf - zc) * tanA, zc)
  slope.rotation.x = sl.angle
  desk.add(slope)
  const len = (sl.zf - sl.zb) / Math.cos(sl.angle)
  const leather = mesh(new THREE.PlaneGeometry(sl.w - 0.03, len - 0.03), leatherMat, slope, false, true)
  leather.rotation.x = -PI / 2; leather.position.y = 0.0008
  // a brass lip at the front edge stops the sheet from sliding
  mesh(new THREE.BoxGeometry(sl.w * 0.9, 0.006, 0.006), brass, slope, true, true).position.set(0, 0.003, len / 2 - 0.008)
  const paper = mesh(new THREE.PlaneGeometry(1, 1), paperMat, slope, false, true)
  paper.rotation.x = -PI / 2; paper.position.y = 0.0016
  let paperH = PAPER_W * 1.4
  const setPaperSize = (h: number) => { paperH = h; paper.scale.set(PAPER_W, h, 1) }
  setPaperSize(paperH)

  // ------------------------------------------------------------ the candle
  const cg = new THREE.Group()
  cg.position.copy(CANDLE)
  scene.add(cg)
  const SOCKET = 0.044
  const holderPts = [[0, 0.002], [0.042, 0.002], [0.046, 0.007], [0.044, 0.013], [0.035, 0.011], [0.02, 0.014], [0.0135, 0.02], [0.0135, 0.036], [0.017, 0.04], [0.016, SOCKET], [0.0125, SOCKET]]
  mesh(new THREE.LatheGeometry(holderPts.map(([r, y]) => new THREE.Vector2(r, y)), seg), brass, cg, true, true)
  // a ring handle at the side of the dish
  const ring = mesh(new THREE.TorusGeometry(0.018, 0.004, 6, lite ? 10 : 16), brass, cg, true, false)
  ring.position.set(-0.052, 0.009, 0.012); ring.rotation.x = PI / 2
  const candleLen = FLAME_H - SOCKET - 0.008
  const candleG = new THREE.CylinderGeometry(0.0115, 0.012, candleLen, seg, 1, false)
  const candle = mesh(candleG, candleMat, cg, true, true)
  candle.position.y = SOCKET + candleLen / 2
  // a drip of wax down the side
  const drip = mesh(new THREE.CapsuleGeometry(0.0028, 0.03, 3, 6), candleMat, cg, false, false)
  drip.position.set(0.011, SOCKET + candleLen - 0.022, 0.003)
  const wick = mesh(new THREE.CylinderGeometry(0.0009, 0.0009, 0.012, 5), M(new THREE.MeshBasicMaterial({ color: 0x1a120c })), cg, false, false)
  wick.position.y = FLAME_H - 0.006
  const flameMat = M(new THREE.MeshBasicMaterial({ color: 0xffc778, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  const flamePts: THREE.Vector2[] = []
  for (let i = 0; i <= 10; i++) { const t = i / 10; flamePts.push(new THREE.Vector2(Math.sin(Math.pow(t, 0.7) * PI) * 0.0055 * (1 - t * 0.35), t * 0.034)) }
  const flame = mesh(new THREE.LatheGeometry(flamePts, 10), flameMat, cg, false, false)
  flame.position.y = FLAME_H - 0.004
  const coreMat = M(new THREE.MeshBasicMaterial({ color: 0xfff3d6, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  const core = mesh(new THREE.LatheGeometry(flamePts, 8), coreMat, flame, false, false)
  core.scale.set(0.5, 0.55, 0.5); core.position.y = 0.003
  const glowMat = M(new THREE.SpriteMaterial({ map: tex(glowCanvas()), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  const glow = new THREE.Sprite(glowMat)
  glow.scale.setScalar(0.22)
  glow.position.y = FLAME_H + 0.012
  cg.add(glow)
  const halo = new THREE.Sprite(glowMat)
  halo.scale.setScalar(0.7)
  halo.position.y = FLAME_H + 0.012
  halo.material = M(glowMat.clone())
  ;(halo.material as THREE.SpriteMaterial).opacity = 0.22
  cg.add(halo)
  // an invisible, generous target for a tap on the candle
  const pickMat = M(new THREE.MeshBasicMaterial({ visible: false }))
  const pick = new THREE.Mesh(G(new THREE.CylinderGeometry(0.06, 0.07, FLAME_H + 0.06, 8)), pickMat)
  pick.position.y = (FLAME_H + 0.06) / 2
  cg.add(pick)

  const light = new THREE.PointLight(0xffb468, 1, 0, 1.5)
  light.position.set(CANDLE.x, CANDLE.y + FLAME_H + 0.02, CANDLE.z)
  light.castShadow = !lite
  light.shadow.mapSize.set(512, 512)
  light.shadow.camera.near = 0.02
  light.shadow.camera.far = 4
  light.shadow.bias = -0.002
  light.shadow.radius = 4
  scene.add(light)
  // moonlight from the window, and a whisper of fill so that nothing is pure black
  const moon = new THREE.DirectionalLight(0x8ea4d8, 0.05)
  moon.position.set(-2.2, 2.6, 0.6)
  moon.target.position.set(0, DESK_Y, 0)
  scene.add(moon, moon.target)
  const fill = new THREE.HemisphereLight(0x3a2a1c, 0x070402, 0.12)
  scene.add(fill)

  // ------------------------------------------------------------ inkwell and quill
  const ink = new THREE.Group()
  ink.position.set(0.215, DESK_Y, -0.07)
  scene.add(ink)
  // a square brass tray, the cut-glass well on it
  mesh(new THREE.BoxGeometry(0.13, 0.008, 0.1), brass, ink, true, true).position.y = 0.004
  const wellPts = [[0, 0.008], [0.03, 0.008], [0.033, 0.012], [0.034, 0.045], [0.028, 0.055], [0.014, 0.06], [0.013, 0.066]]
  mesh(new THREE.LatheGeometry(wellPts.map(([r, y]) => new THREE.Vector2(r, y)), lite ? 8 : 8), glassMat, ink, true, true).rotation.y = PI / 8
  const collar = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, seg), brass, ink, true, false)
  collar.position.y = 0.064
  const quill = new THREE.Group()
  quill.position.set(0, 0.062, 0)
  quill.rotation.set(-0.42, 0, -0.32)
  ink.add(quill)
  const shaft = mesh(new THREE.CylinderGeometry(0.0012, 0.002, 0.27, 5), M(new THREE.MeshStandardMaterial({ color: 0xd8ccb0, roughness: 0.5 })), quill, true, false)
  shaft.position.y = 0.1
  const vane = mesh(new THREE.PlaneGeometry(0.03, 0.22), featherMat, quill, true, false)
  vane.position.y = 0.135; vane.rotation.y = 0.5
  // a pen lying by the inkwell would be one prop too many: a blotter rocker instead
  const rocker = new THREE.Group()
  rocker.position.set(0.3, DESK_Y, 0.16); rocker.rotation.y = -0.35
  scene.add(rocker)
  mesh(new THREE.BoxGeometry(0.11, 0.022, 0.05), darkWood, rocker, true, true).position.y = 0.02
  const rockerKnob = mesh(new THREE.SphereGeometry(0.01, 10, 8), brass, rocker, true, false)
  rockerKnob.position.y = 0.04

  // ------------------------------------------------------------ the props in the pool of light
  // a small stack of letters, the top one sealed
  const stack = new THREE.Group()
  stack.position.set(-0.36, DESK_Y, 0.12); stack.rotation.y = 0.28
  scene.add(stack)
  for (let i = 0; i < 4; i++) {
    const l = mesh(new THREE.BoxGeometry(0.17, 0.0035, 0.11), i === 3 ? envMat : letterMat, stack, true, true)
    l.position.set((i % 2) * 0.006 - 0.003, 0.002 + i * 0.0036, (i * 7 % 3) * 0.004)
    l.rotation.y = (i - 1.5) * 0.06
  }
  const seal = mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.003, 14), waxMat, stack, true, false)
  seal.position.set(0.0, 0.0175, 0.008)
  // a stick of sealing wax, lying loose
  const stick = mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.11, 8), waxMat, scene, true, true)
  stick.rotation.set(PI / 2, 0, 0.3)
  stick.position.set(-0.205, DESK_Y + 0.0055, 0.2)
  // two books at the back of the desk, against the wall
  const books = new THREE.Group()
  books.position.set(0.0, DESK_Y, -0.3)
  scene.add(books)
  mesh(new THREE.BoxGeometry(0.26, 0.045, 0.19), spineMats[0], books, true, true).position.y = 0.0225
  const b2 = mesh(new THREE.BoxGeometry(0.22, 0.035, 0.16), spineMats[1], books, true, true)
  b2.position.set(0.01, 0.0625, 0); b2.rotation.y = 0.12

  renderer.shadowMap.needsUpdate = true

  // ------------------------------------------------------------ the camera
  const cam = new THREE.PerspectiveCamera(36, input.width / input.height, 0.02, 12)
  let W = input.width, H = input.height
  let target: Rect | null = null
  // the seated pose, fitted to the HTML sheet
  const seat = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), fov: 36 }
  const down = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -PI / 2)
  const slopeQuat = new THREE.Quaternion()
  const tmp = new THREE.Vector3()
  const fitSeat = () => {
    const portrait = H > W
    const fov = portrait ? 42 : 26
    const r = target ?? { x: W * 0.32 - (W * 0.25), y: H * 0.12, w: W * 0.5, h: W * 0.7 }
    const k = r.w / PAPER_W
    const h = H / (2 * k * Math.tan(fov * PI / 360))
    const dx = r.x + r.w / 2 - W / 2, dy = r.y + r.h / 2 - H / 2
    // the paper's centre is the slope's origin; its top edge stays where the sheet starts
    tmp.set(-dx / k, h, -dy / k)
    slope.updateWorldMatrix(true, false)
    seat.pos.copy(tmp).applyMatrix4(slope.matrixWorld)
    slope.getWorldQuaternion(slopeQuat)
    seat.quat.copy(slopeQuat).multiply(down)
    seat.fov = fov
  }
  // the establishing shot: a few metres back, a little to the right, the whole desk in the candle's pool
  const est = { pos: new THREE.Vector3(), quat: new THREE.Quaternion(), fov: 40 }
  const look = new THREE.Matrix4()
  const fitEstablishing = () => {
    const portrait = H > W
    est.fov = portrait ? 50 : 40
    est.pos.set(portrait ? 0.14 : 0.46, portrait ? 1.24 : 1.22, portrait ? 1.0 : 1.28)
    look.lookAt(est.pos, tmp.set(-0.04, DESK_Y + (portrait ? -0.03 : 0.02), portrait ? 0.06 : 0.02), new THREE.Vector3(0, 1, 0))
    est.quat.setFromRotationMatrix(look)
  }
  fitEstablishing()
  fitSeat()

  let phase: Phase = 'live'
  let hold = 0, move = 0, clock = 0, phaseT = 0
  const camPos = new THREE.Vector3().copy(seat.pos)
  const camQuat = new THREE.Quaternion().copy(seat.quat)
  let camFov = seat.fov
  const ctrl = new THREE.Vector3()
  const a = new THREE.Vector3(), b = new THREE.Vector3()
  const qDrift = new THREE.Quaternion(), eDrift = new THREE.Euler()
  const progress = () => (phase === 'live' ? 1 : phase === 'hold' ? 0 : clamp01(phaseT / move))

  // ------------------------------------------------------------ light, flicker and the candle being snuffed
  let litTarget = input.lit ? 1 : 0, litNow = litTarget
  let flick = 1, gust = 0, gustV = 0
  const BASE_I = 0.5
  const applyLight = (dt: number) => {
    litNow += (litTarget - litNow) * (1 - Math.exp(-dt * (litTarget > litNow ? 3 : 5)))
    // a few slow sines and a random gust: never twice the same
    const t = clock
    gustV += ((Math.random() - 0.5) * 9 - gust * 5) * dt
    gust = Math.max(-0.4, Math.min(0.4, gust + gustV * dt))
    flick = 1 + 0.045 * Math.sin(t * 7.1) + 0.03 * Math.sin(t * 12.7 + 1.3) + 0.02 * Math.sin(t * 23.3 + 0.4) + gust * 0.12
    const f = flick * litNow
    light.intensity = BASE_I * f
    light.position.set(CANDLE.x + gust * 0.004, CANDLE.y + FLAME_H + 0.02 + 0.002 * Math.sin(t * 9), CANDLE.z + 0.002 * Math.sin(t * 5.3))
    flame.scale.set(1 + gust * 0.1, (0.9 + 0.12 * Math.sin(t * 11) + gust * 0.3) * litNow, 1)
    flame.rotation.z = gust * 0.25
    flame.visible = litNow > 0.02
    glowMat.opacity = Math.min(1, f) * 0.85
    glow.scale.setScalar(0.2 + 0.03 * flick)
    ;(halo.material as THREE.SpriteMaterial).opacity = 0.2 * f
    candleMat.emissiveIntensity = 0.9 * f
    moon.intensity = 0.05 + (1 - litNow) * 0.55
    fill.intensity = 0.05 + litNow * 0.08
    paneMat.color.setRGB(0.022 + (1 - litNow) * 0.03, 0.03 + (1 - litNow) * 0.04, 0.055 + (1 - litNow) * 0.06)
    return f
  }

  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  const flameW = new THREE.Vector3()

  let disposed = false
  const api: RoomScene = {
    get phase() { return phase },
    get progress() { return progress() },
    resize(w, h, dpr) {
      W = w; H = h
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      cam.aspect = w / h
      fitEstablishing()
      fitSeat()
    },
    setPixelRatio(dpr) { renderer.setPixelRatio(dpr); renderer.setSize(W, H, false) },
    setTarget(r, instant) {
      target = r
      if (r && r.w > 0) setPaperSize(PAPER_W * r.h / r.w)
      fitSeat()
      if (instant && phase === 'live') { camPos.copy(seat.pos); camQuat.copy(seat.quat); camFov = seat.fov }
    },
    setLit(v) { litTarget = v ? 1 : 0 },
    setPaperColor(c) {
      paperTex.image = paperCanvas(c)
      paperTex.needsUpdate = true
    },
    setPaperShown(v) { paper.visible = v },
    setWaxColor(c) { waxMat.color.set(c) },
    setEnvelopeColor(c) { envMat.color.set(c) },
    intro(h, m) {
      hold = h; move = m; phaseT = 0
      if (m <= 0) { phase = 'live'; camPos.copy(seat.pos); camQuat.copy(seat.quat); camFov = seat.fov; return }
      phase = 'hold'
    },
    skip() {
      if (phase === 'live') return
      phase = 'live'
      camPos.copy(seat.pos); camQuat.copy(seat.quat); camFov = seat.fov
    },
    frame(dt) {
      if (disposed) return 0
      clock += dt
      phaseT += dt
      const f = applyLight(dt)
      if (phase === 'hold') {
        // the establishing shot breathes: a very slow push in
        const s = Math.min(1, phaseT / Math.max(0.01, hold))
        cam.position.copy(est.pos).addScaledVector(tmp.set(-0.4, -0.3, -1).normalize(), 0.05 * smooth(s))
        cam.quaternion.copy(est.quat)
        cam.fov = est.fov
        if (phaseT >= hold) { phase = 'move'; phaseT = 0 }
      } else if (phase === 'move') {
        const p = clamp01(phaseT / move)
        const e = smooth(p)
        // a dolly along a gentle arc: forward first, then down to the page; the tilt follows a little later
        ctrl.copy(est.pos).lerp(seat.pos, 0.55)
        ctrl.y = Math.max(est.pos.y, seat.pos.y) + 0.06
        a.copy(est.pos).lerp(ctrl, e)
        b.copy(ctrl).lerp(seat.pos, e)
        cam.position.copy(a).lerp(b, e)
        const et = smooth(clamp01((p - 0.08) / 0.92))
        cam.quaternion.copy(est.quat).slerp(seat.quat, et)
        cam.fov = est.fov + (seat.fov - est.fov) * e
        if (p >= 1) { phase = 'live'; camPos.copy(seat.pos); camQuat.copy(seat.quat); camFov = seat.fov }
      }
      if (phase === 'live') {
        // follow the seat (a scroll snaps it, see setTarget), with a faint breath
        const k = 1 - Math.exp(-dt * 14)
        camPos.lerp(seat.pos, k)
        camQuat.slerp(seat.quat, k)
        camFov += (seat.fov - camFov) * k
        const t = clock
        cam.position.copy(camPos)
        // kept very small: the HTML sheet does not drift, so a bigger sway reads as the desk wobbling under it
        cam.position.x += 0.0005 * Math.sin(t * 0.37)
        cam.position.y += 0.0006 * Math.sin(t * 2 * PI / 4.6)
        cam.position.z += 0.0004 * Math.sin(t * 0.29 + 1)
        eDrift.set(0.0003 * Math.sin(t * 0.41), 0.00025 * Math.sin(t * 0.53 + 2), 0.0002 * Math.sin(t * 0.23))
        qDrift.setFromEuler(eDrift)
        cam.quaternion.copy(camQuat).multiply(qDrift)
        cam.fov = camFov
      }
      cam.updateProjectionMatrix()
      renderer.render(scene, cam)
      return f
    },
    pickCandle(x, y) {
      ndc.set((x / W) * 2 - 1, -(y / H) * 2 + 1)
      ray.setFromCamera(ndc, cam)
      return ray.intersectObject(pick, false).length > 0
    },
    flameAt() {
      flameW.copy(CANDLE); flameW.y += FLAME_H + 0.015
      flameW.project(cam)
      return { x: (flameW.x + 1) / 2 * W, y: (1 - flameW.y) / 2 * H }
    },
    stats() {
      const i = renderer.info
      return { triangles: i.render.triangles, calls: i.render.calls, geometries: i.memory.geometries, textures: i.memory.textures }
    },
    dispose() {
      if (disposed) return
      disposed = true
      geos.forEach(g => g.dispose())
      mats.forEach(m => m.dispose())
      texs.forEach(t => t.dispose())
      light.shadow.map?.dispose()
      renderer.renderLists.dispose()
      renderer.dispose()
      // hand the context back now rather than at the next garbage collection (browsers cap how many may live)
      try { renderer.forceContextLoss() } catch { /* already lost */ }
    },
  }
  return api
}
