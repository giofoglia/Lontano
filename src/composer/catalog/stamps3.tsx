// Flora, fauna and birds, constellations and the heavens, allegories and profiles.
import type { ReactNode } from 'react'
import type { Ctx, StampDef } from './stampKit'
import { ell, f2, rays, rect, starPoints, stamp } from './stampKit'
import { oval, tablet, wide } from './stampFrames'
import { birds, cloud, night, pine, sea, sky } from './stampScenes'

// ---------- botanical helpers ----------
/** A simple leaf from (x, y), pointing along `angle`, with midrib, veins and one shaded half. */
function leaf(c: Ctx, x: number, y: number, len: number, wid: number, angle: number, key?: string | number): ReactNode {
  const d = `M0 0 C${f2(len * 0.25)} ${f2(-wid)} ${f2(len * 0.7)} ${f2(-wid * 0.9)} ${len} 0 C${f2(len * 0.7)} ${f2(wid * 0.9)} ${f2(len * 0.25)} ${f2(wid)} 0 0 Z`
  let veins = `M0 0 L${len} 0`
  for (let i = 1; i <= 4; i++) { const t = (i / 5) * len; veins += `M${f2(t)} 0 l${f2(len * 0.14)} ${f2(-wid * 0.55 * Math.sin((i / 5) * 3.14))} M${f2(t)} 0 l${f2(len * 0.14)} ${f2(wid * 0.55 * Math.sin((i / 5) * 3.14))}` }
  return (
    <g key={key} transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={d} fill={c.p} />
      {c.hatch(`M0 0 L${len} 0 C${f2(len * 0.7)} ${f2(wid * 0.9)} ${f2(len * 0.25)} ${f2(wid)} 0 0 Z`, { angle: 60, gap: 0.45, sw: 0.17, box: [-1, -wid - 1, len + 1, wid + 1] })}
      <path d={d} fill="none" stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
      {c.line(veins, 0.2)}
    </g>
  )
}

/** Outline of a lobed (oak) leaf along +x. */
function lobedLeaf(len: number, wid: number, lobes: number): string {
  const up: string[] = [], dn: string[] = []
  const n = lobes * 8
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 0.7) * (0.72 + 0.28 * Math.cos(6.2832 * lobes * t + Math.PI))
    up.push(`${f2(t * len)} ${f2(-w)}`); dn.push(`${f2(t * len)} ${f2(w)}`)
  }
  return `M${up.join('L')}L${dn.reverse().join('L')}Z`
}

/** A ring of petals around a centre. */
function petals(c: Ctx, cx: number, cy: number, n: number, len: number, wid: number, rot = 0, r0 = 0, shade = true): ReactNode {
  const d = `M0 ${-r0} C${f2(-wid)} ${f2(-r0 - len * 0.3)} ${f2(-wid * 0.9)} ${f2(-r0 - len * 0.9)} 0 ${f2(-r0 - len)} C${f2(wid * 0.9)} ${f2(-r0 - len * 0.9)} ${f2(wid)} ${f2(-r0 - len * 0.3)} 0 ${-r0} Z`
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${cx} ${cy}) rotate(${rot + (i * 360) / n})`}>
          <path d={d} fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
          {shade && c.hatch(`M0 ${-r0} C${f2(-wid)} ${f2(-r0 - len * 0.3)} ${f2(-wid * 0.9)} ${f2(-r0 - len * 0.55)} ${f2(-wid * 0.5)} ${f2(-r0 - len * 0.55)} H${f2(wid * 0.5)} C${f2(wid * 0.9)} ${f2(-r0 - len * 0.55)} ${f2(wid)} ${f2(-r0 - len * 0.3)} 0 ${-r0} Z`, { angle: 90, gap: 0.42, sw: 0.15, box: [-wid, -r0 - len, wid, 0] })}
          {c.line(`M0 ${f2(-r0 - len * 0.15)} V${f2(-r0 - len * 0.8)}`, 0.18)}
        </g>
      ))}
    </g>
  )
}

const ground = (c: Ctx, W: number, H: number) => c.hatch(rect(0, 0, W, H), { angle: 0, gap: 0.8, sw: 0.17 })

// ---------- flora ----------
const flower = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {ground(c, W, H)}
    {c.line('M17.2 14 C17.6 22 16 30 14.6 40', 0.9)}
    {c.line('M16.6 27 C20 25.6 22.6 23 23.6 19.6', 0.5)}
    {leaf(c, 16.4, 31, 11, 3.4, 200)}{leaf(c, 16.8, 34, 12, 3.6, -28)}
    {/* bud */}
    <path d="M22.6 20.4 C21.6 17.6 22.6 15 24.6 13.6 C26.4 15.4 26.8 18 25.6 20.6 Z" fill={c.p} stroke={c.k} strokeWidth=".35" />
    {c.hatch('M24.6 13.6 C26.4 15.4 26.8 18 25.6 20.6 L24.2 20.6 Z', { angle: 80, gap: 0.4, sw: 0.16 })}
    <path d="M22.2 20.2 q2 1.6 3.8 .2 l-.6 1.8 h-2.6 Z" fill={c.k} />
    {petals(c, 16.6, 13.6, 8, 9.4, 3.2, 22.5, 1)}
    {petals(c, 16.6, 13.6, 8, 6.4, 2.4, 0, 1, false)}
    <circle cx="16.6" cy="13.6" r="2.7" fill={c.k} />
    {c.line(rays(16.6, 13.6, 0.6, 2.2, 10), 0.22, c.p)}
  </g>
)

const rose = (c: Ctx, W: number, H: number): ReactNode => {
  const cx = 22, cy = 15
  const ring = (n: number, r: number, w: number, rot: number) => Array.from({ length: n }, (_, i) => {
    const a = rot + (i * 360) / n
    return <g key={r + '-' + i} transform={`rotate(${a} ${cx} ${cy})`}>
      <path d={`M${cx - w} ${cy - r * 0.55} C${cx - w * 1.2} ${cy - r * 1.1} ${cx + w * 1.2} ${cy - r * 1.1} ${cx + w} ${cy - r * 0.55} C${cx + w * 0.4} ${cy - r * 0.3} ${cx - w * 0.4} ${cy - r * 0.3} ${cx - w} ${cy - r * 0.55} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
      {c.hatch(`M${cx - w} ${cy - r * 0.55} C${cx - w * 0.4} ${cy - r * 0.74} ${cx + w * 0.4} ${cy - r * 0.74} ${cx + w} ${cy - r * 0.55} C${cx + w * 0.4} ${cy - r * 0.3} ${cx - w * 0.4} ${cy - r * 0.3} ${cx - w} ${cy - r * 0.55} Z`, { angle: 90, gap: 0.4, sw: 0.15, box: [cx - w - 1, cy - r - 1, cx + w + 1, cy] })}
    </g>
  })
  return (
    <g>
      {sky(c, W, H, { top: 0.9, bottom: 1.5 })}
      {c.line(`M22 24 C22.6 30 21 35 19 ${H}`, 1)}
      {c.line('M21.6 31 l-1.6 -.8 M22.2 27.6 l1.6 -.6 M20.6 35 l1.6 -.4', 0.4)}
      {leaf(c, 21.6, 32, 9, 3.2, 205)}{leaf(c, 13.8, 28.2, 6, 2.4, 240)}{leaf(c, 22, 30, 9.6, 3.2, -30)}{leaf(c, 30, 25.2, 6, 2.4, -62)}
      {/* sepals */}
      {[36, 108, 180, 252, 324].map(a => <path key={a} d={`M${cx - 1.6} ${cy - 9} L${cx} ${cy - 13.6} L${cx + 1.6} ${cy - 9} Z`} fill={c.k} transform={`rotate(${a} ${cx} ${cy})`} />)}
      {ring(5, 11.4, 5.6, 0)}{ring(5, 8.2, 4, 36)}{ring(4, 5.2, 2.6, 10)}
      <circle cx={cx} cy={cy} r="2" fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.line(`M${cx - 1} ${cy} a1 1 0 0 1 2 0 a.6 .6 0 0 1 -1.2 0`, 0.25)}
    </g>
  )
}

const iris = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {sky(c, W, H, { top: 0.9, bottom: 1.6 })}
    {/* sword leaves */}
    {[[10, -14, 26], [15, -6, 30], [29, 8, 28], [34, 16, 22], [20, 2, 18]].map(([x, a, l], i) => (
      <g key={i} transform={`translate(${x} ${H}) rotate(${a})`}>
        <path d={`M-1.6 0 C-1.8 ${-l * 0.5} -0.8 ${-l * 0.85} 0 ${-l} C0.8 ${-l * 0.85} 1.8 ${-l * 0.5} 1.6 0 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
        {c.hatch(`M0 0 V${-l} C0.8 ${-l * 0.85} 1.8 ${-l * 0.5} 1.6 0 Z`, { angle: 84, gap: 0.4, sw: 0.16, box: [-2, -l, 2, 0] })}
      </g>
    ))}
    {c.line(`M22 ${H} C22.6 30 22 24 22 18`, 0.9)}
    {/* falls */}
    {[-1, 1].map(s => (
      <g key={s} transform={s < 0 ? 'translate(44 0) scale(-1 1)' : undefined}>
        <path d="M22.6 16.4 C27 15 32.6 16 34.6 20.6 C35.6 24 33.6 27 30.6 27.4 C31.6 24 30 20 22.6 18.6 Z" fill={c.p} stroke={c.k} strokeWidth=".38" strokeLinejoin="round" />
        {c.hatch('M22.6 17.4 C28 17.4 32.6 20 32.6 24.6 C32.4 26 31.6 27 30.6 27.4 C31.6 24 30 20 22.6 18.6 Z', { angle: 30, gap: 0.4, sw: 0.16 })}
        {c.line('M23.6 17 C28 17 31.6 19 33 22.6', 0.2)}
        {/* standards */}
        <path d="M22.4 16 C24 11 27.6 7.4 31 7 C31.4 11.6 28.6 15 23.4 16.6 Z" fill={c.p} stroke={c.k} strokeWidth=".38" strokeLinejoin="round" />
        {c.hatch('M22.4 16 C24 11 27.6 7.4 31 7 C28 9.6 25.4 12.6 23.4 16.6 Z', { angle: -50, gap: 0.42, sw: 0.16 })}
      </g>
    ))}
    <path d="M22 17.6 C18.6 12.6 19 6.6 22 3 C25 6.6 25.4 12.6 22 17.6 Z" fill={c.p} stroke={c.k} strokeWidth=".4" />
    {c.hatch('M22 17.6 C23.6 12.6 23.4 6.6 22 3 C25 6.6 25.4 12.6 22 17.6 Z', { angle: 80, gap: 0.4, sw: 0.16 })}
    <path d="M22 17 C19.4 19 19 23 22 26.6 C25 23 24.6 19 22 17 Z" fill={c.p} stroke={c.k} strokeWidth=".4" />
    {c.hatch('M22 19 C20.6 21 20.6 23.6 22 26.6 C23.4 23.6 23.4 21 22 19 Z', { angle: 0, gap: 0.36, sw: 0.18, base: 0.2 })}
    {/* a bud */}
    <path d="M30.6 30 C29.6 27 30.4 24.4 32.6 22.6 C34.4 24.6 34.6 27.4 33.4 30.2 Z" fill={c.p} stroke={c.k} strokeWidth=".35" />
    {c.hatch('M32.6 22.6 C34.4 24.6 34.6 27.4 33.4 30.2 L32 30 Z', { angle: 80, gap: 0.4, sw: 0.16 })}
    {c.line(`M32 30 C32 33 30 36 28.6 ${H}`, 0.6)}
  </g>
)

const oak = (c: Ctx, W: number, H: number): ReactNode => {
  const L = lobedLeaf(15, 4.6, 4)
  const oakLeaf = (x: number, y: number, a: number, s = 1) => (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      <path d={L} fill={c.p} />
      {c.hatch(L, { angle: 55, gap: 0.5, sw: 0.16, box: [0, 0, 16, 6] })}
      <path d={L} fill="none" stroke={c.k} strokeWidth=".38" strokeLinejoin="round" />
      {c.line('M0 0 H14.4 M3 0 l1.6 -2.6 M3 0 l1.6 2.6 M6.6 0 l1.8 -3 M6.6 0 l1.8 3 M10.2 0 l1.4 -2.2 M10.2 0 l1.4 2.2', 0.2)}
    </g>
  )
  const acorn = (x: number, y: number, a: number) => (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <path d="M-2 0 C-2.2 3 -1.2 5.4 0 6.4 C1.2 5.4 2.2 3 2 0 Z" fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.hatch('M0 0 V6.4 C1.2 5.4 2.2 3 2 0 Z', { angle: 90, gap: 0.36, sw: 0.15, box: [-2, 0, 2, 7] })}
      <path d="M-2.5 .3 C-2.5 -2 2.5 -2 2.5 .3 Z" fill={c.k} />
      {c.line('M0 -1.5 V-3', 0.4)}
    </g>
  )
  return (
    <g>
      {ground(c, W, H)}
      {c.line('M6 35 C12 28 18 22 27 9', 0.9)}
      {oakLeaf(11, 29, -150)}{oakLeaf(15, 25, 10)}{oakLeaf(19, 20, -112, 0.95)}{oakLeaf(22, 16, -8, 0.9)}{oakLeaf(26.4, 9.6, -76, 0.8)}
      {c.line('M13.4 27 C12 30 12.4 32 13 33.4 M17.4 22.6 C19 24.6 21 25.6 22.4 26', 0.4)}
      {acorn(13.2, 33.2, 6)}{acorn(23, 25.6, -62)}
    </g>
  )
}

const edelweiss = (c: Ctx, W: number, H: number): ReactNode => {
  const cx = 22, cy = 15.6
  const bract = (a: number, len: number, w: number, k: string) => (
    <g key={k} transform={`rotate(${a} ${cx} ${cy})`}>
      <path d={`M${cx} ${cy} C${cx - w} ${cy - len * 0.3} ${cx - w * 0.8} ${cy - len * 0.75} ${cx} ${cy - len} C${cx + w * 0.8} ${cy - len * 0.75} ${cx + w} ${cy - len * 0.3} ${cx} ${cy} Z`} fill={c.p} stroke={c.k} strokeWidth=".38" strokeLinejoin="round" />
      {c.line(`M${cx - w * 0.36} ${cy - len * 0.3} L${cx - w * 0.2} ${cy - len * 0.8} M${cx} ${cy - len * 0.24} V${cy - len * 0.86} M${cx + w * 0.36} ${cy - len * 0.3} L${cx + w * 0.2} ${cy - len * 0.8}`, 0.16)}
    </g>
  )
  return (
    <g>
      {sky(c, W, H - 6)}
      {/* far peaks */}
      {c.hatch(`M-1 ${H - 5} L8 ${H - 15} L13 ${H - 10} L22 ${H - 20} L30 ${H - 9} L36 ${H - 14} L45 ${H - 4} V${H} H-1 Z`, { angle: 62, gap: 0.6, sw: 0.18 })}
      {c.line(`M-1 ${H - 5} L8 ${H - 15} L13 ${H - 10} L22 ${H - 20} L30 ${H - 9} L36 ${H - 14} L45 ${H - 4}`, 0.3)}
      {c.line(`M22 20 C22.6 26 21.6 31 20 ${H}`, 1)}
      {leaf(c, 21.4, 30, 9, 2.2, 215)}{leaf(c, 21.8, 27.6, 9, 2.2, -36)}{leaf(c, 20.8, 33.6, 7, 2, 190)}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => bract(a + 8, i % 2 ? 12.6 : 10.4, 2.6, 'a' + a))}
      {[22, 67, 112, 157, 202, 247, 292, 337].map(a => bract(a + 8, 7, 2, 'b' + a))}
      {[[0, 0, 2.3], [-3, -1.6, 1.5], [3, -1.4, 1.5], [-1.6, 3, 1.5], [2.4, 2.6, 1.5], [0, -3.6, 1.3]].map(([dx, dy, r], i) => (
        <g key={i}><circle cx={cx + dx} cy={cy + dy} r={r} fill={c.k} /><circle cx={cx + dx} cy={cy + dy} r={r * 0.45} fill="none" stroke={c.p} strokeWidth=".3" strokeDasharray=".4 .4" /></g>
      ))}
    </g>
  )
}

const wheat = (c: Ctx, W: number, H: number): ReactNode => {
  const ear = (x: number, a: number, k: number) => (
    <g key={k} transform={`translate(${x} 31) rotate(${a})`}>
      {c.line('M0 0 V-12', 0.6)}
      {Array.from({ length: 6 }, (_, i) => {
        const y = -12 - i * 2.5
        return <g key={i}>
          <path d={`M0 ${y} C-2.6 ${y - 0.6} -2.8 ${y - 3} -1 ${y - 4} C0 ${y - 3} 0 ${y - 1} 0 ${y} Z M0 ${y} C2.6 ${y - 0.6} 2.8 ${y - 3} 1 ${y - 4} C0 ${y - 3} 0 ${y - 1} 0 ${y} Z`} fill={c.p} stroke={c.k} strokeWidth=".34" strokeLinejoin="round" />
          {c.hatch(`M0 ${y} C2.6 ${y - 0.6} 2.8 ${y - 3} 1 ${y - 4} C0 ${y - 3} 0 ${y - 1} 0 ${y} Z`, { angle: 70, gap: 0.36, sw: 0.15, box: [0, y - 4, 3, y] })}
          {c.line(`M-1 ${y - 4} l-1.4 -4 M1 ${y - 4} l1.4 -4`, 0.16)}
        </g>
      })}
      <path d="M0 -27 C-1 -28.4 -1 -30.4 0 -31.6 C1 -30.4 1 -28.4 0 -27 Z" fill={c.p} stroke={c.k} strokeWidth=".34" />
      {c.line('M0 -31.6 V-36', 0.16)}
    </g>
  )
  return (
    <g>
      {ground(c, W, H)}
      {c.fine(rays(17.2, 31, 6, 30, 30), 0.14)}
      {ear(14.6, -20, 0)}{ear(19.8, 20, 1)}{ear(17.2, 0, 2)}
      {c.line('M13 37 L16 31 M21.4 37 L18.4 31 M17.2 31 V38', 0.6)}
      {/* ribbon */}
      <path d="M13.6 30 h7.2 v2.2 h-7.2 Z" fill={c.k} />
      <path d="M13.6 31 C10 30 8 31.6 6.6 34.6 L9.4 34 L10.4 36.4 C11 33.6 12 32.6 13.6 32.2 Z M20.8 31 C24.4 30 26.4 31.6 27.8 34.6 L25 34 L24 36.4 C23.4 33.6 22.4 32.6 20.8 32.2 Z" fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
    </g>
  )
}

const olive = (c: Ctx, W: number, H: number): ReactNode => {
  const pts: [number, number, number][] = [[10, 21, -1], [16, 18.6, 1], [22, 16.4, -1], [28, 14.2, 1], [34, 12, -1], [40, 10, 1], [46, 8.6, -1], [52, 7.6, 1]]
  return (
    <g>
      {sky(c, W, H, { top: 0.9, bottom: 1.5 })}
      {c.line('M4 24 C16 19 34 12 60 5.6', 0.9)}
      {pts.map(([x, y, s], i) => <g key={i}>{leaf(c, x, y, 8.6 - i * 0.3, 1.5, s < 0 ? -62 - i : 42 + i)}{leaf(c, x + 2.6, y - 0.9, 7.6 - i * 0.3, 1.4, s < 0 ? 46 : -66)}</g>)}
      {leaf(c, 59, 5.8, 5, 1.1, -14)}
      {[[19, 22.4], [31, 18], [26, 9.6], [43, 13.4], [38, 5.6]].map(([x, y], i) => (
        <g key={i}>
          {c.line(`M${x} ${y - 2} l.6 -2.4`, 0.3)}
          <ellipse cx={x} cy={y} rx="1.5" ry="2.1" fill={c.k} transform={`rotate(14 ${x} ${y})`} />
          <path d={`M${x - 0.7} ${y - 0.9} q.5 -.7 1 -.2`} stroke={c.p} strokeWidth=".3" fill="none" />
        </g>
      ))}
      {birds(c, [[8, 6, 0.8], [11.4, 8.2, 0.6]])}
    </g>
  )
}

const poppy = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {sky(c, W, H, { top: 0.9, bottom: 1.6 })}
    {c.line(`M19 20 C18 27 20 33 18 ${H} M31.6 22 C32.6 28 30 34 30.6 ${H} M8.6 23 C9.6 29 8 34 9.6 ${H}`, 0.7)}
    {/* seed head */}
    <path d="M29.4 21.6 C28.6 18.6 29.6 16 31.6 15.6 C33.6 16 34.6 18.6 33.8 21.6 Z" fill={c.p} stroke={c.k} strokeWidth=".38" />
    {c.hatch('M31.6 15.6 C33.6 16 34.6 18.6 33.8 21.6 H31.6 Z', { angle: 90, gap: 0.4, sw: 0.16 })}
    <path d="M28.8 15.8 h5.6 l-1 -1.3 h-3.6 Z" fill={c.k} />
    {/* nodding bud */}
    <path d="M8.6 23 C8.6 20 6.6 18.6 5.4 20" fill="none" stroke={c.k} strokeWidth=".7" />
    <path d="M3.6 20 C3 22.6 4 25 5.6 25.6 C7 24.6 7.4 22 6.6 19.8 Z" fill={c.p} stroke={c.k} strokeWidth=".36" />
    {c.hatch('M3.6 20 C3 22.6 4 25 5.6 25.6 L5.4 20 Z', { angle: 90, gap: 0.36, sw: 0.16 })}
    {/* flower: four crumpled petals */}
    <path d="M19 16 C12 17.6 8.4 13.6 9.6 8.6 C10.4 5.6 13.6 4 16.4 5 C17.4 3 20.6 3 21.6 5 C24.4 4 27.6 5.6 28.4 8.6 C29.6 13.6 26 17.6 19 16 Z" fill={c.p} stroke={c.k} strokeWidth=".42" strokeLinejoin="round" />
    {c.hatch('M19 16 C12 17.6 8.4 13.6 9.6 8.6 C11 12 14 13.6 19 13.4 C24 13.6 27 12 28.4 8.6 C29.6 13.6 26 17.6 19 16 Z', { angle: 86, gap: 0.42, sw: 0.17 })}
    {c.line('M16.4 5 C15.6 8 16.4 11 19 13.4 M21.6 5 C22.4 8 21.6 11 19 13.4 M11 7 C12.6 9.6 15 11.6 18 12.6 M27 7 C25.4 9.6 23 11.6 20 12.6', 0.22)}
    <path d="M14.4 16.2 C13 19 14 21.6 19 21 C24 21.6 25 19 23.6 16.2 C21 17.2 17 17.2 14.4 16.2 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
    {c.hatch('M14.4 16.2 C13 19 14 21.6 19 21 C24 21.6 25 19 23.6 16.2 C21 17.2 17 17.2 14.4 16.2 Z', { angle: 90, gap: 0.5, sw: 0.16 })}
    <ellipse cx="19" cy="13.6" rx="2.6" ry="2" fill={c.k} />
    {c.line(rays(19, 13.6, 0.4, 1.8, 8), 0.2, c.p)}
    {/* cut leaves */}
    {[[18.6, 31, 205, 8], [19.4, 28.6, -30, 7], [30.8, 31.6, -24, 7], [9, 31, 196, 6]].map(([x, y, a, l], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d={lobedLeaf(l, 2.2, 3)} fill={c.p} stroke={c.k} strokeWidth=".32" strokeLinejoin="round" />
        {c.line(`M0 0 H${l}`, 0.2)}
      </g>
    ))}
  </g>
)

// ---------- fauna ----------
const swallow = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {sky(c, W, H, { top: 0.8, bottom: 1.6 })}
    {cloud(c, -3, 37, 15)}{cloud(c, 18, 39.4, 16, true)}
    {/* telegraph wires with the rest of the flock */}
    {c.line('M-1 29.6 C12 31.4 24 31.4 36 29 M-1 32.4 C12 34.2 24 34.2 36 31.8', 0.22)}
    {[[7, 30.2], [10.6, 30.6], [24.6, 30.2]].map(([x, y], i) => <path key={i} d={`M${x} ${y} c-.9 -.4 -1 -2 -.2 -2.9 c.3 -.9 1.4 -.9 1.6 0 c.4 1 .2 2.2 -.4 2.9 l.5 2 l-1 -1.6 Z`} fill={c.k} />)}
    <g transform="translate(17 16) rotate(-24)">
      {/* far wing */}
      <path d="M3.6 1 C2.6 6.6 -1 11.6 -7.6 14.6 C-5.6 9.6 -3.6 5 -2 0.6 Z" fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
      {c.hatch('M3.6 1 C2.6 6.6 -1 11.6 -7.6 14.6 C-5.6 9.6 -3.6 5 -2 0.6 Z', { angle: 70, gap: 0.4, sw: 0.17, base: 0.2, box: [-8, 0, 4, 15] })}
      {/* body with forked tail */}
      <path d="M14 0 C12 -1.9 9 -2.3 6 -1.8 C1 -1.2 -4 -0.8 -8 -0.5 L-19 -4 L-11.6 0 L-19 4 L-8 0.6 C-4 1.6 1 2.4 6 1.9 C9 1.9 12 1.4 14 0 Z" fill={c.k} />
      <path d="M12.6 .5 C9.6 1.6 5.6 1.7 1.6 1.4 C-2 1 -5 .6 -7.6 .3 C-3 0 5 -.1 12.6 .5 Z" fill={c.p} />
      <path d="M13 .1 C11.6 1 10 1.3 8.6 1.2 C9.4 .5 11 -.1 13 .1 Z" fill={c.k} />
      <path d="M14 -.2 L16.4 .2 L14 .7 Z" fill={c.k} />
      <circle cx="11.4" cy="-.7" r=".35" fill={c.p} />
      {/* near wing */}
      <path d="M5.6 -1.4 C3.6 -8.6 -3 -15 -13 -18 C-8.6 -12 -5.6 -6.6 -3.4 -1 Z" fill={c.k} />
      {c.line('M3.6 -2.2 C1 -8 -4 -13 -11 -16.6 M1.6 -1.8 C-1 -7 -4.6 -11 -9.6 -14.4 M-0.6 -1.4 C-2.6 -5.6 -5 -9 -8 -12', 0.2, c.p)}
    </g>
    {birds(c, [[27, 7, 0.8], [30, 9.6, 0.6]])}
  </g>
)

const owl = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {night(c, W, H, [[6, 26], [9.6, 21, 0.35], [37, 27, 0.35], [40, 22], [5, 33, 0.3], [38.6, 34, 0.3], [12, 30, 0.3], [32, 24.6, 0.3]])}
    <path d="M33 9.6 a4 4 0 1 0 4 5.4 a3.2 3.2 0 0 1 -4 -5.4 Z" fill={c.p} />
    {/* branch */}
    <path d={`M-1 ${H - 6} C10 ${H - 9} 30 ${H - 4.6} 45 ${H - 8} V${H - 5.4} C30 ${H - 2} 10 ${H - 6} -1 ${H - 3.6} Z`} fill={c.p} />
    {c.hatch(`M-1 ${H - 6} C10 ${H - 9} 30 ${H - 4.6} 45 ${H - 8} V${H - 5.4} C30 ${H - 2} 10 ${H - 6} -1 ${H - 3.6} Z`, { angle: 8, gap: 0.5, sw: 0.2 })}
    <path d={`M36 ${H - 7} C38 ${H - 11} 41 ${H - 12} 43 ${H - 11.6} C40 ${H - 10} 39 ${H - 8} 38.6 ${H - 6.6} Z`} fill={c.p} />
    {/* body */}
    <path d={`M22 10.6 C14.6 10.6 12.6 17 12.6 23 C12.6 30 16 ${H - 6.4} 22 ${H - 6.4} C28 ${H - 6.4} 31.4 30 31.4 23 C31.4 17 29.4 10.6 22 10.6 Z`} fill={c.p} />
    {c.hatch(`M12.6 23 C12.6 30 16 ${H - 6.4} 19 ${H - 6.6} C16.6 31 15.6 25 16.4 20.6 Z M31.4 23 C31.4 30 28 ${H - 6.4} 25 ${H - 6.6} C27.4 31 28.4 25 27.6 20.6 Z`, { angle: 70, gap: 0.42, sw: 0.2, cross: 110, base: 0.25 })}
    {/* breast feathers */}
    {c.line([0, 1, 2, 3].map(r => [0, 1, 2, 3].map(i => `M${17.6 + i * 2.4 + (r % 2) * 1.2} ${22 + r * 2.6} q1.1 2 2.2 0`).join('')).join(''), 0.25)}
    {/* ear tufts, face discs, beak */}
    <path d="M14.6 14 L13.6 8.4 L18.6 11.4 Z M29.4 14 L30.4 8.4 L25.4 11.4 Z" fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
    <circle cx="18.4" cy="16.6" r="3.8" fill={c.p} stroke={c.k} strokeWidth=".4" /><circle cx="25.6" cy="16.6" r="3.8" fill={c.p} stroke={c.k} strokeWidth=".4" />
    {c.line(rays(18.4, 16.6, 2.2, 3.6, 14) + rays(25.6, 16.6, 2.2, 3.6, 14), 0.18)}
    <circle cx="18.4" cy="16.6" r="1.9" fill={c.k} /><circle cx="25.6" cy="16.6" r="1.9" fill={c.k} />
    <circle cx="19" cy="16" r=".55" fill={c.p} /><circle cx="26.2" cy="16" r=".55" fill={c.p} />
    <path d="M22 17.6 L23 20.6 L22 22 L21 20.6 Z" fill={c.k} />
    <path d={`M22 10.6 C14.6 10.6 12.6 17 12.6 23 C12.6 30 16 ${H - 6.4} 22 ${H - 6.4} C28 ${H - 6.4} 31.4 30 31.4 23 C31.4 17 29.4 10.6 22 10.6 Z`} fill="none" stroke={c.k} strokeWidth=".45" />
    {/* talons */}
    <path d={`M18 ${H - 7.4} v2.4 M19.4 ${H - 7.2} v2.4 M20.8 ${H - 7} v2.4 M23.2 ${H - 7} v2.4 M24.6 ${H - 7.2} v2.4 M26 ${H - 7.4} v2.4`} stroke={c.k} strokeWidth=".7" strokeLinecap="round" />
  </g>
)

const stag = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 5
  const body = 'M24.2 4.6 L25 3 L25.8 4.6 C27 5 28.6 6.6 29.8 8.2 C30 8.9 29.4 9.4 28.8 9.2 L26.6 8.8 C25.8 9.6 25.2 10 24.8 10.2 C24.4 12 23.6 13.6 22.6 14.6 C22.4 15.6 22 16.2 21.4 16.6 L21.6 20.6 L21.2 24 L21.8 24.8 H20 L20 20.6 L19.4 16.8 L18.4 16.8 L18.6 20.8 L18.2 24 L18.8 24.8 H17 L17 20.6 L16.6 16.4 C14 17 11.6 16.8 10 16.2 L10.4 19.4 L9.6 22 L10 24 L10.6 24.8 H8.6 L8.4 22 L7.2 19 L7.4 16 C6.2 15 5.8 13.4 6.2 12 L5 12.6 L5.8 11 C7 10.2 9 10 11 10.2 C14 10 17.6 10.2 20 10 C21.6 8.6 22.8 6.6 24.2 4.6 Z'
  return (
    <g>
      {sky(c, W, g - 4)}
      {cloud(c, 1, 8, 12)}
      {c.hatch(`M-1 ${g} L8 ${g - 14} L14 ${g - 8} L24 ${g - 19} L32 ${g - 9} L38 ${g - 13} L45 ${g - 6} V${g} Z`, { angle: 62, gap: 0.7, sw: 0.17 })}
      {c.line(`M-1 ${g} L8 ${g - 14} L14 ${g - 8} L24 ${g - 19} L32 ${g - 9} L38 ${g - 13} L45 ${g - 6}`, 0.28)}
      {pine(c, 4, g, 11)}{pine(c, 8, g, 8)}{pine(c, 40.6, g, 10)}
      {/* the rock */}
      <path d={`M6 ${H} L11 ${g - 1.4} L18 ${g - 2.4} L30 ${g - 2} L36 ${g + 1} L40 ${H} Z`} fill={c.p} />
      {c.hatch(`M6 ${H} L11 ${g - 1.4} L18 ${g - 2.4} L30 ${g - 2} L36 ${g + 1} L40 ${H} Z`, { angle: 62, gap: 0.55, sw: 0.2, cross: 118, base: 0.15 })}
      {c.line(`M6 ${H} L11 ${g - 1.4} L18 ${g - 2.4} L30 ${g - 2} L36 ${g + 1} L40 ${H}`, 0.4)}
      <g transform={`translate(4.6 ${g - 2.2 - 24.8 * 0.96}) scale(.96)`}>
        <path d="M11 16 L12.8 19.4 L12.2 24 L12.8 24.8 H11 L10.8 20 L9.2 16.6 Z" fill={c.tint(0.55)} />
        <path d={body} fill={c.k} />
        {c.line('M24.6 4.4 C23.4 1.6 20.6 0.4 19.4 -3.4 M22.9 1.4 L20.2 1.8 M21.2 -0.6 L18.4 -1 M23.9 3 L25.2 0 M25 4.2 C25.6 1.4 27.4 -0.4 27.6 -3.8 M26.2 1.2 L28.6 0.4 M27.2 -1.2 L29.4 -2.6', 0.5)}
        <circle cx="27.2" cy="6.6" r=".35" fill={c.p} />
        <path d="M22.6 14.6 C21.4 15.4 19.6 15.6 18.4 15" fill="none" stroke={c.p} strokeWidth=".3" />
        {c.line('M9 11.6 C8 12.6 7.6 14 8 15.4', 0.25, c.p)}
      </g>
    </g>
  )
}

const butterfly = (c: Ctx, W: number, H: number): ReactNode => {
  const fore = 'M17.6 18 C14 10 9 5.6 3.6 6.6 C1.4 9.6 2.4 15 6.6 18.4 C10 20.4 14 20 17.6 18 Z'
  const hind = 'M17.4 19 C13.6 20 9 21.6 6.6 25 C5.6 28.6 8 32.4 11.6 32 C12 34 13.6 34.6 14.4 33 C16.6 29.6 17.6 24 17.4 19 Z'
  return (
    <g>
      {ground(c, W, H)}
      {/* sprig */}
      {c.line('M3 40 C10 38 20 37.6 31 39', 0.5)}
      {leaf(c, 8, 38.6, 6, 1.6, -150)}{leaf(c, 24, 38, 6, 1.6, -30)}
      {[1, -1].map(s => (
        <g key={s} transform={s < 0 ? `translate(${W} 0) scale(-1 1)` : undefined}>
          <path d={hind} fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
          {c.hatch(hind, { angle: 70, gap: 0.5, sw: 0.16 })}
          <path d="M6.6 25 C5.6 28.6 8 32.4 11.6 32 C12 34 13.6 34.6 14.4 33 C12 32 9 29.6 8.6 25.6 Z" fill={c.k} />
          <circle cx="11.4" cy="26" r="1.5" fill={c.p} stroke={c.k} strokeWidth=".3" /><circle cx="11.4" cy="26" r=".6" fill={c.k} />
          {c.line('M17.2 19.4 L8 25.6 M17.2 19.6 L10.6 30 M17.2 20 L13.6 32', 0.2)}
          <path d={fore} fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
          {c.hatch('M17.6 18 C14 10 9 5.6 3.6 6.6 C6.6 9.6 10 13 13 18.6 Z', { angle: 40, gap: 0.45, sw: 0.16 })}
          <path d="M3.6 6.6 C1.4 9.6 2.4 15 6.6 18.4 C5 14.6 4.4 10.4 5.6 7 Z" fill={c.k} />
          <circle cx="8.4" cy="11" r="1.7" fill={c.k} /><circle cx="8.4" cy="11" r=".7" fill={c.p} />
          <circle cx="4.6" cy="10" r=".5" fill={c.p} /><circle cx="4.4" cy="12.6" r=".5" fill={c.p} /><circle cx="5.4" cy="15" r=".5" fill={c.p} />
          {c.line('M17.4 18 L5 8.4 M17.4 18 L4 13 M17.4 18.2 L7 17.6 M17.2 17.6 L10 7.6', 0.2)}
          {c.line('M17 13.4 C16 9 14.6 6.6 12.6 5', 0.25)}
          <circle cx="12.5" cy="4.9" r=".55" fill={c.k} />
        </g>
      ))}
      <path d="M17.2 12.6 C18.4 14 18.4 16 17.9 18 C18.6 22 18.4 27 17.2 31 C16 27 15.8 22 16.5 18 C16 16 16 14 17.2 12.6 Z" fill={c.k} />
      {c.line('M16.6 20 h1.2 M16.5 22.6 h1.4 M16.5 25.2 h1.4 M16.7 27.6 h1', 0.2, c.p)}
    </g>
  )
}

const trout = (c: Ctx, W: number, H: number): ReactNode => {
  const fish = 'M56 13 C52 9.6 46 7.6 38 7.6 C29 7.6 21 9.6 14.6 12.4 L7 8 C7.6 11 7.6 14.6 7 17.6 L14.6 14.4 C21 17.6 29 19.6 38 19.4 C46 19.4 52 16.6 56 13 Z'
  return (
    <g>
      {c.hatch(rect(0, 0, W, H), { angle: 0, gap: [0.6, 1.2], sw: 0.2, wave: [0.3, 5], base: 0.06, box: [-2, 0, W + 2, H] })}
      {/* reeds and bubbles */}
      {c.line(`M4 ${H} C5 20 4 14 6.6 6 M7 ${H} C8 22 9 18 11 12 M59 ${H} C58.6 20 60 14 58 7 M61.6 ${H} C61 22 62.6 18 62.6 13`, 0.5)}
      <circle cx="60" cy="5" r=".9" fill={c.p} stroke={c.k} strokeWidth=".25" /><circle cx="61.6" cy="8.6" r=".6" fill={c.p} stroke={c.k} strokeWidth=".25" />
      {/* fins */}
      <path d="M30 8 C31 4.6 36 3.6 40 5 L39 8 Z M44 18.6 l-1 3.4 l-4.4 -1.6 l1 -2 Z M28 18.6 l-2.6 3.6 l-3.4 -2.4 l2.4 -2 Z M24 9.4 l-2 -2 l-2.6 2.8 Z" fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
      {c.hatch('M30 8 C31 4.6 36 3.6 40 5 L39 8 Z M44 18.6 l-1 3.4 l-4.4 -1.6 l1 -2 Z M28 18.6 l-2.6 3.6 l-3.4 -2.4 l2.4 -2 Z', { angle: 75, gap: 0.5, sw: 0.16 })}
      <path d={fish} fill={c.p} />
      {c.hatch('M56 13 C52 9.6 46 7.6 38 7.6 C29 7.6 21 9.6 14.6 12.4 C24 10.6 40 10.6 56 13 Z', { angle: 0, gap: 0.36, sw: 0.2, base: 0.25 })}
      {c.hatch('M14.6 14.4 C21 17.6 29 19.6 38 19.4 C46 19.4 52 16.6 56 13 C44 16.6 28 16.6 14.6 14.4 Z', { angle: 0, gap: 0.6, sw: 0.14 })}
      <path d={fish} fill="none" stroke={c.k} strokeWidth=".45" strokeLinejoin="round" />
      {c.hatch('M14.6 12.4 L7 8 C7.6 11 7.6 14.6 7 17.6 L14.6 14.4 Z', { angle: 0, gap: 0.5, sw: 0.18 })}
      {c.line('M14.6 13.4 C26 13 40 13 49 13.4 M47.6 9.6 C46 12 46 14.6 47.6 17.2', 0.25)}
      {[[18, 11.4], [21, 12.4], [24, 10.6], [27, 12], [30, 10.4], [33, 11.8], [36, 10], [39, 11.6], [42, 10.4], [25, 14.6], [31, 15], [37, 15], [43, 13.8], [20.6, 14.2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r=".5" fill={c.k} />)}
      <circle cx="51.4" cy="11.8" r="1" fill={c.p} stroke={c.k} strokeWidth=".3" /><circle cx="51.6" cy="11.8" r=".45" fill={c.k} />
      {c.line('M56 13 L53.4 13.6', 0.3)}
      {/* a fly on the line */}
      {c.line('M64 0 C60 6 58 10 57 12.4', 0.16)}
      {/* river bed */}
      {c.hatch(`M-1 ${H} V${H - 3} C10 ${H - 5} 20 ${H - 2} 30 ${H - 3.4} C42 ${H - 5} 54 ${H - 2.4} 65 ${H - 3.6} V${H} Z`, { angle: 30, gap: 0.5, sw: 0.2, cross: -30, base: 0.2 })}
    </g>
  )
}

const heron = (c: Ctx, W: number, H: number): ReactNode => {
  const wl = H - 8
  return (
    <g>
      {sky(c, W, wl)}
      {c.fine(rays(35, wl, 4, 14, 20, 0.05), 0.18)}
      <path d={`M31.4 ${wl} a3.6 3.6 0 0 1 7.2 0 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      {cloud(c, 26, 8.6, 12)}
      {sea(c, W, wl, H, { gap: [0.6, 1.2] })}
      {/* reeds */}
      {c.line(`M4 ${H} C4.6 ${wl - 6} 4 ${wl - 12} 6 ${wl - 18} M7 ${H} C7 ${wl - 4} 8 ${wl - 9} 7.6 ${wl - 14} M10 ${H} C10 ${wl - 2} 11.6 ${wl - 6} 12.6 ${wl - 10} M38 ${H} C38 ${wl - 4} 39 ${wl - 9} 40.6 ${wl - 13} M41 ${H} C41 ${wl - 3} 41 ${wl - 7} 40 ${wl - 9.6}`, 0.5)}
      <path d={`M5.4 ${wl - 17.4} l1.2 -4 l1 4.2 Z M7 ${wl - 13.6} l.9 -3.6 l.9 3.6 Z M40 ${wl - 12.6} l1.2 -3.6 l.6 3.8 Z`} fill={c.k} />
      {/* legs */}
      {c.line(`M20 ${wl - 7} L19.4 ${wl + 3.6} M22.6 ${wl - 7} L24 ${wl - 2} L23 ${wl + 3.6}`, 0.5)}
      {/* body, neck, head */}
      <path d={`M13 ${wl - 8} C14 ${wl - 14.6} 20 ${wl - 16.6} 25 ${wl - 14} C26.6 ${wl - 17} 27 ${wl - 20} 25.4 ${wl - 22.6} C24 ${wl - 25} 24.6 ${wl - 28} 27.6 ${wl - 29} C29 ${wl - 29.4} 30.4 ${wl - 28.8} 31 ${wl - 28} L37 ${wl - 27} L31 ${wl - 26.4} C29.6 ${wl - 26} 28.4 ${wl - 26.4} 28 ${wl - 25} C29.6 ${wl - 22} 29.6 ${wl - 17.6} 27.4 ${wl - 13} C27 ${wl - 9.6} 24 ${wl - 7} 20 ${wl - 6.6} C17 ${wl - 6.4} 14.6 ${wl - 7} 13 ${wl - 8} Z`} fill={c.p} stroke={c.k} strokeWidth=".42" strokeLinejoin="round" />
      {c.hatch(`M13 ${wl - 8} C14 ${wl - 14.6} 20 ${wl - 16.6} 25 ${wl - 14} C25 ${wl - 10} 20 ${wl - 8} 13 ${wl - 8} Z`, { angle: 20, gap: 0.42, sw: 0.18, base: 0.2 })}
      {c.line(`M15 ${wl - 9.6} C18 ${wl - 9.4} 21 ${wl - 10.4} 24 ${wl - 12.6} M14.6 ${wl - 11.6} C18 ${wl - 11.6} 21 ${wl - 12.6} 24 ${wl - 14}`, 0.22)}
      <path d={`M13 ${wl - 8} L8.6 ${wl - 6} L14 ${wl - 9.6} Z`} fill={c.k} />
      <path d={`M27.6 ${wl - 28.6} C26 ${wl - 29.6} 23.6 ${wl - 29} 21.6 ${wl - 27.4} C24 ${wl - 27.6} 26 ${wl - 27.6} 27.6 ${wl - 27.6} Z`} fill={c.k} />
      <circle cx="29" cy={wl - 27.6} r=".4" fill={c.k} />
      {c.line(`M26 ${wl - 14} C26 ${wl - 12} 25.4 ${wl - 10} 24.4 ${wl - 8.6} M27 ${wl - 13} C27 ${wl - 11.6} 26.6 ${wl - 10} 26 ${wl - 9}`, 0.2)}
      {/* ripples */}
      {c.line(`M16 ${wl + 3.6} q3.4 -1.4 6.8 0 M21 ${wl + 4.6} q2.4 -1 4.8 0`, 0.35)}
    </g>
  )
}

// ---------- the heavens ----------
const sunFace = (c: Ctx, W: number, H: number): ReactNode => {
  const cx = W / 2, cy = H / 2
  return (
    <g>
      {ground(c, W, H)}
      {Array.from({ length: 16 }, (_, i) => i % 2
        ? <path key={i} d={`M${cx - 1.3} ${cy - 9.6} C${cx - 2.6} ${cy - 12.4} ${cx + 1.6} ${cy - 14} ${cx} ${cy - 17.6} C${cx + 3} ${cy - 14} ${cx - 0.6} ${cy - 12.4} ${cx + 1.3} ${cy - 9.6} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" transform={`rotate(${i * 22.5} ${cx} ${cy})`} />
        : <path key={i} d={`M${cx - 1.9} ${cy - 9.4} L${cx} ${cy - 19.4} L${cx + 1.9} ${cy - 9.4} Z`} fill={c.k} transform={`rotate(${i * 22.5} ${cx} ${cy})`} />)}
      <circle cx={cx} cy={cy} r="9.8" fill={c.p} stroke={c.k} strokeWidth=".5" />
      {c.hatch(`M${cx + 2} ${cy - 9.6} A9.8 9.8 0 0 1 ${cx + 2} ${cy + 9.6} A13 13 0 0 0 ${cx + 2} ${cy - 9.6} Z`, { angle: 90, gap: 0.42, sw: 0.16 })}
      {/* face */}
      {c.line(`M${cx - 5.6} ${cy - 3} q1.8 -1.6 3.8 -.2 M${cx + 1.8} ${cy - 3.2} q2 -1.4 3.8 .2`, 0.45)}
      <path d={`M${cx - 5} ${cy - 1.4} q1.5 -1.3 3 0 q-1.5 1.1 -3 0 Z M${cx + 2} ${cy - 1.4} q1.5 -1.3 3 0 q-1.5 1.1 -3 0 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      <circle cx={cx - 3.5} cy={cy - 1.4} r=".6" fill={c.k} /><circle cx={cx + 3.5} cy={cy - 1.4} r=".6" fill={c.k} />
      {c.line(`M${cx - 0.2} ${cy - 2} C${cx - 0.8} ${cy + 0.6} ${cx - 1.6} ${cy + 1.8} ${cx - 0.8} ${cy + 2.4} L${cx + 0.8} ${cy + 2.4}`, 0.35)}
      {c.line(`M${cx - 3.4} ${cy + 4.6} C${cx - 1.6} ${cy + 6.2} ${cx + 1.6} ${cy + 6.2} ${cx + 3.4} ${cy + 4.6} M${cx - 3.8} ${cy + 4.2} l.6 .6 M${cx + 3.8} ${cy + 4.2} l-.6 .6`, 0.4)}
      {c.line(`M${cx - 1.4} ${cy + 7.4} q1.4 .6 2.8 0`, 0.25)}
      <circle cx={cx - 5.8} cy={cy + 2.4} r="1.2" fill="none" stroke={c.k} strokeWidth=".2" strokeDasharray=".5 .4" /><circle cx={cx + 5.8} cy={cy + 2.4} r="1.2" fill="none" stroke={c.k} strokeWidth=".2" strokeDasharray=".5 .4" />
    </g>
  )
}

const moon = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {night(c, W, H, [[6, 9, 0.5], [10, 16, 0.35], [38, 8, 0.4], [36, 20, 0.35], [40, 30, 0.45], [5, 28, 0.4], [33, 34, 0.3], [9, 34, 0.3], [30, 12, 0.3]])}
    {[[34, 14], [8, 22], [37, 26]].map(([x, y], i) => <polygon key={i} points={starPoints(x, y, 1.8, 0.7, 4, 0)} fill={c.p} />)}
    {/* crescent with a profile */}
    <path d="M25 6.6 C16.6 6 10.4 12.4 10.4 20.4 C10.4 28.4 16.6 34.6 25 34 C20.6 31.6 18.4 28.6 18 26.4 C19.4 26.6 20.4 26 20.2 25 L19.6 24 C20.2 23.6 20.2 23 19.8 22.6 C20.4 22 20.2 21.4 19.6 21.2 L21.8 19.6 C21.8 18.6 20 16.6 19.6 15.4 C19.6 12 21.6 8.6 25 6.6 Z" fill={c.p} />
    {c.hatch('M25 6.6 C16.6 6 10.4 12.4 10.4 20.4 C10.4 28.4 16.6 34.6 25 34 C17 32 13.4 26.6 13.4 20.4 C13.4 14 17 8.6 25 6.6 Z', { angle: 60, gap: 0.5, sw: 0.18 })}
    {c.line('M17 17 q1.2 -1 2.4 -.2', 0.35)}
    <circle cx="18" cy="18.4" r=".5" fill={c.k} />
    {c.line('M17.4 27.6 C16.6 28 16 28 15.4 27.6', 0.25)}
    {/* cloud wisps */}
    <path d={`M-1 ${H - 2} q4 -4 8 -1.6 q4 -3.4 8 -.6 q5 -3 9 .4 q5 -2.6 9 0 q4 -2 8 .6 V${H + 1} H-1 Z`} fill={c.p} />
    {c.hatch(`M-1 ${H - 2} q4 -4 8 -1.6 q4 -3.4 8 -.6 q5 -3 9 .4 q5 -2.6 9 0 q4 -2 8 .6 V${H + 1} H-1 Z`, { angle: 0, gap: 0.5, sw: 0.18 })}
  </g>
)

const comet = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {night(c, W, H, [[4, 5], [9, 12, 0.35], [15, 4, 0.3], [56, 15, 0.4], [60, 6, 0.3], [50, 20, 0.3], [6, 18, 0.3], [30, 17, 0.3], [20, 14, 0.35], [61, 19, 0.3]])}
    {/* the tail */}
    <path d="M47 6.6 C36 5 22 7 8 14.6 C24 11 38 10 47.6 9.4 Z" fill={c.p} />
    {c.hatch('M47 6.6 C36 5 22 7 8 14.6 C24 11 38 10 47.6 9.4 Z', { angle: -12, gap: [0.3, 0.9], sw: 0.18, box: [8, 4, 48, 15] })}
    <path d="M47.4 7 C40 3.6 30 2.4 18 3.6 C30 4.6 40 6 47 8 Z" fill={c.p} opacity=".8" />
    <circle cx="48.6" cy="8" r="2.5" fill={c.p} />
    {c.line(rays(48.6, 8, 3.2, 5, 10, 0.3), 0.25, c.p)}
    {/* the town looking up */}
    <path d={`M-1 ${H} V${H - 5} h4 v-2 h3 v2 h3 v-5 l1.6 -2.4 l1.6 2.4 v5 h4 v-3 h5 v3 h3 v-7 h1.4 v-2 h1.2 v2 h1.4 v7 h4 v-2.6 l2.6 -1.6 l2.6 1.6 v2.6 h4 v-4 h4 v4 h3 v-6 l1.4 -2 l1.4 2 v6 h4 V${H} Z`} fill={c.p} />
    {c.hatch(`M-1 ${H} V${H - 5} h4 v-2 h3 v2 h3 v-5 l1.6 -2.4 l1.6 2.4 v5 h4 v-3 h5 v3 h3 v-7 h1.4 v-2 h1.2 v2 h1.4 v7 h4 v-2.6 l2.6 -1.6 l2.6 1.6 v2.6 h4 v-4 h4 v4 h3 v-6 l1.4 -2 l1.4 2 v6 h4 V${H} Z`, { angle: 90, gap: 0.6, sw: 0.2, base: 0.2 })}
    <path d={`M5 ${H - 3} h1 m10 1 h1 m2 0 h1 m9 -2 h1 m10 2 h1 m9 -1 h1 m2 0 h1`} stroke={c.k} strokeWidth=".8" />
  </g>
)

const saturn = (c: Ctx, W: number, H: number): ReactNode => {
  const cx = W / 2, cy = H / 2
  return (
    <g>
      {night(c, W, H, [[5, 16], [8, 24, 0.3], [29, 13, 0.35], [27, 31, 0.4], [10, 31, 0.3], [24, 8, 0.3], [12, 9, 0.35]])}
      <polygon points={starPoints(27, 9.6, 1.6, 0.6, 4, 0)} fill={c.p} /><polygon points={starPoints(7, 30.6, 1.4, 0.5, 4, 0)} fill={c.p} />
      <g transform={`rotate(-20 ${cx} ${cy})`}>
        {/* far ring */}
        <path d={ell(cx, cy, 15.6, 4.4)} fill="none" stroke={c.p} strokeWidth="2.4" />
        <path d={ell(cx, cy, 15.6, 4.4)} fill="none" stroke={c.k} strokeWidth=".3" />
        {/* globe */}
        <circle cx={cx} cy={cy} r="8.4" fill={c.p} />
        {c.hatch(`M${cx - 8.4} ${cy} A8.4 8.4 0 0 0 ${cx + 8.4} ${cy} A12 12 0 0 1 ${cx - 8.4} ${cy} Z`, { angle: 0, gap: 0.5, sw: 0.2, box: [cx - 9, cy, cx + 9, cy + 9] })}
        {c.line(`M${cx - 7.6} ${cy - 3.6} Q${cx} ${cy - 2} ${cx + 7.6} ${cy - 3.6} M${cx - 8.2} ${cy - 1.2} Q${cx} ${cy + 0.6} ${cx + 8.2} ${cy - 1.2} M${cx - 6} ${cy - 5.9} Q${cx} ${cy - 4.6} ${cx + 6} ${cy - 5.9}`, 0.22)}
        <circle cx={cx} cy={cy} r="8.4" fill="none" stroke={c.k} strokeWidth=".4" />
        {/* near ring */}
        <path d={`M${cx - 15.6} ${cy} A15.6 4.4 0 0 0 ${cx + 15.6} ${cy}`} fill="none" stroke={c.p} strokeWidth="2.4" />
        <path d={`M${cx - 15.6} ${cy} A15.6 4.4 0 0 0 ${cx + 15.6} ${cy} M${cx - 14.4} ${cy - 0.2} A14.4 3.6 0 0 0 ${cx + 14.4} ${cy - 0.2}`} fill="none" stroke={c.k} strokeWidth=".28" />
      </g>
    </g>
  )
}

const wain = (c: Ctx, W: number, H: number): ReactNode => {
  const st: [number, number, number][] = [[5, 9, 1.5], [12.6, 12.6, 1.3], [19, 17, 1.4], [25.6, 19.6, 1.2], [28, 26.6, 1.3], [38, 27.6, 1.5], [38.6, 19.4, 1.4]]
  return (
    <g>
      {night(c, W, H, [[8, 26], [14, 30, 0.3], [33, 8, 0.35], [40, 12, 0.3], [22, 8, 0.3], [5, 18, 0.3], [20, 29, 0.3], [41, 32, 0.3], [30, 13, 0.25]])}
      {/* celestial grid */}
      {c.line(`M-1 6 Q22 12 45 6 M-1 16 Q22 22 45 16 M-1 26 Q22 32 45 26 M8 -1 Q5 17 8 ${H + 1} M22 -1 V${H + 1} M36 -1 Q39 17 36 ${H + 1}`, 0.14, c.p, 0.5)}
      {c.line('M5 9 L12.6 12.6 L19 17 L25.6 19.6 L28 26.6 L38 27.6 L38.6 19.4 L25.6 19.6', 0.3, c.p)}
      {st.map(([x, y, r], i) => <polygon key={i} points={starPoints(x, y, r * 1.5, r * 0.55, 6, 0)} fill={c.p} />)}
      {c.text('α', 41.6, 18.6, 2.6, { font: 'serif', fill: c.p })}{c.text('η', 3, 6.6, 2.6, { font: 'serif', fill: c.p })}
      {/* pointer to the pole star */}
      {c.line('M38.6 19.4 L39.6 6', 0.2, c.p, 0.7)}
      <polygon points={starPoints(39.8, 4, 2.2, 0.7, 8, 0)} fill={c.p} />
    </g>
  )
}

const observatory = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {night(c, W, H, [[6, 5], [12, 10, 0.35], [20, 4, 0.3], [50, 6, 0.4], [58, 12, 0.3], [44, 13, 0.3], [30, 6, 0.3], [60, 4, 0.3], [4, 13, 0.3]])}
    <path d="M52 8.6 a3.4 3.4 0 1 0 3.2 4.6 a2.7 2.7 0 0 1 -3.2 -4.6 Z" fill={c.p} />
    <polygon points={starPoints(14, 5.6, 1.8, 0.6, 4, 0)} fill={c.p} />
    {/* hill */}
    <path d={`M-1 ${H} V${H - 4} C12 ${H - 8} 24 ${H - 9} 32 ${H - 8.6} C44 ${H - 9} 54 ${H - 7} 65 ${H - 3} V${H} Z`} fill={c.p} />
    {c.hatch(`M-1 ${H} V${H - 4} C12 ${H - 8} 24 ${H - 9} 32 ${H - 8.6} C44 ${H - 9} 54 ${H - 7} 65 ${H - 3} V${H} Z`, { angle: 24, gap: 0.5, sw: 0.2, cross: -30, base: 0.3 })}
    {/* building and dome */}
    <path d={`M22 ${H - 8.4} v-5.6 h20 v5.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
    {c.hatch(`M22 ${H - 8.4} v-5.6 h20 v5.6 Z`, { angle: 90, gap: 0.7, sw: 0.17 })}
    <path d={`M24 ${H - 9.6} v-2.6 h1.6 v2.6 Z M27.6 ${H - 9.6} v-2.6 h1.6 v2.6 Z M35 ${H - 9.6} v-2.6 h1.6 v2.6 Z M38.6 ${H - 9.6} v-2.6 h1.6 v2.6 Z M31 ${H - 8.4} v-3.6 a1 1 0 0 1 2 0 v3.6 Z`} fill={c.k} />
    <path d={`M25 ${H - 14} a7 7 0 0 1 14 0 Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
    {c.hatch(`M32 ${H - 21} a7 7 0 0 1 7 7 h-5 a8 8 0 0 0 -2 -7 Z`, { angle: 60, gap: 0.42, sw: 0.18 })}
    <path d={`M29.6 ${H - 14} C29.6 ${H - 18} 30.6 ${H - 20.4} 32.4 ${H - 21} L34 ${H - 20.6} C32.4 ${H - 19.6} 31.8 ${H - 17.6} 31.8 ${H - 14} Z`} fill={c.k} />
    {/* telescope poking through the slit */}
    <path d={`M30.4 ${H - 17.6} L18.6 ${H - 25} L19.6 ${H - 26.4} L31.4 ${H - 19.2} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
    <path d={`M17.6 ${H - 25} l1.6 -2.4 l1.2 .8 l-1.6 2.4 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
    {pine(c, 8, H - 5, 8, c.k)}{pine(c, 12, H - 6, 6, c.k)}{pine(c, 54, H - 6.4, 7, c.k)}
  </g>
)

// ---------- allegories ----------
const HEAD = 'M19 5.2 C14.6 5 11.8 7.6 11.2 11 C11 12.4 10.6 13.4 10.4 14.4 L7.6 19.6 C7.4 20.2 7.8 20.6 8.6 20.7 L9.4 20.9 C9.2 21.6 9 22 9 22.6 C9 23 9.4 23.2 9.8 23.4 L9.3 24.2 C9.6 24.6 10 24.8 10 25.2 C10 25.8 9.6 26.2 9.7 27 C9.8 28.6 10.8 29.6 12.6 29.9 C14 30.1 15 30 15.8 29.6 C16.2 31.4 16 33.2 14.6 35 C13.6 36.2 12.4 37 11 37.8 C17 40.6 26 40.4 32 37.6 C30.4 35.6 28.6 32.6 28.4 29.4 C28.2 26 28.8 23 29.4 20 C30.2 15 28.6 10.4 25.4 7.6 C23.6 6 21.4 5.2 19 5.2 Z'
const HAIR = 'M19 5.2 C14.6 5 11.8 7.6 11.2 11 C13.6 10.4 15.6 11.4 16.6 13.6 C17 15.6 16.6 17.4 17.6 18.6 C19 18 20.6 18.4 21.4 19.6 C22 21 21.6 22.6 20.6 23.6 C22 24.6 24 24.6 25 23.6 C24.6 26 25.6 28 28.4 29.4 C28.2 26 28.8 23 29.4 20 C30.2 15 28.6 10.4 25.4 7.6 C23.6 6 21.4 5.2 19 5.2 Z'

type Headgear = 'laurel' | 'wheat' | 'wings' | 'towers' | 'none'

function head(c: Ctx, gear: Headgear, o: { cameo?: boolean } = {}): ReactNode {
  const leafD = 'M0 0 C1 -1.6 3.4 -1.9 5 -0.6 C3.6 0.8 1.2 1 0 0 Z'
  const wreath: [number, number, number][] = [[13.4, 9.6, -160], [15, 8, -140], [17.4, 7.2, -118], [20, 7.4, -96], [22.6, 8.4, -74], [24.6, 10.2, -54], [26, 12.6, -36], [26.6, 15.4, -18], [13.6, 10.6, -128], [16, 9.6, -104], [18.8, 9.6, -80], [21.4, 10.8, -58], [23.4, 12.8, -40], [24.4, 15.4, -22]]
  return (
    <g>
      <path d={HEAD} fill={c.p} />
      {!o.cameo && <>
        {/* modelling: cheek, jaw, neck */}
        {c.hatch('M16.6 16 C18 20 17.6 25 15.8 29.6 C16.2 31.4 16 33.2 14.6 35 C18 36 24 35 28.4 29.4 C24 29 20 26 21.4 19.6 Z', { angle: 62, gap: 0.5, sw: 0.16 })}
        {c.hatch('M15.8 29.6 C16.2 31.4 16 33.2 14.6 35 C13.6 36.2 12.4 37 11 37.8 C17 40.6 26 40.4 32 37.6 C30.4 35.6 28.6 32.6 28.4 29.4 C24 33 19 33 15.8 29.6 Z', { angle: 120, gap: 0.55, sw: 0.16 })}
        {c.hatch('M12 13.4 C12.6 14.4 12.6 16 11.6 17 L10.6 15 Z M10.6 25.6 C11.6 26.6 12.6 26.6 13.6 26 C13 27.6 11.6 28.4 10 27.6 Z', { angle: 40, gap: 0.36, sw: 0.15 })}
      </>}
      <path d={HAIR} fill={o.cameo ? c.p : c.k} />
      {!o.cameo && c.line('M12.6 9.6 C15 8.6 18 9.6 19 12.6 C19.6 14.6 19 16.6 20 18 M15 7 C19 6.4 22.6 8.6 23.6 12.6 C24.2 15.6 23.4 18.6 24.6 21 M20 5.6 C24.6 6.6 27.6 11 27.6 16 C27.6 20 26.6 23.6 27.4 27 M22.4 20.6 C23.4 21.6 23.4 23 22.6 24', 0.24, c.p)}
      <path d={HEAD} fill="none" stroke={c.k} strokeWidth={o.cameo ? 0.3 : 0.42} strokeLinejoin="round" />
      {o.cameo && c.line('M12.6 9.6 C15 8.6 18 9.6 19 12.6 C19.6 14.6 19 16.6 20 18 M15 7 C19 6.4 22.6 8.6 23.6 12.6 C24.2 15.6 23.4 18.6 24.6 21 M20 5.6 C24.6 6.6 27.6 11 27.6 16 C27.6 20 26.6 23.6 27.4 27 M16.6 13.6 C17 15.6 16.6 17.4 17.6 18.6 C19 18 20.6 18.4 21.4 19.6 C22 21 21.6 22.6 20.6 23.6 M15.8 29.6 C17 28.6 18 27 18.4 25', 0.22)}
      {/* eye, brow, nostril, lips, ear */}
      {c.line('M11 14.2 C12 13.4 13.4 13.4 14.4 14', 0.35)}
      <path d="M11.4 15.6 C12.2 14.9 13.2 14.9 14 15.6 C13.2 16.1 12.2 16.1 11.4 15.6 Z" fill={c.k} />
      {c.line('M9.4 20.9 C9.8 20.6 10.2 20.2 10.2 19.6 M9.8 23.4 C10.6 23.4 11.4 23.2 12 22.8 M18.6 19.4 C19.4 19 20.4 19.4 20.6 20.4 C20.8 21.4 20.2 22.4 19.4 22.6', 0.25)}
      {gear === 'laurel' && <g>
        {wreath.map(([x, y, a], i) => <path key={i} d={leafD} fill={c.p} stroke={c.k} strokeWidth=".3" strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${a}) scale(.95)`} />)}
        <path d="M27 16 C29.6 17 31 19.6 30.6 22.6 L29 21 L28.6 23.6 C27.6 21.6 27 19 27 16 Z" fill={c.p} stroke={c.k} strokeWidth=".3" strokeLinejoin="round" />
      </g>}
      {gear === 'wheat' && <g>
        {[[13, 9.4, -150], [15.4, 7.4, -128], [18.4, 6.4, -104], [21.6, 6.8, -80], [24.4, 8.4, -56], [26.4, 11, -34]].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
            <path d="M0 0 C1 -1.5 3 -1.6 4 -0.4 C3 0.8 1 0.9 0 0 Z M0 0 C1 1.5 3 1.6 4 0.4" fill={c.p} stroke={c.k} strokeWidth=".3" strokeLinejoin="round" />
            {c.line('M4 0 L7.4 -1.2 M4 0 L7.6 0.8', 0.18)}
          </g>
        ))}
        <path d="M25 21 C28 20 31 22 31.6 25.6 C32 28 30.6 30 28.6 30.4 C27 28 26 25 25 21 Z" fill={c.k} stroke={c.p} strokeWidth=".3" />
        {c.line('M26.6 22.6 C28.6 23 30 24.6 30.2 27', 0.22, c.p)}
      </g>}
      {gear === 'wings' && <g>
        <path d="M11.6 10.4 C12 6.6 15.6 4 19.6 4 C24 4 27.6 6.6 28.6 10.6 C24 9 16 9 11.6 10.4 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
        {c.hatch('M19.6 4 C24 4 27.6 6.6 28.6 10.6 C26 9.6 23 9.2 20 9.2 Z', { angle: 70, gap: 0.42, sw: 0.16 })}
        <path d="M9.6 11 C16 8.6 24 8.6 30.6 11.2 L30 12.4 C24 10.4 16 10.4 10 12.2 Z" fill={c.k} />
        <path d="M21 8.6 C22 4 25.6 0.6 31 0 C30.6 2 29.6 3.4 28 4.4 C29.6 4.4 30.6 4.8 31.4 5.6 C29.6 7 27.6 7.4 25.6 7 C26.6 7.8 27 8.4 27.2 9.4 C25 9.8 23 9.6 21 8.6 Z" fill={c.p} stroke={c.k} strokeWidth=".38" strokeLinejoin="round" />
        {c.line('M22.6 8 C24 5 26.6 2.6 30 1 M24.6 7.6 C26.6 6.6 28.6 6 30.6 5.6', 0.2)}
      </g>}
      {gear === 'towers' && <g>
        <path d="M11.6 10.6 L11 4.6 h2.4 v1.4 h1.8 V3.6 h2.6 v1.6 h2 V3 h2.8 v2.2 h2 V3.8 h2.6 V6 h1.8 V5 h2.2 L28.6 11.4 C23 9 16.6 9 11.6 10.6 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
        {c.hatch('M20.6 3 h2.2 v2.2 h2 V3.8 h2.6 V6 h1.8 V5 h2.2 L28.6 11.4 C26 10.2 23 9.6 20.6 9.4 Z', { angle: 90, gap: 0.5, sw: 0.16 })}
        {c.line('M11.8 8.4 C17 6.8 23.6 6.8 29.4 8.8', 0.25)}
        <path d="M14.6 9 v-1.4 a.5 .5 0 0 1 1 0 V9 Z M19.6 8.4 v-1.6 a.6 .6 0 0 1 1.2 0 v1.6 Z M24.8 9 v-1.4 a.5 .5 0 0 1 1 0 V9 Z" fill={c.k} />
        <path d="M27.6 17 C29.6 19 30.6 22 30 26 C29.6 29 30 32 31.6 35 C29 34 27.4 31 27.4 28 Z" fill={c.k} />
      </g>}
    </g>
  )
}

const profile = (gear: Headgear, flip = false) => (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {c.hatch(rect(0, 0, W, H), { angle: 0, gap: 0.5, sw: 0.24, base: 0.14 })}
    <g transform={flip ? `translate(${W + 1.4} 0) scale(-1 1)` : 'translate(-1.4 0)'}>{head(c, gear)}</g>
  </g>
)

const cameo = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    <rect width={W} height={H} fill={c.k} />
    <g transform="translate(-1.4 0)">
      <path d={HEAD} fill="#000" opacity=".28" transform="translate(.7 .7)" />
      {head(c, 'laurel', { cameo: true })}
    </g>
  </g>
)

export const STAMPS_3: StampDef[] = [
  stamp({ id: 'flower', series: 'flora', ink: '#8a2646', value: '2', art: c => oval(c, flower, { bottom: 'FLORA' }) }),
  stamp({ id: 'rose', series: 'flora', ink: '#a3242f', value: '24', art: c => tablet(c, rose, { arch: true }) }),
  stamp({ id: 'iris', series: 'flora', ink: '#4e3a80', value: '32', art: c => tablet(c, iris, { top: 'GIAGGIOLO' }) }),
  stamp({ id: 'oak', series: 'flora', ink: '#5e6428', value: '6', art: c => oval(c, oak, { bottom: 'QUERCIA' }) }),
  stamp({ id: 'edelweiss', series: 'flora', ink: '#3a5a6a', value: '45', art: c => tablet(c, edelweiss, { top: 'FLORA ALPINA' }) }),
  stamp({ id: 'wheat', series: 'flora', ink: '#9a6a14', value: '4', art: c => oval(c, wheat, { bottom: 'LE SPIGHE' }) }),
  stamp({ id: 'olive', series: 'flora', ink: '#4a6030', value: '36', w: 78, h: 56, art: c => wide(c, olive, { caption: "RAMO D'ULIVO" }) }),
  stamp({ id: 'poppy', series: 'flora', ink: '#b3361f', value: '9', art: c => tablet(c, poppy, { ground: 'cross' }) }),

  stamp({ id: 'swallow', series: 'fauna', ink: '#23355e', value: '8', art: c => oval(c, swallow, { bottom: 'LA RONDINE' }) }),
  stamp({ id: 'owl', series: 'fauna', ink: '#3b2f52', value: '21', art: c => tablet(c, owl, { arch: true }) }),
  stamp({ id: 'stag', series: 'fauna', ink: '#5a3a1e', value: '48', art: c => tablet(c, stag, { top: 'FAUNA' }) }),
  stamp({ id: 'butterfly', series: 'fauna', ink: '#b05a16', value: '1', art: c => oval(c, butterfly, { bottom: 'LA FARFALLA' }) }),
  stamp({ id: 'trout', series: 'fauna', ink: '#1f6a55', value: '26', w: 78, h: 56, art: c => wide(c, trout, { caption: 'LA TROTA' }) }),
  stamp({ id: 'heron', series: 'fauna', ink: '#46586a', value: '33', art: c => tablet(c, heron) }),

  stamp({ id: 'sun', series: 'heavens', ink: '#a8620f', value: '1', art: c => oval(c, sunFace, { bottom: 'IL SOLE' }) }),
  stamp({ id: 'moon', series: 'heavens', ink: '#27305c', value: '19', art: c => tablet(c, moon, { arch: true }) }),
  stamp({ id: 'comet', series: 'heavens', ink: '#1c2a4a', value: '76', w: 78, h: 56, art: c => wide(c, comet, { caption: 'LA COMETA' }) }),
  stamp({ id: 'saturn', series: 'heavens', ink: '#5a2a5e', value: '95', art: c => oval(c, saturn, { bottom: 'SATURNO', solid: true }) }),
  stamp({ id: 'wain', series: 'heavens', ink: '#1f3f5a', value: '7', art: c => tablet(c, wain, { top: 'IL GRAN CARRO' }) }),
  stamp({ id: 'observatory', series: 'heavens', ink: '#3a3a4e', value: '38', w: 78, h: 56, art: c => wide(c, observatory, { caption: 'LA SPECOLA' }) }),

  stamp({ id: 'profile', series: 'allegories', ink: '#5a3c1f', value: '10', art: c => oval(c, profile('laurel'), { bottom: 'DIECI PASSI' }) }),
  stamp({ id: 'ceres', series: 'allegories', ink: '#2a6248', value: '20', art: c => oval(c, profile('wheat', true), { bottom: 'VENTI PASSI' }) }),
  stamp({ id: 'messenger', series: 'allegories', ink: '#1f3f7a', value: '25', art: c => oval(c, profile('wings'), { bottom: 'IL MESSAGGERO' }) }),
  stamp({ id: 'turrita', series: 'allegories', ink: '#a3242f', value: '40', art: c => oval(c, profile('towers', true), { bottom: 'QUARANTA PASSI', solid: true }) }),
  stamp({ id: 'cameo', series: 'allegories', ink: '#3a3a3a', ink2: '#b84a62', value: '50', art: c => oval(c, cameo, { bottom: 'CINQUANTA' }) }),
]

export const _unused3 = [sea, birds]
