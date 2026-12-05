// The mailbox's pigeonhole rack: rendered once in 3D, with real links laid over each slot.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { StoredLetter } from '../../lib/store'
import type { User } from '../../types'
import { useT } from '../../lib/i18n'
import { stampById } from '../../composer/stamps'
import { fontById } from '../../composer/fonts'
import { originOf, destinationOf } from '../../lib/ends'
import { createRack } from './scene'
import type { CellSpec, Rect, RackScene } from './scene'
import './rack.css'

export interface RackSlot { user: User; letters: StoredLetter[]; fresh: number; coming: number }

const DATE = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })
const PLAIN = '#f4efe3'

function hasWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()  // only asking: give the context back at once
    return !!gl
  } catch { return false }
}

export default function Rack({ me, slots }: { me: User; slots: RackSlot[] }) {
  const t = useT()
  const wrap = useRef<HTMLDivElement>(null)
  const holder = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [rects, setRects] = useState<Rect[] | null>(null)
  const [height, setHeight] = useState(0)
  const [failed, setFailed] = useState(() => !hasWebGL())
  const cols = width && width < 560 ? 2 : 4

  // the scene only changes when what is in the slots does
  const cells: CellSpec[] = useMemo(() => {
    const list: CellSpec[] = slots.map(s => ({
      name: s.user.name.split(' ')[0],
      letters: s.letters.slice(0, 4).map(l => {
        const sealed = !l.openedAt
        return {
          color: sealed ? PLAIN : l.design.envelope.color || PLAIN,
          stamp: stampById(l.design.envelope.stampId).src,
          font: fontById(l.design.fontId).family,
          ink: l.design.inkColor,
          // the address it was sent to and the town it was posted in, as the route remembers them
          to: me.name, toPlace: (destinationOf(l.journey) ?? me.place).name, toCountry: (destinationOf(l.journey) ?? me.place).country,
          postmark: (originOf(l.journey) ?? s.user.place).name,
          date: DATE.format(l.sentAt).toUpperCase(),
          sealed,
        }
      }),
    }))
    while (list.length < Math.max(cols * 2, Math.ceil(list.length / cols) * cols)) list.push({ letters: [] })
    return list
  }, [slots, me, cols])
  const key = useMemo(() => JSON.stringify(cells), [cells])

  useEffect(() => {
    const el = wrap.current; if (!el) return
    const ro = new ResizeObserver(() => setWidth(Math.round(el.clientWidth)))
    ro.observe(el); setWidth(Math.round(el.clientWidth))
    return () => ro.disconnect()
  }, [failed])

  const scene = useRef<RackScene | null>(null)
  const ready = width > 0
  useEffect(() => {
    const h = holder.current; if (!h || !ready || failed) return
    // a fresh canvas for every build, so an unfinished earlier build can never take this one's context down with it
    const c = document.createElement('canvas'); c.className = 'rk-canvas'; c.setAttribute('aria-hidden', 'true')
    h.appendChild(c)
    let live = true, s: RackScene | null = null
    setRects(null)
    const lost = (e: Event) => { e.preventDefault(); setFailed(true) }
    c.addEventListener('webglcontextlost', lost)
    createRack(c, cols, cells, Math.min(2, window.devicePixelRatio || 1)).then(r => {
      if (!live) { r.dispose(); return }
      s = scene.current = r
      setHeight(r.resize(wrap.current?.clientWidth || 600)); r.render(); c.classList.add('is-ready'); setRects(r.cellRects())
    }).catch(() => { if (live) setFailed(true) })
    return () => { live = false; c.removeEventListener('webglcontextlost', lost); s?.dispose(); scene.current = null; c.remove() }
    // rebuilt when the contents or the number of columns change, merely resized otherwise
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, cols, failed, ready])

  useEffect(() => {
    const r = scene.current; if (!r || !width) return
    setHeight(r.resize(width)); r.render(); setRects(r.cellRects())
  }, [width])

  const count = (k: string, n: number) => t(n === 1 ? k + '1' : k + 'N', { n: String(n) })
  const tags = (s: RackSlot) => <>
    {s.fresh > 0 && <span className="rk-flag">{count('app.rack.new', s.fresh)}</span>}
    {s.coming > 0 && <span className="rk-coming">{count('app.rack.coming', s.coming)}</span>}
  </>
  const label = (s: RackSlot) => [
    s.user.name + ', ' + s.user.place.name,
    count('app.rack.letters', s.letters.length),
    s.fresh ? count('app.rack.new', s.fresh) : '',
    s.coming ? count('app.rack.coming', s.coming) : '',
  ].filter(Boolean).join('. ')

  // without WebGL: the same slots as a plain list
  if (failed) return (
    <ul className="rk-list" aria-label={t('app.rack.aria')}>
      {slots.map(s => <li key={s.user.id}><a href={'#/box/' + s.user.id} aria-label={label(s)}>
        <b>{s.user.name}</b><small>{s.user.place.name} · {count('app.rack.letters', s.letters.length)}</small>
        <span className="rk-tags">{tags(s)}</span>
      </a></li>)}
    </ul>)
  return (
    <div className="rk" ref={wrap} style={{ height: height || undefined }} role="group" aria-label={t('app.rack.aria')}>
      <div className="rk-holder" ref={holder} />
      {rects && slots.map((s, i) => {
        const r = rects[i]; if (!r) return null
        return (
          <a key={s.user.id} className="rk-slot" href={'#/box/' + s.user.id} aria-label={label(s)} style={{ left: r.x, top: r.y, width: r.w, height: r.h }}>
            <span className="rk-tags">{tags(s)}</span>
          </a>)
      })}
    </div>)
}
