// Sea-lane routing over the maritime network shipped with searoute-js (Eurostat "marnet").
// We lazy-load the package's network JSON and run our own Dijkstra on it: the package entry point
// is CommonJS, logs to the console and cannot exclude canals, which sailing ships need.
import { haversineKm, type LonLat } from './geo'
import { isOnLand } from './land'

interface Graph {
  xs: Float64Array
  ys: Float64Array
  adj: { to: number; km: number; canal: boolean }[][]
}

let graph: Graph | null = null
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()

export const seaReady = () => graph !== null
export function onSeaReady(f: () => void): () => void {
  listeners.add(f)
  return () => { listeners.delete(f) }
}

// The two ship canals, as drawn (schematically) in the network: steamers may pass, sailing ships go round the capes.
const inCanal = (x: number, y: number) =>
  (x > 32.1 && x < 32.3 && y > 30.9 && y < 31.05) || (x > -79.8 && x < -79.55 && y > 9.1 && y < 9.35)

export function loadSea(): Promise<void> {
  if (graph) return Promise.resolve()
  if (!loading) {
    loading = import('searoute-js/data/marnet_densified.json').then(mod => {
      const fc = ((mod as { default?: unknown }).default ?? mod) as { features: { geometry: { coordinates: LonLat[] } }[] }
      const index = new Map<string, number>()
      const xs: number[] = [], ys: number[] = []
      const adj: Graph['adj'] = []
      const id = (p: LonLat) => {
        const k = p[0].toFixed(4) + ',' + p[1].toFixed(4)
        let i = index.get(k)
        if (i === undefined) { i = xs.length; index.set(k, i); xs.push(p[0]); ys.push(p[1]); adj.push([]) }
        return i
      }
      const link = (a: number, b: number, km: number) => {
        if (a === b) return
        const canal = inCanal(xs[a], ys[a]) && inCanal(xs[b], ys[b])
        adj[a].push({ to: b, km, canal }); adj[b].push({ to: a, km, canal })
      }
      for (const f of fc.features) {
        const c = f.geometry.coordinates
        for (let i = 1; i < c.length; i++) link(id(c[i - 1]), id(c[i]), haversineKm(c[i - 1], c[i]))
      }
      // stitch the antimeridian: nodes at +180 and -180 with the same latitude are the same place
      const east = new Map<string, number>()
      for (let i = 0; i < xs.length; i++) if (xs[i] === 180) east.set(ys[i].toFixed(3), i)
      for (let i = 0; i < xs.length; i++) if (xs[i] === -180) { const j = east.get(ys[i].toFixed(3)); if (j !== undefined) link(i, j, 0.001) }
      graph = { xs: Float64Array.from(xs), ys: Float64Array.from(ys), adj }
      listeners.forEach(f => f())
    }).catch(e => { loading = null; throw e })
  }
  return loading
}

interface Anchor { node: number; km: number }
const anchorCache = new Map<string, Anchor[]>()

/**
 * Where a harbour joins the network: its nearest node, plus a few other close nodes that can be
 * reached without cutting across land (the network is sparse, and the nearest node is not always the useful one).
 */
function anchors(p: LonLat): Anchor[] {
  const key = p[0].toFixed(3) + ',' + p[1].toFixed(3)
  const hit = anchorCache.get(key)
  if (hit) return hit
  const g = graph!
  const all: Anchor[] = []
  for (let i = 0; i < g.xs.length; i++) {
    if (g.adj[i].length === 0) continue
    const km = haversineKm(p, [g.xs[i], g.ys[i]])
    if (km < 400) all.push({ node: i, km })
  }
  if (!all.length) {
    let best = 0, bd = Infinity
    for (let i = 0; i < g.xs.length; i++) { const d = haversineKm(p, [g.xs[i], g.ys[i]]); if (g.adj[i].length && d < bd) { bd = d; best = i } }
    all.push({ node: best, km: bd })
  }
  all.sort((a, b) => a.km - b.km)
  const out = [all[0]]
  const reach = Math.max(160, all[0].km * 3)
  for (let i = 1; i < all.length && out.length < 5 && all[i].km <= reach; i++) {
    const q: LonLat = [g.xs[all[i].node], g.ys[all[i].node]]
    let land = 0
    for (let k = 3; k <= 10; k++) if (isOnLand(p[0] + ((q[0] - p[0]) * k) / 10, p[1] + ((q[1] - p[1]) * k) / 10)) land++
    if (land <= 1) out.push(all[i])
  }
  anchorCache.set(key, out)
  return out
}

interface Tree { dist: Float64Array; prev: Int32Array }
const treeCache = new Map<string, Tree>()

/** Shortest paths from a harbour (through any of its anchors) to every node. Cached. */
function tree(p: LonLat, canals: boolean): Tree {
  const key = p[0].toFixed(3) + ',' + p[1].toFixed(3) + (canals ? 'c' : 'n')
  const hit = treeCache.get(key)
  if (hit) return hit
  const g = graph!
  const n = g.xs.length
  const dist = new Float64Array(n).fill(Infinity)
  const prev = new Int32Array(n).fill(-1)
  // binary heap of [dist, node]
  const hd: number[] = [], hn: number[] = []
  const push = (d: number, v: number) => {
    let i = hd.length
    hd.push(d); hn.push(v)
    while (i > 0) {
      const par = (i - 1) >> 1
      if (hd[par] <= hd[i]) break
      ;[hd[par], hd[i]] = [hd[i], hd[par]]; [hn[par], hn[i]] = [hn[i], hn[par]]
      i = par
    }
  }
  const pop = (): [number, number] => {
    const d = hd[0], v = hn[0]
    const ld = hd.pop()!, lv = hn.pop()!
    if (hd.length) {
      hd[0] = ld; hn[0] = lv
      let i = 0
      for (;;) {
        const l = 2 * i + 1, r = l + 1
        let m = i
        if (l < hd.length && hd[l] < hd[m]) m = l
        if (r < hd.length && hd[r] < hd[m]) m = r
        if (m === i) break
        ;[hd[m], hd[i]] = [hd[i], hd[m]]; [hn[m], hn[i]] = [hn[i], hn[m]]
        i = m
      }
    }
    return [d, v]
  }
  for (const a of anchors(p)) { if (a.km < dist[a.node]) { dist[a.node] = a.km; push(a.km, a.node) } }
  while (hd.length) {
    const [d, u] = pop()
    if (d > dist[u]) continue
    for (const e of g.adj[u]) {
      if (e.canal && !canals) continue
      const nd = d + e.km
      if (nd < dist[e.to]) { dist[e.to] = nd; prev[e.to] = u; push(nd, e.to) }
    }
  }
  const t = { dist, prev }
  if (treeCache.size > 400) treeCache.clear()
  treeCache.set(key, t)
  return t
}

function bestArrival(t: Tree, b: LonLat): { node: number; km: number } {
  let node = -1, km = Infinity
  for (const a of anchors(b)) { const d = t.dist[a.node] + a.km; if (d < km) { km = d; node = a.node } }
  return { node, km }
}

/** Sea distance in km between two harbours (including the hops to the network). Requires loadSea(). */
export function seaDistanceKm(a: LonLat, b: LonLat, canals: boolean): number {
  if (!graph) return NaN
  return bestArrival(tree(a, canals), b).km
}

/** Sea path between two harbours as [lon, lat][] (not unwrapped), or null if unreachable. */
export function seaPath(a: LonLat, b: LonLat, canals: boolean): LonLat[] | null {
  if (!graph) return null
  const g = graph
  const t = tree(a, canals)
  const end = bestArrival(t, b)
  if (end.node < 0 || !isFinite(end.km)) return null
  const rev: LonLat[] = [[b[0], b[1]]]
  for (let j = end.node; j !== -1; j = t.prev[j]) rev.push([g.xs[j], g.ys[j]])
  rev.push([a[0], a[1]])
  return rev.reverse()
}
