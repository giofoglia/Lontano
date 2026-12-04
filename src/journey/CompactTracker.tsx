// Cheap thumbnail of a journey: an SVG mercator sketch on parchment, no map engine.
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Letter, User } from '../types'
import { useNow } from '../lib/clock'
import { useT } from '../lib/i18n'
import { landRings } from './land'
import { courierState, pointAtKm, travelledCoords } from './position'
import { CourierSprite, SPRITE_ANCHOR, SPRITE_H } from './sprites'
import { TRANSPORTS } from './transports'
import type { LonLat } from './geo'

const RAD = Math.PI / 180
const my = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-84, Math.min(84, lat)) * RAD) / 2)) / RAD

interface Props { letter: Letter; from: User; to: User; /** refresh period in ms */ every?: number; className?: string }

export function CompactTracker({ letter, from, to, every = 20000, className }: Props) {
  const t = useT()
  const nowMs = useNow(every)
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 190, h: 110 })

  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => {
      const w = Math.round(el.clientWidth), h = Math.round(el.clientHeight)
      if (w > 20 && h > 20) setSize(s => (Math.abs(s.w - w) > 1 || Math.abs(s.h - h) > 1 ? { w, h } : s))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const journey = letter.journey
  const { w, h } = size
  // plain numbers as memo keys: the poll rebuilds the user objects every minute, the places rarely change
  const fLon = from.place.lon, fLat = from.place.lat, tLon = to.place.lon, tLat = to.place.lat

  const base = useMemo(() => {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (const l of journey.legs) for (const [x, lat] of l.coords) {
      const y = my(lat)
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
    if (!isFinite(minX)) { minX = fLon; maxX = tLon; minY = my(fLat); maxY = my(tLat) }
    const padX = 26, padY = 20
    const spanX = Math.max(maxX - minX, 1.5), spanY = Math.max(maxY - minY, 1)
    const k = Math.min((w - 2 * padX) / spanX, (h - 2 * padY) / spanY)
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2
    const px = (lon: number) => w / 2 + (lon - cx) * k
    const py = (lat: number) => h / 2 - (my(lat) - cy) * k
    const proj = (c: LonLat): [number, number] => [px(c[0]), py(c[1])]
    // visible window in degrees / mercator degrees
    const vx0 = cx - w / 2 / k, vx1 = cx + w / 2 / k, vy0 = cy - h / 2 / k, vy1 = cy + h / 2 / k
    let land = ''
    for (const r of landRings()) {
      if (my(r.maxY) < vy0 || my(r.minY) > vy1) continue
      for (const shift of [-360, 0, 360]) {
        if (r.maxX + shift < vx0 || r.minX + shift > vx1) continue
        // skip specks
        if ((r.maxX - r.minX) * k < 1.2 && (r.maxY - r.minY) * k < 1.2) continue
        let d = ''
        let lx = NaN, ly = NaN
        for (const [lon, lat] of r.pts) {
          const x = Math.round(px(lon + shift) * 10) / 10, y = Math.round(py(lat) * 10) / 10
          if (Math.abs(x - lx) < 0.4 && Math.abs(y - ly) < 0.4) continue
          d += (d ? 'L' : 'M') + x + ' ' + y
          lx = x; ly = y
        }
        land += d + 'Z'
      }
    }
    const path = (c: LonLat[]) => {
      let d = '', lx = NaN, ly = NaN
      for (const p of c) {
        const [x, y] = proj(p)
        if (Math.abs(x - lx) < 0.5 && Math.abs(y - ly) < 0.5) continue
        d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
        lx = x; ly = y
      }
      return d
    }
    const legs = journey.legs.map(l => ({ d: path(l.coords as LonLat[]), sea: TRANSPORTS[l.mode].medium !== 'land' }))
    const stops = journey.legs.slice(1).map(l => proj(l.coords[0] as LonLat))
    const first = journey.legs[0]?.coords[0] as LonLat | undefined
    const lastLeg = journey.legs[journey.legs.length - 1]
    const last = lastLeg?.coords[lastLeg.coords.length - 1] as LonLat | undefined
    return { land, legs, stops, proj, path, a: proj(first ?? [fLon, fLat]), b: proj(last ?? [tLon, tLat]) }
  }, [journey, w, h, fLon, fLat, tLon, tLat])

  const st = courierState(letter, nowMs)
  const { arrived, hidden, km } = st
  const p = pointAtKm(journey, km)
  const [mx, myy] = base.proj([p.lon, p.lat])
  const pct = Math.round(st.fraction * 100)
  const done = travelledCoords(journey, km).map(base.path).join('')
  const mode = journey.legs[p.legIndex]?.mode ?? letter.transport
  const west = p.bearing > 180
  const iconSize = Math.max(16, Math.min(26, h * 0.2))
  const waiting = arrived || nowMs < letter.sentAt
  // the sprite stands on the letter's dot; flyers hover a little above it
  const flying = TRANSPORTS[mode].medium === 'air' && !waiting
  const drop = (1 - SPRITE_ANCHOR[mode].y / SPRITE_H) * 100 - (flying ? 30 : 0)

  return (
    <div ref={box} className={'lj-compact' + (arrived ? ' lj-arrived' : '') + (className ? ' ' + className : '')}
      role="img" aria-label={arrived ? t('journey.compact.arrived') : hidden ? t('journey.compact.quiet', { to: to.place.name }) : t('journey.compact.label', { from: from.place.name, to: to.place.name, pct })}>
      <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width={w} height={h} className="lj-c-sea" />
        <path d={base.land} className="lj-c-coast" />
        <path d={base.land} className="lj-c-land" />
        {base.legs.map((l, i) => <path key={i} d={l.d} className={'lj-c-route' + (l.sea ? ' lj-c-route-sea' : '')} />)}
        {done && <path d={done} className="lj-c-done" />}
        {base.stops.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" className="lj-c-stop" />)}
        <circle cx={base.a[0]} cy={base.a[1]} r="2.6" className="lj-c-origin" />
        <circle cx={base.b[0]} cy={base.b[1]} r="3" className="lj-c-dest" />
        <circle cx={base.b[0]} cy={base.b[1]} r="1" className="lj-c-dest-pip" />
        {!arrived && !hidden && <circle cx={mx} cy={myy} r="5" className="lj-c-pulse" />}
        {!hidden && <circle cx={mx} cy={myy} r="2.6" className="lj-c-letter" />}
      </svg>
      {!hidden && <span className="lj-c-icon" style={{ left: `${(mx / w) * 100}%`, top: `${(myy / h) * 100}%`, transform: `translate(-50%, ${(drop - 100).toFixed(1)}%) scaleX(${west ? -1 : 1})` }}>
        <span className="lj-c-bob"><CourierSprite mode={mode} motion={waiting ? 'resting' : 'still'} size={iconSize} /></span>
      </span>}
      <span className="lj-c-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
      {arrived && <span className="lj-c-stamp">{t('journey.compact.arrived')}</span>}
    </div>
  )
}
