// TEMPORARY model viewer (deleted before finishing). ?m=horse&go=1&night=0&cols=4&rows=2&t0=0&step=0.1
import * as THREE from 'three'
import { addLights, buildCourier } from './layer'
import type { TransportId } from '../../types'
const q = new URLSearchParams(location.search)
const mode = (q.get('m') || 'horse') as TransportId
const go = Number(q.get('go') ?? 1), night = Number(q.get('night') ?? 0)
const cols = Number(q.get('cols') ?? 4), rows = Number(q.get('rows') ?? 2)
const step = Number(q.get('step') ?? 0.07), dist = Number(q.get('d') ?? 6), cy = Number(q.get('cy') ?? 1.1)
const bend = Number(q.get('bend') ?? 0)
const W = innerWidth, H = innerHeight
const canvas = document.getElementById('c') as HTMLCanvasElement
const r = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true })
r.setSize(W, H); r.autoClear = false
const scene = new THREE.Scene()
const lights = addLights(scene); lights.set(night)
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: night ? 0xb5a88f : 0xecdcb9 }))
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; scene.add(ground)
const m = buildCourier(mode)
scene.add(m.root)
const cam = new THREE.PerspectiveCamera(32, (W / cols) / (H / rows), 0.1, 500)
const angles: [number, number][] = (q.get('angles') || '90:8,35:28,-150:38,0:89').split(',').map(s => s.split(':').map(Number) as [number, number])
const behind = (d: number) => { const a = bend * d * 0.02; return { x: -d * Math.cos(a), z: d * Math.sin(a) * 1, yaw: -a * 2 } }
let t = Number(q.get('t0') ?? 0)
// settle
for (let i = 0; i < 200; i++) { t += 1 / 60; m.update({ t, dt: 1 / 60, go, night, turn: Number(q.get('turn') ?? 0), behind }) }
r.setClearColor(night ? 0xb5a88f : 0xecdcb9); r.clear()
for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
  const k = j * cols + i
  const n = Math.max(1, Math.round(step * 60))
  for (let s = 0; s < n; s++) { t += step / n; m.update({ t, dt: step / n, go, night, turn: Number(q.get('turn') ?? 0), behind }) }
  const [az, el] = angles[q.get('same') ? 0 : (j % angles.length)]
  const a = az * Math.PI / 180, e = el * Math.PI / 180
  cam.position.set(Math.sin(a) * Math.cos(e) * dist, cy + Math.sin(e) * dist, Math.cos(a) * Math.cos(e) * dist)
  cam.lookAt(0, cy, 0)
  const vw = W / cols, vh = H / rows
  r.setViewport(i * vw, H - (j + 1) * vh, vw, vh); r.setScissor(i * vw, H - (j + 1) * vh, vw, vh); r.setScissorTest(true)
  r.render(scene, cam)
  void k
}
r.info.autoReset = false; r.info.reset(); r.render(scene, cam)
console.error('tris', r.info.render.triangles, 'calls', r.info.render.calls)
;(window as unknown as { done: boolean }).done = true
