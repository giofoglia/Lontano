import { useMemo } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { LetterDesign } from '../types'
import { MARGIN_TOP, MARGIN_X, PAGE_W, hash, luminance, shade } from './geometry'
import './stationery.css'
import { GRAIN_TILE, MARBLE_TILE, grainTile, MOTTLE_H, MOTTLE_W, cssUrl, useTex } from './paper/textures'
import type { GrainKind, MottleKind } from './paper/textures'
import { fringeClip, sheetClip } from './paper/edges'
import type { EdgeKind, EdgeSpec, Side } from './paper/edges'
import { PaperBack, PaperDecor, Watermark } from './paper/decor'

export type PaperPattern = 'plain' | 'lined' | 'grid' | 'dots' | 'laid' | 'staves'
export type PaperEdge = 'straight' | 'deckle' | 'scalloped'
export type PaperFamily = 'everyday' | 'luxury' | 'aged' | 'travel' | 'work' | 'occasions' | 'rough'

export interface PaperDef {
  id: string
  nameKey: string
  family: PaperFamily
  color: string
  pattern: PaperPattern
  ruleColor?: string
  /** the edge all round; `edges` overrides single sides (torn, perforated, spiral...) */
  edge: PaperEdge
  edges?: Partial<Record<Side, EdgeKind>>
  /** the surface of the stock */
  grain: GrainKind
  /** slow unevenness of tone: ageing, foxing, tea, smudges */
  mottle?: MottleKind
  /** extra space above the text (letterheads, forms) */
  extraTop?: number
  /** extra left margin (notebook margin line) */
  extraLeft?: number
  extraRight?: number
  marginLine?: string
  marginDouble?: boolean
  /** printed or painted artwork drawn over the stock */
  decoration?: string
  /** something on the other side of the sheet showing through */
  back?: string
  watermark?: 'posthorn' | 'bond'
  /** gilded edge all round */
  gilt?: boolean
  /** marbled band round the sheet: palette name */
  marbled?: string
  /** rounded corners, for cards */
  radius?: number
  /** how much of the desk shows through a very thin sheet, 0..1 */
  sheer?: number
  /** darkened, handled edges, 0..1 */
  worn?: number
  /** initial printed on a monogram letterhead */
  monogram?: string
  /** set by the text metrics: how the writing takes to the paper */
  ink?: 'pen' | 'type'
}

export const PAPER_FAMILIES: { id: PaperFamily; nameKey: string }[] = [
  { id: 'everyday', nameKey: 'composer.paperfam.everyday' },
  { id: 'luxury', nameKey: 'composer.paperfam.luxury' },
  { id: 'aged', nameKey: 'composer.paperfam.aged' },
  { id: 'travel', nameKey: 'composer.paperfam.travel' },
  { id: 'work', nameKey: 'composer.paperfam.work' },
  { id: 'occasions', nameKey: 'composer.paperfam.occasions' },
  { id: 'rough', nameKey: 'composer.paperfam.rough' },
]

const p = (id: string, key: string, family: PaperFamily, color: string, grain: GrainKind, rest: Partial<PaperDef> = {}): PaperDef =>
  ({ id, nameKey: 'composer.paper.' + key, family, color, grain, pattern: 'plain', edge: 'straight', ...rest })

export const PAPERS: PaperDef[] = [
  // ----- everyday -----
  p('cream-laid', 'creamLaid', 'everyday', '#f5edd9', 'laid', { watermark: 'posthorn', mottle: 'soft' }),
  p('white-wove', 'whiteWove', 'everyday', '#f8f6ee', 'wove', { mottle: 'soft' }),
  p('ivory-wove', 'ivoryWove', 'everyday', '#f3e9cf', 'wove', { mottle: 'soft' }),
  p('dove-grey', 'doveGrey', 'everyday', '#dcdcd6', 'laid', { mottle: 'soft' }),
  p('azure-laid', 'azureLaid', 'everyday', '#d5e1ea', 'laid', { mottle: 'soft', watermark: 'posthorn' }),
  p('rose', 'rose', 'everyday', '#f3dcd7', 'laid', { edge: 'scalloped', mottle: 'soft' }),
  p('sage-linen', 'sageLinen', 'everyday', '#dfe5d2', 'linen', { mottle: 'soft' }),
  p('ivory-linen', 'ivoryLinen', 'everyday', '#f1e8d2', 'linen', { mottle: 'soft' }),
  p('mist-rag', 'mistRag', 'everyday', '#dfe4e4', 'rag', { edge: 'deckle', mottle: 'soft' }),
  // ----- luxury -----
  p('cotton-rag', 'cottonRag', 'luxury', '#f7f3e8', 'rag', { edge: 'deckle', mottle: 'soft' }),
  p('deckle', 'deckle', 'luxury', '#eee5d0', 'handmade', { edge: 'deckle', decoration: 'inclusions', mottle: 'soft' }),
  p('gilt-card', 'giltCard', 'luxury', '#f6efdc', 'card', { gilt: true, radius: 7, decoration: 'giltrule', mottle: 'soft' }),
  p('embossed', 'embossed', 'luxury', '#f4efe3', 'rag', { decoration: 'emboss', mottle: 'soft' }),
  p('monogram', 'monogram', 'luxury', '#f3ecda', 'laid', { decoration: 'monogram', extraTop: 86, mottle: 'soft' }),
  p('marbled', 'marbled', 'luxury', '#f4ecd8', 'wove', { marbled: 'blue', mottle: 'soft' }),
  p('floral', 'floral', 'luxury', '#f7f0df', 'wove', { decoration: 'floral-rose', extraTop: 48, mottle: 'soft' }),
  p('floral-violet', 'floralViolet', 'luxury', '#f5f0e4', 'wove', { decoration: 'floral-violet', extraTop: 30, mottle: 'soft' }),
  p('floral-meadow', 'floralMeadow', 'luxury', '#f6f1df', 'rag', { decoration: 'floral-meadow', mottle: 'soft' }),
  p('floral-wisteria', 'floralWisteria', 'luxury', '#f4f0e6', 'wove', { decoration: 'floral-wisteria', extraTop: 44, mottle: 'soft' }),
  p('watercolour', 'watercolour', 'luxury', '#f8f5ec', 'handmade', { edge: 'deckle', mottle: 'soft' }),
  p('calfskin', 'calfskin', 'luxury', '#f1e4c6', 'vellum', { mottle: 'vellum', gilt: true }),
  // ----- aged -----
  p('parchment', 'parchment', 'aged', '#e8d5a6', 'vellum', { edge: 'deckle', mottle: 'parchment', worn: 1 }),
  p('vellum', 'vellum', 'aged', '#ece2c6', 'vellum', { mottle: 'vellum', radius: 4, worn: 0.4 }),
  p('tea-stained', 'teaStained', 'aged', '#ead9b4', 'wove', { mottle: 'tea', worn: 0.8 }),
  p('foxed', 'foxed', 'aged', '#eadfc2', 'laid', { mottle: 'foxed', worn: 0.9, edges: { bottom: 'deckle' } }),
  p('sea-chart', 'seaChart', 'aged', '#e6dcc0', 'rag', { mottle: 'aged', back: 'chart', worn: 0.7, edges: { right: 'torn', bottom: 'torn' } }),
  p('old-letter', 'oldLetter', 'aged', '#efdfba', 'wove', { mottle: 'stained', worn: 0.5 }),
  p('attic', 'attic', 'aged', '#eadcbc', 'creased', { mottle: 'aged', worn: 0.7 }),
  // ----- travel -----
  p('airmail', 'airmail', 'travel', '#dfe9f1', 'wove', { decoration: 'airmail', extraTop: 18, sheer: 0.05 }),
  p('onion', 'onion', 'travel', '#f2f0e4', 'onion', { sheer: 0.13, mottle: 'crinkle' }),
  p('hotel', 'hotel', 'travel', '#f4efe2', 'laid', { decoration: 'hotel', extraTop: 84, mottle: 'soft' }),
  p('hotel-paris', 'hotelParis', 'travel', '#f1ede0', 'wove', { decoration: 'hotel-paris', extraTop: 104, mottle: 'soft' }),
  p('hotel-venice', 'hotelVenice', 'travel', '#f3ead2', 'laid', { decoration: 'hotel-venice', extraTop: 108, mottle: 'soft' }),
  p('hotel-alexandria', 'hotelAlexandria', 'travel', '#efe9d6', 'wove', { decoration: 'hotel-alexandria', extraTop: 104, mottle: 'soft' }),
  p('steamship', 'steamship', 'travel', '#eef0ea', 'wove', { decoration: 'steamship', extraTop: 112, mottle: 'soft' }),
  p('telegram', 'telegram', 'travel', '#eedfa9', 'pulp', { pattern: 'lined', ruleColor: '#b9935f', decoration: 'telegram', extraTop: 84, mottle: 'pulp' }),
  p('rail-telegraph', 'railTelegraph', 'travel', '#e9d9b6', 'pulp', { pattern: 'lined', ruleColor: '#8a6a4a', decoration: 'rail-telegraph', extraTop: 128, mottle: 'pulp', edges: { top: 'perf' } }),
  p('cafe', 'cafe', 'travel', '#f2e7cf', 'wove', { decoration: 'cafe', extraTop: 96, mottle: 'soft' }),
  p('postcard', 'postcard', 'travel', '#efe4c8', 'card', { decoration: 'postcard', extraTop: 150, radius: 5, mottle: 'aged', worn: 0.5 }),
  p('tissue-rose', 'tissueRose', 'travel', '#f5e7e1', 'onion', { sheer: 0.08, mottle: 'soft' }),
  // ----- work and school -----
  p('notebook', 'notebook', 'work', '#fbf9f0', 'wove', { pattern: 'lined', ruleColor: '#8fb0d8', marginLine: '#d77f84', extraLeft: 26, extraTop: 14, edges: { left: 'spiral' } }),
  p('graph', 'graph', 'work', '#f6f7ee', 'wove', { pattern: 'grid', ruleColor: '#9cc3ad', edges: { top: 'perf' } }),
  p('ledger', 'ledger', 'work', '#e6eedd', 'wove', { pattern: 'lined', ruleColor: '#7fa38d', marginLine: '#c98383', marginDouble: true, extraLeft: 26, extraTop: 34, decoration: 'ledger', mottle: 'soft' }),
  p('accounting', 'accounting', 'work', '#f4f1e1', 'wove', { pattern: 'lined', ruleColor: '#8fb3a6', extraLeft: 34, extraTop: 44, decoration: 'accounting', mottle: 'soft' }),
  p('typewriter-bond', 'typewriterBond', 'work', '#f7f5ec', 'linen', { watermark: 'bond' }),
  p('carbon-copy', 'carbonCopy', 'work', '#f4e7a6', 'onion', { decoration: 'carbon', mottle: 'carbon', sheer: 0.07 }),
  p('music', 'music', 'work', '#f5efdc', 'wove', { pattern: 'staves', ruleColor: '#5f5646', decoration: 'music', mottle: 'soft' }),
  p('legal-pad', 'legalPad', 'work', '#f6eba0', 'wove', { pattern: 'lined', ruleColor: '#7d9fc4', marginLine: '#cf6b66', marginDouble: true, extraLeft: 30, extraTop: 30, edges: { top: 'perf' } }),
  // ----- occasions -----
  p('mourning', 'mourning', 'occasions', '#f3f0e8', 'wove', { decoration: 'mourning' }),
  p('wedding', 'wedding', 'occasions', '#f8f2e2', 'rag', { decoration: 'wedding', extraTop: 54, mottle: 'soft' }),
  p('birth-pink', 'birthPink', 'occasions', '#f8e4e3', 'wove', { edge: 'scalloped', decoration: 'birth-pink', extraTop: 62 }),
  p('birth-blue', 'birthBlue', 'occasions', '#e0ebf3', 'wove', { edge: 'scalloped', decoration: 'birth-blue', extraTop: 62 }),
  p('christmas', 'christmas', 'occasions', '#f6f1e2', 'wove', { decoration: 'christmas', extraTop: 50, mottle: 'soft' }),
  p('love-ribbon', 'loveRibbon', 'occasions', '#f6dcda', 'laid', { edge: 'scalloped', decoration: 'love-ribbon', extraTop: 60 }),
  p('spring', 'spring', 'occasions', '#f4f2e4', 'wove', { decoration: 'spring', extraTop: 52, mottle: 'soft' }),
  p('summer', 'summer', 'occasions', '#f7f0d8', 'rag', { decoration: 'summer', mottle: 'soft' }),
  p('autumn', 'autumn', 'occasions', '#f3e8cf', 'rag', { decoration: 'autumn', extraTop: 30, mottle: 'soft' }),
  p('winter', 'winter', 'occasions', '#eef1ee', 'wove', { decoration: 'winter', extraTop: 52 }),
  // ----- rough -----
  p('kraft', 'kraft', 'rough', '#c8a674', 'kraft', { mottle: 'kraft' }),
  p('butcher', 'butcher', 'rough', '#e3c9ad', 'pulp', { mottle: 'pulp', edges: { top: 'torn', bottom: 'pinked' } }),
  p('book-page', 'bookPage', 'rough', '#eee2c4', 'pulp', { mottle: 'aged', back: 'book', worn: 0.8, edges: { left: 'torn' } }),
  p('map-back', 'mapBack', 'rough', '#ebe5d0', 'wove', { mottle: 'aged', back: 'map', worn: 0.6 }),
  p('wallpaper', 'wallpaper', 'rough', '#dfe3d0', 'pulp', { mottle: 'aged', decoration: 'wallpaper', worn: 0.7, edges: { top: 'torn', right: 'torn', bottom: 'torn', left: 'torn' } }),
  p('wrapping', 'wrapping', 'rough', '#c9a06a', 'ribbed', { mottle: 'kraft', edges: { top: 'torn' } }),
  p('flecked', 'flecked', 'rough', '#efe8d6', 'flecked', { edge: 'deckle', mottle: 'pulp' }),
  p('crumpled', 'crumpled', 'rough', '#f3f1ea', 'creased', { mottle: 'soft', worn: 0.3 }),
]

export const CUSTOM_PAPER_DEFAULT: NonNullable<LetterDesign['customPaper']> = { color: '#e6ecd9', pattern: 'dots', edge: 'scalloped' }

/** Some papers carry a parameter after a colon in their stored id (the initial of a monogram letterhead). */
export function paperBaseId(paperId: string) {
  const i = paperId.indexOf(':')
  return i < 0 ? paperId : paperId.slice(0, i)
}
/** The id to store when a paper is picked: adds the sender's initial to the monogram letterhead. */
export function paperIdFor(paper: PaperDef, senderName?: string) {
  if (paper.decoration !== 'monogram') return paper.id
  const ini = (senderName ?? '').trim().slice(0, 1).toUpperCase()
  return ini ? paper.id + ':' + ini : paper.id
}

const resolved = new Map<string, PaperDef>()

/** The paper of a letter. Returns the same object for the same paper, so it is safe to memoise on. */
export function resolvePaper(design: Pick<LetterDesign, 'paperId' | 'customPaper'>): PaperDef {
  if (design.paperId === 'custom') {
    const c = design.customPaper ?? CUSTOM_PAPER_DEFAULT
    const key = `custom|${c.color}|${c.pattern}|${c.edge}`
    let def = resolved.get(key)
    if (!def) {
      const dark = luminance(c.color) < 0.45
      def = {
        id: 'custom', nameKey: 'composer.paper.custom', family: 'everyday', color: c.color, pattern: c.pattern, edge: c.edge,
        grain: c.pattern === 'laid' ? 'laid' : c.edge === 'deckle' ? 'rag' : 'wove',
        mottle: dark ? undefined : 'soft',
        ruleColor: dark ? shade(c.color, 0.28) : shade(c.color, -0.3),
      }
      if (resolved.size > 200) resolved.clear()
      resolved.set(key, def)
    }
    return def
  }
  const base = paperBaseId(design.paperId)
  const def = PAPERS.find(x => x.id === base) ?? PAPERS[0]
  if (base === design.paperId) return def
  let withParam = resolved.get(design.paperId)
  if (!withParam) { withParam = { ...def, monogram: design.paperId.slice(base.length + 1, base.length + 2) }; resolved.set(design.paperId, withParam) }
  return withParam
}

export function paperTop(pp: PaperDef) { return MARGIN_TOP + (pp.extraTop ?? 0) }
export function paperLeft(pp: PaperDef) { return MARGIN_X + (pp.extraLeft ?? 0) }
export function paperRight(pp: PaperDef) { return MARGIN_X + (pp.extraRight ?? 0) }

function edgeSpec(pp: PaperDef): EdgeSpec {
  const e = pp.edge
  return { top: e, right: e, bottom: e, left: e, ...pp.edges }
}

/** Kept for callers that only know the three classic edges. */
export function edgePath(edge: PaperEdge, w: number, h: number, seed = 1): string | undefined {
  return sheetClip({ top: edge, right: edge, bottom: edge, left: edge }, w, h, seed)
}

// ---------- ruled patterns ----------
const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
/** how far below the text baseline a ruled line sits */
const RULE_DROP = 3.5
/** printed rules are never perfectly even: a slow change of ink density along the line */
const UNEVEN = 'linear-gradient(90deg, rgba(0,0,0,.82), #000 9%, rgba(0,0,0,.74) 23%, rgba(0,0,0,.96) 38%, rgba(0,0,0,.8) 52%, #000 66%, rgba(0,0,0,.72) 81%, rgba(0,0,0,.94))'

function patternStyle(pp: PaperDef, lh: number, baseY: number, thumb: boolean): CSSProperties | undefined {
  const rule = pp.ruleColor ?? 'rgba(90,70,40,.34)'
  const y0 = baseY + RULE_DROP
  const w = thumb ? 4 : 1.15
  const line = (dir: string) => `linear-gradient(${dir}, transparent 0, ${rule} ${thumb ? 0 : 0.35}px, ${rule} ${w}px, transparent ${w + (thumb ? 0 : 0.4)}px)`
  const mask: CSSProperties = thumb ? {} : { maskImage: UNEVEN, WebkitMaskImage: UNEVEN }
  switch (pp.pattern) {
    case 'lined':
      return { top: y0 - lh, bottom: 30, left: 0, right: 0, backgroundImage: line('to bottom'), backgroundSize: `100% ${lh}px`, opacity: 0.82, ...mask }
    case 'grid': {
      const g = lh / 2
      return {
        inset: 0, backgroundImage: `${line('to bottom')}, ${line('to right')}`, backgroundSize: `${g}px ${g}px`,
        backgroundPosition: `${paperLeft(pp) % g}px ${y0 % g}px`, opacity: 0.62, ...mask,
      }
    }
    case 'dots': {
      const g = lh / 2
      const d = thumb ? 2.6 : 1.25
      return {
        inset: 0, backgroundImage: `radial-gradient(circle at ${d + 1}px ${d + 1}px, ${rule} ${d}px, transparent ${d + 0.7}px)`,
        backgroundSize: `${g}px ${g}px`, backgroundPosition: `${(paperLeft(pp) % g) - d - 1}px ${(y0 % g) - d - 1}px`, opacity: 0.85,
      }
    }
    case 'staves': {
      const period = lh * 2
      const sp = Math.min(8, lh / 5)
      const sw = thumb ? 3 : 0.85
      const lines = [0, 1, 2, 3, 4].map(i => `<rect y='${(i * sp).toFixed(2)}' width='10' height='${sw}' fill='${rule}'/>`).join('')
      return {
        top: 0, bottom: 40, left: 40, right: 40,
        backgroundImage: svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='10' height='${period}' preserveAspectRatio='none'>${lines}</svg>`),
        backgroundSize: `10px ${period}px`, backgroundPosition: `0 ${(y0 - sp * 4) % period}px`, opacity: 0.62, ...mask,
      }
    }
    default: return undefined
  }
}

/** Positions of the creases of a letter folded for its envelope: thirds for one page, more panels for long sheets. */
export function foldLines(height: number): number[] {
  const n = Math.max(3, Math.round(height / 280))
  return Array.from({ length: n - 1 }, (_, i) => Math.round(((i + 1) * height) / n))
}

export interface PaperSheetProps {
  paper: PaperDef
  height: number
  /** text line height in logical px (ruled papers follow it) */
  lh: number
  /** y of the first text baseline in logical px */
  baseY: number
  /** small swatch: thicker rules, no textures or shadows */
  thumb?: boolean
  /** show the creases of a letter that travelled folded in its envelope */
  folded?: boolean
  /** which ink-skip mask to lay over the writing */
  ink?: 'pen' | 'type'
  children?: ReactNode
}

/** A sheet of paper at logical size PAGE_W x height. Scale it from outside with a transform. */
export function PaperSheet({ paper, height, lh, baseY, thumb = false, folded, ink: inkProp, children }: PaperSheetProps) {
  const ink = inkProp ?? paper.ink ?? 'pen'
  const seed = hash(paper.id) % 9973
  const specKey = paper.edge + '|' + (paper.edges ? JSON.stringify(paper.edges) : '')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const spec = useMemo(() => edgeSpec(paper), [specKey])
  const clip = useMemo(() => sheetClip(spec, PAGE_W, height, seed), [spec, height, seed])
  const fringe = useMemo(() => (thumb ? undefined : fringeClip(spec, PAGE_W, height, seed)), [spec, height, seed, thumb])
  const grain = useTex(!thumb && 'grain:' + paper.grain)
  const mottle = useTex(!thumb && paper.mottle && 'mottle:' + paper.mottle)
  const inkMask = useTex(!thumb && 'ink:' + ink)
  const marble = useTex(paper.marbled && 'marble:' + paper.marbled)
  const pat = patternStyle(paper, lh, baseY, thumb)
  const dark = luminance(paper.color) < 0.42
  const sheer = paper.sheer ?? 0
  const bg = sheer ? `color-mix(in srgb, ${paper.color} ${Math.round((1 - sheer) * 100)}%, transparent)` : paper.color
  const radius = paper.radius ? { borderRadius: paper.radius } : undefined
  const torn = spec.top === 'torn' || spec.left === 'torn' || spec.right === 'torn' || spec.bottom === 'torn'
  const maskStyle = (u: string | undefined): CSSProperties => ({ maskImage: cssUrl(u), WebkitMaskImage: cssUrl(u) })
  const ml = paperLeft(paper) - 12

  return (
    <div className={'ps-wrap' + (thumb ? ' is-thumb' : '') + (clip ? ' is-cut' : '')} style={{ width: PAGE_W, height }}>
      {!thumb && (
        <div className="ps-under" aria-hidden="true">
          <i className="ps-shadow-far" style={radius} />
          <i className="ps-shadow-curl is-bl" /><i className="ps-shadow-curl is-br" />
          {clip ? <i className="ps-shadow-contact is-cut" style={{ clipPath: clip }} /> : <i className="ps-shadow-contact" style={radius} />}
          {fringe && <i className="ps-fringe" style={{ clipPath: fringe, backgroundColor: torn ? shade(paper.color, 0.45) : shade(paper.color, 0.12) }} />}
        </div>
      )}
      <div className={'ps-sheet' + (dark ? ' is-dark' : '')} data-paper={paper.id} style={{ backgroundColor: bg, clipPath: clip, ...radius }}>
        {mottle && <div className="ps-layer ps-mottle" style={{ backgroundImage: cssUrl(mottle), backgroundSize: `${MOTTLE_W}px ${MOTTLE_H}px` }} />}
        {paper.back && <PaperBack paper={paper} h={height} thumb={thumb} />}
        {grain && <div className="ps-layer ps-grain" style={{ backgroundImage: cssUrl(grain), backgroundSize: `${grainTile(paper.grain)}px ${grainTile(paper.grain)}px` }} />}
        {paper.watermark && !thumb && <Watermark kind={paper.watermark} h={height} />}
        {pat && <div className="ps-layer ps-pattern" style={pat} />}
        {paper.marginLine && (
          <div className={'ps-layer ps-marginline' + (paper.marginDouble ? ' is-double' : '')}
            style={{ left: ml, width: thumb ? 4 : paper.marginDouble ? 4.5 : 1.4, color: paper.marginLine }} />
        )}
        {paper.marbled && (
          <div className="ps-layer ps-marbled" style={{ backgroundColor: '#3d5f86', backgroundImage: cssUrl(marble), backgroundSize: `${MARBLE_TILE * 2}px ${MARBLE_TILE * 2}px` }}>
            <i className="ps-marbled-rule" />
          </div>
        )}
        {paper.decoration && <PaperDecor paper={paper} h={height} thumb={thumb} />}
        {paper.gilt && <div className="ps-layer ps-gilt" style={radius} />}
        {!thumb && <div className={'ps-layer ps-edge' + (paper.worn ? ' is-worn' : '')} style={{ ...radius, ['--worn' as string]: paper.worn ?? 0 }} />}
        {children}
        {!thumb && inkMask && <div className="ps-layer ps-inkskip" style={{ backgroundColor: paper.color, ...maskStyle(inkMask), maskSize: `${GRAIN_TILE}px ${GRAIN_TILE}px`, WebkitMaskSize: `${GRAIN_TILE}px ${GRAIN_TILE}px` }} />}
        {folded && !thumb && paper.grain !== 'card' && foldLines(height).map((y, i) => <i key={y} className={'ps-fold' + (i % 2 ? ' is-mountain' : '')} style={{ top: y }} />)}
        {!thumb && <div className="ps-layer ps-light" />}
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
