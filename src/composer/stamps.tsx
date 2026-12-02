import type { ReactNode } from 'react'
import { shade } from './geometry'

export interface StampDef {
  id: string
  nameKey: string
  ink: string
  /** invented denomination */
  value: string
  motif: (ink: string, paper: string) => ReactNode
}

export const STAMP_W = 60
export const STAMP_H = 72
const PAPER = '#f5edd9'

function perforated(w: number, h: number, nx: number, ny: number, r: number) {
  const px = w / nx, py = h / ny
  let d = `M${r},0`
  for (let i = 1; i < nx; i++) d += `L${i * px - r},0A${r},${r} 0 0 0 ${i * px + r},0`
  d += `L${w - r},0A${r},${r} 0 0 0 ${w},${r}`
  for (let i = 1; i < ny; i++) d += `L${w},${i * py - r}A${r},${r} 0 0 0 ${w},${i * py + r}`
  d += `L${w},${h - r}A${r},${r} 0 0 0 ${w - r},${h}`
  for (let i = nx - 1; i > 0; i--) d += `L${i * px + r},${h}A${r},${r} 0 0 0 ${i * px - r},${h}`
  d += `L${r},${h}A${r},${r} 0 0 0 0,${h - r}`
  for (let i = ny - 1; i > 0; i--) d += `L0,${i * py + r}A${r},${r} 0 0 0 0,${i * py - r}`
  return d + `L0,${r}A${r},${r} 0 0 0 ${r},0Z`
}
const OUTLINE = perforated(STAMP_W, STAMP_H, 12, 14, 1.55)

const waves = (y: number, ink: string) => (
  <path d={`M7 ${y} q3 -2.6 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t6 0 t4 0`} fill="none" stroke={ink} strokeWidth=".9" />
)

export const STAMPS: StampDef[] = [
  {
    id: 'ship', nameKey: 'composer.stamp.ship', ink: '#1f3f66', value: '25',
    motif: (k, p) => (<>
      <path d="M13 37 H47 L43 43 H18 Z" fill={k} />
      <path d="M25 37 V11 M36 37 V14" stroke={k} strokeWidth="1" />
      <path d="M26 13 Q37 22 26 33 Z M37 16 Q46 24 37 33 Z" fill={p} stroke={k} strokeWidth=".9" />
      <path d="M24 13 L24 33 L14 33 Z" fill={k} opacity=".75" />
      <path d="M25 11 l6 1.6 l-6 1.6z" fill={k} />
      {waves(46, k)}{waves(49.5, k)}
    </>),
  },
  {
    id: 'locomotive', nameKey: 'composer.stamp.locomotive', ink: '#6a1c1c', value: '40',
    motif: (k, p) => (<>
      <circle cx="24" cy="14" r="3" fill={k} opacity=".3" /><circle cx="30" cy="11" r="4" fill={k} opacity=".3" /><circle cx="38" cy="10.5" r="4.6" fill={k} opacity=".3" />
      <rect x="15" y="26" width="23" height="11" rx="2" fill={k} />
      <rect x="36" y="19" width="11" height="18" fill={k} />
      <rect x="39" y="22" width="5" height="5" fill={p} />
      <path d="M18 26 V20 h-1.5 l1.5 -3 h4 l1.5 3 H22 v6z" fill={k} />
      <circle cx="29.5" cy="26" r="3" fill={k} />
      <path d="M15 37 L9 43 H15Z" fill={k} />
      {[[20, 41, 4], [30, 41, 4], [42, 40, 5]].map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill={k} /><circle cx={x} cy={y} r={r - 1.6} fill={p} /><circle cx={x} cy={y} r=".9" fill={k} /></g>)}
      <path d="M20 41 H42" stroke={k} strokeWidth="1.1" />
      <path d="M7 46.2 H53" stroke={k} strokeWidth="1" />
      <path d="M9 48.6 h3 M15 48.6 h3 M21 48.6 h3 M27 48.6 h3 M33 48.6 h3 M39 48.6 h3 M45 48.6 h3" stroke={k} strokeWidth="1.2" />
    </>),
  },
  {
    id: 'pigeon', nameKey: 'composer.stamp.pigeon', ink: '#4c3a78', value: '5',
    motif: (k, p) => (<>
      <path d="M21 34 L8 40 L11 31 Z" fill={k} />
      <ellipse cx="29" cy="31" rx="12" ry="7.2" fill={k} transform="rotate(-14 29 31)" />
      <circle cx="41" cy="23" r="4.3" fill={k} />
      <circle cx="42.3" cy="22.2" r=".8" fill={p} />
      <path d="M45 22 l3.6 1.3 l-3.8 1.3z" fill={k} />
      <path d="M22 29 Q27 10 42 10 Q39 22 32 31 Z" fill={p} stroke={k} strokeWidth="1" />
      <path d="M27 24 Q31 16 38 13 M29.5 27 Q33 20 39 16.5" stroke={k} strokeWidth=".6" fill="none" />
      <g transform="rotate(12 49 27)"><rect x="46" y="24.5" width="7" height="5" fill={p} stroke={k} strokeWidth=".7" /><path d="M46 24.5 l3.5 2.8 l3.5 -2.8" fill="none" stroke={k} strokeWidth=".6" /></g>
      <path d="M10 46 h12 M26 48 h16 M40 45 h10" stroke={k} strokeWidth=".7" opacity=".6" />
    </>),
  },
  {
    id: 'lighthouse', nameKey: 'composer.stamp.lighthouse', ink: '#14575c', value: '15',
    motif: (k, p) => (<>
      <path d="M33.5 15.5 L53 9 V23 Z M26.5 15.5 L7 10 V22 Z" fill={k} opacity=".28" />
      <path d="M25 43 L27 19 H33 L35 43 Z" fill={k} />
      <path d="M26.6 25 H33.4 L33.8 30 H26.2 Z M25.7 35 H34.3 L34.7 40 H25.3Z" fill={p} />
      <rect x="26.6" y="14" width="6.8" height="5" fill={p} stroke={k} strokeWidth=".9" />
      <path d="M25.5 14 L30 9 L34.5 14 Z" fill={k} />
      <path d="M12 46 Q20 39 30 43 Q41 39 49 46 Z" fill={k} />
      {waves(47.5, k)}{waves(50, k)}
      <path d="M12 14 l2 1 M46 30 l2 -1 M14 28 l1.6 .8" stroke={k} strokeWidth=".6" />
    </>),
  },
  {
    id: 'mountain', nameKey: 'composer.stamp.mountain', ink: '#2c5237', value: '50',
    motif: (k, p) => (<>
      <circle cx="16" cy="15.5" r="3.6" fill="none" stroke={k} strokeWidth="1" />
      <path d="M7 47 L21 22 L29 34 L38 13 L53 47 Z" fill={k} />
      <path d="M38 13 l-4.6 10.8 l3.2 -2.4 l1.8 3.2 l2.6 -3.4 l3 2.6 z M21 22 l-3.8 6.8 l2.8 -1.4 l1.6 2 l1.8 -2.6 l1.6 1.2z" fill={p} />
      <path d="M7 47 Q18 40 30 44 Q42 40 53 47 V51 H7Z" fill={k} opacity=".5" />
      {[12, 17, 44, 48].map(x => <path key={x} d={`M${x} 46 l2 -6 l2 6z`} fill={p} opacity=".8" />)}
    </>),
  },
  {
    id: 'profile', nameKey: 'composer.stamp.profile', ink: '#5a3c1f', value: '10',
    motif: (k, p) => (<>
      <ellipse cx="30" cy="29" rx="19.5" ry="21" fill={p} stroke={k} strokeWidth=".9" />
      <path d="M34 12 C27 11 22 15 22 21 C22 23 21 24.5 19.5 27.2 C19 28.2 20 28.6 21 28.8 L21 31 C21 31.8 21.6 32 22 32.2 L21.6 34 C22 35 22.5 35 22.6 36 C22.8 39 24 40 28 40 C30 40 31 42.5 31 47.5 L44.5 47.5 C43 41 42 38 43 34 C46 28 45 20 42 16 C40 13.5 37 12.2 34 12 Z" fill={k} />
      {[[26, 14.5, -50], [30, 13, -25], [34.5, 13.5, 5], [38.5, 16, 35], [41, 20, 60], [42, 24.6, 85]].map(([x, y, a]) => <ellipse key={x} cx={x} cy={y} rx="2.6" ry="1.1" fill={p} transform={`rotate(${a} ${x} ${y})`} />)}
      <path d="M42.5 27 q3 1.5 2 5 M43 28 q-1 3 -3.4 4" stroke={p} strokeWidth=".7" fill="none" />
    </>),
  },
  {
    id: 'flower', nameKey: 'composer.stamp.flower', ink: '#8a2646', value: '2',
    motif: (k, p) => (<>
      <path d="M30 28 C30 36 29 42 27 49" stroke={k} strokeWidth="1.4" fill="none" />
      <path d="M29 40 C24 39 20 36 19 32 C24 32 28 35 29 40 Z M29.4 44 C34 44 38 41 40 37 C35 36.6 31 39 29.4 44Z" fill={k} />
      {[0, 60, 120, 180, 240, 300].map(a => <ellipse key={a} cx="30" cy="14.5" rx="4" ry="7" fill={k} transform={`rotate(${a} 30 22.5)`} />)}
      {[30, 90, 150, 210, 270, 330].map(a => <path key={a} d="M30 22.5 V15" stroke={p} strokeWidth=".5" transform={`rotate(${a - 30} 30 22.5)`} />)}
      <circle cx="30" cy="22.5" r="3.6" fill={p} stroke={k} strokeWidth=".8" />
      <circle cx="30" cy="22.5" r="1.3" fill={k} />
    </>),
  },
  {
    id: 'sun', nameKey: 'composer.stamp.sun', ink: '#a2601a', value: '1',
    motif: (k, p) => (<>
      {Array.from({ length: 16 }, (_, i) => <path key={i} d={i % 2 ? 'M29 17 L30 9.5 L31 17Z' : 'M28.4 17.5 L30 5 L31.6 17.5Z'} fill={k} transform={`rotate(${i * 22.5} 30 28.5)`} />)}
      <circle cx="30" cy="28.5" r="10" fill={k} />
      <circle cx="30" cy="28.5" r="8.4" fill={p} />
      <circle cx="26.8" cy="26.5" r="1" fill={k} /><circle cx="33.2" cy="26.5" r="1" fill={k} />
      <path d="M26 30.5 Q30 34.5 34 30.5" stroke={k} strokeWidth=".9" fill="none" strokeLinecap="round" />
      <path d="M30 27.5 v2.2 h-1" stroke={k} strokeWidth=".6" fill="none" />
    </>),
  },
  {
    id: 'compass', nameKey: 'composer.stamp.compass', ink: '#28324f', value: '75',
    motif: (k, p) => (<>
      <circle cx="30" cy="29" r="17.5" fill="none" stroke={k} strokeWidth=".8" />
      <circle cx="30" cy="29" r="15" fill="none" stroke={k} strokeWidth=".5" strokeDasharray=".8 1.55" />
      {[45, 135, 225, 315].map(a => <path key={a} d="M30 17 L32.2 26.8 L30 29 L27.8 26.8 Z" fill={k} opacity=".55" transform={`rotate(${a} 30 29)`} />)}
      {[0, 90, 180, 270].map(a => <g key={a} transform={`rotate(${a} 30 29)`}><path d="M30 9 L33.4 25.6 L30 29 Z" fill={k} /><path d="M30 9 L26.6 25.6 L30 29 Z" fill={p} stroke={k} strokeWidth=".6" /></g>)}
      <circle cx="30" cy="29" r="1.6" fill={p} stroke={k} strokeWidth=".7" />
    </>),
  },
  {
    id: 'balloon', nameKey: 'composer.stamp.balloon', ink: '#93401f', value: '20',
    motif: (k, p) => (<>
      <path d="M30 8.5 C19 8.5 14 16 14 22.5 C14 30.5 24 35.5 27 40 H33 C36 35.5 46 30.5 46 22.5 C46 16 41 8.5 30 8.5 Z" fill={k} />
      <path d="M30 8.5 C25 13 24 30 28.2 40 M30 8.5 C35 13 36 30 31.8 40 M22 11.5 C16 18 18 31 26 38 M38 11.5 C44 18 42 31 34 38" stroke={p} strokeWidth=".8" fill="none" />
      <path d="M27.4 40 L28 44 M32.6 40 L32 44" stroke={k} strokeWidth=".7" />
      <rect x="27" y="44" width="6" height="4.6" rx=".6" fill={k} />
      <path d="M8 44 q3 -3 6 -1 q3 -2 5 1z M41 16 q2 -2 4.5 -.6 q3 -1.4 4.5 .6z" fill={k} opacity=".35" />
    </>),
  },
  {
    id: 'posthorn', nameKey: 'composer.stamp.posthorn', ink: '#7a5a14', value: '12',
    motif: (k, p) => (<>
      <circle cx="27" cy="29" r="9" fill="none" stroke={k} strokeWidth="3" />
      <path d="M9 21.5 H26" stroke={k} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M8 19.5 v4" stroke={k} strokeWidth="2" strokeLinecap="round" />
      <path d="M34 22 C38 21 41 22 43 23.5 L52 17 V37 L43 30.5 C41 32 38 34 34.5 35 Z" fill={k} />
      <path d="M50 19.5 V34.5" stroke={p} strokeWidth=".7" />
      <path d="M22 37 C20 42 24 45 27 42 C30 45 34 42 32 37" stroke={k} strokeWidth="1" fill="none" />
      <path d="M24 43 l-2 6 M30 43 l2 6 M22 49 l-1.2 -2 M32 49 l1.2 -2" stroke={k} strokeWidth=".9" strokeLinecap="round" />
    </>),
  },
  {
    id: 'horse', nameKey: 'composer.stamp.horse', ink: '#3a2a22', value: '30',
    motif: (k, p) => (<>
      <path d="M21 48 C21 40 26.5 35.5 25 29.5 L19 31.5 C17 32 15.2 30.2 16.4 28.4 L24 17 L23.4 11.5 L28 15 C37 15 43.5 23 43.5 35 C43.5 40 42.5 44 42.5 48 Z" fill={k} />
      <circle cx="25.4" cy="20.6" r="1.1" fill={p} />
      <path d="M17.6 28.6 l1.4 .6" stroke={p} strokeWidth=".7" />
      <path d="M31 16.5 C37 19 40 26 40 34 M34.5 19.5 C38 24 38.5 30 38 37 M28.5 24 C30 28 29.5 32 27.5 36" stroke={p} strokeWidth=".7" fill="none" />
      <path d="M19 26.5 L27.5 19 M21.5 30.8 L29.5 21" stroke={p} strokeWidth=".6" fill="none" opacity=".8" />
      <path d="M9 48 H51" stroke={k} strokeWidth="1.2" />
    </>),
  },
  {
    id: 'campanile', nameKey: 'composer.stamp.campanile', ink: '#345a4b', value: '3',
    motif: (k, p) => (<>
      <circle cx="16" cy="15" r="4" fill={k} opacity=".35" />
      <path d="M33 44 V18 H41 V44 Z M32 18 L37 9 L42 18 Z" fill={k} />
      <path d="M35.6 26 v-3 a1.4 1.4 0 0 1 2.8 0 v3z M35.6 35 v-3 a1.4 1.4 0 0 1 2.8 0 v3z" fill={p} />
      <path d="M37 9 V6 M35.6 7.2 h2.8" stroke={k} strokeWidth=".7" />
      <ellipse cx="19" cy="33" rx="3.4" ry="12" fill={k} /><ellipse cx="26" cy="36.5" rx="2.8" ry="9" fill={k} /><ellipse cx="47.5" cy="37" rx="2.6" ry="8" fill={k} />
      <path d="M7 47 Q30 38 53 47 V51 H7 Z" fill={k} />
      <path d="M12 48.6 Q30 42 48 48.6" stroke={p} strokeWidth=".6" fill="none" />
    </>),
  },
]

export function stampById(id: string): StampDef {
  return STAMPS.find(s => s.id === id) ?? STAMPS[0]
}

/** Stamp artwork as SVG content in a 60 x 72 box (wrap in <svg> or a transformed <g>). */
export function StampArt({ id, flat }: { id: string; flat?: boolean }) {
  const s = stampById(id)
  const tint = shade(s.ink, 0.8)
  const sky = shade(s.ink, 0.88)
  const font = { fontFamily: "'IM Fell English SC', 'IM Fell English', Georgia, serif" }
  return (
    <g>
      {!flat && <path d={OUTLINE} fill="#3a2a1a" opacity=".28" transform="translate(.7 1.1)" />}
      <path d={OUTLINE} fill={PAPER} />
      <rect x="4" y="4" width="52" height="64" fill={tint} stroke={s.ink} strokeWidth=".9" />
      <rect x="6.6" y="6.6" width="46.8" height="45" fill={sky} stroke={s.ink} strokeWidth=".5" />
      {!flat && <g stroke={s.ink} strokeWidth=".3" opacity=".3">{Array.from({ length: 17 }, (_, i) => <path key={i} d={`M6.6 ${9 + i * 2.5} H53.4`} />)}</g>}
      <svg x="6.6" y="6.6" width="46.8" height="45" viewBox="6.6 6.6 46.8 45" overflow="hidden">{s.motif(s.ink, PAPER)}</svg>
      <text x="30" y="58.6" textAnchor="middle" fill={s.ink} style={{ ...font, fontSize: 5.2, letterSpacing: 1.1 }}>LONTANO</text>
      <path d="M8 61 H21 M39 61 H52" stroke={s.ink} strokeWidth=".5" />
      <text x="30" y="66" textAnchor="middle" fill={s.ink} style={{ ...font, fontSize: 6.4 }}>{s.value}</text>
    </g>
  )
}

export function Stamp({ id, width = 60, className }: { id: string; width?: number; className?: string }) {
  return (
    <svg className={className} width={width} height={width * STAMP_H / STAMP_W} viewBox={`-1 -1 ${STAMP_W + 2.5} ${STAMP_H + 3}`} aria-hidden="true">
      <StampArt id={id} />
    </svg>
  )
}
