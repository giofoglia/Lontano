// Place search: bundled gazetteer first (instant, offline), then Photon for any town on earth.
import type { Place } from '../types'
import { foldName, searchCities } from './cities'
import { haversineKm } from './geo'

export interface PlaceHit { place: Place; detail: string }

const detailOf = (p: Place) => p.country ?? ''
const cache = new Map<string, PlaceHit[]>()

/** Remote lookup. Sends nothing but the typed query, with a mild bias toward Ticino, where most of our friends live. */
export async function searchPhoton(q: string, signal?: AbortSignal): Promise<PlaceHit[]> {
  const key = q.trim().toLowerCase()
  if (key.length < 2) return []
  const hit = cache.get(key)
  if (hit) return hit
  const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q.trim())}&limit=8&layer=city&lat=46.0&lon=8.95&zoom=7&location_bias_scale=0.3`, { signal })
  if (!res.ok) throw new Error('photon ' + res.status)
  const data = await res.json()
  const out: PlaceHit[] = []
  for (const f of data.features ?? []) {
    const pr = f.properties ?? {}, c = f.geometry?.coordinates
    if (!pr.name || !Array.isArray(c)) continue
    const place: Place = { name: pr.name, country: pr.country, lon: Math.round(c[0] * 1e4) / 1e4, lat: Math.round(c[1] * 1e4) / 1e4 }
    out.push({ place, detail: [pr.state ?? pr.county, pr.country].filter(Boolean).join(', ') })
  }
  if (cache.size > 200) cache.clear()
  cache.set(key, out)
  return out
}

export function localHits(q: string, limit = 6): PlaceHit[] {
  return searchCities(q, limit).map(place => ({ place, detail: detailOf(place) }))
}

/** Merges bundled and remote results, dropping remote duplicates of bundled cities. */
export function mergeHits(local: PlaceHit[], remote: PlaceHit[], limit = 8): PlaceHit[] {
  const out = local.slice()
  for (const r of remote) {
    const dup = out.some(o => haversineKm([o.place.lon, o.place.lat], [r.place.lon, r.place.lat]) < 25
      && (foldName(o.place.name) === foldName(r.place.name) || haversineKm([o.place.lon, o.place.lat], [r.place.lon, r.place.lat]) < 4))
    if (!dup) out.push(r)
  }
  return out.slice(0, limit)
}

/** Autocomplete for a home town: bundled cities plus Photon. Resolves with bundled matches alone if the network fails. */
export async function searchPlaces(q: string): Promise<Place[]> {
  const local = localHits(q)
  let remote: PlaceHit[] = []
  try { remote = await searchPhoton(q) } catch { /* offline: bundled matches only */ }
  return mergeHits(local, remote).map(h => h.place)
}
