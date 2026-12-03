// Procedural surfaces of the candlelit room, painted with the 2D canvas: no image files, no fetches.
import { rng } from '../geometry'

function mk(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return [c, c.getContext('2d')!]
}

/** The leather of the writing slope: the desk's pebbled hide, tinted, with a tooled gilt border. */
export function leatherTopCanvas(hide: HTMLCanvasElement, w: number, h: number, tint = '#3d7250'): HTMLCanvasElement {
  const [c, g] = mk(w, h)
  g.fillStyle = tint
  g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = 'overlay'
  for (let y = 0; y < h; y += hide.height) for (let x = 0; x < w; x += hide.width) g.drawImage(hide, x, y)
  g.globalCompositeOperation = 'source-over'
  // wear: lighter in the middle where the hand rests, darker at the edges
  const v = g.createRadialGradient(w / 2, h * 0.55, 0, w / 2, h * 0.55, Math.max(w, h) * 0.7)
  v.addColorStop(0, 'rgba(255,240,200,.08)'); v.addColorStop(0.7, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)')
  g.fillStyle = v; g.fillRect(0, 0, w, h)
  const m = Math.round(Math.min(w, h) * 0.035)
  g.strokeStyle = 'rgba(214,176,92,.9)'; g.lineWidth = Math.max(2, m * 0.18)
  g.strokeRect(m, m, w - 2 * m, h - 2 * m)
  g.strokeStyle = 'rgba(214,176,92,.55)'; g.lineWidth = Math.max(1, m * 0.08)
  g.strokeRect(m * 1.6, m * 1.6, w - 3.2 * m, h - 3.2 * m)
  g.fillStyle = 'rgba(228,196,120,.75)'
  const step = m * 0.7
  for (let x = m * 2.2; x < w - m * 2.2; x += step) { g.fillRect(x, m * 2.15, 1.5, 1.5); g.fillRect(x, h - m * 2.15, 1.5, 1.5) }
  for (let y = m * 2.2; y < h - m * 2.2; y += step) { g.fillRect(m * 2.15, y, 1.5, 1.5); g.fillRect(w - m * 2.15, y, 1.5, 1.5) }
  return c
}

/** Old plaster, almost black in the dark: blotches and a few hairline cracks. */
export function plasterCanvas(size = 256): HTMLCanvasElement {
  const [c, g] = mk(size, size)
  const r = rng(7)
  g.fillStyle = '#6d5a48'; g.fillRect(0, 0, size, size)
  for (let i = 0; i < 90; i++) {
    const x = r() * size, y = r() * size, rad = 8 + r() * 40
    const gr = g.createRadialGradient(x, y, 0, x, y, rad)
    const a = 0.05 + r() * 0.08
    gr.addColorStop(0, r() < 0.5 ? `rgba(30,20,12,${a})` : `rgba(160,140,110,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
  }
  g.strokeStyle = 'rgba(25,15,8,.25)'; g.lineWidth = 0.7
  for (let i = 0; i < 5; i++) {
    let x = r() * size, y = r() * size
    g.beginPath(); g.moveTo(x, y)
    for (let j = 0; j < 8; j++) { x += (r() - 0.5) * 18; y += r() * 12; g.lineTo(x, y) }
    g.stroke()
  }
  return c
}

/** A goose feather: a curved vane of soft barbs either side of the shaft, alpha cut. */
export function featherCanvas(): HTMLCanvasElement {
  const W = 64, H = 512
  const [c, g] = mk(W, H)
  const r = rng(23)
  const cx = W / 2
  for (let y = 40; y < H - 10; y += 1.5) {
    const t = (y - 40) / (H - 50)
    const half = Math.sin(Math.min(1, t * 1.25) * Math.PI) * (W * 0.46) * (0.75 + 0.25 * t) * (t > 0.85 ? (1 - t) / 0.15 + 0.2 : 1)
    const ragged = r() < 0.06 ? 0.55 : 1
    const tone = 215 + Math.round(r() * 35)
    g.strokeStyle = `rgba(${tone},${tone - 6},${tone - 18},1)`
    g.lineWidth = 1.2
    g.beginPath(); g.moveTo(cx, y); g.quadraticCurveTo(cx - half * 0.5, y - 6, cx - half * ragged, y - 14); g.stroke()
    g.beginPath(); g.moveTo(cx, y); g.quadraticCurveTo(cx + half * 0.5, y - 6, cx + half * (r() < 0.06 ? 0.5 : 0.85), y - 12); g.stroke()
  }
  g.strokeStyle = '#d9cfb8'; g.lineWidth = 2.4
  g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, H); g.stroke()
  return c
}

/** Paper with a little tooth, for the sheet and the letters. */
export function paperCanvas(color: string, size = 256): HTMLCanvasElement {
  const [c, g] = mk(size, size)
  const r = rng(3)
  g.fillStyle = color; g.fillRect(0, 0, size, size)
  for (let i = 0; i < 1400; i++) {
    const a = 0.03 + r() * 0.06
    g.fillStyle = r() < 0.6 ? `rgba(70,45,20,${a})` : `rgba(255,250,235,${a})`
    g.fillRect(r() * size, r() * size, 1, 1)
  }
  return c
}
