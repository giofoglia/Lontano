// Paper ephemera.
import { M, TAU, circle, noise2, poly, rect, seg } from './engine'
import type { Painter, Pt } from './engine'
import { FONT } from '../stampKit'
import { crease, css, curve, foxing, rule, sheet, text, wear } from './brushes'
import type { Paint } from './flora'

const ticket: Paint = p => {
  p.lift = 0.6; p.ks = 0.7
  p.tf(50, 70, -70, 1, () => {
    const w = 104, h = 54, x = -w / 2, y = -h / 2
    const card = sheet(p, x, y, w, h, { col: '#d9c9a0', m: M.card, thick: 0.85, r: 1.2, edge: 0.7 })
    // a band of colour down the middle, printed slightly out of register
    p.c.save(); p.c.clip(card); p.c.globalCompositeOperation = 'multiply'; p.c.fillStyle = 'rgba(176,66,48,.62)'; p.c.fillRect(-9.4, y - 1, 17, h + 2); p.c.restore()
    wear(p, card, -10, y, 18, h, 60, 'rgba(226,208,170,')
    const ink = '#1d1712'
    text(p, 'FERROVIE DELLO STATO', 0, y + 9.5, 5.2, { font: 'sans', col: ink, ls: 0.5, press: 0.3, weight: 600 })
    rule(p, seg(x + 8, y + 12.5, x + w - 8, y + 12.5), ink, 0.35)
    text(p, 'MILANO C.LE', x + 27, y + 24, 6.4, { font: 'slab', col: ink, press: 0.35, fit: 32 })
    text(p, 'a', 0, y + 23, 5.5, { font: 'serif', col: ink, italic: true, press: 0.3 })
    text(p, 'VENEZIA S.L.', x + w - 27, y + 24, 6.4, { font: 'slab', col: ink, press: 0.35, fit: 32 })
    text(p, '3ª CLASSE', 0, y + 34.5, 7.5, { font: 'didone', col: ink, weight: 800, press: 0.4 })
    text(p, 'Lire 12,40', x + 22, y + 44, 4.6, { font: 'serif', col: ink, press: 0.3 })
    text(p, 'Valevole un giorno', x + w - 26, y + 44, 3.8, { font: 'serif', col: ink, italic: true, press: 0.25 })
    for (const sx of [x + 4.6, x + w - 4.6]) text(p, '0482', sx, 0, 4, { font: 'type', col: '#7a2018', rot: sx < 0 ? -90 : 90, press: 0.45, a: 0.8 })
    rule(p, rect(x + 2.4, y + 2.4, w - 4.8, h - 4.8, 0.8), ink, 0.25, 0.6)
    // the dating press bit a blind date into one end
    text(p, '14 MAG 31', x + 15, y + h - 3.5, 4.2, { font: 'sans', col: '#5a4a34', a: 0.25, press: 0.75, ls: 0.6 })
    // the inspector's clip
    p.hole(poly([[18, y - 1], [21.5, y + 5.5], [25, y - 1]]))
    p.hole(circle(x + w - 16, y + h - 9, 1.9))
    crease(p, card, 8, y, 3, y + h, 0.7)
    foxing(p, card, x, y, w, h, 14, 1)
    wear(p, card, x, y, w, h, 40)
    // thumbed corners
    p.c.save(); p.c.clip(card); for (const [qx, qy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { const g = p.c.createRadialGradient(qx, qy, 0, qx, qy, 9); g.addColorStop(0, 'rgba(110,80,44,.4)'); g.addColorStop(1, 'rgba(110,80,44,0)'); p.c.fillStyle = g; p.c.fillRect(qx - 9, qy - 9, 18, 18) } p.c.restore()
  })
}


// ---------- shared bits of print ----------
const inks = new Map<string, CanvasPattern | string>()
/** an uneven inking: a rubber stamp or a worn block never covers evenly */
function inky(p: Painter, rgb: string, cover = 0.8): CanvasPattern | string {
  const key = rgb + cover
  let pat = inks.get(key)
  if (!pat) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 96
    const x = cv.getContext('2d')!, d = x.createImageData(96, 96)
    for (let i = 0; i < 96 * 96; i++) {
      const nx = i % 96, ny = (i / 96) | 0, n = noise2(nx * 0.06, ny * 0.06, 1) * 0.6 + noise2(nx * 0.3 + 9, ny * 0.3, 1) * 0.4
      const [r, g, b] = rgb.split(',').map(Number); d.data.set([r, g, b, Math.max(0, Math.min(1, cover + n * 0.9)) * 255], i * 4)
    }
    x.putImageData(d, 0, 0)
    pat = p.c.createPattern(cv, 'repeat') ?? `rgb(${rgb})`
    inks.set(key, pat)
  }
  return pat
}
/** a round rubber stamp: a ring of lettering, a date across the middle */
function rubber(p: Painter, x: number, y: number, r: number, ring: string, mid: string, rgb = '86,54,128', rot = 0, cover = 0.55) {
  const c = p.c, ink = inky(p, rgb, cover)
  c.save(); c.translate(x, y); c.rotate(rot * Math.PI / 180); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.85
  c.strokeStyle = ink; c.fillStyle = ink
  c.lineWidth = r * 0.07; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.lineWidth = r * 0.04; c.beginPath(); c.arc(0, 0, r * 0.64, 0, TAU); c.stroke()
  c.font = `600 ${r * 0.27}px ${FONT.sans}`; c.textAlign = 'center'
  const n = ring.length, span = Math.min(TAU * 0.86, n * 0.33)
  for (let i = 0; i < n; i++) { c.save(); c.rotate(-span / 2 + (i + 0.5) * (span / n)); c.fillText(ring[i], 0, -r * 0.74); c.restore() }
  c.font = `600 ${r * 0.3}px ${FONT.sans}`; c.fillText(mid, 0, r * 0.11, r * 1.2)
  c.restore()
}
/** several lines of type */
function lines(p: Painter, rows: string[], x: number, y: number, size: number, lh: number, o: Parameters<typeof text>[5] = {}) {
  rows.forEach((r, i) => text(p, r, x, y + i * lh, size, o))
}
const pencil = (p: Painter, s: string, x: number, y: number, size: number, rot = 0, anchor: CanvasTextAlign = 'center') => text(p, s, x, y, size, { font: 'hand', col: '#55524c', a: 0.62, rot, spread: 0.06, anchor })
const pen = (p: Painter, s: string, x: number, y: number, size: number, rot = 0, col = '#2a3152', anchor: CanvasTextAlign = 'center') => text(p, s, x, y, size, { font: 'hand', col, a: 0.85, rot, spread: 0.12, anchor })
/** finish common to all old paper: foxing, rubbed patches, browned corners */
function age(p: Painter, card: Path2D, x: number, y: number, w: number, h: number, k = 1) {
  foxing(p, card, x, y, w, h, Math.round(10 * k), k > 0.8 ? 1 : 0)
  wear(p, card, x, y, w, h, Math.round(30 * k))
  p.c.save(); p.c.clip(card)
  for (const [qx, qy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { const g = p.c.createRadialGradient(qx, qy, 0, qx, qy, 10); g.addColorStop(0, `rgba(110,80,44,${0.3 * k})`); g.addColorStop(1, 'rgba(110,80,44,0)'); p.c.fillStyle = g; p.c.fillRect(qx - 10, qy - 10, 20, 20) }
  p.c.restore()
}
/** a band of flat colour printed a little out of register with the black */
function plate(p: Painter, clip: Path2D, path: Path2D, col: string, dx = 0.6, dy = -0.4) {
  p.c.save(); p.c.clip(clip); p.c.translate(dx, dy); p.c.globalCompositeOperation = 'multiply'; p.c.fillStyle = col; p.c.fill(path); p.c.restore()
}

const steamer: Paint = p => {
  p.lift = 0.6; p.ks = 0.7
  p.tf(50, 70, 5, 1, () => {
    const w = 74, h = 116, x = -w / 2, y = -h / 2, ink = '#1e2230'
    const card = sheet(p, x, y, w, h, { col: '#dcd3b6', m: M.card, thick: 0.8, r: 1, edge: 0.7, torn: 'b', amp: 0.7 })
    plate(p, card, rect(x, y, w, 21), 'rgba(40,74,118,.75)')
    text(p, 'NAVIGAZIONE GENERALE', 0, y + 8.5, 5, { font: 'sans', col: '#f2ead2', blend: 'source-over', a: 0.92, weight: 600, ls: 0.4, press: 0.2 })
    text(p, 'ITALIANA', 0, y + 16, 6.4, { font: 'didone', col: '#f2ead2', blend: 'source-over', a: 0.92, weight: 800, ls: 1.2, press: 0.25 })
    text(p, 'Biglietto di passaggio', 0, y + 29, 5.2, { font: 'serif', italic: true, col: ink, press: 0.3 })
    rule(p, seg(x + 7, y + 32.5, x + w - 7, y + 32.5), ink, 0.3)
    lines(p, ['Piroscafo', 'Da', 'A', 'Classe', 'Cuccetta'], x + 7, y + 41, 4.1, 8, { font: 'serif', col: ink, anchor: 'left', press: 0.25 })
    for (let i = 0; i < 5; i++) rule(p, seg(x + 26, y + 42 + i * 8, x + w - 7, y + 42 + i * 8), ink, 0.18, 0.5, 0.15)
    lines(p, ['Principessa Mafalda', 'Genova', 'Buenos Aires', 'terza', '214'], x + 28, y + 40.5, 5.6, 8, { font: 'hand', col: '#2a3152', anchor: 'left', a: 0.85, spread: 0.12 })
    text(p, 'Lire 1.450', x + w - 9, y + 88, 5, { font: 'type', col: ink, anchor: 'right', press: 0.4 })
    text(p, 'N° 0 3 7 1 9', x + 9, y + 88, 4.4, { font: 'type', col: '#8a2418', anchor: 'left', press: 0.4 })
    rubber(p, x + w - 22, y + 101, 10, 'IMBARCATO * GENOVA *', '12 OTT 26', '86,54,128', -18)
    crease(p, card, x, y + 62, x + w, y + 60, 0.8)
    age(p, card, x, y, w, h)
  })
}

const theatre: Paint = p => {
  p.lift = 0.55; p.ks = 0.7
  p.tf(50, 70, -82, 1, () => {
    const w = 104, h = 46, x = -w / 2, y = -h / 2, ink = '#3a1418'
    const card = sheet(p, x, y, w, h, { col: '#e6c9bf', m: M.card, thick: 0.8, r: 0.8, edge: 0.6, torn: 'r', amp: 1.1 })
    rule(p, rect(x + 2.5, y + 2.5, w - 6, h - 5, 0.5), ink, 0.35, 0.8)
    rule(p, rect(x + 3.6, y + 3.6, w - 8.2, h - 7.2, 0.3), ink, 0.15, 0.8)
    text(p, 'TEATRO ALLA SCALA', -4, y + 11, 6.4, { font: 'caps', col: ink, weight: 600, ls: 0.6, press: 0.45 })
    text(p, 'Stagione lirica 1934 - 35', -4, y + 17, 3.6, { font: 'serif', italic: true, col: ink, press: 0.3 })
    text(p, 'La Bohème', -4, y + 27, 8.5, { font: 'script', col: ink, press: 0.3 })
    lines(p, ['PLATEA', 'FILA  F', 'POSTO 12'], x + 10, y + 34, 3.6, 4.2, { font: 'sans', col: ink, anchor: 'left', press: 0.35 })
    text(p, 'L. 18', x + w - 18, y + 39, 5.5, { font: 'didone', weight: 800, col: ink, press: 0.4, anchor: 'right' })
    // the usher tore off the stub along the perforation
    for (let i = 0; i < 12; i++) p.hole(circle(x + w - 8.5, y + 3 + i * 3.6, 0.55))
    pencil(p, 'con te', x + 30, y + 41, 5, -4)
    age(p, card, x, y, w, h, 0.8)
  })
}

const tram: Paint = p => {
  p.lift = 0.5; p.ks = 0.7
  p.tf(50, 70, 9, 1, () => {
    const w = 40, h = 96, x = -w / 2, y = -h / 2, ink = '#1b2a22'
    const card = sheet(p, x, y, w, h, { col: '#cfdcbf', m: M.paper, thick: 0.6, r: 0.4, edge: 0.7 })
    text(p, 'A.T.M.', 0, y + 8, 6, { font: 'sans', weight: 600, col: ink, ls: 0.6, press: 0.35 })
    text(p, 'Azienda Tranviaria', 0, y + 12.5, 3, { font: 'serif', italic: true, col: ink, press: 0.25 })
    text(p, 'Cent. 30', 0, y + 20, 5.4, { font: 'didone', weight: 800, col: ink, press: 0.4 })
    text(p, '№ 482193', 0, y + 26, 4, { font: 'type', col: '#a02a1e', press: 0.45 })
    // the grid of stops the conductor punches
    const stops = ['Duomo', 'Cordusio', 'Cairoli', 'Sempione', 'Arena', 'Garibaldi', 'Repubblica', 'Loreto', 'Centrale', 'Vittoria']
    for (let i = 0; i < 10; i++) {
      const yy = y + 31 + i * 5.6
      rule(p, seg(x + 3, yy, x + w - 3, yy), ink, 0.18, 0.7, 0.15)
      text(p, stops[i], x + 5, yy + 4.1, 3.2, { font: 'serif', col: ink, anchor: 'left', press: 0.25 })
      text(p, String(i + 1), x + w - 6, yy + 4.1, 3.2, { font: 'sans', col: ink, press: 0.25 })
    }
    for (const [hx, hy] of [[x + w - 6, y + 31 + 3 * 5.6 + 2.6], [x + 7, y + 92]]) p.hole(circle(hx, hy, 1.6))
    plate(p, card, rect(x, y + h - 9, w, 9), 'rgba(170,60,50,.45)', 0.4, 0.3)
    crease(p, card, x, y + 30, x + w, y + 34, 0.8)
    age(p, card, x, y, w, h, 0.9)
  })
}

const luggageLabel: Paint = p => {
  p.lift = 0.55; p.ks = 0.6
  p.tf(50, 66, -8, 1, () => {
    const R = 44, card = circle(0, 0, R)
    p.lay(card, '#e9ddbc', { m: M.gloss, h: 0.5, edge: 0.6 })
    // sea and sky in flat colours, each plate a touch off register
    plate(p, card, rect(-R, -R, 2 * R, 2 * R), 'rgba(236,184,92,.75)', 0, 0)
    plate(p, card, circle(0, 0, R * 0.68), 'rgba(84,150,196,.85)', 0.8, -0.5)
    const sea = new Path2D(); sea.rect(-R, 6, 2 * R, R); plate(p, circle(0, 0, R * 0.68), sea, 'rgba(26,78,130,.85)', 0.8, -0.5)
    const sun = circle(-9, -4, 9); plate(p, circle(0, 0, R * 0.68), sun, 'rgba(250,236,170,.9)', -0.5, 0.6)
    // a palm in silhouette
    const palm = new Path2D(); palm.moveTo(14, 30); palm.quadraticCurveTo(17, 10, 12, -10); palm.lineTo(13.6, -10); palm.quadraticCurveTo(19, 10, 17, 30); palm.closePath()
    for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.5, ex = 13 + Math.cos(a) * 15, ey = -10 + Math.sin(a) * 9 + 6; palm.moveTo(13, -10); palm.quadraticCurveTo(13 + Math.cos(a) * 8, -14 + Math.sin(a) * 6, ex, ey); palm.quadraticCurveTo(13 + Math.cos(a) * 7, -11 + Math.sin(a) * 6, 13, -9) }
    plate(p, circle(0, 0, R * 0.68), palm, 'rgba(22,30,26,.9)', 0, 0)
    rule(p, circle(0, 0, R * 0.68), '#1f1a16', 0.6)
    rule(p, circle(0, 0, R - 1.6), '#8a2a1e', 0.9)
    const c = p.c; c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#7a1e16'; c.font = `600 7px ${FONT.sans}`; c.textAlign = 'center'
    const top = 'GRAND HOTEL ROYAL'; for (let i = 0; i < top.length; i++) { c.save(); c.rotate(-1.35 + (i + 0.5) * (2.7 / top.length)); c.fillText(top[i], 0, -R * 0.75); c.restore() }
    const bot = 'SANREMO'; for (let i = 0; i < bot.length; i++) { c.save(); c.rotate(0.62 - (i + 0.5) * (1.24 / bot.length)); c.fillText(bot[i], 0, R * 0.75 + 5.5); c.restore() }
    c.restore()
    for (let i = 0; i < 4; i++) { const a = p.u(0, TAU), d = p.u(R * 0.5, R); crease(p, card, Math.cos(a) * d, Math.sin(a) * d, Math.cos(a + 0.5) * R, Math.sin(a + 0.5) * R, 0.5) }
    wear(p, card, -R, -R, 2 * R, 2 * R, 120, 'rgba(236,226,200,')
    age(p, card, -R, -R, 2 * R, 2 * R, 0.6)
    // a glued label tears at its rim where it came off the case
    for (let i = 0; i < 9; i++) { const a = p.u(0, TAU); p.hole(circle(Math.cos(a) * R, Math.sin(a) * R, p.u(0.6, 2.2))) }
  })
}

const callingCard: Paint = p => {
  p.lift = 0.5; p.ks = 0.9
  p.tf(50, 70, -76, 1, () => {
    const w = 96, h = 54, x = -w / 2, y = -h / 2
    const card = sheet(p, x, y, w, h, { col: '#f1ead8', m: M.card, thick: 1, r: 1.4, edge: 0.4 })
    // engraved: fine, crisp and pressed deep
    text(p, 'Elena Moretti', 0, -2, 11, { font: 'script', col: '#1c1a1e', press: 0.7, spread: 0.08 })
    text(p, 'Via dei Coronari, 14   ·   Roma', 0, 13, 3.6, { font: 'sc', col: '#2a2628', press: 0.5, ls: 0.3 })
    pen(p, 'a domani, alle cinque', 6, y + 9, 5.2, -3)
    // the dog-eared corner
    const ear = poly([[x + w - 9, y + h], [x + w, y + h - 9], [x + w, y + h]])
    p.hole(ear)
    p.lay(poly([[x + w - 9, y + h], [x + w, y + h - 9], [x + w - 7.5, y + h - 7.5]]), '#e6dcc4', { m: M.card, h: 0.9, sh: 0.6, sha: 0.35, edge: 0.4 })
    crease(p, card, x + w - 9, y + h, x + w, y + h - 9, 0.7)
    age(p, card, x, y, w, h, 0.5)
  })
}

const playingCard: Paint = p => {
  p.lift = 0.55; p.ks = 0.6
  p.tf(50, 70, 7, 1, () => {
    const w = 66, h = 104, x = -w / 2, y = -h / 2
    const card = sheet(p, x, y, w, h, { col: '#efe6d0', m: M.gloss, thick: 0.6, r: 5, edge: 0.6 })
    rule(p, rect(x + 3, y + 3, w - 6, h - 6, 3.5), '#2b3a6a', 0.5)
    // asso di denari: a great gold coin with a red and blue rosette
    const coin = circle(0, 0, 21)
    plate(p, card, coin, 'rgba(222,170,60,.95)', 0, 0)
    plate(p, card, circle(0, 0, 14.5), 'rgba(178,44,36,.85)', 0.7, -0.5)
    plate(p, card, circle(0, 0, 8.5), 'rgba(40,70,140,.85)', -0.5, 0.6)
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; plate(p, card, circle(Math.cos(a) * 17.6, Math.sin(a) * 17.6, 1.6), 'rgba(250,236,170,.9)', 0, 0) }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; plate(p, card, circle(Math.cos(a) * 11.5, Math.sin(a) * 11.5, 2.4, 1.2, a), 'rgba(240,210,120,.9)', 0, 0) }
    for (const r of [21, 14.5, 8.5]) rule(p, circle(0, 0, r), '#1c1610', 0.45)
    text(p, 'A', x + 7, y + 12, 7, { font: 'didone', weight: 800, col: '#9a2018', press: 0.3 })
    text(p, 'A', -x - 7, -y - 12, 7, { font: 'didone', weight: 800, col: '#9a2018', press: 0.3, rot: 180 })
    text(p, 'MODIANO · TRIESTE', 0, y + h - 9, 3.2, { font: 'sans', col: '#2b3a6a', press: 0.2, ls: 0.4 })
    // shuffled a thousand times: the edges grey, the corners soft
    p.c.save(); p.c.clip(card); p.c.strokeStyle = 'rgba(90,80,70,.3)'; p.c.lineWidth = 2.2; p.c.stroke(card); p.c.restore()
    wear(p, card, x, y, w, h, 80, 'rgba(238,228,206,')
    crease(p, card, x + 4, y + h * 0.3, x + w, y + h * 0.36, 0.4)
    age(p, card, x, y, w, h, 0.6)
  })
}

const map: Paint = p => {
  p.lift = 0.45; p.ks = 0.5
  p.tf(50, 70, -4, 1, () => {
    const w = 92, h = 118, x = -w / 2, y = -h / 2
    const card = sheet(p, x, y, w, h, { col: '#e8dfc4', thick: 0.4, edge: 0.7, torn: 'trbl', amp: 1.4 })
    p.clip(card, () => {
      // the sea, with the coast running down the sheet
      const coast = curve([[x + 54, y - 4], [x + 60, y + 20], [x + 48, y + 34], [x + 62, y + 52], [x + 70, y + 66], [x + 52, y + 80], [x + 60, y + 104], [x + 66, y + 124]], 70)
      const sea = poly([...coast, [x + w + 4, y + h + 4], [x + w + 4, y - 4]])
      plate(p, card, sea, 'rgba(150,190,200,.55)', 0, 0)
      for (let k = 1; k < 5; k++) rule(p, poly(coast.map(([cx, cy]) => [cx + k * 2.4, cy] as Pt), false), '#4a7c90', 0.16, 0.5 - k * 0.08, 0)
      rule(p, poly(coast, false), '#3a3026', 0.45)
      // contours of the hills behind
      for (let k = 0; k < 7; k++) { const pts: Pt[] = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 8 + k * 4.5 + noise2(Math.cos(a) * 2 + k * 0.1, Math.sin(a) * 2, 0.4) * 5; pts.push([x + 22 + Math.cos(a) * r * 0.8, y + 58 + Math.sin(a) * r * 1.3]) } rule(p, poly(pts, true, true), '#9a6a3a', 0.2, 0.55, 0) }
      rule(p, poly(curve([[x - 4, y + 96], [x + 18, y + 90], [x + 34, y + 70], [x + 50, y + 48]], 30), false), '#a8342a', 0.9, 0.75, 0.15)
      rule(p, poly(curve([[x + 4, y - 4], [x + 14, y + 30], [x + 10, y + 60], [x + 26, y + 124]], 40), false), '#3a6a9a', 0.45, 0.7, 0)
      for (let i = 1; i < 4; i++) { rule(p, seg(x + i * 30, y - 4, x + i * 30, y + h + 4), '#6a5a4a', 0.12, 0.5, 0); rule(p, seg(x - 4, y + i * 32, x + w + 4, y + i * 32), '#6a5a4a', 0.12, 0.5, 0) }
      text(p, 'Portofino', x + 46, y + 70, 4.6, { font: 'serif', italic: true, col: '#2a2018', anchor: 'right', press: 0.2 })
      text(p, 'Golfo del Tigullio', x + 74, y + 92, 4.2, { font: 'serif', italic: true, col: '#2a4a60', rot: 72, ls: 0.6 })
      text(p, 'M. di Portofino', x + 22, y + 60, 3.4, { font: 'sc', col: '#5a3a22' })
      text(p, '610', x + 22, y + 53, 2.8, { font: 'sans', col: '#5a3a22' })
      text(p, 'S. Margherita', x + 38, y + 28, 4, { font: 'serif', col: '#2a2018', anchor: 'right' })
      p.lay(circle(x + 41, y + 74, 1), '#2a2018'); p.lay(circle(x + 40, y + 31, 1), '#2a2018')
      pen(p, 'qui!', x + 30, y + 84, 6, -8, '#8a2a2a')
      p.line(circle(x + 41, y + 74, 4.2, 3.4, 0.4), 'rgba(138,42,42,.7)', 0.35)
    })
    crease(p, card, x, y + h / 2, x + w, y + h / 2 + 1, 1); crease(p, card, x + w / 2, y, x + w / 2 - 1, y + h, 1)
    age(p, card, x, y, w, h, 0.8)
  })
}

const music: Paint = p => {
  p.lift = 0.45; p.ks = 0.5
  p.tf(50, 70, 84, 1, () => {
    const w = 120, h = 70, x = -w / 2, y = -h / 2, ink = '#201a16'
    const card = sheet(p, x, y, w, h, { col: '#e9dfc2', thick: 0.4, edge: 0.8, torn: 'rbl', amp: 1.5 })
    text(p, 'Andante con moto', x + 8, y + 8, 4.4, { font: 'serif', italic: true, col: ink, anchor: 'left', press: 0.2 })
    for (let st = 0; st < 3; st++) {
      const sy = y + 14 + st * 19
      for (let i = 0; i < 5; i++) rule(p, seg(x - 2, sy + i * 1.9, x + w + 2, sy + i * 1.9), ink, 0.18, 0.8, 0.12)
      if (st < 2) text(p, '𝄞', x + 5, sy + 7.4, 11, { font: 'serif', col: ink })
      for (const bx of [x + 44, x + 82, x + 117]) rule(p, seg(bx, sy, bx, sy + 7.6), ink, 0.25, 0.85, 0.1)
      let nx = x + 16
      while (nx < x + w - 4) {
        const step = [0, 1, 2, 3, 4, 5, 6][Math.floor(p.r() * 7)], ny = sy + 7.6 - step * 0.95
        p.c.save(); p.c.globalCompositeOperation = 'multiply'; p.c.fillStyle = ink; p.c.beginPath(); p.c.ellipse(nx, ny, 1.15, 0.8, -0.4, 0, TAU); p.c.fill(); p.c.restore()
        rule(p, seg(nx + 1, ny, nx + 1, ny - 6.4), ink, 0.25, 0.85, 0.1)
        if (p.r() < 0.4) rule(p, seg(nx + 1, ny - 6.4, nx + 3.2, ny - 4.6), ink, 0.35, 0.85, 0.1)
        nx += p.u(4.5, 7.5); if (Math.abs(nx - (x + 44)) < 2 || Math.abs(nx - (x + 82)) < 2) nx += 3
      }
    }
    pencil(p, 'p', x + 30, y + 36, 5, 0); pencil(p, 'rit.', x + 92, y + 55, 4.4, 0); pencil(p, '3', x + 60, y + 12, 3.6, 0)
    age(p, card, x, y, w, h, 0.9)
  })
}

const LOREM = 'Una nevicata come non se ne vedevano da trent anni ha coperto ieri la città: i tram si sono fermati in piazza Venezia e i ragazzi hanno costruito pupazzi sulla scalinata di Trinità dei Monti. Il Tevere portava lastre di ghiaccio e le fontane erano gelate. '
const clipping: Paint = p => {
  p.lift = 0.4; p.ks = 0.4
  p.tf(50, 70, -3, 1, () => {
    const w = 60, h = 118, x = -w / 2, y = -h / 2, ink = '#1a1a1a'
    const pts: Pt[] = [[x, y], [x + w, y + 0.8], [x + w - 0.6, y + h], [x + 0.6, y + h - 1]]
    const card = poly(pts)
    p.lay(card, '#ddd2b0', { m: M.paper, h: 0.25, edge: 0.9 })
    text(p, 'LA NEVE A ROMA', 0, y + 10, 7.4, { font: 'didone', weight: 800, col: ink, fit: w - 8, press: 0.2 })
    text(p, 'Una giornata di festa per i ragazzi', 0, y + 16.5, 3.5, { font: 'serif', italic: true, col: ink, fit: w - 8 })
    rule(p, seg(x + 4, y + 19, x + w - 4, y + 19), ink, 0.2)
    // a column of small type, set by hand: each line justified to the measure
    const words = (LOREM + LOREM + LOREM).split(' '); let line = '', yy = y + 24
    const c = p.c; c.save(); c.font = `2.9px ${FONT.serif}`
    for (const wd of words) { if (c.measureText(line + ' ' + wd).width > w - 8) { text(p, line, x + 4, yy, 2.9, { font: 'serif', col: ink, anchor: 'left', fit: w - 8, a: 0.8 }); line = wd; yy += 3.5; if (yy > y + h - 4) break } else line = line ? line + ' ' + wd : wd }
    c.restore()
    // the other side shows through the thin newsprint
    p.c.save(); p.c.clip(card); p.c.globalAlpha = 0.06; p.c.scale(-1, 1); for (let i = 0; i < 30; i++) { p.c.fillStyle = '#000'; p.c.fillRect(-x - w + 3, y + 8 + i * 3.6, w - 6 - p.u(0, 10), 1.6) } p.c.restore()
    // newsprint yellows hard, darker at the cut edges
    p.c.save(); p.c.clip(card); p.c.globalCompositeOperation = 'multiply'; p.c.strokeStyle = 'rgba(170,130,60,.35)'; p.c.lineWidth = 3; p.c.stroke(card); p.c.restore()
    crease(p, card, x, y + h * 0.48, x + w, y + h * 0.5, 0.9)
    age(p, card, x, y, w, h, 1)
  })
}

const telegram: Paint = p => {
  p.lift = 0.45; p.ks = 0.5
  p.tf(50, 70, 86, 1, () => {
    const w = 118, h = 78, x = -w / 2, y = -h / 2, ink = '#2a3040'
    const card = sheet(p, x, y, w, h, { col: '#d8d4c2', thick: 0.4, edge: 0.6 })
    text(p, 'TELEGRAMMA', 0, y + 11, 9, { font: 'caps', col: ink, weight: 600, ls: 1.4, press: 0.35 })
    text(p, 'AMMINISTRAZIONE DELLE POSTE E DEI TELEGRAFI', 0, y + 16, 2.7, { font: 'sans', col: ink, press: 0.2 })
    for (let i = 0; i < 4; i++) rule(p, seg(x + 6, y + 21 + i * 4, x + w - 6, y + 21 + i * 4), ink, 0.15, 0.6, 0.1)
    lines(p, ['Qualifica', 'Destinatario', 'Ufficio di', 'Parole'], x + 7, y + 24.4, 2.7, 4, { font: 'serif', col: ink, anchor: 'left' })
    lines(p, ['URGENTE', 'MORETTI VIA CORONARI 14 ROMA', 'TORINO', '9'], x + 34, y + 24.6, 3.2, 4, { font: 'type', col: '#1a1a1a', anchor: 'left', a: 0.8 })
    // the message, typed on paper tape and pasted on in strips
    for (const [ty, msg] of [[45, 'ARRIVO SABATO TRENO DELLE OTTO STOP'], [54, 'NON VEDO L ORA STOP TI ABBRACCIO'], [63, 'GIULIA']] as [number, string][]) {
      const tw = Math.min(w - 14, msg.length * 2.75 + 4), strip = rect(x + 7, y + ty - 4.2, tw, 6, 0.2)
      p.lay(strip, '#ece6d0', { m: M.paper, h: 0.35, sh: 0.3, sha: 0.3, edge: 0.3 })
      text(p, msg, x + 9, y + ty, 3.5, { font: 'type', col: '#1a1a1a', anchor: 'left', a: 0.85, press: 0.3 })
    }
    rubber(p, x + w - 18, y + 58, 9, 'TORINO * TELEGRAFO *', '3 FEB 38', '40,44,60', 14, 0.45)
    crease(p, card, x + w / 3, y, x + w / 3, y + h, 0.8); crease(p, card, x + 2 * w / 3, y, x + 2 * w / 3 + 1, y + h, 0.8)
    age(p, card, x, y, w, h, 0.8)
  })
}

const recipe: Paint = p => {
  p.lift = 0.5; p.ks = 0.5
  p.tf(50, 70, -84, 1, () => {
    const w = 118, h = 74, x = -w / 2, y = -h / 2
    const card = sheet(p, x, y, w, h, { col: '#eee6cf', m: M.card, thick: 0.7, r: 0.8, edge: 0.6 })
    rule(p, seg(x, y + 12, x + w, y + 12), '#b84a44', 0.35, 0.7, 0)
    for (let i = 1; i < 9; i++) rule(p, seg(x, y + 12 + i * 6.6, x + w, y + 12 + i * 6.6), '#7a9ac0', 0.2, 0.6, 0)
    pen(p, 'Torta di mele della nonna', x + 8, y + 9.5, 6.4, -1, '#2b2a4a', 'left')
    const rows = ['3 uova, 150 g di zucchero', '200 g di farina, 1 bustina di lievito', 'mezzo bicchiere di latte, burro', '3 mele renette a fette sottili', 'forno caldo, 40 minuti circa', 'e la scorza di un limone!']
    rows.forEach((r, i) => text(p, r, x + 8, y + 17.5 + i * 6.6, 4.4, { font: 'hand', col: '#2b2a4a', anchor: 'left', a: 0.82, spread: 0.1, rot: -0.6 }))
    // a grease spot and a ring left by a cup
    p.c.save(); p.c.clip(card); const g = p.c.createRadialGradient(x + 92, y + 52, 1, x + 92, y + 52, 11); g.addColorStop(0, 'rgba(170,140,70,.18)'); g.addColorStop(0.8, 'rgba(170,140,70,.12)'); g.addColorStop(1, 'rgba(170,140,70,0)'); p.c.fillStyle = g; p.c.fillRect(x + 78, y + 38, 28, 28)
    p.c.strokeStyle = 'rgba(120,80,40,.18)'; p.c.lineWidth = 0.9; p.c.beginPath(); p.c.arc(x + 30, y + 60, 13, 0.3, 5.4); p.c.stroke(); p.c.restore()
    age(p, card, x, y, w, h, 0.9)
  })
}

const bookmark: Paint = p => {
  p.lift = 0.6; p.ks = 0.6
  // the silk tassel through the punched hole
  const knot: Pt = [50, 15]
  for (let i = 0; i < 26; i++) { const d = poly(curve([[knot[0] + p.j(0.4), knot[1]], [knot[0] - 4 + p.j(1.5), knot[1] - 6], [knot[0] - 10 + p.j(2.5), knot[1] - 10 + p.j(1.5)]], 8), false); p.line(d, css([350, 50, 34 + p.j(6)], 0.95), 0.32, { m: M.silk, h: 0.4, sh: 0.4, sha: 0.3 }) }
  p.tf(50, 74, 2, 1, () => {
    const w = 28, h = 116, x = -w / 2, y = -h / 2
    const card = sheet(p, x, y, w, h, { col: '#e4d6b2', m: M.card, thick: 0.9, r: 1, edge: 0.6 })
    plate(p, card, rect(x + 2.5, y + 2.5, w - 5, h - 5), 'rgba(120,40,46,.18)', 0, 0)
    rule(p, rect(x + 2.5, y + 2.5, w - 5, h - 5, 0.6), '#6a1e24', 0.45)
    // a climbing vine, printed in two colours
    for (let i = 0; i < 9; i++) {
      const yy = y + 16 + i * 10.6, s = i % 2 ? 1 : -1
      rule(p, poly(curve([[0, yy - 6], [s * 4, yy], [0, yy + 5]], 10), false), '#3a5a34', 0.45, 0.85, 0.3)
      plate(p, card, circle(s * 6, yy, 2.6, 1.3, s * 0.6), 'rgba(70,110,60,.8)', 0.4, -0.3)
      plate(p, card, circle(-s * 5, yy + 4, 1.6), 'rgba(168,50,60,.85)', -0.5, 0.4)
    }
    text(p, 'Ex libris', 0, y + h - 8, 4.4, { font: 'script', col: '#6a1e24', press: 0.4 })
    p.hole(circle(0, y + 5.5, 1.4))
  })
  p.lay(circle(knot[0], knot[1] + 1, 1.5), css([350, 50, 30]), { m: M.silk, hb: 0.5, sh: 0.4 })
}

const postcard: Paint = p => {
  p.lift = 0.5; p.ks = 0.6
  p.tf(50, 70, -6, 1, () => {
    const w = 88, h = 120, x = -w / 2, y = -h / 2
    // a corner torn off a larger card: two cut sides, the rest torn across
    const pts: Pt[] = [[x, y], [x + w, y]]
    for (let i = 0; i <= 50; i++) { const t = i / 50; pts.push([x + w - t * w + p.j(0.8), y + h * 0.55 + t * t * h * 0.45 + Math.sin(t * 9) * 3 + p.j(0.8)]) }
    const card = poly(pts)
    p.lay(card, '#efe6cf', { m: M.gloss, h: 0.6, edge: 0.6 })
    // the picture: a hand-tinted view of the sea at Capri
    const pic = rect(x + 4, y + 4, w - 8, h * 0.8)
    p.clip(pic, () => {
      const sky = p.c.createLinearGradient(0, y, 0, y + 50); sky.addColorStop(0, '#9fb6bd'); sky.addColorStop(1, '#e6d9b8'); p.c.fillStyle = sky; p.c.fillRect(x, y, w, 60)
      const sea = p.c.createLinearGradient(0, y + 46, 0, y + 100); sea.addColorStop(0, '#5f8f9c'); sea.addColorStop(1, '#2f5866'); p.c.fillStyle = sea; p.c.fillRect(x, y + 46, w, 60)
      // the stacks of the Faraglioni and the headland, ragged rock lit from the left
      const rock = (x0: number, x1: number, top: number, base: number, col: [number, number, number]) => {
        const pts2: Pt[] = [[x0, base]]
        for (let i = 0; i <= 24; i++) { const t = i / 24, prof = Math.pow(Math.sin(Math.PI * t), 0.35); pts2.push([x0 + (x1 - x0) * t + p.j(0.5), base - (base - top) * prof * (0.9 + 0.1 * noise2(t * 6 + x0, top, 1)) + p.j(0.7)]) }
        pts2.push([x1, base]); const d = poly(pts2)
        const g = p.c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgb(${col.map(v => v + 40).join(',')})`); g.addColorStop(0.55, `rgb(${col.join(',')})`); g.addColorStop(1, `rgb(${col.map(v => v - 30).join(',')})`)
        p.c.fillStyle = g; p.c.fill(d)
        p.c.save(); p.c.clip(d); for (let i = 0; i < 40; i++) { p.c.strokeStyle = `rgba(30,26,20,${p.u(0.1, 0.3)})`; p.c.lineWidth = p.u(0.15, 0.4); const xx = p.u(x0, x1); p.c.beginPath(); p.c.moveTo(xx, top); p.c.lineTo(xx + p.j(2), base); p.c.stroke() } p.c.restore()
      }
      rock(x + 22, x + 36, y + 22, y + 50, [118, 112, 96]); rock(x + 38, x + 47, y + 30, y + 50, [104, 98, 84]); rock(x + 56, x + 66, y + 34, y + 50, [112, 106, 92])
      rock(x - 10, x + 18, y + 18, y + 64, [84, 90, 66])
      // a fishing boat and its wake
      p.c.fillStyle = 'rgba(30,26,20,.8)'; p.c.fill(poly([[x + 52, y + 66], [x + 60, y + 66], [x + 58.5, y + 67.5], [x + 53, y + 67.5]])); p.c.fillRect(x + 55.5, y + 61, 0.4, 5)
      for (let i = 0; i < 900; i++) { p.c.fillStyle = `rgba(${p.r() < 0.5 ? '255,250,230' : '20,20,16'},${p.u(0.03, 0.1)})`; p.c.fillRect(x + p.r() * w, y + p.r() * h * 0.85, p.u(0.2, 0.7), p.u(0.2, 0.7)) }
      for (let i = 0; i < 40; i++) { p.c.strokeStyle = 'rgba(240,240,230,.22)'; p.c.lineWidth = 0.2; const yy = y + p.u(52, 100), xx = x + p.u(0, w); p.c.beginPath(); p.c.moveTo(xx, yy); p.c.lineTo(xx + p.u(2, 6), yy); p.c.stroke() }
      // the lens darkened the corners
      const v = p.c.createRadialGradient(0, y + 46, 20, 0, y + 46, 70); v.addColorStop(0, 'rgba(40,30,20,0)'); v.addColorStop(1, 'rgba(40,30,20,.45)'); p.c.fillStyle = v; p.c.fillRect(x, y, w, h)
      // sepia tone over the colour, as in a tinted collotype
      p.c.globalCompositeOperation = 'color'; p.c.fillStyle = 'rgba(140,112,76,.62)'; p.c.fillRect(x, y, w, h); p.c.globalCompositeOperation = 'source-over'
    })
    text(p, 'Saluti da Capri - I Faraglioni', x + 8, y + 12, 4.6, { font: 'script', col: '#f4ecd8', anchor: 'left', blend: 'source-over', a: 0.9 })
    p.press(pic, 0.15)
    crease(p, card, x + 10, y, x + w, y + 80, 0.6)
    wear(p, card, x, y, w, h, 60, 'rgba(240,232,212,')
    age(p, card, x, y, w, h, 0.8)
  })
}

export { rubber, pencil, pen, age, plate, lines, inky }
export const PAPERS: Record<string, Paint> = { ticket, steamer, theatre, tram, 'luggage-label': luggageLabel, 'calling-card': callingCard, 'playing-card': playingCard, map, music, clipping, telegram, recipe, bookmark, postcard }
