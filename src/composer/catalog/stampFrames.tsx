// Frame layouts shared by the stamp series: the lettering tablets, value boxes and lathe-work
// that surround a picture. Each returns the complete printed design for one stamp.
import type { ReactNode } from 'react'
import { Ctx, braid, ell, rect, rosette, starPoints } from './stampKit'

export type Picture = (c: Ctx, W: number, H: number) => ReactNode

const M = 4.4

/** The two-colour trick: the picture is printed from a second plate, a hair out of register. */
function second(c: Ctx, node: (c2: Ctx) => ReactNode): ReactNode {
  if (c.k2 === c.k) return node(c)
  return <g transform="translate(.32 -.24)">{node(c.inked(c.k2))}</g>
}

function valueBox(c: Ctx, x: number, y: number, s: number, value: string, solid?: boolean): ReactNode {
  const size = value.length > 2 ? s * 0.5 : value.length > 1 ? s * 0.66 : s * 0.8
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} fill={solid ? c.k : c.p} stroke={c.k} strokeWidth=".45" />
      {!solid && <rect x={x + 0.8} y={y + 0.8} width={s - 1.6} height={s - 1.6} fill="none" stroke={c.k} strokeWidth=".18" />}
      {c.text(value, x + s / 2, y + s / 2 + size * 0.36, size, { font: 'didone', weight: 800, fill: solid ? c.p : c.k })}
    </g>
  )
}

export interface TabletOpts {
  /** small inscription above the picture */
  top?: string
  name?: string
  /** arched picture with ornamented spandrels */
  arch?: boolean
  /** solid value boxes with reversed numerals */
  solid?: boolean
  ground?: 'lines' | 'cross' | 'braid'
}

/** Upright definitive, 60 x 72: picture, name tablet, value boxes. */
export function tablet(c: Ctx, picture: Picture, o: TabletOpts = {}): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const { top, name = 'LONTANO', arch, solid, ground = 'lines' } = o
  const wy = top ? 13.4 : 8, wh = 48 - wy, W = 44
  const frame = rect(M, M, 60 - 2 * M, 72 - 2 * M)
  const archShape = `M0 ${wh} V22 A22 22 0 0 1 ${W} 22 V${wh} Z`
  return (
    <g>
      {ground === 'cross'
        ? c.hatch(frame, { angle: 45, gap: 0.8, sw: 0.2, cross: true })
        : c.hatch(frame, { angle: 0, gap: 0.62, sw: 0.2 })}
      {ground === 'braid' && c.fine(braid(6.2, M + 1, 6.2, 72 - M - 1, 1.1, 14, 3) + braid(53.8, M + 1, 53.8, 72 - M - 1, 1.1, 14, 3), 0.2)}
      <rect x={M} y={M} width={60 - 2 * M} height={72 - 2 * M} fill="none" stroke={c.k} strokeWidth=".8" />
      <rect x={M + 1.15} y={M + 1.15} width={60 - 2 * M - 2.3} height={72 - 2 * M - 2.3} fill="none" stroke={c.k} strokeWidth=".22" />
      {top && (
        <g>
          <rect x="7.4" y="7.2" width="45.2" height="5.2" fill={c.p} stroke={c.k} strokeWidth=".4" />
          {c.text(top, 30, 11.2, 3.6, { font: 'caps', ls: 1.1, fit: top.length > 7 ? Math.min(40, top.length * 3.1) : undefined })}
          {top.length < 7 && <path d="M10 9.8 h6.5 M43.5 9.8 h6.5" stroke={c.k} strokeWidth=".3" />}
        </g>
      )}
      <rect x="7.1" y={wy - 0.9} width="45.8" height={wh + 1.8} fill={c.p} stroke={c.k} strokeWidth=".3" />
      {arch && (
        <g>
          <path d={`M8 ${wy} h44 v22 A22 22 0 0 0 8 ${wy + 22} Z`} fill={c.k} />
          <polygon points={starPoints(11.6, wy + 3.8, 2.6, 1.1)} fill={c.p} />
          <polygon points={starPoints(48.4, wy + 3.8, 2.6, 1.1)} fill={c.p} />
          {c.line(`M8.9 ${wy + 12} A21 21 0 0 1 21 ${wy + 0.9} M51.1 ${wy + 12} A21 21 0 0 0 39 ${wy + 0.9}`, 0.25, c.p)}
        </g>
      )}
      {second(c, c2 => c2.window(8, wy, W, wh, picture(c2, W, wh), arch ? archShape : undefined))}
      {arch
        ? <path d={`M8 ${wy + wh} V${wy + 22} A22 22 0 0 1 52 ${wy + 22} V${wy + wh} Z`} fill="none" stroke={c.k} strokeWidth=".5" />
        : <rect x="8" y={wy} width={W} height={wh} fill="none" stroke={c.k} strokeWidth=".5" />}
      <rect x="7.4" y="49.6" width="45.2" height="7.6" fill={c.k} />
      {c.line('M8.4 50.5 H51.6 M8.4 56.3 H51.6', 0.2, c.p)}
      {c.text(name, 30, 55.5, 5.3, { font: 'caps', weight: 800, fill: c.p, fit: 36 })}
      {valueBox(c, 7.4, 58.4, 7.8, value, solid)}
      {valueBox(c, 44.8, 58.4, 7.8, value, solid)}
      <rect x="16.3" y="58.4" width="27.4" height="7.8" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.text(unit, 30, 63.7, 3.9, { font: 'caps', fit: unit.length > 5 ? 19 : undefined, ls: 0.9 })}
      <path d="M18.2 62.3 l1.1 -1.1 l1.1 1.1 l-1.1 1.1z M39.6 62.3 l1.1 -1.1 l1.1 1.1 l-1.1 1.1z" fill={c.k} />
    </g>
  )
}

export interface OvalOpts {
  top?: string
  bottom?: string
  /** solid ground instead of cross-hatching */
  solid?: boolean
  /** round the vignette (a circle) instead of an oval */
  round?: boolean
}

/** Upright medallion, 60 x 72: an oval picture inside a lettered band, values in the lower corners. */
export function oval(c: Ctx, picture: Picture, o: OvalOpts = {}): ReactNode {
  const { value } = c.def
  const { top = 'LONTANO', bottom = 'POSTE', solid } = o
  const cx = 30, cy = 31, RX = 23, RY = 25.8, rx = 17.2, ry = 20
  const frame = rect(M, M, 60 - 2 * M, 72 - 2 * M)
  const ornament = (x: number, y: number) => (
    <g>
      <circle cx={x} cy={y} r="4.3" fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.fine(rosette(x, y, 2.5, 1.2, 8, 2), 0.2)}
      <circle cx={x} cy={y} r=".9" fill={c.k} />
    </g>
  )
  const disc = (x: number, y: number) => (
    <g>
      <circle cx={x} cy={y} r="4.7" fill={c.p} stroke={c.k} strokeWidth=".45" />
      <circle cx={x} cy={y} r="3.9" fill="none" stroke={c.k} strokeWidth=".18" />
      {c.text(value, x, y + (value.length > 1 ? 1.55 : 1.9), value.length > 2 ? 3.2 : value.length > 1 ? 4.4 : 5.4, { font: 'didone', weight: 800 })}
    </g>
  )
  return (
    <g>
      {solid ? <path d={frame} fill={c.k} /> : c.hatch(frame, { angle: 45, gap: 0.74, sw: 0.22, cross: true, base: 0.12 })}
      <rect x={M} y={M} width={60 - 2 * M} height={72 - 2 * M} fill="none" stroke={c.k} strokeWidth=".8" />
      {!solid && c.window(M, M, 60 - 2 * M, 72 - 2 * M, c.fine(rosette(cx - M, cy - M, 24.6, 1.3, 34, 2, 27.4) + rosette(cx - M, cy - M, 27.6, 1.3, 40, 2, 30.6), 0.2))}
      <path d={ell(cx, cy, RX, RY)} fill={c.p} stroke={c.k} strokeWidth=".5" />
      <path d={ell(cx, cy, RX - 0.8, RY - 0.8)} fill="none" stroke={c.k} strokeWidth=".18" />
      {c.arcText(top, `M${cx - rx - 1.2} ${cy} A${rx + 1.2} ${ry + 1.2} 0 0 1 ${cx + rx + 1.2} ${cy}`, 4.5, { font: 'caps', weight: 800, ls: 1.5 })}
      {c.arcText(bottom, `M${cx - RX + 1.3} ${cy} A${RX - 1.3} ${RY - 1.3} 0 0 0 ${cx + RX - 1.3} ${cy}`, 3.7, { font: 'caps', ls: 0.9 })}
      <polygon points={starPoints(cx - (RX + rx) / 2, cy, 1.5, 0.6)} fill={c.k} />
      <polygon points={starPoints(cx + (RX + rx) / 2, cy, 1.5, 0.6)} fill={c.k} />
      {second(c, c2 => c2.window(cx - rx, cy - ry, rx * 2, ry * 2, picture(c2, rx * 2, ry * 2), ell(rx, ry, rx, ry)))}
      <path d={ell(cx, cy, rx, ry)} fill="none" stroke={c.k} strokeWidth=".55" />
      {ornament(9.6, 9.6)}{ornament(50.4, 9.6)}
      {disc(9.9, 62.1)}{disc(50.1, 62.1)}
      <rect x="16.6" y="59.4" width="26.8" height="5.6" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.text(c.def.unit ?? 'PASSI', 30, 63.5, 3.5, { font: 'caps', ls: 1 })}
    </g>
  )
}

export interface WideOpts { top?: string; caption?: string; solid?: boolean }

/** Landscape pictorial, 78 x 56. */
export function wide(c: Ctx, picture: Picture, o: WideOpts = {}): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const { top = 'POSTE  ·  LONTANO', caption = unit, solid } = o
  const w = 78, h = 56
  const frame = rect(M, M, w - 2 * M, h - 2 * M)
  return (
    <g>
      {c.hatch(frame, { angle: 0, gap: 0.62, sw: 0.2 })}
      <rect x={M} y={M} width={w - 2 * M} height={h - 2 * M} fill="none" stroke={c.k} strokeWidth=".8" />
      <rect x="6.6" y="6.2" width="64.8" height="5.6" fill={c.k} />
      {c.text(top, 39, 10.5, 4.1, { font: 'caps', weight: 800, fill: c.p, fit: 50 })}
      <rect x="6.1" y="12.5" width="65.8" height="29.4" fill={c.p} stroke={c.k} strokeWidth=".3" />
      {second(c, c2 => c2.window(7, 13.4, 64, 27.6, picture(c2, 64, 27.6)))}
      <rect x="7" y="13.4" width="64" height="27.6" fill="none" stroke={c.k} strokeWidth=".5" />
      {valueBox(c, 6.6, 42.6, 7.6, value, solid)}
      {valueBox(c, 63.8, 42.6, 7.6, value, solid)}
      <rect x="15.4" y="42.6" width="47.2" height="7.6" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.text(caption, 39, 47.7, 3.6, { font: 'caps', fit: caption.length > 12 ? 42 : undefined, ls: 0.8 })}
    </g>
  )
}

export interface CommemOpts { title?: string; caption: string; years?: [string, string] }

/** Large commemorative, 96 x 62: picture between two lathe-work columns. */
export function commem(c: Ctx, picture: Picture, o: CommemOpts): ReactNode {
  const { value, unit = 'PASSI' } = c.def
  const { title = 'POSTE LONTANO', caption, years } = o
  const w = 96, h = 62
  const frame = rect(M, M, w - 2 * M, h - 2 * M)
  const column = (x: number, label?: string) => (
    <g>
      <rect x={x} y="6.2" width="11.6" height="49.6" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.fine(braid(x + 5.8, 17.5, x + 5.8, 44.5, 3.6, 5, 4) + braid(x + 5.8, 17.5, x + 5.8, 44.5, 1.6, 10, 2), 0.2, c.k, rect(x + 2, 17.5, 7.6, 27), 0.25)}
      {valueBox(c, x + 1.3, 7.4, 9, value, true)}
      <rect x={x + 1.3} y="45.6" width="9" height="9" fill="none" stroke={c.k} strokeWidth=".35" />
      {label
        ? <g>{c.text(label.slice(0, 2), x + 5.8, 49.7, 3.6, { font: 'didone', weight: 800 })}{c.text(label.slice(2), x + 5.8, 53.3, 3.6, { font: 'didone', weight: 800 })}</g>
        : <polygon points={starPoints(x + 5.8, 50.1, 3.2, 1.3)} fill={c.k} />}
    </g>
  )
  return (
    <g>
      {c.hatch(frame, { angle: 0, gap: 0.62, sw: 0.2 })}
      <rect x={M} y={M} width={w - 2 * M} height={h - 2 * M} fill="none" stroke={c.k} strokeWidth=".8" />
      {column(6.2, years?.[0])}{column(78.2, years?.[1])}
      <rect x="19" y="6.2" width="58" height="6.4" fill={c.k} />
      {c.text(title, 48, 11.1, 4.6, { font: 'caps', weight: 800, fill: c.p, fit: 46 })}
      <rect x="18.6" y="13.3" width="58.8" height="33.4" fill={c.p} stroke={c.k} strokeWidth=".3" />
      {second(c, c2 => c2.window(19.5, 14.2, 57, 31.6, picture(c2, 57, 31.6)))}
      <rect x="19.5" y="14.2" width="57" height="31.6" fill="none" stroke={c.k} strokeWidth=".5" />
      <rect x="19" y="47.4" width="58" height="8.4" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.text(caption, 48, 51.3, 3.3, { font: 'caps', weight: 700, fit: Math.min(54, caption.length * 2.3) })}
      {c.text(`${value} ${unit}`, 48, 54.8, 2.6, { font: 'caps', ls: 0.8 })}
    </g>
  )
}
