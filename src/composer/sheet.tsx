import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Attachment, LetterDesign } from '../types'
import { baselineRatio, fontById, measureBaselineRatio } from './fonts'
import { PAGE_W, hash, lineHeightFor, luminance } from './geometry'
import './stationery.css'
import { paperLeft, paperRight, paperTop, resolvePaper } from './papers'
import type { PaperDef } from './papers'
import { safeSrc } from './safeSrc'
import { KeepsakeArt } from './keepsakes'

/** Lays out children at logical width PAGE_W and scales them to the available width. */
export function SheetStage({ height, children, className }: { height: number; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => { const w = el.clientWidth; if (w > 0) setScale(w / PAGE_W) }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className={'lc-stage' + (className ? ' ' + className : '')} style={{ height: scale ? height * scale : undefined, aspectRatio: scale ? undefined : `${PAGE_W} / ${height}` }}>
      <div className="lc-stage-inner" style={{ width: PAGE_W, height, transform: `scale(${scale || 1})`, visibility: scale ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </div>
  )
}

export interface TextMetrics {
  paper: PaperDef
  family: string
  px: number
  lh: number
  top: number
  left: number
  width: number
  /** y of the first baseline */
  baseY: number
  darkPaper: boolean
  /** how the writing takes to the paper: fountain pen or typewriter ribbon */
  ink: 'pen' | 'type'
  textStyle: CSSProperties
}

export function useTextMetrics(design: Pick<LetterDesign, 'paperId' | 'customPaper' | 'fontId' | 'fontSize' | 'inkColor'>): TextMetrics {
  const font = fontById(design.fontId)
  const [, bump] = useState(0)
  useEffect(() => {
    let live = true
    if (baselineRatio(font.family) === undefined) measureBaselineRatio(font.family).then(() => { if (live) bump(n => n + 1) })
    return () => { live = false }
  }, [font.family])
  const ink: 'pen' | 'type' = font.kind === 'typewriter' ? 'type' : 'pen'
  const resolved = resolvePaper(design)
  // the sheet reads the ink kind off the paper it is handed, so every caller gets the right ink texture
  const paper = useMemo(() => ({ ...resolved, ink }), [resolved, ink])
  const px = Math.round(design.fontSize * font.scale * 10) / 10
  const lh = lineHeightFor(design.fontSize)
  const top = paperTop(paper), left = paperLeft(paper)
  const ratio = baselineRatio(font.family) ?? 0.55
  const baseY = top + (lh + ratio * px) / 2
  const darkPaper = luminance(paper.color) < 0.42
  const width = PAGE_W - left - paperRight(paper)
  // ink sinks into paper: a hair of feathering round every stroke; a ribbon leaves a slightly fuzzier, heavier mark
  const textShadow = ink === 'type' ? '0 0 .9px currentColor, 0 0 .3px currentColor' : font.kind === 'serif' ? '0 0 .5px currentColor' : '0 0 .75px currentColor'
  return {
    paper, family: font.family, px, lh, top, left, width, baseY, darkPaper, ink,
    textStyle: {
      top, left, width, fontFamily: font.family, fontSize: px, lineHeight: lh + 'px', color: design.inkColor,
      mixBlendMode: darkPaper ? 'normal' : 'multiply', textShadow,
    },
  }
}

export function rotationFor(id: string) {
  return ((hash(id) % 1000) / 1000) * 9 - 4.5
}

export function AttachmentCard({ att, family, ink }: { att: Attachment; family: string; ink: string }) {
  const rot = rotationFor(att.id)
  const cap = att.caption ? <span className="lc-att-caption" style={{ fontFamily: family, color: ink }}>{att.caption}</span> : null
  if (att.kind === 'photo') {
    // period prints: most have the wavy deckle edge of old snapshots, some a plain white border
    const style = hash(att.id + 'p') % 3 === 0 ? 'is-plain' : 'is-deckle'
    return (
      <span className={'lc-att is-photo ' + style} style={{ transform: `rotate(${rot}deg)` }}>
        <span className="lc-photo">
          <span className="lc-photo-img"><img src={safeSrc(att.src)} alt={att.caption || ''} draggable={false} /></span>
          {cap}
        </span>
      </span>
    )
  }
  return (
    <span className="lc-att is-keepsake" style={{ transform: `rotate(${rot}deg)` }}>
      <KeepsakeArt id={att.src} width="100%" />
      {cap}
    </span>
  )
}
