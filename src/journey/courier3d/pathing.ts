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

/** The chase view of each courier: how close, and how steeply the map is tilted. */
export const CHASE: Record<TransportId, { zoom: number; pitch: number }> = {
  foot: { zoom: 16.2, pitch: 56 }, horse: { zoom: 15.9, pitch: 56 }, coach: { zoom: 15.6, pitch: 55 }, train: { zoom: 14.6, pitch: 54 },
  sail: { zoom: 6.4, pitch: 0 }, steamer: { zoom: 6.4, pitch: 0 },
  pigeon: { zoom: 14.2, pitch: 52 }, airmail: { zoom: 12.8, pitch: 52 },
}
/** below this zoom the figure would be a speck: the engraved sprite takes over */
export function min3dZoom(mode: TransportId): number { return CHASE[mode].zoom - 4.6 }

/** Size of the figure relative to full size: steady near the chase zoom, a little smaller far out, a little larger close in. */
export function figureScale(zoom: number, mode: TransportId, small: boolean): number {
  const ref = CHASE[mode].zoom
  const far = Math.max(0, Math.min(1, (ref - 0.6 - zoom) / 4))
  const near = Math.max(0, Math.min(1.6, zoom - ref))
  return (small ? 0.8 : 1) * (1 - 0.42 * far) * Math.pow(2, 0.4 * near)
}
