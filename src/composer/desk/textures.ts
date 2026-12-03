// Canvas-generated surfaces of the writing desk: figured walnut and tooled leather. Both tile seamlessly,
// are drawn once per session and handed out as blob URLs (no image files, no network).
import { useEffect, useState } from 'react'

/** Value noise that repeats every `px` by `py` lattice cells, so the textures tile. */
function periodicNoise(seed: number) {
  const tab = new Float32Array(4096)
  let s = seed >>> 0
  for (let i = 0; i < tab.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; tab[i] = s / 4294967296 }
  const at = (x: number, y: number) => tab[((x * 73) ^ (y * 151) ^ (x * y * 7)) & 4095]
  return (x: number, y: number, px: number, py: number) => {
    const x0 = Math.floor(x), y0 = Math.floor(y)
    const fx = x - x0, fy = y - y0
    const ax = ((x0 % px) + px) % px, ay = ((y0 % py) + py) % py
    const bx = (ax + 1) % px, by = (ay + 1) % py
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy)
    const a = at(ax, ay), b = at(bx, ay), c = at(ax, by), d = at(bx, by)
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
  }
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

function toUrl(c: HTMLCanvasElement, type: string, q: number): Promise<string> {
  return new Promise(resolve => {
    try {
      c.toBlob(b => resolve(b ? URL.createObjectURL(b) : c.toDataURL(type, q)), type, q)
    } catch { resolve('') }
  })
}

/** Figured walnut, grain running left to right: growth bands, long fibres, pores, a little fiddleback. */
function drawWood(): HTMLCanvasElement {
  const W = 1024, H = 768
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(W, H)
  const d = img.data
  const n1 = periodicNoise(11), n2 = periodicNoise(29), n3 = periodicNoise(47), n4 = periodicNoise(83)
  // dark heart, body, golden sapwood
  const dark = [38, 18, 8], body = [96, 50, 24], gold = [156, 94, 46]
  for (let y = 0; y < H; y++) {
    const v = y / H
    for (let x = 0; x < W; x++) {
      const u = x / W
      // slow warp bends the growth bands into cathedral figure
      const warp = n1(u * 3, v * 2, 3, 2) * 2.6 + n2(u * 9, v * 5, 9, 5) * 0.5
      const band = v * 14 + warp
      const ring = band - Math.floor(band)
      // each band darkens towards its late wood edge
      const late = Math.pow(ring, 3.2)
      const tone = n3(u * 2, v * 7 + warp * 0.6, 2, 7)
      const fibre = n2(u * 6, v * 150 + warp * 5, 6, 150)
      const hair = n4(u * 24, v * 380, 24, 380)
      const fiddle = Math.sin((u * 46 + n1(u * 5, v * 3, 5, 3) * 2.2) * Math.PI * 2) * 0.5 + 0.5
      let t = 0.5 + (tone - 0.5) * 0.75 - late * 0.34 + (fibre - 0.5) * 0.36 + (hair - 0.5) * 0.14 + (fiddle - 0.5) * 0.07
      t = clamp01(t)
      const i = (y * W + x) * 4
      for (let k = 0; k < 3; k++) {
        d[i + k] = t < 0.5 ? mix(dark[k], body[k], t * 2) : mix(body[k], gold[k], (t - 0.5) * 2)
      }
      d[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  // open pores: short dark dashes along the grain, wrapped at the edges
  let s = 90210
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
  ctx.lineCap = 'round'
  for (let i = 0; i < 5200; i++) {
    const x = rnd() * W, y = rnd() * H, len = 4 + rnd() * 16
    ctx.strokeStyle = `rgba(20,8,3,${0.1 + rnd() * 0.26})`
    ctx.lineWidth = 0.5 + rnd() * 0.7
    for (const ox of [0, -W]) { ctx.beginPath(); ctx.moveTo(x + ox, y); ctx.lineTo(x + ox + len, y + (rnd() - 0.5) * 0.8); ctx.stroke() }
  }
  // years of use: a few fine pale scratches and faint rings
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = rnd() * H, a = rnd() * Math.PI, len = 20 + rnd() * 70
    ctx.strokeStyle = `rgba(255,214,160,${0.03 + rnd() * 0.05})`
    ctx.lineWidth = 0.6
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len * 0.35); ctx.stroke()
  }
  for (let i = 0; i < 3; i++) {
    const x = 120 + rnd() * (W - 240), y = 120 + rnd() * (H - 240), r = 26 + rnd() * 16
    ctx.strokeStyle = 'rgba(18,7,2,.07)'; ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(x, y, r, rnd() * 3, rnd() * 3 + 4.4); ctx.stroke()
  }
  return c
}

/** Pebbled leather for the writing surface, in a neutral grey so CSS can tint it green or oxblood. */
function drawLeather(): HTMLCanvasElement {
  const S = 256
  const c = document.createElement('canvas')
  c.width = S; c.height = S
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(S, S)
  const d = img.data
  const n1 = periodicNoise(5), n2 = periodicNoise(17), n3 = periodicNoise(61)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S
    const cell = n1(u * 46, v * 46, 46, 46)
    const cell2 = n2(u * 23, v * 23, 23, 23)
    const slow = n3(u * 4, v * 4, 4, 4)
    // pebbles: bright tops, dark valleys between them
    const peb = Math.abs(cell - 0.5) * 2
    let t = 0.5 + (peb - 0.45) * 0.34 + (cell2 - 0.5) * 0.2 + (slow - 0.5) * 0.22
    t = clamp01(t)
    const g = Math.round(40 + t * 150)
    const i = (y * S + x) * 4
    d[i] = g; d[i + 1] = g; d[i + 2] = g; d[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return c
}

let canvases: { wood: HTMLCanvasElement; leather: HTMLCanvasElement } | null = null
/** The two surfaces as canvases, drawn once per session (also used by the 3D room). */
export function deskCanvases(): { wood: HTMLCanvasElement; leather: HTMLCanvasElement } {
  if (!canvases) canvases = { wood: drawWood(), leather: drawLeather() }
  return canvases
}

export interface DeskTextures { wood: string; leather: string }
let cache: Promise<DeskTextures> | null = null
let ready: DeskTextures | null = null

export function deskTextures(): Promise<DeskTextures> {
  if (!cache) {
    cache = new Promise<DeskTextures>(resolve => {
      const run = async () => {
        try {
          const c = deskCanvases()
          const wood = await toUrl(c.wood, 'image/jpeg', 0.86)
          const leather = await toUrl(c.leather, 'image/png', 1)
          ready = { wood, leather }
        } catch { ready = { wood: '', leather: '' } }
        resolve(ready!)
      }
      // let the first paint happen on the flat fallback colours, then swap the textures in
      window.setTimeout(run, 30)
    })
  }
  return cache
}

/** CSS custom properties carrying the textures; empty until they are drawn. */
export function useDeskTextures(): Record<string, string> {
  const [tex, setTex] = useState<DeskTextures | null>(ready)
  useEffect(() => {
    if (tex) return
    let live = true
    deskTextures().then(t => { if (live) setTex(t) })
    return () => { live = false }
  }, [tex])
  const vars: Record<string, string> = {}
  if (tex?.wood) vars['--dk-wood'] = `url("${tex.wood}")`
  if (tex?.leather) vars['--dk-leather'] = `url("${tex.leather}")`
  return vars
}
