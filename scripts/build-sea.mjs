#!/usr/bin/env node
// Builds src/journey/seaData.ts: the verified sea-lane network and the harbour approaches of every port.
//
//   node scripts/build-sea.mjs [--cache DIR] [--only "Lisbon,New York"] [--report FILE]
//
// What it does
//   1. Loads the Eurostat "marnet" sea lanes shipped with searoute-js and checks every lane against the
//      water of the map the reader sees (OpenFreeMap vector tiles, layer `water`): open sea on the z8
//      raster, the z10 raster near coasts. Lanes that touch land are re-routed over the water raster
//      (A*, down to z12 in canals and narrow straits) or dropped; nodes on land are moved onto water or dropped.
//   2. For every port of src/journey/ports.ts: snaps a dock point to navigable water at the quay (z12),
//      finds the way out of the harbour to open water (A* over the z12 raster, keeping to mid-channel),
//      and links that point to the nearest verified lanes.
//   3. Writes the result as compact integer arrays. The app does no tile decoding at run time.
//
// Rasters are cached on disk (default: $TMPDIR/lontano-water-cache), so re-runs are quick.
// Behind an HTTPS proxy Node needs NODE_USE_ENV_PROXY=1; the script re-launches itself with it.
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

if ((process.env.HTTPS_PROXY || process.env.https_proxy) && !process.env.NODE_USE_ENV_PROXY) {
  const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1', NODE_NO_WARNINGS: '1' } })
  process.exit(r.status ?? 1)
}

const { WaterTiles, N, COARSE10, gridSearch, checkLine, nearestWater, makeRouter, haversineKm, gcInterpolate, polylineKm, mx, my } = await import('./lib/water.mjs')

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const arg = name => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : undefined }
const ONLY = arg('only')?.split(',').map(s => s.trim())
const REPORT = arg('report')
const log = (...a) => console.log(...a)
const wt = new WaterTiles({ cacheDir: arg('cache'), concurrency: 16, log })

/** Lanes longer than this are drawn as great-circle arcs with a vertex every LANE_STEP_KM (same rule in seaGraph.ts). */
const LANE_STEP_KM = 40
// Ship canals (steamers only). A lane is a canal lane when it passes through one of these boxes.
const CANALS = [
  { name: 'Suez', box: [32.2, 30.0, 32.65, 31.2] },
  { name: 'Panama', box: [-79.95, 8.95, -79.55, 9.3] },
]

const bearing = (a, b) => {
  const r = Math.PI / 180, p1 = a[1] * r, p2 = b[1] * r, dl = (b[0] - a[0]) * r
  return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / r + 360) % 360
}
const round5 = v => Math.round(v * 1e5) / 1e5

function laneGeom(a, b) {
  if (Math.abs(a[0]) === 180 && Math.abs(b[0]) === 180 && Math.abs(a[1] - b[1]) < 1e-6) return [a, b] // antimeridian stitch
  const n = Math.max(1, Math.ceil(haversineKm(a, b) / LANE_STEP_KM))
  const out = []
  for (let i = 0; i <= n; i++) out.push(i === 0 ? a : i === n ? b : gcInterpolate(a, b, i / n))
  return out
}

const isCanal = geom => {
  for (let i = 1; i < geom.length; i++) for (let k = 0; k <= 8; k++) {
    const x = geom[i - 1][0] + ((geom[i][0] - geom[i - 1][0]) * k) / 8, y = geom[i - 1][1] + ((geom[i][1] - geom[i - 1][1]) * k) / 8
    for (const c of CANALS) if (x > c.box[0] && x < c.box[2] && y > c.box[1] && y < c.box[3]) return true
  }
  return false
}

async function pool(items, n, fn) {
  let next = 0
  const out = new Array(items.length)
  await Promise.all(Array.from({ length: n }, async () => { for (;;) { const i = next++; if (i >= items.length) return; out[i] = await fn(items[i], i) } }))
  return out
}

const { shapeOf, waterRoute, repairLane, lockRoute } = makeRouter(wt)

// ── 1. the lane network ──────────────────────────────────────────────────────

async function buildNetwork() {
  const fc = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules/searoute-js/data/marnet_densified.json'), 'utf8'))
  const index = new Map(), xs = [], ys = []
  const id = p => { const k = p[0].toFixed(4) + ',' + p[1].toFixed(4); let i = index.get(k); if (i === undefined) { i = xs.length; index.set(k, i); xs.push(p[0]); ys.push(p[1]) } return i }
  const seen = new Set()
  let edges = []
  const link = (a, b) => { if (a === b) return; const k = Math.min(a, b) + ':' + Math.max(a, b); if (seen.has(k)) return; seen.add(k); edges.push({ a, b }) }
  for (const f of fc.features) { const c = f.geometry.coordinates; for (let i = 1; i < c.length; i++) link(id(c[i - 1]), id(c[i])) }
  // stitch the antimeridian: nodes at +180 and -180 with the same latitude are the same place
  const east = new Map()
  for (let i = 0; i < xs.length; i++) if (xs[i] === 180) east.set(ys[i].toFixed(3), i)
  for (let i = 0; i < xs.length; i++) if (xs[i] === -180) { const j = east.get(ys[i].toFixed(3)); if (j !== undefined) link(i, j) }
  const P = i => [xs[i], ys[i]]
  log(`marnet: ${xs.length} nodes, ${edges.length} lanes`)

  // warm the z8 rasters along every lane
  const need = new Set()
  for (const e of edges) {
    const g = laneGeom(P(e.a), P(e.b))
    for (let i = 1; i < g.length; i++) {
      if (Math.abs(g[i][0] - g[i - 1][0]) > 180) continue
      for (let k = 0; k <= 4; k++) need.add(Math.floor(mx(g[i - 1][0] + ((g[i][0] - g[i - 1][0]) * k) / 4) * 256) + ',' + Math.floor(my(g[i - 1][1] + ((g[i][1] - g[i - 1][1]) * k) / 4) * 256))
    }
  }
  log(`loading ${need.size} z8 rasters…`)
  await Promise.all([...need].map(k => { const [x, y] = k.split(',').map(Number); return wt.load(8, x, y) }))

  // nodes: on water, or moved onto water close by, or dropped
  const deg = new Int32Array(xs.length)
  for (const e of edges) { deg[e.a]++; deg[e.b]++ }
  const alive = new Uint8Array(xs.length)
  let moved = 0, droppedNodes = 0
  await pool([...xs.keys()], 16, async i => {
    if ((await wt.clearLL(8, xs[i], ys[i])) >= 2 || (await wt.clearLL(10, xs[i], ys[i])) >= 1) { alive[i] = 1; return }
    if (Math.abs(xs[i]) !== 180) {
      const c = await nearestWater(wt, 10, xs[i], ys[i], { minClear: 2, radius: 40 })
      if (c) { [xs[i], ys[i]] = wt.lonLat(10, c[0] + 0.5, c[1] + 0.5).map(round5); alive[i] = 1; moved++; return }
    }
    droppedNodes++
  })
  log(`nodes: ${moved} moved onto water, ${droppedNodes} dropped (on land)`)

  // lanes: verified as drawn, re-routed over water, or dropped
  edges = edges.filter(e => alive[e.a] && alive[e.b])
  let rerouted = 0, dropped = 0
  const toFix = []
  await pool(edges, 24, async e => {
    const g = laneGeom(P(e.a), P(e.b))
    e.ok = g.length === 2 && haversineKm(g[0], g[1]) < 1 ? true : (await checkLine(wt, g)).ok
    if (!e.ok) toFix.push(e)
  })
  log(`lanes: ${edges.length - toFix.length} verified, ${toFix.length} touch land; re-routing…`)
  toFix.sort((p, q) => haversineKm(P(p.a), P(p.b)) - haversineKm(P(q.a), P(q.b)))
  const droppedLanes = []
  await pool(toFix, 8, async (e, n) => {
    const leaf = deg[e.a] === 1 || deg[e.b] === 1
    const d = haversineKm(P(e.a), P(e.b))
    const shape = await repairLane(laneGeom(P(e.a), P(e.b)))
    if (shape && polylineKm(shape) < d * 4 + 40) { e.shape = shape; e.ok = true; rerouted++ }
    else { dropped++; droppedLanes.push({ a: P(e.a), b: P(e.b), km: Math.round(d), leaf, why: shape ? 'detour too long' : 'no water route' }) }
    if ((n + 1) % 100 === 0) log(`  ${n + 1}/${toFix.length}`)
  })
  log(`lanes: ${rerouted} re-routed over water, ${dropped} dropped`)
  edges = edges.filter(e => e.ok)

  // keep the main body of the network (with canals)
  const adj = Array.from({ length: xs.length }, () => [])
  for (const e of edges) { adj[e.a].push(e.b); adj[e.b].push(e.a) }
  const comp = new Int32Array(xs.length).fill(-1)
  const sizes = []
  for (let i = 0; i < xs.length; i++) {
    if (comp[i] >= 0 || !alive[i]) continue
    const c = sizes.length; let size = 0
    const st = [i]; comp[i] = c
    while (st.length) { const u = st.pop(); size++; for (const v of adj[u]) if (comp[v] < 0) { comp[v] = c; st.push(v) } }
    sizes.push(size)
  }
  const main = sizes.indexOf(Math.max(...sizes))
  const lost = []
  for (let i = 0; i < xs.length; i++) if (alive[i] && comp[i] !== main && adj[i].length) lost.push(P(i))
  log(`network: main body ${sizes[main]} nodes; ${lost.length} nodes in ${sizes.filter(s => s > 1).length - 1} detached pieces dropped`)
  const remap = new Int32Array(xs.length).fill(-1)
  const nodes = []
  for (let i = 0; i < xs.length; i++) if (alive[i] && comp[i] === main && adj[i].length) { remap[i] = nodes.length; nodes.push(P(i)) }
  const outEdges = edges.filter(e => remap[e.a] >= 0 && remap[e.b] >= 0).map(e => {
    const geom = e.shape ?? laneGeom(P(e.a), P(e.b))
    return { a: remap[e.a], b: remap[e.b], shape: e.shape ?? null, canal: isCanal(geom) }
  })
  return { nodes, edges: outEdges, lost, droppedLanes }
}

// ── 1b. canals with locks ────────────────────────────────────────────────────

/** Canals whose lock chambers are narrower than a z12 cell: routed on the z14 raster between two points on water. */
const LOCK_CANALS = [
  { name: 'Panama Canal', a: [-79.925, 9.335], b: [-79.555, 8.905] },
]

async function addCanals(net) {
  const file = path.join(wt.cacheDir, 'canals.json')
  const cache = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}
  for (const c of LOCK_CANALS) {
    const key = JSON.stringify(c)
    const shape = cache[key] ?? (cache[key] = await lockRoute(c.a, c.b))
    if (!shape) { log(`✗ ${c.name}: no way through`); continue }
    const ia = net.nodes.length, ib = ia + 1
    net.nodes.push(shape[0], shape[shape.length - 1])
    net.edges.push({ a: ia, b: ib, shape, canal: true, lock: true })
    const linked = []
    for (const idx of [ia, ib]) {
      const p = net.nodes[idx]
      const cands = net.nodes.map((q, i) => ({ i, km: haversineKm(p, q) })).filter(q => q.i < ia).sort((x, y) => x.km - y.km).slice(0, 10)
      let n = 0
      for (const cd of cands) {
        if (n >= 2) break
        const s = await waterRoute(p, net.nodes[cd.i], { zooms: [8, 10] })
        // a link is the way to open sea on this side, never a second way through the canal
        if (s && !isCanal(s) && polylineKm(s) < cd.km * 3 + 30) { net.edges.push({ a: idx, b: cd.i, shape: s, canal: false }); n++ }
      }
      linked.push(n)
    }
    log(`✓ ${c.name}: ${polylineKm(shape).toFixed(0)} km in ${shape.length} points, linked to ${linked.join(' + ')} lanes`)
  }
  fs.writeFileSync(file, JSON.stringify(cache))
}

// ── 2. harbours ──────────────────────────────────────────────────────────────

function readPorts() {
  const src = fs.readFileSync(path.join(ROOT, 'src/journey/ports.ts'), 'utf8')
  const raw = /const RAW = `([^`]*)`/.exec(src)[1]
  return raw.trim().split('\n').map(line => { const [en, it, lon, lat] = line.split('|'); return { en, it: it || en, lon: +lon, lat: +lat } })
}

const inStore = (store, x, y) => { const s = store.get((x >> 8) * 2 ** 22 + (y >> 8)); return !!s && s.closed[(y & 255) * N + (x & 255)] === 1 }

async function buildHarbour(port, net) {
  const Z = 12
  // open water: well clear of every shore on the z8 and z10 rasters
  const open = async (cx, cy) => (await wt.clearAt(10, cx >> 2, cy >> 2)) >= 4 && (await wt.clearAt(8, cx >> 4, cy >> 4)) >= 3
  const rejected = []
  let dock = null, cells = null
  // the dock: navigable water right at a quay (two or three cells off a shore that is solid land, not a breakwater)
  const landShare = async (x, y) => {
    let land = 0, n = 0
    for (let dx = -10; dx <= 10; dx += 2) for (let dy = -10; dy <= 10; dy += 2) { n++; if ((await wt.clearAt(Z, x + dx, y + dy)) === 0) land++ }
    return land / n
  }
  const fresh = (x, y) => !rejected.some(st => inStore(st, x, y))
  for (let attempt = 0; attempt < 7 && !cells; attempt++) {
    dock = await nearestWater(wt, Z, port.lon, port.lat, { minClear: 2, maxClear: 3, radius: 420, accept: async (x, y) => fresh(x, y) && (await landShare(x, y)) >= 0.22 })
      ?? await nearestWater(wt, Z, port.lon, port.lat, { minClear: 2, radius: 420, accept: fresh })
    if (!dock) break
    const res = await gridSearch(wt, Z, dock, { isGoal: open, minClear: 1, maxCells: 9e6, coarse: { z: 10, mult: COARSE10 } })
    if (res.path) cells = res.path
    else rejected.push(res.store)
  }
  if (!cells) return { error: dock ? 'no way out to open water' : 'no water near the port' }
  const dockLL = wt.lonLat(Z, dock[0] + 0.5, dock[1] + 0.5).map(round5)
  const harbourPath = await shapeOf(Z, cells, null, null)
  if (!harbourPath) return { error: 'harbour path failed the water check' }
  const openLL = harbourPath[harbourPath.length - 1]

  // the quay: land right by the dock, on the town's side
  let quay = null, qd = Infinity
  const [px, py] = wt.cell(Z, port.lon, port.lat)
  for (let dx = -8; dx <= 8; dx++) for (let dy = -8; dy <= 8; dy++) {
    const x = dock[0] + dx, y = dock[1] + dy
    if ((await wt.clearAt(Z, x, y)) !== 0) continue
    const d = Math.hypot(dx, dy) * 3 + Math.hypot(x - px, y - py) * 0.05
    if (d < qd) { qd = d; quay = [x, y] }
  }
  const quayLL = quay ? wt.lonLat(Z, quay[0] + 0.5 + Math.sign(quay[0] - dock[0]) * 0.8, quay[1] + 0.5 + Math.sign(quay[1] - dock[1]) * 0.8).map(round5) : dockLL

  // links from the open-water point to the lanes around: nearest first, in up to three different directions
  const cands = net.nodes.map((p, i) => ({ i, km: haversineKm(openLL, p) })).sort((a, b) => a.km - b.km)
  const links = []
  let tried = 0
  for (const c of cands) {
    if (links.length >= 3 || tried >= (links.length ? 10 : 30)) break
    if (links.length && c.km > Math.max(250, links[0].straight * 3)) break
    const brg = bearing(openLL, net.nodes[c.i])
    if (links.some(l => Math.abs(((brg - l.brg + 540) % 360) - 180) < 55)) continue
    tried++
    const shape = await waterRoute(openLL, net.nodes[c.i], { zooms: [8, 10] })
    if (!shape) continue
    const km = polylineKm(shape)
    if (km > c.km * 3 + 30) continue
    links.push({ node: c.i, shape, km, straight: c.km, brg })
  }
  if (!links.length) return { error: 'no link to the sea lanes' }
  return {
    dock: dockLL, quay: quayLL, path: harbourPath, open: openLL, links,
    dockOffsetKm: haversineKm([port.lon, port.lat], dockLL), pathKm: polylineKm(harbourPath),
  }
}

// ── 3. output ────────────────────────────────────────────────────────────────

const enc = coords => { const out = []; let px = 0, py = 0; for (const [x, y] of coords) { const ix = Math.round(x * 1e5), iy = Math.round(y * 1e5); out.push(ix - px, iy - py); px = ix; py = iy } return out }

function write(net, ports, harbours) {
  const nodes = net.nodes.map(p => p.slice())
  const edges = net.edges.map(e => ({ ...e }))
  const H = {}
  ports.forEach((port, i) => {
    const h = harbours[i]
    if (!h || h.error) return
    const node = nodes.length
    nodes.push(h.open)
    for (const l of h.links) edges.push({ a: node, b: l.node, shape: l.shape, canal: isCanal(l.shape) })
    H[port.en] = { node, dock: h.dock, quay: h.quay, path: enc(h.path) }
  })
  const shapes = []
  const flat = []
  for (const e of edges) { flat.push(e.a, e.b, e.canal ? 1 : 0, e.shape ? shapes.length : -1); if (e.shape) shapes.push(enc(e.shape)) }
  const body = `// GENERATED by scripts/build-sea.mjs. Do not edit by hand; re-run the script instead.
// Sea lanes (Eurostat marnet via searoute-js) and harbour approaches, each checked against the water
// layer of the OpenFreeMap tiles the map is drawn from. Coordinates are integers: degrees x 1e5.
//   nodes:    lon, lat of every lane node
//   edges:    a, b, canal (1 = ship canal, steamers only), shape index or -1
//   shapes:   delta-encoded polylines (from a to b) of lanes that are not plain great-circle arcs
//   harbours: per port (English name): its lane node, the dock (on water), the quay (on land) and the
//             delta-encoded way from the dock out to the node
export interface SeaData {
  laneStepKm: number
  nodes: number[]
  edges: number[]
  shapes: number[][]
  harbours: Record<string, { node: number; dock: [number, number]; quay: [number, number]; path: number[] }>
}
export const SEA: SeaData = {
laneStepKm: ${LANE_STEP_KM},
nodes: ${JSON.stringify(nodes.flatMap(p => [Math.round(p[0] * 1e5), Math.round(p[1] * 1e5)]))},
edges: ${JSON.stringify(flat)},
shapes: ${JSON.stringify(shapes)},
harbours: {
${Object.entries(H).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)},`).join('\n')}
},
}
`
  fs.writeFileSync(path.join(ROOT, 'src/journey/seaData.ts'), body)
  log(`wrote src/journey/seaData.ts: ${nodes.length} nodes, ${edges.length} lanes, ${shapes.length} shapes, ${Object.keys(H).length} harbours, ${(body.length / 1024).toFixed(0)} KB`)
}

// ── main ─────────────────────────────────────────────────────────────────────

const t0 = Date.now()
await wt.init()
const netCache = path.join(wt.cacheDir, 'network.json')
let net
if (process.argv.includes('--reuse-network') && fs.existsSync(netCache)) net = JSON.parse(fs.readFileSync(netCache, 'utf8'))
else { net = await buildNetwork(); fs.writeFileSync(netCache, JSON.stringify(net)) }
// canal flags are worked out afresh on every run (the cached network may predate a change of the boxes)
for (const e of net.edges) e.canal = isCanal(e.shape ?? laneGeom(net.nodes[e.a], net.nodes[e.b]))
await addCanals(net)
log(`network ready: ${net.nodes.length} nodes, ${net.edges.length} lanes (${((Date.now() - t0) / 1000).toFixed(0)} s)`)

const ports = readPorts()
const harbourCache = path.join(wt.cacheDir, 'harbours.json')
const prev = process.argv.includes('--reuse-harbours') && fs.existsSync(harbourCache) ? JSON.parse(fs.readFileSync(harbourCache, 'utf8')) : {}
let done = 0
const harbours = await pool(ports, 5, async port => {
  const key = `${port.en}|${port.lon}|${port.lat}`
  let h = prev[key]
  if (!h || (ONLY && ONLY.includes(port.en))) {
    if (ONLY && !ONLY.includes(port.en)) return null
    try { h = await buildHarbour(port, net) } catch (e) { h = { error: String(e.message ?? e) } }
    prev[key] = h
  }
  done++
  if (h.error) log(`✗ ${port.en}: ${h.error}`)
  else log(`✓ ${port.en}: dock ${h.dockOffsetKm.toFixed(2)} km from the listed point, way out ${h.pathKm.toFixed(1)} km in ${h.path.length} points, ${h.links.length} link(s) ${h.links.map(l => l.km.toFixed(0) + ' km').join(', ')}  [${done}/${ports.length}]`)
  // z12 rasters are many: let them go once in a while (they stay cached on disk)
  if (wt.mem.size > 9000) for (const k of wt.mem.keys()) if (k >= 12 * 2 ** 44) wt.mem.delete(k)
  return h
})
fs.writeFileSync(harbourCache, JSON.stringify(prev))
const failed = ports.filter((_, i) => harbours[i]?.error)
if (REPORT) fs.writeFileSync(REPORT, JSON.stringify({ ports: ports.map((p, i) => ({ ...p, ...(harbours[i] ?? { skipped: true }) })), lost: net.lost }, null, 1))
if (ONLY) { log('partial run (--only): seaData.ts not written'); process.exit(0) }
write(net, ports, harbours)
if (failed.length) { log(`\n${failed.length} port(s) without a harbour approach (fix their point in ports.ts or remove them):\n  ${failed.map(p => p.en).join(', ')}`); process.exitCode = 2 }
log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${wt.fetched} tiles fetched`)
