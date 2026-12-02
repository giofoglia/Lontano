// Journey planning: real roads (OSRM), real sea lanes (marnet), geodesics for wings.
import type { Journey, JourneyLeg, Place, TransportId } from '../types'
import { CITIES, cityToPlace, nearestCity } from './cities'
import { curvedLine, decodePolyline, gcArc, haversineKm, polylineKm, simplifyTo, unwrap, type LonLat } from './geo'
import { sameLandmass } from './land'
import { PORTS, portName, type Port } from './ports'
import { loadSea, seaDistanceKm, seaPath, seaReady } from './seaGraph'
import { MAX_RANGE_KM, SPEED_KM_PER_DAY } from './transports'
import { getLang } from '../lib/i18n'

const DAY = 86400000
const OSRM = 'https://router.project-osrm.org/route/v1/driving/'
const OSRM_TIMEOUT = 12000
/** Great-circle to road distance fudge used for estimates. */
const LAND_DETOUR = 1.3
const AIR_DETOUR = 1.06
/** A city this close to a harbour is "effectively a port". */
const PORT_CITY_KM = 22
const MAX_POINTS = 3000
/** Extra reluctance to haul mail overland to a far harbour (as if it cost this many km/day on top). */
const PORT_HAUL_KM_PER_DAY = 350

type LandMode = 'foot' | 'horse' | 'coach' | 'train'
type SeaMode = 'sail' | 'steamer'

const ll = (p: { lon: number; lat: number }): LonLat => [p.lon, p.lat]
const isLand = (t: TransportId): t is LandMode => t === 'foot' || t === 'horse' || t === 'coach' || t === 'train'

/** Which ship carries the mail over water for a given chosen transport, and what serves the ports. */
function modesFor(t: TransportId): { land: LandMode; sea: SeaMode } {
  switch (t) {
    case 'foot': case 'horse': case 'coach': return { land: t, sea: 'sail' }
    case 'sail': return { land: 'coach', sea: 'sail' }
    case 'steamer': return { land: 'train', sea: 'steamer' }
    case 'train': return { land: 'train', sea: 'steamer' }
    default: return { land: 'train', sea: 'steamer' }
  }
}

function mkLeg(mode: TransportId, from: Place, to: Place, coords: LonLat[], km?: number): JourneyLeg {
  const distanceKm = km ?? polylineKm(coords)
  return { mode, from, to, coords, distanceKm, durationMs: (distanceKm / SPEED_KM_PER_DAY[mode]) * DAY }
}

function finish(legs: JourneyLeg[]): Journey {
  legs = legs.filter(l => l.coords.length >= 2 && l.distanceKm > 0.01)
  const totalKm = legs.reduce((s, l) => s + l.distanceKm, 0)
  // keep the stored polylines light, sharing the point budget by length
  let x0: number | null = null
  for (const l of legs) {
    const budget = Math.max(300, Math.min(1500, Math.round((MAX_POINTS * l.distanceKm) / (totalKm || 1))))
    let c = simplifyTo(l.coords as LonLat[], budget)
    // keep longitudes continuous across legs so the whole route can be drawn as one line
    if (x0 !== null) {
      const shift = Math.round((x0 - c[0][0]) / 360) * 360
      if (shift) c = c.map(([x, y]) => [x + shift, y])
    }
    x0 = c[c.length - 1][0]
    l.coords = c
  }
  return { legs, totalKm, totalMs: legs.reduce((s, l) => s + l.durationMs, 0) }
}

// ── OSRM ────────────────────────────────────────────────────────────────────

interface RoadSegment { ferry: boolean; coords: LonLat[]; km: number }
type RoadResult = { ok: true; segments: RoadSegment[]; km: number } | { ok: false; reason: 'noroute' | 'error' }

async function osrm(a: LonLat, b: LonLat): Promise<RoadResult> {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), OSRM_TIMEOUT)
  try {
    const url = `${OSRM}${a[0].toFixed(5)},${a[1].toFixed(5)};${b[0].toFixed(5)},${b[1].toFixed(5)}?overview=false&steps=true&geometries=polyline6`
    const res = await fetch(url, { signal: ctl.signal })
    const data = await res.json().catch(() => null)
    if (!data) return { ok: false, reason: 'error' }
    if (data.code === 'NoRoute' || data.code === 'NoSegment') return { ok: false, reason: 'noroute' }
    if (data.code !== 'Ok' || !data.routes?.[0]) return { ok: false, reason: 'error' }
    // snapped absurdly far from the place: there is no road there
    for (const w of data.waypoints ?? []) if (w.distance > 60000) return { ok: false, reason: 'noroute' }
    const segments: RoadSegment[] = []
    for (const leg of data.routes[0].legs) for (const step of leg.steps) {
      const coords = decodePolyline(step.geometry, 6)
      if (coords.length < 2) continue
      const ferry = step.mode === 'ferry'
      const km = step.distance / 1000
      const last = segments[segments.length - 1]
      if (last && last.ferry === ferry) { last.coords.push(...coords.slice(1)); last.km += km }
      else segments.push({ ferry, coords, km })
    }
    // river crossings and harbour hops are not worth a change of vehicle
    const merged: RoadSegment[] = []
    for (const s of segments) {
      const ferry = s.ferry && s.km >= 2.5
      const last = merged[merged.length - 1]
      if (last && last.ferry === ferry) { last.coords.push(...s.coords.slice(1)); last.km += s.km }
      else merged.push({ ferry, coords: s.coords.slice(), km: s.km })
    }
    if (!merged.length) return { ok: false, reason: 'noroute' }
    // start and end exactly at the two places
    const first = merged[0], lastS = merged[merged.length - 1]
    if (haversineKm(a, first.coords[0]) > 0.02) first.coords.unshift(a)
    if (haversineKm(b, lastS.coords[lastS.coords.length - 1]) > 0.02) lastS.coords.push(b)
    return { ok: true, segments: merged, km: merged.reduce((s, x) => s + x.km, 0) }
  } catch {
    return { ok: false, reason: 'error' }
  } finally {
    clearTimeout(timer)
  }
}

/** Name for a ferry landing: nearest known harbour or city, else Photon reverse geocoding (once), else coordinates. */
async function landingPlace(p: LonLat): Promise<Place> {
  let best: Port | null = null, bd = 9
  for (const port of PORTS) { const d = haversineKm(p, ll(port)); if (d < bd) { bd = d; best = port } }
  if (best) return { name: portName(best), lon: p[0], lat: p[1] }
  const near = nearestCity(p[0], p[1], 8)
  if (near) return { ...cityToPlace(near.city), lon: p[0], lat: p[1] }
  for (const lang of getLang() === 'en' ? ['&lang=en'] : ['&lang=' + getLang(), '']) {
    try {
      const ctl = new AbortController()
      const timer = setTimeout(() => ctl.abort(), 3500)
      const res = await fetch(`https://photon.komoot.io/reverse?lon=${p[0].toFixed(3)}&lat=${p[1].toFixed(3)}&limit=1${lang}`, { signal: ctl.signal })
      clearTimeout(timer)
      if (!res.ok) continue
      const f = (await res.json()).features?.[0]?.properties
      const name = f?.city ?? f?.town ?? f?.village ?? (f?.type === 'city' || f?.type === 'district' || f?.type === 'locality' ? f?.name : undefined) ?? f?.county
      if (name) return { name, country: f.country, lon: p[0], lat: p[1] }
      break
    } catch { break }
  }
  const far = nearestCity(p[0], p[1], 80)
  if (far) return { ...cityToPlace(far.city), lon: p[0], lat: p[1] }
  return { name: `${Math.abs(p[1]).toFixed(1)}°${p[1] >= 0 ? 'N' : 'S'} ${Math.abs(p[0]).toFixed(1)}°${p[0] >= 0 ? 'E' : 'W'}`, lon: p[0], lat: p[1] }
}

/** Turns an OSRM result into legs, switching to a ship for ferry crossings. */
async function roadLegs(r: Extract<RoadResult, { ok: true }>, from: Place, to: Place, land: LandMode, sea: SeaMode): Promise<JourneyLeg[]> {
  // a few streets between the door and the quay are not a stage of their own
  const segs = r.segments.map(s => ({ ...s, coords: s.coords.slice() }))
  if (segs.length > 1 && !segs[0].ferry && segs[0].km < 15) { const s = segs.shift()!; segs[0].coords.unshift(...s.coords.slice(0, -1)); segs[0].km += s.km }
  if (segs.length > 1 && !segs[segs.length - 1].ferry && segs[segs.length - 1].km < 15) { const s = segs.pop()!; const l = segs[segs.length - 1]; l.coords.push(...s.coords.slice(1)); l.km += s.km }
  const stops: Place[] = [from]
  for (let i = 1; i < segs.length; i++) stops.push(await landingPlace(segs[i].coords[0]))
  stops.push(to)
  return segs.map((s, i) => mkLeg(s.ferry ? sea : land, stops[i], stops[i + 1], s.coords, s.km))
}

function fallbackLandLeg(from: Place, to: Place, mode: LandMode): JourneyLeg {
  const coords = curvedLine(ll(from), ll(to))
  return mkLeg(mode, from, to, coords, Math.max(polylineKm(coords), haversineKm(ll(from), ll(to)) * 1.15))
}

/** Land legs between two places; null when no road connects them. */
async function landLegs(from: Place, to: Place, land: LandMode, sea: SeaMode): Promise<JourneyLeg[] | null> {
  const r = await osrm(ll(from), ll(to))
  if (r.ok) return roadLegs(r, from, to, land, sea)
  if (r.reason === 'noroute') return null
  return [fallbackLandLeg(from, to, land)]
}

// ── Sea ─────────────────────────────────────────────────────────────────────

/** Is the place itself the harbour town (close by, or a namesake a little further off)? */
function isPortCity(p: Place, c: { port: Port; km: number }): boolean {
  return c.km < PORT_CITY_KM || (c.km < 60 && (p.name === c.port.en || p.name === c.port.it))
}

/**
 * Harbours a place could use: the nearest ones on its own landmass and, when the mail prefers to
 * stay on land (`towards` given), also those of its landmass that lie closest to the other end.
 */
function portCandidates(p: Place, towards?: Place, n = 6): { port: Port; km: number }[] {
  const all = PORTS.map(port => ({ port, km: haversineKm(ll(p), ll(port)) })).sort((a, b) => a.km - b.km)
  const own = all.find(c => isPortCity(p, c))
  if (own) return [own]
  const same = all.filter(c => sameLandmass(p, c.port))
  const near = same.filter(c => c.km < 2500)
  const pool = near.length ? near : all
  const limit = Math.max(700, pool[0].km * 3)
  const out = pool.filter(c => c.km <= limit).slice(0, n)
  if (towards && same.length) {
    const far = same.slice().sort((a, b) => haversineKm(ll(a.port), ll(towards)) - haversineKm(ll(b.port), ll(towards))).slice(0, 4)
    for (const c of far) if (!out.includes(c)) out.push(c)
  }
  return out
}

interface SeaPair { a: Port; b: Port; landA: number; landB: number; seaKm: number; ms: number; km: number; cost: number }

/** Ranks embark/arrival harbour pairs by total travel time. Uses the sea network when loaded. */
function seaPairs(from: Place, to: Place, land: LandMode, sea: SeaMode, preferLand: boolean): SeaPair[] {
  const canals = sea === 'steamer'
  const out: SeaPair[] = []
  for (const ca of portCandidates(from, preferLand ? to : undefined)) for (const cb of portCandidates(to, preferLand ? from : undefined)) {
    if (ca.port === cb.port) continue
    const seaKm = seaReady()
      ? seaDistanceKm(ll(ca.port), ll(cb.port), canals)
      : haversineKm(ll(ca.port), ll(cb.port)) * 1.35
    if (!isFinite(seaKm)) continue
    const landA = isPortCity(from, ca) ? 0 : ca.km * LAND_DETOUR
    const landB = isPortCity(to, cb) ? 0 : cb.km * LAND_DETOUR
    const ms = ((landA + landB) / SPEED_KM_PER_DAY[land] + seaKm / SPEED_KM_PER_DAY[sea]) * DAY
    out.push({
      a: ca.port, b: cb.port, landA, landB, seaKm, ms,
      km: landA + seaKm + landB,
      // mail goes to a nearby harbour: overland hauls to a distant one are penalised beyond their travel time
      cost: preferLand ? ms : ms + ((landA + landB) / PORT_HAUL_KM_PER_DAY) * DAY,
    })
  }
  return out.sort((x, y) => x.cost - y.cost)
}

/** Long open-ocean hops of the network become great-circle arcs. */
function densify(c: LonLat[]): LonLat[] {
  const out: LonLat[] = [c[0]]
  for (let i = 1; i < c.length; i++) {
    const d = haversineKm(c[i - 1], c[i])
    if (d > 250) {
      const arc = gcArc(c[i - 1], c[i], 120)
      const shift = Math.round((c[i - 1][0] - arc[0][0]) / 360) * 360
      for (let k = 1; k < arc.length - 1; k++) out.push([arc[k][0] + shift, arc[k][1]])
    }
    out.push(c[i])
  }
  return out
}

const portPlace = (p: Port): Place => ({ name: portName(p), lon: p.lon, lat: p.lat })

async function seaJourney(from: Place, to: Place, land: LandMode, sea: SeaMode, preferLand: boolean): Promise<JourneyLeg[]> {
  await loadSea()
  const pairs = seaPairs(from, to, land, sea, preferLand)
  if (!pairs.length) return [fallbackLandLeg(from, to, land)]
  const badPorts = new Set<Port>()
  let lastTry: JourneyLeg[] | null = null
  for (let attempt = 0, i = 0; i < pairs.length && attempt < 4; i++) {
    const pair = pairs[i]
    if (badPorts.has(pair.a) || badPorts.has(pair.b)) continue
    attempt++
    const pa = pair.landA === 0 ? from : portPlace(pair.a)
    const pb = pair.landB === 0 ? to : portPlace(pair.b)
    const [la, lb] = await Promise.all([
      pair.landA === 0 ? Promise.resolve([] as JourneyLeg[]) : landLegs(from, pa, land, sea),
      pair.landB === 0 ? Promise.resolve([] as JourneyLeg[]) : landLegs(pb, to, land, sea),
    ])
    const path = seaPath(ll(pair.a), ll(pair.b), sea === 'steamer')
    if (!path) { badPorts.add(pair.a); continue }
    const coords = densify(unwrap([ll(pa), ...path.slice(1, -1), ll(pb)]))
    const seaLeg = mkLeg(sea, pa, pb, coords)
    const legs = [
      ...(la ?? [fallbackLandLeg(from, pa, land)]),
      seaLeg,
      ...(lb ?? [fallbackLandLeg(pb, to, land)]),
    ]
    if (la && lb) return legs
    lastTry = lastTry ?? legs
    // no road to that harbour; if it was a long haul, give up on the other distant harbours too
    if (!la) { badPorts.add(pair.a); if (pair.landA > 1300) for (const p of pairs) if (p.landA > 1000) badPorts.add(p.a) }
    if (!lb) { badPorts.add(pair.b); if (pair.landB > 1300) for (const p of pairs) if (p.landB > 1000) badPorts.add(p.b) }
  }
  return lastTry ?? [fallbackLandLeg(from, to, land)]
}

// ── Air ─────────────────────────────────────────────────────────────────────

const AIR_HOP_KM = 800

/** Refuelling stops at real cities roughly every 600-800 km; longer hops only over oceans and deserts. */
function airStops(from: Place, to: Place): Place[] {
  const stops: Place[] = [from]
  let cur = from
  for (let guard = 0; guard < 60; guard++) {
    const rest = haversineKm(ll(cur), ll(to))
    if (rest <= AIR_HOP_KM * 1.15) break
    let best: Place | null = null, bestScore = Infinity
    for (const reach of [AIR_HOP_KM, 1300, 2200, 3600, 6000]) {
      for (const c of CITIES) {
        const d = haversineKm(ll(cur), ll(c))
        if (d < 350 || d > reach) continue
        const after = haversineKm(ll(c), ll(to))
        if (after > rest - 300) continue
        // least detour, with a preference for a full-length hop
        const score = d + after - rest + Math.abs(d - Math.min(reach, 720)) * 0.25
        if (score < bestScore) { bestScore = score; best = cityToPlace(c) }
      }
      if (best) break
    }
    if (!best) break
    stops.push(best)
    cur = best
  }
  stops.push(to)
  return stops
}

// ── Public API ──────────────────────────────────────────────────────────────

/** Cheap synchronous check, e.g. pigeon range. */
export function isTransportAvailable(from: Place, to: Place, transport: TransportId): boolean {
  const gc = haversineKm(ll(from), ll(to))
  if (gc < 0.05) return false
  const max = MAX_RANGE_KM[transport]
  return max === undefined || gc <= max
}

function overseas(from: Place, to: Place, gc: number): boolean {
  return !sameLandmass(from, to) && gc > 1200
}

/** Cheap synchronous estimate for showing ETAs before planning. Sharper once the sea network has loaded. */
export function estimateJourney(from: Place, to: Place, transport: TransportId): { km: number; ms: number } {
  const gc = haversineKm(ll(from), ll(to))
  const speed = SPEED_KM_PER_DAY[transport]
  if (transport === 'pigeon') return { km: gc, ms: (gc / speed) * DAY }
  if (transport === 'airmail') return { km: gc * AIR_DETOUR, ms: ((gc * AIR_DETOUR) / speed) * DAY }
  const { land, sea } = modesFor(transport)
  if (isLand(transport) && sameLandmass(from, to)) {
    const km = gc * LAND_DETOUR
    return { km, ms: (km / speed) * DAY }
  }
  const best = seaPairs(from, to, land, sea, isLand(transport))[0]
  if (isLand(transport) && !overseas(from, to, gc)) {
    // a short crossing: by road with a ferry, unless that is absurdly longer than a ship
    const km = gc * 1.45
    if (!best || !(km > 2 * best.km && km - best.km > 300)) return { km, ms: ((km * 0.8) / speed + (km * 0.2) / SPEED_KM_PER_DAY[sea]) * DAY }
  }
  if (!best) { const km = gc * 1.4; return { km, ms: (km / speed) * DAY } }
  return { km: best.km, ms: best.ms }
}

/** Starts loading the sea-lane network in the background (makes estimates sharper). */
export function preloadRouting(): void {
  loadSea().catch(() => {})
}

/**
 * Plans the real route of a letter. Never rejects for network trouble (falls back to drawn lines);
 * throws only when the transport cannot make the trip at all (see isTransportAvailable).
 */
export async function planJourney(from: Place, to: Place, transport: TransportId): Promise<Journey> {
  if (!isTransportAvailable(from, to, transport)) throw new Error('journey.error.unavailable')
  const a = ll(from), b = ll(to)
  const gc = haversineKm(a, b)

  if (transport === 'pigeon') return finish([mkLeg('pigeon', from, to, gcArc(a, b, 25))])

  if (transport === 'airmail') {
    const stops = airStops(from, to)
    const legs: JourneyLeg[] = []
    for (let i = 1; i < stops.length; i++) legs.push(mkLeg('airmail', stops[i - 1], stops[i], gcArc(ll(stops[i - 1]), ll(stops[i]), 40)))
    return finish(legs)
  }

  const { land, sea } = modesFor(transport)

  if (!isLand(transport) || overseas(from, to, gc)) {
    try { return finish(await seaJourney(from, to, land, sea, isLand(transport))) } catch {
      // the sea-lane chart could not be loaded: draw the crossing as a plain arc
      return finish([mkLeg(sea, from, to, gcArc(a, b, 80), gc * 1.3)])
    }
  }

  const road = await osrm(a, b)
  if (road.ok) {
    // is the road absurdly longer than taking a ship?
    if (road.km > gc * 1.6 + 150) {
      try {
        await loadSea()
        const alt = seaPairs(from, to, land, sea, true)[0]
        if (alt && road.km > 2 * alt.km && road.km - alt.km > 300) return finish(await seaJourney(from, to, land, sea, true))
      } catch { /* keep the road */ }
    }
    return finish(await roadLegs(road, from, to, land, sea))
  }
  if (road.reason === 'noroute' || !sameLandmass(from, to)) {
    try { return finish(await seaJourney(from, to, land, sea, true)) } catch { /* fall through */ }
  }
  return finish([fallbackLandLeg(from, to, land)])
}
