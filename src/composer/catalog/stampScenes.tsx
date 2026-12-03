// Stock scenery for the pictorial stamps: skies, clouds, water, trees.
import type { ReactNode } from 'react'
import type { Ctx } from './stampKit'
import { f2, rect } from './stampKit'

/** Ruled sky, darkest at the top, down to the horizon. */
export function sky(c: Ctx, W: number, horizon: number, o: { top?: number; bottom?: number; ink?: string } = {}): ReactNode {
  return c.hatch(rect(0, 0, W, horizon), { angle: 0, gap: [o.top ?? 0.72, o.bottom ?? 2.1], sw: 0.2, box: [0, 0, W, horizon], ink: o.ink })
}

/** Night sky: solid ink pricked with stars. */
export function night(c: Ctx, W: number, H: number, stars: [number, number, number?][] = []): ReactNode {
  return (
    <g>
      <rect width={W} height={H} fill={c.k} />
      {!c.flat && c.line(`M0 ${f2(H * 0.2)} H${W} M0 ${f2(H * 0.45)} H${W} M0 ${f2(H * 0.7)} H${W}`, 0.16, c.p, 0.25)}
      {stars.map(([x, y, r = 0.45], i) => <circle key={i} cx={x} cy={y} r={r} fill={c.p} />)}
    </g>
  )
}

/** A cumulus with an engraved underside. s is the width. */
export function cloud(c: Ctx, x: number, y: number, s: number, flip = false): ReactNode {
  const k = s / 16
  const d = 'M0 0 C-1.6 -0.2 -2 -2.6 0.2 -3 C0 -5.6 3.6 -6.6 5 -4.6 C6 -7.6 10.6 -7.4 11.2 -4.2 C13.6 -5.4 16 -3.6 15 -1.6 C16.6 -1.4 16.6 0 15.4 0 Z'
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
      <path d={d} fill={c.p} stroke={c.k} strokeWidth={0.34 / k} strokeLinejoin="round" />
      {!c.flat && <path d="M2 -1.2 H13.6 M3.4 -2.3 H9 M6 -3.4 H10.4" stroke={c.k} strokeWidth={0.22 / k} fill="none" />}
    </g>
  )
}

/** Water: waved lines over a pale plate tone, from y to the bottom of the picture. */
export function sea(c: Ctx, W: number, y: number, H: number, o: { gap?: [number, number]; base?: number; ink?: string } = {}): ReactNode {
  return c.hatch(rect(0, y, W, H - y), { angle: 0, gap: o.gap ?? [0.75, 1.7], sw: 0.24, wave: [0.28, 4.6], box: [-2, y, W + 2, H], base: o.base ?? 0.1, ink: o.ink })
}

/** Little flight of birds. */
export function birds(c: Ctx, pts: [number, number, number?][]): ReactNode {
  let d = ''
  for (const [x, y, s = 1] of pts) d += `M${f2(x - 1.6 * s)} ${f2(y - 0.5 * s)}q${f2(0.9 * s)} ${f2(-0.5 * s)} ${f2(1.6 * s)} ${f2(0.6 * s)}q${f2(0.7 * s)} ${f2(-1.1 * s)} ${f2(1.7 * s)} ${f2(-0.7 * s)}`
  return c.line(d, 0.32)
}

/** A conifer: stacked skirts on a short trunk. (x, y) is the foot. */
export function pine(c: Ctx, x: number, y: number, h: number, fill?: string): ReactNode {
  const w = h * 0.34
  let d = `M${f2(x)} ${f2(y - h)}`
  const tiers = 4
  for (let i = 1; i <= tiers; i++) {
    const yy = y - h + (h * 0.9 * i) / tiers, ww = (w * i) / tiers
    d += `L${f2(x + ww)} ${f2(yy)}L${f2(x + ww * 0.45)} ${f2(yy - h * 0.04)}`
  }
  d += `L${f2(x + 0.25)} ${f2(y - h * 0.1)}V${f2(y)}H${f2(x - 0.25)}V${f2(y - h * 0.1)}`
  for (let i = tiers; i >= 1; i--) {
    const yy = y - h + (h * 0.9 * i) / tiers, ww = (w * i) / tiers
    d += `L${f2(x - ww * 0.45)} ${f2(yy - h * 0.04)}L${f2(x - ww)} ${f2(yy)}`
  }
  return <path d={d + 'Z'} fill={fill ?? c.k} />
}

/** A cypress: the dark flame of the southern skyline. */
export function cypress(c: Ctx, x: number, y: number, h: number): ReactNode {
  const w = h * 0.13
  return <path d={`M${f2(x)} ${f2(y - h)}C${f2(x + w * 1.4)} ${f2(y - h * 0.6)} ${f2(x + w * 1.5)} ${f2(y - h * 0.2)} ${f2(x + w * 0.4)} ${f2(y)}H${f2(x - w * 0.4)}C${f2(x - w * 1.5)} ${f2(y - h * 0.2)} ${f2(x - w * 1.4)} ${f2(y - h * 0.6)} ${f2(x)} ${f2(y - h)}Z`} fill={c.k} />
}

/** A wheel with spokes. */
export function wheel(c: Ctx, x: number, y: number, r: number, spokes = 8, rim = 0.7): ReactNode {
  let d = ''
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * 6.2832 + 0.3
    d += `M${f2(x)} ${f2(y)}L${f2(x + (r - rim / 2) * Math.cos(a))} ${f2(y + (r - rim / 2) * Math.sin(a))}`
  }
  return (
    <g>
      <circle cx={x} cy={y} r={r - rim / 2} fill={c.p} stroke={c.k} strokeWidth={rim} />
      <path d={d} stroke={c.k} strokeWidth={Math.max(0.22, r * 0.09)} />
      <circle cx={x} cy={y} r={Math.max(0.5, r * 0.22)} fill={c.k} />
    </g>
  )
}
