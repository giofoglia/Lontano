// Every texture of the sealing scene is painted here with the 2D canvas: no image files, no fetches.
import { rng, shade } from '../geometry'

type Ctx = CanvasRenderingContext2D

function mk(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return [c, c.getContext('2d')!]
}

/** Paper tooth: specks and short fibres, light and dark. */
function grain(g: Ctx, w: number, h: number, n: number, alpha: number, seed: number) {
  const r = rng(seed)
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, dark = r() < 0.6, a = alpha * (0.3 + r() * 0.7)
    g.fillStyle = dark ? `rgba(70,45,20,${a})` : `rgba(255,250,235,${a})`
    if (r() < 0.25) {
      g.save(); g.translate(x, y); g.rotate(r() * Math.PI); g.fillRect(0, 0, 1.5 + r() * 5, 0.5); g.restore()
    } else g.fillRect(x, y, 0.5 + r() * 0.9, 0.5 + r() * 0.9)
  }
}

// ---------------------------------------------------------------- desk
export function woodCanvas(size = 1024, seed = 11): HTMLCanvasElement {
  const [c, g] = mk(size, size)
  const r = rng(seed)
  g.fillStyle = '#54321a'
  g.fillRect(0, 0, size, size)
  const planks = 4, ph = size / planks
  for (let p = 0; p < planks; p++) {
    g.save()
    g.beginPath(); g.rect(0, p * ph, size, ph); g.clip()
    const tone = (r() - 0.5) * 0.2
    g.fillStyle = tone > 0 ? `rgba(255,180,105,${tone})` : `rgba(18,7,0,${-tone * 1.3})`
    g.fillRect(0, p * ph, size, ph)
    const w1 = { a: 5 + r() * 12, p: r() * 6.28 }, w2 = { a: 2 + r() * 6, p: r() * 6.28 }, w3 = { a: 1 + r() * 3, p: r() * 6.28 }
    const line = (y0: number, k: number) => {
      g.beginPath()
      for (let x = 0; x <= size; x += 12) {
        const u = (x / size) * Math.PI * 2
        const y = y0 + k * (w1.a * Math.sin(u + w1.p) + w2.a * Math.sin(2 * u + w2.p) + w3.a * Math.sin(5 * u + w3.p))
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y)
      }
      g.stroke()
    }
    // broad figure, then fine grain
    for (let i = 0; i < 26; i++) {
      const t = r()
      g.strokeStyle = r() < 0.6 ? `rgba(24,9,1,${0.05 + r() * 0.1})` : `rgba(255,186,110,${0.03 + r() * 0.06})`
      g.lineWidth = 3 + r() * 12
      line(p * ph + t * ph, 0.4 + t * 0.9)
    }
    for (let i = 0; i < 170; i++) {
      const t = r()
      g.strokeStyle = r() < 0.72 ? `rgba(22,8,1,${0.06 + r() * 0.2})` : `rgba(255,205,140,${0.03 + r() * 0.08})`
      g.lineWidth = 0.5 + r() * r() * 2.4
      line(p * ph + t * ph, 0.4 + t * 0.9)
    }
    // pores
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = `rgba(14,5,0,${0.1 + r() * 0.22})`
      g.fillRect(r() * size, p * ph + r() * ph, 3 + r() * 16, 0.7 + r() * 0.5)
    }
    g.restore()
    g.fillStyle = 'rgba(8,3,0,.8)'; g.fillRect(0, p * ph, size, 2.2)
    g.fillStyle = 'rgba(255,205,140,.07)'; g.fillRect(0, p * ph + 2.2, size, 1.6)
  }
  // a couple of knots
  for (let i = 0; i < 2; i++) {
    const x = size * (0.2 + r() * 0.6), y = ph * (0.35 + Math.floor(r() * planks)) + r() * ph * 0.3
    for (let k = 7; k >= 1; k--) {
      g.strokeStyle = `rgba(16,6,0,${0.1 + 0.04 * (7 - k)})`
      g.lineWidth = 1.4
      g.beginPath(); g.ellipse(x, y, k * 5.5, k * 2.6, 0, 0, Math.PI * 2); g.stroke()
    }
    g.fillStyle = 'rgba(14,5,0,.55)'
    g.beginPath(); g.ellipse(x, y, 5, 2.6, 0, 0, Math.PI * 2); g.fill()
  }
  return c
}

/** Dark turned rosewood for the seal handle; the grain runs along v (the handle axis). */
export function handleWoodCanvas(seed = 5): HTMLCanvasElement {
  const [c, g] = mk(256, 256)
  const r = rng(seed)
  g.fillStyle = '#4a1f12'
  g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 260; i++) {
    const x = r() * 256
    g.strokeStyle = r() < 0.65 ? `rgba(14,3,0,${0.08 + r() * 0.3})` : `rgba(220,120,70,${0.04 + r() * 0.1})`
    g.lineWidth = 0.5 + r() * 2.6
    g.beginPath()
    const a = r() * 5, ph = r() * 6.28
    for (let y = 0; y <= 256; y += 16) { const xx = x + a * Math.sin((y / 256) * 6.28 + ph); if (y === 0) g.moveTo(xx, y); else g.lineTo(xx, y) }
    g.stroke()
  }
  return c
}

// ---------------------------------------------------------------- envelope
export interface EnvelopeLook {
  color: string
  dark: boolean
  edge: string
  border?: 'airmail' | 'mourning'
  lining: { kind: 'plain' | 'diamonds' | 'sprigs' | 'stripes'; a: string; b: string }
  ink: string
  family: string
  fontScale: number
  name: string
  place: string
  paperColor: string
  inkColor: string
}

/** Envelope artwork is laid out in the same 320 x 210 unit box as the 2D envelopes, at K canvas px per unit. */
const K = 4
export const ENV_UNITS = { w: 320, h: 210, flapH: 125, letterW: 232, letterH: 80 }

function fillLining(g: Ctx, w: number, h: number, l: EnvelopeLook['lining']) {
  g.fillStyle = l.a
  g.fillRect(0, 0, w, h)
  if (l.kind === 'stripes') {
    g.save(); g.rotate(Math.PI / 4)
    g.fillStyle = l.b
    for (let x = -h; x < w + h; x += 10) g.fillRect(x, -w, 5, w * 2 + h * 2)
    g.restore()
  } else if (l.kind === 'diamonds') {
    g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4)
    g.strokeStyle = l.b; g.fillStyle = l.b; g.lineWidth = 1
    const span = Math.ceil((w + h) / 16) + 1
    for (let i = -span; i <= span; i++) for (let j = -span; j <= span; j++) {
      g.strokeRect(i * 16 + 5, j * 16 + 5, 6, 6)
      g.beginPath(); g.arc(i * 16, j * 16, 1.2, 0, Math.PI * 2); g.fill()
    }
    g.restore()
  } else if (l.kind === 'sprigs') {
    g.fillStyle = l.b; g.strokeStyle = l.b; g.lineWidth = 0.7
    for (let y = 0; y < h + 20; y += 10) for (let x = (y / 10) % 2 ? 10 : 0; x < w + 20; x += 20) {
      for (const [dx, dy, rad] of [[5, 5, 1.6], [3, 7.4, 1.2], [7.4, 7, 1.2]] as const) { g.beginPath(); g.arc(x + dx, y + dy, rad, 0, Math.PI * 2); g.fill() }
      g.beginPath(); g.moveTo(x + 5, y + 8); g.lineTo(x + 5, y + 12); g.stroke()
    }
  }
}

function drawBorder(g: Ctx, look: EnvelopeLook) {
  const { w, h } = ENV_UNITS
  if (look.border === 'mourning') {
    g.strokeStyle = '#1c1a19'; g.lineWidth = 9
    g.strokeRect(4.5, 4.5, w - 9, h - 9)
  } else if (look.border === 'airmail') {
    g.save()
    g.beginPath(); g.rect(0, 0, w, h); g.rect(10, 10, w - 20, h - 20); g.clip('evenodd')
    g.translate(w / 2, h / 2); g.rotate(Math.PI / 4)
    for (let x = -400, i = 0; x < 400; x += 6, i++) {
      const m = i % 4
      g.fillStyle = m === 0 ? '#b3312c' : m === 2 ? '#2b4a80' : look.color
      g.fillRect(x, -400, 6, 800)
    }
    g.restore()
  }
}

/** The back panels of the envelope (everything except the V opening and the flap). */
export function envelopeBackCanvas(look: EnvelopeLook): HTMLCanvasElement {
  const { w, h } = ENV_UNITS
  const [c, g] = mk(w * K, h * K)
  g.scale(K, K)
  g.fillStyle = look.color
  g.fillRect(0, 0, w, h)
  // side flaps sit a touch lower than the bottom flap
  const sh = g.createLinearGradient(0, 0, 0, h)
  sh.addColorStop(0, 'rgba(60,35,10,.10)'); sh.addColorStop(1, 'rgba(60,35,10,0)')
  g.fillStyle = sh; g.fillRect(0, 0, w, h)
  g.fillStyle = look.dark ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.16)'
  g.beginPath(); g.moveTo(0, 210); g.lineTo(136, 90); g.lineTo(160, 104); g.lineTo(184, 90); g.lineTo(320, 210); g.closePath(); g.fill()
  // soft shadow under the edges of the bottom flap, then the crisp paper edge
  g.lineJoin = 'round'
  for (const [lw, a] of [[5, 0.05], [2.6, 0.08]] as const) {
    g.strokeStyle = `rgba(40,22,6,${a})`; g.lineWidth = lw
    g.beginPath(); g.moveTo(0, 210); g.lineTo(136, 90); g.moveTo(320, 210); g.lineTo(184, 90); g.stroke()
  }
  g.strokeStyle = look.edge; g.globalAlpha = 0.8; g.lineWidth = 0.9
  g.beginPath(); g.moveTo(0, 210); g.lineTo(136, 90); g.moveTo(320, 210); g.lineTo(184, 90); g.stroke()
  g.globalAlpha = 0.6; g.lineWidth = 0.8
  g.beginPath(); g.moveTo(0, 0); g.lineTo(160, 104); g.lineTo(320, 0); g.stroke()
  g.globalAlpha = 1
  drawBorder(g, look)
  g.strokeStyle = look.edge; g.globalAlpha = 0.7; g.lineWidth = 1
  g.strokeRect(0.5, 0.5, w - 1, h - 1)
  g.globalAlpha = 1
  g.setTransform(1, 0, 0, 1, 0, 0)
  grain(g, c.width, c.height, 9000, look.dark ? 0.1 : 0.17, 31)
  return c
}

/** What shows through the V opening: the lining of the front panel. */
export function envelopeLiningCanvas(look: EnvelopeLook): HTMLCanvasElement {
  const { w, h } = ENV_UNITS
  const [c, g] = mk(w * 2, h * 2)
  g.scale(2, 2)
  fillLining(g, w, h, look.lining)
  const sh = g.createLinearGradient(0, 0, 0, 110)
  sh.addColorStop(0, 'rgba(0,0,0,.08)'); sh.addColorStop(1, 'rgba(0,0,0,.3)')
  g.fillStyle = sh; g.fillRect(0, 0, w, h)
  return c
}

function flapPath(g: Ctx) {
  g.beginPath(); g.moveTo(0, 0); g.lineTo(320, 0); g.lineTo(173, 113); g.quadraticCurveTo(160, 123, 147, 113); g.closePath()
}

const fit = (text: string, max: number, widthPer: number, avail: number) => Math.min(max, avail / Math.max(1, text.length * widthPer))

/** Outside of the flap, with the sender written across it. */
export function flapOuterCanvas(look: EnvelopeLook): HTMLCanvasElement {
  const { w, flapH } = ENV_UNITS
  const [c, g] = mk(w * K, flapH * K)
  g.scale(K, K)
  g.fillStyle = shade(look.color, look.dark ? 0.05 : 0.035)
  g.fillRect(0, 0, w, flapH)
  const sh = g.createLinearGradient(0, 0, 0, flapH)
  sh.addColorStop(0, 'rgba(255,255,255,.08)'); sh.addColorStop(1, 'rgba(60,35,10,.06)')
  g.fillStyle = sh; g.fillRect(0, 0, w, flapH)
  if (look.border === 'mourning') {
    g.strokeStyle = '#1c1a19'; g.lineWidth = 7; g.lineJoin = 'miter'
    g.beginPath(); g.moveTo(4, 3); g.lineTo(160, 116); g.lineTo(316, 3); g.stroke()
  }
  g.strokeStyle = look.edge; g.lineWidth = 1.4
  flapPath(g); g.stroke()
  if (look.name) {
    g.fillStyle = look.ink; g.globalAlpha = 0.88; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
    g.font = `${fit(look.name, 15, 0.5 * look.fontScale, 170) * look.fontScale}px ${look.family}`
    g.fillText(look.name, 160, 27)
    g.font = `${fit(look.place, 12.5, 0.5 * look.fontScale, 120) * look.fontScale}px ${look.family}`
    g.fillText(look.place, 160, 45)
    g.globalAlpha = 1
  }
  g.setTransform(1, 0, 0, 1, 0, 0)
  grain(g, c.width, c.height, 5000, look.dark ? 0.1 : 0.17, 47)
  return c
}

/** Inside of the flap: lining with a margin of bare envelope paper (the gummed edge). */
export function flapInnerCanvas(look: EnvelopeLook): HTMLCanvasElement {
  const { w, flapH } = ENV_UNITS
  const [c, g] = mk(w * 2, flapH * 2)
  g.scale(2, 2)
  fillLining(g, w, flapH, look.lining)
  g.save()
  flapPath(g); g.clip()
  g.strokeStyle = look.color; g.lineWidth = 16; g.lineJoin = 'round'
  g.beginPath(); g.moveTo(-4, -2); g.lineTo(147, 113); g.quadraticCurveTo(160, 123, 173, 113); g.lineTo(324, -2); g.stroke()
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 6
  g.beginPath(); g.moveTo(-4, 2); g.lineTo(147, 115); g.quadraticCurveTo(160, 125, 173, 115); g.lineTo(324, 2); g.stroke()
  g.restore()
  return c
}

/** The folded letter: the middle third of the sheet, with a few lines of writing. */
export function letterCanvas(look: EnvelopeLook): HTMLCanvasElement {
  const { letterW: w, letterH: h } = ENV_UNITS
  const [c, g] = mk(w * K, h * K)
  g.scale(K, K)
  g.fillStyle = shade(look.paperColor, -0.02)
  g.fillRect(0, 0, w, h)
  const sh = g.createLinearGradient(0, 0, 0, h)
  sh.addColorStop(0, 'rgba(255,255,255,.25)'); sh.addColorStop(0.12, 'rgba(255,255,255,0)'); sh.addColorStop(0.9, 'rgba(60,40,20,0)'); sh.addColorStop(1, 'rgba(60,40,20,.16)')
  g.fillStyle = sh; g.fillRect(0, 0, w, h)
  const r = rng(77)
  g.strokeStyle = look.inkColor; g.globalAlpha = 0.62; g.lineWidth = 0.9; g.lineCap = 'round'; g.lineJoin = 'round'
  for (const [y, x0, x1] of [[16, 18, 212], [30, 18, 206], [44, 18, 214], [58, 18, 200], [72, 18, 150]] as const) {
    let x = x0
    while (x < x1) {
      const wl = 6 + r() * 16
      g.beginPath(); g.moveTo(x, y)
      for (let t = 0; t < wl; t += 1.6) g.lineTo(x + t, y + Math.sin(t * 2.1 + r() * 3) * (1.2 + r() * 1.4) - (r() < 0.12 ? 3.5 : 0))
      g.stroke()
      x += wl + 3 + r() * 2.5
    }
  }
  g.globalAlpha = 1
  g.strokeStyle = 'rgba(60,40,20,.3)'; g.lineWidth = 0.6
  g.strokeRect(0.3, 0.3, w - 0.6, h - 0.6)
  g.setTransform(1, 0, 0, 1, 0, 0)
  grain(g, c.width, c.height, 2500, 0.12, 53)
  return c
}

// ---------------------------------------------------------------- light and shadow sprites
export function glowCanvas(): HTMLCanvasElement {
  const [c, g] = mk(128, 128)
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(255,224,170,1)')
  gr.addColorStop(0.12, 'rgba(255,190,110,.62)')
  gr.addColorStop(0.32, 'rgba(255,140,60,.24)')
  gr.addColorStop(0.62, 'rgba(255,110,40,.07)')
  gr.addColorStop(1, 'rgba(255,100,30,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  return c
}

/** Soft dark blob (round) or soft dark slab (rect) for contact shadows. */
export function shadowCanvas(kind: 'round' | 'rect'): HTMLCanvasElement {
  const [c, g] = mk(128, 128)
  if (kind === 'round') {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(0.45, 'rgba(0,0,0,.6)'); gr.addColorStop(0.75, 'rgba(0,0,0,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  } else {
    // drawn far off-canvas so that only its blurred shadow lands in view
    g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 14; g.shadowOffsetX = 300
    g.fillStyle = '#000'; g.fillRect(-300 + 18, 18, 92, 92)
  }
  return c
}

/** Vertical gradient that lets the top of the candle glow from within. */
export function candleGlowCanvas(): HTMLCanvasElement {
  const [c, g] = mk(4, 256)
  const gr = g.createLinearGradient(0, 256, 0, 0)
  gr.addColorStop(0, '#000000'); gr.addColorStop(0.45, '#0a0300'); gr.addColorStop(0.72, '#3a1803'); gr.addColorStop(0.9, '#8a4a12'); gr.addColorStop(1, '#c98030')
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256)
  return c
}

// ---------------------------------------------------------------- seal relief
function boxBlur(src: Float32Array, n: number, radius: number, passes = 3) {
  let a = src, b = new Float32Array(src.length)
  const r = Math.max(1, Math.round(radius)), win = r * 2 + 1
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < n; y++) {
      let acc = 0
      const row = y * n
      for (let x = -r; x <= r; x++) acc += a[row + Math.min(n - 1, Math.max(0, x))]
      for (let x = 0; x < n; x++) {
        b[row + x] = acc / win
        acc += a[row + Math.min(n - 1, x + r + 1)] - a[row + Math.max(0, x - r)]
      }
    }
    for (let x = 0; x < n; x++) {
      let acc = 0
      for (let y = -r; y <= r; y++) acc += b[Math.min(n - 1, Math.max(0, y)) * n + x]
      for (let y = 0; y < n; y++) {
        a[y * n + x] = acc / win
        acc += b[Math.min(n - 1, y + r + 1) * n + x] - b[Math.max(0, y - r) * n + x]
      }
    }
  }
  return a
}

/** The seal face spans 1 / RELIEF_PAD of the relief texture; the rest is flat margin. */
export const RELIEF_PAD = 1.12

export interface Relief { normal: HTMLCanvasElement; shade: HTMLCanvasElement; height: HTMLCanvasElement }

/**
 * Turns the emblem mask (white on transparent, upright) into the relief of the pressed wax:
 * a tangent space normal map (OpenGL convention, +v up) and a cavity/shade map.
 */
export function reliefCanvases(mask: HTMLCanvasElement, n = 640): Relief {
  const [hc, hg] = mk(n, n)
  const R = (n * 0.5) / RELIEF_PAD
  hg.fillStyle = '#000'; hg.fillRect(0, 0, n, n)
  const side = R * 1.6
  hg.drawImage(mask, n / 2 - side / 2, n / 2 - side / 2, side, side)
  const em = hg.getImageData(0, 0, n, n).data
  const sharp = new Float32Array(n * n)
  for (let i = 0; i < sharp.length; i++) sharp[i] = em[i * 4] / 255
  // a border ring engraved in the die, so raised in the wax
  hg.fillStyle = '#000'; hg.fillRect(0, 0, n, n)
  hg.strokeStyle = '#fff'; hg.lineWidth = R * 0.05
  hg.beginPath(); hg.arc(n / 2, n / 2, R * 0.875, 0, Math.PI * 2); hg.stroke()
  const rd = hg.getImageData(0, 0, n, n).data
  const ring = new Float32Array(n * n)
  for (let i = 0; i < ring.length; i++) ring[i] = rd[i * 4] / 255

  const soft = boxBlur(Float32Array.from(sharp), n, n / 260)
  const pillow = boxBlur(Float32Array.from(sharp), n, n / 46)
  const ringSoft = boxBlur(ring, n, n / 240)
  const H = new Float32Array(n * n)
  const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  const r0 = rng(9)
  const lattice = new Float32Array(17 * 17).map(() => r0())
  const wob = (x: number, y: number) => {
    const fx = (x / n) * 16, fy = (y / n) * 16, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty)
    const a = lattice[iy * 17 + ix], b = lattice[iy * 17 + ix + 1], c2 = lattice[(iy + 1) * 17 + ix], d = lattice[(iy + 1) * 17 + ix + 1]
    return a + (b - a) * sx + (c2 - a) * sy + (a - b - c2 + d) * sx * sy
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x
    const dist = Math.hypot(x - n / 2, y - n / 2) / R
    const inside = 1 - ss(0.955, 1.0, dist)
    let h = ss(0.1, 0.9, soft[i]) * 0.8 + pillow[i] * ss(0.2, 0.8, soft[i]) * 0.2
    h = Math.max(h, ss(0.1, 0.9, ringSoft[i]) * 0.5)
    h += (wob(x, y) - 0.5) * 0.035
    H[i] = h * inside
  }
  const [nc, ng] = mk(n, n)
  const [sc, sg] = mk(n, n)
  const nd = ng.createImageData(n, n), sd = sg.createImageData(n, n), hd = hg.createImageData(n, n)
  const k = n / 46
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x
    const xl = H[y * n + Math.max(0, x - 1)], xr = H[y * n + Math.min(n - 1, x + 1)]
    const yu = H[Math.max(0, y - 1) * n + x], yd = H[Math.min(n - 1, y + 1) * n + x]
    const dx = (xr - xl) * 0.5 * k, dy = (yd - yu) * 0.5 * k
    // tangent space: +u is canvas +x, +v is canvas -y
    let nx = -dx, ny = dy, nz = 1
    const l = Math.hypot(nx, ny, nz)
    nx /= l; ny /= l; nz /= l
    const o = i * 4
    nd.data[o] = (nx * 0.5 + 0.5) * 255; nd.data[o + 1] = (ny * 0.5 + 0.5) * 255; nd.data[o + 2] = (nz * 0.5 + 0.5) * 255; nd.data[o + 3] = 255
    const dist = Math.hypot(x - n / 2, y - n / 2) / R
    const field = 1 - ss(0.9, 1.0, dist)
    const slope = Math.min(1, Math.hypot(dx, dy) * 0.55)
    const v = (1 - 0.34 * slope) * (1 - field * 0.2 * (1 - H[i]))
    sd.data[o] = sd.data[o + 1] = sd.data[o + 2] = v * 255; sd.data[o + 3] = 255
    hd.data[o] = hd.data[o + 1] = hd.data[o + 2] = H[i] * 255; hd.data[o + 3] = 255
  }
  ng.putImageData(nd, 0, 0)
  sg.putImageData(sd, 0, 0)
  hg.putImageData(hd, 0, 0)
  return { normal: nc, shade: sc, height: hc }
}
