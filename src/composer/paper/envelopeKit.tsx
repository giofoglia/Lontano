// Envelope stationery: the catalogue of styles, flap geometry, linings, printed marks, wear and the written address.
// Everything here is plain SVG (patterns and gradients, no filters), so it is safe for small thumbnails too.
import type { ReactNode } from 'react'
import { hash, rng, shade } from '../geometry'
import type { FontDef } from '../fonts'
import type { GrainKind } from './textures'

export const EW = 320
export const EH = 210

export type EnvFamily = 'everyday' | 'luxury' | 'travel' | 'occasions' | 'rough'
export type FlapKind = 'point' | 'deep' | 'round' | 'square'
export type LinerKind = 'marble-blue' | 'marble-red' | 'marble-green' | 'roses' | 'ticking' | 'tissue' | 'stars' | 'damask' | 'holly' | 'hearts' | 'security'
export type MarkKind = 'paravion' | 'express' | 'registered'

export interface EnvelopeStyleDef {
  id: string
  nameKey: string
  family: EnvFamily
  /** default envelope colour (the user may override it) */
  color: string
  border?: 'airmail' | 'mourning'
  /** simple lining (also what the 3D sealing scene paints) */
  lining: { kind: 'plain' | 'diamonds' | 'sprigs' | 'stripes'; a: string; b: string }
  /** richer lining artwork for the drawn envelope; falls back to `lining` */
  liner?: LinerKind
  flap?: FlapKind
  stock?: GrainKind
  marks?: MarkKind[]
  closure?: 'string'
  trim?: 'gilt'
  /** 0..1: handling wear (stains, creases, a dog-eared corner from 0.8) */
  wear?: number
}

export const ENVELOPE_FAMILIES: { id: EnvFamily; nameKey: string }[] = [
  { id: 'everyday', nameKey: 'composer.paperfam.everyday' },
  { id: 'luxury', nameKey: 'composer.paperfam.luxury' },
  { id: 'travel', nameKey: 'composer.paperfam.travel' },
  { id: 'occasions', nameKey: 'composer.paperfam.occasions' },
  { id: 'rough', nameKey: 'composer.paperfam.rough' },
]

const camel = (id: string) => id.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())
const plain = (a: string): EnvelopeStyleDef['lining'] => ({ kind: 'plain', a, b: a })
const E = (id: string, family: EnvFamily, color: string, lining: EnvelopeStyleDef['lining'], extra: Partial<EnvelopeStyleDef> = {}): EnvelopeStyleDef =>
  ({ id, nameKey: 'composer.env.' + camel(id), family, color, lining, ...extra })

export const ENVELOPE_STYLES: EnvelopeStyleDef[] = [
  // everyday
  E('classic', 'everyday', '#f2e8d0', plain('#e6d8b8'), { stock: 'laid' }),
  E('ivory-round', 'everyday', '#f4efe2', plain('#e9e1cd'), { flap: 'round' }),
  E('paleblue', 'everyday', '#cdd9e4', plain('#eef2f4')),
  E('dove-grey', 'everyday', '#d3d2cc', plain('#f4f1ea'), { flap: 'square', stock: 'linen', liner: 'tissue' }),
  E('sage', 'everyday', '#c9d2ba', plain('#e9ecdd'), { stock: 'linen' }),
  E('business', 'everyday', '#f1ede2', { kind: 'stripes', a: '#e4ebf3', b: '#b4c5dc' }, { flap: 'square', liner: 'security' }),
  E('ivory-linen', 'everyday', '#efe6d0', plain('#e3d9c0'), { stock: 'linen' }),
  E('manila', 'everyday', '#e3cb94', plain('#d6bd85'), { flap: 'square', stock: 'card' }),
  E('lavender', 'everyday', '#e2d9e6', plain('#f1ecf3'), { flap: 'round' }),
  // luxury
  E('lined', 'luxury', '#efe4cc', { kind: 'diamonds', a: '#27405e', b: '#c9a24a' }, { stock: 'laid' }),
  E('lined-rose', 'luxury', '#f1ddd6', { kind: 'sprigs', a: '#8f3d55', b: '#f3d3cf' }),
  E('tissue-deep', 'luxury', '#f6f1e6', plain('#f1dcd9'), { flap: 'deep', stock: 'rag', liner: 'tissue' }),
  E('marbled', 'luxury', '#efe6d2', plain('#3d5a80'), { stock: 'laid', liner: 'marble-blue' }),
  E('marbled-red', 'luxury', '#f3ecdf', plain('#8f3a34'), { flap: 'round', liner: 'marble-red' }),
  E('marbled-green', 'luxury', '#ece8d6', plain('#3f6650'), { flap: 'deep', liner: 'marble-green' }),
  E('floral-lined', 'luxury', '#f3e3dc', { kind: 'sprigs', a: '#f7eee0', b: '#c9737f' }, { liner: 'roses' }),
  E('gilt', 'luxury', '#f5f0e4', plain('#e2d19c'), { flap: 'round', stock: 'card', trim: 'gilt', liner: 'damask' }),
  E('midnight', 'luxury', '#1f2a44', plain('#141c33'), { liner: 'stars', trim: 'gilt' }),
  E('ticking', 'luxury', '#f4f1e8', { kind: 'stripes', a: '#f6f3ea', b: '#8aa0bf' }, { flap: 'square', stock: 'linen', liner: 'ticking' }),
  E('cotton-rag', 'luxury', '#f6f2e7', plain('#efe2d6'), { flap: 'deep', stock: 'rag', liner: 'tissue' }),
  E('calfskin', 'luxury', '#efe1c2', plain('#e2cf9f'), { stock: 'vellum', trim: 'gilt' }),
  // travel
  E('airmail', 'travel', '#f3f0e6', { kind: 'stripes', a: '#dfe7ee', b: '#cdd9e4' }, { border: 'airmail', stock: 'onion' }),
  E('paravion', 'travel', '#dbe5ec', { kind: 'stripes', a: '#e4ebf3', b: '#b4c5dc' }, { stock: 'onion', marks: ['paravion'], liner: 'security' }),
  E('express', 'travel', '#f0e6cf', plain('#e3d5b4'), { marks: ['express'] }),
  E('registered', 'travel', '#e4d2a4', plain('#d6c08c'), { flap: 'square', stock: 'kraft', marks: ['registered'] }),
  E('worn', 'travel', '#e5d5b2', plain('#d6c49b'), { stock: 'pulp', wear: 1 }),
  E('old-registered', 'travel', '#ead9ae', plain('#dcc795'), { flap: 'square', stock: 'creased', marks: ['registered'], wear: 0.5 }),
  // occasions
  E('mourning', 'occasions', '#efebe2', plain('#3a3633'), { border: 'mourning' }),
  E('wedding', 'occasions', '#fbf8f1', plain('#f1e7d2'), { flap: 'deep', stock: 'card', trim: 'gilt', liner: 'tissue' }),
  E('billet-doux', 'occasions', '#f0d3d2', { kind: 'sprigs', a: '#a9383a', b: '#f3d3cf' }, { flap: 'round', liner: 'hearts' }),
  E('christmas', 'occasions', '#7c2226', { kind: 'sprigs', a: '#f3ead6', b: '#2f5d3c' }, { liner: 'holly' }),
  E('anniversary', 'occasions', '#f6ecd9', plain('#e8d8b8'), { flap: 'round', stock: 'card', trim: 'gilt', liner: 'roses' }),
  // rough
  E('kraft', 'rough', '#c9a474', plain('#b78f5e'), { stock: 'kraft' }),
  E('kraft-string', 'rough', '#c39a66', plain('#b0885a'), { flap: 'square', stock: 'kraft', closure: 'string' }),
  E('recycled', 'rough', '#bcb5a5', plain('#aaa291'), { stock: 'pulp', wear: 0.45 }),
  E('ribbed', 'rough', '#c39b65', plain('#b08a58'), { flap: 'square', stock: 'ribbed' }),
  E('flecked', 'rough', '#ece5d3', plain('#ddd3bd'), { stock: 'flecked' }),
  E('pocket', 'rough', '#e4d4ae', plain('#d5c39a'), { stock: 'creased', wear: 0.75 }),
]

export function envelopeStyleById(id: string) {
  return ENVELOPE_STYLES.find(s => s.id === id) ?? ENVELOPE_STYLES[0]
}

// ---------------------------------------------------------------- flap geometry

export interface FlapGeom {
  /** closed flap, hanging from the top edge (y = 0) */
  flap: string
  /** top edge of the back panels, from (0,0) to (320,0) */
  throat: string
  seams: string
  /** the bottom flap, lying over the side flaps */
  bottom: string
  /** lowest point of the closed flap */
  tip: number
}

export const FLAPS: Record<FlapKind, FlapGeom> = {
  point: {
    flap: 'M0,0 L320,0 L173,113 Q160,123 147,113 Z', throat: 'M0 0 L160 104 L320 0',
    seams: 'M0 210 L136 90 M320 210 L184 90', bottom: 'M0 210 L136 90 L160 104 L184 90 L320 210 Z', tip: 118,
  },
  deep: {
    flap: 'M0,0 L320,0 L172,131 Q160,141 148,131 Z', throat: 'M0 0 L160 120 L320 0',
    seams: 'M0 210 L142 108 M320 210 L178 108', bottom: 'M0 210 L142 108 L160 120 L178 108 L320 210 Z', tip: 136,
  },
  round: {
    flap: 'M0,0 L320,0 C306,58 222,118 160,118 C98,118 14,58 0,0 Z', throat: 'M0 0 C40 60 110 100 160 100 C210 100 280 60 320 0',
    seams: 'M0 210 L132 99 M320 210 L188 99', bottom: 'M0 210 L132 99 Q160 108 188 99 L320 210 Z', tip: 118,
  },
  square: {
    flap: 'M0,0 L320,0 L313,101 Q312,112 300,112 L20,112 Q8,112 7,101 Z', throat: 'M0 0 L10 22 Q11.500 26 16 26 L304 26 Q308.500 26 310 22 L320 0',
    seams: 'M30 210 V26 M290 210 V26', bottom: 'M30 210 V26 H290 V210 Z', tip: 112,
  },
}

export const flapOf = (style: EnvelopeStyleDef) => FLAPS[style.flap ?? 'point']

/** Outline of the envelope, optionally with one bottom corner folded away (a dog ear). */
export function outlinePath(dog?: 'bl' | 'br' | null) {
  const bl = dog === 'bl' ? 'H18 L0 192' : 'H2.5 Q0 210 0 207.5'
  const br = dog === 'br' ? 'V192 L302 210' : 'V207.5 Q320 210 317.5 210'
  return `M2.5 0 H317.5 Q320 0 320 2.5 ${br} ${bl} V2.5 Q0 0 2.5 0Z`
}

// ---------------------------------------------------------------- linings

const STAR = 'M0 -3 L.8 -.8 L3 0 L.8 .8 L0 3 L-.8 .8 L-3 0 L-.8 -.8Z'
const HEART = 'M0 3.4 C-5 -.6 -2.6 -4.4 0 -1.7 C2.6 -4.4 5 -.6 0 3.4Z'
const HOLLY = 'M0 0 Q3 -5 6 -2.4 Q9 -6 12 -2.4 Q15 -5 19 0 Q15 5 12 2.4 Q9 6 6 2.4 Q3 5 0 0Z'
const OGEE = 'M0 -11 C5 -6 8 -2 0 5 C-8 -2 -5 -6 0 -11Z M0 5 C3 7 3 10 0 12 C-3 10 -3 7 0 5Z'

/** Pattern definitions for a style's lining and the paint that refers to them. */
export function linerPaint(style: EnvelopeStyleDef, uid: string, marbleUrl?: string): { defs: ReactNode; fill: string } {
  const id = uid + 'l'
  const url = `url(#${id})`
  const { a, b } = style.lining
  switch (style.liner) {
    case 'marble-blue': case 'marble-red': case 'marble-green':
      if (!marbleUrl) return { defs: null, fill: a }
      return { fill: url, defs: <pattern id={id} width="210" height="210" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><image href={marbleUrl} width="210" height="210" preserveAspectRatio="none" /></pattern> }
    case 'roses':
      return { fill: url, defs: (
        <pattern id={id} width="46" height="46" patternUnits="userSpaceOnUse">
          <rect width="46" height="46" fill="#f7eee0" />
          {[[11, 12, 0], [34, 35, 40]].map(([x, y, r]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
              <path d="M-4 3 C-11 4 -13 9 -12 12 C-8 11 -5 8 -4 3Z M4 3 C10 2 14 6 14 10 C9 10 6 8 4 3Z" fill="#7d9a6a" opacity=".85" />
              <circle r="6.2" fill="#d98a94" /><circle r="4" fill="#c66a7a" cx=".4" cy="-.3" />
              <path d="M-2.600 .5 C-2.500 -3 2.500 -3 2.400 .3 C2.300 2.600 -.800 2.600 -.700 .400 C-.600 -.800 .800 -.800 .800 .200" fill="none" stroke="#9c4458" strokeWidth=".8" strokeLinecap="round" />
              <path d="M-5.400 2 C-3 5.600 3 5.600 5.400 2" fill="none" stroke="#f3c3c6" strokeWidth=".9" opacity=".8" />
            </g>
          ))}
          {[[34, 11, 20], [11, 35, -30]].map(([x, y, r]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
              <path d="M0 6 C-1 2 1 -1 0 -3" stroke="#7d9a6a" strokeWidth=".8" fill="none" />
              <path d="M0 -2 C-3 -4 -3 -8 0 -10 C3 -8 3 -4 0 -2Z" fill="#dc97a0" /><path d="M0 -2 C-1.500 -4 -1.500 -6 0 -7.500" stroke="#b4576a" strokeWidth=".6" fill="none" />
              <path d="M0 3 C3 2 5 3 6 5 C3.500 5.500 1.500 5 0 3Z" fill="#8aa676" />
            </g>
          ))}
        </pattern>
      ) }
    case 'ticking':
      return { fill: url, defs: (
        <pattern id={id} width="15" height="15" patternUnits="userSpaceOnUse">
          <rect width="15" height="15" fill="#f6f3ea" /><rect x="2" width="3.4" height="15" fill="#7f97b8" /><rect x="7.600" width=".8" height="15" fill="#7f97b8" /><rect x="10" width=".8" height="15" fill="#7f97b8" opacity=".7" />
        </pattern>
      ) }
    case 'tissue':
      return { fill: url, defs: (
        <pattern id={id} width="70" height="62" patternUnits="userSpaceOnUse">
          <rect width="70" height="62" fill={a} />
          <g fill="none" strokeLinejoin="round">
            <path d="M0 14 L16 22 L31 9 L52 24 L70 14 M0 44 L22 38 L38 52 L55 40 L70 44 M16 22 L22 38 M52 24 L55 40 M31 9 L36 0 M38 52 L36 62" stroke="#fff" strokeWidth=".9" opacity=".6" />
            <path d="M0 15 L16 23 L31 10 L52 25 L70 15 M0 45 L22 39 L38 53 L55 41 L70 45 M16.800 23 L22.800 39 M52.800 25 L55.800 41" stroke="#5a4630" strokeWidth=".6" opacity=".09" />
          </g>
        </pattern>
      ) }
    case 'stars':
      return { fill: url, defs: (
        <pattern id={id} width="38" height="38" patternUnits="userSpaceOnUse">
          <rect width="38" height="38" fill="#18213d" />
          <g fill="#d8b866"><path d={STAR} transform="translate(9 10) scale(1.5)" /><path d={STAR} transform="translate(28 29) scale(1.1) rotate(20)" /><path d={STAR} transform="translate(30 8) scale(.6)" /><path d={STAR} transform="translate(10 30) scale(.7) rotate(12)" />
            <circle cx="19" cy="19" r=".7" /><circle cx="20" cy="3" r=".5" /><circle cx="3" cy="20" r=".5" /><circle cx="36" cy="19" r=".45" /><circle cx="18" cy="35" r=".5" /></g>
        </pattern>
      ) }
    case 'damask':
      return { fill: url, defs: (
        <pattern id={id} width="28" height="38" patternUnits="userSpaceOnUse">
          <rect width="28" height="38" fill="#ecdfb4" />
          <g fill="#b8943f" opacity=".85"><path d={OGEE} transform="translate(14 13)" /><path d={OGEE} transform="translate(0 32)" /><path d={OGEE} transform="translate(28 32)" /><path d={OGEE} transform="translate(0 -6)" /><path d={OGEE} transform="translate(28 -6)" />
            <circle cx="14" cy="32" r="1.1" /><circle cx="0" cy="13" r="1.1" /><circle cx="28" cy="13" r="1.1" /></g>
        </pattern>
      ) }
    case 'holly':
      return { fill: url, defs: (
        <pattern id={id} width="44" height="44" patternUnits="userSpaceOnUse">
          <rect width="44" height="44" fill="#f3ead6" />
          {[[8, 12, -25], [30, 34, 150]].map(([x, y, r]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
              <path d={HOLLY} fill="#2f5d3c" /><path d={HOLLY} fill="#3f7350" transform="rotate(62) scale(.86)" /><path d="M1 0 H17" stroke="#1f4229" strokeWidth=".5" />
              <circle cx="-1.500" cy="-2" r="2" fill="#b5261f" /><circle cx="-3" cy="1.600" r="1.800" fill="#c9372c" /><circle cx="-2.200" cy="-2.600" r=".5" fill="#f3b7a8" />
            </g>
          ))}
          <g fill="#c9a24a"><circle cx="32" cy="9" r=".9" /><circle cx="10" cy="33" r=".9" /><circle cx="22" cy="22" r=".6" /></g>
        </pattern>
      ) }
    case 'hearts':
      return { fill: url, defs: (
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="#a9383a" />
          <g fill="#f3d3cf"><path d={HEART} transform="translate(6 7)" /><path d={HEART} transform="translate(18 19)" /><circle cx="18" cy="6" r=".8" /><circle cx="6" cy="18" r=".8" /></g>
        </pattern>
      ) }
    case 'security':
      return { fill: url, defs: (
        <pattern id={id} width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="4.6" height="4.6" fill="#e6ecf4" /><path d="M0 .5 H4.6 M.5 0 V4.6" stroke="#6f8fbd" strokeWidth=".9" />
        </pattern>
      ) }
  }
  switch (style.lining.kind) {
    case 'diamonds':
      return { fill: url, defs: (
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="16" height="16" fill={a} /><rect x="5" y="5" width="6" height="6" fill="none" stroke={b} strokeWidth="1" /><circle cx="0" cy="0" r="1.2" fill={b} /><circle cx="16" cy="16" r="1.2" fill={b} /><circle cx="0" cy="16" r="1.2" fill={b} /><circle cx="16" cy="0" r="1.2" fill={b} />
        </pattern>
      ) }
    case 'sprigs':
      return { fill: url, defs: (
        <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill={a} />
          <g fill={b}><circle cx="5" cy="5" r="1.6" /><circle cx="3" cy="7.4" r="1.2" /><circle cx="7.4" cy="7" r="1.2" /><circle cx="15" cy="15" r="1.6" /><circle cx="13" cy="17.4" r="1.2" /><circle cx="17.4" cy="17" r="1.2" /></g>
          <path d="M5 8 v4 M15 18 v2 M15 0 v2" stroke={b} strokeWidth=".7" />
        </pattern>
      ) }
    case 'stripes':
      return { fill: url, defs: (
        <pattern id={id} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="10" height="10" fill={a} /><rect width="5" height="10" fill={b} />
        </pattern>
      ) }
  }
  return { defs: null, fill: a }
}

/** Texture key of the marbled lining of a style, if it has one. */
export function marbleKey(style: EnvelopeStyleDef): string | null {
  return style.liner && style.liner.startsWith('marble-') ? 'marble:' + style.liner.slice(7) : null
}

// ---------------------------------------------------------------- printed marks and labels

const LABEL = "'EB Garamond', 'IM Fell English', Georgia, serif"
const TYPED = "'Special Elite', 'Courier New', monospace"

export function Marks({ style }: { style: EnvelopeStyleDef }) {
  if (!style.marks?.length) return null
  return (
    <g>
      {style.marks.map(m => {
        if (m === 'paravion') return (
          <g key={m} transform="translate(15 17) rotate(-1.6)">
            <rect x=".9" y="1.2" width="70" height="22" fill="#1d120a" opacity=".2" />
            <rect width="70" height="22" fill="#27498a" />
            <rect x="2" y="2" width="66" height="18" fill="none" stroke="#e9eef5" strokeWidth=".55" opacity=".85" />
            <text x="35" y="12" textAnchor="middle" fill="#f4f1e6" fontFamily={LABEL} fontSize="9.200" fontWeight="700" letterSpacing="1.3">PAR AVION</text>
            <text x="35" y="17.800" textAnchor="middle" fill="#f4f1e6" fontFamily={LABEL} fontSize="4.300" letterSpacing="1.5" opacity=".92">VIA AEREA</text>
          </g>
        )
        if (m === 'express') return (
          <g key={m}>
            <g transform="translate(15 16) rotate(1.3)">
              <rect x=".9" y="1.2" width="76" height="23" fill="#1d120a" opacity=".18" />
              <rect width="76" height="23" fill="#f6efdc" />
              <rect x="1.500" y="1.500" width="73" height="20" fill="none" stroke="#b3312c" strokeWidth="1.700" />
              <text x="38" y="13.200" textAnchor="middle" fill="#b3312c" fontFamily={LABEL} fontSize="10.500" fontWeight="700" letterSpacing="2">ESPRESSO</text>
              <text x="38" y="19" textAnchor="middle" fill="#b3312c" fontFamily={LABEL} fontSize="4.200" letterSpacing="2.200">EXPRESS · EXPRÈS</text>
            </g>
            <g stroke="#b3312c" opacity=".8" style={{ mixBlendMode: 'multiply' }}><path d="M14 196 H306" strokeWidth="2.600" /><path d="M14 201 H306" strokeWidth=".9" /></g>
          </g>
        )
        return (
          <g key={m}>
            <g fill="none" stroke="#2c4fa3" strokeLinecap="round" style={{ mixBlendMode: 'multiply' }}>
              <path d="M5 109 C70 105 150 112 232 107 S300 108 315 106" strokeWidth="3.400" opacity=".4" strokeDasharray="46 .7 23 .5 71 1 38 .6" />
              <path d="M6 110.200 C80 107 170 112.500 314 107.500" strokeWidth="1.600" opacity=".3" />
              <path d="M158 5 C161 50 156 96 159 140 S159 190 160 205" strokeWidth="3.400" opacity=".4" strokeDasharray="33 .6 52 .8 27 .5 60 1" />
              <path d="M159.200 6 C161.500 70 157.500 150 161 204" strokeWidth="1.600" opacity=".3" />
            </g>
            <g transform="translate(15 16) rotate(-.8)">
              <rect x=".9" y="1.200" width="72" height="24" fill="#1d120a" opacity=".18" />
              <rect width="72" height="24" fill="#f6f1e2" />
              <rect x="1.400" y="1.400" width="69.200" height="21.200" fill="none" stroke="#2c4fa3" strokeWidth="1.200" />
              <path d="M22 1.400 V22.600" stroke="#2c4fa3" strokeWidth="1" />
              <text x="11.800" y="18.600" textAnchor="middle" fill="#2c4fa3" fontFamily={LABEL} fontSize="19" fontWeight="700">R</text>
              <text x="46.500" y="10.200" textAnchor="middle" fill="#2c4fa3" fontFamily={LABEL} fontSize="5.200" letterSpacing="1.200">LONTANO</text>
              <text x="46.500" y="19.200" textAnchor="middle" fill="#1f1b1a" fontFamily={TYPED} fontSize="7.400" letterSpacing=".6">N° 0417</text>
            </g>
          </g>
        )
      })}
    </g>
  )
}

// ---------------------------------------------------------------- wear

/** Stains, creases and rubbed corners. `defs` must be rendered inside <defs>. */
export function wearLayers(uid: string, amount: number, side: 'front' | 'back', color: string): { defs: ReactNode; art: ReactNode } {
  const r = rng(hash('wear' + side) + Math.round(amount * 10))
  const k = Math.min(1, amount)
  const stains = Array.from({ length: Math.round(1 + k * 3) }, () => ({ x: 20 + r() * 280, y: 15 + r() * 180, rx: 22 + r() * 44, ry: 14 + r() * 26, a: r() * 180, o: 0.04 + r() * 0.07 * k }))
  const mirror = side === 'back'
  const cx = (x: number) => (mirror ? EW - x : x)
  return {
    defs: (
      <radialGradient id={uid + 'ws'}>
        <stop offset="0" stopColor="#6b4a22" stopOpacity=".75" /><stop offset=".55" stopColor="#6b4a22" stopOpacity=".6" /><stop offset=".8" stopColor="#5a3a18" stopOpacity=".5" /><stop offset="1" stopColor="#5a3a18" stopOpacity="0" />
      </radialGradient>
    ),
    art: (
      <g pointerEvents="none">
        <g style={{ mixBlendMode: 'multiply' }}>
          {stains.map((s, i) => <ellipse key={i} cx={cx(s.x).toFixed(1)} cy={s.y.toFixed(1)} rx={s.rx.toFixed(1)} ry={s.ry.toFixed(1)} fill={`url(#${uid}ws)`} opacity={s.o.toFixed(3)} transform={`rotate(${s.a.toFixed(0)} ${cx(s.x).toFixed(1)} ${s.y.toFixed(1)})`} />)}
        </g>
        {k > 0.3 && (<>
          <path d={`M${cx(108)} 0 L${cx(101)} 210`} stroke="#3a2a14" strokeWidth=".7" opacity={0.16 * k} />
          <path d={`M${cx(109.200)} 0 L${cx(102.200)} 210`} stroke="#fff" strokeWidth=".8" opacity={0.3 * k} />
        </>)}
        {k > 0.7 && (<>
          <path d={`M${cx(212)} 0 C${cx(226)} 60 ${cx(250)} 150 ${cx(320)} 172`} fill="none" stroke="#3a2a14" strokeWidth=".6" opacity=".14" />
          <path d={`M${cx(213)} 0 C${cx(227.500)} 60 ${cx(251)} 149 ${cx(320)} 170.800`} fill="none" stroke="#fff" strokeWidth=".7" opacity=".3" />
        </>)}
        {/* rubbed corners and edges, where the colour has worn thin */}
        <g fill="none" stroke={shade(color, 0.45)} strokeLinecap="round" opacity={0.5 * k}>
          <path d="M1 9 Q1 1 9 1" strokeWidth="2.200" /><path d="M311 1 Q319 1 319 9" strokeWidth="2.600" /><path d={`M${cx(319)} 199 Q${cx(319)} 209 ${cx(309)} 209`} strokeWidth="2.400" />
          <path d="M60 .8 H96 M190 209.200 H236 M.8 120 V150" strokeWidth="1.200" strokeDasharray="5 2 9 3 2 4" />
        </g>
      </g>
    ),
  }
}

// ---------------------------------------------------------------- string and button closure

export function StringButton({ y }: { y: number }) {
  return (
    <g transform={`translate(160 ${y})`}>
      <circle r="9.4" cx=".5" cy="1.2" fill="#1d120a" opacity=".3" />
      <circle r="9" fill="#8a3324" /><circle r="9" fill="none" stroke="#5c1f15" strokeWidth=".9" />
      <circle r="6.6" fill="none" stroke="#a54a38" strokeWidth=".7" opacity=".8" />
      <path d="M-6.4 -6.4 A9 9 0 0 1 6.4 -6.4" fill="none" stroke="#c97a66" strokeWidth=".8" opacity=".6" />
      <circle r="2.6" fill="#b79a5a" /><circle r="2.6" fill="none" stroke="#6e5a2c" strokeWidth=".6" /><circle r=".9" cx="-.6" cy="-.7" fill="#f3e3b0" opacity=".8" />
    </g>
  )
}

export function StringTie({ y1, y2 }: { y1: number; y2: number }) {
  const m = (y1 + y2) / 2
  const d = `M150.500 ${y1} C150 ${y1 - 13} 170 ${y1 - 13} 169.500 ${y1} C169 ${m - 6} 151 ${m + 6} 150.500 ${y2} C150 ${y2 + 13} 170 ${y2 + 13} 169.500 ${y2} C169 ${m + 6} 151 ${m - 6} 150.500 ${y1}`
  const tail = `M169.500 ${y2 + 1} C176 ${y2 + 12} 168 ${y2 + 22} 174 ${y2 + 32} S182 ${y2 + 44} 177 ${y2 + 50}`
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#1d120a" strokeWidth="2.6" opacity=".25" transform="translate(.5 1)" />
      <path d={tail} stroke="#1d120a" strokeWidth="2.4" opacity=".22" transform="translate(.6 1)" />
      <path d={d} stroke="#7d6a48" strokeWidth="2.1" /><path d={d} stroke="#eadfc4" strokeWidth="1.3" strokeDasharray="1.6 .7" />
      <path d={tail} stroke="#7d6a48" strokeWidth="2" /><path d={tail} stroke="#eadfc4" strokeWidth="1.2" strokeDasharray="1.6 .7" />
    </g>
  )
}

// ---------------------------------------------------------------- the written address

const fit = (text: string, max: number, widthPer: number, avail: number) => Math.min(max, avail / Math.max(1, text.length * widthPer))

/**
 * The address as a person would write it: a script hand slopes a little, steps each line to the right
 * and underlines the last one; a typewriter or printed face sets a flush, level block.
 */
export function AddressBlock({ lines, font, ink, dark }: { lines: string[]; font: FontDef; ink: string; dark: boolean }) {
  const written = font.kind === 'script' || font.kind === 'hand'
  const per = (font.kind === 'typewriter' ? 0.62 : written ? 0.46 : 0.5) * font.scale
  const r = rng(hash(lines.join('|') + font.id))
  const max = [27, 21, 17], gap = written ? [0, 29, 54] : [0, 26, 49]
  const step = written ? 15 : 0
  const sized = lines.slice(0, 3).map((text, i) => {
    const size = fit(text, max[i], per, 232 - i * step)
    return { text, size, w: text.length * per * size }
  })
  const widest = Math.max(1, ...sized.map((l, i) => l.w + i * step))
  const x0 = Math.max(34, Math.min(118, (EW - widest) / 2 - (written ? 4 : 0)))
  const y0 = sized.length > 2 ? 110 : 118
  const tilt = written ? -(0.7 + r() * 1.5) : 0
  const last = sized.length - 1
  return (
    <g fill={ink} transform={tilt ? `rotate(${tilt.toFixed(2)} ${x0} ${y0})` : undefined} style={{ mixBlendMode: dark ? 'normal' : 'multiply' }}>
      {sized.map((l, i) => {
        const x = x0 + i * step + (written ? (r() - 0.5) * 5 : 0)
        const y = y0 + gap[i] + (written ? (r() - 0.5) * 2.6 : 0)
        const a = written ? (r() - 0.5) * 1.5 : 0
        return (
          <g key={i} transform={a ? `rotate(${a.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})` : undefined}>
            <text x={x.toFixed(1)} y={y.toFixed(1)} style={{ fontFamily: font.family, fontSize: l.size * font.scale }}>{l.text}</text>
            {written && i === last && i > 0 && (
              <path d={`M${(x - 3).toFixed(1)} ${(y + 6.5).toFixed(1)} q${(l.w * 0.5).toFixed(1)} ${(1.6 + r() * 1.6).toFixed(1)} ${(l.w + 8).toFixed(1)} -1.600`} fill="none" stroke={ink} strokeWidth=".9" strokeLinecap="round" opacity=".85" />
            )}
          </g>
        )
      })}
    </g>
  )
}

/** The sender's name and town on the back flap. */
export function SenderBlock({ name, place, font, ink, dark, y = 27 }: { name: string; place: string; font: FontDef; ink: string; dark: boolean; y?: number }) {
  const written = font.kind === 'script' || font.kind === 'hand'
  const per = (font.kind === 'typewriter' ? 0.62 : 0.5) * font.scale
  const tilt = written ? ((hash(name) % 100) / 100 - 0.5) * 2.4 : 0
  return (
    <g fill={ink} textAnchor="middle" transform={tilt ? `rotate(${tilt.toFixed(2)} 160 ${y + 8})` : undefined} style={{ mixBlendMode: dark ? 'normal' : 'multiply' }}>
      <text x="160" y={y} style={{ fontFamily: font.family, fontSize: fit(name, 15, per, 170) * font.scale }}>{name}</text>
      <text x={written ? 163 : 160} y={y + 18} style={{ fontFamily: font.family, fontSize: fit(place, 12.5, per, 120) * font.scale }}>{place}</text>
    </g>
  )
}
