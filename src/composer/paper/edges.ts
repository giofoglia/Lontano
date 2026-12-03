// Irregular sheet outlines: deckle, torn, scalloped, perforated, spiral-torn and pinked edges as CSS clip paths.
// The shape of an edge depends only on the distance along it, so a sheet that grows keeps the edges it already has.

export type EdgeKind = 'straight' | 'deckle' | 'scalloped' | 'torn' | 'perf' | 'spiral' | 'pinked'
export type Side = 'top' | 'right' | 'bottom' | 'left'
export type EdgeSpec = Record<Side, EdgeKind>

function h1(i: number, seed: number) {
  let x = Math.imul(i | 0, 374761393) ^ Math.imul(seed | 0, 668265263)
  x = Math.imul(x ^ (x >>> 13), 1274126177)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}
/** smooth 1D value noise, 0..1 */
function sn(t: number, seed: number) {
  const i = Math.floor(t), f = t - i, s = f * f * (3 - 2 * f)
  return h1(i, seed) + (h1(i + 1, seed) - h1(i, seed)) * s
}

/** [distance along the side, inset from the straight edge] pairs for one side. */
function profile(kind: EdgeKind, len: number, seed: number, out: number): [number, number][] {
  const pts: [number, number][] = []
  switch (kind) {
    case 'straight':
      return [[0, 0], [len, 0]]
    case 'deckle': {
      // a mould-made edge: it wanders slowly, thins out in places and is never sharp
      for (let d = 0; d <= len; d += 3) {
        const slow = sn(d / 52, seed), midv = sn(d / 15, seed + 1), fine = sn(d / 5.5, seed + 2)
        const v = 1.6 + slow * 3 + midv * midv * 2.4 + fine * 0.9
        pts.push([d, Math.max(0, v - out)])
      }
      break
    }
    case 'torn': {
      for (let d = 0; d <= len; d += 2.2) {
        const slow = sn(d / 70, seed), midv = sn(d / 17, seed + 1), fine = h1(Math.floor(d / 2.2), seed + 2)
        const v = 2.2 + slow * 7 + midv * 3.4 + fine * fine * 2.2
        pts.push([d, Math.max(0, v - out * 1.6)])
      }
      break
    }
    case 'scalloped': {
      const k = Math.max(1, Math.round(len / 20)), p = len / k
      for (let i = 0; i < k; i++) for (let s = 0; s < 12; s++) {
        const u = s / 12
        pts.push([(i + u) * p, 5 - 5 * Math.sqrt(Math.max(0, 1 - (2 * u - 1) * (2 * u - 1)))])
      }
      pts.push([len, 5])
      break
    }
    case 'pinked': {
      const k = Math.max(1, Math.round(len / 7)), p = len / k
      for (let i = 0; i < k; i++) { pts.push([i * p, 3.2]); pts.push([(i + 0.5) * p, 0]) }
      pts.push([len, 3.2])
      break
    }
    case 'perf': {
      // a tear along a line of round perforations: small bites, a few torn a little deeper
      const p = 6.4
      for (let d = 0; d <= len; d += 0.8) {
        const i = Math.floor(d / p), u = d / p - i
        const deep = 1.6 + h1(i, seed) * 1.5
        const v = u < 0.52 ? Math.sin((u / 0.52) * Math.PI) * deep : h1(Math.floor(d / 0.8), seed + 1) * 0.5
        pts.push([d, Math.max(0, v + 0.3 - out * 0.3)])
      }
      break
    }
    case 'spiral': {
      // a page pulled off a spiral binding: square holes, most of them ripped open to the edge
      const p = 15.5
      const n = Math.floor(len / p)
      const start = (len - n * p) / 2
      pts.push([0, 0.4])
      for (let i = 0; i < n; i++) {
        const a = start + i * p + 4.2, b = a + 6.4
        const depth = 8.5 + h1(i, seed) * 1.2
        const j = (k: number) => (h1(i * 7 + k, seed + 5) - 0.5) * 1.8
        pts.push([a - 1.2 + j(1), 0.3 + h1(i, seed + 6) * 0.8])
        pts.push([a + j(2) * 0.6, 2.5 + j(3)])
        pts.push([a + 0.4, depth - 1]); pts.push([a + 1.4, depth]); pts.push([b - 1.4, depth]); pts.push([b - 0.4, depth - 1])
        pts.push([b + j(4) * 0.6, 2.2 + j(5)])
        pts.push([b + 1.4 + j(6), 0.2 + h1(i, seed + 7) * 0.9])
      }
      pts.push([len, 0.4])
      break
    }
  }
  return pts
}

function path(spec: EdgeSpec, w: number, h: number, seed: number, out: number): string {
  const f = (n: number) => (Math.round(n * 10) / 10).toString()
  const parts: string[] = []
  const side = (s: Side, len: number, map: (d: number, v: number) => [number, number], k: number) => {
    const pts = profile(spec[s], len, seed + k, out)
    for (const [d, v] of pts) { const [x, y] = map(d, v); parts.push(f(x) + ',' + f(y)) }
  }
  side('top', w, (d, v) => [d, v], 11)
  side('right', h, (d, v) => [w - v, d], 23)
  side('bottom', w, (d, v) => [w - d, h - v], 37)
  side('left', h, (d, v) => [v, h - d], 51)
  return `path('M${parts.join('L')}Z')`
}

export function isStraight(spec: EdgeSpec) {
  return spec.top === 'straight' && spec.right === 'straight' && spec.bottom === 'straight' && spec.left === 'straight'
}

/** CSS clip-path for the sheet, or undefined when all four edges are straight. */
export function sheetClip(spec: EdgeSpec, w: number, h: number, seed: number): string | undefined {
  return isStraight(spec) ? undefined : path(spec, w, h, seed, 0)
}

/** A slightly larger outline with different jitter: the thin feathery fringe of a deckle or torn edge. */
export function fringeClip(spec: EdgeSpec, w: number, h: number, seed: number): string | undefined {
  const soft = (['top', 'right', 'bottom', 'left'] as Side[]).some(s => spec[s] === 'deckle' || spec[s] === 'torn')
  return soft ? path(spec, w, h, seed + 1000, 1.7) : undefined
}
