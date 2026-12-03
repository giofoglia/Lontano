import type { ReactNode } from 'react'
import { hash, rng, shade } from './geometry'
import './catalog.css'
import './catalog/strings'
import { EMBLEMS, SEAL_LETTERS, emblemMarkup, isLetterEmblem } from './catalog/sealEmblems'
import type { SealGroup } from './catalog/sealEmblems'

export type { SealGroup }
export { SEAL_LETTERS, isLetterEmblem }
export const SEAL_GROUPS: SealGroup[] = ['initials', 'heraldic', 'nature', 'celestial', 'symbols', 'ornaments']
export const sealGroupKey = (g: SealGroup) => 'composer.sealGroup.' + g

export interface SealEmblemDef {
  id: string
  nameKey: string
  group: SealGroup
  /** artwork in a 40 x 40 box using currentColor; null for the initial emblems, which are drawn from a letter */
  art: ReactNode | null
}

/**
 * The value stored in LetterDesign.envelope.sealEmblem is "<emblem>[:<letters>][+<trim>]":
 *   "anchor", "rose+twine", "initial-roman:M", "monogram:GB+ribbon".
 * - <emblem> is the emblem id proper; unknown ids fall back to the initial.
 * - <letters> is one capital A to Z (two for the monogram), the letter cut into a lettered emblem.
 *   Without it (every letter written before letters could be chosen) the seal shows the sender's initial.
 * - <trim> is what lies under the seal.
 */
export type SealTrim = 'ribbon' | 'twine'
export const SEAL_TRIMS: SealTrim[] = ['ribbon', 'twine']
const cleanLetters = (raw: string | null | undefined, max: number): string | null => {
  const l = Array.from((raw ?? '').toUpperCase()).filter(c => SEAL_LETTERS.includes(c)).slice(0, max).join('')
  return l || null
}
export function parseSealEmblem(value: string): { emblem: string; trim: SealTrim | null; letter: string | null } {
  const [head, trim] = (value || 'initial').split('+')
  const [emblem, raw] = head.split(':')
  const id = emblem || 'initial'
  return { emblem: id, trim: trim === 'ribbon' || trim === 'twine' ? trim : null, letter: isLetterEmblem(id) ? cleanLetters(raw, id === 'monogram' ? 2 : 1) : null }
}
const compose = (emblem: string, letter: string | null, trim: SealTrim | null) => emblem + (letter ? ':' + letter : '') + (trim ? '+' + trim : '')
/** Set or remove the trim, keeping emblem and letter: withSealTrim('anchor', 'ribbon') gives 'anchor+ribbon'. */
export function withSealTrim(value: string, trim: SealTrim | null): string {
  const p = parseSealEmblem(value)
  return compose(p.emblem, p.letter, trim)
}
/**
 * Set the letter of a lettered emblem, keeping emblem and trim: withSealLetter('initial-roman+ribbon', 'M')
 * gives 'initial-roman:M+ribbon'. Two letters are kept for the monogram only; null (or anything that is
 * not A to Z) removes the letter, which brings back the sender's initial. No effect on other emblems.
 */
export function withSealLetter(value: string, letter: string | null): string {
  const p = parseSealEmblem(value)
  return compose(p.emblem, isLetterEmblem(p.emblem) ? cleanLetters(letter, p.emblem === 'monogram' ? 2 : 1) : null, p.trim)
}
/** Switch to another emblem, keeping the trim and (between lettered emblems) the chosen letter. */
export function withSealEmblem(value: string, emblemId: string): string {
  const p = parseSealEmblem(value)
  const id = parseSealEmblem(emblemId).emblem
  return compose(id, isLetterEmblem(id) ? cleanLetters(p.letter, id === 'monogram' ? 2 : 1) : null, p.trim)
}
/**
 * The letter(s) a seal shows: the one chosen in the emblem value, else the first letter of `fallback`
 * (the sender's name or initial), upper case. Empty for emblems without a letter.
 */
export function sealLetter(value: string, fallback?: string): string {
  const p = parseSealEmblem(value)
  if (!isLetterEmblem(p.emblem)) return ''
  return p.letter ?? (Array.from((fallback ?? '').trim())[0] ?? 'L').toLocaleUpperCase()
}

/** Emblems grouped for the pickers, in display order. */
export function sealEmblemsByGroup(): { group: SealGroup; nameKey: string; emblems: SealEmblemDef[] }[] {
  return SEAL_GROUPS.map(group => ({ group, nameKey: sealGroupKey(group), emblems: SEAL_EMBLEMS.filter(e => e.group === group) })).filter(g => g.emblems.length)
}

const artOf = (svg: string): ReactNode => <g dangerouslySetInnerHTML={{ __html: svg }} />

export const SEAL_EMBLEMS: SealEmblemDef[] = EMBLEMS.map(e => ({
  id: e.id, nameKey: 'composer.seal.' + e.id, group: e.group, art: e.letter ? null : artOf(e.svg),
}))

/**
 * Standalone SVG of an emblem for use as a relief / height map texture:
 * square viewBox (0 0 40 40), the emblem in solid white on a transparent background, no filters.
 * Works for every emblem value (a trim suffix is ignored). Lettered emblems show the letter chosen in
 * the value ("initial-script:M"); pass the sender's name or first letter as the fallback. Note: when rasterised through an <img>, web fonts are not available to the
 * SVG, so lettered emblems fall back to a system serif there.
 */
export function sealEmblemSvg(emblemId: string, initial?: string): string {
  const { emblem } = parseSealEmblem(emblemId)
  // only a chosen letter pair makes a two-letter monogram; a name ("Al") gives just its first letter
  const inner = emblemMarkup(emblem, sealLetter(emblemId, initial)).replace(/currentColor/g, '#fff')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="512" height="512" color="#fff">${inner}</svg>`
}

export type WaxFinish = 'plain' | 'metallic' | 'pearl' | 'marbled'
export interface WaxColorDef {
  id: string
  nameKey: string
  /** the value stored in LetterDesign.envelope.sealColor */
  color: string
  finish: WaxFinish
  /** second colour of a marbled wax */
  color2?: string
}

const wax = (id: string, color: string, finish: WaxFinish = 'plain', color2?: string): WaxColorDef => ({ id, nameKey: 'composer.wax.' + id, color, finish, color2 })

/**
 * The wax sticks. A letter stores only the hex colour; the finish (metallic, pearl, marbled) is found
 * again by looking that hex up here, so every stick has its own unique hex. Any other hex (the custom
 * colour) is a plain wax.
 */
export const WAX_COLORS: WaxColorDef[] = [
  wax('oxblood', '#8c1f1f'), wax('vermilion', '#b8301f'), wax('rosewood', '#a8485a'), wax('ochre', '#b5761c'),
  wax('chocolate', '#4e2e1e'), wax('forest', '#22543a'), wax('sage', '#75875a'), wax('teal', '#1d5c60'),
  wax('navy', '#24365c'), wax('sky', '#5b80a8'), wax('violet', '#4b3b84'), wax('plum', '#5e2553'),
  wax('black', '#2a2523'), wax('ivory', '#e2d6ba'),
  wax('gold', '#b88a2c', 'metallic'), wax('bronze', '#8b5a2b', 'metallic'), wax('copper', '#a95b34', 'metallic'), wax('silver', '#9a9fa4', 'metallic'),
  wax('pearl', '#cfc3b0', 'pearl'),
  wax('marble-red', '#9b2521', 'marbled', '#d0a53e'), wax('marble-blue', '#2d4573', 'marbled', '#dcd2bd'),
  wax('marble-green', '#2b5f45', 'marbled', '#1c1917'), wax('marble-plum', '#6a2c5c', 'marbled', '#d9a2b0'),
]

const waxByHex = new Map(WAX_COLORS.map(w => [w.color.toLowerCase(), w]))
/** The catalogue wax of a stored colour, if it is one of the sticks. */
export function waxByColor(color: string): WaxColorDef | undefined {
  return waxByHex.get((color || '').toLowerCase())
}
/** CSS background that shows a wax stick's finish in a swatch. */
export function waxSwatch(w: Pick<WaxColorDef, 'color' | 'finish' | 'color2'>): string {
  const c = w.color
  if (w.finish === 'metallic') return `linear-gradient(120deg, ${shade(c, -0.25)} 0%, ${shade(c, 0.45)} 28%, ${c} 46%, ${shade(c, -0.3)} 68%, ${shade(c, 0.3)} 86%, ${c} 100%)`
  if (w.finish === 'pearl') return `linear-gradient(125deg, ${shade(c, 0.3)} 0%, #ecd3d8 30%, ${shade(c, 0.2)} 50%, #cfe0da 72%, ${c} 100%)`
  if (w.finish === 'marbled' && w.color2) return `repeating-linear-gradient(112deg, ${c} 0 14%, ${w.color2} 17% 21%, ${c} 25% 37%, ${shade(w.color2, -0.15)} 39% 41%, ${c} 44% 58%)`
  return `linear-gradient(135deg, ${shade(c, 0.22)}, ${c} 45%, ${shade(c, -0.25)})`
}

function blobPath(seed: number) {
  const r = rng(seed)
  const p1 = r() * 6.28, p2 = r() * 6.28, p3 = r() * 6.28
  const bulgeA = r() * 6.28, bulgeB = bulgeA + 2 + r() * 2
  const n = 44
  const pts: [number, number][] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const bulge = (c: number, amp: number, w: number) => { const d = Math.atan2(Math.sin(a - c), Math.cos(a - c)); return amp * Math.exp(-d * d * w) }
    const rad = 42.4 + 2.2 * Math.sin(2 * a + p1) + 1.7 * Math.sin(5 * a + p2) + 1.1 * Math.sin(9 * a + p3) + bulge(bulgeA, 6.4, 10) + bulge(bulgeB, 4, 16)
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

interface Body {
  blob: string
  /** how the matrix landed: a little off-centre and turned */
  mx: number; my: number; rot: number
  /** pressure ripples in the squeezed-out wax */
  ripples: string
  /** pin-hole bubbles: x, y, r */
  pits: [number, number, number][]
  /** a stray drop beside the seal */
  drop: [number, number, number] | null
  /** streaks of the second colour in a marbled wax */
  swirl: { d: string; w: number; o: number }[]
  swirlRot: number
}

const bodies = new Map<number, Body>()
function bodyOf(seed: number): Body {
  let b = bodies.get(seed)
  if (b) return b
  const r = rng(seed ^ 0x9e37)
  const arc = (rad: number, a0: number, span: number) => {
    const x0 = rad * Math.cos(a0), y0 = rad * Math.sin(a0), x1 = rad * Math.cos(a0 + span), y1 = rad * Math.sin(a0 + span)
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${rad} ${rad} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`
  }
  let ripples = ''
  for (let i = 0; i < 3; i++) ripples += arc(36.6 + r() * 3.4, r() * 6.28, 0.7 + r() * 1.3)
  const pits: [number, number, number][] = []
  const np = 2 + Math.floor(r() * 4)
  for (let i = 0; i < np; i++) { const a = r() * 6.28, rad = 35.6 + r() * 4; pits.push([rad * Math.cos(a), rad * Math.sin(a), 0.7 + r() * 0.9]) }
  const da = r() * 6.28
  const drop: Body['drop'] = r() < 0.45 ? [41.5 * Math.cos(da), 41.5 * Math.sin(da), 3.4 + r() * 2.2] : null
  const swirl: Body['swirl'] = []
  for (let i = 0; i < 7; i++) {
    const y = -44 + i * 14 + (r() - 0.5) * 8, a = (r() - 0.5) * 34, bnd = (r() - 0.5) * 34, e = (r() - 0.5) * 26
    swirl.push({ d: `M-60 ${y.toFixed(1)} C-24 ${(y + a).toFixed(1)} 12 ${(y - bnd).toFixed(1)} 60 ${(y + e).toFixed(1)}`, w: i % 3 === 0 ? 7 + r() * 5 : 1.2 + r() * 3.4, o: 0.6 + r() * 0.35 })
  }
  b = { blob: blobPath(seed), mx: (r() - 0.5) * 3.2, my: (r() - 0.5) * 3.2, rot: (r() - 0.5) * 9, ripples, pits, drop, swirl, swirlRot: r() * 180 }
  bodies.set(seed, b)
  return b
}

export interface WaxSealArtProps {
  /** hex colour; the hexes of WAX_COLORS also select their finish */
  color: string
  /** emblem value, optionally with a chosen letter and a trim suffix ("rose+ribbon", "initial-roman:M") */
  emblem: string
  /** name or letter used by the lettered emblems when the emblem value carries no letter (the sender's) */
  initial?: string
  /** unique id prefix for gradients/filters */
  uid: string
  /** skip SVG filters (thumbnails) */
  cheap?: boolean
}

// height levels painted into the green channel of the relief map
const LV = { pad: 64, rim: 122, floor: 18, ring: 78, emblem: 140, ripple: 92 }
const lv = (g: number) => `rgb(255,${g},0)`

/** Wax seal artwork centred on 0,0 with a radius of about 50 units. Lit from the upper left. */
export function WaxSealArt({ color, emblem, initial, uid, cheap }: WaxSealArtProps) {
  const { emblem: emblemId, trim } = parseSealEmblem(emblem)
  const def = waxByColor(color)
  const finish: WaxFinish = def?.finish ?? 'plain'
  const metal = finish === 'metallic', pearl = finish === 'pearl'
  const hi = shade(color, metal ? 0.5 : 0.32), lo = shade(color, -0.42), mid = shade(color, -0.14)
  const B = bodyOf(hash(emblemId + color.toLowerCase()))
  const art = artOf(emblemMarkup(emblemId, sealLetter(emblem, initial)))
  const place = `translate(${B.mx.toFixed(2)} ${B.my.toFixed(2)}) rotate(${B.rot.toFixed(1)})`
  const emb = (c: string, dx = 0, dy = 0, o = 1) => <g transform={`translate(${-26 + dx} ${-26 + dy}) scale(1.3)`} style={{ color: c }} opacity={o}>{art}</g>
  const drop = B.drop && <circle cx={B.drop[0]} cy={B.drop[1]} r={B.drop[2]} />
  const clip = uid + 'k'
  return (
    <g>
      <defs>
        <radialGradient id={uid + 'b'} cx="38%" cy="32%" r="80%">
          <stop offset="0" stopColor={shade(color, cheap ? 0.3 : 0.1)} /><stop offset=".55" stopColor={color} /><stop offset="1" stopColor={shade(color, cheap ? -0.4 : -0.2)} />
        </radialGradient>
        {metal && (
          <linearGradient id={uid + 'm'} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={hi} stopOpacity=".45" /><stop offset=".3" stopColor={hi} stopOpacity="0" /><stop offset=".52" stopColor={hi} stopOpacity=".3" /><stop offset=".7" stopColor={lo} stopOpacity=".4" /><stop offset="1" stopColor={hi} stopOpacity=".15" />
          </linearGradient>
        )}
        {pearl && (
          <linearGradient id={uid + 'm'} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".35" stopColor="#f0c9d4" stopOpacity=".45" /><stop offset=".6" stopColor="#c4e0d8" stopOpacity=".4" /><stop offset="1" stopColor="#d8cdf0" stopOpacity=".35" />
          </linearGradient>
        )}
        <clipPath id={clip}><path d={B.blob} />{drop}</clipPath>
        {!cheap && (
          <filter id={uid + 'f'} x="-12%" y="-12%" width="124%" height="124%" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="hr" />
            <feGaussianBlur in="hr" stdDeviation="3.4" result="dome" />
            <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 1 0 0 0" result="hg" />
            <feGaussianBlur in="hg" stdDeviation=".8" result="fine" />
            <feComposite in="dome" in2="fine" operator="arithmetic" k1="0" k2=".55" k3=".75" k4="0" result="h" />
            <feDiffuseLighting in="h" surfaceScale="6" diffuseConstant="1" lightingColor="#fff" result="d">
              <feDistantLight azimuth="225" elevation="55" />
            </feDiffuseLighting>
            <feSpecularLighting in="h" surfaceScale="6" specularConstant={metal ? 1.3 : pearl ? 1.1 : 0.8} specularExponent={metal ? 16 : 26} lightingColor={metal ? shade(color, 0.75) : '#fff4e2'} result="s">
              <feDistantLight azimuth="225" elevation="55" />
            </feSpecularLighting>
            {/* shade: where the surface turns away from the light */}
            <feColorMatrix in="d" type="matrix" values={`0 0 0 0 .1  0 0 0 0 .03  0 0 0 0 .02  -2.5 0 0 0 2.02`} result="sh" />
            {/* glow: where it turns towards it */}
            <feColorMatrix in="d" type="matrix" values={`0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .9  ${metal ? 2.4 : 1.5} 0 0 0 ${metal ? -1.99 : -1.25}`} result="gl" />
            {/* the sunken field of the matrix sits a little in shadow */}
            <feColorMatrix in="fine" type="matrix" values="0 0 0 0 .08  0 0 0 0 .02  0 0 0 0 .02  0 0 0 -1.1 .26" result="deep" />
            <feMerge result="all"><feMergeNode in="deep" /><feMergeNode in="sh" /><feMergeNode in="gl" /><feMergeNode in="s" /></feMerge>
            <feComposite in="all" in2="SourceAlpha" operator="in" />
          </filter>
        )}
        {!cheap && <filter id={uid + 's'} x="-30%" y="-30%" width="170%" height="170%"><feGaussianBlur stdDeviation="2.6" /></filter>}
      </defs>

      {trim === 'ribbon' && (
        <g>
          <path d="M-13 20 L-25 56 L-15.4 51.4 L-8.6 58 L1 22 Z" fill={shade(color, -0.3)} />
          <path d="M13 20 L24 57 L15 52 L7.6 58.4 L-2 22 Z" fill={mid} />
          <path d="M-9.6 26 L-19.6 52 M9.4 26 L18.4 52.6" stroke={hi} strokeOpacity=".35" strokeWidth="1.4" fill="none" />
          <path d="M-13 20 L-25 56 M13 20 L24 57" stroke="#000" strokeOpacity=".25" strokeWidth=".6" fill="none" />
        </g>
      )}
      {trim === 'twine' && (
        <g fill="none" strokeLinecap="round">
          <path d="M-56 -3 C-30 1 30 -4 56 2 M-56 3.6 C-30 6 30 1.6 56 7" stroke="#8a6f43" strokeWidth="2.3" />
          <path d="M-56 -3 C-30 1 30 -4 56 2 M-56 3.6 C-30 6 30 1.6 56 7" stroke="#d9c08e" strokeWidth="1.1" strokeDasharray="1.6 1.9" />
          <path d="M-10 34 C-24 44 -30 50 -27 56 M8 34 C20 42 30 46 31 55" stroke="#8a6f43" strokeWidth="2.1" />
          <path d="M-10 34 C-24 44 -30 50 -27 56 M8 34 C20 42 30 46 31 55" stroke="#d9c08e" strokeWidth="1" strokeDasharray="1.6 1.9" />
        </g>
      )}

      {/* cast shadow */}
      <g fill="#1d0f08" opacity={cheap ? 0.24 : 0.5} transform="translate(1.6 3.6)" filter={cheap ? undefined : `url(#${uid}s)`}><path d={B.blob} />{drop}</g>

      {/* the wax itself */}
      <g fill={`url(#${uid}b)`}><path d={B.blob} />{drop}</g>
      {finish === 'marbled' && def?.color2 && (
        <g clipPath={`url(#${clip})`}>
          <g transform={`rotate(${B.swirlRot.toFixed(0)})`} fill="none" stroke={def.color2} strokeLinecap="round">
            {B.swirl.map((s, i) => <path key={i} d={s.d} strokeWidth={s.w} opacity={s.o} />)}
          </g>
        </g>
      )}
      {(metal || pearl) && <g fill={`url(#${uid}m)`}><path d={B.blob} />{drop}</g>}

      {cheap ? (
        <g>
          <path d={B.blob} fill="none" stroke={lo} strokeWidth="1.6" opacity=".5" />
          <g transform={place}>
            <circle r="31.5" fill={lo} opacity=".28" />
            <path d="M-22.3 22.3 A31.5 31.5 0 0 1 22.3 -22.3" fill="none" stroke={lo} strokeWidth="2.4" opacity=".8" strokeLinecap="round" />
            <path d="M22.3 -22.3 A31.5 31.5 0 0 1 -22.3 22.3" fill="none" stroke={hi} strokeWidth="2" opacity=".7" strokeLinecap="round" />
            {emb(hi, 1, 1.1, 0.7)}
            {emb(shade(color, -0.62), 0, 0, 0.92)}
          </g>
          <ellipse cx="-27" cy="-29" rx="9" ry="3.2" fill="#fff" opacity={metal ? 0.4 : 0.22} transform="rotate(-42 -27 -29)" />
        </g>
      ) : (
        <g filter={`url(#${uid}f)`}>
          <g fill={lv(LV.pad)}><path d={B.blob} />{drop}</g>
          <path d={B.ripples} fill="none" stroke={lv(LV.ripple)} strokeWidth="2.2" strokeLinecap="round" />
          {B.pits.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={lv(0)} />)}
          <g transform={place}>
            <circle r="32.6" fill={lv(LV.rim)} />
            <circle r="30.2" fill={lv(LV.floor)} />
            <circle r="27" fill="none" stroke={lv(LV.ring)} strokeWidth="1.2" />
            {emb(lv(LV.emblem))}
          </g>
        </g>
      )}
    </g>
  )
}

export function WaxSeal({ color, emblem, initial, uid, size = 56, cheap, className }: WaxSealArtProps & { size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="-58 -56 116 116" aria-hidden="true" style={{ overflow: 'visible' }}>
      <WaxSealArt color={color} emblem={emblem} initial={initial} uid={uid} cheap={cheap} />
    </svg>
  )
}

/**
 * How a seal breaks: a jagged fracture from top to bottom, different for every seal.
 * `left` and `right` are clip shapes for the two halves, `line` is the fracture itself.
 */
export function sealCrack(seedKey: string): { left: string; right: string; line: string } {
  const r = rng(hash('crack' + seedKey))
  const pts: [number, number][] = []
  const n = 9
  for (let i = 0; i <= n; i++) {
    const y = -58 + (116 * i) / n
    const x = i === 0 || i === n ? (r() - 0.5) * 8 : (i % 2 ? -1 : 1) * (2 + r() * 6) + (r() - 0.5) * 3
    pts.push([x, y + (i > 0 && i < n ? (r() - 0.5) * 5 : 0)])
  }
  const path = pts.map(p => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  return {
    left: `M-90 -90 H${pts[0][0].toFixed(1)} ${path} V90 H-90 Z`,
    right: `M90 -90 H${pts[0][0].toFixed(1)} ${path} V90 H90 Z`,
    line: 'M' + pts.filter(p => Math.abs(p[1]) < 48).map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L'),
  }
}
