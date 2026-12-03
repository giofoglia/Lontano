// Route geometry helpers for the 3D couriers and the chase camera (no three.js here: safe to import eagerly).
import type { Journey, TransportId } from '../../types'
import { bearingDeg, type LonLat } from '../geo'
import { pointAtKm } from '../position'

/** shortest signed turn from bearing a to bearing b, degrees in -180..180 */
export function angDiff(a: number, b: number): number {
  return ((((b - a) % 360) + 540) % 360) - 180
}

/** Direction of the route around `km`, taken across a chord `spanKm` long so that it swings through bends. */
export function chordBearing(journey: Journey, km: number, spanKm: number): number {
  const here = pointAtKm(journey, km)
  const h = Math.max(0, spanKm / 2)
  const a = pointAtKm(journey, Math.max(0, km - h))
  const b = pointAtKm(journey, Math.min(journey.totalKm, km + h))
  if (Math.abs(a.lon - b.lon) < 1e-9 && Math.abs(a.lat - b.lat) < 1e-9) return here.bearing
  return bearingDeg([a.lon, a.lat] as LonLat, [b.lon, b.lat] as LonLat)
}

/** Web-mercator world coordinates (0..1), longitude left continuous. */
export function mercX(lon: number): number { return (lon + 180) / 360 }
export function mercY(lat: number): number {
  return (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2
}
/** metres on the ground per screen pixel at the map centre (512 px tiles) */
export function metresPerPixel(zoom: number, lat: number): number {
  return (40075016.686 * Math.cos((lat * Math.PI) / 180)) / (512 * Math.pow(2, zoom))
}

/** Which couriers have a 3D figure. Ships keep their engraved sprites. */
export const HAS_3D: Record<TransportId, boolean> = { foot: true, horse: true, coach: true, train: true, sail: false, steamer: false, pigeon: true, airmail: true }

/**
 * The camera on each courier. `zoom` is its reference distance (the Above view sits half a step out from it, and the
 * engraved sprite takes over 2.6 steps out); the Behind view comes `near` steps closer, tilted to `pitch`, low behind
 * the figure like a rider following on horseback, the road unrolling ahead to a hazy horizon.
 * Flyers get a slightly flatter camera, so that they are seen against the land ahead with their shadow below.
 */
export const CHASE: Record<TransportId, { zoom: number; pitch: number; near: number }> = {
  foot: { zoom: 18.7, pitch: 74, near: 1.2 }, horse: { zoom: 18.6, pitch: 74, near: 1.1 }, coach: { zoom: 18.2, pitch: 73, near: 1.1 }, train: { zoom: 17.2, pitch: 72, near: 0.8 },
  sail: { zoom: 6.4, pitch: 0, near: 0 }, steamer: { zoom: 6.4, pitch: 0, near: 0 },
  pigeon: { zoom: 18.9, pitch: 76, near: 1.0 }, airmail: { zoom: 17.5, pitch: 75, near: 0.8 },
}
/** on a phone the Behind view stands this much further back, so that the figure keeps its share of a small map */
const SMALL_BACK = 0.45
/** The zoom the camera rides at: closer behind the figure, a little out when looking straight down. */
export function chaseZoom(mode: TransportId, behind: boolean, small: boolean): number {
  const c = CHASE[mode]
  return behind ? c.zoom + c.near - (small ? SMALL_BACK : 0) : c.zoom - 0.5
}
/** below this zoom the figure would be held up only by its minimum size: the engraved sprite takes over */
export function min3dZoom(mode: TransportId): number { return CHASE[mode].zoom - 2.6 }

/** Smallest the figure gets on screen (its `span`, in pixels) while the map draws out, before the sprite takes over. */
const FLOOR_PX = { wide: 20, small: 16 }

/**
 * World metres per model unit: the figure's own size on the ground, so that it grows and shrinks with the roads and houses.
 * Only when the map draws far out is it held at a few pixels, so that it does not vanish before the sprite takes over.
 */
export function figureMetres(zoom: number, lat: number, metres: number, span: number, small: boolean): number {
  const floor = ((small ? FLOOR_PX.small : FLOOR_PX.wide) * metresPerPixel(zoom, lat)) / span
  return Math.max(metres, floor)
}
