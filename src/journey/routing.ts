// Journey planning: real roads (OSRM routers), the railway main lines, verified sea lanes and harbour approaches,
// geodesics for wings.
import type { Journey, JourneyLeg, Place, TransportId } from '../types'
import { CITIES, cityToPlace, nearestCity } from './cities'
import { curvedLine, decodePolyline, gcArc, haversineKm, polylineKm, simplify, simplifyTo, unwrap, type LonLat } from './geo'
import { sameLandmass } from './land'
import { PORTS, portName, type Port } from './ports'
import { harbourOf, loadSea, seaDistanceKm, seaPath, seaReady, type Harbour } from './seaGraph'
import { loadRail, railRoute } from './railGraph'
import { SPEED_KM_PER_DAY } from './transports'
import { getLang, t } from '../lib/i18n'

const DAY = 86400000
/**
 * Public routers speaking the OSRM HTTP API. The OSRM demo server is rate limited and now and then
 * fails, so every request falls back to the FOSSGIS servers (and the other way round) before a line is drawn by hand.
 */
const ROUTERS = {
  osrm: 'https://router.project-osrm.org/route/v1/driving/',
  'fossgis-car': 'https://routing.openstreetmap.de/routed-car/route/v1/driving/',
  'fossgis-foot': 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/',
} as const
type RouterId = keyof typeof ROUTERS
/** Great-circle to road distance fudge used for estimates. */
const LAND_DETOUR = 1.3
const AIR_DETOUR = 1.06
/** A city this close to a harbour is "effectively a port". */
const PORT_CITY_KM = 22
/** Point budget of all the land legs of a journey together. */
const MAX_LAND_POINTS = 2600
/** Extra reluctance to haul mail overland to a far harbour (as if it cost this many km/day on top). */
const PORT_HAUL_KM_PER_DAY = 350

/** Railway mail over this short a stretch goes by road (and a coach takes it to and from the station). */
const RAIL_MIN_KM = 12
/** A railway route this much longer than the crow flies is not a sensible way: the mail takes the road. */
const RAIL_MAX_DETOUR = 2.5

/**
 * Where the line of a leg came from: a road router, a real ferry line, the verified sea lanes, the railway
 * lines, a geodesic, or (last resort) drawn by hand. `norail-…`: a railway mail leg that had to go by road
 * (no line near either end, or the lines near the two ends do not meet), with the road's own source.
 */
export type LegSource = RouterId | 'ferry' | 'lanes' | 'rail' | 'geodesic' | 'drawn' | `norail-${RouterId | 'drawn'}`
const sources = new WeakMap<JourneyLeg, LegSource>()
/** Diagnostics: how the line of a planned leg was obtained. */
export const legSource = (leg: JourneyLeg): LegSource | undefined => sources.get(leg)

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

function mkLeg(mode: TransportId, from: Place, to: Place, coords: LonLat[], source: LegSource, km?: number): JourneyLeg {
  const distanceKm = km ?? polylineKm(coords)
  const leg: JourneyLeg = { mode, from, to, coords, distanceKm, durationMs: (distanceKm / SPEED_KM_PER_DAY[mode]) * DAY }
  sources.set(leg, source)
  return leg
}

const round5 = (c: LonLat[]): LonLat[] => c.map(([x, y]) => [Math.round(x * 1e5) / 1e5, Math.round(y * 1e5) / 1e5])

function finish(legs: JourneyLeg[]): Journey {
  legs = legs.filter(l => l.coords.length >= 2 && l.distanceKm > 0.01)
  const landKm = legs.reduce((s, l) => s + (sources.get(l) === 'lanes' ? 0 : l.distanceKm), 0)
  // keep the stored polylines light: the land legs share a point budget by length
  let x0: number | null = null
  for (const l of legs) {
    let c: LonLat[]
    if (sources.get(l) === 'lanes') {
      // a ship's course is never loosened: a wider tolerance could pull the line across a headland
      c = round5(simplify(l.coords as LonLat[], 0.00003))
    } else {
      const budget = Math.max(300, Math.min(1500, Math.round((MAX_LAND_POINTS * l.distanceKm) / (landKm || 1))))
      c = simplifyTo(l.coords as LonLat[], budget)
    }
    // keep longitudes continuous across legs so the whole route can be drawn as one line
    if (x0 !== null) {
      const shift = Math.round((x0 - c[0][0]) / 360) * 360
      if (shift) c = c.map(([x, y]) => [x + shift, y])
    }
    x0 = c[c.length - 1][0]
    l.coords = c
  }
  return { legs, totalKm: legs.reduce((s, l) => s + l.distanceKm, 0), totalMs: legs.reduce((s, l) => s + l.durationMs, 0) }
}

// ── Roads ───────────────────────────────────────────────────────────────────

interface RoadSegment { ferry: boolean; coords: LonLat[]; km: number }
type RoadOk = { ok: true; segments: RoadSegment[]; km: number; router: RouterId }
type RoadResult = RoadOk | { ok: false; reason: 'noroute' | 'error' }
type LandMode = 'foot' | 'horse' | 'coach' | 'train'

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
const fmt = (p: LonLat) => `${p[0].toFixed(5)},${p[1].toFixed(5)}`

/** One request to one router. `a`/`b` are the true ends of the leg, `qa`/`qb` the points sent to the router. */
async function askRouter(id: RouterId, a: LonLat, b: LonLat, qa: LonLat, qb: LonLat, timeoutMs: number): Promise<RoadResult> {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const res = await fetch(`${ROUTERS[id]}${fmt(qa)};${fmt(qb)}?overview=false&steps=true&geometries=polyline6`, { signal: ctl.signal })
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
    if (haversineKm(a, first.coords[0]) > 0.02) { first.km += first.ferry ? 0 : haversineKm(a, first.coords[0]); first.coords.unshift(a) }
    if (haversineKm(b, lastS.coords[lastS.coords.length - 1]) > 0.02) { lastS.km += lastS.ferry ? 0 : haversineKm(b, lastS.coords[lastS.coords.length - 1]); lastS.coords.push(b) }
    return { ok: true, segments: merged, km: merged.reduce((s, x) => s + x.km, 0), router: id }
  } catch {
    return { ok: false, reason: 'error' }
  } finally {
    clearTimeout(timer)
  }
}

/** Routers that failed lately are asked last for a while. */
const sickUntil: Partial<Record<RouterId, number>> = {}
/** One request at a time per router, out of courtesy to the public servers. */
const lanes: Partial<Record<RouterId, Promise<unknown>>> = {}
const roadCache = new Map<string, RoadOk>()

function routerOrder(mode: LandMode, gcKm: number): RouterId[] {
  // the foot router knows lanes, steps and footbridges: right for a walker, and for the last streets to any door or quay
  const order: RouterId[] = mode === 'foot' || gcKm < 25 ? ['fossgis-foot', 'osrm', 'fossgis-car'] : ['osrm', 'fossgis-car']
  const now = Date.now()
  return order.slice().sort((x, y) => Number((sickUntil[x] ?? 0) > now) - Number((sickUntil[y] ?? 0) > now))
}

/**
 * A road route between two points: asks the routers in turn, with retries and a pause between rounds.
 * 'noroute' only when the routers agree that no road connects the two; 'error' when none of them answered.
 */
async function road(a: LonLat, b: LonLat, mode: LandMode, qa: LonLat = a, qb: LonLat = b, dryShod = false): Promise<RoadResult> {
  const gc = haversineKm(a, b)
  const order = routerOrder(mode, gc)
  const key = `${order.includes('fossgis-foot') ? 'f' : 'c'}${dryShod ? 'd' : ''}|${fmt(a)}|${fmt(b)}|${fmt(qa)}|${fmt(qb)}`
  const hit = roadCache.get(key)
  if (hit) return hit
  // long hauls take the servers a while and the answers are large
  const timeoutMs = Math.min(45000, 9000 + gc * 4)
  const refused = new Set<RouterId>()
  let wet: RoadOk | null = null
  const rounds: RouterId[] = [...order, ...order.slice(0, 2)]
  for (let i = 0; i < rounds.length; i++) {
    const id = rounds[i]
    if (refused.has(id)) continue
    if (i >= order.length) await sleep(i === order.length ? 700 : 1500)
    const prev = lanes[id] ?? Promise.resolve()
    const job = prev.then(() => askRouter(id, a, b, qa, qb, timeoutMs))
    lanes[id] = job.catch(() => {})
    const r = await job
    if (r.ok) {
      delete sickUntil[id]
      // between a town and its own quay a route that boards a ferry or wanders far is the wrong one: see what the next router says
      const odd = (x: RoadOk) => x.segments.some(g => g.ferry) || x.km > gc * 3 + 3
      if (dryShod && odd(r) && !wet && i < order.length - 1) { wet = r; continue }
      const pick = wet && odd(r) && wet.km <= r.km ? wet : r
      if (roadCache.size > 60) roadCache.clear()
      roadCache.set(key, pick)
      return pick
    }
    if (r.reason === 'noroute') { refused.add(id); if (refused.size >= Math.min(2, order.length)) return wet ?? r }
    else sickUntil[id] = Date.now() + 60000
  }
  return wet ?? { ok: false, reason: refused.size ? 'noroute' : 'error' }
}

/** Name for a ferry landing: nearest known harbour or city, else Photon reverse geocoding (once), else coordinates. */
async function landingPlace(p: LonLat, not?: string): Promise<Place> {
  let best: Port | null = null, bd = 6
  for (const port of PORTS) { const d = haversineKm(p, ll(port)); if (d < bd && portName(port) !== not) { bd = d; best = port } }
  if (best) return { name: portName(best), lon: p[0], lat: p[1] }
  return reverseName(p, not)
}

/** Name for a point: a known city within 6 km, else Photon reverse geocoding (once), else a city within 80 km, else coordinates. */
async function reverseName(p: LonLat, not?: string): Promise<Place> {
  const near = nearestCity(p[0], p[1], 6)
  if (near && cityToPlace(near.city).name !== not) return { ...cityToPlace(near.city), lon: p[0], lat: p[1] }
  for (const lang of getLang() === 'en' ? ['&lang=en'] : ['&lang=' + getLang(), '']) {
    try {
      const ctl = new AbortController()
      const timer = setTimeout(() => ctl.abort(), 3500)
      const res = await fetch(`https://photon.komoot.io/reverse?lon=${p[0].toFixed(3)}&lat=${p[1].toFixed(3)}&limit=1${lang}`, { signal: ctl.signal })
      clearTimeout(timer)
      if (!res.ok) continue
      const f = (await res.json()).features?.[0]?.properties
      const name = f?.city ?? f?.town ?? f?.village ?? (f?.type === 'city' || f?.type === 'district' || f?.type === 'locality' ? f?.name : undefined) ?? f?.county
      if (name && name !== not) return { name, country: f.country, lon: p[0], lat: p[1] }
      break
    } catch { break }
  }
  const far = nearestCity(p[0], p[1], 80)
  if (far && cityToPlace(far.city).name !== not) return { ...cityToPlace(far.city), lon: p[0], lat: p[1] }
  return { name: `${Math.abs(p[1]).toFixed(1)}°${p[1] >= 0 ? 'N' : 'S'} ${Math.abs(p[0]).toFixed(1)}°${p[0] >= 0 ? 'E' : 'W'}`, lon: p[0], lat: p[1] }
}

/** Turns a road route into legs, switching to a ship for ferry crossings (drawn along the real ferry line). */
async function roadLegs(r: RoadOk, from: Place, to: Place, land: LandMode, sea: SeaMode): Promise<JourneyLeg[]> {
  const segs = r.segments
  const stops: Place[] = [from]
  for (let i = 1; i < segs.length; i++) {
    // the two ends of a short crossing must not get the same name (both shores of a strait lie near one harbour)
    let stop = await landingPlace(segs[i].coords[0])
    if (stop.name === stops[i - 1].name) {
      // rename whichever end lies farther from the place they were both named after
      const prevPt = segs[i - 1].coords[0]
      if (i > 1 && haversineKm(prevPt, ll(stop)) > 3) stops[i - 1] = await landingPlace(prevPt, stop.name)
      else stop = await landingPlace(segs[i].coords[0], stop.name)
    }
    stops.push(stop)
  }
  stops.push(to)
  return segs.map((s, i) => mkLeg(s.ferry ? sea : land, stops[i], stops[i + 1], s.coords.slice(), s.ferry ? 'ferry' : r.router, s.km))
}

/** Last resort when no router answers: a gently bowed line. */
function fallbackLandLeg(from: Place, to: Place, mode: LandMode): JourneyLeg {
  const coords = curvedLine(ll(from), ll(to))
  return mkLeg(mode, from, to, coords, 'drawn', Math.max(polylineKm(coords), haversineKm(ll(from), ll(to)) * 1.15))
}

/**
 * Land legs between two places; null when no road connects them.
 * `qFrom`/`qTo`: the point handed to the router instead of the place itself (the quay beside a dock).
 */
async function landLegs(from: Place, to: Place, land: LandMode, sea: SeaMode, qFrom?: LonLat, qTo?: LonLat, dryShod = false): Promise<JourneyLeg[] | null> {
  if (haversineKm(ll(from), ll(to)) < 0.03) return []
  const r = await road(ll(from), ll(to), land, qFrom ?? ll(from), qTo ?? ll(to), dryShod)
  if (r.ok) return roadLegs(r, from, to, land, sea)
  if (r.reason === 'noroute') return null
  return [fallbackLandLeg(from, to, land)]
}

// ── Rail ────────────────────────────────────────────────────────────────────

/**
 * The station where the mail boards or leaves the train: "Station at X", X being the known city the station
 * lies in, else the place itself when the line passes close by, else a known city a little further off, else
 * whatever the reverse geocoder calls the spot.
 */
async function stationPlace(p: LonLat, town: Place): Promise<Place> {
  const near = nearestCity(p[0], p[1], 12)
  let name: string
  if (near) name = cityToPlace(near.city).name
  else if (haversineKm(p, ll(town)) < 10) name = town.name
  else {
    const far = nearestCity(p[0], p[1], 25)
    name = far ? cityToPlace(far.city).name : (await reverseName(p)).name
  }
  return { name: t('journey.place.stationOf', { name }), lon: p[0], lat: p[1] }
}

/**
 * Road legs to or from a station, by coach; a place right beside the line needs none. Like the streets to a
 * quay, a route that boards a ferry or wanders far is suspect: another router is asked (dry-shod).
 */
async function stationRoad(from: Place, to: Place, sea: SeaMode, qFrom?: LonLat, qTo?: LonLat): Promise<JourneyLeg[]> {
  if (haversineKm(ll(from), ll(to)) < 0.4) return []
  return (await landLegs(from, to, 'coach', sea, qFrom, qTo, true)) ?? [fallbackLandLeg(from, to, 'coach')]
}

/**
 * The railway mail between two places on land: by coach to the nearest station on a line that reaches the other
 * end, by train along the rails, by coach from the station. Null when the rails cannot do it (no line near
 * either end, lines that do not meet, a stretch too short or a railway detour too long).
 * `qFrom`/`qTo`: the point to look for the line from instead of the place (the quay beside a dock).
 */
async function railLegs(from: Place, to: Place, sea: SeaMode, qFrom?: LonLat, qTo?: LonLat): Promise<JourneyLeg[] | null> {
  const a = qFrom ?? ll(from), b = qTo ?? ll(to)
  const gc = haversineKm(a, b)
  if (gc < RAIL_MIN_KM) return null
  try { await loadRail() } catch { return null }
  const r = railRoute(a, b)
  if (typeof r === 'string' || r.km < RAIL_MIN_KM / 2 || r.km > gc * RAIL_MAX_DETOUR + 30) return null
  const [sa, sb] = await Promise.all([stationPlace(r.board, from), stationPlace(r.alight, to)])
  // two stations of the same town: not a journey for a train
  if (sa.name === sb.name) return null
  const [la, lb] = await Promise.all([stationRoad(from, sa, sea, qFrom), stationRoad(sb, to, sea, undefined, qTo)])
  // beside the line: the train leg starts (ends) at the place itself
  const coords = r.coords.slice()
  if (!la.length) coords.unshift(ll(from))
  if (!lb.length) coords.push(ll(to))
  const train = mkLeg('train', la.length ? sa : from, lb.length ? sb : to, coords, 'rail')
  return [...la, train, ...lb]
}

/** Marks railway mail legs that had to take the road (diagnostics). */
function noRail(legs: JourneyLeg[]): JourneyLeg[] {
  for (const l of legs) {
    const s = sources.get(l)
    if (l.mode === 'train' && s && s in ROUTERS) sources.set(l, `norail-${s as RouterId}`)
    else if (l.mode === 'train' && s === 'drawn') sources.set(l, 'norail-drawn')
  }
  return legs
}

/**
 * Land legs of the railway mail: by rail where the lines allow, else by road as before (marked `norail-…`).
 * A short connecting stretch (a town to its own quay) goes by coach. Null when no road connects the two either.
 */
async function trainLand(from: Place, to: Place, sea: SeaMode, qFrom?: LonLat, qTo?: LonLat, dryShod = false): Promise<JourneyLeg[] | null> {
  if (haversineKm(ll(from), ll(to)) < RAIL_MIN_KM) return landLegs(from, to, 'coach', sea, qFrom, qTo, dryShod)
  const byRail = await railLegs(from, to, sea, qFrom, qTo)
  if (byRail) return byRail
  const legs = await landLegs(from, to, 'train', sea, qFrom, qTo, dryShod)
  return legs && noRail(legs)
}

/** The road legs of a railway mail journey (roads and ferries), each land stretch put on the rails where possible. */
async function railify(legs: JourneyLeg[], sea: SeaMode): Promise<JourneyLeg[]> {
  const out = await Promise.all(legs.map(async l => {
    if (l.mode !== 'train') return [l]
    return (await railLegs(l.from, l.to, sea)) ?? noRail([l])
  }))
  return out.flat()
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
  const usable = seaReady() ? PORTS.filter(port => harbourOf(port)) : PORTS
  const all = usable.map(port => ({ port, km: haversineKm(ll(p), ll(port)) })).sort((a, b) => a.km - b.km)
  if (!all.length) return []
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

interface SeaPair { a: Port; b: Port; landA: number; landB: number; ownA: boolean; ownB: boolean; seaKm: number; ms: number; km: number; cost: number }

/** Ranks embark/arrival harbour pairs by total travel time. Uses the sea network when loaded. */
function seaPairs(from: Place, to: Place, land: LandMode, sea: SeaMode, preferLand: boolean): SeaPair[] {
  const canals = sea === 'steamer'
  const out: SeaPair[] = []
  for (const ca of portCandidates(from, preferLand ? to : undefined)) for (const cb of portCandidates(to, preferLand ? from : undefined)) {
    if (ca.port === cb.port) continue
    const seaKm = seaReady()
      ? seaDistanceKm(ca.port, cb.port, canals)
      : haversineKm(ll(ca.port), ll(cb.port)) * 1.35
    if (!isFinite(seaKm)) continue
    const ownA = isPortCity(from, ca), ownB = isPortCity(to, cb)
    const landA = ownA ? ca.km : ca.km * LAND_DETOUR
    const landB = ownB ? cb.km : cb.km * LAND_DETOUR
    const ms = ((landA + landB) / SPEED_KM_PER_DAY[land] + seaKm / SPEED_KM_PER_DAY[sea]) * DAY
    out.push({
      a: ca.port, b: cb.port, landA, landB, ownA, ownB, seaKm, ms,
      km: landA + seaKm + landB,
      // mail goes to a nearby harbour: overland hauls to a distant one are penalised beyond their travel time
      cost: preferLand ? ms : ms + (((ownA ? 0 : landA) + (ownB ? 0 : landB)) / PORT_HAUL_KM_PER_DAY) * DAY,
    })
  }
  return out.sort((x, y) => x.cost - y.cost)
}

/** The dock of a port as a stop of the journey. In the traveller's own town it is "the port of" that town. */
function dockPlace(port: Port, h: Harbour, town: Place, own: boolean): Place {
  const same = own && (town.name === port.en || town.name === port.it || haversineKm(ll(town), ll(port)) < 8)
  return { name: same ? t('journey.place.portOf', { name: town.name }) : portName(port), lon: h.dock[0], lat: h.dock[1] }
}

/**
 * Road to the dock, ship from dock to dock along the verified lanes, road from the dock: always these
 * three parts, even when either town is itself a harbour (then the road is just the streets to the quay).
 */
async function seaJourney(from: Place, to: Place, land: LandMode, sea: SeaMode, preferLand: boolean): Promise<JourneyLeg[]> {
  await loadSea()
  const pairs = seaPairs(from, to, land, sea, preferLand)
  if (!pairs.length) return [fallbackLandLeg(from, to, land)]
  const badPorts = new Set<Port>()
  let lastTry: JourneyLeg[] | null = null
  for (let attempt = 0, i = 0; i < pairs.length && attempt < 4; i++) {
    const pair = pairs[i]
    if (badPorts.has(pair.a) || badPorts.has(pair.b)) continue
    const ha = harbourOf(pair.a), hb = harbourOf(pair.b)
    const course = ha && hb ? seaPath(pair.a, pair.b, sea === 'steamer') : null
    if (!ha || !hb || !course) { badPorts.add(ha ? pair.b : pair.a); continue }
    attempt++
    const pa = dockPlace(pair.a, ha, from, pair.ownA), pb = dockPlace(pair.b, hb, to, pair.ownB)
    const [la, lb] = await Promise.all([
      land === 'train' ? trainLand(from, pa, sea, undefined, ha.quay, pair.ownA) : landLegs(from, pa, land, sea, undefined, ha.quay, pair.ownA),
      land === 'train' ? trainLand(pb, to, sea, hb.quay, undefined, pair.ownB) : landLegs(pb, to, land, sea, hb.quay, undefined, pair.ownB),
    ])
    const seaLeg = mkLeg(sea, pa, pb, unwrap(course), 'lanes')
    // in the harbour town itself a missing road is only a few streets: draw them rather than look for another port
    const legs = [
      ...(la ?? [fallbackLandLeg(from, pa, land)]),
      seaLeg,
      ...(lb ?? [fallbackLandLeg(pb, to, land)]),
    ]
    if ((la || pair.ownA) && (lb || pair.ownB)) return legs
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

/** Sender and reader in the same town: no journey to speak of, the town postman walks it round. */
const LOCAL_KM = 3
const isLocal = (from: Place, to: Place) => haversineKm(ll(from), ll(to)) < 0.05
/** The postman's round: a small loop out from the town and back, about LOCAL_KM long. */
function localRound(p: Place): LonLat[] {
  const r = LOCAL_KM / (2 * Math.PI), dLat = r / 111.32, dLon = r / (111.32 * Math.cos((p.lat * Math.PI) / 180))
  return Array.from({ length: 25 }, (_, i) => {
    const a = Math.PI + (i / 24) * 2 * Math.PI   // start and end at the place itself
    return [p.lon + dLon + dLon * Math.cos(a), p.lat + dLat * Math.sin(a)] as LonLat
  })
}

/** Cheap synchronous check: every transport can make any journey between two different places; within one town, only the postman on foot. */
export function isTransportAvailable(from: Place, to: Place, transport: TransportId): boolean {
  return !isLocal(from, to) || transport === 'foot'
}

function overseas(from: Place, to: Place, gc: number): boolean {
  return !sameLandmass(from, to) && gc > 1200
}

/** Cheap synchronous estimate for showing ETAs before planning. Sharper once the sea network has loaded. */
export function estimateJourney(from: Place, to: Place, transport: TransportId): { km: number; ms: number } {
  if (isLocal(from, to)) return { km: LOCAL_KM, ms: (LOCAL_KM / SPEED_KM_PER_DAY.foot) * DAY }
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
  if (isLocal(from, to)) return finish([mkLeg('foot', from, to, localRound(from), 'drawn', LOCAL_KM)])
  const a = ll(from), b = ll(to)
  const gc = haversineKm(a, b)

  // the pigeon flies the geodesic, over land and sea alike, however far
  if (transport === 'pigeon') return finish([mkLeg('pigeon', from, to, gcArc(a, b, 25), 'geodesic')])

  if (transport === 'airmail') {
    const stops = airStops(from, to)
    const legs: JourneyLeg[] = []
    for (let i = 1; i < stops.length; i++) legs.push(mkLeg('airmail', stops[i - 1], stops[i], gcArc(ll(stops[i - 1]), ll(stops[i]), 40), 'geodesic'))
    return finish(legs)
  }

  const { land, sea } = modesFor(transport)

  if (!isLand(transport) || overseas(from, to, gc)) {
    try { return finish(await seaJourney(from, to, land, sea, isLand(transport))) } catch {
      // the sea-lane chart could not be loaded: draw the crossing as a plain arc
      return finish([mkLeg(sea, from, to, gcArc(a, b, 80), 'drawn', gc * 1.3)])
    }
  }

  // the railway mail runs on the rails when a line serves both ends
  if (transport === 'train') {
    const byRail = await railLegs(from, to, sea)
    if (byRail) return finish(byRail)
  }

  const byRoad = await road(a, b, land)
  if (byRoad.ok) {
    // is the road absurdly longer than taking a ship?
    if (byRoad.km > gc * 1.6 + 150) {
      try {
        await loadSea()
        const alt = seaPairs(from, to, land, sea, true)[0]
        if (alt && byRoad.km > 2 * alt.km && byRoad.km - alt.km > 300) return finish(await seaJourney(from, to, land, sea, true))
      } catch { /* keep the road */ }
    }
    // by road and ferry; for the railway mail, every land stretch by rail where the lines allow
    const legs = await roadLegs(byRoad, from, to, land, sea)
    return finish(transport === 'train' ? await railify(legs, sea) : legs)
  }
  if (byRoad.reason === 'noroute' || !sameLandmass(from, to)) {
    try { return finish(await seaJourney(from, to, land, sea, true)) } catch { /* fall through */ }
  }
  return finish(transport === 'train' ? noRail([fallbackLandLeg(from, to, land)]) : [fallbackLandLeg(from, to, land)])
}
