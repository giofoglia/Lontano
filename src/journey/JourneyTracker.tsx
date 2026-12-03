// The centerpiece: a live antique map on which a letter crawls towards its reader.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Map as MlMap, Marker, LngLatBounds, setWorkerUrl, type ExpressionSpecification, type GeoJSONSource, type LngLatLike } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'
import './journey.css'
import type { Journey, Letter, TransportId, User } from '../types'
import { useNow } from '../lib/clock'
import { useLang, useT } from '../lib/i18n'
import { cityName, nearestCity } from './cities'
import { CompactTracker } from './CompactTracker'
import { fmtDateTime, fmtKm, splitCountdown } from './format'
import { sunAt } from './geo'
import { pointAtKm, positionAt, travelledCoords } from './position'
import { CourierSprite, SPRITE_ANCHOR, SPRITE_H, SPRITE_W } from './sprites'
import { TRANSPORTS } from './transports'
import { MAP_COLORS, vintageStyle } from './vintageStyle'

let workerSet = false
function ensureWorker() {
  if (workerSet) return
  workerSet = true
  try { setWorkerUrl(new URL(workerUrl, window.location.href).href) } catch { /* default lookup */ }
}

export interface JourneyTrackerProps {
  letter: Letter
  from: User
  to: User
  /** small, static, non-interactive thumbnail (SVG, no map engine) */
  compact?: boolean
}

export function JourneyTracker(props: JourneyTrackerProps) {
  if (props.compact) return <CompactTracker letter={props.letter} from={props.from} to={props.to} />
  return <FullTracker {...props} />
}

type View = 'intro' | 'whole' | 'follow' | 'origin' | 'destination' | 'free'

const FOLLOW_ZOOM: Record<TransportId, number> = { foot: 11.5, horse: 10.5, coach: 10, train: 9, sail: 6.4, steamer: 6.4, pigeon: 8.5, airmail: 6.4 }
const ANTS: number[][] = [[0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0], [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5]]

/** Zoom for following the letter: close on land, wide enough at sea that some coast and towns stay in view. */
function followZoom(map: MlMap, mode: TransportId, lon: number, lat: number): number {
  const base = FOLLOW_ZOOM[mode]
  if (TRANSPORTS[mode].medium === 'land') return base
  const near = nearestCity(lon, lat)
  if (!near || near.km < 50) return base
  const el = map.getContainer()
  const px = Math.min(el.clientWidth, el.clientHeight) * 0.36
  const z = Math.log2((78271.5 * Math.cos((lat * Math.PI) / 180) * px) / (near.km * 1000))
  return Math.max(2.6, Math.min(base, z))
}

const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** The sprite on the map: 104 px wide at full size, smaller when the map is zoomed far out or on a phone. */
const MARKER_W = 104
function markerScale(map: MlMap, mode: TransportId, following: boolean): number {
  const top = map.getContainer().clientWidth < 520 ? 0.8 : 1
  const z = map.getZoom(), ref = FOLLOW_ZOOM[mode]
  const k = following ? 1 : Math.max(0, Math.min(1, (z - (ref - 4)) / 3.2))
  const closer = Math.max(0, Math.min(1, (z - ref) / 1.5))
  return Math.round(top * (0.6 + 0.4 * k + 0.12 * closer) * 100) / 100
}

/** What the courier leaves behind for a moment: wake at sea, dust on the road, a thin streak in the air. */
const TRAIL_PX = 110
const TRAIL_RGB: Record<'land' | 'sea' | 'air', string> = { land: '150,112,62', sea: '252,250,240', air: '70,52,36' }
const trailGradient = (medium: 'land' | 'sea' | 'air'): ExpressionSpecification => [
  'interpolate', ['linear'], ['line-progress'],
  0, `rgba(${TRAIL_RGB[medium]},0)`, 0.6, `rgba(${TRAIL_RGB[medium]},${medium === 'sea' ? 0.5 : 0.28})`, 1, `rgba(${TRAIL_RGB[medium]},${medium === 'sea' ? 0.95 : 0.6})`,
]
function trailCoords(journey: Journey, km: number, map: MlMap): number[][] {
  const head = pointAtKm(journey, km)
  const kmPerPx = (78271.517 * Math.cos((head.lat * Math.PI) / 180)) / Math.pow(2, map.getZoom()) / 1000
  const tail = Math.min(km, kmPerPx * TRAIL_PX)
  if (tail <= 0) return []
  const out: number[][] = []
  const N = 16
  for (let i = 0; i <= N; i++) {
    const p = i === N ? head : pointAtKm(journey, km - tail + (tail * i) / N)
    out.push([p.lon, p.lat])
  }
  return out
}

function routeBounds(j: Journey, from: User, to: User): LngLatBounds {
  const b = new LngLatBounds()
  let any = false
  for (const l of j.legs) for (const c of l.coords) { b.extend(c as LngLatLike); any = true }
  if (!any) { b.extend([from.place.lon, from.place.lat]); b.extend([to.place.lon, to.place.lat]) }
  return b
}

function dotImage(kind: string): ImageData | null {
  const s = 28
  const cv = document.createElement('canvas')
  cv.width = cv.height = s
  const g = cv.getContext('2d')
  if (!g) return null
  const c = s / 2
  g.strokeStyle = MAP_COLORS.ink
  g.fillStyle = MAP_COLORS.paper
  if (kind === 'lj-capital') {
    g.lineWidth = 2.2
    g.beginPath(); g.arc(c, c, 8.5, 0, 7); g.fill(); g.stroke()
    g.fillStyle = MAP_COLORS.wax
    g.beginPath(); g.arc(c, c, 3.8, 0, 7); g.fill()
  } else if (kind === 'lj-dot') {
    g.lineWidth = 2.2
    g.beginPath(); g.arc(c, c, 6, 0, 7); g.fill(); g.stroke()
    g.fillStyle = MAP_COLORS.ink
    g.beginPath(); g.arc(c, c, 2, 0, 7); g.fill()
  } else {
    g.lineWidth = 2
    g.beginPath(); g.arc(c, c, 4, 0, 7); g.fill(); g.stroke()
  }
  return g.getImageData(0, 0, s, s)
}

function FullTracker({ letter, from, to }: JourneyTrackerProps) {
  const t = useT()
  const lang = useLang()
  const nowMs = useNow(1000)
  const journey = letter.journey

  const arrived = nowMs >= letter.arrivesAt
  const elapsed = nowMs - letter.sentAt
  const pos = useMemo(() => positionAt(journey, arrived ? journey.totalMs : elapsed), [journey, arrived, elapsed])
  const targetKm = arrived ? journey.totalKm : pos.kmDone

  const mapEl = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MlMap | null>(null)
  const markerRef = useRef<Marker | null>(null)
  const readyRef = useRef(false)
  const shownKm = useRef(targetKm)
  const targetRef = useRef(targetKm)
  useEffect(() => { targetRef.current = targetKm }, [targetKm])
  const animRef = useRef(0)
  const glideRef = useRef<{ to: number } | null>(null)
  const followRef = useRef(false)
  const userZoomRef = useRef(false)
  const [view, setView] = useState<View>('intro')
  const viewRef = useRef<View>('intro')
  const [markerEl, setMarkerEl] = useState<HTMLElement | null>(null)
  const [shown, setShown] = useState({ leg: pos.legIndex, west: pos.bearing > 180 })
  const [failed, setFailed] = useState(false)
  const holderRef = useRef<HTMLElement | null>(null)
  const trailMedium = useRef('')
  const onScreen = useRef(true)

  const bounds = useMemo(() => routeBounds(journey, from, to), [journey, from, to])

  /** Draws the letter (marker, inked line, camera) at a distance from the start. */
  const apply = useCallback((km: number, camera: boolean, gliding = false) => {
    const map = mapRef.current
    shownKm.current = km
    if (!map) return
    const p = pointAtKm(journey, km)
    markerRef.current?.setLngLat([p.lon, p.lat])
    if (readyRef.current) {
      const src = map.getSource('lj-done') as GeoJSONSource | undefined
      src?.setData({
        type: 'FeatureCollection',
        features: travelledCoords(journey, km).map(c => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } })),
      })
    }
    const legMode = journey.legs[p.legIndex]?.mode ?? 'foot'
    if (readyRef.current) {
      const trail = map.getSource('lj-trail') as GeoJSONSource | undefined
      if (trail) {
        const medium = TRANSPORTS[legMode].medium
        if (trailMedium.current !== medium && map.getLayer('lj-trail-line')) {
          trailMedium.current = medium
          map.setPaintProperty('lj-trail-line', 'line-gradient', trailGradient(medium))
          map.setPaintProperty('lj-trail-line', 'line-width', medium === 'sea' ? 15 : medium === 'air' ? 5 : 11)
        }
        const c = km >= journey.totalKm ? [] : trailCoords(journey, km, map)
        trail.setData({ type: 'FeatureCollection', features: c.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } }] : [] })
      }
    }
    holderRef.current?.style.setProperty('--lj-ms', String(markerScale(map, legMode, followRef.current)))
    const west = p.bearing > 180
    setShown(s => (s.leg === p.legIndex && s.west === west ? s : { leg: p.legIndex, west }))
    if (camera && followRef.current && !map.isMoving()) {
      const want = followZoom(map, legMode, p.lon, p.lat)
      // drift the zoom as coasts approach or recede, unless the reader chose a zoom
      if (!gliding && !userZoomRef.current && Math.abs(want - map.getZoom()) > 0.7) map.easeTo({ center: [p.lon, p.lat], zoom: want, duration: 2600 })
      else map.jumpTo({ center: [p.lon, p.lat] })
    }
  }, [journey])

  // ── create the map ────────────────────────────────────────────────────────
  useEffect(() => {
    const el = mapEl.current
    if (!el) return
    ensureWorker()
    let map: MlMap
    const small = el.clientWidth < 520
    const pad = small ? { top: 78, bottom: 36, left: 34, right: 34 } : { top: 110, bottom: 60, left: 70, right: 70 }
    try {
      map = new MlMap({
        container: el,
        style: vintageStyle(lang),
        bounds,
        fitBoundsOptions: { padding: pad, maxZoom: 11 },
        attributionControl: { compact: true },
        maxPitch: 0,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        renderWorldCopies: true,
        fadeDuration: 250,
      })
    } catch {
      setFailed(true)
      return
    }
    mapRef.current = map
    map.touchZoomRotate.disableRotation()
    map.keyboard.disableRotation()

    map.setMissingStyleImageResolver(id => {
      if (!id.startsWith('lj-') || map.hasImage(id)) return
      const img = dotImage(id)
      if (img) map.addImage(id, img, { pixelRatio: 2 })
    })

    const holder = document.createElement('div')
    holder.className = 'lj-marker-holder'
    const p0 = pointAtKm(journey, shownKm.current)
    markerRef.current = new Marker({ element: holder, anchor: 'center' }).setLngLat([p0.lon, p0.lat]).addTo(map)
    holderRef.current = holder
    setMarkerEl(holder)
    // the sprite grows as the map closes in, and the trail keeps its length on screen
    map.on('zoom', () => {
      const p = pointAtKm(journey, shownKm.current)
      const mode = journey.legs[p.legIndex]?.mode ?? 'foot'
      holder.style.setProperty('--lj-ms', String(markerScale(map, mode, followRef.current)))
      if (!readyRef.current || shownKm.current >= journey.totalKm) return
      const c = trailCoords(journey, shownKm.current, map)
      ;(map.getSource('lj-trail') as GeoJSONSource | undefined)?.setData({ type: 'FeatureCollection', features: c.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } }] : [] })
    })
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { onScreen.current = es[es.length - 1].isIntersecting }) : null
    io?.observe(el)

    let introTimer = 0
    let antsTimer = 0
    const stopFollow = () => { followRef.current = false; viewRef.current = 'free'; setView('free') }
    map.on('dragstart', stopFollow)
    map.on('zoomstart', e => { if ((e as { originalEvent?: unknown }).originalEvent) userZoomRef.current = true })

    map.on('load', () => {
      const legFeatures = journey.legs.map((l, i) => ({
        type: 'Feature' as const,
        properties: { i, medium: TRANSPORTS[l.mode].medium },
        geometry: { type: 'LineString' as const, coordinates: l.coords },
      }))
      const stops: { type: 'Feature'; properties: Record<string, unknown>; geometry: { type: 'Point'; coordinates: number[] } }[] = []
      journey.legs.forEach((l, i) => {
        if (i === 0) stops.push({ type: 'Feature', properties: { kind: 'origin', name: l.from.name }, geometry: { type: 'Point', coordinates: l.coords[0] } })
        else stops.push({ type: 'Feature', properties: { kind: 'transfer', name: l.from.name }, geometry: { type: 'Point', coordinates: l.coords[0] } })
        if (i === journey.legs.length - 1) stops.push({ type: 'Feature', properties: { kind: 'destination', name: l.to.name }, geometry: { type: 'Point', coordinates: l.coords[l.coords.length - 1] } })
      })
      map.addSource('lj-route', { type: 'geojson', data: { type: 'FeatureCollection', features: legFeatures } })
      map.addSource('lj-done', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
      map.addSource('lj-stops', { type: 'geojson', data: { type: 'FeatureCollection', features: stops } })
      map.addSource('lj-trail', { type: 'geojson', lineMetrics: true, data: { type: 'FeatureCollection', features: [] } })

      const round = { 'line-cap': 'round' as const, 'line-join': 'round' as const }
      map.addLayer({ id: 'lj-route-halo', type: 'line', source: 'lj-route', layout: round, paint: { 'line-color': '#f6ecd4', 'line-width': 6, 'line-opacity': 0.55, 'line-blur': 2 } })
      map.addLayer({ id: 'lj-route-land', type: 'line', source: 'lj-route', filter: ['==', ['get', 'medium'], 'land'], layout: round, paint: { 'line-color': MAP_COLORS.ink, 'line-width': 2, 'line-opacity': 0.6, 'line-dasharray': [0.1, 2.2] } })
      map.addLayer({ id: 'lj-route-sea', type: 'line', source: 'lj-route', filter: ['==', ['get', 'medium'], 'sea'], layout: { 'line-join': 'round' }, paint: { 'line-color': MAP_COLORS.ink, 'line-width': 1.4, 'line-opacity': 0.6, 'line-dasharray': [4, 3] } })
      map.addLayer({ id: 'lj-route-air', type: 'line', source: 'lj-route', filter: ['==', ['get', 'medium'], 'air'], layout: round, paint: { 'line-color': MAP_COLORS.ink, 'line-width': 1.6, 'line-opacity': 0.55, 'line-dasharray': [0.1, 3.4] } })
      map.addLayer({ id: 'lj-route-ants', type: 'line', source: 'lj-route', layout: { 'line-join': 'round' }, paint: { 'line-color': MAP_COLORS.wax, 'line-width': 2.2, 'line-opacity': 0.42, 'line-dasharray': ANTS[0] } })
      map.addLayer({ id: 'lj-done-halo', type: 'line', source: 'lj-done', layout: round, paint: { 'line-color': '#f6ecd4', 'line-width': 6.5, 'line-opacity': 0.8, 'line-blur': 1 } })
      map.addLayer({ id: 'lj-trail-line', type: 'line', source: 'lj-trail', layout: round, paint: { 'line-width': 11, 'line-blur': 2.5, 'line-gradient': trailGradient('land') } })
      map.addLayer({ id: 'lj-done-line', type: 'line', source: 'lj-done', layout: round, paint: { 'line-color': MAP_COLORS.wax, 'line-width': ['interpolate', ['linear'], ['zoom'], 2, 2.4, 10, 3.4] } })
      map.addLayer({
        id: 'lj-stops-ring', type: 'circle', source: 'lj-stops',
        paint: {
          'circle-radius': ['match', ['get', 'kind'], 'transfer', 4.2, 6.5],
          'circle-color': ['match', ['get', 'kind'], 'destination', MAP_COLORS.wax, 'origin', MAP_COLORS.ink, '#f6ecd4'],
          'circle-stroke-color': ['match', ['get', 'kind'], 'transfer', MAP_COLORS.ink, '#f6ecd4'],
          'circle-stroke-width': ['match', ['get', 'kind'], 'transfer', 1.6, 2.2],
        },
      })
      map.addLayer({
        id: 'lj-stops-pip', type: 'circle', source: 'lj-stops', filter: ['!=', ['get', 'kind'], 'transfer'],
        paint: { 'circle-radius': 1.8, 'circle-color': '#f6ecd4' },
      })
      map.addLayer({
        id: 'lj-stops-label', type: 'symbol', source: 'lj-stops',
        layout: {
          'text-field': ['get', 'name'], 'text-font': ['Noto Sans Bold'],
          'text-size': ['match', ['get', 'kind'], 'transfer', 13, 17],
          'text-letter-spacing': 0.06,
          'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 0.9,
          'symbol-sort-key': ['match', ['get', 'kind'], 'transfer', 2, 1],
          'text-optional': false,
        },
        paint: {
          'text-color': ['match', ['get', 'kind'], 'destination', MAP_COLORS.wax, MAP_COLORS.ink],
          'text-halo-color': 'rgba(246,236,212,0.95)', 'text-halo-width': 2, 'text-halo-blur': 0.5,
        },
      })
      readyRef.current = true
      apply(shownKm.current, false)
      // on a phone the open attribution would cover half the map: start it folded (the "i" unfolds it)
      if (small) el.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show')

      // the cinematic opening: the whole route first, then down to the letter
      introTimer = window.setTimeout(() => {
        if (viewRef.current !== 'intro') return
        const km = targetRef.current
        const p = pointAtKm(journey, km)
        const mode = journey.legs[p.legIndex]?.mode ?? letter.transport
        followRef.current = true
        viewRef.current = 'follow'
        setView('follow')
        const zoom = Math.max(map.getZoom(), followZoom(map, mode, p.lon, p.lat))
        if (reducedMotion()) map.jumpTo({ center: [p.lon, p.lat], zoom })
        else map.flyTo({ center: [p.lon, p.lat], zoom, duration: 5200, curve: 1.3, essential: true })
      }, 1700)

      if (!reducedMotion()) {
        let step = 0
        antsTimer = window.setInterval(() => {
          if (document.hidden || !onScreen.current || !map.getLayer('lj-route-ants')) return
          step = (step + 1) % ANTS.length
          map.setPaintProperty('lj-route-ants', 'line-dasharray', ANTS[step])
        }, 90)
      }
    })

    // keep following once a flight ends
    map.on('moveend', () => {
      if (followRef.current) {
        const p = pointAtKm(journey, shownKm.current)
        const c = map.getCenter()
        if (Math.abs(c.lng - p.lon) > 1e-4 || Math.abs(c.lat - p.lat) > 1e-4) map.jumpTo({ center: [p.lon, p.lat] })
      }
    })

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => map.resize()) : null
    ro?.observe(el)

    return () => {
      clearTimeout(introTimer)
      clearInterval(antsTimer)
      cancelAnimationFrame(animRef.current)
      glideRef.current = null
      ro?.disconnect()
      io?.disconnect()
      holderRef.current = null
      trailMedium.current = ''
      readyRef.current = false
      markerRef.current?.remove()
      markerRef.current = null
      mapRef.current = null
      setMarkerEl(null)
      map.remove()
    }
    // the map is rebuilt only for another letter or language
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letter.id, journey, lang])

  // ── move the letter: every second, or gliding along the route after a jump of the clock ──
  useEffect(() => {
    const mode = journey.legs[pos.legIndex]?.mode ?? letter.transport
    const perSecond = TRANSPORTS[mode].kmPerDay / 86400
    const glide = glideRef.current
    // a glide is under way: let it finish, towards wherever the letter now is
    if (glide) { glide.to = targetKm; return }
    const fromKm = shownKm.current
    if (Math.abs(targetKm - fromKm) <= perSecond * 4 + 0.02 || reducedMotion() || !mapRef.current) { apply(targetKm, true); return }
    const state = { to: targetKm }
    glideRef.current = state
    const t0 = performance.now()
    const D = 2000
    const tick = (ts: number) => {
      const f = Math.min(1, Math.max(0, (ts - t0) / D))
      const e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2
      if (f >= 1) glideRef.current = null
      apply(fromKm + (state.to - fromKm) * e, true, f < 1)
      if (f < 1) animRef.current = requestAnimationFrame(tick)
    }
    animRef.current = requestAnimationFrame(tick)
  }, [targetKm, apply, journey, letter.transport, pos.legIndex])

  // hide the marching dashes once delivered
  useEffect(() => {
    const map = mapRef.current
    if (map && readyRef.current && map.getLayer('lj-route-ants')) map.setLayoutProperty('lj-route-ants', 'visibility', arrived ? 'none' : 'visible')
  }, [arrived, markerEl])

  const go = (v: View) => {
    const map = mapRef.current
    if (!map) return
    setView(v)
    viewRef.current = v
    followRef.current = v === 'follow'
    userZoomRef.current = false
    const quick = reducedMotion()
    if (v === 'whole') {
      const small = map.getContainer().clientWidth < 520
      map.fitBounds(bounds, { padding: small ? { top: 78, bottom: 36, left: 34, right: 34 } : { top: 110, bottom: 60, left: 70, right: 70 }, maxZoom: 11, duration: quick ? 0 : 2200 })
    } else if (v === 'follow') {
      const p = pointAtKm(journey, shownKm.current)
      const mode = journey.legs[p.legIndex]?.mode ?? letter.transport
      map.flyTo({ center: [p.lon, p.lat], zoom: followZoom(map, mode, p.lon, p.lat), duration: quick ? 0 : 2600, essential: true })
    } else if (v === 'origin' || v === 'destination') {
      const first = journey.legs[0], last = journey.legs[journey.legs.length - 1]
      const c = v === 'origin'
        ? (first?.coords[0] ?? [from.place.lon, from.place.lat])
        : (last?.coords[last.coords.length - 1] ?? [to.place.lon, to.place.lat])
      map.flyTo({ center: c as LngLatLike, zoom: 11, duration: quick ? 0 : 3200, essential: true })
    }
  }

  // ── what the waybill says ─────────────────────────────────────────────────
  const legIdx = Math.min(pos.legIndex, Math.max(0, journey.legs.length - 1))
  const leg = journey.legs[legIdx]
  const mode: TransportId = leg?.mode ?? letter.transport
  const info = TRANSPORTS[mode]
  const sun = sunAt(nowMs, pos.lon, pos.lat)
  const night = Math.max(0, Math.min(1, (4 - sun.elevation) / 12))
  const phase = sun.elevation > 6 ? 'day' : sun.elevation < -6 ? 'night' : sun.solarHour < 12 ? 'dawn' : 'dusk'
  const solar = `${String(Math.floor(sun.solarHour)).padStart(2, '0')}:${String(Math.floor((sun.solarHour % 1) * 60)).padStart(2, '0')}`
  // quantised so the lookup runs only when the letter has moved appreciably
  const qLon = Math.round(pos.lon * 50) / 50, qLat = Math.round(pos.lat * 50) / 50
  const near = useMemo(() => nearestCity(qLon, qLat), [qLon, qLat])
  let whereabouts = ''
  if (near) {
    const place = cityName(near.city)
    const km = fmtKm(near.km)
    if (arrived) whereabouts = t('journey.waybill.arrivedAt', { place: to.place.name })
    else if (near.km < 12) whereabouts = t('journey.waybill.nearCity', { place })
    else if (info.medium === 'sea' && near.km > 120) whereabouts = t('journey.waybill.atSea', { km, place })
    else if (info.medium === 'air' && near.km > 120) whereabouts = t('journey.waybill.inAir', { km, place })
    else whereabouts = t('journey.waybill.nearCityKm', { km, place })
  }
  const cd = splitCountdown(letter.arrivesAt - nowMs)
  const pct = Math.round(pos.progress * 1000) / 10
  const shownMode = journey.legs[Math.min(shown.leg, journey.legs.length - 1)]?.mode ?? letter.transport
  const chosen = TRANSPORTS[letter.transport]
  const ChosenIcon = chosen.icon
  const notStarted = elapsed < 0

  return (
    <div className="lj-root">
      <div className={'lj-tracker' + (arrived ? ' lj-arrived' : '')}>
        <div className="lj-mapcol">
          <div className="lj-mapwrap" data-phase={phase}>
            {failed ? (
              <div className="lj-mapfallback">
                <CompactTracker letter={letter} from={from} to={to} every={1000} />
                <p>{t('journey.map.unsupported')}</p>
              </div>
            ) : (
              <div ref={mapEl} className="lj-map" role="application" aria-label={t('journey.map.label')} />
            )}
            <div className="lj-night" style={{ opacity: night * 0.2 }} aria-hidden="true" />
            <div className="lj-grain" aria-hidden="true" />
            <div className="lj-vignette" aria-hidden="true" />
            <div className="lj-frame" aria-hidden="true" />

            <div className="lj-cartouche">
              <span className="lj-cartouche-kicker">{t('journey.cartouche.kicker')}</span>
              <span className="lj-cartouche-title">
                {from.place.name} <i>{t('journey.cartouche.to')}</i> {to.place.name}
              </span>
              <span className="lj-cartouche-sub"><ChosenIcon size={15} /> {t(chosen.nameKey)}</span>
            </div>

            <CompassRose />

            <div className="lj-sky" title={t('journey.map.solar')}>
              {phase === 'night' || (phase !== 'day' && night > 0.5) ? <MoonGlyph /> : <SunGlyph low={phase !== 'day'} />}
              <span className="lj-sky-time">{solar}</span>
              <span className="lj-sky-label">{t(`journey.map.${phase}`)} · {t('journey.map.solar')}</span>
            </div>
          </div>

          <div className="lj-controls" role="group" aria-label={t('journey.map.label')}>
            <button type="button" className={view === 'whole' ? 'is-on' : ''} onClick={() => go('whole')} disabled={failed}>{t('journey.map.whole')}</button>
            <button type="button" className={view === 'follow' ? 'is-on' : ''} onClick={() => go('follow')} disabled={failed}>{t('journey.map.follow')}</button>
            <button type="button" className={view === 'origin' ? 'is-on' : ''} onClick={() => go('origin')} disabled={failed}>{t('journey.map.origin')}</button>
            <button type="button" className={view === 'destination' ? 'is-on' : ''} onClick={() => go('destination')} disabled={failed}>{t('journey.map.destination')}</button>
          </div>
        </div>

        <aside className="lj-waybill">
          <header className="lj-wb-head">
            <span className="lj-wb-title">{t('journey.waybill.title')}</span>
            <span className="lj-wb-no">{t('journey.waybill.no', { id: letter.id.replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase() || '1' })}</span>
          </header>

          <dl className="lj-wb-parties">
            <div><dt>{t('journey.waybill.from')}</dt><dd><b>{from.name}</b><span>{from.place.name}</span></dd></div>
            <div><dt>{t('journey.waybill.to')}</dt><dd><b>{to.name}</b><span>{to.place.name}</span></dd></div>
            <div className="lj-wb-wide"><dt>{t('journey.waybill.posted')}</dt><dd><span>{fmtDateTime(letter.sentAt)}</span></dd></div>
          </dl>

          <section className="lj-wb-progress" aria-label={t('journey.waybill.progress')}>
            <div className="lj-wb-row">
              <span className="lj-wb-label">{t('journey.waybill.progress')}</span>
              <span className="lj-wb-value">{t('journey.waybill.of', { done: fmtKm(pos.kmDone), total: fmtKm(journey.totalKm) })}</span>
            </div>
            <div className="lj-ruler" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
              <div className="lj-ruler-fill" style={{ width: `${pct}%` }} />
              <div className="lj-ruler-ticks" />
              <div className="lj-ruler-pointer" style={{ left: `${pct}%` }} />
            </div>
            <div className="lj-ruler-scale" aria-hidden="true">
              {[0, 0.25, 0.5, 0.75, 1].map(f => <span key={f}>{fmtKm(Math.round(journey.totalKm * f))}</span>)}
            </div>
          </section>

          {arrived ? (
            <section className="lj-wb-delivered">
              <div className="lj-postmark" role="img" aria-label={t('journey.waybill.delivered')}>
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <defs><path id={`lj-arc-${letter.id}`} d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" /></defs>
                  <circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="51" className="thin" /><circle cx="60" cy="60" r="30" className="thin" />
                  <text className="ring"><textPath href={`#lj-arc-${letter.id}`} startOffset="0">{`${to.place.name.toUpperCase()} ✶ ${t('journey.waybill.delivered').toUpperCase()} ✶ `}</textPath></text>
                  <text x="60" y="49" textAnchor="middle" className="date">{new Intl.DateTimeFormat(lang, { day: '2-digit', month: 'short' }).format(letter.arrivesAt).toUpperCase()}</text>
                  <text x="60" y="88" textAnchor="middle" className="year">{new Date(letter.arrivesAt).getFullYear()}</text>
                </svg>
                <span className="lj-postmark-word">{t('journey.waybill.delivered')}</span>
              </div>
              <p className="lj-wb-deliveredon">{t('journey.waybill.deliveredOn', { date: fmtDateTime(letter.arrivesAt) })}</p>
            </section>
          ) : (
            <>
              <section className="lj-wb-now">
                <span className="lj-wb-label">{t('journey.waybill.now')}</span>
                <p className="lj-wb-leg">
                  <span className="lj-wb-legicon"><info.icon size={26} /></span>
                  {notStarted ? t('journey.waybill.waiting') : leg ? t(`journey.leg.${mode}`, { from: leg.from.name, to: leg.to.name }) : ''}
                </p>
                <dl className="lj-wb-facts">
                  <div><dt>{t('journey.waybill.speed')}</dt><dd>{t('journey.waybill.speedValue', { kmh: (info.kmPerDay / 24).toLocaleString(lang, { maximumFractionDigits: 1 }) })} <small>({t('journey.waybill.speedDay', { km: fmtKm(info.kmPerDay) })})</small></dd></div>
                  <div><dt>{t('journey.waybill.near')}</dt><dd>{whereabouts}</dd></div>
                </dl>
              </section>

              <section className="lj-wb-countdown" aria-label={t('journey.waybill.remaining')}>
                <span className="lj-wb-label">{t('journey.waybill.remaining')}</span>
                <div className="lj-count" role="timer">
                  <span><b>{cd.d}</b><i>{t('journey.waybill.d')}</i></span>
                  <span><b>{String(cd.h).padStart(2, '0')}</b><i>{t('journey.waybill.h')}</i></span>
                  <span><b>{String(cd.m).padStart(2, '0')}</b><i>{t('journey.waybill.m')}</i></span>
                  <span><b>{String(cd.s).padStart(2, '0')}</b><i>{t('journey.waybill.s')}</i></span>
                </div>
                <p className="lj-wb-eta"><span className="lj-wb-label">{t('journey.waybill.eta')}</span> {fmtDateTime(letter.arrivesAt)}</p>
              </section>
            </>
          )}

          <section className="lj-wb-legs">
            <span className="lj-wb-label">{t('journey.waybill.legs')}</span>
            <ol>
              {journey.legs.map((l, i) => {
                const state = arrived || i < pos.legIndex ? 'done' : i === pos.legIndex && !notStarted ? 'now' : 'todo'
                const LegIcon = TRANSPORTS[l.mode].icon
                return (
                  <li key={i} className={`is-${state}`}>
                    <span className="lj-tick" aria-label={state === 'done' ? t('journey.waybill.legDone') : state === 'now' ? t('journey.waybill.legNow') : undefined}>
                      {state === 'done' ? '✓' : ''}
                    </span>
                    <span className="lj-leg-icon"><LegIcon size={15} /></span>
                    <span className="lj-leg-text">{t(`journey.leg.${l.mode}`, { from: l.from.name, to: l.to.name })}</span>
                    <span className="lj-leg-km">{fmtKm(l.distanceKm)} km</span>
                  </li>
                )
              })}
            </ol>
          </section>
        </aside>
      </div>

      {markerEl && createPortal(
        <LetterMarker mode={shownMode} west={shown.west} resting={arrived || notStarted} night={night > 0.6} />,
        markerEl,
      )}
    </div>
  )
}

/** The courier on the map: an animated engraving standing on the letter's true position (the wax pin). */
function LetterMarker({ mode, west, resting, night }: { mode: TransportId; west: boolean; resting: boolean; night: boolean }) {
  const medium = TRANSPORTS[mode].medium
  const anchor = SPRITE_ANCHOR[mode]
  const box = useRef<HTMLDivElement>(null)
  const k = MARKER_W / SPRITE_W
  // nothing moves while the marker is off screen or the tab is hidden
  useEffect(() => {
    const el = box.current
    if (!el) return
    let seen = true
    const update = () => el.classList.toggle('ljs-paused', !seen || document.hidden)
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; update() }) : null
    io?.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => { io?.disconnect(); document.removeEventListener('visibilitychange', update) }
  }, [])
  return (
    <div className={`lj-letter lj-m-${mode} lj-med-${medium}${resting ? ' lj-rest' : ''}${night ? ' lj-lantern' : ''}`}>
      <span className="lj-letter-pulse" />
      <div className="lj-letter-scale">
        <span className="lj-letter-shadow" />
        <div ref={box} className="lj-letter-body"
          style={{ width: MARKER_W, height: SPRITE_H * k, left: -anchor.x * k, top: -anchor.y * k, transform: `scaleX(${west ? -1 : 1})` }}>
          <span className="lj-letter-halo" />
          <div className="lj-letter-lift">
            <CourierSprite key={mode} mode={mode} motion={resting ? 'resting' : 'moving'} size={SPRITE_H * k} />
          </div>
        </div>
      </div>
      <span className="lj-letter-pin" />
    </div>
  )
}

function CompassRose() {
  const pts = (r1: number, r2: number, n: number, off = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i * 360) / n + off) * (Math.PI / 180)
      const b = a + Math.PI / n, c = a - Math.PI / n
      return `M0 0L${(Math.sin(c) * r2).toFixed(2)} ${(-Math.cos(c) * r2).toFixed(2)}L${(Math.sin(a) * r1).toFixed(2)} ${(-Math.cos(a) * r1).toFixed(2)}Z M0 0L${(Math.sin(b) * r2).toFixed(2)} ${(-Math.cos(b) * r2).toFixed(2)}L${(Math.sin(a) * r1).toFixed(2)} ${(-Math.cos(a) * r1).toFixed(2)}Z`
    })
  const main = pts(34, 7, 4), minor = pts(22, 6, 4, 45)
  return (
    <svg className="lj-compass" viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="38" className="ring" /><circle r="30" className="ring thin" />
      {Array.from({ length: 32 }, (_, i) => <path key={i} className="tickmark" d="M0 -38V-35" transform={`rotate(${i * 11.25})`} />)}
      {minor.map((d, i) => <g key={'m' + i}><path d={d.split(' M')[0]} className="dark" /><path d={'M' + d.split(' M')[1]} className="light" /></g>)}
      {main.map((d, i) => <g key={i}><path d={d.split(' M')[0]} className="light" /><path d={'M' + d.split(' M')[1]} className="dark" /></g>)}
      <circle r="2.2" className="hub" />
      <text y="-40.5" textAnchor="middle">N</text>
    </svg>
  )
}

function SunGlyph({ low }: { low: boolean }) {
  return (
    <svg className={'lj-sky-glyph' + (low ? ' low' : '')} viewBox="-12 -12 24 24" aria-hidden="true">
      <circle r="4.6" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 2 ? 'M0 -6.6V-9' : 'M0 -6.6V-11'} transform={`rotate(${i * 30})`} />)}
    </svg>
  )
}
function MoonGlyph() {
  return (
    <svg className="lj-sky-glyph moon" viewBox="-12 -12 24 24" aria-hidden="true">
      <path d="M3 -9.500a9.500 9.500 0 1 0 6 16.500a8 8 0 1 1 -6 -16.500z" />
      <path className="star" d="M7 -6l.6 1.600 1.600.6-1.600.6-.6 1.600-.6-1.600-1.600-.6 1.600-.6z" />
    </svg>
  )
}
