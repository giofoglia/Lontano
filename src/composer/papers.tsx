import type { CSSProperties, ReactNode } from 'react'
import type { LetterDesign } from '../types'
import { MARGIN_TOP, MARGIN_X, PAGE_W, hash, luminance, rng, shade } from './geometry'

export type PaperPattern = 'plain' | 'lined' | 'grid' | 'dots' | 'laid' | 'staves'
export type PaperEdge = 'straight' | 'deckle' | 'scalloped'

export interface PaperDef {
  id: string
  nameKey: string
  color: string
  pattern: PaperPattern
  ruleColor?: string
  edge: PaperEdge
  texture: 'fine' | 'fibre' | 'rough' | 'crinkle'
  /** extra space above the text (letterheads, forms) */
  extraTop?: number
  /** extra left margin (notebook margin line) */
  extraLeft?: number
  marginLine?: string
  frame?: 'airmail' | 'mourning'
  stains?: boolean
  decoration?: 'floral' | 'telegram' | 'hotel' | 'flecks'
}

export const PAPERS: PaperDef[] = [
  { id: 'cream-laid', nameKey: 'composer.paper.creamLaid', color: '#f6eedb', pattern: 'laid', edge: 'straight', texture: 'fine' },
  { id: 'parchment', nameKey: 'composer.paper.parchment', color: '#e9d6a8', pattern: 'plain', edge: 'deckle', texture: 'rough', stains: true },
  { id: 'airmail', nameKey: 'composer.paper.airmail', color: '#e7eef4', pattern: 'plain', edge: 'straight', texture: 'fine', frame: 'airmail' },
  { id: 'notebook', nameKey: 'composer.paper.notebook', color: '#fbf9f0', pattern: 'lined', ruleColor: '#9db7d6', edge: 'straight', texture: 'fine', marginLine: '#d98d8d', extraLeft: 26 },
  { id: 'graph', nameKey: 'composer.paper.graph', color: '#f6f7ee', pattern: 'grid', ruleColor: '#a9c7b4', edge: 'straight', texture: 'fine' },
  { id: 'onion', nameKey: 'composer.paper.onion', color: '#f3f1e6', pattern: 'plain', edge: 'straight', texture: 'crinkle' },
  { id: 'kraft', nameKey: 'composer.paper.kraft', color: '#c9a877', pattern: 'plain', edge: 'straight', texture: 'fibre' },
  { id: 'rose', nameKey: 'composer.paper.rose', color: '#f4dcd8', pattern: 'laid', edge: 'scalloped', texture: 'fine' },
  { id: 'mourning', nameKey: 'composer.paper.mourning', color: '#f3f0e8', pattern: 'plain', edge: 'straight', texture: 'fine', frame: 'mourning' },
  { id: 'floral', nameKey: 'composer.paper.floral', color: '#f7f0df', pattern: 'plain', edge: 'straight', texture: 'fine', decoration: 'floral', extraTop: 48 },
  { id: 'telegram', nameKey: 'composer.paper.telegram', color: '#eedfa9', pattern: 'lined', ruleColor: '#b9935f', edge: 'straight', texture: 'fibre', decoration: 'telegram', extraTop: 84 },
  { id: 'hotel', nameKey: 'composer.paper.hotel', color: '#f4efe2', pattern: 'plain', edge: 'straight', texture: 'fine', decoration: 'hotel', extraTop: 84 },
  { id: 'deckle', nameKey: 'composer.paper.deckle', color: '#eee5d0', pattern: 'plain', edge: 'deckle', texture: 'rough', decoration: 'flecks' },
  { id: 'music', nameKey: 'composer.paper.music', color: '#f5efdc', pattern: 'staves', ruleColor: '#6f6453', edge: 'straight', texture: 'fine' },
  { id: 'ledger', nameKey: 'composer.paper.ledger', color: '#e9efe0', pattern: 'lined', ruleColor: '#8fae9a', edge: 'straight', texture: 'fine', marginLine: '#c98f8f', extraLeft: 26 },
]

export const CUSTOM_PAPER_DEFAULT: NonNullable<LetterDesign['customPaper']> = { color: '#e6ecd9', pattern: 'dots', edge: 'scalloped' }

export function resolvePaper(design: Pick<LetterDesign, 'paperId' | 'customPaper'>): PaperDef {
  if (design.paperId === 'custom') {
    const c = design.customPaper ?? CUSTOM_PAPER_DEFAULT
    const dark = luminance(c.color) < 0.45
    return {
      id: 'custom', nameKey: 'composer.paper.custom', color: c.color, pattern: c.pattern, edge: c.edge,
      texture: c.edge === 'deckle' ? 'rough' : 'fine',
      ruleColor: dark ? shade(c.color, 0.28) : shade(c.color, -0.26),
    }
  }
  return PAPERS.find(p => p.id === design.paperId) ?? PAPERS[0]
}

export function paperTop(p: PaperDef) { return MARGIN_TOP + (p.extraTop ?? 0) }
export function paperLeft(p: PaperDef) { return MARGIN_X + (p.extraLeft ?? 0) }

// ---------- textures (SVG feTurbulence, as tiled data URIs) ----------
const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
const noise = (freq: string, oct: number, matrix: string, size = 280) => svgUrl(
  `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${oct}' seed='7' stitchTiles='stitch'/><feColorMatrix values='${matrix}'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`)

const TEXTURES: Record<PaperDef['texture'], string> = {
  fine: noise('.85', 3, '0 0 0 0 .35  0 0 0 0 .24  0 0 0 0 .1  0 0 0 .5 -.14'),
  fibre: `${noise('.03 .5', 3, '0 0 0 0 .3  0 0 0 0 .18  0 0 0 0 .05  0 0 0 .5 -.22')}, ${noise('.9', 2, '0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 .6 -.16')}`,
  rough: `${noise('.035', 4, '0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .1  0 0 0 .8 -.34', 400)}, ${noise('.7', 3, '0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .08  0 0 0 .7 -.2')}`,
  crinkle: `${noise('.02 .03', 2, '0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .45  0 0 0 .8 -.36', 400)}, ${noise('1.1', 2, '0 0 0 0 .4  0 0 0 0 .4  0 0 0 0 .3  0 0 0 .4 -.1')}`,
}

// ---------- edges ----------
export function edgePath(edge: PaperEdge, w: number, h: number, seed = 1): string | undefined {
  if (edge === 'straight') return undefined
  if (edge === 'deckle') {
    const r = rng(seed * 977 + Math.round(h))
    const pts: string[] = []
    const j = () => (r() * r()) * 5.5
    const step = 9
    for (let x = 0; x <= w; x += step) pts.push(`${x.toFixed(1)},${j().toFixed(1)}`)
    for (let y = step; y <= h; y += step) pts.push(`${(w - j()).toFixed(1)},${y.toFixed(1)}`)
    for (let x = w - step; x >= 0; x -= step) pts.push(`${x.toFixed(1)},${(h - j()).toFixed(1)}`)
    for (let y = h - step; y > 0; y -= step) pts.push(`${j().toFixed(1)},${y.toFixed(1)}`)
    return `path('M${pts.join('L')}Z')`
  }
  // scalloped
  const d = 5
  const nx = Math.round((w - 2 * d) / 20), ny = Math.round((h - 2 * d) / 20)
  const cx = (w - 2 * d) / nx, cy = (h - 2 * d) / ny
  let p = `M${d},${d}`
  for (let i = 0; i < nx; i++) p += `a${cx / 2},${d} 0 0 1 ${cx},0`
  for (let i = 0; i < ny; i++) p += `a${d},${cy / 2} 0 0 1 0,${cy}`
  for (let i = 0; i < nx; i++) p += `a${cx / 2},${d} 0 0 1 ${-cx},0`
  for (let i = 0; i < ny; i++) p += `a${d},${cy / 2} 0 0 1 0,${-cy}`
  return `path('${p}Z')`
}

// ---------- pattern layer ----------
function patternStyle(p: PaperDef, lh: number, baseY: number, ruleW: number): CSSProperties | undefined {
  const rule = p.ruleColor ?? 'rgba(90,70,40,.3)'
  const y0 = baseY + 5
  switch (p.pattern) {
    case 'lined':
      return {
        top: y0 - lh, bottom: 26, left: 0, right: 0,
        backgroundImage: `linear-gradient(to bottom, ${rule} 0, ${rule} ${ruleW}px, transparent ${ruleW}px)`,
        backgroundSize: `100% ${lh}px`,
      }
    case 'grid': {
      const g = lh / 2
      return {
        inset: 0,
        backgroundImage: `linear-gradient(to bottom, ${rule} 0, ${rule} ${ruleW}px, transparent ${ruleW}px), linear-gradient(to right, ${rule} 0, ${rule} ${ruleW}px, transparent ${ruleW}px)`,
        backgroundSize: `${g}px ${g}px`,
        backgroundPosition: `${paperLeft(p) % g}px ${y0 % g}px`,
        opacity: 0.75,
      }
    }
    case 'dots': {
      const g = lh / 2
      const d = ruleW + 0.4
      return {
        inset: 0,
        backgroundImage: `radial-gradient(circle at ${d + 1}px ${d + 1}px, ${rule} ${d}px, transparent ${d + 0.6}px)`,
        backgroundSize: `${g}px ${g}px`,
        backgroundPosition: `${(paperLeft(p) % g) - d - 1}px ${(y0 % g) - d - 1}px`,
      }
    }
    case 'laid':
      return {
        inset: 0,
        backgroundImage: `repeating-linear-gradient(to bottom, rgba(110,85,45,.055) 0, rgba(110,85,45,.055) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(to right, rgba(110,85,45,.09) 0, rgba(110,85,45,.09) 1px, transparent 1px, transparent 62px)`,
      }
    case 'staves': {
      const period = lh * 2
      const sp = Math.min(8, lh / 5)
      const lines = [0, 1, 2, 3, 4].map(i => `<rect y='${(i * sp).toFixed(2)}' width='10' height='${Math.max(0.8, ruleW * 0.8)}' fill='${rule}'/>`).join('')
      return {
        top: 0, bottom: 34, left: 34, right: 34,
        backgroundImage: svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='10' height='${period}' preserveAspectRatio='none'>${lines}</svg>`),
        backgroundSize: `10px ${period}px`,
        backgroundPosition: `0 ${(y0 - sp * 4) % period}px`,
        opacity: 0.6,
      }
    }
    default: return undefined
  }
}

// ---------- decorations ----------
function Blossom({ x, y, r, c }: { x: number; y: number; r: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="0" cy={-r * 0.62} rx={r * 0.42} ry={r * 0.6} fill={c} transform={`rotate(${a})`} />)}
      <circle r={r * 0.26} fill="#c9a24a" />
    </g>
  )
}
function Leaf({ x, y, a, s = 1 }: { x: number; y: number; a: number; s?: number }) {
  return <path d="M0 0 C 4 -6, 13 -6, 18 0 C 13 5, 4 5, 0 0 Z" fill="#8a9a6c" opacity=".85" transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} />
}
function FloralCorner() {
  return (
    <g fill="none" strokeLinecap="round">
      <path d="M14 150 C 16 92, 40 40, 150 14" stroke="#7d8d62" strokeWidth="1.5" />
      <path d="M30 86 C 52 88, 70 80, 84 64" stroke="#7d8d62" strokeWidth="1.1" />
      <path d="M70 38 C 82 50, 98 54, 116 50" stroke="#7d8d62" strokeWidth="1.1" />
      <Leaf x={18} y={124} a={-60} /><Leaf x={22} y={104} a={-140} s={0.8} /><Leaf x={36} y={70} a={-35} />
      <Leaf x={54} y={48} a={-120} s={0.9} /><Leaf x={96} y={26} a={-20} /><Leaf x={122} y={20} a={-150} s={0.8} />
      <Leaf x={60} y={84} a={20} s={0.8} /><Leaf x={96} y={54} a={40} s={0.7} />
      <Blossom x={36} y={38} r={15} c="#d39a98" />
      <Blossom x={86} y={64} r={9} c="#e2b9a6" />
      <Blossom x={118} y={49} r={7} c="#b7a3c6" />
      <Blossom x={14} y={150} r={7} c="#b7a3c6" />
      <Blossom x={150} y={14} r={8} c="#e2b9a6" />
      <circle cx="58" cy="22" r="2.4" fill="#d39a98" /><circle cx="22" cy="62" r="2.4" fill="#d39a98" /><circle cx="68" cy="16" r="1.8" fill="#d39a98" />
    </g>
  )
}

function Decoration({ kind, h }: { kind: NonNullable<PaperDef['decoration']>; h: number }) {
  const W = PAGE_W
  if (kind === 'floral') {
    return (
      <svg className="lc-paper-deco" width={W} height={h} viewBox={`0 0 ${W} ${h}`} aria-hidden="true">
        <g transform="translate(6 6)"><FloralCorner /></g>
        <g transform={`translate(${W - 6} ${h - 6}) rotate(180)`}><FloralCorner /></g>
      </svg>
    )
  }
  if (kind === 'flecks') {
    const r = rng(41)
    const n = Math.round(h / 14)
    return (
      <svg className="lc-paper-deco" width={W} height={h} viewBox={`0 0 ${W} ${h}`} aria-hidden="true">
        {Array.from({ length: n }, (_, i) => {
          const x = r() * W, y = r() * h, a = r() * 180, l = 3 + r() * 9
          const c = ['#b08a52', '#8e9a6a', '#c7a1a1', '#9a8b74'][Math.floor(r() * 4)]
          return <path key={i} d={`M0 0 q ${l / 2} ${r() * 3 - 1.5} ${l} 0`} stroke={c} strokeWidth={0.6 + r() * 0.8} fill="none" opacity={0.35 + r() * 0.3} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})`} />
        })}
      </svg>
    )
  }
  if (kind === 'hotel') {
    const c = '#3d4a5c'
    return (
      <svg className="lc-paper-deco" width={W} height={h} viewBox={`0 0 ${W} ${h}`} aria-hidden="true">
        <g transform="translate(300 28)" fill="none" stroke={c} strokeWidth="1">
          {/* a small engraved inn */}
          <path d="M-30 30 V8 H30 V30 M-34 8 L0 -8 L34 8 Z M-38 30 H38" />
          <path d="M-5 30 V18 a5 5 0 0 1 10 0 V30" />
          {[-22, -13, 13, 22].map(x => <rect key={x} x={x - 2.5} y="13" width="5" height="8" />)}
          <path d="M0 -8 V-17 M0 -17 l9 3 l-9 3" />
          <path d="M-150 22 H-52 M52 22 H150 M-150 26 H-52 M52 26 H150" strokeWidth=".7" />
        </g>
        <text x="300" y="86" textAnchor="middle" fill={c} style={{ fontFamily: "'IM Fell English SC', 'IM Fell English', serif", fontSize: 22, letterSpacing: 3 }}>Albergo della Posta Lontana</text>
        <text x="300" y="106" textAnchor="middle" fill={c} style={{ fontFamily: "'IM Fell English', serif", fontStyle: 'italic', fontSize: 13 }}>camere con vista · telegrafo · diligenze ogni mattina</text>
        <path d="M54 120 H546" stroke={c} strokeWidth=".8" />
      </svg>
    )
  }
  // telegram
  const c = '#7b3a22'
  const type = { fontFamily: "'Special Elite', 'Courier New', monospace" }
  return (
    <svg className="lc-paper-deco" width={W} height={h} viewBox={`0 0 ${W} ${h}`} aria-hidden="true">
      <rect x="22" y="20" width={W - 44} height={h - 40} fill="none" stroke={c} strokeWidth="1.2" />
      <rect x="22" y="20" width={W - 44} height="52" fill={c} opacity=".12" />
      <circle cx="62" cy="46" r="19" fill="none" stroke={c} strokeWidth="1.2" />
      <path d="M50 46 h24 M62 34 v24 M53.5 37.5 l17 17 M70.5 37.5 l-17 17" stroke={c} strokeWidth=".7" />
      <text x="320" y="56" textAnchor="middle" fill={c} style={{ ...type, fontSize: 30, letterSpacing: 9 }}>TELEGRAMMA</text>
      <path d={`M22 72 H${W - 22} M22 76 H${W - 22} M22 118 H${W - 22}`} stroke={c} strokeWidth="1" />
      <g fill={c} style={{ ...type, fontSize: 11 }}>
        <text x="34" y="102">Ufficio di</text><text x="210" y="102">N.</text><text x="300" y="102">Parole</text><text x="410" y="102">Data</text><text x="492" y="102">Ore</text>
      </g>
      <path d="M100 104 H198 M228 104 H288 M346 104 H398 M442 104 H482 M518 104 H566" stroke={c} strokeWidth=".8" strokeDasharray="1 3" />
      <path d="M204 76 V118 M294 76 V118 M404 76 V118 M486 76 V118" stroke={c} strokeWidth=".7" />
    </svg>
  )
}

export interface PaperSheetProps {
  paper: PaperDef
  height: number
  /** text line height in logical px (ruled papers follow it) */
  lh: number
  /** y of the first text baseline in logical px */
  baseY: number
  /** thicker rules for small thumbnails */
  thumb?: boolean
  children?: ReactNode
}

/** A sheet of paper at logical size PAGE_W x height. Scale it from outside with a transform. */
export function PaperSheet({ paper, height, lh, baseY, thumb, children }: PaperSheetProps) {
  const clip = edgePath(paper.edge, PAGE_W, height, hash(paper.id) % 97)
  const ruleW = thumb ? 4 : 1
  const pat = patternStyle(paper, lh, baseY, ruleW)
  return (
    <div className={'lc-paper-shadow' + (thumb ? ' is-thumb' : '')} style={{ width: PAGE_W, height }}>
      <div className="lc-paper" data-paper={paper.id} style={{ backgroundColor: paper.color, clipPath: clip }}>
        {paper.stains && <div className="lc-paper-stains" />}
        <div className="lc-paper-tex" style={{ backgroundImage: TEXTURES[paper.texture] }} />
        {pat && <div className="lc-paper-pattern" style={pat} />}
        {paper.marginLine && <div className="lc-paper-marginline" style={{ left: paperLeft(paper) - 12, width: thumb ? 4 : 1.5, background: paper.marginLine }} />}
        {paper.decoration && <Decoration kind={paper.decoration} h={height} />}
        {paper.frame && <div className={'lc-paper-frame is-' + paper.frame} />}
        <div className="lc-paper-light" />
        {children}
      </div>
    </div>
  )
}

/** Small swatch of a paper for pickers. */
export function PaperThumb({ paper, width = 64 }: { paper: PaperDef; width?: number }) {
  const h = 780
  const s = width / PAGE_W
  return (
    <span className="lc-paper-thumb" style={{ width, height: h * s }} aria-hidden="true">
      <span style={{ transform: `scale(${s})`, transformOrigin: '0 0', display: 'block', width: PAGE_W, height: h }}>
        <PaperSheet paper={paper} height={h} lh={48} baseY={paperTop(paper) + 34} thumb />
      </span>
    </span>
  )
}
