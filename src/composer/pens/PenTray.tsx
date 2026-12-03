import { useEffect, useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { useT } from '../../lib/i18n'
import './strings'
import './pens.css'
import { PenArt } from './art'
import { SIZES, TOOLS, renderStroke, sampleStroke } from './engine'
import type { ToolId } from './engine'

export interface PenTrayProps {
  /** the instrument in hand, or the eraser */
  tool: ToolId | 'eraser'
  /** pick an instrument, or the eraser */
  onTool: (t: ToolId | 'eraser') => void
  /** the instrument last picked (shown in the sample while the eraser is in hand) */
  pen: ToolId
  /** size 0..2 of the instrument in hand */
  size: number
  onSize: (n: number) => void
  inkColor: string
  canUndo?: boolean
  canRedo?: boolean
  empty?: boolean
  onUndo?: () => void
  onRedo?: () => void
  onClear?: () => void
}

const SW = 132, SH = 34
const GRADES = ['HB', '2B', '4B']

/** A live squiggle drawn by the real engine in the current ink. */
function Sample({ tool, size, color, label }: { tool: ToolId; size: number; color: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const dpr = Math.min(3, window.devicePixelRatio || 1)
    c.width = Math.round(SW * dpr); c.height = Math.round(SH * dpr)
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, SW, SH)
    renderStroke(ctx, sampleStroke(tool, size, color, SW, SH))
  }, [tool, size, color])
  return <canvas ref={ref} className="pt-sample" style={{ width: SW, height: SH }} role="img" aria-label={label} />
}

const Glyph = {
  eraser: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8.6 19.4 L3.4 14.2 a1.6 1.6 0 0 1 0 -2.2 L12 3.4 a1.6 1.6 0 0 1 2.2 0 l6.4 6.4 a1.6 1.6 0 0 1 0 2.2 l-7.4 7.4 Z M7.4 8 l8.6 8.6 M8.6 19.4 H21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  undo: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 5 L3.5 9.5 L8 14 M4 9.5 h9.5 a6 6 0 0 1 0 12 H9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  redo: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M16 5 L20.5 9.5 L16 14 M20 9.5 h-9.5 a6 6 0 0 0 0 12 H15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  clear: <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 7 h14 M9.5 7 V4.5 h5 V7 M7 7 l1 13 h8 l1 -13 M10.5 10.5 v6 M13.5 10.5 v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
}

/** The pen tray: four writing instruments, their size or grade, a live sample, and the corrections. */
export function PenTray({ tool, onTool, pen, size, onSize, inkColor, canUndo, canRedo, empty, onUndo, onRedo, onClear }: PenTrayProps) {
  const t = useT()
  const shown: ToolId = tool === 'eraser' ? pen : tool
  const pencil = shown === 'pencil'
  // arrow keys walk the tray like a radio group
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const i = (TOOLS.indexOf(shown) + dir + TOOLS.length) % TOOLS.length
    onTool(TOOLS[i])
    const btn = e.currentTarget.querySelectorAll<HTMLButtonElement>('button')[i]
    btn?.focus()
  }
  return (
    <div className="pt" role="group" aria-label={t('composer.pen.tray')}>
      <div className="pt-well" role="radiogroup" aria-label={t('composer.pen.choose')} onKeyDown={onKey}>
        {TOOLS.map(id => {
          const on = tool === id
          return (
            <button key={id} type="button" role="radio" aria-checked={on} tabIndex={id === shown ? 0 : -1}
              className={'pt-slot' + (on ? ' is-on' : '') + (tool === 'eraser' && id === pen ? ' is-resting' : '')}
              title={t('composer.pen.' + id + '.hint')} onClick={() => onTool(id)} data-tool={id}>
              <PenArt tool={id} className="pt-art" />
              <span className="pt-name">{t('composer.pen.' + id)}</span>
            </button>
          )
        })}
      </div>
      <div className="pt-card">
        <span className="pt-card-name" aria-live="polite">{tool === 'eraser' ? t('composer.pen.eraser') : t('composer.pen.' + shown)}</span>
        <Sample tool={shown} size={size} color={inkColor} label={t('composer.pen.sample') + ': ' + t('composer.pen.' + shown)} />
      </div>
      <div className="lc-seg pt-sizes" role="group" aria-label={t(pencil ? 'composer.pen.grade' : 'composer.pen.size')}>
        {Array.from({ length: SIZES }, (_, i) => {
          const long = t((pencil ? 'composer.pen.grade.' : 'composer.pen.size.') + i)
          return (
            <button key={i} type="button" aria-pressed={size === i} aria-label={long} title={long} onClick={() => onSize(i)}>
              {pencil ? GRADES[i] : <span className="pt-dot" aria-hidden="true" style={{ width: 3 + i * 3, height: 3 + i * 3 }} />}
            </button>
          )
        })}
      </div>
      <div className="lc-seg pt-fix" role="group" aria-label={t('composer.pen.tools')}>
        <button type="button" aria-pressed={tool === 'eraser'} aria-label={t('composer.pen.eraser')} title={t('composer.pen.eraser')} onClick={() => onTool(tool === 'eraser' ? pen : 'eraser')}>{Glyph.eraser}</button>
        {onUndo && <button type="button" disabled={!canUndo} aria-label={t('composer.pen.undo')} title={t('composer.pen.undo')} onClick={onUndo}>{Glyph.undo}</button>}
        {onRedo && <button type="button" disabled={!canRedo} aria-label={t('composer.pen.redo')} title={t('composer.pen.redo')} onClick={onRedo}>{Glyph.redo}</button>}
        {onClear && <button type="button" disabled={empty} aria-label={t('composer.pen.clear')} title={t('composer.pen.clear')} onClick={onClear}>{Glyph.clear}</button>}
      </div>
    </div>
  )
}
