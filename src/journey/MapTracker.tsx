// The centerpiece: a live antique map on which a letter crawls towards its reader.
// Loaded on demand (MapLibre is about 1 MB): see JourneyTracker.tsx.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Map as MlMap, Marker, LngLatBounds, setWorkerUrl, type ExpressionSpecification, type GeoJSONSource, type LngLatLike } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import './journey.css'
import type { Journey, TransportId, User } from '../types'
import { CompactTracker } from './CompactTracker'
import { useNow } from '../lib/clock'
import { useLang, useT } from '../lib/i18n'
import { cityName, nearestCity } from './cities'
import { fmtDateTime, fmtKm } from './format'
import { sunAt } from './geo'
import { courierState, nominalArrival, pointAtKm, positionAt, travelledCoords } from './position'
import { CourierSprite, SPRITE_ANCHOR, SPRITE_H, SPRITE_W } from './sprites'
import { TRANSPORTS } from './transports'
import { MAP_COLORS, addStyleImage, buildingExtrusion, hazeSky, vintageStyle } from './vintageStyle'
import { CHASE, HAS_3D, angDiff, chaseZoom, chordBearing, metresPerPixel, min3dZoom } from './courier3d/pathing'
import type { CourierLayer } from './courier3d/layer'
import type { JourneyTrackerProps } from './JourneyTracker'
import './courier3dStrings'

let workerSet = false
function ensureWorker() {
  if (workerSet) return
  workerSet = true
  try { setWorkerUrl(new URL(workerUrl, window.location.href).href) } catch { /* default lookup */ }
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

/** The chase view: the top padding (a share of the map's height) that sets the courier low, in the lower third of the map. */
const CHASE_PAD = 0.36
/** the chase camera looks a little across the courier's path, for a slight three-quarter view of the figure from behind */
const CHASE_SKEW = 12
/** a phone-sized map: the Behind view stands a little further back there */
const isSmall = (map: MlMap) => map.getContainer().clientWidth < 520
const CAM_KEY = 'lontano.courierView'
function savedChase(): boolean {
  try { return localStorage.getItem(CAM_KEY) !== 'above' } catch { return true }
}
function saveChase(on: boolean) {
  try { localStorage.setItem(CAM_KEY, on ? 'chase' : 'above') } catch { /* private mode */ }
}
const smooth01 = (x: number) => { const f = Math.max(0, Math.min(1, x)); return f * f * (3 - 2 * f) }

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

export default function FullTracker({ letter, from, to, viewerId }: JourneyTrackerProps) {
  const t = useT()
  const lang = useLang()
  const nowMs = useNow(1000)
  const journey = letter.journey

  // the courier keeps its carrier's pace and slips off the map for the last stretch; the post decides the rest
  const st = courierState(letter, nowMs)
  const { arrived, hidden } = st
  const elapsed = nowMs - letter.sentAt
  const pos = useMemo(() => positionAt(journey, arrived ? journey.totalMs : elapsed), [journey, arrived, elapsed])
  const targetKm = st.km
  const hiddenRef = useRef(hidden)
  const arrivedRef = useRef(arrived)
  arrivedRef.current = arrived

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

  // ── the 3D courier: a custom layer drawn by three.js, fed every frame, and the camera that rides with it ──
  const layerRef = useRef<CourierLayer | null>(null)
  const [has3d, setHas3d] = useState(false)
  const [chase, setChase] = useState(savedChase)
  const chaseRef = useRef(chase)
  const use3dRef = useRef(false)
  const [, setUse3d] = useState(false)
  /** the shown distance, eased between the once-a-second updates so the figure never stutters */
  const kmAnim = useRef({ from: targetKm, to: targetKm, t0: 0, dur: 0 })
  const frameRef = useRef({ resting: false, night: 0 })
  const kickRef = useRef<() => void>(() => {})
  const camRef = useRef({ blend0: 0, last: 0, zoomOff: 0, userAt: 0, resume: false })
  const hazeRef = useRef<HTMLDivElement>(null)
  const kmNow = (ts: number) => {
    const a = kmAnim.current
    if (a.dur <= 0 || ts >= a.t0 + a.dur) return a.to
    return a.from + (a.to - a.from) * Math.max(0, (ts - a.t0) / a.dur)
  }

  const bounds = useMemo(() => routeBounds(journey, from, to), [journey, from, to])

  /** Draws the letter (marker, inked line, camera) at a distance from the start. */
  const apply = useCallback((km: number, camera: boolean, gliding = false) => {
    const map = mapRef.current
    shownKm.current = km
    const ts = performance.now()
    kmAnim.current = { from: kmNow(ts), to: km, t0: ts, dur: gliding || !layerRef.current ? 0 : 1050 }
    if (!map) return
    const p = pointAtKm(journey, km)
    if (!use3dRef.current) markerRef.current?.setLngLat([p.lon, p.lat])
    kickRef.current()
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
        const c = km >= journey.totalKm || hiddenRef.current ? [] : trailCoords(journey, km, map)
        trail.setData({ type: 'FeatureCollection', features: c.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } }] : [] })
      }
    }
    holderRef.current?.style.setProperty('--lj-ms', String(markerScale(map, legMode, followRef.current)))
    const west = p.bearing > 180
    setShown(s => (s.leg === p.legIndex && s.west === west ? s : { leg: p.legIndex, west }))
    if (camera && followRef.current && !map.isMoving() && !use3dRef.current) {
      const want = followZoom(map, legMode, p.lon, p.lat)
      // drift the zoom as coasts approach or recede, unless the reader chose a zoom
      if (!gliding && !userZoomRef.current && Math.abs(want - map.getZoom()) > 0.7) map.easeTo({ center: [p.lon, p.lat], zoom: want, duration: 2600 })
      else map.jumpTo({ center: [p.lon, p.lat] })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journey])

  /** Fly down to the letter: tilted behind a 3D courier, or straight above it. */
  const flyFollow = (map: MlMap, duration: number) => {
    const km = shownKm.current
    const p = pointAtKm(journey, km)
    const mode = journey.legs[p.legIndex]?.mode ?? letter.transport
    const cam = camRef.current
    cam.zoomOff = 0
    cam.blend0 = performance.now() + duration
    if (layerRef.current && !layerRef.current.failed && HAS_3D[mode] && !hiddenRef.current) {
      const c = chaseRef.current
      const h = map.getContainer().clientHeight
      const b = chordBearing(journey, km, Math.max(0.15, (metresPerPixel(CHASE[mode].zoom, p.lat) * 260) / 1000))
      const opts = { center: [p.lon, p.lat] as LngLatLike, zoom: chaseZoom(mode, c, isSmall(map)), pitch: c ? CHASE[mode].pitch : 0, bearing: c ? b + CHASE_SKEW : 0, padding: { top: c ? h * CHASE_PAD : 0, bottom: 0, left: 0, right: 0 } }
      if (duration <= 0) map.jumpTo(opts)
      else map.flyTo({ ...opts, duration, curve: 1.3, essential: true })
      kickRef.current()
      return
    }
    const zoom = Math.max(map.getZoom(), followZoom(map, mode, p.lon, p.lat))
    const flat = { pitch: 0, bearing: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 } }
    if (duration <= 0) map.jumpTo({ center: [p.lon, p.lat], zoom, ...flat })
    else map.flyTo({ center: [p.lon, p.lat], zoom, ...flat, duration, curve: 1.3, essential: true })
  }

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
        maxPitch: 85, // the flat views stay at pitch 0: tilting by hand is enabled only once the 3D couriers are in
        dragRotate: false,
        pitchWithRotate: true,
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
      if (addStyleImage(map, id)) return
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
    let trailZoom = -1
    map.on('zoom', () => {
      kick()
      const z = map.getZoom()
      if (Math.abs(z - trailZoom) < 0.04) return
      trailZoom = z
      const p = pointAtKm(journey, shownKm.current)
      const mode = journey.legs[p.legIndex]?.mode ?? 'foot'
      holder.style.setProperty('--lj-ms', String(markerScale(map, mode, followRef.current)))
      if (!readyRef.current || shownKm.current >= journey.totalKm || hiddenRef.current) return
      const c = trailCoords(journey, shownKm.current, map)
      ;(map.getSource('lj-trail') as GeoJSONSource | undefined)?.setData({ type: 'FeatureCollection', features: c.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: c } }] : [] })
    })
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(es => { onScreen.current = es[es.length - 1].isIntersecting; kick() }) : null
    io?.observe(el)

    // ── every frame while the 3D courier is on: its position, the pin, and the camera riding with it ──
    let raf = 0
    const setOn = (on: boolean) => {
      if (on === use3dRef.current) return
      use3dRef.current = on
      holder.classList.toggle('lj-3d', on)
      setUse3d(on)
    }
    const followCamera = (ts: number, km: number, p: { lon: number; lat: number }, mode: TransportId) => {
      const cam = camRef.current
      const dt = cam.last && ts - cam.last < 400 ? (ts - cam.last) / 1000 : 0.016
      cam.last = ts
      const k = (tau: number) => 1 - Math.exp(-dt / tau)
      const c = chaseRef.current
      const span = Math.max(0.15, (metresPerPixel(CHASE[mode].zoom, p.lat) * 260) / 1000)
      const b0 = map.getBearing(), p0 = map.getPitch(), z0 = map.getZoom()
      const bearing = b0 + angDiff(b0, c ? chordBearing(journey, km, span) + CHASE_SKEW : 0) * k(1.1)
      const pitch = p0 + ((c ? CHASE[mode].pitch : 0) - p0) * k(0.8)
      const zoom = z0 + (chaseZoom(mode, c, isSmall(map)) + cam.zoomOff - z0) * k(0.8)
      // after a flight, a toggle or a pause, slide onto the courier instead of snapping
      const blend = smooth01((ts - cam.blend0) / 1500)
      const cen = map.getCenter()
      const f = blend >= 1 ? 1 : Math.max(k(0.3), blend * blend)
      const lon = cen.lng + (p.lon - cen.lng) * f, lat = cen.lat + (p.lat - cen.lat) * f
      const h = map.getContainer().clientHeight
      map.jumpTo({ center: [lon, lat], bearing, pitch, zoom, padding: { top: c ? h * CHASE_PAD : 0, bottom: 0, left: 0, right: 0 } })
    }
    const tick = (ts: number) => {
      raf = 0
      const layer = layerRef.current
      if (!layer || layer.failed) { setOn(false); return }
      const km = kmNow(ts)
      const p = pointAtKm(journey, km)
      const mode = journey.legs[p.legIndex]?.mode ?? letter.transport
      const following = followRef.current
      // the figure when close, the engraved sprite when far: while following, the reader's own zoom decides
      const on = !hiddenRef.current && HAS_3D[mode] && Math.max(map.getZoom(), following ? chaseZoom(mode, chaseRef.current, isSmall(map)) + camRef.current.zoomOff : -1) >= min3dZoom(mode)
      if (on !== use3dRef.current) {
        setOn(on)
        if (on) camRef.current.blend0 = ts
        else {
          markerRef.current?.setLngLat([p.lon, p.lat])
          // a ship takes over: back to the flat chart at its usual distance
          if (following && (!HAS_3D[mode] || hiddenRef.current)) map.easeTo({ center: [p.lon, p.lat], zoom: followZoom(map, mode, p.lon, p.lat), pitch: 0, bearing: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: 1800 })
        }
      }
      layer.frame = { km, mode, resting: frameRef.current.resting, night: frameRef.current.night, show: on }
      if (!on) { map.triggerRepaint(); return }
      markerRef.current?.setLngLat([p.lon, p.lat])
      if (following && !map.isMoving()) followCamera(ts, km, p, mode)
      map.triggerRepaint()
      if (onScreen.current && !document.hidden) raf = requestAnimationFrame(tick)
    }
    const kick = () => { if (!raf && layerRef.current && !layerRef.current.failed) raf = requestAnimationFrame(tick) }
    kickRef.current = kick
    document.addEventListener('visibilitychange', kick)

    // a hand on the map pauses the following; after a few quiet seconds the camera comes back to the courier
    let resumeTimer = 0
    const resume = () => {
      resumeTimer = 0
      const cam = camRef.current
      if (!cam.resume || viewRef.current !== 'free' || !mapRef.current || hiddenRef.current) return
      if (map.isMoving() || performance.now() - cam.userAt < 5000) { resumeTimer = window.setTimeout(resume, 800); return }
      cam.resume = false
      cam.blend0 = performance.now()
      followRef.current = true
      viewRef.current = 'follow'
      setView('follow')
      kick()
    }
    const stopFollow = () => {
      const cam = camRef.current
      cam.userAt = performance.now()
      if (!followRef.current) return
      followRef.current = false; viewRef.current = 'free'; setView('free')
      if (use3dRef.current) {
        cam.resume = true
        clearTimeout(resumeTimer)
        resumeTimer = window.setTimeout(resume, 5000)
      }
    }
    const byHand = (e: unknown) => !!(e as { originalEvent?: unknown }).originalEvent
    map.on('dragstart', stopFollow)
    map.on('rotatestart', e => { if (byHand(e)) stopFollow() })
    map.on('pitchstart', e => { if (byHand(e)) stopFollow() })
    map.on('move', e => { if (byHand(e)) camRef.current.userAt = performance.now() })
    map.on('zoomstart', e => { if (byHand(e)) { userZoomRef.current = true; camRef.current.userAt = performance.now() } })
    map.on('zoomend', e => {
      if (!byHand(e)) return
      // the reader's own distance is kept while following (zooming out past the figure hands over to the sprite)
      const p = pointAtKm(journey, shownKm.current)
      const mode = journey.legs[p.legIndex]?.mode ?? letter.transport
      if (!HAS_3D[mode] || !(use3dRef.current || followRef.current)) return
      camRef.current.zoomOff = Math.max(-4, Math.min(2.5, map.getZoom() - chaseZoom(mode, chaseRef.current, isSmall(map))))
    })
    // a band of haze over the far distance, laid along the horizon while the map is tilted steeply (gone for the flat views)
    let hazeOn = -1
    const placeHaze = () => {
      const hz = hazeRef.current
      if (!hz) return
      const pitch = map.getPitch()
      const a = Math.round(smooth01((pitch - 50) / 18) * 100) / 100
      if (a !== hazeOn) { hazeOn = a; hz.style.opacity = String(a) }
      if (a <= 0) return
      const h = map.getContainer().clientHeight
      const pad = map.getPadding()
      const ccd = (0.5 * h) / Math.tan((map.getVerticalFieldOfView() * Math.PI) / 360)
      const rad = Math.PI / 180
      // where the land really ends (the courier is set low by the padding) ...
      const ground = (h + (pad.top ?? 0) - (pad.bottom ?? 0)) / 2 - ccd / Math.tan(pitch * rad)
      // ... and where MapLibre starts its sky, measured from the unpadded middle: the haze covers the seam between the two
      const sky = h / 2 - ccd * Math.min(Math.tan((90 - pitch) * rad) * 0.85, Math.tan((89.25 - pitch) * rad))
      hz.style.setProperty('--lj-sky', `${Math.round(Math.min(sky, ground))}px`)
      hz.style.setProperty('--lj-hz', `${Math.round(ground)}px`)
    }
    map.on('move', placeHaze)
    map.on('resize', placeHaze)

    let introTimer = 0
    let antsTimer = 0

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
      map.addLayer({ id: 'lj-route-ants', type: 'line', source: 'lj-route', layout: { 'line-join': 'round', visibility: arrivedRef.current ? 'none' : 'visible' }, paint: { 'line-color': MAP_COLORS.wax, 'line-width': 2.2, 'line-opacity': 0.42, 'line-dasharray': ANTS[0] } })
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
      try { map.setSky(hazeSky(frameRef.current.night)) } catch { /* the plain background will do */ }

      // the 3D couriers (three.js loads only now)
      {
        try {
          const firstLabel = map.getStyle().layers.find(l => l.type === 'symbol')?.id
          map.addLayer(buildingExtrusion(), firstLabel)
        } catch { /* flat buildings are fine */ }
        import('./courier3d/layer').then(m => {
          if (mapRef.current !== map) return
          const onFail = () => {
            setOn(false)
            setHas3d(false)
            const p = pointAtKm(journey, shownKm.current)
            markerRef.current?.setLngLat([p.lon, p.lat])
            if (followRef.current) map.easeTo({ pitch: 0, bearing: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: 800 })
          }
          const install = () => {
            const layer = new m.CourierLayer(journey, onFail)
            map.addLayer(layer)
            layerRef.current = layer
          }
          install()
          // MapLibre cannot bring a custom layer back after the GPU context was lost: a fresh one takes its place
          const reinstall = () => {
            const old = layerRef.current
            if (!old || old.failed || mapRef.current !== map) return
            if (!map.isStyleLoaded()) { setTimeout(reinstall, 250); return }
            try { if (map.getLayer(old.id)) map.removeLayer(old.id) } catch { /* already gone */ }
            install()
            kick()
          }
          map.on('webglcontextrestored', reinstall)
          map.setMaxPitch(85)
          map.keyboard.enableRotation()
          if (viewRef.current === 'follow') { map.dragRotate.enable(); map.touchZoomRotate.enableRotation(); map.touchPitch.enable() }
          setHas3d(true)
          kick()
        }).catch(e => console.warn('[lontano] 3D couriers not loaded', e))
      }
      // on a phone the open attribution would cover half the map: start it folded (the "i" unfolds it)
      if (small) el.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show')

      // the cinematic opening: the whole route first, then down to the letter
      introTimer = window.setTimeout(() => {
        if (viewRef.current !== 'intro') return
        // nothing to follow in the quiet last stretch: the whole route stays in view
        if (hiddenRef.current) { viewRef.current = 'whole'; setView('whole'); return }
        followRef.current = true
        viewRef.current = 'follow'
        setView('follow')
        if (layerRef.current) { map.dragRotate.enable(); map.touchZoomRotate.enableRotation(); map.touchPitch.enable() }
        flyFollow(map, reducedMotion() ? 0 : 5200)
      }, 1700)

      if (!reducedMotion()) {
        let step = 0
        antsTimer = window.setInterval(() => {
          // delivered: the dashes stand still (and the map stops repainting for them)
          if (arrivedRef.current || document.hidden || !onScreen.current || !map.getLayer('lj-route-ants')) return
          step = (step + 1) % ANTS.length
          map.setPaintProperty('lj-route-ants', 'line-dasharray', ANTS[step])
        }, 90)
      }
    })

    // keep following once a flight ends
    map.on('moveend', () => {
      if (followRef.current && !use3dRef.current) {
        const p = pointAtKm(journey, shownKm.current)
        const c = map.getCenter()
        if (Math.abs(c.lng - p.lon) > 1e-4 || Math.abs(c.lat - p.lat) > 1e-4) map.jumpTo({ center: [p.lon, p.lat] })
      }
    })

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => map.resize()) : null
    ro?.observe(el)

    // a rebuilt style loses the custom layer: put it back
    map.on('style.load', () => {
      const layer = layerRef.current
      if (layer && !layer.failed && !map.getLayer(layer.id)) map.addLayer(layer)
    })

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(resumeTimer)
      document.removeEventListener('visibilitychange', kick)
      kickRef.current = () => {}
      layerRef.current = null
      use3dRef.current = false
      setUse3d(false)
      setHas3d(false)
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

  // the courier slips off the map for the last stretch (and the 3D figure with it)
  useEffect(() => {
    hiddenRef.current = hidden
    holderRef.current?.classList.toggle('lj-gone', hidden)
    if (hidden) apply(shownKm.current, false)
    kickRef.current()
    if (hidden && followRef.current) go('whole')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, markerEl, apply])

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
    camRef.current.resume = false
    const quick = reducedMotion()
    // only the 3D chase may be turned and tilted; the flat antique views stay north-up (there is no compass to undo a stray pinch)
    const tilt = v === 'follow' && !!layerRef.current
    for (const h of [map.dragRotate, map.touchPitch]) { if (tilt) h.enable(); else h.disable() }
    if (tilt) map.touchZoomRotate.enableRotation(); else map.touchZoomRotate.disableRotation()
    if (v !== 'follow') map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 })
    if (v === 'whole') {
      const small = map.getContainer().clientWidth < 520
      map.fitBounds(bounds, { padding: small ? { top: 78, bottom: 36, left: 34, right: 34 } : { top: 110, bottom: 60, left: 70, right: 70 }, maxZoom: 11, pitch: 0, bearing: 0, duration: quick ? 0 : 2200 })
    } else if (v === 'follow') {
      flyFollow(map, quick ? 0 : 2600)
    } else if (v === 'origin' || v === 'destination') {
      const first = journey.legs[0], last = journey.legs[journey.legs.length - 1]
      const c = v === 'origin'
        ? (first?.coords[0] ?? [from.place.lon, from.place.lat])
        : (last?.coords[last.coords.length - 1] ?? [to.place.lon, to.place.lat])
      map.flyTo({ center: c as LngLatLike, zoom: 11, pitch: 0, bearing: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: quick ? 0 : 3200, essential: true })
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
  // where the letter was addressed to, even if the reader has moved town since
  const endName = journey.legs.at(-1)?.to?.name ?? to.place.name
  let whereabouts = ''
  if (near) {
    const place = cityName(near.city)
    const km = fmtKm(near.km)
    if (arrived) whereabouts = t('journey.waybill.arrivedAt', { place: endName })
    else if (near.km < 12) whereabouts = t('journey.waybill.nearCity', { place })
    else if (info.medium === 'sea' && near.km > 120) whereabouts = t('journey.waybill.atSea', { km, place })
    else if (info.medium === 'air' && near.km > 120) whereabouts = t('journey.waybill.inAir', { km, place })
    else whereabouts = t('journey.waybill.nearCityKm', { km, place })
  }
  const isSender = !!viewerId && viewerId === letter.fromId
  // the travel log: handed to the post, each change of carrier, today, and the next stop
  const day = (ms: number) => new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short' }).format(ms)
  const log: { key: string; head: string; text: string; cls?: string }[] = []
  {
    let at = letter.sentAt, startKm = 0
    journey.legs.forEach((g, i) => {
      // a change of carrier in the quiet last stretch stays unknown until the letter is in
      const seen = arrived || (at <= nowMs && startKm <= st.km)
      if (i === 0) log.push({ key: 'post', head: `${day(letter.sentAt)} · ${from.place.name}`, text: t('journey.log.handed') })
      if (seen) log.push({ key: 'leg' + i, head: i === 0 ? '' : `${day(at)} · ${g.from.name}`, text: t(`journey.log.board.${g.mode}`) })
      at += g.durationMs; startKm += g.distanceKm
    })
    // the first carrier joins the handing over, on one line
    if (log[1]?.head === '') { log[0].text += '. ' + log[1].text; log.splice(1, 1) }
    if (arrived) log.push({ key: 'end', head: `${day(letter.arrivesAt)} · ${endName}`, text: t('journey.log.arrived', { place: endName }), cls: 'end' })
    else if (elapsed >= 0) {
      if (hidden) log.push({ key: 'today', head: `${t('journey.log.today')} · ${t('journey.log.quiet')}`, text: t('journey.log.quietSub', { place: to.place.name }), cls: 'cur' })
      else {
        log.push({ key: 'today', head: `${t('journey.log.today')} · ${whereabouts}`, text: t('journey.log.soFar', { km: fmtKm(st.km) }), cls: 'cur' })
        const nx = journey.legs[legIdx + 1]
        log.push({
          key: 'next', head: t('journey.log.next'), cls: 'next',
          text: nx ? t('journey.log.nextLeg', { place: nx.from.name, how: t(`journey.how.${nx.mode}`), to: nx.to.name }) : to.place.name,
        })
      }
    }
  }
  const shownMode = journey.legs[Math.min(shown.leg, journey.legs.length - 1)]?.mode ?? letter.transport
  const chosen = TRANSPORTS[letter.transport]
  const notStarted = elapsed < 0
  const resting = arrived || notStarted
  useEffect(() => { frameRef.current = { resting, night } }, [resting, night])
  // the haze at the horizon cools as night falls
  const nightStep = Math.round(night * 10) / 10
  useEffect(() => {
    const map = mapRef.current
    if (!map || !readyRef.current) return
    try { map.setSky(hazeSky(nightStep)) } catch { /* the plain background will do */ }
  }, [nightStep])
  const pickChase = (on: boolean) => {
    // set the camera first, so the flight heads straight for the chosen view
    setChase(on)
    chaseRef.current = on
    if (viewRef.current !== 'follow') go('follow')
    saveChase(on)
    camRef.current.zoomOff = 0
    camRef.current.blend0 = performance.now()
    kickRef.current()
  }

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
            <div ref={hazeRef} className="lj-haze" data-night={nightStep >= 0.5 ? '' : undefined} aria-hidden="true" />
            <div className="lj-night" style={{ opacity: night * 0.2 }} aria-hidden="true" />
            <div className="lj-grain" aria-hidden="true" />
            <div className="lj-vignette" aria-hidden="true" />
            <div className="lj-frame" aria-hidden="true" />

            <div className="lj-cartouche">
              <span className="lj-cartouche-kicker">{t('journey.cartouche.kicker')}</span>
              <span className="lj-cartouche-title">
                {from.place.name} <i>{t('journey.cartouche.to')}</i> {to.place.name}
              </span>
              <span className="lj-cartouche-sub"><CourierSprite mode={letter.transport} motion="still" size={18} /> {t(chosen.nameKey)}</span>
            </div>

            {has3d && !failed && !hidden && !arrived && (
              <div className="lj-camtoggle" role="group" aria-label={t('journey.c3d.view')}>
                <button type="button" aria-pressed={chase} aria-label={t('journey.c3d.chase')} title={t('journey.c3d.chaseTitle')} onClick={() => pickChase(true)}><CamIcon kind="behind" /></button>
                <button type="button" aria-pressed={!chase} aria-label={t('journey.c3d.above')} title={t('journey.c3d.aboveTitle')} onClick={() => pickChase(false)}><CamIcon kind="above" /></button>
              </div>
            )}

            <div className="lj-sky" title={t('journey.map.solar')}>
              {phase === 'night' || (phase !== 'day' && night > 0.5) ? <MoonGlyph /> : <SunGlyph low={phase !== 'day'} />}
              <span className="lj-sky-time">{solar}</span>
              <span className="lj-sky-label">{t(`journey.map.${phase}`)} · {t('journey.map.solar')}</span>
            </div>
          </div>

          <div className="lj-controls" role="group" aria-label={t('journey.map.label')}>
            <button type="button" className={view === 'whole' ? 'is-on' : ''} onClick={() => go('whole')} disabled={failed}><ViewIcon kind="whole" />{t('journey.map.whole')}</button>
            <button type="button" className={view === 'follow' ? 'is-on' : ''} onClick={() => go('follow')} disabled={failed || hidden}><ViewIcon kind="follow" />{t('journey.map.follow')}</button>
            <button type="button" className={view === 'origin' ? 'is-on' : ''} onClick={() => go('origin')} disabled={failed}><ViewIcon kind="origin" />{t('journey.map.origin')}</button>
            <button type="button" className={view === 'destination' ? 'is-on' : ''} onClick={() => go('destination')} disabled={failed}><ViewIcon kind="destination" />{t('journey.map.destination')}</button>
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

          <section aria-label={t('journey.waybill.log')}>
            <span className="lj-wb-label">{t('journey.waybill.log')}</span>
            <ol className="lj-log">
              {log.map(e => <li key={e.key} className={e.cls}><b>{e.head}</b>{e.text}</li>)}
            </ol>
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
                {hidden ? (
                  <p className="lj-wb-leg lj-wb-quiet">
                    <span className="lj-wb-legicon"><ViewIcon kind="follow" /></span>
                    <span>{t('journey.waybill.quiet')}<small className="lj-wb-note" style={{ display: 'block' }}>{t('journey.waybill.quietSub', { place: to.place.name })}</small></span>
                  </p>
                ) : <>
                  <p className="lj-wb-leg">
                    <span className="lj-wb-legicon"><CourierSprite mode={mode} motion={notStarted ? 'resting' : 'moving'} size={40} /></span>
                    {notStarted ? t('journey.waybill.waiting') : leg ? t(`journey.leg.${mode}`, { from: leg.from.name, to: leg.to.name }) : ''}
                  </p>
                  <dl className="lj-wb-facts">
                    <div><dt>{t('journey.waybill.speed')}</dt><dd>{t('journey.waybill.speedValue', { kmh: (info.kmPerDay / 24).toLocaleString(lang, { maximumFractionDigits: 1 }) })} <small>({t('journey.waybill.speedDay', { km: fmtKm(info.kmPerDay) })})</small></dd></div>
                    <div><dt>{t('journey.waybill.near')}</dt><dd>{whereabouts}</dd></div>
                  </dl>
                </>}
              </section>

              <section className="lj-wb-arrival" aria-label={t('journey.waybill.arrival')}>
                <span className="lj-wb-label">{t('journey.waybill.arrival')}</span>
                {isSender ? <>
                  <span className="lj-wb-when">{t('journey.waybill.around', { date: new Intl.DateTimeFormat(lang, { weekday: 'long', day: 'numeric', month: 'long' }).format(nominalArrival(letter)) })}</span>
                  <p className="lj-wb-note">{t('journey.waybill.aroundNote')}</p>
                </> : (
                  <span className="lj-wb-unknown"><Hourglass />
                    <span><span className="lj-wb-when">{t('journey.waybill.whenever')}</span><span className="lj-wb-note" style={{ display: 'block' }}>{t('journey.waybill.wheneverNote')}</span></span>
                  </span>
                )}
              </section>
            </>
          )}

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

/** The four views as little route symbols, in wax: the whole route, the letter, its start, its end. */
function ViewIcon({ kind }: { kind: 'whole' | 'follow' | 'origin' | 'destination' }) {
  const dash = { strokeDasharray: '2 2.6' }
  return (
    <svg className="lj-view-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {kind === 'whole' && <><path d="M5.5 16.5C9 8 15 18 18.5 8.5" style={dash} /><circle cx="4.5" cy="17.5" r="2" fill="currentColor" stroke="none" /><circle cx="19.5" cy="7" r="2.4" /></>}
      {kind === 'follow' && <><rect x="3" y="6" width="18" height="12.5" rx="1" /><path d="M3.5 6.8 12 13l8.5-6.2" /><circle cx="12" cy="13.3" r="2.6" fill="currentColor" stroke="none" /></>}
      {kind === 'origin' && <><circle cx="6" cy="12" r="3.2" fill="currentColor" stroke="none" /><path d="M10.5 12H21" style={dash} /></>}
      {kind === 'destination' && <><path d="M3 12h10.5" style={dash} /><circle cx="18" cy="12" r="3.4" /><circle cx="18" cy="12" r="1.1" fill="currentColor" stroke="none" /></>}
    </svg>
  )
}

/** Behind (a road running away in perspective) and above (a grid seen from overhead). */
function CamIcon({ kind }: { kind: 'behind' | 'above' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      {kind === 'behind'
        ? <><path d="M3 19 8.5 9h7L21 19z" /><path d="M5.8 14h12.4M12 9v10" /><circle cx="12" cy="6" r="1.6" fill="currentColor" stroke="none" /></>
        : <><rect x="4" y="4" width="16" height="16" rx="1" /><path d="M4 12h16M12 4v16" /><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" /></>}
    </svg>
  )
}

function Hourglass() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" />
      <path d="M9.5 18.5 12 16l2.5 2.5z" fill="currentColor" />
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
