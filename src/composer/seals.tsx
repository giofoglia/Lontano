import type { ReactNode } from 'react'
import { hash, rng, shade } from './geometry'
import { EMBLEMS, emblemMarkup } from './catalog/sealEmblems'
import type { SealGroup } from './catalog/sealEmblems'

export interface SealEmblemDef {
  id: string
  nameKey: string
  group: SealGroup
  /** artwork in a 40 x 40 box using currentColor; null for the initial emblems, which are drawn from the sender's name */
  art: ReactNode | null
}

/**
 * Emblem ids may carry an optional trim suffix after a plus sign ("anchor+ribbon", "rose+twine").
 * Everything before the plus is the emblem id proper; unknown ids fall back to the initial.
 */
export function parseSealEmblem(value: string): { emblem: string; trim: string | null } {
  const [emblem, trim] = (value || 'initial').split('+')
  return { emblem: emblem || 'initial', trim: trim || null }
}

const artOf = (svg: string): ReactNode => <g dangerouslySetInnerHTML={{ __html: svg }} />

export const SEAL_EMBLEMS: SealEmblemDef[] = EMBLEMS.map(e => ({
  id: e.id, nameKey: 'composer.seal.' + e.id, group: e.group, art: e.letter ? null : artOf(e.svg),
}))

/**
 * Standalone SVG of an emblem for use as a relief / height map texture:
 * square viewBox (0 0 40 40), the emblem in solid white on a transparent background, no filters.
 * Works for every emblem id (a trim suffix is ignored); for the initial emblems pass the sender's
 * name or first letter. Note: when rasterised through an <img>, web fonts are not available to the
 * SVG, so lettered emblems fall back to a system serif there.
 */
export function sealEmblemSvg(emblemId: string, initial?: string): string {
  const { emblem } = parseSealEmblem(emblemId)
  const inner = emblemMarkup(emblem, initial).replace(/currentColor/g, '#fff')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="512" height="512" color="#fff">${inner}</svg>`
}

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
  const emblemId = parseSealEmblem(emblem).emblem
  const hi = shade(color, 0.34), lo = shade(color, -0.42), mid = shade(color, -0.12)
  const blob = blobPath(hash(emblem + color))
  const art = artOf(emblemMarkup(emblemId, initial))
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
