#!/usr/bin/env node
// Builds src/journey/railData.ts: a routable network of the main railway lines, as the map draws them.
//
//   node scripts/build-rail.mjs [--cache DIR] [--zoom 8] [--regions europe,nafrica,levant,namerica] [--bbox W,S,E,N]
//                               [--reuse-lines] [--min-comp-km 60] [--simplify-m 75] [--report FILE]
//
// What it does
//   1. Fetches the OpenFreeMap vector tiles (OpenMapTiles schema, layer `transportation`) over the covered
//      regions at one zoom (z8 by default: the main lines, generalised to ~40 m) and keeps the railway
//      main lines: class `rail`, subclass rail or narrow_gauge, no `service` tag. Yards, sidings, spurs,
//      crossovers, light rail, subways, trams, funiculars, monorails and heritage lines are left out.
//      Every line is cut exactly at its tile's edge. The rail lines found in each tile are cached on disk.
//   2. Nodes the pieces into a graph, longest line first: points within SNAP_M of the track built so far are
//      snapped onto it and stretches already present are not added twice (this stitches lines across tile
//      borders and folds twin tracks mapped as separate ways into one); loose ends close to the middle of
//      another line join it there (junctions whose vertex the generalisation dropped). Undersea tunnels that the mail of the
//      era could not use (Channel Tunnel) are cut. Only components of at least --min-comp-km are kept.
//   3. Contracts chains of 2-way vertices into edges, simplifies them (Douglas-Peucker, --simplify-m)
//      and writes compact integer arrays plus a grid index of the edges. The app decodes no tiles.
//
// Tiles are cached on disk (default: $TMPDIR/lontano-rail-cache), so re-runs are quick; --reuse-lines
// skips the tiles altogether and rebuilds the graph from the lines extracted last time.
// Behind an HTTPS proxy Node needs NODE_USE_ENV_PROXY=1; the script re-launches itself with it.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1', NODE_NO_WARNINGS: '1' } })
  process.exit(r.status ?? 1)
}

const { VectorTile } = await import('@mapbox/vector-tile')
const { PbfReader } = await import('pbf')
const { haversineKm, polylineKm, mx, my, latOf } = await import('./lib/water.mjs')

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const arg = name => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : undefined }
const log = (...a) => console.log(...a)
const CACHE = arg('cache') ?? path.join(os.tmpdir(), 'lontano-rail-cache')
const Z = Number(arg('zoom') ?? 8)
const MIN_COMP_KM = Number(arg('min-comp-km') ?? 60)
const SIMPLIFY_M = Number(arg('simplify-m') ?? 75)
const REPORT = arg('report')
const TILEJSON = 'https://tiles.openfreemap.org/planet'

/** Covered regions, [west, south, east, north]. Keep in step with the comment written into railData.ts. */
const REGIONS = {
  europe: [-11, 34, 45, 71.5],      // Europe, Anatolia, the Caucasus, Cyprus, Levant coast
  nafrica: [-10, 27, 37, 34],       // Maghreb, Libya coast, Egypt (Nile delta and valley to ~27°N)
  levant: [34, 27, 50, 34],         // Palestine, Jordan, Syria, Iraq to Basra
  namerica: [-125, 24, -60, 56],    // contiguous United States and southern Canada
}
if (arg('bbox')) REGIONS.bbox = arg('bbox').split(',').map(Number)
const PICK = (arg('regions') ?? Object.keys(REGIONS).join(',')).split(',').map(s => s.trim())

/** Lines the mail of the era could not take: [west, south, east, north] boxes; a stretch inside one is cut. */
const CUT = [
  { name: 'Channel Tunnel (1994)', box: [1.24, 50.9, 1.72, 51.12] },
]

/** Points of a line this close to the network built so far are snapped onto it (z8 tile unit: ~40 m). */
const SNAP_M = 70
/** Dead-end stubs shorter than this hanging off a junction are merge leftovers: removed. */
const STUB_M = 1500
/** Line ends this close to the middle of another line join it there. */
const SNAP_SEG_M = 160
/** Edge grid index cell size (degrees). Same value written into the data. */
const CELL_DEG = 0.5
/** Output precision: coordinates are written in units of OUT_Q x 1e-5 degrees (10: ~11 m). */
const OUT_Q = 10

const KEEP_SUBCLASS = new Set(['rail', 'narrow_gauge'])

// ── 1. tiles ─────────────────────────────────────────────────────────────────

let template = null
let fetched = 0
async function tileLines(z, x, y) {
  const file = path.join(CACHE, 'lines', String(z), String(x), y + '.json')
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { /* not cached */ }
  if (!template) template = (await (await fetch(TILEJSON)).json()).tiles[0]
  const url = template.replace('{z}', z).replace('{x}', x).replace('{y}', y)
  let buf
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(45000) })
      if (res.status === 204 || res.status === 404) { buf = Buffer.alloc(0); break }
      if (!res.ok) throw new Error('HTTP ' + res.status)
      buf = Buffer.from(await res.arrayBuffer())
      if (buf[0] === 0x1f && buf[1] === 0x8b) buf = zlib.gunzipSync(buf)
      break
    } catch (e) {
      if (attempt >= 5) throw new Error(`tile ${z}/${x}/${y}: ${e.message}`)
      await new Promise(r => setTimeout(r, 700 * 2 ** attempt))
    }
  }
  fetched++
  if (fetched % 100 === 0) log(`  ${fetched} tiles fetched`)
  const out = []
  const layer = buf.length ? new VectorTile(new PbfReader(buf)).layers.transportation : null
  if (layer) for (let i = 0; i < layer.length; i++) {
    const f = layer.feature(i)
    const p = f.properties
    if (p.class !== 'rail' || f.type !== 2) continue
    if (p.subclass && !KEEP_SUBCLASS.has(p.subclass)) continue
    if (p.service) continue
    const E = layer.extent, n = 2 ** z
    const toLL = ([px, py]) => [Math.round(((x + px / E) / n * 360 - 180) * 1e5), Math.round(latOf((y + py / E) / n) * 1e5)]
    for (const ring of f.loadGeometry()) for (const piece of clip(ring.map(q => [q.x, q.y]), E)) {
      const ll = []
      for (const q of piece) { const c = toLL(q); const l = ll[ll.length - 1]; if (!l || l[0] !== c[0] || l[1] !== c[1]) ll.push(c) }
      if (ll.length >= 2) out.push(ll.flat())
    }
  }
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(out))
  return out
}

/** Cuts a polyline (tile units) to the square [0, E]: the pieces inside, with exact points on the edge. */
function clip(pts, E) {
  const inside = p => p[0] >= 0 && p[0] <= E && p[1] >= 0 && p[1] <= E
  const out = []
  let cur = null
  for (let i = 1; i < pts.length; i++) {
    const s = segClip(pts[i - 1], pts[i], E)
    if (!s) { if (cur) { out.push(cur); cur = null } continue }
    const [a, b] = s
    if (!cur) cur = [a]
    else if (cur[cur.length - 1][0] !== a[0] || cur[cur.length - 1][1] !== a[1]) { out.push(cur); cur = [a] }
    cur.push(b)
    if (!inside(pts[i])) { out.push(cur); cur = null }
  }
  if (cur) out.push(cur)
  return out.filter(c => c.length >= 2)
}

/** Liang-Barsky clip of one segment to [0, E]². */
function segClip(a, b, E) {
  let t0 = 0, t1 = 1
  const dx = b[0] - a[0], dy = b[1] - a[1]
  for (const [p, q] of [[-dx, a[0]], [dx, E - a[0]], [-dy, a[1]], [dy, E - a[1]]]) {
    if (p === 0) { if (q < 0) return null; continue }
    const r = q / p
    if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r } else { if (r < t0) return null; if (r < t1) t1 = r }
  }
  if (t0 >= t1) return null
  return [t0 === 0 ? a : [a[0] + t0 * dx, a[1] + t0 * dy], t1 === 1 ? b : [a[0] + t1 * dx, a[1] + t1 * dy]]
}

function tilesOf([w, s, e, n], z) {
  const N2 = 2 ** z
  const x0 = Math.floor(mx(w) * N2), x1 = Math.floor(mx(e - 1e-9) * N2)
  const y0 = Math.floor(my(n) * N2), y1 = Math.floor(my(s) * N2)
  const out = []
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) out.push([x, y])
  return out
}

async function pool(items, n, fn) {
  let next = 0
  const out = new Array(items.length)
  await Promise.all(Array.from({ length: n }, async () => { for (;;) { const i = next++; if (i >= items.length) return; out[i] = await fn(items[i], i) } }))
  return out
}

async function extract() {
  const seen = new Set(), tiles = []
  for (const r of PICK) {
    if (!REGIONS[r]) throw new Error('unknown region ' + r)
    for (const t of tilesOf(REGIONS[r], Z)) { const k = t.join(','); if (!seen.has(k)) { seen.add(k); tiles.push(t) } }
  }
  log(`z${Z}: ${tiles.length} tiles over ${PICK.join(', ')}`)
  const per = await pool(tiles, 12, ([x, y]) => tileLines(Z, x, y))
  const lines = per.flat()
  log(`${lines.length} rail line pieces, ${lines.reduce((s, l) => s + l.length / 2, 0)} vertices (${fetched} tiles fetched, the rest cached)`)
  return lines
}

// ── 2. graph ─────────────────────────────────────────────────────────────────

/** Local metres between two points given as integer 1e5 degrees (equirectangular; fine at these distances). */
function meters(ax, ay, bx, by) {
  const k = Math.cos(((ay + by) / 2e5) * Math.PI / 180)
  return Math.hypot((bx - ax) * k, by - ay) * 1.11195
}

function buildGraph(lines) {
  // Lines are noded one by one, longest first. Every vertex of a new line that falls within SNAP_M of
  // the network built so far is snapped onto it (onto a vertex, or splitting a segment there), and a
  // stretch that runs along existing track is not added again: twin tracks mapped as two ways, pieces cut
  // at tile borders and lines meeting at a junction all become one graph.
  const xs = [], ys = []
  const newV = (x, y) => { xs.push(x); ys.push(y); return xs.length - 1 }
  const sa = [], sb = [], alive = []
  const segKey = new Set()
  const G = 1000 // grid cell, in 1e-5 degrees (~1 km)
  const cellK = (cx, cy) => cx * 1e6 + cy
  const sgrid = new Map()
  const put = (m, k, v) => { let a = m.get(k); if (!a) m.set(k, a = []); a.push(v) }
  const indexSeg = s => {
    const a = sa[s], b = sb[s]
    const x0 = Math.floor(Math.min(xs[a], xs[b]) / G), x1 = Math.floor(Math.max(xs[a], xs[b]) / G)
    const y0 = Math.floor(Math.min(ys[a], ys[b]) / G), y1 = Math.floor(Math.max(ys[a], ys[b]) / G)
    for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) put(sgrid, cellK(cx, cy), s)
  }
  const addSeg = (a, b) => {
    if (a === b) return -1
    const k = Math.min(a, b) * 1e8 + Math.max(a, b)
    if (segKey.has(k)) return -1
    segKey.add(k); sa.push(a); sb.push(b); alive.push(1)
    indexSeg(sa.length - 1)
    return sa.length - 1
  }
  /** Nearest live segment within tol metres of (x, y): { s, t, px, py, d } or null. */
  const nearestSeg = (x, y, tol) => {
    const cx = Math.floor(x / G), cy = Math.floor(y / G)
    const k = Math.cos((y / 1e5) * Math.PI / 180)
    let best = null
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const s of sgrid.get(cellK(cx + dx, cy + dy)) ?? []) {
      if (!alive[s]) continue
      const a = sa[s], b = sb[s]
      const ex = (xs[b] - xs[a]) * k, ey = ys[b] - ys[a], l2 = ex * ex + ey * ey
      let t = l2 ? (((x - xs[a]) * k) * ex + (y - ys[a]) * ey) / l2 : 0
      t = Math.max(0, Math.min(1, t))
      const px = xs[a] + t * (xs[b] - xs[a]), py = ys[a] + t * (ys[b] - ys[a])
      const d = meters(x, y, px, py)
      if (d < tol && (!best || d < best.d)) best = { s, t, px, py, d }
    }
    return best
  }
  /** Snaps a point onto the network: an existing vertex id, or a new vertex splitting a segment; -1 if none near. */
  const snap = (x, y, tol) => {
    const h = nearestSeg(x, y, tol)
    if (!h) return -1
    const a = sa[h.s], b = sb[h.s]
    const da = meters(xs[a], ys[a], h.px, h.py), db = meters(xs[b], ys[b], h.px, h.py)
    if (da <= db && da < tol * 0.6) return a
    if (db < da && db < tol * 0.6) return b
    const w = newV(Math.round(h.px), Math.round(h.py))
    alive[h.s] = 0
    addSeg(a, w); addSeg(w, b)
    return w
  }
  const cutBox = (ax, ay, bx, by) => {
    for (const c of CUT) for (let k = 0; k <= 10; k++) {
      const x = (ax + ((bx - ax) * k) / 10) / 1e5, y = (ay + ((by - ay) * k) / 10) / 1e5
      if (x > c.box[0] && x < c.box[2] && y > c.box[1] && y < c.box[3]) return true
    }
    return false
  }

  const len = l => { let m = 0; for (let i = 2; i < l.length; i += 2) m += meters(l[i - 2], l[i - 1], l[i], l[i + 1]); return m }
  const order = lines.map((l, i) => [len(l), i]).sort((p, q) => q[0] - p[0])
  let snapped = 0, skipped = 0, cut = 0, total = 0
  for (const [, li] of order) {
    const l = lines[li]
    // densify long stretches so that a line running along another one is recognised all the way
    const pts = []
    for (let i = 0; i < l.length; i += 2) {
      if (i) {
        const px = l[i - 2], py = l[i - 1], m = meters(px, py, l[i], l[i + 1])
        const n = Math.floor(m / 400)
        for (let k = 1; k <= n; k++) pts.push([px + ((l[i] - px) * k) / (n + 1), py + ((l[i + 1] - py) * k) / (n + 1)])
      }
      pts.push([l[i], l[i + 1]])
    }
    let prev = -1, prevSnapped = false, prevPt = null
    for (const [x, y] of pts) {
      total++
      // (densified points that become vertices are dropped again by the simplification of the chains)
      let v = snap(x, y, SNAP_M)
      const isSnapped = v >= 0
      if (isSnapped) snapped++
      else v = newV(Math.round(x), Math.round(y))
      if (prev >= 0 && prev !== v) {
        if (cutBox(prevPt[0], prevPt[1], x, y)) { cut++; prev = -1 }
        else {
          const mid = prevSnapped && isSnapped ? nearestSeg((xs[prev] + xs[v]) / 2, (ys[prev] + ys[v]) / 2, SNAP_M * 1.3) : null
          if (mid) skipped++
          else addSeg(prev, v)
        }
      }
      if (prev !== -1 || !cutBox(x, y, x, y)) prev = v
      prevSnapped = isSnapped; prevPt = [x, y]
    }
  }
  log(`noded ${lines.length} lines: ${total} points, ${snapped} snapped onto earlier track, ${skipped} stretches already present, ${cut} cut in excluded tunnels`)

  // loose ends near the middle of another line (a junction whose vertex the generalisation dropped)
  const degOf = () => { const d = new Int32Array(xs.length); for (let s = 0; s < sa.length; s++) if (alive[s]) { d[sa[s]]++; d[sb[s]]++ } return d }
  let d0 = degOf(), joined = 0
  const segsAt = new Map()
  for (let s = 0; s < sa.length; s++) if (alive[s]) { put(segsAt, sa[s], s); put(segsAt, sb[s], s) }
  for (let v = 0; v < d0.length; v++) {
    if (d0[v] !== 1) continue
    const own = (segsAt.get(v) ?? []).filter(s => alive[s])
    for (const s of own) alive[s] = 0 // do not find our own track
    const nb = own.map(s => (sa[s] === v ? sb[s] : sa[s]))
    const h = nearestSeg(xs[v], ys[v], SNAP_SEG_M)
    for (const s of own) alive[s] = 1
    if (!h || nb.includes(sa[h.s]) || nb.includes(sb[h.s])) continue
    const w = snap(h.px, h.py, 1)
    if (w >= 0 && w !== v) { addSeg(v, w); joined++ }
  }
  log(`joined ${joined} loose line ends to a nearby line`)

  // adjacency
  const adjL = new Map()
  for (let s = 0; s < sa.length; s++) if (alive[s]) { put(adjL, sa[s], sb[s]); put(adjL, sb[s], sa[s]) }

  // components
  const comp = new Map()
  const comps = []
  for (const v of adjL.keys()) {
    if (comp.has(v)) continue
    const id = comps.length
    let km = 0, n = 0
    const stack = [v]
    comp.set(v, id)
    while (stack.length) {
      const u = stack.pop(); n++
      for (const w of adjL.get(u)) {
        km += meters(xs[u], ys[u], xs[w], ys[w]) / 2000
        if (!comp.has(w)) { comp.set(w, id); stack.push(w) }
      }
    }
    comps.push({ id, km, n, at: [xs[v] / 1e5, ys[v] / 1e5] })
  }
  const kept = new Set(comps.filter(c => c.km >= MIN_COMP_KM).map(c => c.id))
  const sorted = comps.slice().sort((a, b) => b.km - a.km)
  log(`${comps.length} components; keeping ${kept.size} of at least ${MIN_COMP_KM} km (${sorted.filter(c => kept.has(c.id)).reduce((s, c) => s + c.km, 0).toFixed(0)} km of ${sorted.reduce((s, c) => s + c.km, 0).toFixed(0)} km)`)
  log('largest: ' + sorted.slice(0, 8).map(c => `${c.km.toFixed(0)} km @${c.at.map(v => v.toFixed(1)).join(',')}`).join('; '))

  // prune short dead-end stubs left by imperfect merges (repeat: stubs can hang off stubs)
  for (let round = 0; round < 3; round++) {
    let pruned = 0
    for (const v of [...adjL.keys()]) {
      if (adjL.get(v)?.length !== 1) continue
      // walk to the first junction
      const path = [v]
      let prev = -1, cur = v, m = 0
      for (;;) {
        const nb = adjL.get(cur).filter(w => w !== prev)
        if (adjL.get(cur).length > 2 || !nb.length) break
        if (cur !== v && adjL.get(cur).length !== 2) break
        const nx = nb[0]
        m += meters(xs[cur], ys[cur], xs[nx], ys[nx])
        prev = cur; cur = nx; path.push(cur)
        if (m > STUB_M) break
      }
      if (m > STUB_M || adjL.get(cur).length < 3) continue
      for (let i = 0; i < path.length - 1; i++) {
        const a = path[i], b = path[i + 1]
        adjL.set(a, adjL.get(a).filter(w => w !== b)); adjL.set(b, adjL.get(b).filter(w => w !== a))
      }
      for (const p of path) if (!adjL.get(p).length) adjL.delete(p)
      pruned++
    }
    if (!pruned) break
    log(`pruned ${pruned} stubs under ${STUB_M} m`)
  }

  // contract chains of 2-way vertices into edges
  const isNode = v => adjL.get(v).length !== 2
  const out = []
  const used = new Set()
  const ek = (a, b) => Math.min(a, b) * 1e8 + Math.max(a, b)
  const walk = (start, next) => {
    const chain = [start, next]
    used.add(ek(start, next))
    let prev = start, cur = next
    while (!isNode(cur) && cur !== start) {
      const [p, q] = adjL.get(cur)
      const nx = p === prev ? q : p
      if (used.has(ek(cur, nx))) break
      used.add(ek(cur, nx))
      chain.push(nx); prev = cur; cur = nx
    }
    return chain
  }
  for (const v of adjL.keys()) {
    if (!kept.has(comp.get(v)) || !isNode(v)) continue
    for (const w of adjL.get(v)) if (!used.has(ek(v, w))) out.push(walk(v, w))
  }
  for (const v of adjL.keys()) {
    if (!kept.has(comp.get(v))) continue
    for (const w of adjL.get(v)) if (!used.has(ek(v, w))) out.push(walk(v, w))
  }
  return { xs, ys, chains: out, comps: sorted, kept: kept.size }
}

// ── 3. output ────────────────────────────────────────────────────────────────

function simplifyM(pts, tolM) {
  // Douglas-Peucker in local metres
  const n = pts.length
  if (n <= 2) return pts.slice()
  const keep = new Uint8Array(n)
  keep[0] = keep[n - 1] = 1
  const stack = [[0, n - 1]]
  while (stack.length) {
    const [s, e] = stack.pop()
    const k = Math.cos(((pts[s][1] + pts[e][1]) / 2e5) * Math.PI / 180)
    const ax = pts[s][0] * k, ay = pts[s][1], dx = pts[e][0] * k - ax, dy = pts[e][1] - ay, l2 = dx * dx + dy * dy
    let md = 0, mi = -1
    for (let i = s + 1; i < e; i++) {
      const px = pts[i][0] * k - ax, py = pts[i][1] - ay
      let t = l2 ? (px * dx + py * dy) / l2 : 0
      t = t < 0 ? 0 : t > 1 ? 1 : t
      const d = Math.hypot(px - t * dx, py - t * dy) * 1.11195
      if (d > md) { md = d; mi = i }
    }
    if (md > tolM && mi > 0) { keep[mi] = 1; stack.push([s, mi], [mi, e]) }
  }
  return pts.filter((_, i) => keep[i])
}

/** One signed integer in the encoded-polyline alphabet (zigzag, 5-bit groups, offset 63). */
function encNum(v) {
  let n = v < 0 ? ~(v << 1) : v << 1, out = ''
  while (n >= 0x20) { out += String.fromCharCode((0x20 | (n & 0x1f)) + 63); n >>= 5 }
  return out + String.fromCharCode(n + 63)
}

function write(g) {
  const nodeId = new Map(), nodes = []
  const N = v => { let i = nodeId.get(v); if (i === undefined) { i = nodes.length / 2; nodeId.set(v, i); nodes.push(Math.round(g.xs[v] / OUT_Q), Math.round(g.ys[v] / OUT_Q)) } return i }
  const edges = [], shapes = []
  let km = 0, pts = 0
  const cells = new Map()
  for (const chain of g.chains) {
    const p = simplifyM(chain.map(v => [g.xs[v], g.ys[v]]), SIMPLIFY_M)
    const a = N(chain[0]), b = N(chain[chain.length - 1])
    if (a === b && p.length < 3) continue
    // interior points, delta-encoded from node a
    let enc = ''
    let px = Math.round(p[0][0] / OUT_Q), py = Math.round(p[0][1] / OUT_Q)
    for (let i = 1; i < p.length - 1; i++) {
      const qx = Math.round(p[i][0] / OUT_Q), qy = Math.round(p[i][1] / OUT_Q)
      if (qx === px && qy === py) continue
      enc += encNum(qx - px) + encNum(qy - py); px = qx; py = qy
    }
    const e = edges.length / 2
    edges.push(a, b)
    shapes.push(enc)
    km += polylineKm(p.map(q => [q[0] / 1e5, q[1] / 1e5]))
    pts += p.length
    // grid index: every cell the edge passes through (sampled every ~0.1°)
    const mine = new Set()
    for (let i = 0; i < p.length; i++) {
      const steps = i ? Math.max(1, Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / 1e4)) : 0
      for (let k = 0; k <= steps; k++) {
        const x = i ? p[i - 1][0] + ((p[i][0] - p[i - 1][0]) * k) / Math.max(1, steps) : p[i][0]
        const y = i ? p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * k) / Math.max(1, steps) : p[i][1]
        mine.add(Math.floor(x / 1e5 / CELL_DEG + 1000) * 10000 + Math.floor(y / 1e5 / CELL_DEG + 1000))
      }
    }
    for (const c of mine) { let a2 = cells.get(c); if (!a2) cells.set(c, a2 = []); a2.push(e) }
  }
  let index = ''
  for (const [c, ids] of [...cells].sort((x, y) => x[0] - y[0])) {
    index += encNum(Math.floor(c / 10000) - 1000) + encNum((c % 10000) - 1000) + encNum(ids.length)
    let prev = 0
    for (const id of ids.sort((x, y) => x - y)) { index += encNum(id - prev); prev = id }
  }
  let nodeStr = '', edgeStr = ''
  for (let i = 0; i < nodes.length; i += 2) nodeStr += encNum(nodes[i] - (i ? nodes[i - 2] : 0)) + encNum(nodes[i + 1] - (i ? nodes[i - 1] : 0))
  for (let i = 0; i < edges.length; i += 2) edgeStr += encNum(edges[i] - (i ? edges[i - 2] : 0)) + encNum(edges[i + 1] - edges[i])
  const regions = PICK.map(r => `${r} [${REGIONS[r].join(', ')}]`).join('; ')
  const body = `// GENERATED by scripts/build-rail.mjs. Do not edit by hand; re-run the script instead.
// Railway main lines from the OpenFreeMap vector tiles (OpenMapTiles \`transportation\` layer, z${Z}: class rail,
// subclass rail or narrow_gauge, no service tag), joined across tile borders into a graph, components under
// ${MIN_COMP_KM} km dropped, chains simplified to ${SIMPLIFY_M} m. Cut: ${CUT.map(c => c.name).join(', ')}.
// Covered regions [west, south, east, north]: ${regions}.
// Every field is a string of signed integers in the encoded-polyline alphabet (zigzag, 5-bit groups, +63);
// coordinates are degrees x scale.
//   nodes:  lon, lat of every junction and line end, each delta-encoded from the previous node
//   edges:  per edge: its node a (delta from the previous edge's a) and node b (delta from a)
//   shapes: per edge: its interior points from a to b, lon, lat, each delta from the previous point (first: from a)
//   index:  grid of cellDeg cells: cx, cy (floor(lon / cellDeg), floor(lat / cellDeg)), count, then the
//           ids of the edges through that cell, ascending, delta-encoded
export interface RailData {
  scale: number
  cellDeg: number
  nodes: string
  edges: string
  shapes: string[]
  index: string
}
export const RAIL: RailData = {
scale: ${1e5 / OUT_Q},
cellDeg: ${CELL_DEG},
nodes: ${JSON.stringify(nodeStr)},
edges: ${JSON.stringify(edgeStr)},
shapes: ${JSON.stringify(shapes)},
index: ${JSON.stringify(index)},
}
`
  fs.writeFileSync(path.join(ROOT, 'src/journey/railData.ts'), body)
  log(`wrote src/journey/railData.ts: ${nodes.length / 2} nodes, ${edges.length / 2} edges, ${pts} points, ${km.toFixed(0)} km of line, ${cells.size} index cells, ${(body.length / 1024).toFixed(0)} KB`)
  return { nodes: nodes.length / 2, edges: edges.length / 2, points: pts, km, kb: body.length / 1024 }
}

// ── main ─────────────────────────────────────────────────────────────────────

const t0 = Date.now()
fs.mkdirSync(CACHE, { recursive: true })
const linesCache = path.join(CACHE, `lines-z${Z}-${PICK.join('+')}.json`)
let lines
if (process.argv.includes('--reuse-lines') && fs.existsSync(linesCache)) { lines = JSON.parse(fs.readFileSync(linesCache, 'utf8')); log(`reusing ${lines.length} line pieces`) }
else { lines = await extract(); fs.writeFileSync(linesCache, JSON.stringify(lines)) }
log(`lines ready (${((Date.now() - t0) / 1000).toFixed(0)} s)`)
const g = buildGraph(lines)
const stats = write(g)
if (REPORT) fs.writeFileSync(REPORT, JSON.stringify({ ...stats, components: g.comps.slice(0, 200), kept: g.kept }, null, 1))
log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
