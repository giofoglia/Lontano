// Coarse land polygons: used for the thumbnail maps and to tell whether two places share a landmass.
import { LAND_RINGS } from './landData'
import type { LonLat } from './geo'

export interface LandRing { pts: LonLat[]; minX: number; maxX: number; minY: number; maxY: number }

let rings: LandRing[] | null = null

export function landRings(): LandRing[] {
  if (rings) return rings
  rings = LAND_RINGS.map(enc => {
    const pts: LonLat[] = []
    let x = 0, y = 0, minX = 999, maxX = -999, minY = 999, maxY = -999
    for (let i = 0; i < enc.length; i += 2) {
      x += enc[i]; y += enc[i + 1]
      const lon = x / 100, lat = y / 100
      pts.push([lon, lat])
      if (lon < minX) minX = lon
      if (lon > maxX) maxX = lon
      if (lat < minY) minY = lat
      if (lat > maxY) maxY = lat
    }
    return { pts, minX, maxX, minY, maxY }
  })
  return rings
}

function inside(r: LandRing, x: number, y: number): boolean {
  if (x < r.minX || x > r.maxX || y < r.minY || y > r.maxY) return false
  let c = false
  const p = r.pts
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c
  }
  return c
}

/** Strictly inside a (coarse) land polygon? */
export function isOnLand(lon: number, lat: number): boolean {
  const rs = landRings()
  for (let i = 0; i < rs.length; i++) if (inside(rs[i], lon, lat)) return true
  return false
}

const cache = new Map<string, number>()

/**
 * Index of the land polygon containing (or closest to, within ~1.2 degrees) a point; -1 if none.
 * Eurasia+Africa and the Americas are each a single polygon; islands have their own.
 */
export function landmassOf(lon: number, lat: number): number {
  const key = lon.toFixed(2) + ',' + lat.toFixed(2)
  const hit = cache.get(key)
  if (hit !== undefined) return hit
  const rs = landRings()
  let res = -1
  for (let i = 0; i < rs.length; i++) if (inside(rs[i], lon, lat)) { res = i; break }
  if (res < 0) {
    const k = Math.cos((lat * Math.PI) / 180)
    let bd = 1.2
    for (let i = 0; i < rs.length; i++) {
      const r = rs[i]
      if (lon < r.minX - bd || lon > r.maxX + bd || lat < r.minY - bd || lat > r.maxY + bd) continue
      const p = r.pts
      for (let j = 0; j < p.length - 1; j++) {
        // distance to segment, in degrees (lon scaled)
        const ax = (p[j][0] - lon) * k, ay = p[j][1] - lat, bx = (p[j + 1][0] - lon) * k, by = p[j + 1][1] - lat
        const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy
        let t = l2 ? -(ax * dx + ay * dy) / l2 : 0
        t = t < 0 ? 0 : t > 1 ? 1 : t
        const d = Math.hypot(ax + t * dx, ay + t * dy)
        if (d < bd) { bd = d; res = i }
      }
    }
  }
  cache.set(key, res)
  return res
}

export function sameLandmass(a: { lon: number; lat: number }, b: { lon: number; lat: number }): boolean {
  const la = landmassOf(a.lon, a.lat), lb = landmassOf(b.lon, b.lat)
  if (la < 0 || lb < 0) return Math.abs(a.lon - b.lon) < 0.6 && Math.abs(a.lat - b.lat) < 0.6
  return la === lb
}
