// The pigeonhole rack: an oak cabinet on a plastered wall, one slot per friend, their letters inside.
// Drawn once (and again on resize), never animated: one frame of real light, shadow and ambient occlusion.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export interface LetterSpec {
  color: string
  stamp: string
  font: string
  ink: string
  to: string
  toPlace: string
  toCountry?: string
  postmark: string
  date: string
  /** not yet opened: only the plain back shows, the design stays a surprise */
  sealed?: boolean
}
export interface CellSpec { name?: string; letters: LetterSpec[] }
export interface Rect { x: number; y: number; w: number; h: number }
export interface RackScene {
  /** canvas height in CSS pixels for this width */
  resize(width: number): number
  render(): void
  /** each slot's opening, in CSS pixels on the canvas */
  cellRects(): Rect[]
  dispose(): void
}

// ---- sizes, in metres ----
const T = 0.018            // board thickness
const CW = 0.26, CH = 0.165, D = 0.3
const RAIL_H = 0.044, RAIL_D = 0.022, RAIL_UP = 0.006   // the lipped front rail on each shelf, standing proud of it
const ENV_W = 0.19, ENV_H = 0.11, ENV_T = 0.0024
const CROWN = 0.05, PLINTH = 0.055
const FOV = 24

/* ---------- surfaces drawn on canvases ---------- */
function rng(seed: number) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 } }

function noise2(seed: number) {
  const r = rng(seed), tab = new Float32Array(1024)
  for (let i = 0; i < tab.length; i++) tab[i] = r()
  const at = (x: number, y: number) => tab[((x * 73856093) ^ (y * 19349663)) & 1023]
  return (x: number, y: number) => {
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
  }
}

/** Aged oak, grain running along x: growth lines, ray flecks, open pores, a darker patina. */
function oakCanvas(seed: number, dark = false): { color: HTMLCanvasElement; bump: HTMLCanvasElement } {
  const W = 1024, H = 512
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const b = document.createElement('canvas'); b.width = W; b.height = H
  const ctx = c.getContext('2d')!, bctx = b.getContext('2d')!
  const img = ctx.createImageData(W, H), bimg = bctx.createImageData(W, H)
  const n1 = noise2(seed), n2 = noise2(seed + 7), n3 = noise2(seed + 13)
  const lo = dark ? [26, 15, 8] : [34, 18, 8], mid = dark ? [48, 29, 16] : [60, 34, 16], hi = dark ? [70, 45, 26] : [88, 54, 28]
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H
    const warp = n1(u * 3, v * 4) * 3 + n2(u * 10, v * 6) * 0.6
    const band = v * 22 + warp
    const ring = band - Math.floor(band)
    const late = Math.pow(ring, 2.6)
    const fibre = n2(u * 8, v * 240 + warp * 6)
    const tone = n3(u * 1.5, v * 3)
    let t = 0.55 + (tone - 0.5) * 0.5 - late * 0.4 + (fibre - 0.5) * 0.35
    t = Math.max(0, Math.min(1, t))
    const i = (y * W + x) * 4
    for (let k = 0; k < 3; k++) img.data[i + k] = t < 0.5 ? lo[k] + (mid[k] - lo[k]) * t * 2 : mid[k] + (hi[k] - mid[k]) * (t - 0.5) * 2
    img.data[i + 3] = 255
    const g = Math.round(128 + (fibre - 0.5) * 70 - late * 50)
    bimg.data[i] = bimg.data[i + 1] = bimg.data[i + 2] = g; bimg.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0); bctx.putImageData(bimg, 0, 0)
  const r = rng(seed * 3 + 1)
  // ray flecks: the silvery ribbons of quarter-sawn oak
  for (let i = 0; i < 160; i++) {
    const x = r() * W, y = r() * H, len = 8 + r() * 34
    ctx.fillStyle = `rgba(${dark ? '150,110,70' : '205,160,105'},${0.08 + r() * 0.12})`
    ctx.beginPath(); ctx.ellipse(x, y, len, 1 + r() * 2, (r() - 0.5) * 0.15, 0, Math.PI * 2); ctx.fill()
  }
  // pores
  for (let i = 0; i < 4200; i++) {
    const x = r() * W, y = r() * H, len = 2 + r() * 9
    ctx.strokeStyle = `rgba(25,12,4,${0.12 + r() * 0.25})`; ctx.lineWidth = 0.6 + r() * 0.6
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke()
    bctx.strokeStyle = 'rgba(0,0,0,.35)'; bctx.lineWidth = 0.8
    bctx.beginPath(); bctx.moveTo(x, y); bctx.lineTo(x + len, y); bctx.stroke()
  }
  // a century of use: fine scratches, a few dents
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = r() * H, len = 10 + r() * 70, a = (r() - 0.5) * 1.2
    ctx.strokeStyle = `rgba(${dark ? '120,90,60' : '196,150,100'},${0.1 + r() * 0.18})`; ctx.lineWidth = 0.6 + r() * 0.8
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke()
    bctx.strokeStyle = 'rgba(0,0,0,.5)'; bctx.lineWidth = 1
    bctx.beginPath(); bctx.moveTo(x, y); bctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); bctx.stroke()
  }
  for (let i = 0; i < 18; i++) {
    const x = r() * W, y = r() * H
    ctx.fillStyle = 'rgba(20,10,4,.18)'; ctx.beginPath(); ctx.ellipse(x, y, 2 + r() * 4, 1.5 + r() * 2, r() * 3, 0, Math.PI * 2); ctx.fill()
    bctx.fillStyle = 'rgba(0,0,0,.6)'; bctx.beginPath(); bctx.ellipse(x, y, 2 + r() * 4, 1.5 + r() * 2, r() * 3, 0, Math.PI * 2); bctx.fill()
  }
  return { color: c, bump: b }
}

/** Paper that has waited in a drawer: yellowed towards the edges, freckled with foxing. */
function agePaper(ctx: CanvasRenderingContext2D, W: number, H: number, seed: number, amount = 1) {
  const r = rng(seed)
  for (let i = 0; i < 26 * amount; i++) {
    const x = r() * W, y = r() * H, rad = 1.5 + r() * (r() > 0.85 ? 12 : 4)
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad)
    g.addColorStop(0, `rgba(140,90,40,${0.1 + r() * 0.2})`); g.addColorStop(1, 'rgba(140,90,40,0)')
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  const e = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.62)
  e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, `rgba(150,105,45,${0.28 * amount})`)
  ctx.fillStyle = e; ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = `rgba(190,150,80,${0.08 * amount})`; ctx.fillRect(0, 0, W, H)
}

const loadImage = (src: string) => new Promise<HTMLImageElement | null>(res => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src })

/** The face of an envelope: its paper, the stamp, a postmark, the address in the sender's hand. */
async function envelopeCanvas(l: LetterSpec): Promise<HTMLCanvasElement> {
  const W = 900, H = Math.round((W * ENV_H) / ENV_W)
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = l.color; ctx.fillRect(0, 0, W, H)
  // paper grain and a little handling at the edges
  const r = rng(l.to.length * 31 + l.date.length)
  for (let i = 0; i < 2200; i++) { ctx.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '60,40,20'},${r() * 0.05})`; ctx.fillRect(r() * W, r() * H, 2, 2) }
  const edge = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.62)
  edge.addColorStop(0, 'rgba(0,0,0,0)'); edge.addColorStop(1, 'rgba(70,45,20,.18)')
  ctx.fillStyle = edge; ctx.fillRect(0, 0, W, H)
  agePaper(ctx, W, H, l.to.length * 7 + l.date.charCodeAt(0), 0.8)
  if (l.sealed) {
    // the back of a plain envelope: four flaps and a blob of red wax where they meet
    const cx = W / 2, cy = H * 0.54
    ctx.fillStyle = 'rgba(120,95,60,.07)'
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cx, cy); ctx.lineTo(W, 0); ctx.closePath(); ctx.fill()
    ctx.strokeStyle = 'rgba(110,85,50,.35)'; ctx.lineWidth = 2.5
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cx, cy); ctx.lineTo(W, 0); ctx.stroke()
    ctx.strokeStyle = 'rgba(110,85,50,.2)'
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(cx - 70, cy - 10); ctx.moveTo(W, H); ctx.lineTo(cx + 70, cy - 10); ctx.stroke()
    const wax = ctx.createRadialGradient(cx - 10, cy - 12, 4, cx, cy, 46)
    wax.addColorStop(0, '#b23a32'); wax.addColorStop(0.7, '#7c1a17'); wax.addColorStop(1, '#4e0d0c')
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2
    ctx.fillStyle = wax; ctx.beginPath()
    for (let a = 0; a <= 24; a++) { const t = (a / 24) * Math.PI * 2, rr = 44 + Math.sin(a * 2.7) * 3; ctx.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr) }
    ctx.fill(); ctx.restore()
    ctx.strokeStyle = 'rgba(255,200,180,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 28, 0, Math.PI * 2); ctx.stroke()
    return c
  }
  // stamp
  const img = await loadImage(l.stamp)
  const sw = 108, sh = img ? (sw * img.height) / img.width : 128
  const sx = W - sw - 40, sy = 34
  if (img) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1; ctx.drawImage(img, sx, sy, sw, sh); ctx.restore() }
  // postmark over its corner, with wavy cancel lines
  ctx.save()
  ctx.strokeStyle = 'rgba(28,24,30,.62)'; ctx.fillStyle = 'rgba(28,24,30,.62)'; ctx.lineWidth = 3
  const px = sx - 6, py = sy + sh * 0.62, pr = 56
  ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.stroke()
  ctx.beginPath(); ctx.arc(px, py, pr - 17, 0, Math.PI * 2); ctx.lineWidth = 1.6; ctx.stroke()
  ctx.font = '600 15px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const town = l.postmark.toUpperCase().slice(0, 14)
  for (let i = 0; i < town.length; i++) {
    const a = -Math.PI / 2 + (i - (town.length - 1) / 2) * 0.2
    ctx.save(); ctx.translate(px + Math.cos(a) * (pr - 9), py + Math.sin(a) * (pr - 9)); ctx.rotate(a + Math.PI / 2); ctx.fillText(town[i], 0, 0); ctx.restore()
  }
  ctx.font = '600 16px "IBM Plex Mono", monospace'; ctx.fillText(l.date, px, py)
  ctx.lineWidth = 3
  for (let k = 0; k < 4; k++) {
    ctx.beginPath()
    for (let x = 0; x <= 150; x += 6) ctx.lineTo(px + pr + 4 + x, py - 24 + k * 16 + Math.sin(x / 13) * 5)
    ctx.stroke()
  }
  ctx.restore()
  // the address, in the sender's hand and ink
  await document.fonts?.load(`64px ${l.font}`).catch(() => {})
  ctx.fillStyle = l.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
  const lines = [l.to, l.toPlace, l.toCountry].filter(Boolean) as string[]
  lines.forEach((s, i) => {
    ctx.font = `${i === 0 ? 84 : 60}px ${l.font}`
    ctx.fillText(s, 120 + i * 36, H * 0.6 + i * 74, W - 200)
  })
  return c
}

/** A brass-framed name card. */
function cardCanvas(name: string | undefined): HTMLCanvasElement {
  const W = 512, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#e8dcbd'; ctx.fillRect(0, 0, W, H)
  const r = rng(name?.length ?? 3)
  for (let i = 0; i < 600; i++) { ctx.fillStyle = `rgba(90,60,30,${r() * 0.05})`; ctx.fillRect(r() * W, r() * H, 2, 2) }
  agePaper(ctx, W, H, (name?.length ?? 3) * 13, 1.2)
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.12)'); g.addColorStop(0.2, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(80,50,20,.12)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  if (name) {
    ctx.fillStyle = '#16202e'; ctx.strokeStyle = '#16202e'; ctx.lineWidth = 1.6; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.font = `96px "La Belle Aurore", "Homemade Apple", cursive`
    ctx.fillText(name, W / 2, H * 0.6, W - 40); ctx.strokeText(name, W / 2, H * 0.6, W - 40)
  }
  return c
}

/** Box geometry whose UVs follow world size, so the grain keeps its scale on every board. */
function board(w: number, h: number, d: number, vertical: boolean, seed: number, round = 0): THREE.BufferGeometry {
  const g = round ? new RoundedBoxGeometry(w, h, d, 2, round) : new THREE.BoxGeometry(w, h, d)
  const pos = g.attributes.position, nrm = g.attributes.normal, uv = g.attributes.uv
  const r = rng(seed), ox = r() * 3, oy = r() * 3, S = 0.62
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
    const ax = Math.abs(nrm.getX(i)), ay = Math.abs(nrm.getY(i))
    // the grain runs along the board's long axis on every face
    let a: number, b: number
    if (vertical) { a = y; b = ax > 0.5 ? z : x }
    else if (ax > 0.5) { a = z; b = y } else { a = x; b = ay > 0.5 ? z : y }
    uv.setXY(i, a / S + ox, b / (S * 0.5) + oy)
  }
  uv.needsUpdate = true
  const half = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) half.set([w / 2, h / 2, d / 2], i * 3)
  g.setAttribute('aHalf', new THREE.BufferAttribute(half, 3))
  return g
}

const NOISE = `
float wHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(wHash(i), wHash(i + vec3(1,0,0)), f.x), mix(wHash(i + vec3(0,1,0)), wHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(wHash(i + vec3(0,0,1)), wHash(i + vec3(1,0,1)), f.x), mix(wHash(i + vec3(0,1,1)), wHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`

/** Varnish rubbed through on the edges by hands and letters, and a little dust on what faces up. */
function weather(m: THREE.MeshStandardMaterial, wear: number, dust: number) {
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aHalf;\nvarying vec3 vLoc; varying vec3 vHalf; varying vec3 vWPos; varying vec3 vWNrm;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position; vHalf = aHalf; vWPos = (modelMatrix * vec4(position, 1.0)).xyz; vWNrm = normalize(mat3(modelMatrix) * normal);')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLoc; varying vec3 vHalf; varying vec3 vWPos; varying vec3 vWNrm;' + NOISE + '\nfloat wWear;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 dd = max(vHalf - abs(vLoc), 0.0);
        float edgeD = dd.x + dd.y + dd.z - min(dd.x, min(dd.y, dd.z)) - max(dd.x, max(dd.y, dd.z));
        float patchy = wNoise(vWPos * 38.0) * 0.65 + wNoise(vWPos * 160.0) * 0.35;
        wWear = (1.0 - smoothstep(0.0, 0.002 + 0.008 * patchy, edgeD)) * smoothstep(0.38, 0.66, patchy) * ${wear.toFixed(2)};
        vec3 bare = mix(vec3(0.46, 0.29, 0.13), diffuseColor.rgb * 2.2, 0.35);
        diffuseColor.rgb = mix(diffuseColor.rgb, bare, wWear * 0.8);
        // grime darkens the boards just inside the worn bands
        diffuseColor.rgb *= 1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.02, edgeD)) * (1.0 - wWear) * ${wear.toFixed(2)};
        float up = smoothstep(0.75, 0.98, vWNrm.y);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.39, 0.34), up * (0.35 + 0.65 * wNoise(vWPos * 90.0)) * ${dust.toFixed(2)});`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.85, wWear);')
  }
}

export async function createRack(canvas: HTMLCanvasElement, cols: number, cells: CellSpec[], dpr: number): Promise<RackScene> {
  const rows = Math.max(1, Math.ceil(cells.length / cols))
  const W = cols * CW + (cols + 1) * T, BODY = rows * (CH + T) + T
  const H = BODY + CROWN + PLINTH

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default' })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(dpr)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.0
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.VSMShadowMap

  const scene = new THREE.Scene()
  const disposables: { dispose(): void }[] = []
  const keep = <X extends { dispose(): void }>(x: X) => { disposables.push(x); return x }
  const tex = (c: HTMLCanvasElement, srgb = true) => { const t = keep(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t }

  const oak = oakCanvas(17), oakDark = oakCanvas(29, true)
  const oakMat = keep(new THREE.MeshPhysicalMaterial({ map: tex(oak.color), bumpMap: tex(oak.bump, false), bumpScale: 0.6, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.38 }))
  const innerMat = keep(new THREE.MeshStandardMaterial({ map: tex(oakDark.color), bumpMap: tex(oakDark.bump, false), bumpScale: 0.4, roughness: 0.82, envMapIntensity: 0.5 }))
  // tarnished, not polished
  const brass = keep(new THREE.MeshStandardMaterial({ color: 0xa8854a, metalness: 0.9, roughness: 0.5 }))
  weather(oakMat, 0.7, 0.2); weather(innerMat, 0.25, 0.28)
  const paperSide = keep(new THREE.MeshStandardMaterial({ color: 0xe9dfc8, roughness: 0.9 }))

  const add = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, cast = true) => {
    keep(g)
    const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; scene.add(o); return o
  }

  // the wall is the page itself: only the shadow the rack casts on it is drawn
  const wall = add(new THREE.PlaneGeometry(12, 12), keep(new THREE.ShadowMaterial({ color: 0x3a2410, opacity: 0.26 })), 0, 0, -D / 2 - 0.012, false)
  wall.receiveShadow = true

  const top = H / 2 - CROWN, bottom = top - BODY
  const left = -W / 2
  // back, sides, dividers, shelves
  add(board(W, BODY, 0.006, true, 1), keep(new THREE.MeshStandardMaterial({ color: 0x120a04, roughness: 1 })), 0, (top + bottom) / 2, -D / 2 - 0.009, false)
  // the back is made of narrow vertical planks, with hairline gaps between them
  const PLANK = 0.092, nPl = Math.ceil(W / PLANK)
  for (let p = 0; p < nPl; p++) {
    const pw = Math.min(PLANK, W - p * PLANK) - 0.0015
    add(board(pw, BODY, 0.008, true, 300 + p, 0.0012), innerMat, left + p * PLANK + pw / 2, (top + bottom) / 2, -D / 2 - 0.002, false)
  }
  for (let i = 0; i <= cols; i++) {
    const x = left + T / 2 + i * (CW + T)
    add(board(T, BODY, D, true, 10 + i, i === 0 || i === cols ? 0 : 0.003), i === 0 || i === cols ? oakMat : innerMat, x, (top + bottom) / 2, 0)
    // the front edge of each divider, in the finished oak
    add(board(T + 0.002, BODY, 0.006, true, 30 + i, 0.002), oakMat, x, (top + bottom) / 2, D / 2 - 0.002)
  }
  for (let j = 0; j <= rows; j++) {
    const y = top - T / 2 - j * (CH + T)
    add(board(W, T, D, false, 50 + j), innerMat, 0, y, 0)
    // the lipped rail in front of every shelf but the top one, where the name cards are held
    if (j > 0) add(board(W + 0.004, RAIL_H, RAIL_D, false, 70 + j, 0.005), oakMat, 0, y + T / 2 + RAIL_UP - RAIL_H / 2, D / 2 + RAIL_D / 2 - 0.004)
  }
  // crown and plinth
  add(board(W + 0.07, 0.03, D + 0.06, false, 90, 0.008), oakMat, 0, top + CROWN - 0.015, 0.01)
  add(board(W + 0.03, CROWN - 0.03, D + 0.025, false, 91, 0.006), oakMat, 0, top + (CROWN - 0.03) / 2, 0.004)
  add(board(W + 0.03, PLINTH, D + 0.025, false, 92, 0.006), oakMat, 0, bottom - PLINTH / 2, 0.004)

  // name cards and letters
  // the hand on the cards has to be loaded before it is painted into a texture
  if (document.fonts) {
    await document.fonts.ready
    await document.fonts.load('96px "La Belle Aurore"', cells.map(c => c.name ?? '').join('')).catch(() => {})
  }
  const jobs: Promise<void>[] = []
  cells.forEach((cell, k) => {
    const i = k % cols, j = Math.floor(k / cols)
    const x0 = left + T + i * (CW + T), cx = x0 + CW / 2
    const floor = top - T - j * (CH + T) - CH
    // the card holder on the rail below the opening
    const railY = floor + RAIL_UP - RAIL_H / 2
    const zf = D / 2 + RAIL_D - 0.004
    add(board(0.128, 0.03, 0.003, false, 200 + k, 0.0012), brass, cx, railY, zf + 0.0015, false)
    for (const sx of [-0.058, 0.058]) {
      const screw = add(new THREE.SphereGeometry(0.0028, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), brass, cx + sx, railY, zf + 0.003, false)
      screw.rotation.x = Math.PI / 2
    }
    const card = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.118, 0.024)), keep(new THREE.MeshStandardMaterial({ map: tex(cardCanvas(cell.name)), roughness: 0.85 })))
    card.position.set(cx, railY, zf + 0.0032); card.receiveShadow = true; scene.add(card)
    // the letters, newest first
    const r = rng(k * 97 + 5)
    cell.letters.slice(0, 4).forEach((l, n) => {
      jobs.push(envelopeCanvas(l).then(face => {
        const faceMat = keep(new THREE.MeshStandardMaterial({ map: tex(face), roughness: 0.82 }))
        const back = keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(l.color), roughness: 0.85 }))
        const mats = [paperSide, paperSide, paperSide, paperSide, faceMat, back]
        const g = keep(new THREE.BoxGeometry(ENV_W, ENV_H, ENV_T, 18, 8, 1))
        // paper is never flat: a soft bow across, a slight curl at one corner
        const bow = 0.0035 + r() * 0.003, curl = (r() - 0.5) * 0.006, pp = g.attributes.position
        for (let q = 0; q < pp.count; q++) {
          const u = pp.getX(q) / ENV_W + 0.5, w = pp.getY(q) / ENV_H + 0.5
          pp.setZ(q, pp.getZ(q) - bow * Math.sin(Math.PI * u) + curl * Math.pow(u * w, 3))
        }
        g.computeVertexNormals()
        const m = new THREE.Mesh(g, mats); m.castShadow = true; m.receiveShadow = true
        const pivot = new THREE.Group()
        // all standing on edge, the newest in front, each leaning on the one behind it
        m.position.y = ENV_H / 2
        pivot.add(m)
        const behind = Math.min(4, cell.letters.length) - 1 - n
        pivot.position.set(cx + (r() - 0.5) * 0.034, floor + 0.0005, -D / 2 + 0.034 + behind * 0.013)
        pivot.rotation.set(-0.2 - r() * 0.06, (r() - 0.5) * 0.1, (r() - 0.5) * 0.06)
        scene.add(pivot)
      }))
    })
  })
  await Promise.all(jobs)

  // light: a window up and to the left, the room's warm bounce, a faint fill from the right
  // a room around it, for the reflections in the brass and the varnish
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const envTex = keep(pmrem.fromScene(room, 0.04).texture)
  room.dispose(); pmrem.dispose()
  scene.environment = envTex
  scene.environmentIntensity = 0.22
  scene.add(new THREE.HemisphereLight(0xfff1dc, 0x4a3420, 0.45))
  const key = new THREE.DirectionalLight(0xffe7c4, 2.6)
  key.position.set(-0.8, 1.2, 2.4); key.target.position.set(0, 0, 0); scene.add(key, key.target)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  const sc = key.shadow.camera as THREE.OrthographicCamera
  sc.left = -W * 0.7; sc.right = W * 0.7; sc.top = H * 0.8; sc.bottom = -H * 0.8; sc.near = 0.5; sc.far = 5
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.002; key.shadow.radius = 18; key.shadow.blurSamples = 24
  const fill = new THREE.DirectionalLight(0xdde4ff, 0.3); fill.position.set(1.5, 0.3, 1.2); scene.add(fill)
  // light from the room in front, reaching into the slots
  const front = new THREE.DirectionalLight(0xfff0dc, 0.35); front.position.set(0, 0.25, 2); scene.add(front)

  const MARGIN = 0.055
  // extra room below and to the right, where the shadow falls on the wall
  const DROP = 0.07
  const aspect = (W + 2 * MARGIN + 0.07) / (H + 2 * MARGIN + DROP)
  const camera = new THREE.PerspectiveCamera(FOV, aspect, 0.05, 20)
  const dist = (H / 2 + MARGIN + DROP / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2)) + D / 2
  camera.position.set(0, H * 0.12 - DROP / 2, dist)
  camera.lookAt(0, -DROP / 2, 0)

  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))
  const ao = new GTAOPass(scene, camera, 2, 2)
  ao.updateGtaoMaterial({ radius: 0.09, distanceExponent: 1.4, thickness: 1, scale: 1.1 })
  ao.blendIntensity = 1
  composer.addPass(ao)
  composer.addPass(new OutputPass())
  // an old photograph's colour: a little faded, a little warm, a fine grain (premultiplied, so the page stays clear)
  composer.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec4 c = texture2D(tDiffuse, vUv);
        float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        vec3 sep = l * vec3(1.08, 0.95, 0.76);
        vec3 g = mix(c.rgb, sep, 0.3);
        g = g * 0.9 + c.a * vec3(0.05, 0.04, 0.025);
        g += (h(gl_FragCoord.xy) - 0.5) * 0.035 * c.a;
        gl_FragColor = vec4(clamp(g, 0.0, c.a), c.a);
      }`,
  }))

  let cssW = 0, cssH = 0
  const api: RackScene = {
    resize(width) {
      cssW = Math.max(2, Math.round(width)); cssH = Math.round(cssW / aspect)
      renderer.setSize(cssW, cssH, false)
      composer.setPixelRatio(dpr); composer.setSize(cssW, cssH)
      camera.aspect = cssW / cssH; camera.updateProjectionMatrix()
      return cssH
    },
    render() { composer.render() },
    cellRects() {
      const v = new THREE.Vector3()
      const toPx = (x: number, y: number) => { v.set(x, y, D / 2 + RAIL_D).project(camera); return [(v.x + 1) / 2 * cssW, (1 - v.y) / 2 * cssH] }
      return cells.map((_, k) => {
        const i = k % cols, j = Math.floor(k / cols)
        const x0 = left + T + i * (CW + T), y1 = top - T - j * (CH + T), y0 = y1 - CH
        const [ax, ay] = toPx(x0, y1), [bx, by] = toPx(x0 + CW, y0 - RAIL_H + RAIL_UP)
        return { x: ax, y: ay, w: bx - ax, h: by - ay }
      })
    },
    dispose() {
      disposables.forEach(d => d.dispose())
      ao.dispose(); composer.dispose()
      renderer.dispose()
      try { renderer.forceContextLoss() } catch { /* already gone */ }
    },
  }
  return api
}
