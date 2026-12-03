// Building blocks shared by the courier sprites: articulated joints, wheels, puffs.
// Every sprite is drawn facing right on a 128x96 canvas, in currentColor (ink), paper and one accent.
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react'
import './sprites.css'

/** still: one frozen pose, nothing moves (icons). moving: the full cycle. resting: waiting pose, calm idle. */
export type SpriteMotion = 'still' | 'moving' | 'resting'

export const MotionCtx = createContext<SpriteMotion>('still')
export const useMotion = () => useContext(MotionCtx)

export const INK = 'currentColor'
export const PAPER = 'var(--icon-paper, #f8f0de)'
/** oxblood on the live marker, plain ink in the monochrome icons */
export const ACCENT = 'var(--ljs-accent, currentColor)'
/** lamps: unlit they are paper, at night the marker sets --ljs-lamp to a warm yellow */
export const LAMP = 'var(--ljs-lamp, var(--icon-paper, #f8f0de))'

/** thin light lines cut into the dark shapes, as on a wood engraving */
export const cut = { fill: 'none', stroke: PAPER, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
export const hair = { fill: 'none', stroke: INK, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

const n = (v: number) => Math.round(v * 100) / 100

/** A tapered limb hanging down from (x,y): width w0 at the joint, w1 at the far end. */
export function limb(x: number, y: number, len: number, w0: number, w1: number): string {
  const a = w0 / 2, b = w1 / 2
  return `M${n(x - a)} ${n(y)}A${n(a)} ${n(a)} 0 0 1 ${n(x + a)} ${n(y)}L${n(x + b)} ${n(y + len)}A${n(b)} ${n(b)} 0 0 1 ${n(x - b)} ${n(y + len)}Z`
}

/** A scalloped little cloud around (0,0), for smoke, steam and dust. */
export function cloud(r: number, lobes = 7, seed = 0): string {
  const pts: [number, number][] = []
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2 + seed
    const rr = r * (0.82 + 0.18 * Math.sin(i * 2.4 + seed * 3))
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.86])
  }
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`
  for (let i = 1; i <= lobes; i++) {
    const p = pts[i % lobes], q = pts[i - 1]
    const chord = Math.hypot(p[0] - q[0], p[1] - q[1])
    d += `A${n(chord * 0.6)} ${n(chord * 0.6)} 0 0 1 ${n(p[0])} ${n(p[1])}`
  }
  return d + 'Z'
}

interface JProps {
  /** pivot, in canvas units */
  x?: number; y?: number
  /** angle (degrees, clockwise) in the still pose and in the resting pose */
  a?: number; r?: number
  /** keyframe class (without the ljs- prefix) while moving / while resting */
  k?: string; kr?: string
  /** phase 0..1 within the cycle (the cycle length is the --ljs-d of an ancestor) */
  ph?: number
  /** only drawn in these states */
  only?: SpriteMotion | SpriteMotion[]
  className?: string
  style?: CSSProperties
  opacity?: number
  children?: ReactNode
}

/** A joint: a group that turns about (x,y). Still, it holds angle `a`; moving, the keyframes of `k` take over. */
export function J({ x, y, a = 0, r, k, kr, ph = 0, only, className, style, opacity, children }: JProps) {
  const m = useMotion()
  if (only && !(Array.isArray(only) ? only.includes(m) : only === m)) return null
  const ang = m === 'resting' && r !== undefined ? r : a
  const anim = m === 'moving' ? k : m === 'resting' ? kr : undefined
  const st: CSSProperties = { ...style }
  if (x !== undefined && y !== undefined) st.transformOrigin = `${x}px ${y}px`
  if (ang) st.transform = `rotate(${ang}deg)`
  if (anim && ph) st.animationDelay = `calc(var(--ljs-d, 1s) * ${-ph})`
  const cls = [anim ? 'ljs-' + anim : '', className ?? ''].filter(Boolean).join(' ')
  return <g className={cls || undefined} style={st} opacity={opacity}>{children}</g>
}

/** A spoked wheel that turns while moving. */
export function Wheel({ cx, cy, r, spokes = 8, rim = 1.6, k = 'spin', paper = false, children }: { cx: number; cy: number; r: number; spokes?: number; rim?: number; k?: string; paper?: boolean; children?: ReactNode }) {
  const lines: string[] = []
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2 + 0.3
    lines.push(`M${n(cx + Math.cos(a) * r * 0.2)} ${n(cy + Math.sin(a) * r * 0.2)}L${n(cx + Math.cos(a) * (r - rim / 2))} ${n(cy + Math.sin(a) * (r - rim / 2))}`)
  }
  return (
    <J x={cx} y={cy} k={k}>
      {paper && <circle cx={cx} cy={cy} r={r - rim / 2} fill={PAPER} opacity=".55" />}
      <circle cx={cx} cy={cy} r={r - rim / 2} {...hair} strokeWidth={rim} />
      <path d={lines.join('')} {...hair} strokeWidth={Math.max(0.6, rim * 0.5)} />
      <circle cx={cx} cy={cy} r={Math.max(1.1, r * 0.2)} />
      {children}
    </J>
  )
}

/** Drifting puffs (smoke, steam, dust). Invisible unless animated. */
export function Puffs({ x, y, count, k, r = 3, period, fill = PAPER, fill2, stroke = INK, sw = 0.7, only = 'moving' }: {
  x: number; y: number; count: number; k: string; r?: number; period: number; fill?: string; fill2?: string; stroke?: string; sw?: number; only?: SpriteMotion
}) {
  const m = useMotion()
  if (m !== only) return null
  return (
    <g className="ljs-fx" style={{ ['--ljs-d' as string]: `${period}s` }}>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path className={'ljs-puff ljs-' + k} d={cloud(r, 6 + (i % 3), i * 1.7)} fill={fill2 && i % 2 ? fill2 : fill} stroke={stroke} strokeWidth={sw}
            style={{ animationDelay: `${n((-i / count) * period)}s` }} />
        </g>
      ))}
    </g>
  )
}

/** Little marks on the ground that slide backwards under the courier, so the feet seem to grip the road. */
export function GroundMarks({ y = 90, from = 112, to = 14, period, count = 3, long = false }: { y?: number; from?: number; to?: number; period: number; count?: number; long?: boolean }) {
  const m = useMotion()
  if (m !== 'moving') return null
  const shapes = long
    ? ['M0 0h9', 'M0 .6h6M8 -.4h3', 'M0 0h12']
    : ['M0 0l1.2 -2.2M2 0l.2 -2.8M3.6 0l1.4 -2', 'M0 0h3.4', 'M0 -.6a1.3 1 0 1 0 2.6 0a1.3 1 0 1 0 -2.6 0', 'M0 0h2M3.4 0h1.2']
  return (
    <g className="ljs-fx" style={{ ['--ljs-from' as string]: `${from}px`, ['--ljs-to' as string]: `${to}px` }}>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(0 ${y + (i % 2) * 1.2})`}>
          <path className="ljs-mark" d={shapes[i % shapes.length]} {...hair} strokeWidth=".8"
            style={{ animationDuration: `${period}s`, animationDelay: `${n((-i / count) * period)}s` }} />
        </g>
      ))}
    </g>
  )
}

/** A soft warm halo around a lamp, shown only at night (the marker sets --ljs-glow to 1). */
export function Glow({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const m = useMotion()
  if (m === 'still') return null
  return (
    <g className="ljs-glow" style={{ transformOrigin: `${cx}px ${cy}px` }} fill="#ffcf70">
      <circle cx={cx} cy={cy} r={r} opacity=".16" />
      <circle cx={cx} cy={cy} r={r * 0.66} opacity=".2" />
      <circle cx={cx} cy={cy} r={r * 0.36} opacity=".34" />
    </g>
  )
}

/** A fluttering pennant made of chained segments; streams to the left (aft) unless `fwd`. */
export function Pennant({ x, y, len = 14, h = 4.6, fill = ACCENT, fwd = false, segs = 3, k = 'flag', rest }: { x: number; y: number; len?: number; h?: number; fill?: string; fwd?: boolean; segs?: number; k?: string; rest?: number }) {
  const s = fwd ? 1 : -1
  const seg = len / segs
  const build = (i: number): ReactNode => {
    const x0 = x + s * seg * i, x1 = x0 + s * seg
    const h0 = h * (1 - i / segs), h1 = h * (1 - (i + 1) / segs)
    return (
      <J x={x0} y={y} k={k} kr="flag-lazy" ph={i * 0.22}>
        <path d={`M${n(x0 - s * 0.3)} ${n(y - h0 / 2)}L${n(x1)} ${n(y - h1 / 2)}L${n(x1)} ${n(y + h1 / 2)}L${n(x0 - s * 0.3)} ${n(y + h0 / 2)}Z`} fill={fill} />
        {i < segs - 1 && build(i + 1)}
      </J>
    )
  }
  const m = useMotion()
  if (m === 'resting' && rest) return <g transform={`rotate(${rest} ${x} ${y})`}>{build(0)}</g>
  return <>{build(0)}</>
}
