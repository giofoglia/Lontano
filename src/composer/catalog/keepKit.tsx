// Shared pieces for the keepsakes: aged paper, torn edges, pressed leaves and petals, lettering.
import type { ReactNode } from 'react'
import { hash, rng } from '../geometry'
import { FONT, installSharedDefs } from './stampKit'
import type { FontKey } from './stampKit'

installSharedDefs()

export type KeepsakeGroup = 'flowers' | 'leaves' | 'feathers' | 'papers' | 'objects'
export const KEEPSAKE_GROUPS: KeepsakeGroup[] = ['flowers', 'leaves', 'feathers', 'papers', 'objects']

export interface KeepsakeDef {
  id: string
  nameKey: string
  kind: 'flower' | 'keepsake'
  group: KeepsakeGroup
  /** artwork in a 100 x 140 box */
  art: ReactNode
}

export const f1 = (n: number) => String(Math.round(n * 10) / 10)
export const seeded = (key: string) => rng(hash('keep' + key))

export interface TOpts { font?: FontKey; fill?: string; fit?: number; anchor?: 'start' | 'middle' | 'end'; ls?: number; rot?: number; weight?: number; italic?: boolean; o?: number }
/** A line of lettering. `fit` pins the width so a fallback typeface cannot overflow. */
export function T(s: string, x: number, y: number, size: number, o: TOpts = {}): ReactNode {
  const { font = 'serif', fill = '#3a2c20', fit, anchor = 'middle', ls, rot, weight, italic, o: op } = o
  return (
    <text x={x} y={y} textAnchor={anchor} fill={fill} opacity={op} textLength={fit} lengthAdjust={fit ? 'spacingAndGlyphs' : undefined}
      transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
      style={{ fontFamily: FONT[font], fontSize: size, fontWeight: weight, letterSpacing: fit ? undefined : ls, fontStyle: italic ? 'italic' : undefined }}>{s}</text>
  )
}

/** A ragged line from one point to another (for torn edges), as path commands without the initial M. */
export function tear(x0: number, y0: number, x1: number, y1: number, r: () => number, amp = 1.4, step = 3): string {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / step))
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len
  let d = ''
  for (let i = 1; i <= n; i++) {
    const t = (len * i) / n, o = i === n ? 0 : (r() - 0.5) * 2 * amp
    d += `L${f1(x0 + ux * t - uy * o)} ${f1(y0 + uy * t + ux * o)}`
  }
  return d
}

export interface PaperOpts {
  fill?: string
  /** which sides are torn rather than cut: any of t, r, b, l */
  torn?: string
  seed?: string
  /** corner radius of cut corners */
  r?: number
  /** strength of the browned edges, 0..1 */
  age?: number
  stroke?: string
}

/** Outline of a sheet with optional torn sides. */
export function sheetPath(x: number, y: number, w: number, h: number, torn = '', seed = 's', amp = 1.3): string {
  const r = seeded(seed)
  const side = (k: string, x0: number, y0: number, x1: number, y1: number) => (torn.includes(k) ? tear(x0, y0, x1, y1, r, amp) : `L${x1} ${y1}`)
  return `M${x} ${y}` + side('t', x, y, x + w, y) + side('r', x + w, y, x + w, y + h) + side('b', x + w, y + h, x, y + h) + side('l', x, y + h, x, y) + 'Z'
}

/** A piece of old paper: tone, fibres, browned edges. */
export function paper(x: number, y: number, w: number, h: number, o: PaperOpts = {}): ReactNode {
  const { fill = '#efe5cc', torn, seed = 'p', r = 0, age = 1, stroke = '#6a5030' } = o
  const d = torn || !r ? sheetPath(x, y, w, h, torn, seed) : `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`
  return (
    <g>
      <path d={d} fill={fill} />
      <path d={d} fill="url(#lsPaperTex) none" />
      {age > 0 && <path d={d} fill="url(#lsAge) none" opacity={age} />}
      <path d={d} fill="none" stroke={stroke} strokeOpacity=".35" strokeWidth=".35" />
    </g>
  )
}

/** Foxing: the rusty freckles of old paper. */
export function foxing(seed: string, x: number, y: number, w: number, h: number, n = 7): ReactNode {
  const r = seeded(seed)
  return <g fill="#9a6a2c">{Array.from({ length: n }, (_, i) => <circle key={i} cx={f1(x + r() * w)} cy={f1(y + r() * h)} r={f1(0.4 + r() * r() * 2.2)} opacity={f1(0.08 + r() * 0.16)} />)}</g>
}

/** A fold line: a shadow and a highlight side by side. */
export function crease(x0: number, y0: number, x1: number, y1: number): ReactNode {
  const dx = y1 - y0, dy = x0 - x1, l = Math.hypot(dx, dy) || 1, ox = (dx / l) * 0.35, oy = (dy / l) * 0.35
  return (
    <g fill="none" strokeWidth=".5">
      <path d={`M${x0} ${y0}L${x1} ${y1}`} stroke="#5a3d1c" strokeOpacity=".28" />
      <path d={`M${f1(x0 + ox)} ${f1(y0 + oy)}L${f1(x1 + ox)} ${f1(y1 + oy)}`} stroke="#fff" strokeOpacity=".5" />
    </g>
  )
}

/** A rubber date stamp struck in thin ink. */
export function inkStamp(cx: number, cy: number, r: number, top: string, mid: string, color = '#5a3a7a', rot = -14): ReactNode {
  const id = `lk-st-${hash(top + mid + cx + cy)}`
  return (
    <g transform={`rotate(${rot} ${cx} ${cy})`} opacity=".62" fill="none" stroke={color}>
      <circle cx={cx} cy={cy} r={r} strokeWidth=".7" /><circle cx={cx} cy={cy} r={r * 0.68} strokeWidth=".4" />
      <path id={id} d={`M${cx - r * 0.83} ${cy} A${r * 0.83} ${r * 0.83} 0 0 1 ${cx + r * 0.83} ${cy}`} stroke="none" />
      <text fill={color} stroke="none" textAnchor="middle" style={{ fontFamily: FONT.sans, fontSize: r * 0.26, letterSpacing: r * 0.03 }}><textPath href={`#${id}`} startOffset="50%">{top}</textPath></text>
      {T(mid, cx, cy + r * 0.12, r * 0.3, { font: 'sans', fill: color })}
    </g>
  )
}

// ---------- pressed plants ----------
/** A leaf from (x, y) along `deg`: blade, midrib and side veins. */
export function leaf(x: number, y: number, len: number, wid: number, deg: number, fill: string, vein = '#00000040', key?: string | number): ReactNode {
  const d = `M0 0 C${f1(len * 0.25)} ${f1(-wid)} ${f1(len * 0.7)} ${f1(-wid * 0.9)} ${len} 0 C${f1(len * 0.7)} ${f1(wid * 0.9)} ${f1(len * 0.25)} ${f1(wid)} 0 0 Z`
  let v = `M0 0 H${f1(len * 0.96)}`
  for (let i = 1; i <= 4; i++) { const t = (i / 5) * len, s = wid * 0.6 * Math.sin((i / 5) * 3.14); v += `M${f1(t)} 0 l${f1(len * 0.12)} ${f1(-s)} M${f1(t)} 0 l${f1(len * 0.12)} ${f1(s)}` }
  return (
    <g key={key} transform={`translate(${x} ${y}) rotate(${deg})`}>
      <path d={d} fill={fill} />
      <path d={`M0 0 H${len} C${f1(len * 0.7)} ${f1(wid * 0.9)} ${f1(len * 0.25)} ${f1(wid)} 0 0 Z`} fill="#000" opacity=".08" />
      <path d={v} fill="none" stroke={vein} strokeWidth=".4" strokeLinecap="round" />
    </g>
  )
}

/** A petal from (x, y) pointing along `deg` (0 is up). */
export function petal(x: number, y: number, len: number, wid: number, deg: number, fill: string, o: { vein?: string; op?: number; notch?: boolean; key?: string | number } = {}): ReactNode {
  const tip = o.notch ? `C${f1(-wid * 0.9)} ${f1(-len * 0.95)} ${f1(-wid * 0.3)} ${f1(-len * 1.04)} 0 ${f1(-len * 0.92)} C${f1(wid * 0.3)} ${f1(-len * 1.04)} ${f1(wid * 0.9)} ${f1(-len * 0.95)}` : `C${f1(-wid)} ${f1(-len * 0.9)} ${f1(-wid * 0.5)} ${-len} 0 ${-len} C${f1(wid * 0.5)} ${-len} ${wid} ${f1(-len * 0.9)}`
  const d = `M0 0 C${f1(-wid * 0.5)} ${f1(-len * 0.2)} ${f1(-wid * 1.05)} ${f1(-len * 0.55)} ${f1(-wid * 0.95)} ${f1(-len * 0.75)} ${tip} ${f1(wid * 0.95)} ${f1(-len * 0.75)} C${f1(wid * 1.05)} ${f1(-len * 0.55)} ${f1(wid * 0.5)} ${f1(-len * 0.2)} 0 0 Z`
  return (
    <g key={o.key} transform={`translate(${x} ${y}) rotate(${deg})`} opacity={o.op ?? 0.9}>
      <path d={d} fill={fill} />
      <path d={d} fill="none" stroke="#3a2010" strokeOpacity=".22" strokeWidth=".3" />
      {o.vein && <path d={`M0 ${f1(-len * 0.08)} V${f1(-len * 0.8)} M0 ${f1(-len * 0.2)} L${f1(-wid * 0.55)} ${f1(-len * 0.72)} M0 ${f1(-len * 0.2)} L${f1(wid * 0.55)} ${f1(-len * 0.72)}`} fill="none" stroke={o.vein} strokeWidth=".3" strokeLinecap="round" />}
    </g>
  )
}

/** A ring of petals. */
export function petals(cx: number, cy: number, n: number, len: number, wid: number, fill: string | string[], o: { rot?: number; vein?: string; op?: number; notch?: boolean; r0?: number } = {}): ReactNode {
  return <g>{Array.from({ length: n }, (_, i) => {
    const a = (o.rot ?? 0) + (i * 360) / n, rad = (a * Math.PI) / 180, r0 = o.r0 ?? 0
    return petal(cx + r0 * Math.sin(rad), cy - r0 * Math.cos(rad), len, wid, a, Array.isArray(fill) ? fill[i % fill.length] : fill, { ...o, key: i })
  })}</g>
}

export const stem = (d: string, w = 1.2, color = '#6d7a4a'): ReactNode => <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />

/** A strip of gummed paper holding a specimen down. */
export const strip = (x: number, y: number, w: number, deg: number): ReactNode => (
  <g transform={`translate(${x} ${y}) rotate(${deg})`}>
    <rect x={-w / 2 + 0.4} y="-1.4" width={w} height="3.4" fill="#3a2a14" opacity=".18" />
    <rect x={-w / 2} y="-1.8" width={w} height="3.4" fill="#f6f0dc" stroke="#8a7650" strokeOpacity=".4" strokeWidth=".25" />
  </g>
)

/** Herbarium mount: a card with the specimen, gummed strips and a handwritten name. */
export function mount(id: string, specimen: ReactNode, latin: string, o: { fill?: string; note?: string; strips?: [number, number, number, number][] } = {}): ReactNode {
  return (
    <g>
      {paper(7, 5, 86, 130, { fill: o.fill ?? '#eee4c8', seed: id, r: 1 })}
      {foxing(id, 9, 8, 82, 124, 9)}
      <g>{specimen}</g>
      {(o.strips ?? []).map(([x, y, w, a], i) => <g key={i}>{strip(x, y, w, a)}</g>)}
      <path d="M52 124.6 H88" stroke="#5a4630" strokeOpacity=".4" strokeWidth=".3" />
      {T(latin, 88, 122.6, 7.4, { font: 'hand', anchor: 'end', fill: '#3d3122', o: 0.85, fit: Math.min(46, latin.length * 3.3) })}
      {o.note && T(o.note, 88, 130, 4.2, { font: 'type', anchor: 'end', fill: '#5a4630', o: 0.7 })}
    </g>
  )
}
