// Public entry point of the stamp catalogue. Every stamp is a cut-out image (public/stamps/<id>.webp)
// taken from engraved sheets of ten; the list and the names live in ./catalog/stampImages.ts.
import './catalog.css'
import './catalog/strings'
import { STAMP_ROWS, STAMP_SERIES } from './catalog/stampImages'
import type { StampSeries } from './catalog/stampImages'

export type { StampSeries }
export { STAMP_SERIES }

export interface StampDef {
  id: string
  nameKey: string
  series: StampSeries
  /** denomination printed on the stamp */
  value: string
  /** size of the piece of paper in stamp units (a standard stamp is about 60 x 72) */
  w: number
  h: number
  /** image URL */
  src: string
}

/** Size of a standard upright definitive. Other formats are measured in the same units. */
export const STAMP_W = 60
export const STAMP_H = 72

const BASE = import.meta.env.BASE_URL
export const STAMPS: StampDef[] = STAMP_ROWS.map(([id, series, value, w, h]) => ({
  id, series, value, w, h, nameKey: 'composer.stamp.' + id, src: BASE + 'stamps/' + id + '.webp',
}))

/** i18n key of a series heading. */
export const stampSeriesKey = (s: StampSeries) => 'composer.stampSeries.' + s

/** Catalogue grouped by series, in display order. */
export function stampsBySeries(): { series: StampSeries; nameKey: string; stamps: StampDef[] }[] {
  return STAMP_SERIES.map(series => ({ series, nameKey: stampSeriesKey(series), stamps: STAMPS.filter(s => s.series === series) })).filter(g => g.stamps.length)
}

const byId = new Map(STAMPS.map(s => [s.id, s]))
/** Letters written before the image catalogue carry ids that no longer exist: they get the first stamp. */
export function stampById(id: string): StampDef {
  return byId.get(id) ?? STAMPS[0]
}

/** Paper size of a stamp in stamp units. */
export function stampSize(id: string): { w: number; h: number } {
  const s = stampById(id)
  return { w: s.w, h: s.h }
}

/**
 * Stamp artwork as SVG content. A standard stamp fills a 60 x 72 box; other formats keep the same
 * scale and are anchored to the top right corner of that box (wider stamps grow to the left).
 * `flat` leaves out the drop shadow (cheap thumbnails).
 */
export function StampArt({ id, flat }: { id: string; flat?: boolean }) {
  const s = stampById(id)
  const f = 'ls-sh-' + s.id
  return (
    <g transform={`translate(${STAMP_W - s.w} 0)`}>
      {!flat && (
        <filter id={f} x="-10%" y="-10%" width="125%" height="125%">
          <feDropShadow dx=".5" dy=".9" stdDeviation=".6" floodColor="#2a1a0c" floodOpacity=".35" />
        </filter>
      )}
      <image href={s.src} x="0" y="0" width={s.w} height={s.h} preserveAspectRatio="none" filter={flat ? undefined : `url(#${f})`} />
    </g>
  )
}

/** A stamp as an <img>. `width` is the width of a standard stamp: larger formats come out proportionally larger. */
export function Stamp({ id, width = 60, className }: { id: string; width?: number; className?: string; flat?: boolean }) {
  const s = stampById(id)
  const k = width / STAMP_W
  return (
    <img className={'ls-stamp' + (className ? ' ' + className : '')} src={s.src} width={Math.round(s.w * k)} height={Math.round(s.h * k)}
      alt="" loading="lazy" decoding="async" draggable={false} />
  )
}
