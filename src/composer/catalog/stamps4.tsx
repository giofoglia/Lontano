// Numerals, service labels, large commemoratives, triangular and diamond stamps,
// and the imperforate first issues.
import type { ReactNode } from 'react'
import type { Ctx, StampDef } from './stampKit'
import { braid, ell, f2, rays, rect, rosette, spiro, starPoints, stamp } from './stampKit'
import { commem } from './stampFrames'
import { birds, cloud, night, pine, sea, sky } from './stampScenes'
import { head, sunFace } from './stamps3'

type Pt = [number, number]
const poly = (p: Pt[]) => 'M' + p.map(q => f2(q[0]) + ' ' + f2(q[1])).join('L') + 'Z'
const seg = (a: Pt, b: Pt) => `M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}`

// ---------- shared motifs ----------
/** A coiled post horn with its cord, centred on (x, y). */
function horn(c: Ctx, x: number, y: number, s: number, ink = c.k, paper = c.p): ReactNode {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {c.line('M-3.6 4.6 C-8 9 -3 12.6 0 9 C3 12.6 8 9 3.6 4.6', 0.4, ink)}
      <path d="M-6 10 l-1.2 4.4 h2.4 Z M6 10 l-1.2 4.4 h2.4 Z" fill={ink} />
      <circle r="5.7" fill="none" stroke={ink} strokeWidth="2" />
      <circle r="5.7" fill="none" stroke={paper} strokeWidth=".3" strokeDasharray="2.6 1.2" />
      <path d="M-13.4 -5.7 H1" stroke={ink} strokeWidth="1.6" fill="none" />
      <path d="M-15.4 -7.1 h2.2 v2.8 h-2.2 Z" fill={ink} />
      <path d="M0 -6.6 C5 -6.6 9 -7.8 12.4 -11.8 C14.2 -8 14.2 -3.4 12.6 0.4 C9.6 -3.4 5 -4.7 0 -4.8 Z" fill={ink} />
      <ellipse cx="12.9" cy="-5.7" rx="1.1" ry="5.6" fill={paper} stroke={ink} strokeWidth=".4" />
      {c.line('M3 -5.7 C6 -5.9 9 -6.8 11 -8.4', 0.25, paper)}
    </g>
  )
}

/** A dove on the wing with a letter in its beak, centred on (x, y), about 28 wide at s = 1. */
function dove(c: Ctx, x: number, y: number, s: number): ReactNode {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 -2 C-8 -7 -7 -12 -2.4 -15 C-3 -10 -2 -5.6 -0.6 -2.6 Z" fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
      {c.hatch('M-4 -2 C-8 -7 -7 -12 -2.4 -15 C-3 -10 -2 -5.6 -0.6 -2.6 Z', { angle: 70, gap: 0.5, sw: 0.18, box: [-8, -15, 0, -2] })}
      <path d="M9.6 0 C8 -2.6 4 -3.4 0 -2.7 C-4 -2 -8 -1 -13 1 L-10 2.4 L-14 5 C-8 5.2 -3 4.6 1 3.5 C5 3 8.4 2 9.6 0 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
      {c.hatch('M-13 1 L-10 2.4 L-14 5 C-8 5.2 -3 4.6 1 3.5 C5 3 8.4 2 9.6 0 C4 2 -4 2.6 -13 1 Z', { angle: 20, gap: 0.5, sw: 0.18, box: [-14, 0, 10, 6] })}
      <circle cx="10" cy="-1.6" r="2.3" fill={c.p} stroke={c.k} strokeWidth=".4" />
      <circle cx="10.7" cy="-2" r=".4" fill={c.k} />
      <path d="M12.1 -1.6 L14.2 -1 L12 -0.5 Z" fill={c.k} />
      <path d="M-2 -2.6 C-2.6 -9 1 -14.4 7.6 -16.6 C6.4 -11 6 -6.6 4.2 -2.9 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
      {c.line('M0 -3.6 C0 -8 2.6 -12.4 6 -15 M2 -3.4 C2.4 -7 4 -10.6 6.4 -13', 0.22)}
      <g transform="rotate(14 15.6 0.6)"><rect x="13.4" y="-0.8" width="5" height="3.4" fill={c.p} stroke={c.k} strokeWidth=".35" /><path d="M13.4 -0.8 l2.5 1.9 l2.5 -1.9" fill="none" stroke={c.k} strokeWidth=".25" /></g>
    </g>
  )
}

// ---------- numerals (small format, 50 x 60) ----------
const NW = 50, NH = 60
const numSize = (v: string, one: number) => (v.length > 2 ? one * 0.56 : v.length > 1 ? one * 0.78 : one)

/** Engine-turned medallion with the numeral in the middle. */
function numRosette(c: Ctx): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const s = numSize(value, 15)
  const n2 = c.inked(c.k2)
  return (
    <g>
      {c.hatch(rect(4, 4, NW - 8, NH - 8), { angle: 45, gap: 0.7, sw: 0.2, cross: true, base: 0.1 })}
      <rect x="4" y="4" width={NW - 8} height={NH - 8} fill="none" stroke={c.k} strokeWidth=".8" />
      <rect x="6.2" y="6.2" width="37.6" height="6" fill={c.k} />
      {c.text('LONTANO', 25, 10.9, 4.5, { weight: 800, fill: c.p, fit: 31 })}
      <circle cx="25" cy="30.4" r="16.6" fill={c.p} stroke={c.k} strokeWidth=".5" />
      {c.fine(rosette(25, 30.4, 13.6, 2.2, 22, 3) + rosette(25, 30.4, 11.4, 1.2, 30, 2), 0.2, c.k, ell(25, 30.4, 15.6), 0.22)}
      <circle cx="25" cy="30.4" r="9.6" fill={c.p} stroke={c.k} strokeWidth=".45" />
      <circle cx="25" cy="30.4" r="8.7" fill="none" stroke={c.k} strokeWidth=".18" />
      <g transform={c.k2 !== c.k ? 'translate(.3 -.2)' : undefined}>{n2.text(value, 25, 30.4 + s * 0.35, s, { font: 'didone', weight: 800 })}</g>
      {[[8.4, 16], [41.6, 16], [8.4, 44.8], [41.6, 44.8]].map(([x, y], i) => <polygon key={i} points={starPoints(x, y, 1.9, 0.75)} fill={c.p} stroke={c.k} strokeWidth=".25" />)}
      <rect x="6.2" y="47.8" width="37.6" height="6" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.text('POSTE  ·  ' + unit, 25, 52.2, 3.2, { ls: 0.5, fit: 32 })}
    </g>
  )
}

/** Later typographed issue: reversed numeral tablet, grotesque lettering. */
function numTypo(c: Ctx): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const s = numSize(value, 19)
  const oct = 'M14 14.4 H36 L43.4 21.8 V39.4 L36 46.8 H14 L6.6 39.4 V21.8 Z'
  return (
    <g>
      <rect x="4" y="4" width={NW - 8} height={NH - 8} fill={c.k} />
      {c.line('M5.4 13 H44.6 M5.4 48.2 H44.6', 0.25, c.p)}
      {c.text('POSTE LONTANO', 25, 10.6, 4.2, { font: 'sans', fill: c.p, fit: 36 })}
      <path d={oct} fill={c.p} />
      {c.hatch(oct, { angle: 0, gap: 0.8, sw: 0.18 })}
      <path d="M15 16.6 H35 L41.2 22.8 V38.4 L35 44.6 H15 L8.8 38.4 V22.8 Z" fill="none" stroke={c.k} strokeWidth=".3" />
      {c.text(value, 25.4, 30.6 + s * 0.37 + 0.4, s, { font: 'sans', weight: 600, fill: c.tint(0.3) })}
      {c.text(value, 25, 30.6 + s * 0.37, s, { font: 'sans', weight: 600 })}
      {c.text(unit, 25, 54, 4.2, { font: 'sans', fill: c.p, ls: 1.6 })}
      <path d="M8 51.2 l1.3 1.3 l-1.3 1.3 l-1.3 -1.3 Z M42 51.2 l1.3 1.3 l-1.3 1.3 l-1.3 -1.3 Z" fill={c.p} />
    </g>
  )
}

/** Numeral on a ruled oval under an arched name band, value words in the corners. */
function numOval(c: Ctx): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const s = numSize(value, 16)
  const n2 = c.inked(c.k2)
  return (
    <g>
      {c.hatch(rect(4, 4, NW - 8, NH - 8), { angle: 0, gap: 0.6, sw: 0.2 })}
      {c.fine(braid(6.4, 5, 6.4, 55, 1.2, 12, 3) + braid(43.6, 5, 43.6, 55, 1.2, 12, 3), 0.2)}
      <rect x="4" y="4" width={NW - 8} height={NH - 8} fill="none" stroke={c.k} strokeWidth=".8" />
      <path d={ell(25, 29, 16.4, 21.6)} fill={c.p} stroke={c.k} strokeWidth=".5" />
      <path d={ell(25, 29, 11.4, 15.4)} fill={c.p} stroke={c.k} strokeWidth=".45" />
      {c.hatch(ell(25, 29, 11.4, 15.4), { angle: 90, gap: 0.62, sw: 0.16, box: [13, 13, 37, 45] })}
      {c.arcText('LONTANO', 'M11.4 29 A13.6 18.4 0 0 1 38.6 29', 3.8, { weight: 800, ls: 1 })}
      {c.arcText(unit, 'M10.2 29 A14.8 20 0 0 0 39.8 29', 3.3, { ls: 1.2 })}
      <g transform={c.k2 !== c.k ? 'translate(.3 -.2)' : undefined}>
        {n2.text(value, 25, 29 + s * 0.35, s, { font: 'didone', weight: 800, fill: c.p })}
        <text x="25" y={29 + s * 0.35} textAnchor="middle" fill={n2.k} stroke={c.p} strokeWidth=".5" paintOrder="stroke" style={{ fontFamily: `'Playfair Display', Didot, Georgia, serif`, fontSize: s, fontWeight: 800 }}>{value}</text>
      </g>
      {[[8.6, 8.6], [41.4, 8.6], [8.6, 51.4], [41.4, 51.4]].map(([x, y], i) => (
        <g key={i}><circle cx={x} cy={y} r="3.6" fill={c.p} stroke={c.k} strokeWidth=".35" />{c.text(value, x, y + (value.length > 2 ? 0.9 : 1.2), value.length > 2 ? 2.4 : 3.3, { font: 'didone', weight: 800 })}</g>
      ))}
    </g>
  )
}

// ---------- service labels ----------
/** Postage due: the numeral alone, large, in an upright oval. */
function due(c: Ctx): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const s = numSize(value, 21)
  const n2 = c.inked(c.k2)
  return (
    <g>
      {c.hatch(rect(4, 4, NW - 8, NH - 8), { angle: 90, gap: 0.6, sw: 0.2 })}
      <rect x="4" y="4" width={NW - 8} height={NH - 8} fill="none" stroke={c.k} strokeWidth=".8" />
      <rect x="6" y="6" width="38" height="6.4" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.text('SEGNATASSE', 25, 10.9, 4, { weight: 800, fit: 33 })}
      <path d={ell(25, 30.2, 14.8, 16)} fill={c.p} stroke={c.k} strokeWidth=".5" />
      {c.fine(rosette(25, 30.2, 13.2, 0.9, 30, 2, 14.4), 0.18)}
      <path d={ell(25, 30.2, 11.4, 12.6)} fill="none" stroke={c.k} strokeWidth=".3" />
      <g transform={c.k2 !== c.k ? 'translate(.35 -.3)' : undefined}>{n2.text(value, 25, 30.2 + s * 0.36, s, { font: 'didone', weight: 800 })}</g>
      {[[8, 16.4], [42, 16.4], [8, 44], [42, 44]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 2} l2 2 l-2 2 l-2 -2 Z`} fill={c.p} stroke={c.k} strokeWidth=".25" />)}
      <rect x="6" y="47.6" width="38" height="6.4" fill={c.k} />
      {c.text(unit + ' DA PAGARE', 25, 52.2, 3.3, { fill: c.p, fit: 33 })}
    </g>
  )
}

function express(c: Ctx): ReactNode {
  const { value } = c.def
  const w = 78, h = 46
  return (
    <g>
      {c.hatch(rect(4, 4, w - 8, h - 8), { angle: 0, gap: 0.6, sw: 0.2 })}
      <rect x="4" y="4" width={w - 8} height={h - 8} fill="none" stroke={c.k} strokeWidth=".8" />
      <rect x="6" y="6" width="66" height="5.2" fill={c.k} />
      {c.text('POSTE  ·  LONTANO', 39, 10.1, 3.7, { weight: 800, fill: c.p, fit: 44 })}
      <rect x="6" y="12.2" width="66" height="19.6" fill={c.p} stroke={c.k} strokeWidth=".35" />
      {/* an arrow in flight, with speed lines */}
      {c.line('M9 15.4 H30 M9 28.6 H24 M54 15.4 H69 M48 28.6 H69', 0.22)}
      {c.text('ESPRESSO', 39, 25.4, 9.4, { font: 'didone', weight: 800, italic: true, fit: 56 })}
      {c.line('M8.6 22 H68', 0.3, c.p)}
      <g>
        {[[6, 33], [61.4, 33]].map(([x, y], i) => (
          <g key={i}><rect x={x} y={y} width="10.6" height="7" fill={c.k} />{c.text(value, x + 5.3, y + 5.4, 5.2, { font: 'didone', weight: 800, fill: c.p })}</g>
        ))}
        <rect x="17.6" y="33" width="42.8" height="7" fill={c.p} stroke={c.k} strokeWidth=".4" />
        {c.line('M19 36.5 H24.6 M53.4 36.5 H59', 0.3)}
        <path d="M25.6 36.5 l-2.6 -1.4 v2.8 Z M60 36.5 l-2.6 -1.4 v2.8 Z" fill={c.k} />
        {c.text('URGENTE', 39, 38, 3.6, { ls: 1.2 })}
      </g>
    </g>
  )
}

/** Registration label: typographed in two colours, torn from a rouletted roll. */
function registered(c: Ctx): ReactNode {
  const w = 74, h = 34
  const n2 = c.inked(c.k2)
  return (
    <g>
      <rect x="3.4" y="3.4" width={w - 6.8} height={h - 6.8} fill="none" stroke={c.k} strokeWidth="1" />
      <rect x="5" y="5" width={w - 10} height={h - 10} fill="none" stroke={c.k} strokeWidth=".25" />
      <rect x="6.6" y="6.6" width="19" height="20.8" fill={c.k} />
      {c.text('R', 16.1, 24, 20, { font: 'didone', weight: 800, fill: c.p })}
      {c.text('LONTANO', 47.6, 13.2, 5.6, { font: 'sans', weight: 600, ls: 1.4 })}
      {c.line('M28 15.4 H67.4', 0.4)}
      {c.text('RACCOMANDATA', 47.6, 19.4, 3, { font: 'sans', weight: 400, ls: 1 })}
      <g transform="translate(.2 .3) rotate(-1.2 47 25)">{n2.text('N° ' + c.def.value, 47.6, 26.6, 6, { font: 'type' })}</g>
    </g>
  )
}

/** Airmail etiquette. */
function airmail(c: Ctx): ReactNode {
  const w = 74, h = 32
  return (
    <g>
      <rect x="3.2" y="3.2" width={w - 6.4} height={h - 6.4} fill={c.k} />
      {c.line(`M4.6 4.6 H${w - 4.6} V${h - 4.6} H4.6 Z`, 0.3, c.p)}
      {c.text('PER VIA AEREA', 37, 16.2, 7.4, { font: 'sans', weight: 600, fill: c.p, fit: 56 })}
      {c.line('M9 19 H26 M48 19 H65', 0.3, c.p)}
      {/* a pair of wings */}
      <path d="M37 18 C34 16.4 31 17 28.4 19.6 C31 19.4 33 19.8 34.6 20.6 C32.6 20.6 31 21 29.8 22 C32.6 22.4 35 21.6 37 20 C39 21.6 41.4 22.4 44.2 22 C43 21 41.4 20.6 39.4 20.6 C41 19.8 43 19.4 45.6 19.6 C43 17 40 16.4 37 18 Z" fill={c.p} />
      {c.text('PAR AVION  ·  LONTANO', 37, 26.6, 3.3, { font: 'sans', weight: 400, fill: c.p, ls: 1.1 })}
    </g>
  )
}

function telegraph(c: Ctx): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  return (
    <g>
      {c.hatch(rect(4, 4, NW - 8, NH - 8), { angle: 45, gap: 0.7, sw: 0.2, cross: true })}
      <rect x="4" y="4" width={NW - 8} height={NH - 8} fill="none" stroke={c.k} strokeWidth=".8" />
      <rect x="6" y="6" width="38" height="6" fill={c.k} />
      {c.text('TELEGRAFI', 25, 10.7, 4.1, { weight: 800, fill: c.p, fit: 31 })}
      {c.window(6.6, 13.2, 36.8, 32.6, (
        <g>
          <rect width="36.8" height="32.6" fill={c.p} />
          {sky(c, 36.8, 32.6, { top: 0.8, bottom: 1.8 })}
          {/* wires sagging between poles */}
          {c.line('M-1 8.6 Q9 12.6 18.4 8.2 Q28 12.6 38 8.6 M-1 12 Q9 16 18.4 11.6 Q28 16 38 12 M-1 15.4 Q9 19.4 18.4 15 Q28 19.4 38 15.4', 0.25)}
          {/* the pole */}
          <path d="M17.4 4 h2 l.6 29 h-3.2 Z" fill={c.k} />
          <path d="M9 7.4 h18.8 v1.5 h-18.8 Z M10.6 10.8 h15.6 v1.5 h-15.6 Z M12 14.2 h12.8 v1.5 h-12.8 Z" fill={c.k} />
          {[[9.8, 7.4], [13.4, 7.4], [23.4, 7.4], [27, 7.4], [11.4, 10.8], [25.4, 10.8], [12.8, 14.2], [24, 14.2]].map(([x, y], i) => <path key={i} d={`M${x - 0.9} ${y} v-1.6 a.9 .9 0 0 1 1.8 0 v1.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />)}
          {/* sparks */}
          <path d="M5 20 l3.6 -1 l-1.6 3 l3.4 -.8 l-5 6.4 l1.4 -4 l-3.2 .8 Z M30 19.4 l3.6 -1 l-1.6 3 l3.4 -.8 l-5 6.4 l1.4 -4 l-3.2 .8 Z" fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
          {birds(c, [[7, 5.6, 0.6], [30.6, 5, 0.6]])}
          {c.hatch('M-1 33 V30.6 Q18 28 38 30.6 V33 Z', { angle: 20, gap: 0.5, sw: 0.2, base: 0.2 })}
        </g>
      ))}
      <rect x="6.6" y="13.2" width="36.8" height="32.6" fill="none" stroke={c.k} strokeWidth=".5" />
      <rect x="6" y="47.4" width="8" height="6.6" fill={c.p} stroke={c.k} strokeWidth=".4" /><rect x="36" y="47.4" width="8" height="6.6" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.text(value, 10, 52.6, value.length > 1 ? 4.6 : 5.4, { font: 'didone', weight: 800 })}{c.text(value, 40, 52.6, value.length > 1 ? 4.6 : 5.4, { font: 'didone', weight: 800 })}
      <rect x="15" y="47.4" width="20" height="6.6" fill={c.k} />
      {c.text(unit, 25, 52, 3.5, { fill: c.p, ls: 0.8 })}
    </g>
  )
}

// ---------- commemorative pictures (57 x 31.6) ----------
const jubilee = (c: Ctx, W: number, H: number): ReactNode => {
  const sprig = (flip: boolean) => (
    <g transform={flip ? `translate(${W} 0) scale(-1 1)` : undefined}>
      {c.line('M24 28.6 C14 28 7 21 6.4 10', 0.5)}
      {[[21, 28.2, 200], [17.6, 26.8, 216], [14.2, 24.6, 232], [11.4, 21.8, 246], [9, 18.4, 258], [7.4, 14.6, 268], [6.6, 11, 278], [19, 27, 130], [15.6, 25.2, 146], [12.4, 22.6, 160], [10, 19.6, 172], [8.2, 16, 184]].map(([x, y, a], i) => (
        <path key={i} d="M0 0 C1.2 -1.5 3.6 -1.6 5 -0.2 C3.6 1.1 1.2 1.2 0 0 Z" fill={c.p} stroke={c.k} strokeWidth=".3" strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${a})`} />
      ))}
    </g>
  )
  return (
    <g>
      {c.hatch(rect(0, 0, W, H), { angle: 0, gap: 0.8, sw: 0.17 })}
      {c.fine(rays(W / 2, 15, 9, 40, 48), 0.16)}
      <circle cx={W / 2} cy="15" r="11.6" fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.fine(spiro(W / 2, 15, 11, 18, 0.16), 0.18)}
      {sprig(false)}{sprig(true)}
      {horn(c, W / 2 - 0.6, 14.6, 0.92)}
      <polygon points={starPoints(W / 2, 3.2, 2, 0.8)} fill={c.k} />
      <path d={`M${W / 2 - 4} 27.6 h8 l1.6 1.6 l-1.6 1.6 h-8 l-1.6 -1.6 Z`} fill={c.k} />
    </g>
  )
}

const exposition = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 5
  const flag = (x: number, y: number, k = 1) => <g key={x}>{c.line(`M${x} ${y} v-5`, 0.3)}<path d={`M${x} ${y - 5} q${1.6 * k} -1 ${3.2 * k} 0 v2 q${-1.6 * k} -1 ${-3.2 * k} 0 Z`} fill={c.k} /></g>
  const wing = `M4 ${g} V${g - 9} H22 V${g} Z M35 ${g} V${g - 9} H53 V${g} Z`
  return (
    <g>
      {sky(c, W, g, { top: 0.8, bottom: 1.8 })}
      {cloud(c, 2, 8, 12)}{cloud(c, 44, 6.6, 11, true)}
      {/* glass hall wings */}
      <path d={wing} fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.hatch(wing, { angle: 90, gap: 0.5, sw: 0.14 })}
      {[6, 9.2, 12.4, 15.6, 18.8, 37, 40.2, 43.4, 46.6, 49.8].map(x => <path key={x} d={`M${x} ${g} v-5.4 a1.1 1.1 0 0 1 2.2 0 V${g} Z`} fill={c.k} />)}
      <path d={`M3.4 ${g - 9} h19 v-1.2 h-19 Z M34.6 ${g - 9} h19 v-1.2 h-19 Z`} fill={c.k} />
      {/* central pavilion and dome */}
      <path d={`M21 ${g} V${g - 12} H36 V${g} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.hatch(`M29 ${g} V${g - 12} H36 V${g} Z`, { angle: 0, gap: 0.5, sw: 0.16 })}
      <path d={`M25.6 ${g} v-6 a2.9 2.9 0 0 1 5.8 0 v6 Z`} fill={c.k} />
      <path d={`M20.4 ${g - 12} h16.2 v-1.4 h-16.2 Z`} fill={c.k} />
      <path d={`M22 ${g - 13.4} C22 ${g - 21} 35 ${g - 21} 35 ${g - 13.4} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.hatch(`M28.5 ${g - 19.2} C33 ${g - 19} 35 ${g - 16} 35 ${g - 13.4} H30 C30 ${g - 16} 29.6 ${g - 18} 28.5 ${g - 19.2} Z`, { angle: 70, gap: 0.42, sw: 0.17 })}
      {c.line(`M25 ${g - 13.4} C25 ${g - 17} 26.6 ${g - 18.6} 28.5 ${g - 19.2} M32 ${g - 13.4} C32 ${g - 17} 30.4 ${g - 18.6} 28.5 ${g - 19.2}`, 0.2)}
      <path d={`M27.6 ${g - 19} h1.8 v-2 h-1.8 Z`} fill={c.k} />
      {flag(28.5, g - 21, 1)}{flag(5, g - 10.2)}{flag(21.4, g - 10.2, -1)}{flag(35.6, g - 10.2)}{flag(52, g - 10.2, -1)}
      {/* forecourt and strollers */}
      {c.hatch(`M0 ${g} H${W} V${H} H0 Z`, { angle: 0, gap: 0.6, sw: 0.2, base: 0.12 })}
      {c.line(`M0 ${g} H${W}`, 0.4)}
      {[[10, 0], [14, 0.6], [40, 0.4], [46, 0], [31, 0.8]].map(([x, d], i) => <path key={i} d={`M${x} ${H - 1 + d} l.5 -2.6 a.6 .6 0 1 1 .8 0 l.5 2.6 Z`} fill={c.k} />)}
    </g>
  )
}

const railway = (c: Ctx, W: number, H: number): ReactNode => {
  const cx = 30, g = H - 3
  return (
    <g>
      {sky(c, W, 14)}
      {/* mountain face */}
      {c.hatch(`M0 ${H} V12 L9 4 L16 9 L27 1 L40 8 L48 3 L${W} 9 V${H} Z`, { angle: 62, gap: 0.55, sw: 0.18, cross: 118 })}
      {c.line(`M0 12 L9 4 L16 9 L27 1 L40 8 L48 3 L${W} 9`, 0.35)}
      <path d="M27 1 L23.6 3.6 L26 3.6 L27.4 5.4 L29.4 3.4 L31.6 3.6 Z M9 4 L6.6 6.2 L9.4 6 L11.6 6.2 Z M48 3 L45.6 5.6 L48.6 5 L51 5.6 Z" fill={c.p} stroke={c.k} strokeWidth=".2" />
      {/* portal */}
      <path d={`M${cx - 15} ${g} V12 Q${cx} 5 ${cx + 15} 12 V${g} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.hatch(`M${cx - 15} ${g} V12 Q${cx} 5 ${cx + 15} 12 V${g} Z`, { angle: 0, gap: 1.5, sw: 0.18 })}
      {c.line(rays(cx, 19, 10.4, 14, 13, Math.PI, undefined).split('M').filter((_, i) => i > 0 && i < 8).map(s => 'M' + s).join(''), 0.2)}
      <path d={`M${cx - 10} ${g} V19 A10 10 0 0 1 ${cx + 10} 19 V${g} Z`} fill={c.k} />
      {/* the engine coming out */}
      <circle cx={cx} cy="20.6" r="6.4" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.hatch(`M${cx} 14.2 A6.4 6.4 0 0 1 ${cx} 27 A9 9 0 0 0 ${cx} 14.2 Z`, { angle: 90, gap: 0.42, sw: 0.17 })}
      <circle cx={cx} cy="20.6" r="4.6" fill="none" stroke={c.k} strokeWidth=".25" />
      <circle cx={cx} cy="20.6" r="1" fill={c.k} />
      {c.line(`M${cx} 20.6 l2.6 -2.6`, 0.35)}
      <path d={`M${cx - 2} 14.6 v-3.6 h-1 v-1.2 h6 v1.2 h-1 v3.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      <circle cx={cx} cy="12.6" r="1.1" fill={c.k} />
      <path d={`M${cx - 7.4} 26 h14.8 v2.2 h-14.8 Z`} fill={c.k} />
      <circle cx={cx - 5.4} cy="24.6" r="1.2" fill={c.p} stroke={c.k} strokeWidth=".3" /><circle cx={cx + 5.4} cy="24.6" r="1.2" fill={c.p} stroke={c.k} strokeWidth=".3" />
      <path d={`M${cx - 6} 28.2 L${cx - 9} ${H} H${cx + 9} L${cx + 6} 28.2 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      {c.line(`M${cx - 4} 28.2 L${cx - 6} ${H} M${cx - 2} 28.2 L${cx - 3} ${H} M${cx} 28.2 V${H} M${cx + 2} 28.2 L${cx + 3} ${H} M${cx + 4} 28.2 L${cx + 6} ${H}`, 0.2)}
      {/* steam */}
      <path d={`M${cx - 1} 9.6 C${cx - 5} 8.6 ${cx - 5} 4.6 ${cx - 1} 4.6 C${cx} 1.6 ${cx + 6} 2 ${cx + 6} 5.4 C${cx + 9.6} 5 ${cx + 10} 9 ${cx + 6.6} 9.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      {c.line(`M${cx - 1} 7.6 h6 M${cx} 6 h4`, 0.2)}
      {/* rails and ballast */}
      {c.hatch(`M0 ${g} H${W} V${H} H0 Z`, { angle: 0, gap: 0.5, sw: 0.2, base: 0.15 })}
      {pine(c, 4, g, 10)}{pine(c, 8.6, g, 7)}{pine(c, 51, g, 9)}{pine(c, 54.6, g, 6.4)}
    </g>
  )
}

const cable = (c: Ctx, W: number, H: number): ReactNode => {
  const wl = 11.6
  return (
    <g>
      {sky(c, W, wl, { top: 0.7, bottom: 1.4 })}
      {cloud(c, 3, 5.6, 10)}
      {/* cable ship */}
      <path d={`M14 ${wl - 2.6} H40 L43.6 ${wl - 3.6} L41 ${wl + 0.6} H16.4 Z`} fill={c.k} />
      <path d={`M22 ${wl - 2.6} v-2 h10 v2 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      <path d={`M26 ${wl - 4.6} v-3.4 h2.2 v3.4 Z`} fill={c.k} />
      <path d={`M27 ${wl - 8} C29 ${wl - 10.4} 33 ${wl - 9.4} 36 ${wl - 10.6} C34 ${wl - 8.6} 31 ${wl - 8.6} 28.2 ${wl - 7.6} Z`} fill={c.p} stroke={c.k} strokeWidth=".25" />
      {c.line(`M19 ${wl - 2.6} v-6.4 M36.6 ${wl - 2.6} v-6.4 M19 ${wl - 9} L14.4 ${wl - 2.8} M36.6 ${wl - 9} L41.6 ${wl - 3.2}`, 0.25)}
      <circle cx="15" cy={wl - 3} r="1.3" fill={c.p} stroke={c.k} strokeWidth=".3" />
      {/* the deep */}
      <rect x="0" y={wl} width={W} height={H - wl} fill={c.tint(0.16)} />
      {c.hatch(rect(0, wl, W, H - wl), { angle: 0, gap: [1.3, 0.42], sw: 0.2, wave: [0.25, 5], box: [-2, wl, W + 2, H] })}
      {/* seabed */}
      <path d={`M0 ${H} V${H - 4} C6 ${H - 7} 10 ${H - 3} 16 ${H - 4.6} C22 ${H - 9} 28 ${H - 3} 34 ${H - 4} C42 ${H - 8} 48 ${H - 3.4} ${W} ${H - 6} V${H} Z`} fill={c.k} />
      {/* the cable paying out */}
      <path d={`M14.6 ${wl - 2} C8 ${wl + 8} 5 ${H - 9} 9 ${H - 5.4} C14 ${H - 3} 16 ${H - 6.6} 22 ${H - 6.8} C30 ${H - 4.6} 40 ${H - 5.6} ${W} ${H - 7}`} fill="none" stroke={c.p} strokeWidth="1.1" />
      <path d={`M14.6 ${wl - 2} C8 ${wl + 8} 5 ${H - 9} 9 ${H - 5.4} C14 ${H - 3} 16 ${H - 6.6} 22 ${H - 6.8} C30 ${H - 4.6} 40 ${H - 5.6} ${W} ${H - 7}`} fill="none" stroke={c.k} strokeWidth=".45" strokeDasharray="1 .5" />
      {/* fish and weed */}
      {[[30, 17, 1], [38, 20.6, 0.8], [46, 16, 0.9], [24, 22, 0.7]].map(([x, y, s], i) => <path key={i} d={`M${x} ${y} c${1.4 * s} ${-1.4 * s} ${3.6 * s} ${-1.4 * s} ${5 * s} 0 l${1.6 * s} ${-1 * s} v${2 * s} l${-1.6 * s} ${-1 * s} c${-1.4 * s} ${1.4 * s} ${-3.6 * s} ${1.4 * s} ${-5 * s} 0 Z`} fill={c.p} stroke={c.k} strokeWidth=".25" />)}
      {c.line(`M46 ${H - 4} c-1 -3 1 -4 0 -7 M49 ${H - 4.6} c1 -2 -1 -3.4 0 -5.4 M4 ${H - 5} c1 -2 -1 -3 0 -5`, 0.4, c.p)}
    </g>
  )
}

const flight = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 6
  return (
    <g>
      {sky(c, W, g, { top: 0.8, bottom: 2 })}
      {cloud(c, 1, 9, 13)}{cloud(c, 40, 20, 12, true)}{cloud(c, 44, 6, 9)}
      {/* monoplane, three-quarter view */}
      <g transform="translate(27 11.6) rotate(-7)">
        <path d="M-17 -1.4 L17 -2.6 L17.6 -0.6 L-16.6 1.2 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
        {c.hatch('M-17 -1.4 L17 -2.6 L17.6 -0.6 L-16.6 1.2 Z', { angle: 86, gap: 0.9, sw: 0.16, box: [-18, -3, 18, 2] })}
        <path d="M-3 -0.4 C-2 2.4 2 3.4 5 2.6 L14 5 L14.4 6 L4 5.2 C0 5.4 -3 4 -4 0.4 Z" fill={c.k} />
        <path d="M11.6 3.4 l4.6 -2 l.6 1.2 l-3 2.8 Z" fill={c.p} stroke={c.k} strokeWidth=".3" />
        <circle cx="-3.6" cy="1.6" r="3.4" fill="none" stroke={c.k} strokeWidth=".2" strokeDasharray=".8 .6" />
        {c.line('M-3.6 -1.8 V5 M-1.6 4.6 l-1 3 M1.6 5 l1 2.6 M-3.8 7.8 H4', 0.3)}
        <circle cx="-2.8" cy="7.9" r="1.1" fill={c.p} stroke={c.k} strokeWidth=".3" /><circle cx="3" cy="7.9" r="1.1" fill={c.p} stroke={c.k} strokeWidth=".3" />
        <circle cx="1" cy="1.2" r=".8" fill={c.p} />
        {c.line('M-12 -1 L0 4 M12 -2 L3 4', 0.14)}
      </g>
      {/* the town below */}
      <path d={`M0 ${g} v-3 h4 v-2 h3 v2 h3 v-4 l2 -2 l2 2 v4 h5 v-9 l1.6 -3 l1.6 3 v9 h4 v-3 h6 v3 h3 v-5 a3 3 0 0 1 6 0 v5 h4 v-2.6 h5 v2.6 h3 V${H} H0 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      {c.hatch(`M0 ${g} v-3 h4 v-2 h3 v2 h3 v-4 l2 -2 l2 2 v4 h5 v-9 l1.6 -3 l1.6 3 v9 h4 v-3 h6 v3 h3 v-5 a3 3 0 0 1 6 0 v5 h4 v-2.6 h5 v2.6 h3 V${H} H0 Z`, { angle: 90, gap: 0.6, sw: 0.18, base: 0.12 })}
      {birds(c, [[49, 13, 0.7], [52, 15.4, 0.5]])}
    </g>
  )
}

// ---------- triangles ----------
const TW = 80, TH = 70
function triPts(m: number): Pt[] {
  const leg = Math.hypot(TW / 2, TH), iy = (2 * leg * TH) / (TW + 2 * leg), r = TH - iy, k = (r - m) / r
  return ([[TW / 2, 0], [TW, TH], [0, TH]] as Pt[]).map(([x, y]) => [TW / 2 + (x - TW / 2) * k, iy + (y - iy) * k])
}

interface TriOpts { left: string; right: string; solid?: boolean }

function triangle(c: Ctx, picture: (c: Ctx, W: number, H: number) => ReactNode, o: TriOpts): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const outer = triPts(3.8), inner = triPts(10.2), legB = triPts(9), baseB = triPts(5.2)
  const ox = inner[2][0], oy = inner[0][1], W = inner[1][0] - inner[2][0], H = inner[1][1] - inner[0][1]
  const fg = o.solid ? c.p : c.k
  return (
    <g>
      {o.solid ? <path d={poly(outer)} fill={c.k} /> : <path d={poly(outer)} fill={c.p} />}
      {!o.solid && c.hatch(poly(outer), { angle: 0, gap: 0.62, sw: 0.18 })}
      {!o.solid && <path d={poly(triPts(4.9)) + poly(triPts(9.6))} fill={c.p} fillRule="evenodd" />}
      <path d={poly(outer)} fill="none" stroke={c.k} strokeWidth=".8" strokeLinejoin="round" />
      {c.arcText(o.left, seg(legB[2], legB[0]), 4, { weight: 800, ls: 1.2, fill: fg })}
      {c.arcText(o.right, seg(legB[0], legB[1]), 4, { weight: 800, ls: 1.2, fill: fg })}
      {c.arcText(`${value}  ·  ${unit}  ·  ${value}`, seg(baseB[2], baseB[1]), 4, { weight: 800, ls: 1.2, fill: fg })}
      <path d={poly(inner)} fill={c.p} />
      {c.window(ox, oy, W, H, picture(c, W, H), poly(inner.map(([x, y]) => [x - ox, y - oy] as Pt)))}
      <path d={poly(inner)} fill="none" stroke={c.k} strokeWidth=".5" strokeLinejoin="round" />
    </g>
  )
}

const triDove = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {c.hatch(rect(0, 0, W, H), { angle: 0, gap: 0.8, sw: 0.17 })}
    {c.fine(rays(W / 2, H * 0.62, 8, 50, 40), 0.15)}
    {cloud(c, 5, H - 1.6, 13)}{cloud(c, W - 6, H - 1, 13, true)}
    {dove(c, W / 2 - 1.6, H * 0.66, 0.86)}
  </g>
)

const triShip = (c: Ctx, W: number, H: number): ReactNode => {
  const wl = H - 7, cx = W / 2
  return (
    <g>
      {sky(c, W, wl, { top: 0.8, bottom: 1.8 })}
      <path d={`M${cx + 9} ${wl} a4 4 0 0 1 8 0 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      {sea(c, W, wl, H)}
      {/* lateen-rigged boat */}
      {c.line(`M${cx - 1} ${wl - 1} V${wl - 22} M${cx - 9} ${wl - 16} L${cx + 6} ${wl - 23}`, 0.4)}
      <path d={`M${cx - 9} ${wl - 16} L${cx + 6} ${wl - 23} C${cx + 5} ${wl - 14} ${cx + 3} ${wl - 7} ${cx - 0.4} ${wl - 3.6} Z`} fill={c.p} stroke={c.k} strokeWidth=".38" strokeLinejoin="round" />
      {c.hatch(`M${cx + 6} ${wl - 23} C${cx + 5} ${wl - 14} ${cx + 3} ${wl - 7} ${cx - 0.4} ${wl - 3.6} L${cx + 1} ${wl - 16} Z`, { angle: 70, gap: 0.5, sw: 0.17 })}
      <path d={`M${cx - 2} ${wl - 19} L${cx - 10} ${wl - 3.4} H${cx - 2} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
      <path d={`M${cx - 12} ${wl - 2.6} H${cx + 10} L${cx + 7} ${wl + 1.4} H${cx - 9} Z`} fill={c.k} />
      {c.line(`M${cx - 9} ${wl + 3} q4 -1.2 8 0 M${cx + 1} ${wl + 4} q3 -1 6 0`, 0.3, c.p)}
      {birds(c, [[cx - 12, wl - 9, 0.6], [cx + 13, wl - 12, 0.6]])}
    </g>
  )
}

const triPeak = (c: Ctx, W: number, H: number): ReactNode => {
  const cx = W / 2, g = H - 4
  return (
    <g>
      {sky(c, W, g, { top: 0.7, bottom: 1.6 })}
      <path d={`M${cx - 20} ${g} L${cx - 9} ${g - 15} L${cx - 4} ${g - 10} L${cx} ${g - 27} L${cx + 6} ${g - 13} L${cx + 11} ${g - 18} L${cx + 21} ${g} Z`} fill={c.p} />
      {c.hatch(`M${cx} ${g - 27} L${cx + 6} ${g - 13} L${cx + 11} ${g - 18} L${cx + 21} ${g} H${cx + 1} L${cx + 2.6} ${g - 9} L${cx - 1} ${g - 16} Z M${cx - 9} ${g - 15} L${cx - 4} ${g - 10} L${cx - 7} ${g} H${cx - 12} L${cx - 8} ${g - 8} Z`, { angle: 62, gap: 0.5, sw: 0.18, cross: 118 })}
      {c.line(`M${cx - 20} ${g} L${cx - 9} ${g - 15} L${cx - 4} ${g - 10} L${cx} ${g - 27} L${cx + 6} ${g - 13} L${cx + 11} ${g - 18} L${cx + 21} ${g}`, 0.4)}
      <path d={`M${cx} ${g - 27} L${cx - 2.4} ${g - 17} L${cx - 0.4} ${g - 19} L${cx + 1.4} ${g - 16.4} L${cx + 2.4} ${g - 19.4} L${cx + 4} ${g - 17.6} Z`} fill={c.p} stroke={c.k} strokeWidth=".25" strokeLinejoin="round" />
      {pine(c, cx - 14, g, 7)}{pine(c, cx - 10.6, g, 5)}{pine(c, cx + 14, g, 6.4)}
      {c.hatch(`M0 ${g} H${W} V${H} H0 Z`, { angle: 0, gap: 0.5, sw: 0.2, base: 0.14 })}
    </g>
  )
}

// ---------- diamonds ----------
const DW = 76
function diaPts(m: number): Pt[] {
  const h = DW / 2, r = h / Math.SQRT2, k = (r - m) / r
  return ([[h, 0], [DW, h], [h, DW], [0, h]] as Pt[]).map(([x, y]) => [h + (x - h) * k, h + (y - h) * k])
}

function diamond(c: Ctx, picture: (c: Ctx, W: number, H: number) => ReactNode, o: { solid?: boolean; top?: [string, string] } = {}): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const [tl, tr] = o.top ?? ['LONTANO', 'POSTE']
  const outer = diaPts(3.6), inner = diaPts(9.8), up = diaPts(8.7), dn = diaPts(5)
  const ox = inner[3][0], oy = inner[0][1], W = inner[1][0] - inner[3][0]
  const fg = o.solid ? c.p : c.k
  return (
    <g>
      <path d={poly(outer)} fill={o.solid ? c.k : c.p} />
      {!o.solid && c.hatch(poly(outer), { angle: 0, gap: 0.62, sw: 0.18 })}
      {!o.solid && <path d={poly(diaPts(4.6)) + poly(diaPts(9.3))} fill={c.p} fillRule="evenodd" />}
      <path d={poly(outer)} fill="none" stroke={c.k} strokeWidth=".8" strokeLinejoin="round" />
      {c.arcText(tl, seg(up[3], up[0]), 3.9, { weight: 800, ls: 1.2, fill: fg })}
      {c.arcText(tr, seg(up[0], up[1]), 3.9, { weight: 800, ls: 1.2, fill: fg })}
      {c.arcText(`${value} ${unit}`, seg(dn[3], dn[2]), 3.9, { weight: 800, ls: 1.2, fill: fg })}
      {c.arcText(`${unit} ${value}`, seg(dn[2], dn[1]), 3.9, { weight: 800, ls: 1.2, fill: fg })}
      <path d={poly(inner)} fill={c.p} />
      {c.window(ox, oy, W, W, picture(c, W, W), poly(inner.map(([x, y]) => [x - ox, y - oy] as Pt)))}
      <path d={poly(inner)} fill="none" stroke={c.k} strokeWidth=".5" strokeLinejoin="round" />
    </g>
  )
}

const diaStar = (c: Ctx, W: number, H: number): ReactNode => {
  const cx = W / 2, cy = H / 2
  return (
    <g>
      {night(c, W, H, [[cx - 10, cy - 6, 0.4], [cx + 9, cy - 9, 0.35], [cx + 12, cy + 5, 0.4], [cx - 8, cy + 11, 0.35], [cx - 14, cy + 2, 0.3], [cx + 3, cy + 15, 0.3], [cx - 3, cy - 15, 0.3], [cx + 15, cy - 2, 0.3]])}
      {c.line(rays(cx, cy, 9, 15, 32), 0.16, c.p, 0.6)}
      <circle cx={cx} cy={cy} r="12.6" fill="none" stroke={c.p} strokeWidth=".25" />
      <polygon points={starPoints(cx, cy, 9, 2.6, 4, -45)} fill={c.tint(0.45)} />
      <polygon points={starPoints(cx, cy, 13.4, 3, 4, -90)} fill={c.p} />
      {c.hatch(`M${cx} ${cy - 13.4} L${cx + 2.1} ${cy - 2.1} L${cx} ${cy} Z M${cx + 13.4} ${cy} L${cx + 2.1} ${cy + 2.1} L${cx} ${cy} Z M${cx} ${cy + 13.4} L${cx - 2.1} ${cy + 2.1} L${cx} ${cy} Z M${cx - 13.4} ${cy} L${cx - 2.1} ${cy - 2.1} L${cx} ${cy} Z`, { angle: 45, gap: 0.42, sw: 0.18, base: 0.2, box: [cx - 14, cy - 14, cx + 14, cy + 14] })}
      <circle cx={cx} cy={cy} r="1.3" fill={c.k} stroke={c.p} strokeWidth=".3" />
    </g>
  )
}

const diaHorn = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {c.hatch(rect(0, 0, W, H), { angle: 0, gap: 0.8, sw: 0.17 })}
    {c.fine(spiro(W / 2, H / 2, 15.6, 16, 0.14), 0.18)}
    <circle cx={W / 2} cy={H / 2} r="12.4" fill={c.p} stroke={c.k} strokeWidth=".3" />
    {horn(c, W / 2 - 0.4, H / 2 - 0.6, 0.78)}
  </g>
)

const diaLetter = (c: Ctx, W: number, H: number): ReactNode => {
  const cx = W / 2, cy = H / 2
  return (
    <g>
      {c.hatch(rect(0, 0, W, H), { angle: 45, gap: 0.8, sw: 0.17, cross: true })}
      <g transform={`rotate(-8 ${cx} ${cy})`}>
        <rect x={cx - 12} y={cy - 8} width="24" height="16" fill={c.p} stroke={c.k} strokeWidth=".45" />
        {c.line(`M${cx - 12} ${cy - 8} L${cx} ${cy + 1.6} L${cx + 12} ${cy - 8} M${cx - 12} ${cy + 8} L${cx - 3.4} ${cy - 1} M${cx + 12} ${cy + 8} L${cx + 3.4} ${cy - 1}`, 0.3)}
        {c.hatch(`M${cx - 12} ${cy + 8} L${cx - 3.4} ${cy - 1} L${cx} ${cy + 1.6} L${cx + 3.4} ${cy - 1} L${cx + 12} ${cy + 8} Z`, { angle: 0, gap: 0.5, sw: 0.16, box: [cx - 12, cy - 2, cx + 12, cy + 8] })}
        <circle cx={cx} cy={cy + 2} r="2.6" fill={c.k} />
        <polygon points={starPoints(cx, cy + 2, 1.5, 0.6)} fill={c.p} />
      </g>
    </g>
  )
}

// ---------- the first issues: crude, imperforate, on coloured papers ----------
const EW = 54, EH = 64

function earlyFrame(c: Ctx, top: string, bottom: string, left: string, right: string, inner: ReactNode): ReactNode {
  return (
    <g>
      <rect x="5.4" y="5.4" width={EW - 10.8} height={EH - 10.8} fill="none" stroke={c.k} strokeWidth="1.1" />
      <rect x="7.2" y="7.2" width={EW - 14.4} height={EH - 14.4} fill="none" stroke={c.k} strokeWidth=".3" />
      {c.text(top, EW / 2, 12.9, 4.6, { font: 'didone', weight: 800, ls: 0.8, fit: 30 })}
      {c.text(bottom, EW / 2, EH - 9.4, 4.6, { font: 'didone', weight: 800, ls: 0.8, fit: 30 })}
      {c.text(left, 11.6, EH / 2, 3.6, { font: 'didone', weight: 800, ls: 0.8, rotate: -90 })}
      {c.text(right, EW - 11.6, EH / 2, 3.6, { font: 'didone', weight: 800, ls: 0.8, rotate: 90 })}
      {[[10, 11.4], [EW - 10, 11.4], [10, EH - 11], [EW - 10, EH - 11]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 1.9} l1.9 1.9 l-1.9 1.9 l-1.9 -1.9 Z`} fill={c.k} />)}
      {inner}
    </g>
  )
}

function earlyNumeral(c: Ctx): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const cx = EW / 2, cy = EH / 2
  return earlyFrame(c, 'LONTANO', 'POSTE', unit, unit, (
    <g>
      <circle cx={cx} cy={cy} r="13.6" fill={c.k} />
      <circle cx={cx} cy={cy} r="12.2" fill="none" stroke={c.p} strokeWidth=".35" />
      {c.line(rays(cx, cy, 9.6, 11.6, 36), 0.3, c.p)}
      <circle cx={cx} cy={cy} r="9" fill={c.p} />
      {c.text(value, cx, cy + (value.length > 1 ? 4 : 5.4), value.length > 1 ? 11.4 : 15, { font: 'didone', weight: 800 })}
    </g>
  ))
}

function earlyHead(c: Ctx): ReactNode {
  const cx = EW / 2, cy = EH / 2
  const shape = ell(cx, cy, 11.6, 15)
  return earlyFrame(c, 'LONTANO', c.def.value + ' ' + (c.def.unit ?? 'PASSI'), 'POSTE', 'POSTE', (
    <g>
      <path d={shape} fill={c.k} />
      {c.window(cx - 11.6, cy - 15, 23.2, 30, (
        <g transform="translate(-2.6 -1.4) scale(.76)">{head(c, 'laurel', { cameo: true })}</g>
      ), ell(11.6, 15, 11.6, 15))}
      <path d={shape} fill="none" stroke={c.k} strokeWidth=".7" />
      <path d={ell(cx, cy, 13, 16.4)} fill="none" stroke={c.k} strokeWidth=".3" strokeDasharray=".9 .7" />
    </g>
  ))
}

function earlyHorn(c: Ctx): ReactNode {
  const cx = EW / 2, cy = EH / 2
  return earlyFrame(c, 'POSTA', 'LONTANO', c.def.value + ' ' + (c.def.unit ?? 'PASSI'), c.def.value + ' ' + (c.def.unit ?? 'PASSI'), (
    <g>
      <path d={rect(cx - 12, cy - 14.6, 24, 29.2)} fill={c.p} stroke={c.k} strokeWidth=".5" />
      {c.hatch(rect(cx - 12, cy - 14.6, 24, 29.2), { angle: 0, gap: 0.95, sw: 0.26 })}
      {horn(c, cx - 0.6, cy - 1, 0.74)}
    </g>
  ))
}

function earlySun(c: Ctx): ReactNode {
  const cx = EW / 2, cy = EH / 2
  return earlyFrame(c, 'LONTANO', c.def.value + ' ' + (c.def.unit ?? 'PASSI'), 'POSTE', 'FRANCO', (
    <g>
      <circle cx={cx} cy={cy} r="14.2" fill={c.p} stroke={c.k} strokeWidth=".6" />
      {c.window(cx - 17.2, cy - 20, 34.4, 40, <g transform="translate(3.44 4) scale(.8)">{sunFace(c, 34.4, 40)}</g>, ell(17.2, 20, 14.2))}
      <circle cx={cx} cy={cy} r="14.2" fill="none" stroke={c.k} strokeWidth=".6" />
    </g>
  ))
}

export const STAMPS_4: StampDef[] = [
  // numerals
  stamp({ id: 'num1', series: 'numerals', ink: '#5e6428', value: '1', w: NW, h: NH, perf: 4.2, art: numRosette }),
  stamp({ id: 'num2', series: 'numerals', ink: '#7a4a20', value: '2', w: NW, h: NH, perf: 4.2, art: numOval }),
  stamp({ id: 'num5', series: 'numerals', ink: '#23558a', value: '5', w: NW, h: NH, perf: 4.2, art: numTypo }),
  stamp({ id: 'num10', series: 'numerals', ink: '#a3242f', value: '10', w: NW, h: NH, perf: 4.2, art: numRosette }),
  stamp({ id: 'num20', series: 'numerals', ink: '#5a3a82', value: '20', w: NW, h: NH, perf: 4.2, art: numTypo }),
  stamp({ id: 'num50', series: 'numerals', ink: '#b3741a', ink2: '#26221f', value: '50', w: NW, h: NH, perf: 4.2, art: numOval }),
  stamp({ id: 'num100', series: 'numerals', ink: '#2a6248', ink2: '#a3242f', value: '100', w: NW, h: NH, perf: 4.2, toned: true, art: numRosette }),
  // service labels
  stamp({ id: 'due5', series: 'labels', ink: '#2a4a8a', value: '5', w: NW, h: NH, perf: 4.2, art: due }),
  stamp({ id: 'due30', series: 'labels', ink: '#c4742a', ink2: '#8a1f2a', value: '30', w: NW, h: NH, perf: 4.2, art: due }),
  stamp({ id: 'express', series: 'labels', ink: '#b3271f', value: '25', w: 78, h: 46, perf: 4.6, art: express }),
  stamp({ id: 'registered', series: 'labels', ink: '#b3271f', ink2: '#26221f', paper: '#f5f0e2', value: '0427', w: 74, h: 34, perf: 'roulette', art: registered }),
  stamp({ id: 'airmail', series: 'labels', ink: '#2a4f8a', paper: '#f1ead8', value: '0', w: 74, h: 32, perf: 4.1, art: airmail }),
  stamp({ id: 'telegraph', series: 'labels', ink: '#3a5a3a', value: '8', w: NW, h: NH, perf: 4.2, art: telegraph }),
  // commemoratives
  stamp({ id: 'jubilee', series: 'commemoratives', ink: '#7a5a14', value: '50', w: 96, h: 62, perf: 4.8, art: c => commem(c, jubilee, { caption: 'CINQUANTENARIO DELLA POSTA', years: ['1852', '1902'] }) }),
  stamp({ id: 'exposition', series: 'commemoratives', ink: '#5a2a4e', value: '30', w: 96, h: 62, perf: 4.8, art: c => commem(c, exposition, { caption: 'ESPOSIZIONE UNIVERSALE' }) }),
  stamp({ id: 'railway', series: 'commemoratives', ink: '#3a4a2a', value: '75', w: 96, h: 62, perf: 4.8, art: c => commem(c, railway, { caption: 'TRAFORO DEL VALICO', title: 'FERROVIE  ·  LONTANO' }) }),
  stamp({ id: 'cable', series: 'commemoratives', ink: '#1c4a6a', value: '90', unit: 'MIGLIA', w: 96, h: 62, perf: 4.8, art: c => commem(c, cable, { caption: 'IL CAVO SOTTOMARINO' }) }),
  stamp({ id: 'flight', series: 'commemoratives', ink: '#8a3a1c', ink2: '#1f3f7a', value: '5', unit: 'LEGHE', w: 96, h: 62, perf: 4.8, art: c => commem(c, flight, { caption: 'PRIMO VOLO POSTALE', title: 'POSTA AEREA' }) }),
  // shapes
  stamp({ id: 'tri-dove', series: 'shapes', ink: '#2a5a7a', value: '4', w: TW, h: TH, shape: 'triangle', perf: 4.4, art: c => triangle(c, triDove, { left: 'LONTANO', right: 'POSTA ALATA' }) }),
  stamp({ id: 'tri-ship', series: 'shapes', ink: '#a3242f', value: '6', w: TW, h: TH, shape: 'triangle', perf: 4.4, art: c => triangle(c, triShip, { left: 'LONTANO', right: 'VIA DI MARE', solid: true }) }),
  stamp({ id: 'tri-peak', series: 'shapes', ink: '#2c5237', value: '12', w: TW, h: TH, shape: 'triangle', perf: 4.4, art: c => triangle(c, triPeak, { left: 'LONTANO', right: 'ALTA VIA' }) }),
  stamp({ id: 'dia-star', series: 'shapes', ink: '#27305c', value: '7', w: DW, h: DW, shape: 'diamond', perf: 4.5, art: c => diamond(c, diaStar, { solid: true }) }),
  stamp({ id: 'dia-horn', series: 'shapes', ink: '#8a5a14', value: '3', w: DW, h: DW, shape: 'diamond', perf: 4.5, art: c => diamond(c, diaHorn) }),
  stamp({ id: 'dia-letter', series: 'shapes', ink: '#7a1f3a', value: '9', w: DW, h: DW, shape: 'diamond', perf: 4.5, art: c => diamond(c, diaLetter, { top: ['LONTANO', 'LETTERE'] }) }),
  // early issues
  stamp({ id: 'early-numeral', series: 'early', ink: '#1f1f22', paper: '#b9cad4', value: '3', w: EW, h: EH, perf: 'imperf', toned: true, art: earlyNumeral }),
  stamp({ id: 'early-head', series: 'early', ink: '#8a2a1f', paper: '#ead9ae', value: '6', w: EW, h: EH, perf: 'imperf', toned: true, art: earlyHead }),
  stamp({ id: 'early-horn', series: 'early', ink: '#24503a', paper: '#e6e2bf', value: '9', w: EW, h: EH, perf: 'imperf', toned: true, art: earlyHorn }),
  stamp({ id: 'early-sun', series: 'early', ink: '#8a5a12', paper: '#efdfc0', value: '1', unit: 'PASSO', w: EW, h: EH, perf: 'imperf', toned: true, art: earlySun }),
  stamp({ id: 'early-rose', series: 'early', ink: '#2a2a5a', paper: '#e3b9b4', value: '12', w: EW, h: EH, perf: 'imperf', toned: true, art: earlyNumeral }),
]
