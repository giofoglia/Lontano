import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Attachment, LetterDesign } from '../types'
import { useT } from '../lib/i18n'
import './strings'
import './composer.css'
import './stationery.css'
import { MARGIN_BOTTOM, PAGE_H, PAGE_W, quantizeHeight } from './geometry'
import { PaperSheet } from './papers'
import { KeepsakeArt, KeepsakeStage, keepsakeById } from './keepsakes'
import { safeSrc } from './safeSrc'
import { AttachmentCard, SheetStage, rotationFor, useTextMetrics } from './sheet'

export interface LetterViewProps {
  design: LetterDesign
}

/** Read-only rendering of a letter exactly as composed. */
export function LetterView({ design }: LetterViewProps) {
  const t = useT()
  const m = useTextMetrics(design)
  const textRef = useRef<HTMLDivElement>(null)
  const [textH, setTextH] = useState(0)
  const [drawH, setDrawH] = useState(0)
  const [zoom, setZoom] = useState<Attachment | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const el = textRef.current
    if (!el) return
    const measure = () => setTextH(el.offsetHeight)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => { if (!design.drawing) setDrawH(0) }, [design.drawing])
  useEffect(() => {
    if (!zoom) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setZoom(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoom])

  const height = Math.max(PAGE_H, quantizeHeight(m.top + textH + MARGIN_BOTTOM), quantizeHeight(drawH - 3))
  const atts = design.attachments ?? []
  const label = (a: Attachment) => a.caption || (a.kind === 'photo' ? t('composer.att.photo') : t(keepsakeById(a.src)?.nameKey ?? 'composer.att.keepsake'))

  return (
    <div className={'lc-view' + (atts.length ? ' has-atts' : '')}>
      <div className="lc-view-sheet">
        <SheetStage height={height}>
          <PaperSheet paper={m.paper} height={height} lh={m.lh} baseY={m.baseY} folded>
            <div ref={textRef} className="lc-ink-text" style={m.textStyle} lang="">{design.text}{'​'}</div>
            {safeSrc(design.drawing) && (
              <img className="lc-ink-drawing" src={safeSrc(design.drawing)} alt={t('composer.view.drawingAlt')} draggable={false}
                style={{ mixBlendMode: m.darkPaper ? 'normal' : 'multiply' }}
                onLoad={e => { const i = e.currentTarget; if (i.naturalWidth) setDrawH((i.naturalHeight / i.naturalWidth) * PAGE_W) }} />
            )}
          </PaperSheet>
        </SheetStage>
      </div>
      {atts.length > 0 && (
        <aside className="lc-view-atts" aria-label={t('composer.view.enclosed')}>
          <h3 className="lc-view-atts-title">{t('composer.view.enclosed')}</h3>
          <ul>
            {atts.map((a, i) => (
              // spilled from the envelope: each thing lands a little off the others
              <li key={a.id} className={'is-' + a.kind} style={{ ['--dx' as string]: `${Math.round(rotationFor(a.id + 'x') * 3)}px`, ['--dy' as string]: `${Math.round(rotationFor(a.id + 'y') * 2) + (i % 2 ? 10 : 0)}px` }}>
                <button type="button" className="lc-att-btn" onClick={() => setZoom(a)} aria-label={t('composer.view.enlarge', { what: label(a) })}>
                  {a.kind !== 'photo'
                    // the object itself, lying where it fell, with its own shadow: no card behind it
                    ? <span className="ks-onpage" style={{ transform: `rotate(${(rotationFor(a.id) * 1.6).toFixed(1)}deg)` }}>
                        <KeepsakeArt id={a.src} width="100%" />
                        {a.caption && <span className="ks-onpage-cap" style={{ fontFamily: m.family }}>{a.caption}</span>}
                      </span>
                    : <AttachmentCard att={a} family={m.family} ink={design.inkColor} />}
                </button>
              </li>
            ))}
          </ul>
        </aside>
      )}
      {zoom && (
        <div className="lc-lightbox" role="dialog" aria-modal="true" aria-label={label(zoom)} onClick={() => setZoom(null)}>
          {zoom.kind !== 'photo'
            ? <div className="lc-lightbox-card is-keepsake ks-zoom" onClick={e => e.stopPropagation()}>
                <KeepsakeStage id={zoom.src} name={t(keepsakeById(zoom.src)?.nameKey ?? 'composer.att.keepsake')} note={zoom.caption} noteFont={m.family} />
              </div>
            : <div className={'lc-lightbox-card is-' + zoom.kind} onClick={e => e.stopPropagation()}>
                <AttachmentCard att={{ ...zoom, id: 'zoom' }} family={m.family} ink={design.inkColor} />
              </div>}
          <button ref={closeRef} type="button" className="lc-btn lc-lightbox-close" onClick={() => setZoom(null)}>{t('composer.close')}</button>
        </div>
      )}
    </div>
  )
}
