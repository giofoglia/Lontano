// The back shelf of the writing desk with its instruments. Each instrument that does something is a real
// button: most of them open the step of the letter they belong to, a few are simply alive (candle, watch,
// blotter, pounce pot).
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
  /** open a step; `draw` asks the write step for the handwriting tools */
  onGo: (step: StepId, opts?: { draw?: boolean }) => void
  lit: boolean
  onLit: (lit: boolean) => void
  inkColor: string
  paperColor: string
  envelopeColor: string
  waxColor: string
  fontFamily: string
  enclosed: number
  /** how many times the blotter has been used (it picks up spots of ink) */
  blots: number
  onBlot: () => void
}

function Inst({ id, label, tag, current, pressed, onClick, children, anim }: {
  id: string; label: string; tag: string; current?: boolean; pressed?: boolean; onClick: () => void; children: ReactNode; anim?: number
}) {
  return (
    <li className={'dk-item is-' + id}>
      <button type="button" className={'dk-inst' + (current ? ' is-current' : '')} aria-label={label} aria-pressed={pressed} aria-current={current ? 'step' : undefined}
        data-anim={anim ? (anim % 2 ? 'a' : 'b') : undefined} onClick={onClick}>
        {children}
        <span className="dk-tag" aria-hidden="true">{tag}</span>
      </button>
    </li>
  )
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
  const [sand, setSand] = useState(0)
  const go = (s: StepId, opts?: { draw?: boolean }) => () => p.onGo(s, opts)
  const row = useRef<HTMLUListElement>(null)
  // on a phone the shelf is a scrolling tray: keep the instrument of the current step in sight
  useEffect(() => {
    const r = row.current
    const el = r?.querySelector<HTMLElement>('.dk-inst.is-current')
    if (!r || !el || r.scrollWidth <= r.clientWidth) return
    const a = el.getBoundingClientRect(), b = r.getBoundingClientRect()
    if (a.left < b.left || a.right > b.right) r.scrollTo({ left: r.scrollLeft + a.left - b.left - (b.width - a.width) / 2 })
  }, [p.step])
  return (
    <nav className="dk-shelf" aria-label={t('composer.desk.shelf')}>
      <DeskDefs />
      <ul className="dk-row" ref={row}>
        <Inst id="candle" label={t(p.lit ? 'composer.desk.candle.snuff' : 'composer.desk.candle.light')} tag={t('composer.desk.candle')} pressed={p.lit} onClick={() => p.onLit(!p.lit)}><CandleArt lit={p.lit} /></Inst>
        <Inst id="paper" label={t('composer.desk.paper')} tag={t('composer.step.paper')} current={p.step === 'paper'} onClick={go('paper')}><PaperStackArt color={p.paperColor} /></Inst>
        <Inst id="hand" label={t('composer.desk.hand')} tag={t('composer.step.hand')} current={p.step === 'hand'} onClick={go('hand')}><CopybookArt family={p.fontFamily} /></Inst>
        <Inst id="ink" label={t('composer.desk.ink')} tag={t('composer.step.ink')} current={p.step === 'ink'} onClick={go('ink')}><InkwellArt color={p.inkColor} /></Inst>
        <Inst id="pens" label={t('composer.desk.write')} tag={t('composer.desk.pens')} current={p.step === 'write'} onClick={go('write', { draw: true })}><PensArt color={p.inkColor} /></Inst>
        <Inst id="blotter" label={t('composer.desk.blotter')} tag={t('composer.desk.blotter.tag')} onClick={p.onBlot} anim={p.blots}><BlotterArt color={p.inkColor} spots={Math.min(6, p.blots)} /></Inst>
        <Inst id="pounce" label={t('composer.desk.pounce')} tag={t('composer.desk.pounce.tag')} onClick={() => setSand(n => n + 1)} anim={sand}><PounceArt /></Inst>
        <Inst id="box" label={t('composer.desk.enclose')} tag={t('composer.desk.enclose.tag')} current={p.step === 'enclose'} onClick={go('enclose')}><KeepsakeBoxArt count={p.enclosed} /></Inst>
        <Inst id="rack" label={t('composer.desk.envelope')} tag={t('composer.step.envelope')} current={p.step === 'envelope'} onClick={go('envelope')}><LetterRackArt color={p.envelopeColor} /></Inst>
        <Inst id="stamps" label={t('composer.desk.stamp')} tag={t('composer.step.stamp')} current={p.step === 'stamp'} onClick={go('stamp')}><StampBoxArt /></Inst>
        <Inst id="wax" label={t('composer.desk.seal')} tag={t('composer.step.seal')} current={p.step === 'seal' || p.step === 'post'} onClick={go('seal')}><WaxSealArt color={p.waxColor} /></Inst>
        <Watch />
      </ul>
      <span className="dk-ledge" aria-hidden="true" />
    </nav>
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

/** The rocker blotter rolling once over the sheet. Re-keyed by the composer on every use. */
export function BlotRun({ color }: { color: string }) {
  return (
    <div className="dk-blotrun" aria-hidden="true">
      <div className="dk-blotrun-tool"><BlotterArt color={color} spots={3} /></div>
    </div>
  )
}
