// Rasterises the seal emblem to a square canvas (white on transparent) that the 3D scene turns into
// a height map. The artwork comes from sealEmblemSvg() in ../seals. Lettered emblems are drawn with
// canvas text instead of through the <img> rasteriser, because an SVG loaded as an image cannot see
// the page's web fonts.
import { sealEmblemSvg, sealLetter } from '../seals'

const BOX = 40

function loadImage(src: string, timeout = 2500): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const id = window.setTimeout(() => reject(new Error('emblem timeout')), timeout)
    img.onload = () => { clearTimeout(id); resolve(img) }
    img.onerror = () => { clearTimeout(id); reject(new Error('emblem image')) }
    img.src = src
  })
}

/** Applies a simple SVG transform attribute (translate / scale / rotate / matrix) to a 2D context. */
function applyTransform(ctx: CanvasRenderingContext2D, value: string | null) {
  if (!value) return
  const re = /(translate|scale|rotate|matrix)\s*\(([^)]*)\)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(value))) {
    const n = m[2].split(/[\s,]+/).filter(Boolean).map(Number)
    if (n.some(Number.isNaN)) continue
    if (m[1] === 'translate') ctx.translate(n[0] ?? 0, n[1] ?? 0)
    else if (m[1] === 'scale') ctx.scale(n[0] ?? 1, n[1] ?? n[0] ?? 1)
    else if (m[1] === 'rotate') {
      if (n.length >= 3) { ctx.translate(n[1], n[2]); ctx.rotate((n[0] * Math.PI) / 180); ctx.translate(-n[1], -n[2]) }
      else ctx.rotate(((n[0] ?? 0) * Math.PI) / 180)
    } else if (m[1] === 'matrix' && n.length === 6) ctx.transform(n[0], n[1], n[2], n[3], n[4], n[5])
  }
}

function drawLetter(ctx: CanvasRenderingContext2D, ch: string, family: string, size: number, x: number, y: number, style: string, weight: string) {
  ctx.font = `${style} ${weight} ${size}px ${family}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#fff'
  ctx.fillText(ch, x, y)
  // a die cutter works with a slightly bolder letter than a printer: hairlines would not survive in wax
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = size * 0.028
  ctx.lineJoin = 'round'
  ctx.strokeText(ch, x, y)
}

function plainInitial(ctx: CanvasRenderingContext2D, initial: string) {
  drawLetter(ctx, (Array.from(initial.trim())[0] ?? 'L').toLocaleUpperCase(), `'IM Fell English', Georgia, 'Times New Roman', serif`, 31, 20, 31, 'italic', '400')
}

/**
 * The emblem as a `size` x `size` canvas: solid white artwork on a transparent ground, upright and
 * not mirrored, filling the same 40 x 40 design box as the 2D seals. `emblemId` is the stored emblem
 * value: a letter chosen there ("initial-roman:M") is the one that is cut; `initial` (the sender's
 * name) is only the fallback.
 */
export async function rasteriseEmblem(emblemId: string, initial: string, size: number): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.scale(size / BOX, size / BOX)
  try {
    const svg = sealEmblemSvg(emblemId, initial)
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
    const root = doc.documentElement
    if (root.nodeName !== 'svg' || doc.querySelector('parsererror')) throw new Error('emblem markup')
    const texts = Array.from(root.querySelectorAll('text'))
    const fonts = new Set<string>()
    const jobs = texts.map(el => {
      const style = el.getAttribute('font-style') || 'normal'
      const weight = el.getAttribute('font-weight') || '400'
      const family = el.getAttribute('font-family') || 'Georgia, serif'
      const px = parseFloat(el.getAttribute('font-size') || '30')
      fonts.add(`${style} ${weight} ${px}px ${family}`)
      const job = { ch: el.textContent ?? '', style, weight, family, px, x: parseFloat(el.getAttribute('x') || '20'), y: parseFloat(el.getAttribute('y') || '30'), transform: el.getAttribute('transform') }
      el.remove()
      return job
    })
    if (root.querySelector('path,circle,ellipse,rect,polygon,polyline,line,use')) {
      const img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(root)))
      ctx.drawImage(img, 0, 0, BOX, BOX)
    }
    if (jobs.length) {
      // give the web font a moment to arrive, then draw with whatever is available
      await Promise.race([
        Promise.all(Array.from(fonts).map(f => document.fonts.load(f, jobs.map(j => j.ch).join('')).catch(() => []))),
        new Promise(r => setTimeout(r, 1200)),
      ])
      for (const j of jobs) {
        ctx.save()
        applyTransform(ctx, j.transform)
        drawLetter(ctx, j.ch, j.family, j.px, j.x, j.y, j.style, j.weight)
        ctx.restore()
      }
    }
    // a tainted or empty canvas is useless as a height map: probe it now and fall back if needed
    const probe = ctx.getImageData(0, 0, size, size).data
    let any = false
    for (let i = 3; i < probe.length; i += 64) if (probe[i] > 8) { any = true; break }
    if (!any) throw new Error('emblem empty')
    return canvas
  } catch {
    const c = document.createElement('canvas')
    c.width = c.height = size
    const cx = c.getContext('2d')!
    cx.scale(size / BOX, size / BOX)
    plainInitial(cx, sealLetter(emblemId, initial) || initial)
    return c
  }
}
