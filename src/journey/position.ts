import type { Journey } from '../types'
import { bearingDeg, cumulativeKm, normLon, type LonLat } from './geo'

interface LegIndex { cum: Float64Array; len: number }
const indexCache = new WeakMap<Journey, LegIndex[]>()

function legIndex(j: Journey): LegIndex[] {
  let ix = indexCache.get(j)
  if (!ix) {
    ix = j.legs.map(l => { const cum = cumulativeKm(l.coords as LonLat[]); return { cum, len: cum[cum.length - 1] || 0 } })
    indexCache.set(j, ix)
  }
  return ix
}

export interface JourneyPosition {
  lon: number
  lat: number
  /** direction of travel, degrees clockwise from north */
  bearing: number
  legIndex: number
  /** 0..1 over the whole journey (by distance) */
  progress: number
  kmDone: number
  done: boolean
}

/** Internal: position at a given distance (km) from the start. Longitude is NOT normalised (continuous with the polyline). */
export function pointAtKm(journey: Journey, km: number): { lon: number; lat: number; bearing: number; legIndex: number; legFraction: number } {
  const legs = journey.legs
  if (!legs.length) return { lon: 0, lat: 0, bearing: 0, legIndex: 0, legFraction: 0 }
  const ix = legIndex(journey)
  let li = 0, rest = Math.max(0, km)
  while (li < legs.length - 1 && rest >= legs[li].distanceKm) { rest -= legs[li].distanceKm; li++ }
  const leg = legs[li]
  const f = leg.distanceKm > 0 ? Math.min(1, rest / leg.distanceKm) : 1
  const { cum, len } = ix[li]
  const c = leg.coords
  if (c.length < 2 || len <= 0) {
    const p = c[0] ?? [leg.from.lon, leg.from.lat]
    return { lon: p[0], lat: p[1], bearing: 90, legIndex: li, legFraction: f }
  }
  const target = f * len
  let lo = 0, hi = cum.length - 1
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= target) lo = mid; else hi = mid }
  // skip zero-length segments for a stable bearing
  let a = lo, b = hi
  while (b < c.length - 1 && cum[b] - cum[a] < 1e-6) b++
  while (a > 0 && cum[b] - cum[a] < 1e-6) a--
  const seg = cum[hi] - cum[lo]
  const t = seg > 0 ? (target - cum[lo]) / seg : 0
  return {
    lon: c[lo][0] + (c[hi][0] - c[lo][0]) * t,
    lat: c[lo][1] + (c[hi][1] - c[lo][1]) * t,
    bearing: bearingDeg(c[a] as LonLat, c[b] as LonLat),
    legIndex: li,
    legFraction: f,
  }
}

/** Distance covered (km from the start) after elapsedMs. */
export function kmAt(journey: Journey, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0
  let t = elapsedMs, km = 0
  for (const l of journey.legs) {
    if (t >= l.durationMs) { t -= l.durationMs; km += l.distanceKm; continue }
    return km + (l.durationMs > 0 ? (t / l.durationMs) * l.distanceKm : 0)
  }
  return journey.totalKm
}

/** Where the letter is after elapsedMs of travel. */
export function positionAt(journey: Journey, elapsedMs: number): JourneyPosition {
  const done = elapsedMs >= journey.totalMs
  const kmDone = done ? journey.totalKm : kmAt(journey, elapsedMs)
  const p = pointAtKm(journey, kmDone)
  return {
    lon: normLon(p.lon),
    lat: p.lat,
    bearing: p.bearing,
    legIndex: done ? Math.max(0, journey.legs.length - 1) : p.legIndex,
    progress: journey.totalKm > 0 ? Math.min(1, kmDone / journey.totalKm) : 1,
    kmDone,
    done,
  }
}

/** Per-leg polylines of the part already travelled at a given distance from the start. */
export function travelledCoords(journey: Journey, km: number): LonLat[][] {
  const out: LonLat[][] = []
  if (km <= 0 || !journey.legs.length) return out
  const p = pointAtKm(journey, Math.min(km, journey.totalKm))
  const ix = legIndex(journey)
  for (let i = 0; i <= p.legIndex; i++) {
    const c = journey.legs[i].coords as LonLat[]
    if (i < p.legIndex) { out.push(c); continue }
    const { cum, len } = ix[i]
    const target = p.legFraction * len
    const part: LonLat[] = []
    for (let k = 0; k < c.length && cum[k] <= target; k++) part.push(c[k])
    part.push([p.lon, p.lat])
    if (part.length >= 2) out.push(part)
  }
  return out
}

// ── the post is not a timetable ────────────────────────────────────────────
// The courier keeps its carrier's usual pace; the server adds a hidden delay on top.
// In the last stretch it slips off the map (the local post has it) until the letter turns up.

/** How far before the destination the courier disappears: 100 km, less on short routes. */
export function quietKm(journey: Journey): number {
  return Math.min(100, journey.totalKm * 0.25)
}

/** The sender's estimate: the carriers' usual times, without the post's whims. */
export function nominalArrival(letter: { sentAt: number; journey: Journey }): number {
  return letter.sentAt + letter.journey.totalMs
}

export interface CourierState {
  arrived: boolean
  /** the courier has gone quiet near the destination */
  hidden: boolean
  /** the distance to draw the courier (and the inked route) at */
  km: number
  /** km / totalKm */
  fraction: number
}

export function courierState(letter: { sentAt: number; arrivesAt: number; journey: Journey }, nowMs: number): CourierState {
  const j = letter.journey
  const arrived = nowMs >= letter.arrivesAt
  if (arrived) return { arrived, hidden: false, km: j.totalKm, fraction: 1 }
  const last = Math.max(0, j.totalKm - quietKm(j))
  const real = kmAt(j, nowMs - letter.sentAt)
  const hidden = real >= last && j.totalKm > 0
  const km = Math.min(real, last)
  return { arrived, hidden, km, fraction: j.totalKm > 0 ? km / j.totalKm : 1 }
}
