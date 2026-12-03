// Water rasters from the OpenFreeMap vector tiles (OpenMapTiles schema, layer `water`): the same water
// the reader sees on the map. Build-time only (Node 22+). Used by build-sea.mjs and by the route checks.
//
// A tile is rasterised to N x N cells plus an apron of A cells on every side (taken from the tile's own
// buffer), one bit per cell: 1 = the cell centre is inside a water polygon. Rasters are cached on disk.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import zlib from 'node:zlib'
import { VectorTile } from '@mapbox/vector-tile'
import { PbfReader } from 'pbf'

export const N = 256
export const APRON = 4
const W = N + 2 * APRON
const TILEJSON = 'https://tiles.openfreemap.org/planet'
const RAD = Math.PI / 180

// ── geometry helpers (kept in step with src/journey/geo.ts) ──────────────────
const R_EARTH = 6371.0088
export function haversineKm(a, b) {
  const dLat = (b[1] - a[1]) * RAD, dLon = (b[0] - a[0]) * RAD
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2
  return 2 * R_EARTH * Math.asin(Math.min(1, Math.sqrt(s)))
}
export function gcInterpolate(a, b, f) {
  const p1 = a[1] * RAD, l1 = a[0] * RAD, p2 = b[1] * RAD, l2 = b[0] * RAD
  const d = haversineKm(a, b) / R_EARTH
  if (d < 1e-9) return [a[0], a[1]]
  const A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d)
  const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2)
  const y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2)
  const z = A * Math.sin(p1) + B * Math.sin(p2)
  return [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD]
}
export function polylineKm(c) { let s = 0; for (let i = 1; i < c.length; i++) s += haversineKm(c[i - 1], c[i]); return s }

/** Mercator: lon/lat to world coordinates in [0,1). */
export const mx = lon => (((lon + 180) / 360) % 1 + 1) % 1
export const my = lat => { const s = Math.sin(Math.max(-85.05, Math.min(85.05, lat)) * RAD); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI) }
export const lonOf = x => x * 360 - 180
export const latOf = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) / RAD
/** Size of one raster cell at zoom z and latitude lat, in km. */
export const cellKm = (z, lat) => (40075.017 * Math.cos(lat * RAD)) / (2 ** z * N)

const UNIFORM_WATER = { uniform: 1 }, UNIFORM_LAND = { uniform: 0 }

function rasterise(layer) {
  const bits = new Uint8Array(W * W) // one byte per cell while building
  if (!layer) return bits
  const scale = N / layer.extent
  const rows = Array.from({ length: W }, () => [])
  for (let i = 0; i < layer.length; i++) {
    const f = layer.feature(i)
    if (f.type !== 3) continue
    const pr = f.properties
    if (pr.brunnel === 'tunnel') continue // the map style hides these too
    for (const r of rows) r.length = 0
    let any = false
    for (const ring of f.loadGeometry()) {
      for (let k = 0, n = ring.length; k < n; k++) {
        const a = ring[k], b = ring[(k + 1) % n]
        const ax = a.x * scale + APRON, ay = a.y * scale + APRON, bx = b.x * scale + APRON, by = b.y * scale + APRON
        if (ay === by) continue
        const y0 = Math.min(ay, by), y1 = Math.max(ay, by)
        const r0 = Math.max(0, Math.ceil(y0 - 0.5)), r1 = Math.min(W - 1, Math.ceil(y1 - 0.5) - 1)
        for (let r = r0; r <= r1; r++) { rows[r].push(ax + ((r + 0.5 - ay) * (bx - ax)) / (by - ay)); any = true }
      }
    }
    if (!any) continue
    for (let r = 0; r < W; r++) {
      const xs = rows[r]
      if (xs.length < 2) continue
      xs.sort((p, q) => p - q)
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const c0 = Math.max(0, Math.ceil(xs[k] - 0.5)), c1 = Math.min(W - 1, Math.ceil(xs[k + 1] - 0.5) - 1)
        for (let c = c0; c <= c1; c++) bits[r * W + c] = 1
      }
    }
  }
  return bits
}

/** Chebyshev distance (cells) to the nearest land cell, capped at APRON + 1. Two-pass chamfer. */
function clearanceOf(cells) {
  const d = new Uint8Array(W * W)
  const CAP = APRON + 1
  for (let r = 0; r < W; r++) for (let c = 0; c < W; c++) {
    const i = r * W + c
    if (!cells[i]) continue
    let m = CAP - 1
    if (r > 0) { if (d[i - W] < m) m = d[i - W]; if (c > 0 && d[i - W - 1] < m) m = d[i - W - 1]; if (c < W - 1 && d[i - W + 1] < m) m = d[i - W + 1] }
    if (c > 0 && d[i - 1] < m) m = d[i - 1]
    d[i] = m + 1
  }
  for (let r = W - 1; r >= 0; r--) for (let c = W - 1; c >= 0; c--) {
    const i = r * W + c
    if (!d[i]) continue
    let m = d[i] - 1
    if (r < W - 1) { if (d[i + W] < m) m = d[i + W]; if (c > 0 && d[i + W - 1] < m) m = d[i + W - 1]; if (c < W - 1 && d[i + W + 1] < m) m = d[i + W + 1] }
    if (c < W - 1 && d[i + 1] < m) m = d[i + 1]
    d[i] = m + 1
  }
  return d
}

export class WaterTiles {
  constructor({ cacheDir = path.join(os.tmpdir(), 'lontano-water-cache'), concurrency = 12, log = () => {} } = {}) {
    this.cacheDir = cacheDir
    this.template = null
    this.mem = new Map()      // key -> { uniform } | { cells: Uint8Array(W*W), clear?: Uint8Array }
    this.pending = new Map()
    this.queue = []
    this.active = 0
    this.concurrency = concurrency
    this.fetched = 0
    this.log = log
    fs.mkdirSync(cacheDir, { recursive: true })
  }

  async init() {
    if (this.template) return
    const res = await fetch(TILEJSON)
    if (!res.ok) throw new Error('TileJSON ' + res.status)
    this.template = (await res.json()).tiles[0]
  }

  key(z, x, y) { return z * 2 ** 44 + x * 2 ** 22 + y }

  getSync(z, x, y) { return this.mem.get(this.key(z, x, y)) }

  load(z, x, y) {
    const k = this.key(z, x, y)
    const hit = this.mem.get(k)
    if (hit) return hit
    let p = this.pending.get(k)
    if (!p) {
      p = this._load(z, x, y).then(t => { this.mem.set(k, t); this.pending.delete(k); return t })
      this.pending.set(k, p)
    }
    return p
  }

  async _load(z, x, y) {
    const file = path.join(this.cacheDir, String(z), String(x), y + '.w')
    try {
      const raw = fs.readFileSync(file)
      if (raw.length === 1) return raw[0] ? UNIFORM_WATER : UNIFORM_LAND
      const packed = zlib.inflateSync(raw)
      const cells = new Uint8Array(W * W)
      for (let i = 0; i < W * W; i++) cells[i] = (packed[i >> 3] >> (i & 7)) & 1
      return { cells }
    } catch { /* not cached */ }
    const cells = await this._slot(() => this._fetch(z, x, y))
    let sum = 0
    for (let i = 0; i < W * W; i++) sum += cells[i]
    fs.mkdirSync(path.dirname(file), { recursive: true })
    if (sum === 0 || sum === W * W) { fs.writeFileSync(file, Buffer.from([sum ? 1 : 0])); return sum ? UNIFORM_WATER : UNIFORM_LAND }
    const packed = new Uint8Array(Math.ceil((W * W) / 8))
    for (let i = 0; i < W * W; i++) if (cells[i]) packed[i >> 3] |= 1 << (i & 7)
    fs.writeFileSync(file, zlib.deflateSync(packed))
    return { cells }
  }

  _slot(fn) {
    return new Promise((resolve, reject) => {
      const run = () => { this.active++; fn().then(resolve, reject).finally(() => { this.active--; const n = this.queue.shift(); if (n) n() }) }
      if (this.active < this.concurrency) run(); else this.queue.push(run)
    })
  }

  async _fetch(z, x, y) {
    await this.init()
    const url = this.template.replace('{z}', z).replace('{x}', x).replace('{y}', y)
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await fetch(url, { signal: AbortSignal.timeout(30000) })
        if (res.status === 204 || res.status === 404) return new Uint8Array(W * W)
        if (!res.ok) throw new Error('HTTP ' + res.status)
        let buf = Buffer.from(await res.arrayBuffer())
        if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf)
        this.fetched++
        if (this.fetched % 200 === 0) this.log(`  ${this.fetched} tiles fetched`)
        if (!buf.length) return new Uint8Array(W * W)
        return rasterise(new VectorTile(new PbfReader(buf)).layers.water)
      } catch (e) {
        if (attempt >= 4) throw new Error(`tile ${z}/${x}/${y}: ${e.message}`)
        await new Promise(r => setTimeout(r, 500 * 2 ** attempt))
      }
    }
  }

  /** Clearance raster of a loaded tile (cells to the nearest land, 0 = land, capped at APRON + 1). */
  clear(t) {
    if (t.uniform !== undefined) return null
    if (!t.clear) t.clear = clearanceOf(t.cells)
    return t.clear
  }

  /** Global cell coordinates (floats) of a lon/lat at zoom z. */
  cell(z, lon, lat) { const s = 2 ** z * N; return [mx(lon) * s, my(lat) * s] }
  lonLat(z, cx, cy) { const s = 2 ** z * N; return [lonOf(cx / s), latOf(cy / s)] }

  /** Clearance at integer global cell (cx, cy) if its tile is loaded, else undefined. 0 = land. */
  clearSync(z, cx, cy) {
    const n = 2 ** z
    const tx = ((cx >> 8) % n + n) % n, ty = cy >> 8
    if (ty < 0 || ty >= n) return 0
    const t = this.mem.get(this.key(z, tx, ty))
    if (!t) return undefined
    if (t.uniform !== undefined) return t.uniform ? APRON + 1 : 0
    const c = t.clear ?? (t.clear = clearanceOf(t.cells))
    return c[((cy & 255) + APRON) * W + (cx & 255) + APRON]
  }

  async clearAt(z, cx, cy) {
    const v = this.clearSync(z, cx, cy)
    if (v !== undefined) return v
    const n = 2 ** z
    await this.load(z, ((cx >> 8) % n + n) % n, cy >> 8)
    return this.clearSync(z, cx, cy)
  }

  /** Clearance (in cells of zoom z) at a lon/lat. */
  async clearLL(z, lon, lat) { const [x, y] = this.cell(z, lon, lat); return this.clearAt(z, Math.floor(x), Math.floor(y)) }
}

// ── A* over the water raster ─────────────────────────────────────────────────

class Heap {
  constructor() { this.k = []; this.v = [] }
  get size() { return this.k.length }
  push(k, v) {
    const K = this.k, V = this.v
    let i = K.length
    K.push(k); V.push(v)
    while (i > 0) { const p = (i - 1) >> 1; if (K[p] <= K[i]) break; [K[p], K[i]] = [K[i], K[p]]; [V[p], V[i]] = [V[i], V[p]]; i = p }
  }
  pop() {
    const K = this.k, V = this.v
    const k = K[0], v = V[0], lk = K.pop(), lv = V.pop()
    if (K.length) {
      K[0] = lk; V[0] = lv
      let i = 0
      for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < K.length && K[l] < K[m]) m = l; if (r < K.length && K[r] < K[m]) m = r; if (m === i) break; [K[m], K[i]] = [K[i], K[m]]; [V[m], V[i]] = [V[i], V[m]]; i = m }
    }
    return [k, v]
  }
}

const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1]
const STEP = [1, Math.SQRT2, 1, Math.SQRT2, 1, Math.SQRT2, 1, Math.SQRT2]
/** Cost multiplier by clearance (cells from land): keep to mid-channel, never touch the shore. */
const PENALTY = [12, 6, 2.6, 1.6, 1.2, 1]

/**
 * Shortest water path on the raster of zoom z from cell `start` to `goal` (A*) or to the first cell
 * satisfying `isGoal` (Dijkstra). Cells with clearance < minClear are impassable (the two ends excepted,
 * which only need to be water). Options:
 *   coarse: { z, mult[] }  extra cost multiplier by the clearance on a coarser raster (keeps ships off the coast)
 *   bound                  give up when the best candidate costs more than this (in cells)
 *   maxCells               give up after expanding this many cells
 * Returns { path: [[cx, cy], ...] | null, store } (store: the visited cells, per tile). Coordinates wrap in x.
 */
export async function gridSearch(wt, z, start, { goal = null, isGoal = null, minClear = 1, maxCells = 6e6, bound = Infinity, coarse = null } = {}) {
  const world = 2 ** z * N
  const store = new Map() // tile key -> { g: Float32Array, dir: Int8Array, closed: Uint8Array }
  const slot = (cx, cy) => {
    const k = (cx >> 8) * 2 ** 22 + (cy >> 8)
    let s = store.get(k)
    if (!s) { s = { g: new Float32Array(N * N).fill(Infinity), dir: new Int8Array(N * N).fill(-1), closed: new Uint8Array(N * N) }; store.set(k, s) }
    return s
  }
  const wrap = x => ((x % world) + world) % world
  const h = goal ? (cx, cy) => {
    let dx = Math.abs(cx - goal[0]); if (dx > world / 2) dx = world - dx
    const dy = Math.abs(cy - goal[1])
    return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy)
  } : () => 0
  const shift = coarse ? z - coarse.z : 0
  const heap = new Heap()
  const sx = wrap(Math.floor(start[0])), sy = Math.floor(start[1])
  const s0 = slot(sx, sy)
  s0.g[(sy & 255) * N + (sx & 255)] = 0
  heap.push(h(sx, sy), sx * 2 ** 26 + sy)
  let expanded = 0
  while (heap.size) {
    const [f, id] = heap.pop()
    if (f > bound) break
    const cx = Math.floor(id / 2 ** 26), cy = id % 2 ** 26
    const s = slot(cx, cy), li = (cy & 255) * N + (cx & 255)
    if (s.closed[li]) continue
    s.closed[li] = 1
    let done
    if (goal) done = cx === goal[0] && cy === goal[1]
    else { done = isGoal(cx, cy); if (done instanceof Promise) done = await done }
    if (done) {
      const out = []
      let x = cx, y = cy
      for (;;) {
        out.push([x, y])
        const d = slot(x, y).dir[(y & 255) * N + (x & 255)]
        if (d < 0) break
        x = wrap(x - DX[d]); y -= DY[d]
      }
      return { path: out.reverse(), store, cost: s.g[li] }
    }
    if (++expanded > maxCells) break
    const g = s.g[li]
    for (let d = 0; d < 8; d++) {
      const nx = wrap(cx + DX[d]), ny = cy + DY[d]
      if (ny < 0 || ny >= world) continue
      const ns = slot(nx, ny), ni = (ny & 255) * N + (nx & 255)
      if (ns.closed[ni]) continue
      let c = wt.clearSync(z, nx, ny)
      if (c === undefined) c = await wt.clearAt(z, nx, ny)
      if (c < minClear && !(c > 0 && goal && nx === goal[0] && ny === goal[1])) continue
      let mult = PENALTY[Math.min(c, PENALTY.length - 1)]
      if (coarse) {
        let cc = wt.clearSync(coarse.z, nx >> shift, ny >> shift)
        if (cc === undefined) cc = await wt.clearAt(coarse.z, nx >> shift, ny >> shift)
        mult *= coarse.mult[Math.min(cc, coarse.mult.length - 1)]
      }
      const ng = g + STEP[d] * mult
      if (ng < ns.g[ni]) { ns.g[ni] = ng; ns.dir[ni] = d; heap.push(ng + h(nx, ny), nx * 2 ** 26 + ny) }
    }
  }
  return { path: null, store, expanded }
}

/**
 * Is the straight (Mercator) line between two world points clear on every given raster?
 * a, b: world coordinates in [0,1); checks: [{ z, min }] (clearance in cells of zoom z).
 */
export async function lineClear(wt, a, b, checks) {
  let dx = b[0] - a[0]
  if (dx > 0.5) dx -= 1; else if (dx < -0.5) dx += 1
  const dy = b[1] - a[1]
  const zmax = Math.max(...checks.map(c => c.z))
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2 ** zmax * N * 2))
  for (let i = 0; i <= n; i++) {
    const x = (((a[0] + (dx * i) / n) % 1) + 1) % 1, y = a[1] + (dy * i) / n
    for (const ch of checks) {
      const s = 2 ** ch.z * N, cx = Math.floor(x * s), cy = Math.floor(y * s)
      let c = wt.clearSync(ch.z, cx, cy)
      if (c === undefined) c = await wt.clearAt(ch.z, cx, cy)
      if (c < ch.min) return false
    }
  }
  return true
}

/**
 * Greedy string-pulling of a cell path: drops every vertex that a clear straight line can skip.
 * Returns world coordinates (cell centres). Where the path itself does not satisfy `checks`
 * (narrow channels) its own vertices are kept.
 */
export async function pullString(wt, z, cells, checks) {
  const s = 2 ** z * N
  const pts = cells.map(([x, y]) => [(x + 0.5) / s, (y + 0.5) / s])
  if (pts.length <= 2) return pts
  const last = pts.length - 1
  const out = [pts[0]]
  let i = 0
  while (i < last) {
    // gallop forward while visible, then binary search between the last visible and the first hidden vertex
    let ok = i + 1, step = 2, fail = -1
    while (ok < last) {
      const j = Math.min(last, i + step)
      if (await lineClear(wt, pts[i], pts[j], checks)) { ok = j; step *= 2 } else { fail = j; break }
    }
    while (fail - ok > 1) {
      const mid = (ok + fail) >> 1
      if (await lineClear(wt, pts[i], pts[mid], checks)) ok = mid; else fail = mid
    }
    out.push(pts[ok])
    i = ok
  }
  return out
}

/** Douglas-Peucker on world coordinates; tol in world units. */
export function simplifyWorld(pts, tol) {
  const n = pts.length
  if (n <= 2) return pts.slice()
  const keep = new Uint8Array(n)
  keep[0] = keep[n - 1] = 1
  const stack = [[0, n - 1]]
  while (stack.length) {
    const [s, e] = stack.pop()
    const [ax, ay] = pts[s], [bx, by] = pts[e]
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy
    let md = 0, mi = -1
    for (let i = s + 1; i < e; i++) {
      const px = pts[i][0] - ax, py = pts[i][1] - ay
      let t = l2 ? (px * dx + py * dy) / l2 : 0
      t = t < 0 ? 0 : t > 1 ? 1 : t
      const d = Math.hypot(px - t * dx, py - t * dy)
      if (d > md) { md = d; mi = i }
    }
    if (md > tol && mi > 0) { keep[mi] = 1; stack.push([s, mi], [mi, e]) }
  }
  return pts.filter((_, i) => keep[i])
}

/**
 * Checks a lon/lat polyline (straight in Mercator between vertices, as the map draws it) against the
 * water rasters. A sample passes when the coarse raster (zCoarse) shows open water all around it, or
 * the fine raster (zFine) shows water with at least `minClear` cells to land.
 * Returns { ok, bad: [{ seg, lon, lat }] } with the first bad sample of every failing segment.
 */
export async function checkLine(wt, coords, { zCoarse = 8, zFine = 10, minClear = 1, stepKm = 0.04, openClear = 4 } = {}) {
  const bad = []
  for (let i = 1; i < coords.length; i++) {
    const a = coords[i - 1], b = coords[i]
    let ax = mx(a[0]), bx = mx(b[0])
    if (bx - ax > 0.5) bx -= 1; else if (bx - ax < -0.5) bx += 1
    const ay = my(a[1]), by = my(b[1])
    const km = haversineKm(a, b)
    let t = 0
    for (;;) {
      const x = (((ax + (bx - ax) * t) % 1) + 1) % 1, y = ay + (by - ay) * t
      let step = stepKm
      let ok = false
      const sc = 2 ** zCoarse * N
      let cc = wt.clearSync(zCoarse, Math.floor(x * sc), Math.floor(y * sc))
      if (cc === undefined) cc = await wt.clearAt(zCoarse, Math.floor(x * sc), Math.floor(y * sc))
      if (cc >= openClear) { ok = true; if (cc > APRON) step = Math.max(stepKm, cellKm(zCoarse, latOf(y)) * 2) }
      else {
        const sf = 2 ** zFine * N
        let cf = wt.clearSync(zFine, Math.floor(x * sf), Math.floor(y * sf))
        if (cf === undefined) cf = await wt.clearAt(zFine, Math.floor(x * sf), Math.floor(y * sf))
        ok = cf >= minClear
      }
      if (!ok) { bad.push({ seg: i - 1, lon: lonOf(x), lat: latOf(y) }); break }
      if (t >= 1) break
      t = Math.min(1, t + (km > 0 ? step / km : 1))
    }
  }
  return { ok: bad.length === 0, bad }
}

/**
 * Nearest cell (ring search, radius in cells) whose clearance lies in [minClear, maxClear] and that
 * `accept(x, y)` (sync or async) lets through, or null.
 */
export async function nearestWater(wt, z, lon, lat, { minClear = 1, maxClear = 99, radius = 64, accept = null } = {}) {
  const [fx, fy] = wt.cell(z, lon, lat)
  const cx = Math.floor(fx), cy = Math.floor(fy)
  const world = 2 ** z * N
  let best = null, bd = Infinity
  for (let r = 0; r <= radius; r++) {
    if (best && r > Math.sqrt(bd) + 1) break
    for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue
      const x = ((cx + dx) % world + world) % world, y = cy + dy
      if (y < 0 || y >= world) continue
      const d = (x + 0.5 - fx) ** 2 + (y + 0.5 - fy) ** 2
      if (d >= bd) continue
      let c = wt.clearSync(z, x, y)
      if (c === undefined) c = await wt.clearAt(z, x, y)
      if (c < minClear || c > maxClear) continue
      if (accept) { let ok = accept(x, y); if (ok instanceof Promise) ok = await ok; if (!ok) continue }
      bd = d; best = [x, y]
    }
  }
  return best
}

// ── water routes between points ──────────────────────────────────────────────

/** Extra cost by clearance on the z10 raster while searching at z12: keep clear of the shore where there is room. */
export const COARSE10 = [3, 2.2, 1.6, 1.3, 1.1, 1]
const round5 = v => Math.round(v * 1e5) / 1e5

export function makeRouter(wt) {
  /** Turns a cell path of zoom z into a checked lon/lat polyline (as few vertices as the water allows), or null. */
  async function shapeOf(z, cells, a, b) {
    const pullChecks = z === 14 ? [{ z: 14, min: 3 }, { z: 12, min: 2 }] : z === 12 ? [{ z: 12, min: 3 }, { z: 10, min: 2 }] : z === 10 ? [{ z: 10, min: 2 }] : [{ z: 8, min: 2 }]
    const pulled = await pullString(wt, z, cells, pullChecks)
    // sampled at less than half a cell of the fine raster, so that no cell along the line is skipped
    const check = z === 14 ? { zCoarse: 12, zFine: 14, minClear: 1, openClear: 3, stepKm: 0.003 }
      : z === 12 ? { zCoarse: 10, zFine: 12, minClear: 1, openClear: 3, stepKm: 0.01 }
      : { zCoarse: 8, zFine: 10, minClear: 1, openClear: 4, stepKm: 0.04 }
    for (const tol of [1.2, 0.6, 0.3, 0]) {
      const pts = tol ? simplifyWorld(pulled, tol / (2 ** z * N)) : pulled
      const coords = [...(a ? [a] : []), ...pts.map(([x, y]) => [round5(lonOf(x)), round5(latOf(y))]), ...(b ? [b] : [])]
      if ((await checkLine(wt, coords, check)).ok) return coords
    }
    return null
  }

  /** A route through locks and narrow cuts, searched on the finest raster (z14). Both ends must be on water. */
  async function lockRoute(pa, pb, maxCells = 3e7) {
    const ca = await nearestWater(wt, 14, pa[0], pa[1], { minClear: 2, radius: 12 })
    const cb = await nearestWater(wt, 14, pb[0], pb[1], { minClear: 2, radius: 12 })
    if (!ca || !cb) return null
    const { path: cells } = await gridSearch(wt, 14, ca, { goal: cb, minClear: 1, maxCells, coarse: { z: 12, mult: COARSE10 } })
    return cells ? shapeOf(14, cells, null, null) : null
  }

  /** A water route between two points (nodes of the network), searched on ever finer rasters. */
  async function waterRoute(pa, pb, { zooms = [8, 10, 12] } = {}) {
    const d = haversineKm(pa, pb)
    for (const z of zooms) {
      if (z === 10 && d > 450) continue
      if (z === 12 && d > 260) continue
      const ca = await nearestWater(wt, z, pa[0], pa[1], { minClear: 1, radius: 2 })
      const cb = await nearestWater(wt, z, pb[0], pb[1], { minClear: 1, radius: 2 })
      if (!ca || !cb) continue
      const world = 2 ** z * N
      let dx = Math.abs(ca[0] - cb[0]); if (dx > world / 2) dx = world - dx
      const h0 = Math.max(dx, Math.abs(ca[1] - cb[1]))
      const { path: cells } = await gridSearch(wt, z, ca, {
        goal: cb, minClear: 1,
        bound: z === 12 ? h0 * 60 + 4000 : z === 10 ? h0 * 14 + 600 : h0 * 8 + 200,
        maxCells: z === 8 ? 2.5e6 : 5e6,
        coarse: z === 12 ? { z: 10, mult: COARSE10 } : null,
      })
      if (!cells) continue
      const coords = await shapeOf(z, cells, pa, pb)
      if (coords) return coords
    }
    return null
  }

  /**
   * Re-routes the stretches of a lane (a densified polyline) that touch land, leaving the rest as drawn.
   * Returns the repaired polyline or null.
   */
  async function repairLane(geom) {
    if (geom.length === 2) return waterRoute(geom[0], geom[1])
    const n = geom.length
    const segOk = [], vOk = []
    for (let i = 0; i < n; i++) vOk.push(i === 0 || i === n - 1 || (await checkLine(wt, [geom[i], geom[i]])).ok)
    for (let i = 0; i + 1 < n; i++) segOk.push(vOk[i] && vOk[i + 1] && (await checkLine(wt, [geom[i], geom[i + 1]])).ok)
    const out = [geom[0]]
    let i = 0, floor = 0 // floor: the vertex where the last spliced route ended
    while (i < n - 1) {
      if (segOk[i]) { out.push(geom[i + 1]); i++; continue }
      let j = i // bad run: segments i..j, to be replaced by a route from vertex s to vertex e
      while (j + 1 < n - 1 && !segOk[j + 1]) j++
      let s = i, e = j + 1, route = null
      for (let grow = 0; grow < 4 && !route; grow++) {
        route = await waterRoute(geom[s], geom[e])
        if (!route) {
          // widen the stretch by one vertex on each side
          if (s > floor) s--
          while (s > floor && !vOk[s]) s--
          if (e < n - 1) e++
          while (e < n - 1 && !vOk[e]) e++
        }
      }
      if (!route) return haversineKm(geom[0], geom[n - 1]) < 450 ? waterRoute(geom[0], geom[n - 1]) : null
      // drop what was already emitted beyond vertex s, then splice the route in
      out.length -= i - s
      out.push(...route.slice(1))
      i = floor = e
    }
    return (await checkLine(wt, out)).ok ? out : null
  }

  return { shapeOf, waterRoute, repairLane, lockRoute }
}
