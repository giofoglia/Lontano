// Pictorial series: mountains and passes, cities and monuments.
import type { ReactNode } from 'react'
import type { Ctx, StampDef } from './stampKit'
import { f2, rays, rect, stamp } from './stampKit'
import { oval, tablet, wide } from './stampFrames'
import { birds, cloud, cypress, pine, sea, sky, wheel } from './stampScenes'

/** A peak with a lit and a shaded face. pts: left foot, summit, right foot; ridge runs down from the summit. */
function peak(c: Ctx, l: [number, number], s: [number, number], r: [number, number], snow = 0.42, key?: string): ReactNode {
  const ridge: [number, number][] = [[s[0], s[1]], [s[0] + 1.2, s[1] + (r[1] - s[1]) * 0.3], [s[0] - 0.4, s[1] + (r[1] - s[1]) * 0.55], [s[0] + 1.8, s[1] + (r[1] - s[1]) * 0.8], [s[0] + 0.6, r[1]]]
  const rp = ridge.map(p => `L${f2(p[0])} ${f2(p[1])}`).join('')
  const at = (a: [number, number], t: number): [number, number] => [s[0] + (a[0] - s[0]) * t, s[1] + (a[1] - s[1]) * t]
  const sl = at(l, snow), sr = at(r, snow)
  const snowLine = `M${f2(sl[0])} ${f2(sl[1])} l${f2((s[0] - sl[0]) * 0.3)} ${f2(1.4)} l${f2((s[0] - sl[0]) * 0.25)} -1.6 l${f2((s[0] - sl[0]) * 0.25)} 2.2 L${f2(s[0] + 0.4)} ${f2(sl[1] - 0.6)} l${f2((sr[0] - s[0]) * 0.3)} 2 l${f2((sr[0] - s[0]) * 0.3)} -1.8 L${f2(sr[0])} ${f2(sr[1])}`
  return (
    <g key={key}>
      <path d={`M${l[0]} ${l[1]} L${s[0]} ${s[1]} L${r[0]} ${r[1]} Z`} fill={c.p} />
      {c.hatch(`M${s[0]} ${s[1]} L${r[0]} ${r[1]} H${f2(s[0] + 0.6)} ${ridge.slice().reverse().map(p => `L${f2(p[0])} ${f2(p[1])}`).join('')} Z`, { angle: 62, gap: 0.55, sw: 0.2, base: 0.12, box: [s[0] - 2, s[1], r[0], r[1]] })}
      {c.hatch(`${snowLine} L${r[0]} ${r[1]} H${l[0]} Z`, { angle: 118, gap: [0.9, 0.5], sw: 0.18, box: [l[0], s[1], r[0], r[1]] })}
      {c.line(`M${s[0]} ${s[1]}${rp}`, 0.28)}
      {c.line(`M${l[0]} ${l[1]} L${s[0]} ${s[1]} L${r[0]} ${r[1]}`, 0.4)}
    </g>
  )
}

const mountain = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {sky(c, W, H - 8)}
    {c.fine(rays(9, 9, 4.4, 9, 20), 0.18)}
    <circle cx="9" cy="9" r="3.4" fill={c.p} stroke={c.k} strokeWidth=".35" />
    {cloud(c, 30, 9, 12, true)}
    {birds(c, [[20, 6, 0.7], [23, 8, 0.5]])}
    {peak(c, [-4, H - 6], [9, 17], [24, H - 6], 0.4)}
    {peak(c, [20, H - 6], [37, 14], [50, H - 6], 0.4)}
    {peak(c, [6, H - 5], [25, 5.6], [42, H - 5], 0.46)}
    {/* the road over the pass */}
    <path d={`M-1 ${H - 5} C8 ${H - 9} 18 ${H - 8} 24 ${H - 5.4} C32 ${H - 8.6} 40 ${H - 8} 45 ${H - 6} V${H} H-1 Z`} fill={c.p} />
    {c.hatch(`M-1 ${H - 5} C8 ${H - 9} 18 ${H - 8} 24 ${H - 5.4} C32 ${H - 8.6} 40 ${H - 8} 45 ${H - 6} V${H} H-1 Z`, { angle: 20, gap: 0.6, sw: 0.2, base: 0.16 })}
    <path d={`M14 ${H} C16 ${H - 3} 22 ${H - 3.6} 21 ${H - 5.4} C20.4 ${H - 6.6} 24 ${H - 7} 26 ${H - 6.4}`} fill="none" stroke={c.p} strokeWidth="1.3" />
    {c.line(`M14 ${H} C16 ${H - 3} 22 ${H - 3.6} 21 ${H - 5.4} C20.4 ${H - 6.6} 24 ${H - 7} 26 ${H - 6.4}`, 0.25)}
    {pine(c, 4, H - 1, 9)}{pine(c, 8, H - 0.4, 6.6)}{pine(c, 38.6, H - 1, 8.6)}{pine(c, 42, H - 0.6, 6)}{pine(c, 34.6, H - 1.4, 5)}
  </g>
)

const pass = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {sky(c, W, H - 6)}
    {cloud(c, 2, 7, 13)}{cloud(c, 47, 6, 11, true)}
    {peak(c, [30, H - 3], [50, 4.6], [70, H - 3], 0.45)}
    {peak(c, [-8, H - 3], [10, 8], [28, H - 3], 0.42)}
    {/* the saddle and the hospice */}
    <path d={`M-1 ${H} V${H - 6} C10 ${H - 12} 22 ${H - 15} 30 ${H - 14.6} C38 ${H - 15} 50 ${H - 10} 65 ${H - 5} V${H} Z`} fill={c.p} />
    {c.hatch(`M-1 ${H} V${H - 6} C10 ${H - 12} 22 ${H - 15} 30 ${H - 14.6} C38 ${H - 15} 50 ${H - 10} 65 ${H - 5} V${H} Z`, { angle: 24, gap: 0.62, sw: 0.2, base: 0.14 })}
    <path d={`M26 ${H - 14.8} v-4 h7 v4 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
    <path d={`M25.4 ${H - 18.8} l4.1 -2.4 l4.1 2.4 Z`} fill={c.k} />
    <path d={`M27.4 ${H - 17.6} h1 m1.2 0 h1 m1.2 0 h1 M29 ${H - 14.8} v-1.6 h1 v1.6`} stroke={c.k} strokeWidth=".6" fill="none" />
    {c.line(`M34.6 ${H - 14.6} v-6.4`, 0.3)}
    <path d={`M34.6 ${H - 21} l3 .8 l-3 .9 Z`} fill={c.k} />
    {/* hairpins */}
    <path d={`M30 ${H - 14.4} C22 ${H - 12} 14 ${H - 11.6} 16 ${H - 9.6} C18 ${H - 8} 34 ${H - 9.6} 40 ${H - 7.4} C44 ${H - 5.8} 30 ${H - 5.4} 22 ${H - 3.6} C18 ${H - 2.6} 22 ${H - 1} 30 ${H}`} fill="none" stroke={c.p} strokeWidth="1.5" />
    {c.line(`M30 ${H - 14.4} C22 ${H - 12} 14 ${H - 11.6} 16 ${H - 9.6} C18 ${H - 8} 34 ${H - 9.6} 40 ${H - 7.4} C44 ${H - 5.8} 30 ${H - 5.4} 22 ${H - 3.6} C18 ${H - 2.6} 22 ${H - 1} 30 ${H}`, 0.22)}
    {/* a tiny coach on the road */}
    <path d={`M30 ${H - 9.9} h3.4 v1.7 h-3.4 Z`} fill={c.k} /><circle cx="30.8" cy={H - 7.9} r=".6" fill={c.k} /><circle cx="32.8" cy={H - 7.9} r=".6" fill={c.k} />
    {pine(c, 4, H - 3, 8)}{pine(c, 7.6, H - 2, 6)}{pine(c, 54, H - 4, 7)}{pine(c, 58, H - 3, 8.6)}{pine(c, 61.4, H - 2.4, 6)}{pine(c, 47, H - 6, 4.6)}
  </g>
)

const lake = (c: Ctx, W: number, H: number): ReactNode => {
  const sh = H - 11
  return (
    <g>
      {sky(c, W, sh)}
      {cloud(c, 24, 6.4, 13)}
      {peak(c, [28, sh], [46, 3.6], [66, sh], 0.44)}
      {peak(c, [-6, sh], [12, 6], [32, sh], 0.42)}
      {c.hatch(`M20 ${sh} C26 ${sh - 5} 34 ${sh - 5} 40 ${sh} Z M-1 ${sh} V${sh - 3} C4 ${sh - 5} 9 ${sh - 3} 12 ${sh} Z M52 ${sh} C56 ${sh - 4} 62 ${sh - 4.6} 65 ${sh - 3} V${sh} Z`, { angle: 70, gap: 0.42, sw: 0.2, base: 0.35 })}
      {/* the water with the peaks upside down */}
      {sea(c, W, sh, H, { gap: [0.6, 1.3], base: 0.06 })}
      {c.hatch(`M30 ${sh} L46 ${sh + 9} L64 ${sh} Z M-4 ${sh} L12 ${sh + 8} L30 ${sh} Z`, { angle: 0, gap: 0.5, sw: 0.22, base: 0.1 })}
      <path d={`M0 ${sh} H${W}`} stroke={c.k} strokeWidth=".4" />
      {/* a boat */}
      <path d={`M28 ${sh + 4.4} h7 l-1 1.2 h-5 Z`} fill={c.k} />
      <path d={`M31.4 ${sh + 4.4} v-5 l3 4.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" strokeLinejoin="round" />
      {/* near shore */}
      <path d={`M-1 ${H} V${H - 4} C4 ${H - 6} 10 ${H - 4.6} 14 ${H - 2} L18 ${H} Z M65 ${H} V${H - 5} C60 ${H - 6.6} 54 ${H - 4} 50 ${H} Z`} fill={c.k} />
      {pine(c, 3, H - 3, 12)}{pine(c, 7.4, H - 2.6, 8.6)}{pine(c, 60.6, H - 3.4, 13)}{pine(c, 56, H - 2.6, 8)}
    </g>
  )
}

const horn = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {sky(c, W, H - 6)}
    {birds(c, [[8, 12, 0.8], [11, 14.4, 0.6]])}
    {/* the horn, leaning */}
    <path d={`M2 ${H - 5} L17 20 L21 13 L24.6 6 L27.4 10.6 L30 17 L43 ${H - 5} Z`} fill={c.p} />
    {c.hatch(`M24.6 6 L27.4 10.6 L30 17 L43 ${H - 5} H25 L26.4 24 L24 16 L25.4 11 Z`, { angle: 64, gap: 0.5, sw: 0.2, base: 0.16 })}
    {c.hatch(`M2 ${H - 5} L17 20 L19 21.6 L21.4 19.6 L23 22.4 L24.8 20.6 L25.6 ${H - 5} Z`, { angle: 116, gap: [1.2, 0.5], sw: 0.18, box: [2, 19, 26, H - 5] })}
    {c.line(`M24.6 6 L25.4 11 L24 16 L26.4 24 L25 ${H - 5} M30 17 L32 20 L33 18.6 L35.4 23`, 0.28)}
    {c.line(`M2 ${H - 5} L17 20 L21 13 L24.6 6 L27.4 10.6 L30 17 L43 ${H - 5}`, 0.42)}
    {/* cloud banner at the shoulder */}
    {cloud(c, 26, 20.6, 15, true)}{cloud(c, 0, 24.6, 11)}
    {/* meadow, chalet */}
    <path d={`M-1 ${H} V${H - 6.6} C8 ${H - 9} 20 ${H - 8} 28 ${H - 6} C36 ${H - 8} 42 ${H - 7.6} 45 ${H - 6.6} V${H} Z`} fill={c.p} />
    {c.hatch(`M-1 ${H} V${H - 6.6} C8 ${H - 9} 20 ${H - 8} 28 ${H - 6} C36 ${H - 8} 42 ${H - 7.6} 45 ${H - 6.6} V${H} Z`, { angle: 20, gap: 0.6, sw: 0.2, base: 0.14 })}
    <path d={`M17 ${H - 2.6} v-3 h6 v3 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
    <path d={`M16 ${H - 5.4} l4 -2.6 l4 2.6 Z`} fill={c.k} />
    <path d={`M18.4 ${H - 4.4} h1 m1.4 0 h1`} stroke={c.k} strokeWidth=".7" />
    {pine(c, 5, H - 1.6, 9)}{pine(c, 9, H - 1, 6.6)}{pine(c, 36, H - 1.4, 8.6)}{pine(c, 40, H - 0.8, 6.4)}{pine(c, 29.6, H - 2.4, 5)}
  </g>
)

const rifugio = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {sky(c, W, H - 8)}
    {cloud(c, 28, 6, 12)}
    {peak(c, [14, H - 7], [34, 3], [54, H - 7], 0.5)}
    {peak(c, [-10, H - 7], [6, 9], [22, H - 7], 0.45)}
    {/* snow slope */}
    <path d={`M-1 ${H} V${H - 9} C10 ${H - 12.6} 24 ${H - 11} 45 ${H - 6} V${H} Z`} fill={c.p} />
    {c.hatch(`M-1 ${H} V${H - 2.6} C12 ${H - 5} 28 ${H - 4} 45 ${H - 1} V${H} Z`, { angle: 14, gap: 0.6, sw: 0.18 })}
    {c.line(`M-1 ${H - 9} C10 ${H - 12.6} 24 ${H - 11} 45 ${H - 6}`, 0.35)}
    {/* the hut: stone base, timber upper floor */}
    <path d={`M9 ${H - 4.6} v-8 h16 v8 Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
    {c.hatch(`M9 ${H - 4.6} v-3.6 h16 v3.6 Z`, { angle: 0, gap: 0.9, sw: 0.2, cross: 90, base: 0.18 })}
    {c.hatch(`M9 ${H - 8.2} v-4.4 h16 v4.4 Z`, { angle: 0, gap: 0.55, sw: 0.18 })}
    <path d={`M7.4 ${H - 12.2} L17 ${H - 18.4} L26.6 ${H - 12.2} L25.4 ${H - 11.4} L17 ${H - 16.8} L8.6 ${H - 11.4} Z`} fill={c.k} />
    <path d={`M8.4 ${H - 12.8} L17 ${H - 18.4} L25.6 ${H - 12.8}`} fill="none" stroke={c.p} strokeWidth=".9" />
    <path d={`M11 ${H - 11.2} h2.2 v2 h-2.2 Z M20.8 ${H - 11.2} h2.2 v2 h-2.2 Z M15.8 ${H - 4.6} v-3.2 h2.4 v3.2 Z`} fill={c.k} />
    <path d={`M21 ${H - 15.6} v-3 h1.8 v4.2`} fill={c.k} />
    {c.line(`M22 ${H - 19.6} q-1.6 -1.6 0 -3 q1.6 -1.6 0 -3.2`, 0.3)}
    {/* skis against the wall, flag */}
    {c.line(`M27 ${H - 4.2} L28.6 ${H - 12.6} M28.2 ${H - 4.2} L30 ${H - 12.4}`, 0.3)}
    {c.line(`M6 ${H - 5.4} v-9`, 0.3)}
    <path d={`M6 ${H - 14.4} l-3.4 .8 l3.4 1 Z`} fill={c.k} />
    {pine(c, 36, H - 3.6, 11)}{pine(c, 40.4, H - 2.6, 8)}
  </g>
)

const viaduct = (c: Ctx, W: number, H: number): ReactNode => {
  const deck = 12.6
  const piers = [6, 18, 30, 42, 54]
  let arches = `M-1 ${deck + 1.6} H${W + 1} V${H} H-1 Z`
  for (const x of piers) arches += ` M${x - 4.6} ${H} V${deck + 7} A4.6 4.6 0 0 1 ${x + 4.6} ${deck + 7} V${H} Z`
  return (
    <g>
      {sky(c, W, H - 4)}
      {cloud(c, 40, 6.6, 12)}
      {peak(c, [36, H - 2], [52, 3], [70, H - 2], 0.44)}
      {peak(c, [-10, H - 2], [8, 6.6], [26, H - 2], 0.4)}
      {/* gorge */}
      {c.hatch(`M-1 ${H} V${H - 9} C8 ${H - 9} 16 ${H - 6} 24 ${H - 1.6} L30 ${H} Z M65 ${H} V${H - 10} C56 ${H - 9} 46 ${H - 6} 38 ${H - 1.6} L34 ${H} Z`, { angle: 60, gap: 0.55, sw: 0.2, cross: 120, base: 0.2 })}
      {/* the train */}
      <path d={`M8 ${deck - 0.2} v-3 h5.6 v3 Z M14.4 ${deck - 0.2} v-3 h5.6 v3 Z M20.8 ${deck - 0.2} v-3 h5.6 v3 Z M27.2 ${deck - 0.2} v-3.6 h2.4 v1 h4.6 v-1.6 h1 v1.6 h.6 v2.6 Z`} fill={c.k} />
      <path d={`M9 ${deck - 2.2} h.9 m.9 0 h.9 m.9 0 h.9 M15.4 ${deck - 2.2} h.9 m.9 0 h.9 m.9 0 h.9 M21.8 ${deck - 2.2} h.9 m.9 0 h.9 m.9 0 h.9`} stroke={c.p} strokeWidth=".6" />
      <path d={`M35 ${deck - 4.6} q-1 -2 -3.6 -1.4 q-2 -2.6 -5.6 -1.2 q-3.6 -2 -7 0 q-4 -1 -6 1`} fill="none" stroke={c.k} strokeWidth=".35" />
      {/* masonry */}
      <path d={arches} fill={c.p} fillRule="evenodd" />
      {c.hatch(arches, { angle: 0, gap: 0.8, sw: 0.18, cross: 90, base: 0.1 })}
      <path d={arches} fill="none" stroke={c.k} strokeWidth=".4" />
      <path d={`M-1 ${deck} H${W + 1} V${deck + 1.6} H-1 Z`} fill={c.k} />
      {piers.slice(0, -1).map(x => <path key={x} d={`M${x + 4.6} ${deck + 7} h2.8`} stroke={c.k} strokeWidth=".5" />)}
      {pine(c, 3, H, 7)}{pine(c, 61, H, 8)}
    </g>
  )
}

// ---------- cities ----------
const campanile = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 6
  return (
    <g>
      {sky(c, W, g)}
      {cloud(c, 1, 9, 13)}{cloud(c, 31, 16, 9, true)}
      {birds(c, [[34, 7, 0.8], [37.6, 9.4, 0.6], [31, 10.6, 0.5]])}
      {c.hatch(`M-1 ${g} V${g - 5} C8 ${g - 9} 16 ${g - 7} 22 ${g - 3} C30 ${g - 6} 40 ${g - 6.6} 45 ${g - 4} V${g} Z`, { angle: 24, gap: 0.8, sw: 0.18 })}
      {/* church */}
      <path d={`M6 ${g} V${g - 9} L12 ${g - 13.6} L18 ${g - 9} V${g} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.hatch(`M12 ${g - 13.6} L18 ${g - 9} V${g} H12 Z`, { angle: 90, gap: 0.5, sw: 0.16 })}
      <circle cx="12" cy={g - 8.6} r="1.3" fill={c.k} />
      <path d={`M10.8 ${g} v-3.4 a1.2 1.2 0 0 1 2.4 0 v3.4 Z`} fill={c.k} />
      {/* the tower */}
      <path d={`M19 ${g} V${g - 24} H26.6 V${g} Z`} fill={c.p} stroke={c.k} strokeWidth=".45" />
      {c.hatch(`M23 ${g} V${g - 24} H26.6 V${g} Z`, { angle: 90, gap: [0.7, 0.34], sw: 0.17, box: [23, g - 24, 26.6, g] })}
      {c.line(`M19 ${g - 6} H26.6 M19 ${g - 12} H26.6 M19 ${g - 17.6} H26.6`, 0.25)}
      <path d={`M20.4 ${g - 19} v-2.6 a.9 .9 0 0 1 1.8 0 v2.6 Z M23.4 ${g - 19} v-2.6 a.9 .9 0 0 1 1.8 0 v2.6 Z M22 ${g - 13.4} v-2 a.8 .8 0 0 1 1.6 0 v2 Z M22.2 ${g - 7.6} h1.2 v1.6 h-1.2 Z`} fill={c.k} />
      <path d={`M18.2 ${g - 24} h9.2 v-1 h-9.2 Z`} fill={c.k} />
      <path d={`M19.4 ${g - 25} L22.8 ${g - 32} L26.2 ${g - 25} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
      {c.hatch(`M22.8 ${g - 32} L26.2 ${g - 25} H22.8 Z`, { angle: 60, gap: 0.42, sw: 0.18 })}
      {c.line(`M22.8 ${g - 32} v-2.4 M21.9 ${g - 33.5} h1.8`, 0.35)}
      {/* houses */}
      <path d={`M27.6 ${g} v-6 h5 v6 Z M33.4 ${g} v-4.4 h5.6 v4.4 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      <path d={`M27 ${g - 6} l3.1 -2.2 l3.1 2.2 Z M32.8 ${g - 4.4} l3.4 -2 l3.4 2 Z`} fill={c.k} />
      <path d={`M28.8 ${g - 4.2} h.9 m1.2 0 h.9 m3 1.2 h.9 m1.4 0 h.9 M29.6 ${g - 1.6} h1`} stroke={c.k} strokeWidth=".8" />
      {cypress(c, 3, g, 13)}{cypress(c, 41.4, g, 11)}{cypress(c, 38.6, g - 0.2, 7)}
      {c.hatch(rect(-1, g, W + 2, H - g), { angle: 0, gap: 0.6, sw: 0.2, base: 0.12 })}
      <path d={`M-1 ${g} H${W + 1}`} stroke={c.k} strokeWidth=".45" />
    </g>
  )
}

const bridge = (c: Ctx, W: number, H: number): ReactNode => {
  const wl = H - 8, deck = wl - 8.6
  const spans = [[4, 20], [23, 41], [44, 60]]
  let m = `M-1 ${deck} C20 ${deck - 2.6} 44 ${deck - 2.6} 65 ${deck} V${wl} H-1 Z`
  for (const [a, b] of spans) m += ` M${a} ${wl} C${a} ${wl - 9} ${b} ${wl - 9} ${b} ${wl} Z`
  return (
    <g>
      {sky(c, W, wl)}
      {cloud(c, 3, 7, 14)}{cloud(c, 40, 5, 10, true)}
      {c.hatch(`M-1 ${wl} V${wl - 11} C8 ${wl - 15} 18 ${wl - 13.6} 26 ${wl - 10} C36 ${wl - 14} 52 ${wl - 15} 65 ${wl - 11} V${wl} Z`, { angle: 24, gap: 0.8, sw: 0.17 })}
      {cypress(c, 36, deck - 1, 8)}{cypress(c, 39, deck - 1, 6)}
      {/* gate tower on the left bank */}
      <path d={`M6 ${deck - 0.6} v-11 h6 v11 Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.hatch(`M9.4 ${deck - 0.6} v-11 h2.6 v11 Z`, { angle: 90, gap: 0.45, sw: 0.16 })}
      <path d={`M5.4 ${deck - 11.6} v-1.6 h1.4 v.8 h1.4 v-.8 h1.4 v.8 h1.4 v-.8 h1.6 v1.6 Z M8 ${deck - 0.8} v-3 a1 1 0 0 1 2 0 v3 Z M8.4 ${deck - 7.6} h1.2 v1.6 h-1.2 Z`} fill={c.k} />
      {sea(c, W, wl, H, { gap: [0.6, 1.2] })}
      {/* the bridge */}
      <path d={m} fill={c.p} fillRule="evenodd" />
      {c.hatch(m, { angle: 0, gap: 0.8, sw: 0.18, cross: 90, base: 0.08 })}
      {spans.map(([a, b]) => <path key={a} d={`M${a} ${wl} C${a} ${wl - 9} ${b} ${wl - 9} ${b} ${wl}`} fill="none" stroke={c.k} strokeWidth=".7" />)}
      {spans.map(([a, b]) => c.hatch(`M${a} ${wl} C${a} ${wl - 9} ${b} ${wl - 9} ${b} ${wl} Z`, { angle: 0, gap: 0.4, sw: 0.2, base: 0.3, box: [a, wl - 8, b, wl], opacity: 0.9 }))}
      <path d={`M-1 ${deck} C20 ${deck - 2.6} 44 ${deck - 2.6} 65 ${deck}`} fill="none" stroke={c.k} strokeWidth=".8" />
      <path d={`M21.5 ${wl} v-7 l-1 -1.4 h2 l1 1.4 v7 Z M42.5 ${wl} v-7 l-1 -1.4 h2 l1 1.4 v7 Z`} fill={c.k} />
      {/* reflections and a skiff */}
      {c.hatch(`M4 ${wl} C4 ${wl + 6} 20 ${wl + 6} 20 ${wl} Z M23 ${wl} C23 ${wl + 6} 41 ${wl + 6} 41 ${wl} Z M44 ${wl} C44 ${wl + 6} 60 ${wl + 6} 60 ${wl} Z`, { angle: 0, gap: 0.5, sw: 0.22 })}
      <path d={`M28 ${wl + 4.6} h8 l-1 1.2 h-6 Z M31 ${wl + 4.6} l.6 -2.6 l.6 2.6`} fill={c.k} />
      {c.line(`M32 ${wl + 2.4} l5 3.4`, 0.25)}
    </g>
  )
}

const arcade = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 5
  const bays = [4, 14, 24, 34]
  return (
    <g>
      {sky(c, W, 9)}
      {birds(c, [[36, 3, 0.7], [39, 4.6, 0.5]])}
      {/* upper storey */}
      <path d={`M2 ${g - 15} V7 H42 V${g - 15} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.hatch(`M2 ${g - 15} V7 H42 V${g - 15} Z`, { angle: 0, gap: 1.1, sw: 0.14 })}
      <path d="M0.6 7 H43.4 L41.6 4.6 H2.4 Z" fill={c.k} />
      {c.line('M3 6 H41', 0.2, c.p)}
      {bays.map(x => <g key={x}>
        <path d={`M${x + 1.6} ${g - 17.4} v-5 a1.6 1.6 0 0 1 3.2 0 v5 Z`} fill={c.k} />
        <path d={`M${x + 3.2} ${g - 23.6} v6.2 M${x + 1.6} ${g - 20.4} h3.2`} stroke={c.p} strokeWidth=".22" />
        <path d={`M${x + 0.8} ${g - 17.2} h4.8 v.8 h-4.8 Z`} fill={c.k} />
      </g>)}
      {/* clock */}
      <circle cx="22" cy="11.6" r="2.3" fill={c.p} stroke={c.k} strokeWidth=".45" />
      {c.line('M22 11.6 V10 M22 11.6 l1.2 .7', 0.3)}
      {/* entablature and the arches */}
      <path d={`M1 ${g - 15} h42 v1.6 h-42 Z`} fill={c.k} />
      <path d={`M2 ${g} V${g - 13.4} H42 V${g} Z`} fill={c.p} />
      {bays.map(x => <g key={x}>
        <path d={`M${x + 0.4} ${g} V${g - 7.6} A2.8 2.8 0 0 1 ${x + 6} ${g - 7.6} V${g} Z`} fill={c.k} />
        {c.line(`M${x + 1.8} ${g} V${g - 5} M${x + 4.6} ${g} V${g - 5} M${x + 1.8} ${g - 5} A1.4 1.4 0 0 1 ${x + 4.6} ${g - 5}`, 0.2, c.p, 0.6)}
        <path d={`M${x - 0.4} ${g - 8.4} h1.6 v.7 h-1.6 Z M${x + 5.2} ${g - 8.4} h1.6 v.7 h-1.6 Z`} fill={c.k} />
      </g>)}
      {c.hatch(`M2 ${g - 11} V${g - 13.4} H42 V${g - 11} Z`, { angle: 90, gap: 0.5, sw: 0.16 })}
      <path d={`M2 ${g} V${g - 13.4} H42 V${g}`} fill="none" stroke={c.k} strokeWidth=".4" />
      {/* piazza, lamp and passers-by */}
      {c.hatch(rect(-1, g, W + 2, H - g), { angle: 0, gap: 0.55, sw: 0.2, base: 0.1 })}
      <path d={`M-1 ${g} H${W + 1}`} stroke={c.k} strokeWidth=".45" />
      {c.line(`M11.6 ${g + 2.6} V${g - 5.4}`, 0.4)}
      <path d={`M10.8 ${g - 5.4} h1.6 l-.3 -1.8 h-1 Z M11 ${g + 2.6} h1.2 v.6 h-1.2 Z`} fill={c.k} />
      <path d={`M30 ${g + 3} l.5 -3.4 a.7 .7 0 1 1 .8 0 l.6 3.4 Z M33.4 ${g + 3.4} l.9 -3.6 a.7 .7 0 1 1 .8 0 l1 3.6 Z`} fill={c.k} />
    </g>
  )
}

const gate = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 4
  return (
    <g>
      {sky(c, W, g)}
      {cloud(c, 0, 20, 10)}{cloud(c, 33, 23, 9, true)}
      {/* walls */}
      <path d={`M-1 ${g} V${g - 10} h1.6 v1.2 h2 v-1.2 h2 v1.2 h2 v-1.2 h2 v1.2 h2 v-1.2 h2.4 V${g} Z M45 ${g} V${g - 10} h-1.6 v1.2 h-2 v-1.2 h-2 v1.2 h-2 v-1.2 h-2 v1.2 h-2 v-1.2 h-2.4 V${g} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.hatch(`M-1 ${g} V${g - 8.6} H13 V${g} Z M45 ${g} V${g - 8.6} H31 V${g} Z`, { angle: 0, gap: 0.9, sw: 0.17, cross: 90 })}
      {/* tower */}
      <path d={`M13 ${g} V${g - 24} H31 V${g} Z`} fill={c.p} stroke={c.k} strokeWidth=".45" />
      {c.hatch(`M23 ${g} V${g - 24} H31 V${g} Z`, { angle: 90, gap: [0.8, 0.36], sw: 0.17, box: [23, g - 24, 31, g] })}
      <path d={`M11.8 ${g - 24} v-2.6 h2.4 v1.2 h2.2 v-1.2 h2.4 v1.2 h2.4 v-1.2 h2.4 v1.2 h2.2 v-1.2 h2.4 v1.2 h2 v-1.2 h2 V${g - 24} Z`} fill={c.k} />
      {c.line(`M13 ${g - 22.4} H31`, 0.25)}
      <path d={`M17.4 ${g} V${g - 7.6} A4.6 4.6 0 0 1 26.6 ${g - 7.6} V${g} Z`} fill={c.k} />
      {c.line(`M19 ${g} V${g - 7} A3 3 0 0 1 25 ${g - 7} V${g} M22 ${g} V${g - 10}`, 0.2, c.p, 0.7)}
      <circle cx="22" cy={g - 17.4} r="3" fill={c.p} stroke={c.k} strokeWidth=".5" />
      {c.line(rays(22, g - 17.4, 2.3, 2.9, 12), 0.2)}
      {c.line(`M22 ${g - 17.4} v-2 M22 ${g - 17.4} l1.4 1`, 0.3)}
      <path d={`M15.4 ${g - 15} h1.4 v2.6 h-1.4 Z M27.2 ${g - 15} h1.4 v2.6 h-1.4 Z`} fill={c.k} />
      {/* roof and flag */}
      <path d={`M15 ${g - 26.6} L22 ${g - 33} L29 ${g - 26.6} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
      {c.hatch(`M15 ${g - 26.6} L22 ${g - 33} L29 ${g - 26.6} Z`, { angle: 0, gap: 0.5, sw: 0.2, base: 0.2 })}
      {c.line(`M22 ${g - 33} v-3.4`, 0.35)}
      <path d={`M22 ${g - 36.4} q2 -1 3.4 0 t3 0 v2 q-1.6 -1 -3 0 t-3.4 0 Z`} fill={c.k} />
      {c.hatch(rect(-1, g, W + 2, H - g), { angle: 0, gap: 0.55, sw: 0.2, base: 0.12 })}
      <path d={`M-1 ${g} H${W + 1}`} stroke={c.k} strokeWidth=".45" />
      <path d={`M18 ${H} L20.6 ${g} H23.4 L26 ${H} Z`} fill={c.p} opacity=".8" />
    </g>
  )
}

const dome = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 4
  const domeD = `M12.6 ${g - 16} C12.6 ${g - 25} 17 ${g - 28.6} 22 ${g - 28.6} C27 ${g - 28.6} 31.4 ${g - 25} 31.4 ${g - 16} Z`
  return (
    <g>
      {sky(c, W, g)}
      {cloud(c, 0, 9, 11)}{cloud(c, 33, 12, 10, true)}
      {birds(c, [[36, 5, 0.7], [39, 6.6, 0.5]])}
      {/* dome, ribbed */}
      <path d={domeD} fill={c.p} />
      {c.hatch(`M22 ${g - 28.6} C27 ${g - 28.6} 31.4 ${g - 25} 31.4 ${g - 16} H24 C24.6 ${g - 21} 23.6 ${g - 25.6} 22 ${g - 28.6} Z`, { angle: 70, gap: 0.45, sw: 0.18, base: 0.12 })}
      {c.line(`M22 ${g - 28.6} V${g - 16} M22 ${g - 28.6} C18.6 ${g - 26} 17 ${g - 21} 17 ${g - 16} M22 ${g - 28.6} C25.4 ${g - 26} 27 ${g - 21} 27 ${g - 16} M22 ${g - 28.6} C15 ${g - 27} 14.4 ${g - 20} 14.6 ${g - 16} M22 ${g - 28.6} C29 ${g - 27} 29.6 ${g - 20} 29.4 ${g - 16}`, 0.25)}
      <path d={domeD} fill="none" stroke={c.k} strokeWidth=".45" />
      {/* lantern and cross */}
      <path d={`M20.6 ${g - 28.4} v-3 h2.8 v3 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      <path d={`M20 ${g - 31.4} L22 ${g - 33.6} L24 ${g - 31.4} Z`} fill={c.k} />
      {c.line(`M22 ${g - 33.6} v-2.2 M21.2 ${g - 34.8} h1.6 M22 ${g - 31.2} v2.6`, 0.3)}
      {/* drum */}
      <path d={`M12 ${g - 11.6} v-4.4 h20 v4.4 Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
      <path d={`M14 ${g - 12.4} v-2 a.7 .7 0 0 1 1.4 0 v2 Z M17.6 ${g - 12.4} v-2 a.7 .7 0 0 1 1.4 0 v2 Z M21.3 ${g - 12.4} v-2 a.7 .7 0 0 1 1.4 0 v2 Z M25 ${g - 12.4} v-2 a.7 .7 0 0 1 1.4 0 v2 Z M28.6 ${g - 12.4} v-2 a.7 .7 0 0 1 1.4 0 v2 Z`} fill={c.k} />
      {/* nave, pediment, portico */}
      <path d={`M6 ${g} V${g - 9.6} H38 V${g} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.hatch(`M30 ${g} V${g - 9.6} H38 V${g} Z`, { angle: 90, gap: 0.5, sw: 0.16 })}
      <path d={`M10 ${g - 9.6} L22 ${g - 14.6} L34 ${g - 9.6} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
      {c.hatch(`M13 ${g - 10.2} L22 ${g - 13.8} L31 ${g - 10.2} Z`, { angle: 0, gap: 0.4, sw: 0.18 })}
      <path d={`M10 ${g - 9.6} h24 v1 h-24 Z`} fill={c.k} />
      {[11.6, 15.4, 19.2, 23, 26.8, 30.6].map(x => <path key={x} d={`M${x} ${g} v-8.6 h1.6 v8.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />)}
      <path d={`M13.6 ${g} v-6 h1.4 v6 Z M17.4 ${g} v-6 h1.4 v6 Z M21.2 ${g} v-6.6 h1.4 v6.6 Z M25 ${g} v-6 h1.4 v6 Z M28.8 ${g} v-6 h1.4 v6 Z`} fill={c.k} />
      {/* little towers */}
      <path d={`M3 ${g} V${g - 15} h4 V${g} Z M37 ${g} V${g - 15} h4 V${g} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      <path d={`M2.6 ${g - 15} L5 ${g - 19.4} L7.4 ${g - 15} Z M36.6 ${g - 15} L39 ${g - 19.4} L41.4 ${g - 15} Z M4.4 ${g - 11} h1.2 v2 h-1.2 Z M38.4 ${g - 11} h1.2 v2 h-1.2 Z`} fill={c.k} />
      {c.hatch(rect(-1, g, W + 2, H - g), { angle: 0, gap: 0.55, sw: 0.2, base: 0.12 })}
      <path d={`M-1 ${g} H${W + 1} M8 ${g + 1.2} H36 M6 ${g + 2.4} H38`} stroke={c.k} strokeWidth=".35" />
    </g>
  )
}

const fountain = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {c.hatch(rect(0, 0, W, H), { angle: 0, gap: [0.7, 1.6], sw: 0.18 })}
    {cypress(c, 4.6, 33, 15)}{cypress(c, 30, 33, 15)}{cypress(c, 8, 33, 9)}{cypress(c, 26.6, 33, 9)}
    {/* jets */}
    {c.line('M17.2 9 C16.6 5 14 4 12.4 7 M17.2 9 C17.8 5 20.4 4 22 7 M17.2 9 V3.6 M13 15 C10 13 8.4 15 8 18 M21.4 15 C24.4 13 26 15 26.4 18 M10 24 C6 22.6 4.6 25 4.6 28 M24.4 24 C28.4 22.6 29.8 25 29.8 28', 0.3)}
    {/* tiers */}
    <path d="M16.2 9 h2 l.6 5.4 h-3.2 Z" fill={c.k} />
    <path d="M11 14.4 h12.4 c-.6 2 -3 3 -6.2 3 c-3.2 0 -5.6 -1 -6.2 -3 Z" fill={c.p} stroke={c.k} strokeWidth=".4" />
    {c.hatch('M11 14.4 h12.4 c-.6 2 -3 3 -6.2 3 c-3.2 0 -5.6 -1 -6.2 -3 Z', { angle: 90, gap: 0.5, sw: 0.16 })}
    <path d="M16 17.4 h2.4 l.8 6 h-4 Z" fill={c.k} />
    <path d="M7.6 23.4 h19.2 c-.8 3 -4.6 4.4 -9.6 4.4 c-5 0 -8.8 -1.4 -9.6 -4.4 Z" fill={c.p} stroke={c.k} strokeWidth=".4" />
    {c.hatch('M7.6 23.4 h19.2 c-.8 3 -4.6 4.4 -9.6 4.4 c-5 0 -8.8 -1.4 -9.6 -4.4 Z', { angle: 90, gap: 0.5, sw: 0.16 })}
    <path d="M15 27.8 h4.4 l1 3.6 h-6.4 Z" fill={c.k} />
    {/* basin */}
    <path d="M3 31.4 H31.4 L30 36.4 H4.4 Z" fill={c.p} stroke={c.k} strokeWidth=".45" />
    {c.hatch('M3.6 33 H30.8 L30 36.4 H4.4 Z', { angle: 90, gap: 0.6, sw: 0.18, base: 0.12 })}
    <path d="M2.4 30.6 H32 v1.2 H2.4 Z" fill={c.k} />
    {c.hatch(rect(0, 36.4, W, 4), { angle: 0, gap: 0.5, sw: 0.2, base: 0.15 })}
  </g>
)

const windmill = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 6
  const sail = (a: number) => (
    <g key={a} transform={`rotate(${a} 20 ${g - 20})`}>
      <path d={`M20 ${g - 20} V${g - 34}`} stroke={c.k} strokeWidth=".5" />
      <path d={`M20.4 ${g - 23} H24 V${g - 34} H20.4 Z`} fill={c.p} fillOpacity=".7" stroke={c.k} strokeWidth=".3" />
      {c.line(`M20.4 ${g - 25.2} H24 M20.4 ${g - 27.4} H24 M20.4 ${g - 29.6} H24 M20.4 ${g - 31.8} H24 M22.2 ${g - 23} V${g - 34}`, 0.18)}
    </g>
  )
  return (
    <g>
      {sky(c, W, g)}
      {cloud(c, 28, 9, 14)}{cloud(c, 0, 26, 9, true)}
      {birds(c, [[36, 16, 0.8], [39, 18.4, 0.6]])}
      {c.hatch(`M-1 ${g} V${g - 3} C8 ${g - 7} 30 ${g - 7} 45 ${g - 2} V${g} Z`, { angle: 20, gap: 0.7, sw: 0.18, base: 0.1 })}
      {/* tower mill */}
      <path d={`M14 ${g - 2} L16.6 ${g - 20} H23.4 L26 ${g - 2} Z`} fill={c.p} stroke={c.k} strokeWidth=".45" />
      {c.hatch(`M21 ${g - 2} L20.6 ${g - 20} H23.4 L26 ${g - 2} Z`, { angle: 90, gap: [0.7, 0.34], sw: 0.17, box: [20.6, g - 20, 26, g] })}
      <path d={`M15.6 ${g - 20} C16 ${g - 24.6} 24 ${g - 24.6} 24.4 ${g - 20} Z`} fill={c.k} />
      <path d={`M18.8 ${g - 2} v-4 a1.2 1.2 0 0 1 2.4 0 v4 Z M19.4 ${g - 13} h1.4 v2 h-1.4 Z`} fill={c.k} />
      {c.line(`M12 ${g - 8.4} H28`, 0.5)}
      {c.line(`M12.6 ${g - 8.4} v1.6 M15 ${g - 8.4} v1.6 M25 ${g - 8.4} v1.6 M27.4 ${g - 8.4} v1.6 M12 ${g - 6.8} H28`, 0.22)}
      {[18, 108, 198, 288].map(sail)}
      <circle cx="20" cy={g - 20} r="1" fill={c.k} />
      {/* field */}
      {c.hatch(rect(-1, g, W + 2, H - g), { angle: 0, gap: 0.55, sw: 0.2, base: 0.12 })}
      <path d={`M-1 ${g} H${W + 1}`} stroke={c.k} strokeWidth=".45" />
      <path d={`M33 ${g} v-3.4 h5 v3.4 Z M32.4 ${g - 3.4} l3.1 -2 l3.1 2 Z`} fill={c.k} />
      {c.line(`M3 ${g} l.6 -3 M4.6 ${g} l-.2 -3.4 M6.4 ${g} l-.8 -3 M8 ${g} l.4 -3.2`, 0.25)}
    </g>
  )
}

const tram = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 4.6
  return (
    <g>
      {sky(c, W, 8)}
      {/* street fronts */}
      <path d={`M-1 ${g} V6 H12 V4 H26 V7 H40 V3.6 H52 V6.6 H65 V${g} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.hatch(`M-1 ${g} V6 H12 V4 H26 V7 H40 V3.6 H52 V6.6 H65 V${g} Z`, { angle: 0, gap: 1, sw: 0.14 })}
      {[2, 6, 14, 18, 22, 29, 33, 37, 42, 46, 50, 55, 59].map((x, i) => <path key={x} d={`M${x} ${9 + (i % 3) * 0.6} h2 v3 h-2 Z M${x} ${14.6 + (i % 3) * 0.4} h2 v3 h-2 Z`} fill={c.k} />)}
      {/* overhead wire and pole */}
      {c.line(`M-1 7.4 H65 M56 ${g} V4 M56 5 H50 M36 7.4 L33 ${g - 13.4}`, 0.25)}
      {/* the car */}
      <path d={`M12 ${g - 2.6} V${g - 12} C12 ${g - 13} 13 ${g - 13.6} 14 ${g - 13.6} H44 C45 ${g - 13.6} 46 ${g - 13} 46 ${g - 12} V${g - 2.6} Z`} fill={c.p} stroke={c.k} strokeWidth=".45" />
      <path d={`M10.6 ${g - 14.6} H47.4 V${g - 13.4} H10.6 Z`} fill={c.k} />
      {c.hatch(`M12 ${g - 2.6} V${g - 7.2} H46 V${g - 2.6} Z`, { angle: 90, gap: 0.6, sw: 0.18, base: 0.3 })}
      {[17.4, 22.6, 27.8, 33, 38.2].map(x => <rect key={x} x={x} y={g - 12} width="4.2" height="4" fill={c.k} />)}
      <path d={`M12.8 ${g - 12} h3 v9 h-3 Z M43 ${g - 12} h2.4 v9 h-2.4 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      {c.text('LONTANO · 7', 29, g - 4, 2.4, { font: 'sans', fill: c.p, ls: 0.4 })}
      <circle cx="29" cy={g - 15.6} r="1" fill={c.p} stroke={c.k} strokeWidth=".35" />
      {wheel(c, 19, g - 1.6, 1.8, 6, 0.55)}{wheel(c, 39, g - 1.6, 1.8, 6, 0.55)}
      <path d={`M9 ${g - 2.6} H49 v.9 H9 Z`} fill={c.k} />
      {/* cobbles, rails, a walker */}
      {c.hatch(rect(-1, g, W + 2, H - g), { angle: 0, gap: 0.55, sw: 0.2, base: 0.12 })}
      <path d={`M-1 ${g + 0.2} H${W + 1}`} stroke={c.k} strokeWidth=".5" />
      <path d={`M5 ${g + 2} l.6 -4 a.8 .8 0 1 1 .9 0 l.8 4 Z M58 ${g + 2.4} l.8 -4.4 a.8 .8 0 1 1 .9 0 l1.2 4.4 Z`} fill={c.k} />
    </g>
  )
}

export const STAMPS_2: StampDef[] = [
  stamp({ id: 'mountain', series: 'mountains', ink: '#2c5237', value: '50', art: c => tablet(c, mountain) }),
  stamp({ id: 'pass', series: 'mountains', ink: '#5a3a82', value: '70', w: 78, h: 56, art: c => wide(c, pass, { caption: 'VALICO DEL SOLE' }) }),
  stamp({ id: 'lake', series: 'mountains', ink: '#1f5f86', value: '16', w: 78, h: 56, perf: 4.6, art: c => wide(c, lake, { caption: 'LAGO SPECCHIO' }) }),
  stamp({ id: 'horn', series: 'mountains', ink: '#3a4a66', ink2: '#26221f', value: '90', art: c => tablet(c, horn, { arch: true }) }),
  stamp({ id: 'rifugio', series: 'mountains', ink: '#7a4a20', value: '14', art: c => tablet(c, rifugio, { top: 'RIFUGIO' }) }),
  stamp({ id: 'viaduct', series: 'mountains', ink: '#2f4f4a', value: '55', w: 78, h: 56, art: c => wide(c, viaduct, { caption: 'IL VIADOTTO' }) }),

  stamp({ id: 'campanile', series: 'cities', ink: '#345a4b', value: '3', art: c => tablet(c, campanile) }),
  stamp({ id: 'bridge', series: 'cities', ink: '#6a4a2a', value: '22', w: 78, h: 56, art: c => wide(c, bridge, { caption: 'PONTE VECCHIO DI LONTANO' }) }),
  stamp({ id: 'arcade', series: 'cities', ink: '#8a3a2a', value: '11', art: c => tablet(c, arcade, { top: 'I PORTICI' }) }),
  stamp({ id: 'gate', series: 'cities', ink: '#4a3a66', value: '28', art: c => tablet(c, gate, { arch: true, solid: true }) }),
  stamp({ id: 'dome', series: 'cities', ink: '#1f4a6a', value: '65', perf: 4.4, art: c => tablet(c, dome, { top: 'IL DUOMO' }) }),
  stamp({ id: 'fountain', series: 'cities', ink: '#2a6a5a', value: '7', art: c => oval(c, fountain, { bottom: 'LA FONTANA' }) }),
  stamp({ id: 'windmill', series: 'cities', ink: '#8a6a24', value: '13', art: c => tablet(c, windmill) }),
  stamp({ id: 'tram', series: 'cities', ink: '#7a1f3a', value: '17', w: 78, h: 56, art: c => wide(c, tram, { caption: 'IL TRANVAI' }) }),
]
