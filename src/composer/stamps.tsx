// Public entry point of the stamp catalogue. The designs live in ./catalog/stamps*.tsx.
import type { ReactNode } from 'react'
import { hash } from './geometry'
import { Ctx, STAMP_SERIES, stampOutline } from './catalog/stampKit'
import type { StampDef, StampSeries } from './catalog/stampKit'
import { STAMPS_1 } from './catalog/stamps1'
import { STAMPS_2 } from './catalog/stamps2'
import { STAMPS_3 } from './catalog/stamps3'
import { STAMPS_4 } from './catalog/stamps4'
import './catalog.css'
import './catalog/strings'

export type { StampDef, StampSeries }
export { STAMP_SERIES }

/** Size of a standard upright definitive. Other formats are measured in the same units. */
export const STAMP_W = 60
export const STAMP_H = 72

export const STAMPS: StampDef[] = [...STAMPS_1, ...STAMPS_2, ...STAMPS_3, ...STAMPS_4]

/** i18n key of a series heading. */
export const stampSeriesKey = (s: StampSeries) => 'composer.stampSeries.' + s

/** Catalogue grouped by series, in display order (empty series are left out). */
export function stampsBySeries(): { series: StampSeries; nameKey: string; stamps: StampDef[] }[] {
  return STAMP_SERIES.map(series => ({ series, nameKey: stampSeriesKey(series), stamps: STAMPS.filter(s => s.series === series) })).filter(g => g.stamps.length)
}

const byId = new Map(STAMPS.map(s => [s.id, s]))
export function stampById(id: string): StampDef {
  return byId.get(id) ?? STAMPS[0]
}

/** Paper size of a stamp in stamp units (60 x 72 for a standard definitive). */
export function stampSize(id: string): { w: number; h: number } {
  const s = stampById(id)
  return { w: s.w, h: s.h }
}

function shiftOf(s: StampDef): [number, number] {
  if (s.shift) return s.shift
  if (s.perf === 'imperf' || s.shape !== 'rect') return [0, 0]
  const h = hash('centring' + s.id)
  const loose = h % 4 === 0 ? 1.15 : 0.4
  return [(((h >>> 3) % 200) / 100 - 1) * loose, (((h >>> 11) % 200) / 100 - 1) * loose]
}

const cache = new Map<string, ReactNode>()

function build(s: StampDef, flat: boolean): ReactNode {
  const c = new Ctx(s, flat)
  const outline = stampOutline(s)
  const [sx, sy] = shiftOf(s)
  const clip = `ls-${s.id}-o`
  const tinted = (s.paper ?? '').length > 0
  return (
    <g transform={`translate(${STAMP_W - s.w} 0)`}>
      {!flat && <path d={outline} fill="#2a1a0c" opacity=".3" transform="translate(.55 1)" />}
      <path d={outline} fill={c.p} />
      {!flat && <path d={outline} fill="url(#lsPaperTex) none" />}
      <clipPath id={clip}><path d={outline} /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <g transform={`translate(${sx.toFixed(2)} ${sy.toFixed(2)})`}>{s.art(c)}</g>
      </g>
      {!flat && <path d={outline} fill="url(#lsInkTex) none" opacity={tinted ? 0.45 : 0.9} />}
      {!flat && s.toned && <path d={outline} fill="url(#lsGum) none" />}
      {!flat && <path d={outline} fill="url(#lsAge) none" />}
      <path d={outline} fill="none" stroke="#5a3d1c" strokeOpacity=".38" strokeWidth=".22" />
    </g>
  )
}

/**
 * Stamp artwork as SVG content. A standard stamp fills a 60 x 72 box; other formats keep the same
 * scale and are anchored to the top right corner of that box (wider stamps grow to the left).
 * `flat` is the cheap rendering for thumbnails: even tones instead of engraved lines, no textures.
 */
export function StampArt({ id, flat }: { id: string; flat?: boolean }) {
  const s = stampById(id)
  const key = s.id + (flat ? '|f' : '')
  let art = cache.get(key)
  if (!art) { art = build(s, !!flat); cache.set(key, art) }
  return <>{art}</>
}

/** A stamp as its own <svg>. `width` is the width of a standard stamp: larger formats come out proportionally larger. */
export function Stamp({ id, width = 60, className, flat }: { id: string; width?: number; className?: string; flat?: boolean }) {
  const s = stampById(id)
  const k = width / STAMP_W
  return (
    <svg className={'ls-stamp' + (className ? ' ' + className : '')} width={(s.w + 3) * k} height={(s.h + 3.5) * k}
      viewBox={`${STAMP_W - s.w - 1.2} -1 ${s.w + 3} ${s.h + 3.5}`} aria-hidden="true">
      <StampArt id={s.id} flat={flat} />
    </svg>
  )
}
