// Pictorial series: couriers and transport, lighthouses and harbours.
import type { ReactNode } from 'react'
import type { Ctx, StampDef } from './stampKit'
import { ell, f2, hatchLines, rays, rect, starPoints, stamp } from './stampKit'
import { commem, oval, tablet, wide } from './stampFrames'
import { birds, cloud, cypress, night, pine, sea, sky, wheel } from './stampScenes'

// ---------- pictures ----------
/** Square-rigged sail, bellied by a wind from the left. */
function squareSail(c: Ctx, x: number, y0: number, y1: number, hw: number): ReactNode {
  const d = `M${f2(x - hw)} ${y0}Q${f2(x)} ${f2(y0 + 0.5)} ${f2(x + hw)} ${y0}Q${f2(x + hw * 1.25)} ${f2((y0 + y1) / 2)} ${f2(x + hw * 1.1)} ${y1}Q${f2(x)} ${f2(y1 + 1)} ${f2(x - hw * 1.1)} ${y1}Q${f2(x - hw * 0.8)} ${f2((y0 + y1) / 2)} ${f2(x - hw)} ${y0}Z`
  return (
    <g>
      <path d={d} fill={c.p} stroke={c.k} strokeWidth=".32" strokeLinejoin="round" />
      {c.hatch(`M${f2(x + hw * 0.2)} ${y0}L${f2(x + hw * 1.3)} ${y0}V${y1 + 1}H${f2(x + hw * 0.35)}Q${f2(x + hw * 0.6)} ${f2((y0 + y1) / 2)} ${f2(x + hw * 0.2)} ${y0}Z`, { angle: 90, gap: 0.55, sw: 0.16, box: [x, y0, x + hw * 1.4, y1 + 1] })}
      <path d={d} fill="none" stroke={c.k} strokeWidth=".32" strokeLinejoin="round" />
    </g>
  )
}

const ship = (c: Ctx, W: number, H: number): ReactNode => {
  const wl = H - 9.5
  return (
    <g>
      {sky(c, W, wl)}
      {cloud(c, 1.5, 9, 13)}{cloud(c, 33, 14.5, 10, true)}
      {birds(c, [[37, 6, 0.8], [40.4, 8.2, 0.6]])}
      {sea(c, W, wl, H)}
      {/* rigging */}
      {c.line(`M13 ${wl - 22} L5.6 ${wl - 1.6} M22 ${wl - 25} L13 ${wl - 22} M22 ${wl - 25} L31 ${wl - 22.4} L42.6 ${wl - 3.2} M22 ${wl - 25} L42.6 ${wl - 3.2}`, 0.16)}
      {/* masts */}
      <path d={`M13 ${wl - 0.5} V${wl - 22.4} M22 ${wl - 0.5} V${wl - 26} M31 ${wl - 0.5} V${wl - 22.6}`} stroke={c.k} strokeWidth=".5" />
      {/* spanker and jibs */}
      <path d={`M12.6 ${wl - 13} L4.6 ${wl - 10.6} L6 ${wl - 2.4} L12.6 ${wl - 3.4} Z`} fill={c.p} stroke={c.k} strokeWidth=".32" strokeLinejoin="round" />
      {c.hatch(`M12.6 ${wl - 13} L4.6 ${wl - 10.6} L6 ${wl - 2.4} L12.6 ${wl - 3.4} Z`, { angle: 75, gap: 0.8, sw: 0.16 })}
      <path d={`M31.6 ${wl - 21} L42.4 ${wl - 3.4} L32 ${wl - 5} Z M31.6 ${wl - 15.4} L38.6 ${wl - 3.6} L32 ${wl - 4.4}Z`} fill={c.p} stroke={c.k} strokeWidth=".32" strokeLinejoin="round" />
      {squareSail(c, 13, wl - 20.4, wl - 15, 2.9)}{squareSail(c, 13, wl - 14, wl - 4.6, 3.9)}
      {squareSail(c, 22, wl - 24, wl - 19.4, 2.6)}{squareSail(c, 22, wl - 18.6, wl - 12.6, 3.7)}{squareSail(c, 22, wl - 11.8, wl - 4.2, 4.5)}
      {squareSail(c, 31, wl - 20.6, wl - 15.4, 2.7)}{squareSail(c, 31, wl - 14.4, wl - 4.6, 3.8)}
      <path d={`M22 ${wl - 26} l4.6 .9 l-4.6 1z`} fill={c.k} />
      {/* hull */}
      <path d={`M4.4 ${wl - 3.4} C5.4 ${wl - 0.4} 7 ${wl + 1.4} 9 ${wl + 2} H33.4 C36 ${wl + 1.2} 38 ${wl - 0.8} 39.4 ${wl - 3.6} L43.4 ${wl - 5.2} L39 ${wl - 3.2} L35.6 ${wl - 2.6} H9 Z`} fill={c.k} />
      <path d={`M7.4 ${wl - 1} H37`} stroke={c.p} strokeWidth=".3" />
      <path d={`M10 ${wl + 0.3} h1 m3 0 h1 m3 0 h1 m3 0 h1 m3 0 h1 m3 0 h1 m3 0 h1`} stroke={c.p} strokeWidth=".5" />
      {c.line(`M3 ${wl + 3.4} q2 -1 4 0 t4 0 t4 0 M30 ${wl + 3.6} q2 -1 4 0 t4 0 t4 0 M12 ${wl + 5.6} q2.4 -1 4.8 0 t4.8 0 t4.8 0`, 0.4)}
    </g>
  )
}

const locomotive = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 6.5 // rail level
  return (
    <g>
      {sky(c, W, g)}
      {/* distant hills and telegraph */}
      {c.hatch(`M0 ${g} V${g - 9} C6 ${g - 13} 12 ${g - 11} 18 ${g - 7} C26 ${g - 12} 36 ${g - 13} 44 ${g - 8} V${g} Z`, { angle: 30, gap: 1, sw: 0.18 })}
      {/* smoke */}
      <path d={`M8.6 ${g - 21.4} C5 ${g - 23} 6 ${g - 28} 10 ${g - 27} C10 ${g - 31.6} 17 ${g - 32.6} 19 ${g - 28.8} C22 ${g - 32.8} 29.6 ${g - 31.6} 29.6 ${g - 27.4} C34 ${g - 30} 40 ${g - 28} 39.4 ${g - 24.4} C42 ${g - 25} 45 ${g - 24} 46 ${g - 22.6} V${g - 20} C40 ${g - 21} 32 ${g - 19.4} 26 ${g - 21} C20 ${g - 19.4} 13 ${g - 19.8} 8.6 ${g - 21.4} Z`} fill={c.p} stroke={c.k} strokeWidth=".32" />
      {c.hatch(`M9 ${g - 22} C14 ${g - 20} 20 ${g - 19.6} 26 ${g - 21.2} C32 ${g - 19.6} 40 ${g - 21} 46 ${g - 20} V${g - 23.4} C38 ${g - 24.4} 30 ${g - 22.6} 26 ${g - 23.6} C20 ${g - 22.4} 13 ${g - 23} 9 ${g - 24} Z`, { angle: 0, gap: 0.6, sw: 0.16 })}
      {/* tender */}
      <path d={`M37.6 ${g - 12.6} H46 V${g - 3.6} H37.6 Z`} fill={c.k} />
      <path d={`M38.6 ${g - 11.4} H46 M38.6 ${g - 5} H46`} stroke={c.p} strokeWidth=".25" />
      {/* cab */}
      <path d={`M27 ${g - 17.4} H37.4 V${g - 16.2} H36.6 V${g - 3.6} H27.6 V${g - 16.2} H27 Z`} fill={c.k} />
      <rect x="29.4" y={g - 14.6} width="5" height="4.8" fill={c.p} />
      <path d={`M31.9 ${g - 14.6} v4.8`} stroke={c.k} strokeWidth=".3" />
      {/* boiler */}
      <path d={`M7.2 ${g - 13.4} a1.4 1.4 0 0 1 1.4 -1.4 H27.6 V${g - 5.2} H7.2 Z`} fill={c.k} />
      <path d={`M9 ${g - 13.4} H27 M9 ${g - 12.4} H27`} stroke={c.p} strokeWidth=".24" opacity=".85" />
      <path d={`M12.6 ${g - 14.6} v9 M17.6 ${g - 14.6} v9 M22.6 ${g - 14.6} v9`} stroke={c.p} strokeWidth=".28" />
      {/* chimney, domes, lamp */}
      <path d={`M8.4 ${g - 14.6} V${g - 19.4} h-.9 l.5 -2.2 h3.8 l.5 2.2 h-.9 V${g - 14.6} Z`} fill={c.k} />
      <path d={`M14.2 ${g - 14.6} v-1.4 a1.9 1.9 0 0 1 3.8 0 v1.4 Z M20.2 ${g - 14.6} v-.8 a1.3 1.3 0 0 1 2.6 0 v.8 Z`} fill={c.k} />
      <path d={`M24.8 ${g - 14.6} v-2.2 M24 ${g - 16.8} h1.6`} stroke={c.k} strokeWidth=".5" />
      <rect x="5.4" y={g - 12} width="1.9" height="2.2" fill={c.k} />
      {/* frame, cylinder, buffer beam, cowcatcher */}
      <path d={`M5.6 ${g - 5.4} H37.6 V${g - 4.2} H5.6 Z`} fill={c.k} />
      <rect x="6.6" y={g - 4.6} width="5.4" height="3" rx=".5" fill={c.k} />
      <path d={`M5.8 ${g - 4.4} L1.4 ${g - 0.1} H6.8 Z`} fill={c.k} />
      {c.line(`M3.2 ${g - 1.9} H6.4 M4.4 ${g - 3.2} H6.2`, 0.22, c.p)}
      {wheel(c, 9.4, g - 2, 1.9, 6, 0.55)}
      {wheel(c, 17.6, g - 3.5, 3.5, 10, 0.75)}{wheel(c, 25.4, g - 3.5, 3.5, 10, 0.75)}
      {wheel(c, 33, g - 2.5, 2.4, 8, 0.6)}{wheel(c, 41.6, g - 2.3, 2.2, 8, 0.6)}
      <path d={`M12 ${g - 3.2} L17.6 ${g - 2.2} H25.4`} stroke={c.k} strokeWidth=".7" strokeLinecap="round" fill="none" />
      <circle cx="17.6" cy={g - 2.2} r=".55" fill={c.p} stroke={c.k} strokeWidth=".2" /><circle cx="25.4" cy={g - 2.2} r=".55" fill={c.p} stroke={c.k} strokeWidth=".2" />
      {/* track bed */}
      <path d={`M0 ${g} H${W}`} stroke={c.k} strokeWidth=".55" />
      {c.hatch(rect(0, g + 0.5, W, H - g), { angle: 0, gap: 0.7, sw: 0.2, base: 0.12 })}
      <path d={`M1 ${g + 1.4} h2.4 m2.6 0 h2.4 m2.6 0 h2.4 m2.6 0 h2.4 m2.6 0 h2.4 m2.6 0 h2.4 m2.6 0 h2.4 m2.6 0 h2.4 m2.6 0 h2.4`} stroke={c.k} strokeWidth="1" />
    </g>
  )
}


const pigeon = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {sky(c, W, H, { bottom: 1.7 })}
    {cloud(c, -2, H - 2.4, 15)}{cloud(c, 19, H - 0.6, 17, true)}{cloud(c, 22, 8, 9)}
    {/* far wing */}
    <path d="M17 19 C17.6 12.6 21 7.6 27.6 5.6 C27.6 11 25.4 16.4 21.4 20.4 Z" fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
    {c.hatch('M17 19 C17.6 12.6 21 7.6 27.6 5.6 C27.6 11 25.4 16.4 21.4 20.4 Z', { angle: -55, gap: 0.55, sw: 0.18 })}
    {/* tail */}
    <path d="M9.6 21.6 L1.6 19 L3.2 21.8 L1 23.6 L3.6 24.8 L2 27 L10.6 25 Z" fill={c.p} stroke={c.k} strokeWidth=".35" strokeLinejoin="round" />
    {c.hatch('M9.6 21.6 L1.6 19 L3.2 21.8 L1 23.6 L3.6 24.8 L2 27 L10.6 25 Z', { angle: 14, gap: 0.6, sw: 0.18 })}
    {/* body and head */}
    <path d="M8.6 22.2 C11.6 18.4 18.6 16.8 24 18.4 C25.2 15.8 28.8 15.4 30.2 17.8 C30.7 18.7 30.7 19.6 30.3 20.3 L32.8 21.3 L30.2 21.9 C29.4 24 27.2 25.4 24.8 25.3 C19.8 28.6 12.6 27.8 8.6 22.2 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
    {c.hatch('M8.6 22.2 C12.6 24.6 19.6 24.8 25.2 21.6 C27 22.8 28.8 22.9 30.2 21.9 C29.4 24 27.2 25.4 24.8 25.3 C19.8 28.6 12.6 27.8 8.6 22.2 Z', { angle: 25, gap: 0.5, sw: 0.18, cross: -30 })}
    {c.hatch('M23.6 19 C24.6 20.8 26.4 21.5 28 20.9 C27 22.7 24.6 22.9 23 21.6 Z', { angle: 80, gap: 0.4, sw: 0.16 })}
    <circle cx="28" cy="18.5" r=".65" fill={c.k} />
    <path d="M30.3 19.8 L32.8 21.3 L30.2 21.9 Z" fill={c.k} />
    {/* near wing, raised */}
    <path d="M12.4 20.6 C9.6 13.6 10.6 6.6 15.4 1.6 C18.6 7.4 19.6 14 18.2 21 C16.2 22 14 21.8 12.4 20.6 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
    {c.hatch('M12.4 20.6 C9.6 13.6 10.6 6.6 15.4 1.6 C14 8 13.8 14.4 15 21.4 C14 21.4 13 21.2 12.4 20.6 Z', { angle: -76, gap: 0.48, sw: 0.18 })}
    {c.line('M15.2 3.4 C14.6 9 14.8 15 16 21.2 M16.6 6.4 C16.8 11.4 17 16 17.2 21 M13.6 6 C12.4 10.6 12.4 15.6 13.4 20.6 M12.4 9.6 C11.4 13 11.6 17 12.6 19.8', 0.2)}
    {/* the letter, in the beak */}
    <g transform="rotate(14 31 25)">
      <rect x="27.6" y="22.4" width="7" height="4.6" fill={c.p} stroke={c.k} strokeWidth=".35" />
      <path d="M27.6 22.4 l3.5 2.6 l3.5 -2.6" fill="none" stroke={c.k} strokeWidth=".28" />
      <circle cx="31.1" cy="25" r=".7" fill={c.k} />
    </g>
  </g>
)

const balloon = (c: Ctx, W: number, H: number): ReactNode => {
  const env = 'M22 3.6 C14.2 3.6 10 9.4 10 15 C10 21.4 16.8 25.6 19.6 29.4 H24.4 C27.2 25.6 34 21.4 34 15 C34 9.4 29.8 3.6 22 3.6 Z'
  return (
    <g>
      {sky(c, W, H - 5, { top: 0.8, bottom: 1.9 })}
      {cloud(c, 0, 26, 12)}{cloud(c, 31, 30.4, 13, true)}{cloud(c, 33, 12, 9)}
      {birds(c, [[6, 12, 0.8], [8.6, 14.6, 0.6]])}
      {/* far hills and a town */}
      {c.hatch(`M0 ${H} V${H - 4.6} C7 ${H - 8} 13 ${H - 6.4} 19 ${H - 4.4} C26 ${H - 7.6} 36 ${H - 7} 44 ${H - 3.6} V${H} Z`, { angle: 28, gap: 0.8, sw: 0.2, base: 0.1 })}
      <path d={`M24 ${H - 5.4} v-2.4 l.8 -1.2 l.8 1.2 v2.4 M27 ${H - 5.6} h3 v-1.4 h-3z M31 ${H - 5.2} v-3 h1.2 v3`} fill={c.k} />
      {/* envelope with striped gores */}
      <path d={env} fill={c.p} />
      {c.hatch('M22 3.6 C18.6 6 17 12 17.4 18 C17.6 22.6 19 26.6 20.6 29.4 H19.6 C16.8 25.6 10 21.4 10 15 C10 9.4 14.2 3.6 22 3.6 Z M22 3.6 C25.4 6 27 12 26.6 18 C26.4 22.6 25 26.6 23.4 29.4 H22 Z', { angle: 90, gap: 0.5, sw: 0.2, base: 0.25 })}
      {c.hatch('M22 3.6 C29.8 3.6 34 9.4 34 15 C34 21.4 27.2 25.6 24.4 29.4 C27 24 31.6 20.6 31 14 C30.6 9 27 5 22 3.6 Z', { angle: 60, gap: 0.5, sw: 0.2 })}
      {c.line('M22 3.6 C18.6 6 17 12 17.4 18 C17.6 22.6 19 26.6 20.6 29.4 M22 3.6 C25.4 6 27 12 26.6 18 C26.4 22.6 25 26.6 23.4 29.4 M22 3.6 V29.4 M22 3.6 C14 6.6 12.6 17 19.6 28 M22 3.6 C30 6.6 31.4 17 24.4 28', 0.22)}
      <path d={env} fill="none" stroke={c.k} strokeWidth=".45" />
      <path d="M10.2 16.6 C16 19.6 28 19.6 33.8 16.6" fill="none" stroke={c.k} strokeWidth=".5" />
      <path d="M19.6 29.4 h4.8 v1 h-4.8z" fill={c.k} />
      {/* ropes and basket */}
      {c.line('M19.8 30.4 L20.2 33.6 M24.2 30.4 L23.8 33.6 M21.3 30.4 L21.5 33.6 M22.7 30.4 L22.5 33.6', 0.2)}
      <path d="M19.8 33.6 h4.4 l-.4 3 h-3.6z" fill={c.k} />
      <path d="M20.2 34.6 h3.6 M20.4 35.6 h3.2" stroke={c.p} strokeWidth=".2" />
      <path d="M24.2 33.4 l3 -1 l-2.6 2" fill={c.k} />
    </g>
  )
}

const posthorn = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {c.hatch(rect(0, 0, W, H), { angle: 0, gap: 0.8, sw: 0.18 })}
    {c.fine(rays(17.2, 19, 12, 24, 48), 0.18)}
    {/* cord and tassels */}
    {c.line('M10.6 24.6 C7.6 30 11.6 34 15.4 30.6 C17.6 34.6 23.6 33 22.6 27.6', 0.6)}
    <path d="M11 31 l-1.6 5.4 l2.6 .4 l.6 -5 Z M21.4 30.6 l1.6 5.6 l-2.8 .4 l-.4 -5.4 Z" fill={c.k} />
    {c.line('M10.2 34 l2 .3 M21.4 34 l1.2 -.2', 0.2, c.p)}
    {/* coil */}
    <circle cx="15.6" cy="20" r="7.2" fill="none" stroke={c.p} strokeWidth="3.6" />
    <circle cx="15.6" cy="20" r="7.2" fill="none" stroke={c.k} strokeWidth="2.6" />
    <path d="M10.6 15.2 A7 7 0 0 1 20.6 15" fill="none" stroke={c.p} strokeWidth=".45" strokeLinecap="round" />
    {/* mouth pipe */}
    <path d="M2.2 12.8 H16" stroke={c.p} strokeWidth="3" /><path d="M2.6 12.8 H16" stroke={c.k} strokeWidth="1.9" strokeLinecap="round" />
    <path d="M2.4 11.2 v3.2" stroke={c.k} strokeWidth="1.5" strokeLinecap="round" />
    {/* bell */}
    <path d="M15.6 11.6 C21 11.6 25 10.6 27.4 8.6 L31 5.4 C32 6.4 32.4 9.4 32.4 12.9 C32.4 16.4 32 19.4 31 20.4 L27.4 17.2 C25 15.2 21 14.2 15.6 14.2 Z" fill={c.k} stroke={c.p} strokeWidth=".5" />
    <path d="M30.6 7.4 C31.2 9 31.4 11 31.4 12.9 C31.4 14.8 31.2 16.8 30.6 18.4" fill="none" stroke={c.p} strokeWidth=".4" />
    <path d="M17 12.5 C22 12.4 25.6 11.4 28.6 9" fill="none" stroke={c.p} strokeWidth=".35" strokeLinecap="round" />
    <path d="M22 11 v3.6 M24.4 10.4 v4.9" stroke={c.p} strokeWidth=".3" />
  </g>
)

/** A trotting horse in a 30 x 22 box, hooves on y = 21.6. */
function horse(c: Ctx, x: number, y: number, s: number, far = false): ReactNode {
  const body = 'M24.6 2.4 L25.4 0.5 L26.4 2.2 C27.6 3 28.8 4.6 29.5 6.4 C29.8 7.3 29.2 8.1 28.3 7.9 L26.4 7.5 C25.6 7.7 24.8 7.5 24.2 7 C23.6 8.6 22.4 10 21.2 11 C21.4 12.2 21 13.2 20.2 13.6 L23 15.2 L22.4 18.2 L23.2 18.8 L22.8 19.6 L21 19 L21.5 16 L18.6 14.4 L18.7 17.6 L18.3 20.8 L19 21.6 H17 L17 17.2 L16.4 13.8 C14 14.6 11.8 14.4 10.4 13.6 L9.2 15.8 L10.3 18.8 L9.4 20.9 L10.1 21.6 H8 L8.2 19 L6.5 15.8 L7 12.6 C5.8 11 5.9 8.8 6.8 7.4 C4.8 7.8 3.4 9.2 2.8 11.6 C2.4 13.6 3 15.4 2.4 17 C0.6 15 0.3 11.6 1.6 9 C2.8 6.6 4.8 5.4 7.4 5.5 C10.4 4.9 14.2 5.5 17.4 6 C19.6 5 22 3.4 24.6 2.4 Z'
  const farLegs = 'M19.4 13.4 L20.8 17.2 L20.2 20.8 L20.9 21.6 H19 L18.9 17.4 L17.6 13.8 Z M10.6 13 L13 15.6 L12.2 18.8 L13.2 19.4 L12.8 20.2 L10.9 19.6 L11.4 16.2 L8.6 13.8 Z'
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {far ? c.hatch(body, { angle: 60, gap: 0.5 / s, sw: 0.17 / s, base: 0.2, box: [0, 0, 30, 22] }) : <>
        <path d={farLegs} fill={c.tint(0.55)} />
        <path d={body} fill={c.k} />
        {c.line('M24 3.2 C22.4 4.6 20.4 5.8 18.6 6.6 M24.6 4.2 C23 5.8 21.4 7 19.6 7.8 M10 6.4 C8.6 7.4 8 9 8.2 11', 0.22 / s, c.p)}
        <circle cx="27" cy="4.6" r=".38" fill={c.p} />
      </>}
    </g>
  )
}

const rider = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 3.2
  return (
    <g>
      {sky(c, W, g - 4)}
      {cloud(c, 3, 8.6, 14)}{cloud(c, 45, 6.6, 12, true)}
      {/* far country */}
      {c.hatch(`M0 ${g} V${g - 6.4} C8 ${g - 10} 16 ${g - 9} 22 ${g - 5.4} C32 ${g - 9.4} 50 ${g - 11} 64 ${g - 6} V${g} Z`, { angle: 24, gap: 0.9, sw: 0.18 })}
      {cypress(c, 5, g - 0.4, 9)}{cypress(c, 8.4, g - 0.2, 6.6)}
      <path d={`M52 ${g - 0.2} v-5 h2.6 v5 M51.4 ${g - 5.2} l2 -2.2 l2 2.2 Z M56.4 ${g - 0.2} v-3.4 h4 v3.4 Z`} fill={c.k} />
      <path d={`M14.4 ${g} v-3.4 a1.3 1.3 0 0 1 2.6 0 v3.4 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      {/* road */}
      {c.hatch(rect(0, g, W, H - g), { angle: 0, gap: 0.6, sw: 0.2, base: 0.1 })}
      <path d={`M0 ${g} H${W}`} stroke={c.k} strokeWidth=".45" />
      {/* dust */}
      {c.line(`M10 ${g - 0.8} q2 -2.4 4.6 -.6 q1.6 -2.6 4.4 -.8 M3 ${g - 0.6} q1.6 -1.6 3.4 -.4`, 0.3)}
      {horse(c, 21.6, g - 21.6 * 0.86, 0.86)}
      {/* rider */}
      <g transform={`translate(21.6 ${g - 21.6 * 0.86}) scale(.86)`}>
        <path d="M9.6 5.6 h3.6 v3.6 h-3.6z" fill={c.p} stroke={c.k} strokeWidth=".35" />
        <path d="M13.2 5.6 L15.4 10.6 L17.4 10.4 L17.2 11.6 L14.4 12 L12.2 6.8 Z" fill={c.k} stroke={c.p} strokeWidth=".3" />
        <path d="M12 6.2 C11.4 3.6 11.8 1.2 13 -0.6 L16 -0.9 C16.8 1.4 16.8 3.8 16.2 5.9 Z" fill={c.k} />
        <path d="M11.4 5.2 L9.2 7.4 L10 3.6 Z" fill={c.k} />
        <circle cx="14.7" cy="-2.3" r="1.35" fill={c.k} />
        <path d="M12.4 -3.3 H17.4 L16.4 -3.9 L15.9 -5.4 H13.6 L13.3 -3.9 Z" fill={c.k} />
        <path d="M15.4 0.4 L18.6 -1.4 L16.6 -2.2" fill="none" stroke={c.k} strokeWidth=".9" strokeLinejoin="round" />
        <path d="M16.4 -2.5 L21.6 -3.6 L23.2 -5 L23.6 -2 L21.8 -2.8 L16.6 -1.9 Z" fill={c.k} />
        {c.line('M14.6 5.8 L22 5.2 L26.4 6.4', 0.25 / 0.86)}
      </g>
    </g>
  )
}

const coach = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 3
  const hs = 0.62, hy = g - 21.6 * hs
  return (
    <g>
      {sky(c, W, g - 4)}
      {cloud(c, 40, 7, 14)}{cloud(c, 2, 5.6, 9, true)}
      {c.hatch(`M0 ${g} V${g - 7} C10 ${g - 12} 22 ${g - 10} 30 ${g - 6} C40 ${g - 10} 54 ${g - 9} 64 ${g - 5} V${g} Z`, { angle: 24, gap: 0.9, sw: 0.18 })}
      {pine(c, 60, g, 11)}{pine(c, 56.4, g, 7.4)}
      {c.hatch(rect(0, g, W, H - g), { angle: 0, gap: 0.6, sw: 0.2, base: 0.1 })}
      <path d={`M0 ${g} H${W}`} stroke={c.k} strokeWidth=".45" />
      {/* team */}
      {horse(c, 44.6, hy - 0.5, hs, true)}{horse(c, 42.6, hy, hs)}
      {horse(c, 33.4, hy - 0.5, hs, true)}{horse(c, 31.4, hy, hs)}
      {c.line(`M28.6 ${g - 9} L44 ${g - 9.6} L58 ${g - 9.2} M28 ${g - 13} L47 ${g - 14.6} L59.6 ${g - 14.2}`, 0.22)}
      {/* coach body */}
      <path d={`M6 ${g - 17} H24.6 C25.4 ${g - 17} 25.8 ${g - 16.2} 25.6 ${g - 15.4} L24 ${g - 8.4} C23.6 ${g - 7} 22.6 ${g - 6.4} 21.4 ${g - 6.4} H9.6 C8.2 ${g - 6.4} 7.2 ${g - 7.2} 6.8 ${g - 8.6} L5.4 ${g - 15.6} C5.2 ${g - 16.4} 5.4 ${g - 17} 6 ${g - 17} Z`} fill={c.k} />
      <path d={`M4.6 ${g - 18.2} H26.4 V${g - 17} H4.6 Z`} fill={c.k} />
      <rect x="7.6" y={g - 15.6} width="4" height="4" fill={c.p} /><rect x="13.4" y={g - 15.6} width="4.4" height="4" fill={c.p} /><rect x="19.6" y={g - 15.6} width="4" height="4" fill={c.p} />
      {c.line(`M12.6 ${g - 10.4} V${g - 6.8} M18.6 ${g - 10.4} V${g - 6.8} M7.4 ${g - 10.4} H23.4`, 0.24, c.p)}
      {c.text('POSTE', 15.6, g - 7.9, 2, { font: 'sans', fill: c.p, ls: 0.3 })}
      {/* luggage, box seat and coachman */}
      <path d={`M8 ${g - 18.2} v-2.2 h5 v2.2 Z M14 ${g - 18.2} v-1.6 h4.4 v1.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      <path d={`M25 ${g - 12} H29.4 V${g - 9.6} H24.6 Z`} fill={c.k} />
      <path d={`M25.4 ${g - 12} C25 ${g - 14} 25.4 ${g - 16} 26.4 ${g - 17} L28.4 ${g - 17} C29 ${g - 15.6} 29 ${g - 13.6} 28.6 ${g - 12} Z`} fill={c.k} />
      <circle cx="27.4" cy={g - 18.2} r="1.05" fill={c.k} />
      <path d={`M25.8 ${g - 19} h3.4 l-.7 -.5 l-.3 -1.2 h-1.6 l-.2 1.2 Z`} fill={c.k} />
      {c.line(`M28 ${g - 15.4} L31 ${g - 14} M31 ${g - 14} L33 ${g - 21} L37.6 ${g - 19}`, 0.25)}
      {/* springs and wheels */}
      {c.line(`M7 ${g - 6.6} C10 ${g - 4.4} 20 ${g - 4.4} 24 ${g - 6.6}`, 0.4)}
      {wheel(c, 10.4, g - 4.5, 4.5, 10, 0.7)}{wheel(c, 23.6, g - 3.5, 3.5, 8, 0.65)}
      {c.line(`M3 ${g - 0.8} q1.6 -2 3.6 -.6 M-1 ${g - 0.6} q1.6 -1.6 3 -.2`, 0.3)}
    </g>
  )
}

const steamer = (c: Ctx, W: number, H: number): ReactNode => {
  const wl = H - 9
  return (
    <g>
      {sky(c, W, wl)}
      {cloud(c, 30, 8, 13, true)}
      {birds(c, [[36, 14, 0.8], [39.6, 16.4, 0.6]])}
      {sea(c, W, wl, H)}
      {/* smoke, blown astern */}
      <path d={`M16.6 ${wl - 18} C13 ${wl - 19.6} 11 ${wl - 22} 8 ${wl - 22.4} C4 ${wl - 23} 2 ${wl - 25.4} -1 ${wl - 25} V${wl - 30} C3 ${wl - 31} 6 ${wl - 28.6} 9.6 ${wl - 27.6} C13 ${wl - 26.6} 15.6 ${wl - 23.4} 18.4 ${wl - 20.4} Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      {c.hatch(`M17 ${wl - 18.6} C13 ${wl - 20} 11 ${wl - 22.6} 8 ${wl - 23} C4 ${wl - 23.6} 2 ${wl - 26} -1 ${wl - 25.6} V${wl - 28} C4 ${wl - 28} 8 ${wl - 26} 11 ${wl - 24.4} C13.6 ${wl - 23} 15.6 ${wl - 21.4} 17.6 ${wl - 19.4} Z`, { angle: 20, gap: 0.5, sw: 0.18 })}
      <path d={`M24.2 ${wl - 17.6} C21 ${wl - 19} 20 ${wl - 21} 17 ${wl - 22}`} fill="none" stroke={c.k} strokeWidth=".3" />
      {/* masts and rigging */}
      <path d={`M7.4 ${wl - 3} L6.6 ${wl - 19} M35 ${wl - 3.4} L34.4 ${wl - 17.6}`} stroke={c.k} strokeWidth=".45" />
      {c.line(`M6.6 ${wl - 18.6} L2.6 ${wl - 3.4} M6.6 ${wl - 18.6} L15.4 ${wl - 9.4} M34.4 ${wl - 17.2} L41.4 ${wl - 4.4} M34.4 ${wl - 17.2} L25 ${wl - 9.4} M6.6 ${wl - 18.6} L34.4 ${wl - 17.2}`, 0.16)}
      <path d={`M6.6 ${wl - 19} l-3.4 .6 l3.4 .9z`} fill={c.k} />
      {/* funnels */}
      {[15.6, 23.2].map(x => (
        <g key={x}>
          <path d={`M${x} ${wl - 8.4} L${x - 0.5} ${wl - 17.6} H${x + 2.9} L${x + 3.4} ${wl - 8.4} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
          {c.hatch(`M${x + 1.5} ${wl - 8.4} L${x + 1.2} ${wl - 17.6} H${x + 2.9} L${x + 3.4} ${wl - 8.4} Z`, { angle: 90, gap: 0.4, sw: 0.16 })}
          <path d={`M${x - 0.5} ${wl - 17.6} H${x + 2.9} L${x + 3} ${wl - 15.2} H${x - 0.38} Z`} fill={c.k} />
        </g>
      ))}
      {/* superstructure */}
      <path d={`M10.6 ${wl - 3.6} V${wl - 6.6} H12.6 V${wl - 8.6} H28.6 V${wl - 6.6} H31.4 V${wl - 3.6} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      <path d={`M13.6 ${wl - 7.6} h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1 M11.6 ${wl - 5.2} h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1`} stroke={c.k} strokeWidth=".6" />
      <path d={`M9 ${wl - 9.4} h3 l.4 .9 h-3.8z M28.8 ${wl - 9.4} h3 l.4 .9 h-3.8z`} fill={c.k} />
      {/* hull */}
      <path d={`M1.6 ${wl - 4.4} L3.2 ${wl + 1.6} H38.6 C40.4 ${wl - 0.4} 41.8 ${wl - 2.6} 42.8 ${wl - 5.2} L38.4 ${wl - 3.8} H4 Z`} fill={c.k} />
      <path d={`M3.4 ${wl - 2.6} H41`} stroke={c.p} strokeWidth=".28" />
      <path d={`M3 ${wl + 0.6} H39.4`} stroke={c.p} strokeWidth=".2" opacity=".7" />
      {/* bow wave and wake */}
      <path d={`M38 ${wl + 1.8} q2 -2.6 4.6 -1.4 q1.4 -1.2 2.4 0 v1.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      {c.line(`M-1 ${wl + 3} q2.4 -1.2 4.8 0 t4.8 0 M24 ${wl + 3.8} q2.4 -1.2 4.8 0 t4.8 0 t4.8 0 M8 ${wl + 6} q2.4 -1 4.8 0 t4.8 0`, 0.4)}
    </g>
  )
}

const biplane = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {sky(c, W, H, { top: 0.8, bottom: 1.8 })}
    {cloud(c, 2, 9, 15)}{cloud(c, 44, 24.4, 17, true)}{cloud(c, 6, 26.4, 12)}
    {/* tail */}
    <path d="M51 12.6 L57.4 8.4 L58.6 9 L56 14.4 Z" fill={c.k} />
    <path d="M52 13.4 L61 12.6 L61.6 13.8 L53 15.6 Z" fill={c.p} stroke={c.k} strokeWidth=".35" />
    {/* fuselage */}
    <path d="M25.6 10.8 C30 9.6 38 10 45 11.6 L56 13.2 L56 14.8 L44 16 C37 17.2 30 17.6 25.6 16.6 C24.2 15 24.2 12.4 25.6 10.8 Z" fill={c.p} stroke={c.k} strokeWidth=".4" />
    {c.hatch('M25.2 14 C32 15 44 14.6 56 14 L56 14.8 L44 16 C37 17.2 30 17.6 25.6 16.6 C25 15.8 25 15 25.2 14 Z', { angle: 0, gap: 0.42, sw: 0.18 })}
    <path d="M36.4 10.6 q1.6 -1.9 3.4 -.2" fill="none" stroke={c.k} strokeWidth=".5" />
    <circle cx="38" cy="10" r=".9" fill={c.k} />
    {c.text('L·7', 46.6, 14.1, 2.2, { font: 'sans' })}
    {/* lower wing */}
    <path d="M8.6 17.6 L50 14.4 L51.4 16 L10 19.6 C8.6 19.6 8 18.4 8.6 17.6 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
    {c.hatch('M9 18.6 L51 15.4 L51.4 16 L10 19.6 Z', { angle: 90, gap: 0.5, sw: 0.16 })}
    {/* struts and wires */}
    {c.line('M13 10.4 L14 17.4 M19 9.9 L20 16.9 M40 8.2 L41 15.2 M46 7.7 L47 14.7 M27.6 9.2 L27 11 M33.6 8.7 L34 10.4', 0.4)}
    {c.line('M13 10.4 L20 16.9 M19 9.9 L14 17.4 M40 8.2 L47 14.7 M46 7.7 L41 15.2', 0.16)}
    {/* upper wing */}
    <path d="M6.6 9 L52 5.2 L53.6 7 L8 11 C6.6 11 6 9.8 6.6 9 Z" fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
    {c.hatch('M7 10 L53 6.2 L53.6 7 L8 11 Z', { angle: 90, gap: 0.5, sw: 0.16 })}
    {c.line('M14 8.5 L14.6 10.3 M22 7.8 L22.6 9.7 M30 7.1 L30.6 9 M38 6.5 L38.6 8.3 M46 5.8 L46.6 7.6', 0.18)}
    {/* engine and airscrew */}
    <path d="M23.4 11.2 h2.6 v5 h-2.6 Z" fill={c.k} />
    <ellipse cx="22.6" cy="13.7" rx="1" ry="6.4" fill={c.p} stroke={c.k} strokeWidth=".3" opacity=".9" />
    {c.line('M22.6 7.8 V19.6', 0.5)}
    <circle cx="22.6" cy="13.7" r=".8" fill={c.k} />
    {/* undercarriage */}
    {c.line('M29 16.8 L27.4 21 M33 16.8 L28.4 21 M35 16.6 L36.4 20.4', 0.4)}
    {wheel(c, 27.8, 21.6, 1.7, 6, 0.6)}{wheel(c, 36.6, 21, 1.5, 6, 0.55)}
    {c.line('M58.6 14.6 l1.4 2.4', 0.35)}
  </g>
)

const airship = (c: Ctx, W: number, H: number): ReactNode => {
  const hull = 'M5 11 C12 3.6 46 3 58 11 C46 19 12 18.4 5 11 Z'
  return (
    <g>
      {sky(c, W, H - 4)}
      {cloud(c, 42, 23, 16, true)}{cloud(c, 1, 21.6, 11)}
      {/* fins */}
      <path d="M11 8.4 L3.4 3.6 L4.6 9.8 Z M11 13.6 L3.4 18.4 L4.6 12.2 Z" fill={c.k} />
      <path d="M4.4 10.2 h5 v1.6 h-5 Z" fill={c.k} />
      {/* hull */}
      <path d={hull} fill={c.p} />
      {c.hatch(hull, { angle: 0, gap: [1.5, 0.34], sw: 0.2, box: [5, 5.4, 58, 17.4] })}
      {c.line('M5 11 C14 7.6 46 7.2 58 11 M5 11 C14 14.4 46 14.8 58 11 M16 6 C14.6 9 14.6 13 16 16 M27 4.9 C26 9 26 13 27 17.1 M38 4.9 C39 9 39 13 38 17.1 M48 6.3 C49.4 9 49.4 13 48 15.8', 0.2)}
      <path d={hull} fill="none" stroke={c.k} strokeWidth=".45" />
      {c.text('LONTANO', 32, 10.2, 2.4, { font: 'sans', ls: 0.5 })}
      {/* gondola */}
      {c.line('M26 17.2 L27.4 19.6 M30 17.4 V19.6 M34 17.4 V19.6 M38 17.2 L36.6 19.6', 0.22)}
      <path d="M26.4 19.6 H37.6 L36.4 21.8 H27.6 Z" fill={c.k} />
      <path d="M28.6 20.5 h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1" stroke={c.p} strokeWidth=".45" />
      {c.line('M25.2 19.4 v2.6', 0.4)}
      {/* the town below */}
      {c.hatch(`M0 ${H} V${H - 3.6} C10 ${H - 6} 22 ${H - 5} 30 ${H - 3} C42 ${H - 5.6} 54 ${H - 5} 64 ${H - 2.6} V${H} Z`, { angle: 24, gap: 0.7, sw: 0.2, base: 0.12 })}
      <path d={`M8 ${H - 3.8} v-3.6 l.9 -1.4 l.9 1.4 v3.6 Z M11.4 ${H - 3.6} h4 v-1.6 l-2 -1 l-2 1 Z M16.6 ${H - 3.6} v-2.6 h1.6 v2.6 Z`} fill={c.k} />
    </g>
  )
}

const velocipede = (c: Ctx, W: number, H: number): ReactNode => {
  const g = H - 4
  return (
    <g>
      {sky(c, W, g - 3)}
      {cloud(c, 27, 8, 13)}
      {c.hatch(`M0 ${g} V${g - 5} C8 ${g - 8} 18 ${g - 7} 26 ${g - 4} C32 ${g - 6.6} 40 ${g - 6} 44 ${g - 4.4} V${g} Z`, { angle: 24, gap: 0.9, sw: 0.18 })}
      {cypress(c, 39, g, 12)}{cypress(c, 42, g, 8.6)}
      {c.hatch(rect(0, g, W, H - g), { angle: 0, gap: 0.6, sw: 0.2, base: 0.1 })}
      <path d={`M0 ${g} H${W}`} stroke={c.k} strokeWidth=".45" />
      {/* the high wheel */}
      <circle cx="17" cy={g - 10} r="9.6" fill={c.p} fillOpacity=".55" stroke={c.k} strokeWidth=".7" />
      {c.line(rays(17, g - 10, 0.8, 9.4, 20), 0.18)}
      <circle cx="17" cy={g - 10} r="1.1" fill={c.k} />
      {wheel(c, 33.4, g - 3, 3, 8, 0.6)}
      {/* backbone, fork, bar and saddle */}
      <path d={`M17 ${g - 21} C26 ${g - 21.6} 31.4 ${g - 14} 33.4 ${g - 3}`} fill="none" stroke={c.k} strokeWidth="1" strokeLinecap="round" />
      <path d={`M17 ${g - 10} V${g - 22.4}`} stroke={c.k} strokeWidth=".9" />
      <path d={`M12.6 ${g - 23.2} C14 ${g - 22.2} 20 ${g - 22.2} 21.4 ${g - 23.2}`} fill="none" stroke={c.k} strokeWidth=".8" strokeLinecap="round" />
      <path d={`M19.6 ${g - 21.8} q3 -1.6 6 .4 l-.4 .9 q-2.8 -.9 -5.4 -.2 Z`} fill={c.k} />
      <path d={`M17 ${g - 10} l2.6 3 h1.8`} fill="none" stroke={c.k} strokeWidth=".7" strokeLinecap="round" />
      {/* the mail bag */}
      {c.line(`M24.6 ${g - 20.4} L25.6 ${g - 16.4}`, 0.3)}
      <g transform={`rotate(8 26 ${g - 13})`}>
        <rect x="22.8" y={g - 16.4} width="6.4" height="5.2" rx=".6" fill={c.k} />
        <path d={`M22.8 ${g - 14.6} h6.4`} stroke={c.p} strokeWidth=".25" />
        <rect x="25.3" y={g - 15} width="1.4" height="1.2" fill={c.p} />
      </g>
      <path d={`M3 ${g} v-3 a1.2 1.2 0 0 1 2.4 0 v3 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
    </g>
  )
}

const wingedLetter = (c: Ctx, W: number, H: number): ReactNode => {
  const wing = 'M11 21 C7.6 19 4 14.6 2.4 8.4 C6 9.6 8.6 9 10 6.6 C11.4 9.6 13.6 10.4 15.4 9.4 C15 12.4 15.6 15 17 17 Z'
  return (
    <g>
      {c.hatch(rect(0, 0, W, H), { angle: 0, gap: 0.8, sw: 0.18 })}
      {c.fine(rays(17.2, 22, 9, 26, 40), 0.18)}
      {[1, -1].map(sx => (
        <g key={sx} transform={sx < 0 ? `translate(${W} 0) scale(-1 1)` : undefined}>
          <path d={wing} fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
          {c.hatch('M11 21 C7.6 19 4 14.6 2.4 8.4 C5 13 8 15.6 12 17.6 Z', { angle: 60, gap: 0.5, sw: 0.18 })}
          {c.line('M10 6.6 C10 11 11.4 15 14 18.4 M15.4 9.4 C14.4 12.6 14.8 15.6 16.2 18 M6 9.4 C7 13.4 9 16.6 12.4 19.4', 0.22)}
        </g>
      ))}
      <rect x="7.2" y="17" width="20" height="13.4" fill={c.p} stroke={c.k} strokeWidth=".5" />
      {c.hatch('M7.2 30.4 L14.6 23 L17.2 25 L19.8 23 L27.2 30.4 Z', { angle: 90, gap: 0.5, sw: 0.16 })}
      <path d="M7.2 17 L17.2 25 L27.2 17 M7.2 30.4 L14.6 23 M27.2 30.4 L19.8 23" fill="none" stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
      <circle cx="17.2" cy="24.6" r="2.2" fill={c.k} />
      <polygon points={starPoints(17.2, 24.6, 1.4, 0.55)} fill={c.p} />
      {c.line('M9 34.4 q4 -1.6 8.2 0 t8.2 0', 0.3)}
    </g>
  )
}

// ---------- harbours ----------
function tower(c: Ctx, x: number, base: number, h: number, w0: number, w1: number, bands = 2): ReactNode {
  const top = base - h
  const side = (t: number) => w0 / 2 + ((w1 - w0) / 2) * t // half width at height fraction t (0 base, 1 top)
  const body = `M${f2(x - side(0))} ${base} L${f2(x - side(1))} ${top} H${f2(x + side(1))} L${f2(x + side(0))} ${base} Z`
  const band = (t0: number, t1: number) => `M${f2(x - side(t0))} ${f2(base - h * t0)} L${f2(x - side(t1))} ${f2(base - h * t1)} H${f2(x + side(t1))} L${f2(x + side(t0))} ${f2(base - h * t0)} Z`
  const bs = bands === 2 ? [[0.2, 0.42], [0.64, 0.86]] : [[0.12, 0.3], [0.44, 0.62], [0.76, 0.94]]
  return (
    <g>
      <path d={body} fill={c.p} />
      {bs.map(([a, b], i) => <path key={i} d={band(a, b)} fill={c.k} />)}
      {c.hatch(`M${f2(x + side(0) * 0.25)} ${base} L${f2(x + side(1) * 0.25)} ${top} H${f2(x + side(1))} L${f2(x + side(0))} ${base} Z`, { angle: 90, gap: [0.75, 0.3], sw: 0.17, box: [x, top, x + side(0), base] })}
      <path d={body} fill="none" stroke={c.k} strokeWidth=".4" />
      {/* gallery, lantern, cupola */}
      <path d={`M${f2(x - side(1) - 0.9)} ${top} h${f2(side(1) * 2 + 1.8)} v-.9 h${f2(-side(1) * 2 - 1.8)} Z`} fill={c.k} />
      <rect x={x - side(1) * 0.72} y={top - 4.2} width={side(1) * 1.44} height="3.3" fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.line(`M${f2(x - side(1) * 0.24)} ${top - 4.2} v3.3 M${f2(x + side(1) * 0.24)} ${top - 4.2} v3.3`, 0.22)}
      <path d={`M${f2(x - side(1) * 0.95)} ${top - 4.2} L${x} ${f2(top - 6.9)} L${f2(x + side(1) * 0.95)} ${top - 4.2} Z`} fill={c.k} />
      <circle cx={x} cy={top - 7.3} r=".55" fill={c.k} />
    </g>
  )
}

const lighthouse = (c: Ctx, W: number, H: number): ReactNode => {
  const hz = H - 12
  return (
    <g>
      {sky(c, W, hz)}
      {cloud(c, 26, 9.6, 15)}{cloud(c, 1, 14.6, 9, true)}
      {birds(c, [[31, 15, 0.9], [35, 17.4, 0.7], [28, 18, 0.6]])}
      {sea(c, W, hz, H)}
      {/* a sail on the horizon */}
      <path d={`M36 ${hz - 0.2} l2.2 -4.6 l.4 4.6 Z M39 ${hz - 0.2} l1.2 -3.4 l1.6 3.4 Z`} fill={c.p} stroke={c.k} strokeWidth=".28" />
      <path d={`M35.4 ${hz - 0.2} h6.8 l-.8 1 h-5.2 Z`} fill={c.k} />
      {/* keeper's house */}
      <path d={`M21.6 ${hz + 1.6} V${hz - 4.4} H29.6 V${hz + 1.6} Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.hatch(`M21.2 ${hz - 4.4} L25.6 ${hz - 7.6} L30 ${hz - 4.4} Z`, { angle: 0, gap: 0.42, sw: 0.2, base: 0.3 })}
      <path d={`M23.4 ${hz - 2.8} h1.5 v1.8 h-1.5 Z M26.4 ${hz - 2.8} h1.5 v1.8 h-1.5 Z`} fill={c.k} />
      {tower(c, 16.4, hz + 2, 22.6, 7.4, 4.6)}
      <path d={`M15.7 ${hz - 4} h1.4 v2 h-1.4 Z M15.8 ${hz - 12.6} h1.2 v1.8 h-1.2 Z`} fill={c.k} />
      {/* the rock */}
      <path d={`M-1 ${H} V${hz + 4} C3 ${hz + 1} 7 ${hz + 2.6} 10 ${hz + 1.4} L24 ${hz + 1} C29 ${hz + 0.4} 33 ${hz + 2} 35.4 ${hz + 4.6} C37.4 ${hz + 6.6} 39 ${hz + 9} 40.4 ${H} Z`} fill={c.p} />
      {c.hatch(`M-1 ${H} V${hz + 4} C3 ${hz + 1} 7 ${hz + 2.6} 10 ${hz + 1.4} L24 ${hz + 1} C29 ${hz + 0.4} 33 ${hz + 2} 35.4 ${hz + 4.6} C37.4 ${hz + 6.6} 39 ${hz + 9} 40.4 ${H} Z`, { angle: 62, gap: 0.6, sw: 0.22, cross: 118, base: 0.22 })}
      <path d={`M-1 ${hz + 4} C3 ${hz + 1} 7 ${hz + 2.6} 10 ${hz + 1.4} L24 ${hz + 1} C29 ${hz + 0.4} 33 ${hz + 2} 35.4 ${hz + 4.6} C37.4 ${hz + 6.6} 39 ${hz + 9} 40.4 ${H}`} fill="none" stroke={c.k} strokeWidth=".45" />
      {c.line(`M4 ${hz + 6} l3 -2.4 l2.4 3.4 M14 ${hz + 4.6} l4 2.6 l3 -2 M26 ${hz + 4} l2.6 3 l3 -1.4`, 0.3, c.p)}
      {/* surf */}
      <path d={`M36.6 ${H - 3.6} q1.6 -2.6 3.4 -.6 q1.6 -2 3 0 q1.4 -1 2 .6 v4 h-9 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
    </g>
  )
}

const beacon = (c: Ctx, W: number, H: number): ReactNode => {
  const hz = H - 9
  const beam = (d: string, box: [number, number, number, number], angle: number) => (
    <g>
      <path d={d} fill={c.p} opacity=".92" />
      {c.hatch(d, { angle, gap: [0.5, 1.5], sw: 0.2, box })}
    </g>
  )
  return (
    <g>
      {night(c, W, H, [[5, 26, 0.4], [9, 21], [36, 24, 0.4], [40, 28.6], [31, 30, 0.35], [14, 29.6, 0.35], [3.6, 31]])}
      {/* crescent */}
      <path d="M34.6 16.4 a3.6 3.6 0 1 0 3.4 5 a2.9 2.9 0 0 1 -3.4 -5 Z" fill={c.p} />
      {beam(`M19.6 10.6 L-1 5 V14.6 Z`, [0, 4, 20, 15], 86)}
      {beam(`M24.4 10.6 L45 3.6 V15.6 Z`, [24, 3, 45, 16], 94)}
      {/* sea */}
      <path d={`M0 ${hz} H${W} V${H} H0 Z`} fill={c.k} />
      {c.line(`M-1 ${hz + 1.6} q2.2 -1.2 4.4 0 t4.4 0 t4.4 0 M28 ${hz + 2} q2.2 -1.2 4.4 0 t4.4 0 t4.4 0 M6 ${hz + 4.6} q2.6 -1.2 5.2 0 t5.2 0 t5.2 0 t5.2 0 t5.2 0 M0 ${hz + 7.2} q2.6 -1.2 5.2 0 t5.2 0 M24 ${hz + 7.4} q2.6 -1.2 5.2 0 t5.2 0 t5.2 0`, 0.3, c.p)}
      {/* the rock and the tower, lit from within */}
      <path d={`M10 ${hz + 3.4} C13 ${hz - 1.6} 17 ${hz - 1} 19 ${hz - 2} H25.6 C28 ${hz - 1.6} 31 ${hz - 0.6} 34 ${hz + 3.4} Z`} fill={c.p} />
      {c.hatch(`M10 ${hz + 3.4} C13 ${hz - 1.6} 17 ${hz - 1} 19 ${hz - 2} H25.6 C28 ${hz - 1.6} 31 ${hz - 0.6} 34 ${hz + 3.4} Z`, { angle: 60, gap: 0.5, sw: 0.24, cross: 120, base: 0.3 })}
      {tower(c, 22, hz - 1.6, 16.6, 6.4, 4.2, 3)}
      <circle cx="22" cy={hz - 20.4} r="1.3" fill={c.p} stroke={c.k} strokeWidth=".3" />
      {c.line(rays(22, hz - 20.4, 2.6, 4.6, 12), 0.25, c.p)}
    </g>
  )
}

const harbour = (c: Ctx, W: number, H: number): ReactNode => {
  const hz = H - 10
  return (
    <g>
      {sky(c, W, hz)}
      {/* rising sun */}
      {c.fine(rays(18, hz, 4.6, 15, 24, 0.06), 0.18)}
      <path d={`M13.6 ${hz} a4.4 4.4 0 0 1 8.8 0 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      {cloud(c, 28, 7, 14)}{cloud(c, 1, 9, 9, true)}
      {birds(c, [[30, 12, 0.8], [33, 14, 0.6]])}
      {/* the town on its hill */}
      <path d={`M36 ${hz} C42 ${hz - 9} 54 ${hz - 12} 65 ${hz - 9} V${hz} Z`} fill={c.p} />
      {c.hatch(`M36 ${hz} C42 ${hz - 9} 54 ${hz - 12} 65 ${hz - 9} V${hz} Z`, { angle: 30, gap: 0.8, sw: 0.18 })}
      <path d={`M44 ${hz} v-4.4 h3 v4.4 Z M47.6 ${hz} v-6 h3.4 v6 Z M51.6 ${hz} v-4 h4 v4 Z M56.2 ${hz} v-5.4 h3 v5.4 Z M59.8 ${hz} v-3.6 h4.4 v3.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      <path d={`M43.6 ${hz - 4.4} l1.9 -1.5 l1.9 1.5 Z M47.2 ${hz - 6} l2.1 -1.6 l2.1 1.6 Z M51.2 ${hz - 4} l2.4 -1.6 l2.4 1.6 Z M59.4 ${hz - 3.6} l2.6 -1.6 l2.6 1.6 Z`} fill={c.k} />
      <path d={`M53.4 ${hz - 5} v-7.6 h2.4 v7.6 Z M53 ${hz - 12.6} l1.6 -2.6 l1.6 2.6 Z`} fill={c.k} />
      <path d={`M45 ${hz - 2.6} h.8 m1.8 -.6 h.8 m.8 -1 h.8 m2 1.6 h.8 m1 0 h.8 m2.6 0 h.8 m2.4 .6 h.8`} stroke={c.k} strokeWidth=".7" />
      {sea(c, W, hz, H)}
      {/* the mole and its light */}
      <path d={`M-1 ${hz + 1.4} H22 L23.6 ${hz + 4.6} H-1 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      {c.hatch(`M-1 ${hz + 2.6} H22.6 L23.6 ${hz + 4.6} H-1 Z`, { angle: 90, gap: 0.8, sw: 0.2, base: 0.25 })}
      {tower(c, 19, hz + 1.4, 9, 3, 2.2, 2)}
      {c.line(`M2 ${hz + 1.4} v-1.6 M5 ${hz + 1.4} v-1.6 M8 ${hz + 1.4} v-1.6 M11 ${hz + 1.4} v-1.6 M14 ${hz + 1.4} v-1.6 M1 ${hz - 0.2} H15`, 0.25)}
      {/* boats */}
      <g transform={`translate(30 ${hz + 3})`}>
        <path d="M0 0 H9 L7.6 2 H1.2 Z" fill={c.k} />
        <path d="M4.2 0 V-7.4 M4.6 -7 L8.6 -0.6 H4.6 Z M3.8 -6 L0.6 -0.6 H3.8 Z" fill={c.p} stroke={c.k} strokeWidth=".3" strokeLinejoin="round" />
      </g>
      <g transform={`translate(41 ${hz + 5.4}) scale(1.25)`}>
        <path d="M0 0 H9 L7.6 2 H1.2 Z" fill={c.k} />
        <path d="M4.2 0 V-7.4 M4.6 -7 L8.6 -0.6 H4.6 Z" fill={c.p} stroke={c.k} strokeWidth=".26" strokeLinejoin="round" />
        {c.hatch('M4.6 -7 L8.6 -0.6 H4.6 Z', { angle: 90, gap: 0.5, sw: 0.14, box: [41, hz - 4, 53, hz + 6] })}
      </g>
      <path d={`M56 ${hz + 2.6} h5 l-.8 1.2 h-3.6 Z`} fill={c.k} />
    </g>
  )
}

const crane = (c: Ctx, W: number, H: number): ReactNode => {
  const q = H - 8 // quay level
  return (
    <g>
      {sky(c, W, q)}
      {cloud(c, 1, 7, 12)}{cloud(c, 30, 30 - 18, 9, true)}
      {sea(c, W, q + 2, H)}
      {/* the steamer alongside */}
      <path d={`M27 ${q - 2} H46 V${q + 4.6} H29.4 C28 ${q + 3} 27.2 ${q + 0.6} 27 ${q - 2} Z`} fill={c.k} />
      <path d={`M28 ${q - 0.4} H46`} stroke={c.p} strokeWidth=".26" />
      <path d={`M34 ${q - 2} v-4 h12 v4 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      <path d={`M35.4 ${q - 4.2} h1 m1.2 0 h1 m1.2 0 h1 m1.2 0 h1`} stroke={c.k} strokeWidth=".6" />
      <path d={`M39.4 ${q - 6} l-.3 -6 h3 l.3 6 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      <path d={`M39.1 ${q - 12} h3 l.1 1.8 h-3 Z`} fill={c.k} />
      {c.line(`M31 ${q - 2} L30.6 ${q - 15} M30.6 ${q - 14.6} L34.4 ${q - 6}`, 0.3)}
      {/* quay */}
      <path d={`M-1 ${q} H24.6 V${H} H-1 Z`} fill={c.p} />
      {c.hatch(`M-1 ${q + 0.8} H24.6 V${H} H-1 Z`, { angle: 0, gap: 1.3, sw: 0.22, cross: 90, base: 0.22 })}
      <path d={`M-1 ${q} H24.6 V${H}`} fill="none" stroke={c.k} strokeWidth=".5" />
      <path d={`M21.6 ${q} v-1.8 h1.6 v1.8 Z M2 ${q} v-3 a1.4 1 0 0 1 2.8 0 v3 Z M5.4 ${q} v-2.4 a1.2 .9 0 0 1 2.4 0 v2.4 Z`} fill={c.k} />
      {/* crane: portal, cabin, jib */}
      <path d={`M9.6 ${q} L11.6 ${q - 10} H17.4 L19.4 ${q} H17.8 L16.4 ${q - 8} H12.6 L11.2 ${q} Z`} fill={c.k} />
      {c.line(`M11.4 ${q - 2.6} L17.6 ${q - 6} M17.6 ${q - 2.6} L11.4 ${q - 6}`, 0.3)}
      <path d={`M10 ${q - 16.4} H18.6 V${q - 10} H10 Z`} fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.hatch(`M9.4 ${q - 16.4} L14.3 ${q - 19} L19.2 ${q - 16.4} Z`, { angle: 0, gap: 0.4, sw: 0.2, base: 0.35 })}
      <rect x="14.6" y={q - 15} width="2.8" height="2.6" fill={c.k} />
      {c.line(`M10 ${q - 12} H18.6`, 0.25)}
      {/* jib, a lattice girder */}
      <path d={`M16.6 ${q - 15.6} L34.6 ${q - 31} L35.6 ${q - 30} L18.6 ${q - 12.4} Z`} fill={c.p} stroke={c.k} strokeWidth=".4" strokeLinejoin="round" />
      {c.line(`M18 ${q - 14} l1.6 -3.4 l.6 2 l2 -4.2 l.6 2 l2 -4.2 l.6 2 l2 -4.2 l.6 2 l2 -4 l.6 2 l1.8 -3.6`, 0.24)}
      {c.line(`M13 ${q - 19} L35 ${q - 30.6} M12 ${q - 16.4} L7 ${q - 13}`, 0.2)}
      <path d={`M6 ${q - 14} h3 v4 h-3 Z`} fill={c.k} />
      {/* hoist, hook and crate */}
      {c.line(`M35 ${q - 30.6} V${q - 15}`, 0.25)}
      <path d={`M35 ${q - 15} q1.2 .8 .2 1.8`} fill="none" stroke={c.k} strokeWidth=".4" />
      {c.line(`M35 ${q - 13.4} l-2.6 2.6 M35 ${q - 13.4} l2.6 2.6`, 0.2)}
      <rect x="32" y={q - 10.8} width="6" height="4.4" fill={c.p} stroke={c.k} strokeWidth=".4" />
      {c.line(`M32 ${q - 10.8} l6 4.4 M38 ${q - 10.8} l-6 4.4`, 0.2)}
    </g>
  )
}

const anchor = (c: Ctx, W: number, H: number): ReactNode => (
  <g>
    {c.hatch(rect(0, 0, W, H), { angle: 0, gap: 0.8, sw: 0.18 })}
    {sea(c, W, H - 8.6, H, { base: 0.2 })}
    {/* ring, stock, shank, arms */}
    <circle cx="17.2" cy="6.8" r="2.4" fill="none" stroke={c.p} strokeWidth="2.4" />
    <circle cx="17.2" cy="6.8" r="2.4" fill="none" stroke={c.k} strokeWidth="1.3" />
    <path d="M15.9 9.4 H18.5 L18.9 29 H15.5 Z" fill={c.k} stroke={c.p} strokeWidth=".5" />
    <path d="M9 11.4 H25.4 a.9 .9 0 0 1 0 2.2 H9 a.9 .9 0 0 1 0 -2.2 Z" fill={c.k} stroke={c.p} strokeWidth=".5" />
    <circle cx="8.4" cy="12.5" r="1.3" fill={c.k} /><circle cx="26" cy="12.5" r="1.3" fill={c.k} />
    <path d="M5.4 21 C6 28.4 11.6 32 17.2 32.4 C22.8 32 28.4 28.4 29 21 L26.4 22.6 C25.6 26.4 22 29 17.2 29.2 C12.4 29 8.8 26.4 8 22.6 Z" fill={c.k} stroke={c.p} strokeWidth=".5" strokeLinejoin="round" />
    <path d="M2.6 24 L5.4 17.4 L10 22.4 Z M31.8 24 L29 17.4 L24.4 22.4 Z" fill={c.k} stroke={c.p} strokeWidth=".5" strokeLinejoin="round" />
    {c.line('M17.2 10.4 V28.4', 0.3, c.p)}
    {/* the cable */}
    <path d="M19.4 6 C26 4 29 9 24.6 12.6 C20 16 11 15.6 11.6 20 C12.2 24 22 22.4 23.4 26.6 C24.4 30 20 33.6 14 35.4 C10 36.6 7 38 5 40" fill="none" stroke={c.p} strokeWidth="1.9" strokeLinecap="round" />
    <path d="M19.4 6 C26 4 29 9 24.6 12.6 C20 16 11 15.6 11.6 20 C12.2 24 22 22.4 23.4 26.6 C24.4 30 20 33.6 14 35.4 C10 36.6 7 38 5 40" fill="none" stroke={c.k} strokeWidth="1.1" strokeLinecap="round" strokeDasharray="1.1 .5" />
  </g>
)

const compass = (c: Ctx, W: number, H: number): ReactNode => {
  const cx = W / 2, cy = H / 2
  const point = (a: number, len: number, wd: number, key: string) => (
    <g key={key} transform={`rotate(${a} ${cx} ${cy})`}>
      <path d={`M${cx} ${cy - len} L${cx + wd} ${cy - wd} L${cx} ${cy} Z`} fill={c.k} />
      <path d={`M${cx} ${cy - len} L${cx - wd} ${cy - wd} L${cx} ${cy} Z`} fill={c.p} stroke={c.k} strokeWidth=".3" strokeLinejoin="round" />
    </g>
  )
  return (
    <g>
      {c.hatch(rect(0, 0, W, H), { angle: 0, gap: 0.8, sw: 0.18 })}
      <circle cx={cx} cy={cy} r="15.6" fill={c.p} stroke={c.k} strokeWidth=".5" />
      <circle cx={cx} cy={cy} r="13.4" fill="none" stroke={c.k} strokeWidth=".3" />
      {c.line(rays(cx, cy, 13.4, 15.6, 64), 0.2)}{c.line(rays(cx, cy, 12.4, 15.6, 16), 0.32)}
      {c.fine(rays(cx, cy, 3, 12.4, 32), 0.14)}
      {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(a => point(a, 8.6, 1.3, 'c' + a))}
      {[45, 135, 225, 315].map(a => point(a, 11.6, 2, 'b' + a))}
      {[90, 180, 270, 0].map(a => point(a, a === 0 ? 17.4 : 14.6, 2.7, 'a' + a))}
      <circle cx={cx} cy={cy} r="1.5" fill={c.p} stroke={c.k} strokeWidth=".35" />
      {/* north, marked with a lily */}
      <path d={`M${cx} ${cy - 19.6} c1 1 1 2 .5 2.9 h-1 c-.5 -.9 -.5 -1.9 .5 -2.9 Z M${cx - 0.9} ${cy - 16.9} c-.4 -1 -1.4 -1.4 -2 -.8 c.2 .8 1 1.2 2 .8 Z M${cx + 0.9} ${cy - 16.9} c.4 -1 1.4 -1.4 2 -.8 c-.2 .8 -1 1.2 -2 .8 Z`} fill={c.k} />
      {c.text('E', cx + 16.6, cy + 1, 2.6, { font: 'caps' })}{c.text('O', cx - 16.6, cy + 1, 2.6, { font: 'caps' })}{c.text('S', cx, cy + 19.2, 2.6, { font: 'caps' })}
    </g>
  )
}

const buoy = (c: Ctx, W: number, H: number): ReactNode => {
  const wl = H - 10
  return (
    <g>
      {sky(c, W, wl)}
      {cloud(c, 28, 8, 14)}{cloud(c, 0, 12, 9, true)}
      {/* far ship */}
      <path d={`M33 ${wl - 0.2} h8 l-1 1 h-6 Z M36 ${wl - 0.2} v-3.6 M38 ${wl - 0.2} v-2.8 M36 ${wl - 3.6} q-3 -1 -5.6 .6`} fill="none" stroke={c.k} strokeWidth=".4" />
      {sea(c, W, wl, H)}
      <g transform={`rotate(-7 17 ${wl})`}>
        {/* cage */}
        <path d={`M11.6 ${wl - 3} L15.6 ${wl - 18} H18.4 L22.4 ${wl - 3} Z`} fill={c.p} fillOpacity=".5" stroke={c.k} strokeWidth=".55" strokeLinejoin="round" />
        {c.line(`M17 ${wl - 18} V${wl - 3} M12.8 ${wl - 7.6} H21.2 M14.2 ${wl - 12.8} H19.8 M12.8 ${wl - 7.6} L19.8 ${wl - 12.8} M21.2 ${wl - 7.6} L14.2 ${wl - 12.8} M11.6 ${wl - 3} L21.2 ${wl - 7.6} M22.4 ${wl - 3} L12.8 ${wl - 7.6}`, 0.3)}
        {/* bell */}
        <path d={`M15.4 ${wl - 5} c.2 -2.4 .6 -3.6 1.6 -3.6 c1 0 1.4 1.2 1.6 3.6 Z`} fill={c.k} />
        <circle cx="17" cy={wl - 4.5} r=".5" fill={c.k} />
        {/* lamp */}
        <rect x="15.8" y={wl - 21.4} width="2.4" height="3.4" fill={c.p} stroke={c.k} strokeWidth=".4" />
        <path d={`M15.2 ${wl - 21.4} L17 ${wl - 23.4} L18.8 ${wl - 21.4} Z`} fill={c.k} />
        {c.line(rays(17, wl - 19.8, 2.6, 4.4, 8, 0.39), 0.22)}
        {/* float */}
        <path d={`M8.6 ${wl - 3} H25.4 L24 ${wl + 3} H10 Z`} fill={c.k} />
        <path d={`M9.4 ${wl - 1.4} H24.8`} stroke={c.p} strokeWidth=".35" />
        {c.text('7', 17, wl + 1.9, 3, { font: 'sans', fill: c.p })}
      </g>
      <path d={`M5 ${wl + 3.4} q2.6 -2 5 0 q2.4 -1.6 4.6 0 q2.6 -1.8 5 0 q2.4 -1.6 4.6 0 q2.4 -1.6 4.4 0 v3 h-23.6 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" />
      {c.line(`M7 ${wl + 5.4} q2.4 -1 4.8 0 t4.8 0 t4.8 0 t4.8 0 M30 ${wl + 7} q2.4 -1 4.8 0 t4.8 0`, 0.4)}
      {/* a gull */}
      <path d={`M33 ${wl - 11} q2.6 -2.4 5 -.4 q2.6 -2.4 5.6 -.6 q-3 -.4 -5.2 2 q-2 -1.8 -5.4 -1 Z`} fill={c.p} stroke={c.k} strokeWidth=".3" strokeLinejoin="round" />
    </g>
  )
}

const boats = (c: Ctx, W: number, H: number): ReactNode => {
  const hz = H - 11
  const lateen = (x: number, y: number, s: number, key: string) => (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-7 0 C-6 1.6 -4.6 2.6 -3 2.8 H5 C6.6 2.4 7.8 1.2 8.6 -0.6 L4 0 H-5 Z" fill={c.k} />
      <path d="M0 0 V-11" stroke={c.k} strokeWidth=".4" />
      <path d="M-6.6 -3 L5.6 -15.4 C5.4 -9 3.6 -4 0.4 -1 Z" fill={c.p} stroke={c.k} strokeWidth=".32" strokeLinejoin="round" />
      {c.hatch('M5.6 -15.4 C5.4 -9 3.6 -4 0.4 -1 L-1.6 -1.6 C1.6 -5 4 -9.6 5.6 -15.4 Z', { angle: 80, gap: 0.45 / s, sw: 0.15 / s, box: [-2, -16, 6, 0] })}
      {c.line('M-7.6 -2.4 L6.2 -16', 0.3)}
      <path d="M-4 0 q.4 -1.4 1.2 0 M2 0 q.4 -1.6 1.4 0" fill={c.k} />
    </g>
  )
  return (
    <g>
      {sky(c, W, hz)}
      {c.fine(rays(50, hz, 4, 16, 26, 0.05), 0.18)}
      <path d={`M46 ${hz} a4 4 0 0 1 8 0 Z`} fill={c.p} stroke={c.k} strokeWidth=".35" />
      {cloud(c, 4, 8, 15)}{cloud(c, 30, 5.6, 10, true)}
      {birds(c, [[24, 11, 0.8], [27, 13.4, 0.6]])}
      {/* coast */}
      {c.hatch(`M-1 ${hz} V${hz - 5} C4 ${hz - 8} 10 ${hz - 6} 14 ${hz - 3} C18 ${hz - 4.6} 22 ${hz - 2} 26 ${hz} Z`, { angle: 30, gap: 0.7, sw: 0.18, base: 0.12 })}
      <path d={`M5 ${hz - 5.8} v-3 l.8 -1 l.8 1 v3 Z`} fill={c.k} />
      {sea(c, W, hz, H)}
      {lateen(40, hz + 1.4, 0.55, 'c')}{lateen(18, hz + 4.6, 1, 'a')}{lateen(50, hz + 6, 0.8, 'b')}
      {c.line(`M9 ${hz + 8.6} q2.4 -1 4.8 0 t4.8 0 t4.8 0 M42 ${hz + 9.4} q2.4 -1 4.8 0 t4.8 0 t4.8 0`, 0.4)}
    </g>
  )
}

// ---------- catalogue ----------
export const STAMPS_1: StampDef[] = [
  stamp({ id: 'horse', series: 'couriers', ink: '#3d2c22', value: '30', w: 78, h: 56, art: c => wide(c, rider, { caption: 'IL CORRIERE' }) }),
  stamp({ id: 'coach', series: 'couriers', ink: '#7c3a22', value: '8', w: 78, h: 56, perf: 4.6, art: c => wide(c, coach, { caption: 'LA DILIGENZA' }) }),
  stamp({ id: 'locomotive', series: 'couriers', ink: '#7a1f24', value: '40', art: c => tablet(c, locomotive, { top: 'POSTE' }) }),
  stamp({ id: 'ship', series: 'couriers', ink: '#1d3f6b', value: '25', perf: 4.4, art: c => tablet(c, ship) }),
  stamp({ id: 'steamer', series: 'couriers', ink: '#1c5a5e', value: '60', unit: 'MIGLIA', art: c => tablet(c, steamer, { top: 'VIA DI MARE' }) }),
  stamp({ id: 'balloon', series: 'couriers', ink: '#a04a1c', value: '20', art: c => tablet(c, balloon, { arch: true, solid: true }) }),
  stamp({ id: 'pigeon', series: 'couriers', ink: '#4e3a80', value: '5', art: c => oval(c, pigeon, { bottom: 'POSTA ALATA' }) }),
  stamp({ id: 'posthorn', series: 'couriers', ink: '#7d5c12', value: '12', perf: 5.6, art: c => oval(c, posthorn, { bottom: 'CORNO DI POSTA' }) }),
  stamp({ id: 'biplane', series: 'couriers', ink: '#27467a', value: '3', unit: 'LEGHE', w: 78, h: 56, art: c => wide(c, biplane, { top: 'POSTA AEREA  ·  LONTANO', caption: 'LEGHE' }) }),
  stamp({ id: 'airship', series: 'couriers', ink: '#4a5560', value: '2', unit: 'LEGHE', w: 78, h: 56, perf: 4.6, art: c => wide(c, airship, { top: 'POSTA AEREA  ·  LONTANO', caption: 'IL DIRIGIBILE' }) }),
  stamp({ id: 'velocipede', series: 'couriers', ink: '#2a6248', value: '4', art: c => tablet(c, velocipede, { top: 'POSTA CELERE', ground: 'braid' }) }),
  stamp({ id: 'wingedletter', series: 'couriers', ink: '#a3242f', value: '15', art: c => oval(c, wingedLetter, { bottom: 'LETTERA VOLANTE', solid: true }) }),

  stamp({ id: 'lighthouse', series: 'harbours', ink: '#14575c', value: '15', art: c => tablet(c, lighthouse) }),
  stamp({ id: 'beacon', series: 'harbours', ink: '#1a2c52', value: '35', art: c => tablet(c, beacon, { arch: true }) }),
  stamp({ id: 'harbour', series: 'harbours', ink: '#2b5a7a', value: '45', w: 78, h: 56, art: c => wide(c, harbour, { caption: 'IL PORTO' }) }),
  stamp({ id: 'crane', series: 'harbours', ink: '#5a4a3a', value: '80', art: c => tablet(c, crane, { top: 'PORTO FRANCO' }) }),
  stamp({ id: 'anchor', series: 'harbours', ink: '#1f3f7a', value: '6', art: c => oval(c, anchor, { bottom: 'BUON APPRODO' }) }),
  stamp({ id: 'compass', series: 'harbours', ink: '#28324f', value: '75', art: c => oval(c, compass, { bottom: 'ROSA DEI VENTI' }) }),
  stamp({ id: 'buoy', series: 'harbours', ink: '#9a2f24', value: '9', art: c => tablet(c, buoy, { top: 'SEGNALI' }) }),
  stamp({ id: 'boats', series: 'harbours', ink: '#1f6a55', value: '18', w: 78, h: 56, perf: 5.4, art: c => wide(c, boats, { caption: 'LE PARANZE' }) }),
]

export const _unused1 = [ell, commem, hatchLines]
