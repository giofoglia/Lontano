import type { ReactNode } from 'react'
import { hash, rng, shade } from './geometry'

export interface SealEmblemDef {
  id: string
  nameKey: string
  /** artwork in a 40 x 40 box using currentColor; 'initial' is drawn from the sender's name */
  art: ReactNode | null
}

const star = (() => {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 6.2 : 15, a = (Math.PI / 5) * i - Math.PI / 2
    pts.push(`${(20 + r * Math.cos(a)).toFixed(2)},${(20.6 + r * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
})()

const S = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
const F = { fill: 'currentColor' }

export const SEAL_EMBLEMS: SealEmblemDef[] = [
  { id: 'initial', nameKey: 'composer.seal.initial', art: null },
  {
    id: 'fleur', nameKey: 'composer.seal.fleur', art: (<g {...F}>
      <path d="M20 4 C24.5 10 25.5 16 22.4 22.5 H17.6 C14.5 16 15.5 10 20 4 Z" />
      <path d="M17 23 C15.5 18 12 14.5 8 15.5 C5.5 18.5 7 22.5 10.5 23.5 C8.8 23.6 7.8 24.8 8 26.4 C11.5 27 15.5 26 17 23 Z" />
      <path d="M17 23 C15.5 18 12 14.5 8 15.5 C5.5 18.5 7 22.5 10.5 23.5 C8.8 23.6 7.8 24.8 8 26.4 C11.5 27 15.5 26 17 23 Z" transform="translate(40 0) scale(-1 1)" />
      <rect x="12.5" y="23.6" width="15" height="3.2" rx="1.2" />
      <path d="M20 27.6 C22.4 31 22.4 34 20 37 C17.6 34 17.6 31 20 27.6 Z M17.4 27.8 C15.6 30.6 13.4 31.6 11 31.4 C12 33.8 16.4 33.6 18 29.6 Z M22.6 27.8 C24.4 30.6 26.6 31.6 29 31.4 C28 33.8 23.6 33.6 22 29.6 Z" />
    </g>),
  },
  {
    id: 'anchor', nameKey: 'composer.seal.anchor', art: (<g {...S} strokeWidth="2.4">
      <circle cx="20" cy="7.6" r="2.7" strokeWidth="1.8" />
      <path d="M20 10.6 V33 M13.4 15.4 H26.6 M8 23.6 C8.6 30.6 14 34 20 34 C26 34 31.4 30.6 32 23.6" />
      <path d="M5.4 26.4 L8 20.4 L11.8 25.2 Z M34.6 26.4 L32 20.4 L28.2 25.2 Z" fill="currentColor" strokeWidth=".6" />
    </g>),
  },
  { id: 'heart', nameKey: 'composer.seal.heart', art: <path {...F} d="M20 34 C8 25 4.6 18 7.6 12.4 C10.6 7.2 17.4 7.8 20 13.4 C22.6 7.8 29.4 7.2 32.4 12.4 C35.4 18 32 25 20 34 Z" /> },
  { id: 'star', nameKey: 'composer.seal.star', art: <polygon {...F} points={star} /> },
  {
    id: 'rose', nameKey: 'composer.seal.rose', art: (<g {...S} strokeWidth="1.7">
      {[0, 72, 144, 216, 288].map(a => <path key={a} d="M13.2 12.6 A7.4 7.4 0 0 1 26.8 12.6" transform={`rotate(${a} 20 18.6)`} />)}
      <path d="M20 18.6 m-1.2 .4 a1.8 1.8 0 1 1 2.8 1.2 a3.6 3.6 0 1 1 -5 -3.4 a5.4 5.4 0 0 1 8.6 .2" strokeWidth="1.5" />
      <path d="M20 29.6 V36 M20 34 C16.6 34.6 14 33 12.6 30.4 C16 29.8 18.6 31 20 34 Z M20 34 C23.4 34.6 26 33 27.4 30.4 C24 29.8 21.4 31 20 34 Z" fill="currentColor" strokeWidth="1" />
    </g>),
  },
  {
    id: 'bee', nameKey: 'composer.seal.bee', art: (<g>
      <g {...S} strokeWidth="1.5">
        <ellipse cx="10.6" cy="16" rx="7.4" ry="3.8" transform="rotate(24 10.6 16)" />
        <ellipse cx="29.4" cy="16" rx="7.4" ry="3.8" transform="rotate(-24 29.4 16)" />
        <path d="M18.6 7 C17.6 4.6 16 3.6 14.4 3.8 M21.4 7 C22.4 4.6 24 3.6 25.6 3.8" strokeWidth="1.1" />
      </g>
      <g {...F}>
        <circle cx="20" cy="9.6" r="3.1" />
        <ellipse cx="20" cy="15.4" rx="4.4" ry="3" />
        <path d="M15 20 H25 C25.6 21.2 25.8 22.4 25.7 23.4 H14.3 C14.2 22.4 14.4 21.2 15 20 Z M14.6 25.2 H25.4 C25 26.6 24.4 27.8 23.6 28.8 H16.4 C15.6 27.8 15 26.6 14.6 25.2 Z M17.6 30.6 H22.4 L20 35.6 Z" />
      </g>
    </g>),
  },
  {
    id: 'key', nameKey: 'composer.seal.key', art: (<g {...S} strokeWidth="2.5">
      <circle cx="20" cy="10" r="5.2" />
      <path d="M20 15.4 V35 M20 27.4 H26.4 M20 32.6 H25" />
      <circle cx="20" cy="10" r="1" fill="currentColor" strokeWidth="1" />
    </g>),
  },
  {
    id: 'crown', nameKey: 'composer.seal.crown', art: (<g {...F}>
      <path d="M8.4 27.6 L6 13.6 L13.6 20.4 L20 9.6 L26.4 20.4 L34 13.6 L31.6 27.6 Z" />
      <rect x="8.4" y="29.2" width="23.2" height="3.6" rx="1" />
      <circle cx="6" cy="11.8" r="1.9" /><circle cx="20" cy="7.4" r="2.1" /><circle cx="34" cy="11.8" r="1.9" />
    </g>),
  },
  {
    id: 'tree', nameKey: 'composer.seal.tree', art: (<g {...F}>
      <circle cx="20" cy="13" r="8.4" /><circle cx="12.4" cy="18.6" r="5.8" /><circle cx="27.6" cy="18.6" r="5.8" /><circle cx="20" cy="20" r="5" />
      <path d="M18.2 23 H21.8 L22.8 33 H27.6 V35.4 H12.4 V33 H17.2 Z" />
    </g>),
  },
  {
    id: 'moon', nameKey: 'composer.seal.moon', art: (<g {...F}>
      <path d="M24 5.4 A14.6 14.6 0 1 0 34.6 27 A11.6 11.6 0 0 1 24 5.4 Z" />
      <path d="M29.6 9 l1.2 2.9 l3 .3 l-2.3 2 l.7 3 l-2.6 -1.6 l-2.6 1.6 l.7 -3 l-2.3 -2 l3 -.3 z" />
    </g>),
  },
]

export interface WaxColorDef { id: string; nameKey: string; color: string }
export const WAX_COLORS: WaxColorDef[] = [
  { id: 'oxblood', nameKey: 'composer.wax.oxblood', color: '#8c1f1f' },
  { id: 'vermilion', nameKey: 'composer.wax.vermilion', color: '#b8301f' },
  { id: 'gold', nameKey: 'composer.wax.gold', color: '#b88a2c' },
  { id: 'navy', nameKey: 'composer.wax.navy', color: '#24365c' },
  { id: 'forest', nameKey: 'composer.wax.forest', color: '#22543a' },
  { id: 'plum', nameKey: 'composer.wax.plum', color: '#5e2553' },
  { id: 'black', nameKey: 'composer.wax.black', color: '#2a2523' },
  { id: 'pearl', nameKey: 'composer.wax.pearl', color: '#cfc3b0' },
]

function blobPath(seed: number) {
  const r = rng(seed)
  const p1 = r() * 6.28, p2 = r() * 6.28, p3 = r() * 6.28
  const bulgeA = r() * 6.28, bulgeB = bulgeA + 2 + r() * 2
  const n = 40
  const pts: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const bulge = (c: number, amp: number) => { const d = Math.atan2(Math.sin(a - c), Math.cos(a - c)); return amp * Math.exp(-d * d * 9) }
    const rad = 43 + 2.4 * Math.sin(2 * a + p1) + 1.8 * Math.sin(5 * a + p2) + 1.1 * Math.sin(9 * a + p3) + bulge(bulgeA, 5.5) + bulge(bulgeB, 3.6)
    pts.push([rad * Math.cos(a), rad * Math.sin(a)])
  }
  const mid = (a: [number, number], b: [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  let d = ''
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n]
    const m = mid(p, q)
    if (i === 0) { const m0 = mid(pts[n - 1], p); d += `M${m0[0].toFixed(1)},${m0[1].toFixed(1)}` }
    d += `Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${m[0].toFixed(1)},${m[1].toFixed(1)}`
  }
  return d + 'Z'
}

export interface WaxSealArtProps {
  color: string
  emblem: string
  /** letter used by the 'initial' emblem */
  initial?: string
  /** unique id prefix for gradients/filters */
  uid: string
  /** skip SVG filters (thumbnails) */
  cheap?: boolean
}

/** Wax seal artwork centred on 0,0 with a radius of about 50 units. */
export function WaxSealArt({ color, emblem, initial, uid, cheap }: WaxSealArtProps) {
  const def = SEAL_EMBLEMS.find(e => e.id === emblem) ?? SEAL_EMBLEMS[0]
  const hi = shade(color, 0.34), lo = shade(color, -0.42), mid = shade(color, -0.12)
  const blob = blobPath(hash(emblem + color))
  const art = def.art ?? (
    <text x="20" y="31" textAnchor="middle" fill="currentColor" style={{ fontFamily: "'IM Fell English', Georgia, serif", fontSize: 31, fontStyle: 'italic' }}>
      {(initial || 'L').slice(0, 1).toUpperCase()}
    </text>
  )
  const emb = (c: string, dx: number, dy: number, o = 1) => <g transform={`translate(${-26 + dx} ${-26 + dy}) scale(1.3)`} style={{ color: c }} opacity={o}>{art}</g>
  return (
    <g>
      <defs>
        <radialGradient id={uid + 'b'} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor={hi} /><stop offset=".5" stopColor={color} /><stop offset="1" stopColor={lo} />
        </radialGradient>
        <radialGradient id={uid + 'w'} cx="60%" cy="66%" r="75%">
          <stop offset="0" stopColor={shade(color, 0.12)} /><stop offset=".7" stopColor={mid} /><stop offset="1" stopColor={lo} />
        </radialGradient>
        {!cheap && (
          <filter id={uid + 'f'} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="b" />
            <feSpecularLighting in="b" surfaceScale="5" specularConstant=".75" specularExponent="22" lightingColor="#fff6e6" result="s">
              <feDistantLight azimuth="225" elevation="48" />
            </feSpecularLighting>
            <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
            <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".8" k4="0" />
          </filter>
        )}
        {!cheap && (
          <filter id={uid + 's'} x="-30%" y="-30%" width="170%" height="170%"><feGaussianBlur stdDeviation="3" /></filter>
        )}
      </defs>
      <path d={blob} fill="#1d0f08" opacity={cheap ? 0.22 : 0.42} transform="translate(2 4.5)" filter={cheap ? undefined : `url(#${uid}s)`} />
      <path d={blob} fill={`url(#${uid}b)`} filter={cheap ? undefined : `url(#${uid}f)`} />
      <circle r="31.5" fill={`url(#${uid}w)`} />
      <path d="M-22.3 22.3 A31.5 31.5 0 0 1 22.3 -22.3" fill="none" stroke={lo} strokeWidth="2.2" opacity=".85" strokeLinecap="round" />
      <path d="M22.3 -22.3 A31.5 31.5 0 0 1 -22.3 22.3" fill="none" stroke={hi} strokeWidth="1.8" opacity=".75" strokeLinecap="round" />
      <circle r="27" fill="none" stroke={lo} strokeWidth="1" opacity=".55" transform="translate(.5 .5)" />
      <circle r="27" fill="none" stroke={hi} strokeWidth=".8" opacity=".5" transform="translate(-.4 -.4)" />
      {emb(lo, 1.1, 1.3, 0.9)}
      {emb(hi, -0.9, -1, 0.8)}
      {emb(shade(color, 0.08), 0, 0)}
      <ellipse cx="-26" cy="-30" rx="9" ry="3.4" fill="#fff" opacity=".2" transform="rotate(-42 -26 -30)" />
    </g>
  )
}

export function WaxSeal({ color, emblem, initial, uid, size = 56, cheap, className }: WaxSealArtProps & { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="-56 -54 112 112" aria-hidden="true">
      <WaxSealArt color={color} emblem={emblem} initial={initial} uid={uid} cheap={cheap} />
    </svg>
  )
}
