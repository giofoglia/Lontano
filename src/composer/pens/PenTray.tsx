import type { KeyboardEvent } from 'react'
import { useT } from '../../lib/i18n'
import './strings'
import './pens.css'
import { SIZES, TOOLS } from './engine'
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

const GRADES = ['HB', '2B', '4B']
/** photographs of the real instruments, standing tips up */
const PHOTO: Record<ToolId, string> = { pencil: 'pencil', pen: 'dip', quill: 'quill', fountain: 'fountain' }
const photo = (id: ToolId) => `${import.meta.env.BASE_URL}pens/${PHOTO[id]}.webp`

const Glyph = {
  eraser: <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M8.6 19.4 L3.4 14.2 a1.6 1.6 0 0 1 0 -2.2 L12 3.4 a1.6 1.6 0 0 1 2.2 0 l6.4 6.4 a1.6 1.6 0 0 1 0 2.2 l-7.4 7.4 Z M7.4 8 l8.6 8.6 M8.6 19.4 H21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  undo: <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M8 5 L3.5 9.5 L8 14 M4 9.5 h9.5 a6 6 0 0 1 0 12 H9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  redo: <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M16 5 L20.5 9.5 L16 14 M20 9.5 h-9.5 a6 6 0 0 0 0 12 H15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  clear: <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M5 7 h14 M9.5 7 V4.5 h5 V7 M7 7 l1 13 h8 l1 -13 M10.5 10.5 v6 M13.5 10.5 v6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
}

/** The pen ledge: four real instruments standing tips up in dark glass (the one in hand rises), then a blotter with nib sizes and brass corrections. */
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
      <div className="pt-ledge" role="radiogroup" aria-label={t('composer.pen.choose')} onKeyDown={onKey}>
        {TOOLS.map(id => {
          const on = tool === id
          return (
            <button key={id} type="button" role="radio" aria-checked={on} tabIndex={id === shown ? 0 : -1}
              className={'pt-col' + (on ? ' is-on' : '') + (tool === 'eraser' && id === pen ? ' is-resting' : '')}
              title={t('composer.pen.' + id + '.hint')} onClick={() => onTool(id)} data-tool={id}>
              <img className="pt-pen" src={photo(id)} alt="" draggable={false} />
              <span className="pt-name">{t('composer.pen.' + id)}</span>
            </button>
          )
        })}
      </div>
      <div className="pt-blotter">
        <div className="pt-blots" role="group" aria-label={t(pencil ? 'composer.pen.grade' : 'composer.pen.size')}>
          {Array.from({ length: SIZES }, (_, i) => {
            const long = t((pencil ? 'composer.pen.grade.' : 'composer.pen.size.') + i)
            return (
              <button key={i} type="button" aria-pressed={size === i} aria-label={long} title={long} onClick={() => onSize(i)}>
                {pencil
                  ? <span className="pt-grade" style={{ opacity: .55 + i * .2 }}>{GRADES[i]}</span>
                  : <i className="pt-blot" aria-hidden="true" style={{ width: 4 + i * 5, height: 4 + i * 5, background: inkColor }} />}
              </button>
            )
          })}
        </div>
        <div className="pt-brass" role="group" aria-label={t('composer.pen.tools')}>
          <button type="button" aria-pressed={tool === 'eraser'} aria-label={t('composer.pen.eraser')} title={t('composer.pen.eraser')} onClick={() => onTool(tool === 'eraser' ? pen : 'eraser')}>{Glyph.eraser}</button>
          {onUndo && <button type="button" disabled={!canUndo} aria-label={t('composer.pen.undo')} title={t('composer.pen.undo')} onClick={onUndo}>{Glyph.undo}</button>}
          {onRedo && <button type="button" disabled={!canRedo} aria-label={t('composer.pen.redo')} title={t('composer.pen.redo')} onClick={onRedo}>{Glyph.redo}</button>}
          {onClear && <button type="button" disabled={empty} aria-label={t('composer.pen.clear')} title={t('composer.pen.clear')} onClick={onClear}>{Glyph.clear}</button>}
        </div>
      </div>
    </div>
  )
}
