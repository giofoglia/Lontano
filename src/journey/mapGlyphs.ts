// Small engraved glyphs and fill textures for the antique map, drawn from inline SVG path data
// (Path2D, so they are ready at once when the map asks for them) in the ink and paper of the style.
import type { Map as MlMap } from 'maplibre-gl'

const INK = '#3a2a1c'
const INK_SOFT = '#6b5540'
const PAPER = '#ecdcb9'
const WAX = '#8c1f1f'
const HALO = 'rgba(240,226,196,0.95)'

type Paint = 'ink' | 'paper' | 'wax' | 'none'
// each glyph: SVG path data in a 16 x 16 box, filled and/or stroked in ink
type Glyph = { d: string; fill?: Paint; stroke?: boolean; extra?: { d: string; fill: Paint }[] }

const GLYPHS: Record<string, Glyph> = {
  // a Latin cross on a step
  church: { d: 'M7 1.5h2v3.5h3v2h-3v6h2.5v1.5h-7v-1.5h2.5v-6h-3v-2h3z', fill: 'ink', stroke: false },
  // a domed basilica with its lantern cross
  cathedral: { d: 'M2.5 14.5v-5h11v5zM3.5 9.5a4.5 4.5 0 0 1 9 0zM7.5 2h1v1.2h1.2v1h-1.2v1.3h-1v-1.3h-1.2v-1h1.2z', fill: 'ink', stroke: false },
  // a crenellated keep
  castle: { d: 'M3 14.5v-9h1.5v-2h1.5v2h1.2v-2h1.6v2h1.2v-2h1.5v2h1.5v9z', fill: 'ink', stroke: false, extra: [{ d: 'M6.8 14.5v-3a1.2 1.2 0 0 1 2.4 0v3z', fill: 'paper' }] },
  // a broken column
  ruin: { d: 'M5 14.5h6v-1.2h-1v-7.5l-1.2 1.3-1-1.8-1.3 1.4v6.6h-1.5z', fill: 'ink', stroke: false },
  // a temple front: pediment, columns and stylobate
  museum: { d: 'M1.5 6l6.5-4 6.5 4zM3 7h1.5v6h-1.5zM6 7h1.5v6h-1.5zM8.5 7h1.5v6h-1.5zM11.5 7h1.5v6h-1.5zM1.5 13.5h13v1.5h-13z', fill: 'ink', stroke: false },
  // a lyre for the theatres
  theatre: { d: 'M4 2.5c-1.5 3-1.5 7 1.5 9.5h5c3-2.5 3-6.5 1.5-9.5M5 12v2.5h6v-2.5M6.5 4.5v7M8 4v8M9.5 4.5v7', fill: 'none', stroke: true },
  // an obelisk on its plinth
  monument: { d: 'M8 1l1.3 2v9h-2.6v-9zM5 12.3h6v2.2h-6z', fill: 'ink', stroke: false },
  // the railway station of the old maps: a filled block with a pale band
  station: { d: 'M2 5h12v6h-12z', fill: 'ink', stroke: false, extra: [{ d: 'M3.5 7.3h9v1.4h-9z', fill: 'paper' }] },
  // an anchor
  harbour: { d: 'M8 4.2a1.3 1.3 0 1 0 0-2.6a1.3 1.3 0 1 0 0 2.6M8 4.2v10M5 6.5h6M2.5 9.5c0.5 3 3 4.8 5.5 4.8s5-1.8 5.5-4.8M2 10.5l0.5-1.3 1.3 0.6M14 10.5l-0.5-1.3-1.3 0.6', fill: 'none', stroke: true },
  // a lighthouse with its beams
  lighthouse: { d: 'M6.5 14.5l0.7-9h1.6l0.7 9zM6.6 5.5h2.8v-1.6l-1.4-1.2-1.4 1.2z', fill: 'ink', stroke: false, extra: [{ d: 'M1.5 3l3.5 1.2v0.6l-3.5 1.2zM14.5 3l-3.5 1.2v0.6l3.5 1.2z', fill: 'ink' }] },
  // a hall with a flag on its roof
  hall: { d: 'M2.5 14.5v-6l5.5-3 5.5 3v6zM7.6 5.2v-4h3.4l-1 1 1 1h-2.6', fill: 'ink', stroke: false, extra: [{ d: 'M6.8 14.5v-3h2.4v3z', fill: 'paper' }] },
  // an open book
  university: { d: 'M8 4.5c-1.8-1.5-4-1.8-6.2-1.5v9.5c2.2-0.3 4.4 0 6.2 1.5c1.8-1.5 4-1.8 6.2-1.5v-9.5c-2.2-0.3-4.4 0-6.2 1.5zM8 4.5v9.5', fill: 'paper', stroke: true },
  // a Greek cross in a ring
  hospital: { d: 'M8 1.8a6.2 6.2 0 1 1 0 12.4a6.2 6.2 0 1 1 0-12.4z', fill: 'paper', stroke: true, extra: [{ d: 'M7 4.5h2v2.5h2.5v2h-2.5v2.5h-2v-2.5h-2.5v-2h2.5z', fill: 'ink' }] },
  // a market awning
  market: { d: 'M2 6l1.5-3.5h9l1.5 3.5c0 1-0.8 1.5-1.5 1.5s-1.5-0.5-1.5-1.5c0 1-0.8 1.5-1.5 1.5s-1.5-0.5-1.5-1.5c0 1-0.8 1.5-1.5 1.5s-1.5-0.5-1.5-1.5c0 1-0.8 1.5-1.5 1.5s-1.5-0.5-1.5-1.5zM3 8.5h1.3v6h-1.3zM11.7 8.5h1.3v6h-1.3z', fill: 'ink', stroke: false },
  // a round tree for parks and gardens
  tree: { d: 'M8 1.8c2.6 0 4.3 2 4.3 4.3s-1.9 4.1-4.3 4.1s-4.3-1.8-4.3-4.1s1.7-4.3 4.3-4.3zM7.3 10h1.4v4.5h-1.4z', fill: 'ink', stroke: false },
  // a small cross over a mound, for the burial grounds
  cemetery: { d: 'M7.3 2h1.4v2.6h2.3v1.4h-2.3v4h-1.4v-4h-2.3v-1.4h2.3zM2.5 14.5c1-2.5 3.2-3.8 5.5-3.8s4.5 1.3 5.5 3.8z', fill: 'ink', stroke: false },
  // a fountain basin with its jet
  fountain: { d: 'M8 2.5v6M8 3.5c-2 0-3.5 1.5-3.5 3.5M8 3.5c2 0 3.5 1.5 3.5 3.5M2 10h12l-1.5 4.5h-9z', fill: 'none', stroke: true },
  // a sealed letter, for the post offices
  post: { d: 'M1.8 4h12.4v8.5h-12.4z', fill: 'paper', stroke: true, extra: [{ d: 'M2.3 4.4l5.7 4.5 5.7-4.5', fill: 'none' }, { d: 'M8 10.4a1.6 1.6 0 1 1 0.01 0z', fill: 'wax' }] },
  // a little ring, for the humble shops, inns and cafes
  dot: { d: 'M8 5a3 3 0 1 1 0 6a3 3 0 1 1 0-6z', fill: 'paper', stroke: true },
  // a peak with hachures
  peak: { d: 'M1.5 13.5l6.5-10 6.5 10z', fill: 'paper', stroke: true, extra: [{ d: 'M8 3.5l-3.5 10h1.4l2.1-7.2z', fill: 'ink' }] },
  // a windsock on its mast
  airfield: { d: 'M3 14.5v-12M3 3l9.5 1.2-0.2 3.6-9.3 0.7', fill: 'none', stroke: true },
}

const S = 32 // device pixels; added at pixelRatio 2, so 16 css px
const SHIELD_W = 40, SHIELD_H = 26

const ctx = (w: number, h: number) => {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  return cv.getContext('2d')
}
const colour = (p: Paint) => (p === 'ink' ? INK : p === 'wax' ? WAX : PAPER)

function drawGlyph(g: Glyph): ImageData | null {
  const c = ctx(S, S)
  if (!c) return null
  c.scale(S / 16, S / 16)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const main = new Path2D(g.d)
  // a paper halo first, so that the glyph stands clear of the roads and blocks under it
  c.strokeStyle = HALO
  c.lineWidth = 2.6
  c.stroke(main)
  if (g.fill && g.fill !== 'none') { c.fillStyle = colour(g.fill); c.fill(main) }
  if (g.stroke || g.fill === 'none' || !g.fill) { c.strokeStyle = INK; c.lineWidth = 1.15; c.stroke(main) }
  for (const e of g.extra ?? []) {
    const p = new Path2D(e.d)
    if (e.fill === 'none') { c.strokeStyle = INK; c.lineWidth = 0.9; c.stroke(p) } else { c.fillStyle = colour(e.fill); c.fill(p) }
  }
  return c.getImageData(0, 0, S, S)
}

// a little ink cartouche for road numbers: a paper tablet with a double rule, stretched to fit its text
function drawShield(): ImageData | null {
  const c = ctx(SHIELD_W, SHIELD_H)
  if (!c) return null
  c.fillStyle = PAPER
  c.strokeStyle = INK
  const r = (x: number, y: number, w: number, h: number, rad: number) => { c.beginPath(); c.roundRect(x, y, w, h, rad) }
  r(1, 1, SHIELD_W - 2, SHIELD_H - 2, 7); c.fill(); c.lineWidth = 2; c.stroke()
  r(4.5, 4.5, SHIELD_W - 9, SHIELD_H - 9, 4); c.lineWidth = 0.9; c.stroke()
  return c.getImageData(0, 0, SHIELD_W, SHIELD_H)
}

// tileable engraver's textures, very faint, for woods, meadows, fields and burial grounds
function drawPattern(kind: string): ImageData | null {
  const n = 32
  const c = ctx(n, n)
  if (!c) return null
  c.strokeStyle = INK_SOFT
  c.fillStyle = INK_SOFT
  c.lineCap = 'round'
  if (kind === 'wood') {
    // little tufts of trees, two per tile, offset
    c.globalAlpha = 0.55
    c.lineWidth = 1.2
    for (const [x, y] of [[8, 9], [24, 25]]) {
      c.beginPath(); c.arc(x, y, 3.2, Math.PI * 0.95, Math.PI * 2.05); c.stroke()
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 4); c.stroke()
    }
  } else if (kind === 'grass') {
    c.globalAlpha = 0.5
    c.lineWidth = 1
    for (const [x, y] of [[6, 8], [22, 14], [12, 26], [28, 29]]) {
      c.beginPath(); c.moveTo(x - 2, y); c.lineTo(x - 1, y - 2.5); c.moveTo(x, y); c.lineTo(x, y - 3); c.moveTo(x + 2, y); c.lineTo(x + 1, y - 2.5); c.stroke()
    }
  } else if (kind === 'farm') {
    // fine furrows
    c.globalAlpha = 0.35
    c.lineWidth = 1
    for (const o of [0, 16]) { c.beginPath(); c.moveTo(o - 16, n); c.lineTo(o + 16, 0); c.moveTo(o, n + 0.01); c.lineTo(o + n, 0); c.stroke() }
  } else if (kind === 'cemetery') {
    c.globalAlpha = 0.5
    c.lineWidth = 1
    for (const [x, y] of [[8, 8], [24, 24]]) { c.beginPath(); c.moveTo(x, y - 3); c.lineTo(x, y + 3); c.moveTo(x - 2, y - 1); c.lineTo(x + 2, y - 1); c.stroke() }
  } else return null
  return c.getImageData(0, 0, n, n)
}

/**
 * Adds one of the style's own glyphs or textures (`lj-g-*`, `lj-p-*`, `lj-shield`) to the map when it asks
 * for it. Returns false for any other id, so the caller can supply its own images.
 */
export function addStyleImage(map: MlMap, id: string): boolean {
  if (map.hasImage(id)) return id.startsWith('lj-g-') || id.startsWith('lj-p-') || id === 'lj-shield'
  if (id === 'lj-shield') {
    const img = drawShield()
    if (img) map.addImage(id, img, { pixelRatio: 2, stretchX: [[10, 30]], stretchY: [[10, 16]], content: [8, 5, 32, 21] })
    return true
  }
  if (id.startsWith('lj-p-')) {
    const img = drawPattern(id.slice(5))
    if (img) map.addImage(id, img, { pixelRatio: 2 })
    return true
  }
  if (id.startsWith('lj-g-')) {
    const g = GLYPHS[id.slice(5)]
    const img = g ? drawGlyph(g) : null
    if (img) map.addImage(id, img, { pixelRatio: 2 })
    return true
  }
  return false
}
