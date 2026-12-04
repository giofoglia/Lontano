import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import './journey.css'
import './strings'
import type { Place } from '../types'
import { useT } from '../lib/i18n'
import { localHits, mergeHits, searchPhoton, type PlaceHit } from './places'
import { foldName } from './cities'

export interface PlacePickerProps {
  value: Place | null
  onChange: (p: Place) => void
  placeholder?: string
}

const labelOf = (p: Place | null) => (p ? (p.country ? `${p.name}, ${p.country}` : p.name) : '')
/** a suggestion whose name is exactly what was typed (accents and case aside) */
const exactHit = (list: PlaceHit[], q: string) => { const f = foldName(q.split(',')[0].trim()); return f ? list.find(h => foldName(h.place.name) === f) : undefined }

export function PlacePicker({ value, onChange, placeholder }: PlacePickerProps) {
  const t = useT()
  const id = useId()
  const [text, setText] = useState(labelOf(value))
  const [open, setOpen] = useState(false)
  const [hits, setHits] = useState<PlaceHit[]>([])
  const [busy, setBusy] = useState(false)
  const [active, setActive] = useState(0)
  const typed = useRef(false)
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)

  // reflect outside changes of the value
  useEffect(() => { typed.current = false; setText(labelOf(value)) }, [value])

  // bundled matches at once, Photon after a pause in typing
  useEffect(() => {
    if (!typed.current) return
    const q = text.trim()
    const local = localHits(q)
    setHits(local)
    setActive(0)
    if (q.length < 2) { setBusy(false); return }
    setBusy(true)
    const ctl = new AbortController()
    const timer = setTimeout(() => {
      searchPhoton(q, ctl.signal)
        .then(remote => {
          setHits(mergeHits(local, remote)); setBusy(false)
        })
        .catch(e => { if (e?.name !== 'AbortError') setBusy(false) })
    }, 350)
    return () => { clearTimeout(timer); ctl.abort() }
  }, [text])

  const choose = (h: PlaceHit) => {
    typed.current = false
    setOpen(false)
    setText(labelOf(h.place))
    onChange(h.place)
  }

  // Moving on without tapping a suggestion used to wipe the field, which looked as if the town could not be chosen.
  // Now a town from the bundled list typed in full is taken as chosen (only those: a worldwide search would turn
  // half a word into some village abroad); anything else stays as typed, with a word on what to do.
  const leave = () => {
    setOpen(false)
    if (!typed.current) return
    const h = exactHit(localHits(text), text)
    if (h) choose(h)
  }

  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => { if (root.current && !root.current.contains(e.target as Node)) leave() }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  })

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive(a => Math.min(hits.length - 1, a + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(0, a - 1)) }
    else if (e.key === 'Enter') { if (open && hits[active]) { e.preventDefault(); choose(hits[active]) } }
    else if (e.key === 'Escape') { if (open) { e.preventDefault(); setOpen(false); typed.current = false; setText(labelOf(value)) } }
  }

  const showList = open && text.trim().length > 0
  const unchosen = !open && text.trim().length > 0 && text !== labelOf(value)

  // The list must fit in what can be seen (above the phone's keyboard too): hanging below the screen made the page grow,
  // so the browser scrolled or a scrollbar appeared and everything jumped. Where there is no room below, it opens upward.
  const field = useRef<HTMLDivElement>(null)
  const [fit, setFit] = useState<{ up: boolean; max: number }>({ up: false, max: 290 })
  useLayoutEffect(() => {
    if (!showList) return
    const measure = () => {
      const r = field.current?.getBoundingClientRect(); if (!r) return
      const vv = window.visualViewport
      const top = vv ? vv.offsetTop : 0, bottom = vv ? vv.offsetTop + vv.height : window.innerHeight
      const below = bottom - r.bottom - 10, above = r.top - top - 10
      const up = below < 170 && above > below
      const max = Math.max(110, Math.min(290, up ? above : below))
      setFit(f => (f.up === up && f.max === max ? f : { up, max }))
    }
    measure()
    const vv = window.visualViewport
    vv?.addEventListener('resize', measure); vv?.addEventListener('scroll', measure); window.addEventListener('resize', measure)
    return () => { vv?.removeEventListener('resize', measure); vv?.removeEventListener('scroll', measure); window.removeEventListener('resize', measure) }
  }, [showList])
  return (
    <div className="lj-place" ref={root}>
      <div className="lj-place-field" ref={field}>
        <svg className="lj-place-pin" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 .8a5 5 0 0 0-5 5c0 3.600 5 9.400 5 9.400s5-5.800 5-9.400a5 5 0 0 0-5-5zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" /></svg>
        <input
          ref={input} type="text" role="combobox" autoComplete="off" spellCheck={false}
          aria-expanded={showList} aria-controls={id + '-list'} aria-autocomplete="list"
          aria-activedescendant={showList && hits[active] ? `${id}-o${active}` : undefined}
          aria-label={placeholder ?? t('journey.place.placeholder')}
          placeholder={placeholder ?? t('journey.place.placeholder')}
          value={text}
          onChange={e => { typed.current = true; setText(e.target.value); setOpen(true) }}
          onFocus={e => { e.target.select(); if (unchosen) setOpen(true) }}
          onBlur={() => { if (open) leave() }}
          onKeyDown={onKey}
        />
        {text && (
          <button type="button" className="lj-place-clear" aria-label={t('journey.place.clear')}
            onClick={() => { typed.current = true; setText(''); setHits([]); setOpen(false); input.current?.focus() }}>×</button>
        )}
      </div>
      {unchosen && <p className="lj-place-hint" role="status">{t('journey.place.pick')}</p>}
      {showList && (
        <ul className={'lj-place-list' + (fit.up ? ' is-up' : '')} style={{ maxHeight: fit.max }} role="listbox" id={id + '-list'}>
          {hits.map((h, i) => (
            <li key={`${h.place.name}|${h.place.lon}|${h.place.lat}`} id={`${id}-o${i}`} role="option" aria-selected={i === active}
              onPointerEnter={() => setActive(i)} onPointerDown={e => e.preventDefault()} onClick={() => choose(h)}>
              <span className="lj-place-name">{h.place.name}</span>
              <span className="lj-place-detail">{h.detail}</span>
            </li>
          ))}
          {busy && <li className="lj-place-note" role="presentation">{t('journey.place.searching')}</li>}
          {!busy && hits.length === 0 && <li className="lj-place-note" role="presentation">{t('journey.place.none')}</li>}
        </ul>
      )}
    </div>
  )
}
