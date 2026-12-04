// The couriers as real 3D figures inside the map: a MapLibre custom layer drawing with three.js in the map's own GL context.
import * as THREE from 'three'
import { MercatorCoordinate, type CustomLayerInterface, type CustomRenderMethodInput, type Map as MlMap } from 'maplibre-gl'
import type { Journey, TransportId } from '../../types'
import { pointAtKm } from '../position'
import { SUN_DIR, addLights, disposeTree, paint, type Courier, type SceneLights } from './kit'
import { buildCourier } from './models'
import { angDiff, chordBearing, figureMetres, mercX, mercY } from './pathing'

export interface CourierFrame {
  km: number
  mode: TransportId
  resting: boolean
  /** 0 day .. 1 night */
  night: number
  show: boolean
}

const DEG = Math.PI / 180

export class CourierLayer implements CustomLayerInterface {
  readonly id = 'lj-courier3d'
  readonly type = 'custom' as const
  readonly renderingMode = '3d' as const
  frame: CourierFrame = { km: 0, mode: 'foot', resting: true, night: 0, show: false }
  failed = false
  /** triangles and draw calls of the last frame (for the curious) */
  stats = { triangles: 0, calls: 0, ms: 0 }

  private map: MlMap | null = null
  private renderer: THREE.WebGLRenderer | null = null
  private scene = new THREE.Scene()
  private camera = new THREE.Camera()
  private wrap = new THREE.Group()
  private turner = new THREE.Group()
  private lights: SceneLights
  private models = new Map<TransportId, { c: Courier; hide: THREE.Object3D[] }>()
  private shadowMat: THREE.MeshBasicMaterial
  private xrayMat: THREE.MeshBasicMaterial
  private blob: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  private last = 0
  private t = 0
  private heading: number | null = null
  private lastKm = 0
  private lastMode: TransportId | null = null
  private go = 0
  private turn = 0
  private vw = 0
  private vh = 0
  private L = new THREE.Matrix4()
  private R = new THREE.Matrix4().makeRotationX(Math.PI / 2)
  private journey: Journey
  private onFail: () => void

  constructor(journey: Journey, onFail: () => void) {
    this.journey = journey
    this.onFail = onFail
    this.lights = addLights(this.scene)
    this.wrap.matrixAutoUpdate = false
    this.wrap.add(this.turner)
    this.scene.add(this.wrap)
    // a soft patch of shade on the ground under the figure
    const cv = document.createElement('canvas')
    cv.width = cv.height = 64
    const g = cv.getContext('2d')
    if (g) {
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      grad.addColorStop(0, 'rgba(42,26,12,0.5)'); grad.addColorStop(0.55, 'rgba(42,26,12,0.22)'); grad.addColorStop(1, 'rgba(42,26,12,0)')
      g.fillStyle = grad; g.fillRect(0, 0, 64, 64)
    }
    const tex = new THREE.CanvasTexture(cv)
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }))
    this.blob.rotation.x = -Math.PI / 2
    this.blob.position.y = 0.01
    this.blob.renderOrder = -1
    this.blob.userData.noShadow = true
    this.turner.add(this.blob)
    this.shadowMat = new THREE.MeshBasicMaterial({
      color: 0x2a1a0c, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide,
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
    })
    // where a house stands between the camera and the figure: a faint ink silhouette through the walls, once per pixel
    this.xrayMat = new THREE.MeshBasicMaterial({
      color: 0x3a2412, transparent: true, opacity: 0.42, depthWrite: false, depthFunc: THREE.GreaterDepth,
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
    })
  }

  private lost = () => {
    // the old GL objects died with the context: a fresh renderer uploads everything again.
    // Drop the old one properly, or its listeners would re-initialise themselves on the map's restored context.
    try { this.renderer?.dispose() } catch { /* context already gone */ }
    this.renderer = null
    this.vw = this.vh = 0
  }

  onAdd(map: MlMap) {
    this.map = map
    map.on('webglcontextlost', this.lost)
  }

  onRemove() {
    this.map?.off('webglcontextlost', this.lost)
    for (const m of this.models.values()) disposeTree(m.c.root)
    this.models.clear()
    this.shadowMat.dispose()
    this.xrayMat.dispose()
    // the shared paint material keeps a dispose listener per renderer: dispose it so old renderers can be freed (it recompiles on next use)
    paint().dispose()
    this.blob.geometry.dispose(); this.blob.material.map?.dispose(); this.blob.material.dispose()
    // the GL context belongs to the map: release three's own objects only
    try { this.renderer?.dispose() } catch { /* context already gone */ }
    this.renderer = null
    this.map = null
  }

  private fail(e: unknown) {
    if (this.failed) return
    this.failed = true
    console.warn('[lontano] 3D courier unavailable, using the engraved sprite', e)
    this.onFail()
  }

  private model(mode: TransportId) {
    let m = this.models.get(mode)
    if (!m) {
      const c = buildCourier(mode)
      const hide: THREE.Object3D[] = []
      c.root.traverse(o => { if (o.userData.noShadow) hide.push(o) })
      m = { c, hide }
      this.models.set(mode, m)
      this.turner.add(c.root)
    }
    for (const [k, v] of this.models) v.c.root.visible = k === mode
    this.blob.scale.set(m.c.blob[0], m.c.blob[1], 1)
    return m
  }

  render(gl: WebGL2RenderingContext, args: CustomRenderMethodInput) {
    const map = this.map, f = this.frame
    if (!map || this.failed || !f.show) { this.last = 0; return }
    if (gl.isContextLost()) return
    const t0 = performance.now()
    try {
      if (!this.renderer) {
        const r = this.renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl, antialias: true })
        r.autoClear = false
        r.setPixelRatio(1)
      }
      const renderer = this.renderer
      const dt = this.last ? Math.min(0.1, (t0 - this.last) / 1000) : 0.016
      this.last = t0
      this.t += dt

      const { c: model, hide } = this.model(f.mode)
      const journey = this.journey
      const pos = pointAtKm(journey, f.km)
      const zoom = map.getZoom()
      const small = map.getContainer().clientWidth < 520
      // world metres per model unit: the figure's own size on the ground, held at a few pixels only when far out
      const S = figureMetres(zoom, pos.lat, model.metres, model.span, small)
      const kmPerUnit = S / 1000

      // heading: across a chord as long as the figure, then eased so it never snaps
      const want = chordBearing(journey, f.km, model.wheelbase * kmPerUnit)
      const jumped = this.lastMode !== f.mode || Math.abs(f.km - this.lastKm) > model.wheelbase * kmPerUnit * 12
      let turnNow = 0
      if (this.heading === null || jumped) this.heading = want
      else {
        const d = angDiff(this.heading, want) * (1 - Math.exp(-dt / 0.16))
        this.heading = (this.heading + d + 360) % 360
        turnNow = (d * DEG) / Math.max(dt, 1e-3)
      }
      this.turn += (turnNow - this.turn) * (1 - Math.exp(-dt / 0.5))
      this.lastKm = f.km; this.lastMode = f.mode
      this.go += ((f.resting ? 0 : 1) - this.go) * (1 - Math.exp(-dt / 0.6))
      if (jumped && this.models.size === 1 && this.t < 0.1) this.go = f.resting ? 0 : 1
      const heading = this.heading
      const theta = Math.PI / 2 - heading * DEG
      this.turner.rotation.y = theta

      // the route behind the courier, in its own frame (for the cars of a train, a smoke trail)
      const mc = MercatorCoordinate.fromLngLat([pos.lon, pos.lat], 0)
      const mPerMerc = 1 / mc.meterInMercatorCoordinateUnits()
      const x0 = mercX(pos.lon), y0 = mercY(pos.lat)
      const cosT = Math.cos(theta), sinT = Math.sin(theta)
      const behind = (d: number) => {
        const km = f.km - d * kmPerUnit
        let ex: number, sz: number, yaw: number
        if (km >= 0) {
          const p = pointAtKm(journey, km)
          ex = ((mercX(p.lon) - x0) * mPerMerc) / S
          sz = ((mercY(p.lat) - y0) * mPerMerc) / S
          yaw = chordBearing(journey, km, model.wheelbase * kmPerUnit)
        } else {
          const p = pointAtKm(journey, 0)
          const b = p.bearing * DEG, back = -km / kmPerUnit
          ex = ((mercX(p.lon) - x0) * mPerMerc) / S - Math.sin(b) * back
          sz = ((mercY(p.lat) - y0) * mPerMerc) / S + Math.cos(b) * back
          yaw = p.bearing
        }
        return { x: ex * cosT - sz * sinT, z: ex * sinT + sz * cosT, yaw: -angDiff(heading, yaw) * DEG }
      }

      model.update({ t: this.t, dt, go: this.go, night: f.night, turn: this.turn, behind })
      this.lights.set(f.night)

      // camera: the map's own matrix, then metres at the courier's spot (x east, y up, z south)
      let mx = mc.x
      const cx = mercX(map.getCenter().lng)
      mx += Math.round(cx - mx)
      const s = S / mPerMerc
      this.L.makeTranslation(mx, mc.y, 0).scale(new THREE.Vector3(s, -s, s)).multiply(this.R)
      const main = args.defaultProjectionData.mainMatrix
      this.camera.projectionMatrix.fromArray(main as unknown as number[]).multiply(this.L)
      this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert()

      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight
      if (w !== this.vw || h !== this.vh) { this.vw = w; this.vh = h; renderer.setViewport(0, 0, w, h) }
      renderer.resetState()
      renderer.info.reset()
      renderer.info.autoReset = false

      // 1. the shadow: the figure flattened onto the ground, each pixel darkened once (stencil)
      renderer.clear(false, false, true)
      const d = model.shadow === 'cast' ? SUN_DIR : [0, -1, 0]
      this.wrap.matrix.set(1, -d[0] / d[1], 0, 0, 0, 0, 0, 0.012, 0, -d[2] / d[1], 1, 0, 0, 0, 0, 1)
      this.wrap.matrixWorldNeedsUpdate = true
      this.shadowMat.opacity = (model.shadow === 'cast' ? 0.3 : 0.22) * (1 - 0.35 * f.night)
      for (const o of hide) o.visible = false
      this.blob.visible = false
      this.scene.overrideMaterial = this.shadowMat
      renderer.render(this.scene, this.camera)
      // 2. the figure seen through any house in front of it (it is a few metres tall now, and streets are narrow)
      this.wrap.matrix.identity()
      this.wrap.matrixWorldNeedsUpdate = true
      renderer.clear(false, false, true)
      this.xrayMat.opacity = 0.42 * (1 - 0.3 * f.night)
      this.scene.overrideMaterial = this.xrayMat
      renderer.render(this.scene, this.camera)
      this.scene.overrideMaterial = null
      for (const o of hide) o.visible = true
      this.blob.visible = true
      // 3. the figure
      renderer.render(this.scene, this.camera)
      renderer.resetState()
      this.stats.triangles = renderer.info.render.triangles
      this.stats.calls = renderer.info.render.calls
      this.stats.ms = performance.now() - t0
    } catch (e) {
      this.fail(e)
    }
  }
}

