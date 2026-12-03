// The back shelf of the writing desk. It is scenery, not a menu: the steps are walked with Back and Next.
// The instrument of the current step glows softly; only the candle and the pocket watch answer a touch.
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useLang, useT } from '../../lib/i18n'
import './strings'
import './desk.css'
import {
  BlotterArt, CandleArt, CopybookArt, DeskDefs, InkwellArt, KeepsakeBoxArt, LetterBundleArt, LetterOpenerArt, LetterRackArt,
  PaperStackArt, PensArt, PounceArt, SpectaclesArt, StampBoxArt, WatchArt, WaxSealArt, useNow,
} from './art'

/** The steps of the letter, in order. The composer and the desk share this list. */
export const STEPS = ['paper', 'hand', 'ink', 'write', 'enclose', 'envelope', 'stamp', 'seal', 'post'] as const
export type StepId = typeof STEPS[number]

export interface DeskShelfProps {
  step: StepId
  lit: boolean
  onLit: (lit: boolean) => void
  inkColor: string
  paperColor: string
  envelopeColor: string
  waxColor: string
  fontFamily: string
  enclosed: number
}

/** An instrument standing on the shelf: a picture, never a button. */
function Thing({ id, current, children }: { id: string; current?: boolean; children: ReactNode }) {
  return <li className={'dk-item is-' + id} aria-hidden="true"><span className={'dk-inst is-still' + (current ? ' is-current' : '')}>{children}</span></li>
}

function Watch() {
  const t = useT()
  const lang = useLang()
  const [still] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const now = useNow(still ? 15000 : 1000)
  const [long, setLong] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const loc = lang === 'it' ? 'it-IT' : 'en-GB'
  const time = now.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })
  const date = now.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <li className="dk-item is-watch">
      <button type="button" className={'dk-inst' + (long ? ' is-open' : '')} aria-label={t('composer.desk.watch', { time })}
        onClick={() => { setLong(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setLong(false), 5000) }}>
        <WatchArt now={now} />
        <span className="dk-tag" aria-hidden="true">{long ? date : time}</span>
      </button>
      <span className="lc-visually-hidden" aria-live="polite">{long ? `${date}, ${time}` : ''}</span>
    </li>
  )
}

export function DeskShelf(p: DeskShelfProps) {
  const t = useT()
  const s = p.step
  return (
    <div className="dk-shelf">
      <DeskDefs />
      <ul className="dk-row">
        <li className="dk-item is-candle">
          <button type="button" className="dk-inst" aria-label={t(p.lit ? 'composer.desk.candle.snuff' : 'composer.desk.candle.light')} aria-pressed={p.lit} onClick={() => p.onLit(!p.lit)}>
            <CandleArt lit={p.lit} />
            <span className="dk-tag" aria-hidden="true">{t('composer.desk.candle')}</span>
          </button>
        </li>
        <Thing id="paper" current={s === 'paper'}><PaperStackArt color={p.paperColor} /></Thing>
        <Thing id="hand" current={s === 'hand'}><CopybookArt family={p.fontFamily} /></Thing>
        <Thing id="ink" current={s === 'ink'}><InkwellArt color={p.inkColor} /></Thing>
        <Thing id="pens" current={s === 'write'}><PensArt color={p.inkColor} /></Thing>
        <Thing id="blotter"><BlotterArt color={p.inkColor} /></Thing>
        <Thing id="pounce"><PounceArt /></Thing>
        <Thing id="box" current={s === 'enclose'}><KeepsakeBoxArt count={p.enclosed} /></Thing>
        <Thing id="rack" current={s === 'envelope'}><LetterRackArt color={p.envelopeColor} /></Thing>
        <Thing id="stamps" current={s === 'stamp'}><StampBoxArt /></Thing>
        <Thing id="wax" current={s === 'seal' || s === 'post'}><WaxSealArt color={p.waxColor} /></Thing>
        <Watch />
      </ul>
      <span className="dk-ledge" aria-hidden="true" />
    </div>
  )
}

/** Things that simply lie about on the desk top (wide screens only). */
export function DeskClutter() {
  return (
    <div className="dk-clutter" aria-hidden="true">
      <LetterBundleArt />
      <SpectaclesArt />
      <LetterOpenerArt />
    </div>
  )
}
