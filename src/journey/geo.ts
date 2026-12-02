// Small spherical geometry toolbox (no dependencies). Coordinates are [lon, lat] in degrees.
export type LonLat = [number, number]

const R = 6371.0088
const RAD = Math.PI / 180

export function haversineKm(a: LonLat, b: LonLat): number {
  const dLat = (b[1] - a[1]) * RAD
  const dLon = (b[0] - a[0]) * RAD
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)))
}

/** Initial bearing from a to b, degrees clockwise from north, 0..360. */
export function bearingDeg(a: LonLat, b: LonLat): number {
  const p1 = a[1] * RAD, p2 = b[1] * RAD, dl = (b[0] - a[0]) * RAD
  const y = Math.sin(dl) * Math.cos(p2)
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)
  return (Math.atan2(y, x) / RAD + 360) % 360
}

export function normLon(lon: number): number {
  return ((((lon + 180) % 360) + 360) % 360) - 180
}

/** Point at fraction f along the great circle from a to b. */
export function gcInterpolate(a: LonLat, b: LonLat, f: number): LonLat {
  const p1 = a[1] * RAD, l1 = a[0] * RAD, p2 = b[1] * RAD, l2 = b[0] * RAD
  const d = haversineKm(a, b) / R
  if (d < 1e-9) return [a[0], a[1]]
  const A = Math.sin((1 - f) * d) / Math.sin(d)
  const B = Math.sin(f * d) / Math.sin(d)
  const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2)
  const y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2)
  const z = A * Math.sin(p1) + B * Math.sin(p2)
  return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD]
}

/** Destination point from a, going distKm at the given bearing. */
export function destination(a: LonLat, bearing: number, distKm: number): LonLat {
  const d = distKm / R, br = bearing * RAD, p1 = a[1] * RAD, l1 = a[0] * RAD
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(br))
  const l2 = l1 + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2))
  return [normLon(l2 / RAD), p2 / RAD]
}

/** Makes longitudes continuous (no jumps at the antimeridian); values may leave [-180, 180]. */
export function unwrap(coords: LonLat[]): LonLat[] {
  const out: LonLat[] = []
  let prev: number | null = null
  for (const [lon, lat] of coords) {
    let l = lon
    if (prev !== null) {
      while (l - prev > 180) l -= 360
      while (l - prev < -180) l += 360
    }
    out.push([l, lat])
    prev = l
  }
  return out
}

/** Great-circle arc as a polyline (unwrapped), one vertex about every stepKm. */
export function gcArc(a: LonLat, b: LonLat, stepKm = 60): LonLat[] {
  const d = haversineKm(a, b)
  const n = Math.max(2, Math.min(200, Math.ceil(d / stepKm)))
  const pts: LonLat[] = []
  for (let i = 0; i <= n; i++) pts.push(i === 0 ? [a[0], a[1]] : i === n ? [b[0], b[1]] : gcInterpolate(a, b, i / n))
  return unwrap(pts)
}

/** A gently bowed line between two points: the fallback when no road route is available. */
export function curvedLine(a: LonLat, b: LonLat, bow = 0.06): LonLat[] {
  const d = haversineKm(a, b)
  const n = Math.max(8, Math.min(120, Math.ceil(d / 25)))
  const brg = bearingDeg(a, b)
  const pts: LonLat[] = []
  for (let i = 0; i <= n; i++) {
    const f = i / n
    if (i === 0) { pts.push([a[0], a[1]]); continue }
    if (i === n) { pts.push([b[0], b[1]]); continue }
    const p = gcInterpolate(a, b, f)
    pts.push(destination(p, brg + 90, Math.sin(Math.PI * f) * d * bow))
  }
  return unwrap(pts)
}

export function polylineKm(coords: LonLat[]): number {
  let s = 0
  for (let i = 1; i < coords.length; i++) s += haversineKm(coords[i - 1], coords[i])
  return s
}

/** Cumulative length (km) at each vertex. */
export function cumulativeKm(coords: LonLat[]): Float64Array {
  const out = new Float64Array(coords.length)
  for (let i = 1; i < coords.length; i++) out[i] = out[i - 1] + haversineKm(coords[i - 1], coords[i])
  return out
}

/** Douglas-Peucker in plain degrees (good enough for display), iterative. */
export function simplify(coords: LonLat[], tol: number): LonLat[] {
  const n = coords.length
  if (n <= 2) return coords.slice()
  const keep = new Uint8Array(n)
  keep[0] = keep[n - 1] = 1
  const stack: [number, number][] = [[0, n - 1]]
  while (stack.length) {
    const [s, e] = stack.pop()!
    const [ax, ay] = coords[s], [bx, by] = coords[e]
    const k = Math.cos(((ay + by) / 2) * RAD)
    const dx = (bx - ax) * k, dy = by - ay, l2 = dx * dx + dy * dy
    let md = 0, mi = -1
    for (let i = s + 1; i < e; i++) {
      const px = (coords[i][0] - ax) * k, py = coords[i][1] - ay
      let t = l2 ? (px * dx + py * dy) / l2 : 0
      t = t < 0 ? 0 : t > 1 ? 1 : t
      const d = Math.hypot(px - t * dx, py - t * dy)
      if (d > md) { md = d; mi = i }
    }
    if (md > tol && mi > 0) { keep[mi] = 1; stack.push([s, mi], [mi, e]) }
  }
  const out: LonLat[] = []
  for (let i = 0; i < n; i++) if (keep[i]) out.push(coords[i])
  return out
}

/** Simplifies until at most maxPts vertices remain; rounds to 5 decimals. */
export function simplifyTo(coords: LonLat[], maxPts: number, startTol = 0.0002): LonLat[] {
  let tol = startTol
  let out = simplify(coords, tol)
  while (out.length > maxPts && tol < 1) {
    tol *= 1.8
    out = simplify(out, tol)
  }
  return out.map(([x, y]) => [Math.round(x * 1e5) / 1e5, Math.round(y * 1e5) / 1e5])
}

/** Decodes a Google encoded polyline (precision 6 for OSRM polyline6) to [lon, lat]. */
export function decodePolyline(str: string, precision = 6): LonLat[] {
  const factor = 10 ** precision
  const out: LonLat[] = []
  let i = 0, lat = 0, lon = 0
  while (i < str.length) {
    for (const which of [0, 1]) {
      let shift = 0, result = 0, b: number
      do {
        b = str.charCodeAt(i++) - 63
        result |= (b & 0x1f) << shift
        shift += 5
      } while (b >= 0x20)
      const d = result & 1 ? ~(result >> 1) : result >> 1
      if (which === 0) lat += d
      else lon += d
    }
    out.push([lon / factor, lat / factor])
  }
  return out
}

/**
 * Sun elevation (degrees) and local solar time (hours 0..24) for a UTC timestamp at lon/lat.
 * Low-precision formula, plenty for a day/night tint.
 */
export function sunAt(ms: number, lon: number, lat: number): { elevation: number; solarHour: number } {
  const d = ms / 86400000 - 10957.5 // days since J2000
  const g = (357.529 + 0.98560028 * d) * RAD
  const q = 280.459 + 0.98564736 * d
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD
  const e = (23.439 - 0.00000036 * d) * RAD
  const decl = Math.asin(Math.sin(e) * Math.sin(L))
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD
  const eqTime = ((((q - ra) % 360) + 540) % 360 - 180) * 4 // minutes
  const utcH = ((ms % 86400000) + 86400000) % 86400000 / 3600000
  const solarHour = (((utcH + normLon(lon) / 15 + eqTime / 60) % 24) + 24) % 24
  const ha = (solarHour - 12) * 15 * RAD
  const el = Math.asin(Math.sin(lat * RAD) * Math.sin(decl) + Math.cos(lat * RAD) * Math.cos(decl) * Math.cos(ha))
  return { elevation: el / RAD, solarHour }
}
