// Paper ephemera.
import { circle, poly, rect, seg } from './engine'
import { M } from './engine'
import { crease, foxing, rule, sheet, text, wear } from './brushes'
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
    text(p, 'MILANO C.LE', x + 24, y + 24, 6.4, { font: 'slab', col: ink, press: 0.35, fit: 34 })
    text(p, 'a', 0, y + 23, 5.5, { font: 'serif', col: ink, italic: true, press: 0.3 })
    text(p, 'VENEZIA S.L.', x + w - 24, y + 24, 6.4, { font: 'slab', col: ink, press: 0.35, fit: 34 })
    text(p, '3ª CLASSE', 0, y + 34.5, 7.5, { font: 'didone', col: ink, weight: 800, press: 0.4 })
    text(p, 'Lire 12,40', x + 22, y + 44, 4.6, { font: 'serif', col: ink, press: 0.3 })
    text(p, 'Valevole un giorno', x + w - 26, y + 44, 3.8, { font: 'serif', col: ink, italic: true, press: 0.25 })
    for (const sx of [x + 6.5, x + w - 6.5]) text(p, '0482', sx, 0, 5.4, { font: 'type', col: '#7a2018', rot: sx < 0 ? -90 : 90, press: 0.45, a: 0.8 })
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

export const PAPERS: Record<string, Paint> = { ticket }
