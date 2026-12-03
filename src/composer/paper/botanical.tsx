// Hand-painted botanical motifs: plain SVG shapes with translucent washes (no filters), meant to be multiplied onto paper.
import type { ReactNode } from 'react'
import { rng, shade } from '../geometry'

const f = (n: number) => Math.round(n * 10) / 10
const tr = (x: number, y: number, a = 0, s = 1) => `translate(${f(x)} ${f(y)})${a ? ` rotate(${f(a)})` : ''}${s !== 1 ? ` scale(${f(s * 100) / 100})` : ''}`

export const GREENS = ['#7c9160', '#8ea06c', '#6a8558', '#93a67a', '#5f7d52']

/** A simple pointed leaf along +x, with a darker wash at the base and a midrib. */
export function Leaf({ x, y, a = 0, L = 20, w = 6, c = GREENS[0], o = 0.78 }: { x: number; y: number; a?: number; L?: number; w?: number; c?: string; o?: number }) {
  const d = `M0 0 C${f(L * 0.22)} ${f(-w)} ${f(L * 0.68)} ${f(-w)} ${f(L)} 0 C${f(L * 0.7)} ${f(w * 0.85)} ${f(L * 0.25)} ${f(w * 0.85)} 0 0Z`
  return (
    <g transform={tr(x, y, a)}>
      <path d={d} fill={c} opacity={o} />
      <path d={`M0 0 C${f(L * 0.2)} ${f(-w * 0.55)} ${f(L * 0.5)} ${f(-w * 0.5)} ${f(L * 0.62)} 0 C${f(L * 0.45)} ${f(w * 0.3)} ${f(L * 0.2)} ${f(w * 0.3)} 0 0Z`} fill={shade(c, -0.25)} opacity={o * 0.4} />
      <path d={`M1 0 Q${f(L / 2)} ${f(-w * 0.12)} ${f(L - 1)} 0`} stroke={shade(c, -0.4)} strokeWidth=".5" fill="none" opacity=".55" />
    </g>
  )
}

/** Heart-shaped violet leaf, stem at the origin, pointing along -y. */
export function HeartLeaf({ x, y, a = 0, s = 12, c = GREENS[2] }: { x: number; y: number; a?: number; s?: number; c?: string }) {
  return (
    <g transform={tr(x, y, a)}>
      <path d={`M0 0 C${f(-s * 1.15)} ${f(-s * 0.35)} ${f(-s)} ${f(-s * 1.5)} 0 ${f(-s * 1.45)} C${f(s)} ${f(-s * 1.5)} ${f(s * 1.15)} ${f(-s * 0.35)} 0 0Z`} fill={c} opacity=".72" />
      <path d={`M0 0 V${f(-s * 1.3)} M0 ${f(-s * 0.3)} L${f(-s * 0.6)} ${f(-s * 0.9)} M0 ${f(-s * 0.3)} L${f(s * 0.6)} ${f(-s * 0.9)}`} stroke={shade(c, -0.4)} strokeWidth=".45" fill="none" opacity=".5" />
    </g>
  )
}

export function Rose({ x, y, r, c = '#d58d93', a = 0 }: { x: number; y: number; r: number; c?: string; a?: number }) {
  const deep = shade(c, -0.28), pale = shade(c, 0.3)
  return (
    <g transform={tr(x, y, a)}>
      {[0, 72, 144, 216, 288].map(k => <circle key={k} cx="0" cy={f(-r * 0.56)} r={f(r * 0.52)} fill={pale} opacity=".62" transform={`rotate(${k})`} />)}
      {[0, 72, 144, 216, 288].map(k => <path key={k} d={`M${f(-r * 0.42)} ${f(-r * 0.86)} A${f(r * 0.52)} ${f(r * 0.52)} 0 0 1 ${f(r * 0.42)} ${f(-r * 0.86)}`} stroke={deep} strokeWidth=".55" fill="none" opacity=".4" transform={`rotate(${k + 8})`} />)}
      {[36, 108, 180, 252, 324].map(k => <circle key={k} cx="0" cy={f(-r * 0.3)} r={f(r * 0.4)} fill={c} opacity=".6" transform={`rotate(${k})`} />)}
      <circle r={f(r * 0.3)} fill={deep} opacity=".55" />
      <path d={`M${f(-r * 0.08)} ${f(r * 0.02)} a${f(r * 0.1)} ${f(r * 0.1)} 0 1 1 ${f(r * 0.16)} ${f(r * 0.06)} a${f(r * 0.2)} ${f(r * 0.2)} 0 1 1 ${f(-r * 0.32)} ${f(-r * 0.1)} a${f(r * 0.3)} ${f(r * 0.3)} 0 0 1 ${f(r * 0.5)} ${f(-r * 0.1)}`} stroke={shade(c, -0.5)} strokeWidth=".7" fill="none" opacity=".6" strokeLinecap="round" />
    </g>
  )
}

export function Bud({ x, y, a = 0, s = 1, c = '#d58d93' }: { x: number; y: number; a?: number; s?: number; c?: string }) {
  return (
    <g transform={tr(x, y, a, s)}>
      <path d="M0 0 C-4 -3 -4.5 -10 0 -14 C4.5 -10 4 -3 0 0Z" fill={c} opacity=".8" />
      <path d="M0 -2 C-1 -6 0 -10 0 -13" stroke={shade(c, -0.4)} strokeWidth=".5" fill="none" opacity=".6" />
      <path d="M0 0 C-4 -1 -5 -5 -4.5 -8 C-2 -6 -1 -3 0 0 C1 -3 2 -6 4.5 -8 C5 -5 4 -1 0 0Z" fill={GREENS[2]} opacity=".85" />
    </g>
  )
}

/** Five-petalled blossom (apple, forget-me-not...). */
export function Blossom({ x, y, r, c, eye = '#d9ae3c', a = 0 }: { x: number; y: number; r: number; c: string; eye?: string; a?: number }) {
  return (
    <g transform={tr(x, y, a)}>
      {[0, 72, 144, 216, 288].map(k => <ellipse key={k} cx="0" cy={f(-r * 0.56)} rx={f(r * 0.42)} ry={f(r * 0.5)} fill={c} opacity=".75" transform={`rotate(${k})`} />)}
      <circle r={f(r * 0.24)} fill={eye} />
      <circle r={f(r * 0.1)} fill={shade(eye, -0.35)} opacity=".7" />
    </g>
  )
}

export function CherryBlossom({ x, y, r, a = 0, c = '#f0bcc6' }: { x: number; y: number; r: number; a?: number; c?: string }) {
  const petal = `M0 0 C${f(-r * 0.55)} ${f(-r * 0.3)} ${f(-r * 0.5)} ${f(-r * 0.92)} ${f(-r * 0.09)} ${f(-r)} L0 ${f(-r * 0.86)} L${f(r * 0.09)} ${f(-r)} C${f(r * 0.5)} ${f(-r * 0.92)} ${f(r * 0.55)} ${f(-r * 0.3)} 0 0Z`
  const st = [0, 60, 120, 180, 240, 300].map(k => { const q = (k * Math.PI) / 180; return `M0 0 L${f(Math.cos(q) * r * 0.36)} ${f(Math.sin(q) * r * 0.36)}` }).join('')
  return (
    <g transform={tr(x, y, a)}>
      {[0, 72, 144, 216, 288].map(k => <path key={k} d={petal} fill={c} opacity=".78" transform={`rotate(${k})`} />)}
      <circle r={f(r * 0.3)} fill="#d9788f" opacity=".5" />
      <path d={st} stroke="#a8455c" strokeWidth=".45" opacity=".8" />
      {[0, 60, 120, 180, 240, 300].map(k => <circle key={k} cx={f(Math.cos((k * Math.PI) / 180) * r * 0.38)} cy={f(Math.sin((k * Math.PI) / 180) * r * 0.38)} r={f(Math.max(0.5, r * 0.055))} fill="#c9973a" />)}
    </g>
  )
}

export function Violet({ x, y, r, a = 0, c = '#6f4fa3' }: { x: number; y: number; r: number; a?: number; c?: string }) {
  const light = shade(c, 0.3), deep = shade(c, -0.25)
  return (
    <g transform={tr(x, y, a)}>
      <ellipse cx={f(-r * 0.32)} cy={f(-r * 0.46)} rx={f(r * 0.4)} ry={f(r * 0.5)} fill={deep} opacity=".8" transform={`rotate(-18 ${f(-r * 0.32)} ${f(-r * 0.46)})`} />
      <ellipse cx={f(r * 0.32)} cy={f(-r * 0.46)} rx={f(r * 0.4)} ry={f(r * 0.5)} fill={deep} opacity=".8" transform={`rotate(18 ${f(r * 0.32)} ${f(-r * 0.46)})`} />
      <ellipse cx={f(-r * 0.56)} cy={f(r * 0.08)} rx={f(r * 0.42)} ry={f(r * 0.34)} fill={c} opacity=".78" transform={`rotate(-12 ${f(-r * 0.56)} ${f(r * 0.08)})`} />
      <ellipse cx={f(r * 0.56)} cy={f(r * 0.08)} rx={f(r * 0.42)} ry={f(r * 0.34)} fill={c} opacity=".78" transform={`rotate(12 ${f(r * 0.56)} ${f(r * 0.08)})`} />
      <ellipse cx="0" cy={f(r * 0.5)} rx={f(r * 0.46)} ry={f(r * 0.44)} fill={light} opacity=".85" />
      <path d={`M0 ${f(r * 0.1)} V${f(r * 0.62)} M0 ${f(r * 0.1)} L${f(-r * 0.2)} ${f(r * 0.56)} M0 ${f(r * 0.1)} L${f(r * 0.2)} ${f(r * 0.56)}`} stroke={shade(c, -0.55)} strokeWidth=".5" opacity=".75" />
      <circle cy={f(r * 0.04)} r={f(r * 0.15)} fill="#e7c14a" />
    </g>
  )
}

export function Poppy({ x, y, r, a = 0, c = '#cf4a32' }: { x: number; y: number; r: number; a?: number; c?: string }) {
  const dots = Array.from({ length: 10 }, (_, i) => { const q = (i / 10) * Math.PI * 2; return [Math.cos(q) * r * 0.27, Math.sin(q) * r * 0.27] })
  return (
    <g transform={tr(x, y, a)}>
      <ellipse cx="0" cy={f(-r * 0.42)} rx={f(r * 0.62)} ry={f(r * 0.55)} fill={c} opacity=".7" />
      <ellipse cx={f(-r * 0.42)} cy={f(r * 0.05)} rx={f(r * 0.56)} ry={f(r * 0.62)} fill={shade(c, 0.1)} opacity=".72" />
      <ellipse cx={f(r * 0.42)} cy={f(r * 0.05)} rx={f(r * 0.56)} ry={f(r * 0.62)} fill={shade(c, -0.08)} opacity=".72" />
      <ellipse cx="0" cy={f(r * 0.4)} rx={f(r * 0.6)} ry={f(r * 0.52)} fill={c} opacity=".75" />
      <path d={`M${f(-r * 0.5)} ${f(-r * 0.75)} Q0 ${f(-r * 1.05)} ${f(r * 0.5)} ${f(-r * 0.75)} M${f(-r * 0.9)} ${f(-r * 0.2)} Q${f(-r * 1.02)} ${f(r * 0.2)} ${f(-r * 0.7)} ${f(r * 0.55)}`} stroke={shade(c, -0.4)} strokeWidth=".5" fill="none" opacity=".45" />
      <circle r={f(r * 0.34)} fill="#2a1a22" opacity=".72" />
      {dots.map(([dx, dy], i) => <circle key={i} cx={f(dx)} cy={f(dy)} r={f(Math.max(0.5, r * 0.05))} fill="#1c1218" />)}
      <circle r={f(r * 0.13)} fill="#8a9a58" />
    </g>
  )
}

export function Cornflower({ x, y, r, a = 0, c = '#4f73b8' }: { x: number; y: number; r: number; a?: number; c?: string }) {
  const petal = `M0 0 L${f(-r * 0.2)} ${f(-r * 0.78)} L${f(-r * 0.07)} ${f(-r * 0.68)} L0 ${f(-r)} L${f(r * 0.07)} ${f(-r * 0.68)} L${f(r * 0.2)} ${f(-r * 0.78)}Z`
  return (
    <g transform={tr(x, y, a)}>
      {[0, 40, 80, 120, 160, 200, 240, 280, 320].map(k => <path key={k} d={petal} fill={k % 80 ? c : shade(c, 0.15)} opacity=".8" transform={`rotate(${k})`} />)}
      <circle r={f(r * 0.24)} fill="#5a3a80" opacity=".9" />
      <circle r={f(r * 0.1)} fill="#2f2350" />
    </g>
  )
}

export function Daisy({ x, y, r, a = 0 }: { x: number; y: number; r: number; a?: number }) {
  return (
    <g transform={tr(x, y, a)}>
      {Array.from({ length: 13 }, (_, i) => <ellipse key={i} cx="0" cy={f(-r * 0.6)} rx={f(r * 0.13)} ry={f(r * 0.4)} fill="#f1efe6" stroke="#a9a48c" strokeWidth=".45" transform={`rotate(${f((i * 360) / 13)})`} />)}
      <circle r={f(r * 0.26)} fill="#e0b437" />
      <circle r={f(r * 0.13)} fill="#c88f24" opacity=".8" />
    </g>
  )
}

/** A hanging raceme of wisteria, top at the origin. */
export function Wisteria({ x, y, L, w = 13, seed = 1, a = 0 }: { x: number; y: number; L: number; w?: number; seed?: number; a?: number }) {
  const r = rng(seed * 31 + 5)
  const rows = Math.max(4, Math.round(L / 7))
  const out: ReactNode[] = []
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1)
    const half = w * Math.pow(1 - t, 0.75) + 1.5
    const n = half > 9 ? 3 : half > 4 ? 2 : 1
    const col = t < 0.35 ? '#b9a6dc' : t < 0.7 ? '#9580c8' : '#6f5aa8'
    for (let k = 0; k < n; k++) {
      const px = n === 1 ? (r() - 0.5) * 2 : ((k / (n - 1)) * 2 - 1) * half * (0.7 + r() * 0.4)
      const size = (1 - t * 0.55) * (0.85 + r() * 0.3)
      out.push(<ellipse key={i + '-' + k} cx={f(px + Math.sin(t * 2.4) * 3)} cy={f(t * L + (r() - 0.5) * 3)} rx={f(4.3 * size)} ry={f(5.6 * size)} fill={r() < 0.25 ? shade(col, 0.2) : col} opacity={f(0.62 + r() * 0.25)} transform={`rotate(${f((r() - 0.5) * 60)} ${f(px)} ${f(t * L)})`} />)
    }
  }
  return (
    <g transform={tr(x, y, a)}>
      <path d={`M0 -4 Q3 ${f(L * 0.5)} ${f(Math.sin(2.4) * 3)} ${f(L)}`} stroke="#7d8d5c" strokeWidth=".8" fill="none" opacity=".7" />
      {out}
    </g>
  )
}

/** Holly leaf along +x with a glossy rib. */
export function Holly({ x, y, a = 0, L = 30, w = 9, c = '#2f5d3c' }: { x: number; y: number; a?: number; L?: number; w?: number; c?: string }) {
  const side = (s: number) => `Q${f(L * 0.08)} ${f(-w * 0.5 * s)} ${f(L * 0.16)} ${f(-w * s)} Q${f(L * 0.3)} ${f(-w * 0.28 * s)} ${f(L * 0.44)} ${f(-w * 0.98 * s)} Q${f(L * 0.57)} ${f(-w * 0.26 * s)} ${f(L * 0.72)} ${f(-w * 0.8 * s)} Q${f(L * 0.84)} ${f(-w * 0.2 * s)} ${f(L)} 0`
  const back = `Q${f(L * 0.84)} ${f(w * 0.2)} ${f(L * 0.72)} ${f(w * 0.8)} Q${f(L * 0.57)} ${f(w * 0.26)} ${f(L * 0.44)} ${f(w * 0.98)} Q${f(L * 0.3)} ${f(w * 0.28)} ${f(L * 0.16)} ${f(w)} Q${f(L * 0.08)} ${f(w * 0.5)} 0 0`
  return (
    <g transform={tr(x, y, a)}>
      <path d={`M0 0 ${side(1)} ${back}Z`} fill={c} opacity=".88" />
      <path d={`M0 0 ${side(1)} L0 0Z`} fill={shade(c, 0.22)} opacity=".5" />
      <path d={`M0 0 H${f(L - 1)}`} stroke={shade(c, 0.5)} strokeWidth=".6" opacity=".7" />
    </g>
  )
}

export function Berries({ x, y, r = 3.2, c = '#b5261f', n = 3, a = 0 }: { x: number; y: number; r?: number; c?: string; n?: number; a?: number }) {
  const pos = [[0, 0], [r * 1.7, r * 0.6], [r * 0.6, r * 1.8], [-r * 1.3, r * 1.3], [r * 2.2, -r * 1.2]].slice(0, n)
  return (
    <g transform={tr(x, y, a)}>
      {pos.map(([dx, dy], i) => (
        <g key={i} transform={`translate(${f(dx)} ${f(dy)})`}>
          <circle r={f(r)} fill={c} />
          <circle cx={f(-r * 0.3)} cy={f(-r * 0.32)} r={f(r * 0.3)} fill={shade(c, 0.55)} opacity=".8" />
          <circle cx={f(r * 0.35)} cy={f(r * 0.3)} r={f(r * 0.16)} fill={shade(c, -0.6)} />
        </g>
      ))}
    </g>
  )
}

/** A fir twig along +x: one path for the stem and all the needles. */
export function FirTwig({ x, y, a = 0, L = 60, c = '#3c6148' }: { x: number; y: number; a?: number; L?: number; c?: string }) {
  let d = `M0 0 H${f(L)}`
  const n = Math.round(L / 3.2)
  for (let i = 1; i < n; i++) {
    const px = (i / n) * L, len = 9 * (1 - (i / n) * 0.55) + 2
    d += `M${f(px)} 0 l${f(len * 0.62)} ${f(-len * 0.78)} M${f(px)} 0 l${f(len * 0.62)} ${f(len * 0.78)}`
  }
  return (
    <g transform={tr(x, y, a)}>
      <path d={d} stroke={c} strokeWidth="1" fill="none" strokeLinecap="round" opacity=".85" />
      <path d={`M0 0 H${f(L)}`} stroke="#6b5234" strokeWidth="1.3" opacity=".7" />
    </g>
  )
}

export function PineCone({ x, y, a = 0, s = 1 }: { x: number; y: number; a?: number; s?: number }) {
  let d = ''
  for (let i = 0; i < 6; i++) for (let k = -2; k <= 2; k++) {
    const yy = 2 + i * 4.2, half = 7.5 * Math.sin(((i + 0.6) / 6.4) * Math.PI)
    const xx = (k / 2) * half + (i % 2 ? 1.6 : -1.6)
    if (Math.abs(xx) > half) continue
    d += `M${f(xx - 2.6)} ${f(yy)} q2.6 3.6 5.2 0`
  }
  return (
    <g transform={tr(x, y, a, s)}>
      <ellipse cx="0" cy="13" rx="8.5" ry="14" fill="#8a6238" opacity=".8" />
      <path d={d} stroke="#4a3018" strokeWidth=".8" fill="none" opacity=".8" />
    </g>
  )
}

const MAPLE = [[0, -1], [0.12, -0.6], [0.32, -0.72], [0.28, -0.4], [0.64, -0.5], [0.5, -0.18], [0.94, -0.06], [0.62, 0.14], [0.72, 0.32], [0.36, 0.3], [0.3, 0.5], [0.07, 0.4], [0, 0.95]]
export function MapleLeaf({ x, y, s, a = 0, c = '#c2622b' }: { x: number; y: number; s: number; a?: number; c?: string }) {
  const right = MAPLE.map(([px, py]) => `${f(px * s)},${f(py * s)}`)
  const left = MAPLE.slice(1, -1).reverse().map(([px, py]) => `${f(-px * s)},${f(py * s)}`)
  return (
    <g transform={tr(x, y, a)}>
      <path d={`M${right.join('L')}L${left.join('L')}Z`} fill={c} opacity=".78" strokeLinejoin="round" stroke={c} strokeWidth="1" />
      <path d={`M0 ${f(s * 0.95)} V${f(-s * 0.85)} M0 ${f(s * 0.3)} L${f(s * 0.8)} ${f(-s * 0.08)} M0 ${f(s * 0.3)} L${f(-s * 0.8)} ${f(-s * 0.08)} M0 ${f(s * 0.1)} L${f(s * 0.52)} ${f(-s * 0.42)} M0 ${f(s * 0.1)} L${f(-s * 0.52)} ${f(-s * 0.42)}`} stroke={shade(c, -0.45)} strokeWidth=".5" fill="none" opacity=".6" />
      <path d={`M0 ${f(s * 0.9)} v${f(s * 0.45)}`} stroke={shade(c, -0.45)} strokeWidth=".9" opacity=".8" />
    </g>
  )
}

export function OakLeaf({ x, y, L, a = 0, c = '#a8742c' }: { x: number; y: number; L: number; a?: number; c?: string }) {
  const W = L * 0.3
  const top: string[] = [], bot: string[] = []
  const n = 26
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const w = W * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.95 + 0.04)), 0.7) * (0.62 + 0.38 * Math.cos(t * Math.PI * 2 * 4.2))
    top.push(`${f(t * L)},${f(-w)}`); bot.push(`${f(t * L)},${f(w)}`)
  }
  return (
    <g transform={tr(x, y, a)}>
      <path d={`M${top.join('L')}L${bot.reverse().join('L')}Z`} fill={c} opacity=".78" strokeLinejoin="round" stroke={c} strokeWidth=".8" />
      <path d={`M${f(-L * 0.12)} 0 H${f(L * 0.94)}` + [0.2, 0.42, 0.64, 0.82].map(t => `M${f(t * L)} 0 l${f(L * 0.08)} ${f(-W * 0.6)} M${f(t * L)} 0 l${f(L * 0.08)} ${f(W * 0.6)}`).join('')} stroke={shade(c, -0.45)} strokeWidth=".5" fill="none" opacity=".6" />
    </g>
  )
}

export function Acorn({ x, y, a = 0, s = 1 }: { x: number; y: number; a?: number; s?: number }) {
  return (
    <g transform={tr(x, y, a, s)}>
      <ellipse cx="0" cy="6" rx="4.4" ry="6.4" fill="#b08442" opacity=".9" />
      <path d="M-2 4 Q-2.6 8 -1 11" stroke="#e2c88c" strokeWidth=".9" fill="none" opacity=".7" />
      <path d="M-5.2 2.4 Q0 -5.5 5.2 2.4 Q0 4 -5.2 2.4Z" fill="#6f4d28" />
      <path d="M0 -2.6 v-3" stroke="#6f4d28" strokeWidth="1" />
    </g>
  )
}

/** An ear of wheat growing along -y from the origin. */
export function Wheat({ x, y, a = 0, L = 90, c = '#c8a148' }: { x: number; y: number; a?: number; L?: number; c?: string }) {
  const grains: ReactNode[] = []
  let awns = ''
  const n = 7
  for (let i = 0; i < n; i++) {
    const yy = -L + 8 + i * 6.2
    for (const s of [-1, 1]) {
      grains.push(<ellipse key={i + '_' + s} cx={f(s * 3.1)} cy={f(yy)} rx="2.3" ry="4.6" fill={c} stroke={shade(c, -0.3)} strokeWidth=".4" opacity=".9" transform={`rotate(${s * -24} ${f(s * 3.1)} ${f(yy)})`} />)
      awns += `M${f(s * 4)} ${f(yy - 4)} l${f(s * 5)} ${f(-15 - i)}`
    }
  }
  return (
    <g transform={tr(x, y, a)}>
      <path d={`M0 0 Q${f(L * 0.04)} ${f(-L * 0.5)} 0 ${f(-L + 8)}`} stroke={shade(c, -0.15)} strokeWidth="1.1" fill="none" opacity=".85" />
      <path d={awns + `M0 ${f(-L + 4)} v-16`} stroke={shade(c, -0.1)} strokeWidth=".45" fill="none" opacity=".8" />
      <ellipse cx="0" cy={f(-L + 3)} rx="2.2" ry="4.6" fill={c} stroke={shade(c, -0.3)} strokeWidth=".4" />
      {grains}
    </g>
  )
}

/** A lavender spike growing along -y from the origin. */
export function Lavender({ x, y, a = 0, L = 80, c = '#7c66b4' }: { x: number; y: number; a?: number; L?: number; c?: string }) {
  const out: ReactNode[] = []
  for (let i = 0; i < 7; i++) {
    const yy = -L + 3 + i * 5.6, s = 0.55 + (i / 6) * 0.5
    out.push(<ellipse key={'l' + i} cx={f(-2.6 * s)} cy={f(yy)} rx={f(2.1 * s)} ry={f(3.4 * s)} fill={c} opacity=".82" transform={`rotate(-22 ${f(-2.6 * s)} ${f(yy)})`} />)
    out.push(<ellipse key={'r' + i} cx={f(2.6 * s)} cy={f(yy + 1.4)} rx={f(2.1 * s)} ry={f(3.4 * s)} fill={shade(c, i % 2 ? 0.16 : -0.1)} opacity=".82" transform={`rotate(22 ${f(2.6 * s)} ${f(yy + 1.4)})`} />)
  }
  return (
    <g transform={tr(x, y, a)}>
      <path d={`M0 0 Q${f(-L * 0.03)} ${f(-L * 0.5)} 0 ${f(-L + 2)}`} stroke="#8d9a78" strokeWidth=".9" fill="none" opacity=".9" />
      <path d={`M0 ${f(-L * 0.22)} q-7 -3 -11 -12 M0 ${f(-L * 0.34)} q6 -3 9 -11`} stroke="#8d9a78" strokeWidth="1.2" fill="none" opacity=".7" strokeLinecap="round" />
      {out}
    </g>
  )
}

export function Bee({ x, y, a = 0, s = 1 }: { x: number; y: number; a?: number; s?: number }) {
  return (
    <g transform={tr(x, y, a, s)}>
      <ellipse cx="-3" cy="-5" rx="5.4" ry="3" fill="#cfd8dc" stroke="#7a868c" strokeWidth=".4" opacity=".75" transform="rotate(-28 -3 -5)" />
      <ellipse cx="3.5" cy="-5.4" rx="5.4" ry="3" fill="#cfd8dc" stroke="#7a868c" strokeWidth=".4" opacity=".75" transform="rotate(24 3.5 -5.4)" />
      <ellipse rx="6.4" ry="3.8" fill="#d9a92e" />
      <path d="M-2.4 -3.5 V3.5 M0.8 -3.7 V3.7 M3.8 -3 V3" stroke="#2c2118" strokeWidth="1.5" />
      <circle cx="-6.6" r="2.3" fill="#2c2118" />
    </g>
  )
}

export function Snowflake({ x, y, r, a = 0, c = '#8fa9c4' }: { x: number; y: number; r: number; a?: number; c?: string }) {
  let d = ''
  for (let k = 0; k < 6; k++) {
    const q = (k * Math.PI) / 3, cx = Math.cos(q), sy = Math.sin(q)
    d += `M0 0 L${f(cx * r)} ${f(sy * r)}`
    for (const t of [0.5, 0.75]) for (const s of [-1, 1]) {
      const q2 = q + s * 0.9
      d += `M${f(cx * r * t)} ${f(sy * r * t)} l${f(Math.cos(q2) * r * 0.24)} ${f(Math.sin(q2) * r * 0.24)}`
    }
  }
  return <path d={d} transform={tr(x, y, a)} stroke={c} strokeWidth=".7" fill="none" strokeLinecap="round" opacity=".75" />
}

/** A woody branch through the given points, drawn as a tapering double stroke. */
export function Branch({ d, w = 2.4, c = '#6b4a34' }: { d: string; w?: number; c?: string }) {
  return (
    <>
      <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" opacity=".75" />
      <path d={d} stroke={shade(c, 0.35)} strokeWidth={w * 0.35} fill="none" strokeLinecap="round" opacity=".5" />
    </>
  )
}

export function Stem({ d, c = '#7d8d62', w = 1.2 }: { d: string; c?: string; w?: number }) {
  return <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" opacity=".85" />
}

/** A silk ribbon bow centred on the origin. */
export function Bow({ x, y, s = 1, c = '#b5455e', a = 0 }: { x: number; y: number; s?: number; c?: string; a?: number }) {
  const hi = shade(c, 0.35), lo = shade(c, -0.3)
  return (
    <g transform={tr(x, y, a, s)}>
      <path d="M-4 3 C-14 14 -20 26 -17 42 L-10 36 L-5 44 C-6 30 -2 16 2 5Z" fill={c} />
      <path d="M4 3 C13 12 21 24 20 40 L13 35 L7 43 C8 30 4 16 -1 5Z" fill={lo} />
      <path d="M-4 3 C-14 14 -20 26 -17 42" stroke={hi} strokeWidth="1" fill="none" opacity=".6" />
      <path d="M0 0 C-12 -20 -42 -22 -44 -4 C-45 12 -18 12 0 2Z" fill={c} />
      <path d="M0 0 C12 -20 42 -22 44 -4 C45 12 18 12 0 2Z" fill={c} />
      <path d="M-3 1 C-14 -8 -32 -10 -37 -3 C-38 5 -20 6 -3 1Z" fill={lo} opacity=".75" />
      <path d="M3 1 C14 -8 32 -10 37 -3 C38 5 20 6 3 1Z" fill={lo} opacity=".75" />
      <path d="M-6 -6 C-16 -17 -36 -17 -41 -6" stroke={hi} strokeWidth="1.6" fill="none" opacity=".7" strokeLinecap="round" />
      <path d="M6 -6 C16 -17 36 -17 41 -6" stroke={hi} strokeWidth="1.6" fill="none" opacity=".7" strokeLinecap="round" />
      <rect x="-5.5" y="-6" width="11" height="12" rx="3.5" fill={c} stroke={lo} strokeWidth=".8" />
      <path d="M-2.5 -4 V4" stroke={hi} strokeWidth="1.2" opacity=".7" strokeLinecap="round" />
    </g>
  )
}

export function Heart({ x, y, s = 6, c = '#c2546a', a = 0, o = 0.8 }: { x: number; y: number; s?: number; c?: string; a?: number; o?: number }) {
  return <path transform={tr(x, y, a)} d={`M0 ${f(s * 0.9)} C${f(-s * 1.5)} ${f(-s * 0.2)} ${f(-s * 0.7)} ${f(-s * 1.2)} 0 ${f(-s * 0.4)} C${f(s * 0.7)} ${f(-s * 1.2)} ${f(s * 1.5)} ${f(-s * 0.2)} 0 ${f(s * 0.9)}Z`} fill={c} opacity={o} />
}

// ---------------- compositions ----------------

function RoseCorner() {
  return (
    <g>
      <Stem d="M10 158 C14 96 42 42 158 10" w={1.5} />
      <Stem d="M30 88 C52 90 72 82 86 64" /><Stem d="M70 38 C84 52 100 56 120 50" /><Stem d="M20 120 C36 124 46 118 54 108" w={0.9} />
      <Leaf x={14} y={132} a={-58} L={24} w={7} /><Leaf x={18} y={110} a={-150} L={18} w={6} c={GREENS[1]} /><Leaf x={34} y={72} a={-30} L={24} w={7} c={GREENS[2]} />
      <Leaf x={54} y={48} a={-128} L={20} w={6} /><Leaf x={98} y={26} a={-18} L={24} w={7} c={GREENS[1]} /><Leaf x={124} y={18} a={-152} L={18} w={5.5} c={GREENS[3]} />
      <Leaf x={62} y={86} a={24} L={18} w={6} c={GREENS[3]} /><Leaf x={98} y={56} a={42} L={16} w={5} /><Leaf x={52} y={110} a={-10} L={16} w={5} c={GREENS[4]} />
      <Leaf x={142} y={14} a={30} L={15} w={4.5} c={GREENS[2]} />
      <Rose x={38} y={40} r={21} />
      <Rose x={88} y={66} r={13} c="#e3aa9d" a={30} />
      <Rose x={120} y={50} r={9.5} c="#d99aa8" a={70} />
      <Bud x={12} y={160} a={186} /><Bud x={160} y={9} a={78} c="#e3aa9d" /><Bud x={56} y={108} a={128} s={0.8} />
      <Blossom x={66} y={18} r={5} c="#9db6d8" /><Blossom x={20} y={66} r={4.5} c="#9db6d8" /><Blossom x={76} y={12} r={3.6} c="#b9c9e2" />
    </g>
  )
}

function VioletSpray() {
  // an L-shaped bunch hugging a bottom-left corner at the origin (0,0 = the corner; y grows upwards as negative)
  return (
    <g>
      <Stem d="M6 -4 C10 -40 12 -80 22 -128" c="#7b8f66" /><Stem d="M6 -4 C22 -30 30 -60 44 -84" c="#7b8f66" /><Stem d="M6 -4 C40 -14 80 -18 122 -30" c="#7b8f66" /><Stem d="M6 -4 C30 -22 56 -36 82 -58" c="#7b8f66" />
      <Stem d="M6 -4 C60 -6 110 -8 160 -16" c="#7b8f66" w={1} />
      <HeartLeaf x={10} y={-10} a={-40} s={17} /><HeartLeaf x={16} y={-8} a={38} s={19} c={GREENS[0]} /><HeartLeaf x={8} y={-50} a={-12} s={13} c={GREENS[4]} /><HeartLeaf x={64} y={-10} a={70} s={14} c={GREENS[1]} />
      <HeartLeaf x={110} y={-10} a={84} s={10} c={GREENS[3]} />
      <Violet x={22} y={-130} r={10} a={-10} /><Violet x={46} y={-88} r={12} a={18} c="#7a5ab0" /><Violet x={84} y={-60} r={11} a={40} />
      <Violet x={124} y={-32} r={10} a={62} c="#8466b8" /><Violet x={26} y={-52} r={9} a={-30} c="#5f4496" /><Violet x={160} y={-18} r={7.5} a={80} c="#7a5ab0" />
      <Violet x={64} y={-28} r={8.5} a={50} c="#5f4496" /><Violet x={12} y={-92} r={7.5} a={-20} c="#8466b8" />
      <Bud x={34} y={-152} a={10} c="#6f4fa3" s={0.75} /><Bud x={186} y={-14} a={84} c="#6f4fa3" s={0.7} />
    </g>
  )
}

export function FloralRose({ h, W }: { h: number; W: number }) {
  return (
    <>
      <g transform="translate(4 4)"><RoseCorner /></g>
      <g transform={`translate(${W - 4} ${h - 4}) rotate(180)`}><RoseCorner /></g>
    </>
  )
}

export function FloralViolet({ h, W }: { h: number; W: number }) {
  return (
    <>
      <g transform={`translate(2 ${h - 2})`}><VioletSpray /></g>
      <g transform={`translate(${W - 2} 2) rotate(180) scale(.72)`}><VioletSpray /></g>
    </>
  )
}

export function FloralMeadow({ h, W, thumb }: { h: number; W: number; thumb?: boolean }) {
  const r = rng(77)
  let grass = '', grass2 = ''
  const n = thumb ? 50 : 150
  for (let i = 0; i < n; i++) {
    const x = (i / n) * W + (r() - 0.5) * 6
    const edge = Math.min(x, W - x)
    const tall = (edge < 46 ? 60 + r() * 70 : 14 + r() * 34) * (0.6 + r() * 0.4)
    const lean = (r() - 0.5) * 16
    const seg = `M${f(x)} ${h} q${f(lean * 0.3)} ${f(-tall * 0.6)} ${f(lean)} ${f(-tall)}`
    if (i % 3) grass += seg; else grass2 += seg
  }
  const flowers: ReactNode[] = []
  const stems: string[] = []
  const add = (x: number, top: number, kind: number, size: number, key: string) => {
    const y = h - top
    const lean = ((x * 7) % 9) - 4
    stems.push(`M${f(x - lean)} ${h} Q${f(x - lean * 0.2)} ${f(h - top * 0.5)} ${f(x)} ${f(y)}`)
    flowers.push(kind === 0 ? <Poppy key={key} x={x} y={y} r={size} a={lean * 4} /> : kind === 1 ? <Cornflower key={key} x={x} y={y} r={size} a={lean * 9} /> : kind === 2 ? <Daisy key={key} x={x} y={y} r={size} a={lean * 5} /> : <Blossom key={key} x={x} y={y} r={size * 0.7} c="#e6c35a" eye="#b98524" />)
  }
  // tall flowers in the corners, a low band in between
  const corner: [number, number, number, number][] = [[14, 150, 0, 12], [32, 112, 1, 9], [8, 96, 2, 8], [42, 74, 0, 9], [24, 62, 3, 8], [W - 16, 138, 1, 10], [W - 34, 104, 0, 11], [W - 10, 88, 3, 8], [W - 44, 70, 2, 8.5], [W - 24, 54, 1, 7.5]]
  corner.forEach(([x, top, k, s], i) => add(x, top, k, s, 'c' + i))
  const k2 = thumb ? 9 : 17
  for (let i = 0; i < k2; i++) {
    const x = 70 + ((W - 140) * (i + 0.5)) / k2 + (r() - 0.5) * 14
    add(x, 20 + r() * 30, Math.floor(r() * 4), 5.5 + r() * 3, 'b' + i)
  }
  return (
    <>
      <path d={grass} stroke="#8a9f66" strokeWidth="1" fill="none" strokeLinecap="round" opacity=".75" />
      <path d={grass2} stroke="#6f8a58" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity=".7" />
      <path d={stems.join('')} stroke="#6f8a58" strokeWidth="1.1" fill="none" opacity=".85" />
      <Leaf x={12} y={h - 60} a={-70} L={22} w={5} /><Leaf x={W - 14} y={h - 50} a={-112} L={22} w={5} c={GREENS[1]} />
      {flowers}
    </>
  )
}

export function FloralWisteria({ W }: { W: number }) {
  const vine = `M-4 26 C40 6 90 30 150 16 S260 4 320 18 S440 28 500 12 S580 10 ${W + 4} 22`
  const leaves: ReactNode[] = []
  const lr = rng(5)
  for (let i = 0; i < 20; i++) {
    const x = 16 + i * 30 + (lr() - 0.5) * 12
    const y = 16 + Math.sin(i * 1.3) * 7
    leaves.push(<Leaf key={i} x={x} y={y} a={i % 2 ? 28 + lr() * 30 : -150 + lr() * 30} L={15 + lr() * 8} w={4.5} c={GREENS[i % 5]} />)
  }
  return (
    <>
      <Branch d={vine} w={3} c="#6f5640" />
      <path d="M40 16 C60 34 30 44 46 58 M520 14 C500 30 528 38 512 54 M300 18 C312 30 296 38 306 46" stroke="#7d8d62" strokeWidth=".8" fill="none" opacity=".7" />
      {leaves}
      <Wisteria x={24} y={24} L={150} w={15} seed={1} /><Wisteria x={W - 26} y={22} L={128} w={14} seed={2} />
      <Wisteria x={44} y={22} L={84} w={11} seed={7} /><Wisteria x={W - 46} y={20} L={70} w={10} seed={8} />
      <Wisteria x={112} y={20} L={50} w={11} seed={3} /><Wisteria x={196} y={14} L={36} w={9} seed={4} /><Wisteria x={300} y={20} L={56} w={12} seed={5} />
      <Wisteria x={398} y={22} L={40} w={9} seed={6} /><Wisteria x={480} y={16} L={52} w={11} seed={9} />
    </>
  )
}

export function Spring({ h, W }: { h: number; W: number }) {
  const main = 'M-6 8 C40 30 90 22 150 36 S250 60 330 44 S410 30 452 40'
  const petal = (x: number, y: number, a: number, k: number) => <path key={k} d="M0 0 C-4 -2 -4 -8 0 -9 C4 -8 4 -2 0 0Z" fill="#f0bcc6" opacity=".7" transform={tr(x, y, a)} />
  const drift: [number, number, number][] = [[520, 96, 30], [556, 190, 110], [574, 330, 200], [540, 470, 60], [568, 600, 310], [30, 300, 140], [20, 520, 250], [44, 700, 20], [500, 50, 80], [470, 84, 170]]
  return (
    <>
      <Branch d={main} w={3.6} c="#5d4334" />
      <Branch d="M150 36 C170 14 200 12 232 4" w={2} c="#5d4334" /><Branch d="M250 50 C280 70 300 74 326 92" w={1.8} c="#5d4334" /><Branch d="M70 22 C80 44 74 60 86 78" w={1.8} c="#5d4334" />
      <Branch d="M400 36 C424 20 446 20 470 10" w={1.5} c="#5d4334" />
      <Leaf x={120} y={30} a={-40} L={14} w={4} c="#9bb06e" /><Leaf x={292} y={50} a={-30} L={14} w={4} c="#9bb06e" /><Leaf x={440} y={38} a={24} L={12} w={3.5} c="#a9bb7c" /><Leaf x={84} y={70} a={70} L={12} w={3.5} c="#9bb06e" />
      <CherryBlossom x={36} y={24} r={11} a={10} /><CherryBlossom x={98} y={30} r={13} a={40} /><CherryBlossom x={88} y={80} r={10} a={-20} c="#f4cdd4" />
      <CherryBlossom x={176} y={18} r={10} a={60} c="#f4cdd4" /><CherryBlossom x={232} y={6} r={8} a={20} /><CherryBlossom x={206} y={46} r={12} a={-30} />
      <CherryBlossom x={262} y={62} r={9} a={80} c="#f4cdd4" /><CherryBlossom x={326} y={92} r={9} a={10} /><CherryBlossom x={338} y={42} r={12} a={50} />
      <CherryBlossom x={394} y={38} r={9} a={-10} c="#f4cdd4" /><CherryBlossom x={452} y={42} r={8} a={30} /><CherryBlossom x={470} y={10} r={7} a={70} />
      <Bud x={300} y={76} a={120} c="#e59aac" s={0.7} /><Bud x={140} y={16} a={-20} c="#e59aac" s={0.7} /><Bud x={420} y={24} a={40} c="#e59aac" s={0.6} /><Bud x={60} y={52} a={200} c="#e59aac" s={0.7} />
      {drift.filter(d => d[1] < h - 40).map(([x, y, a], k) => petal(x, y, a, k))}
      <g transform={`translate(${W} ${h}) rotate(180)`}>
        <Branch d="M-6 10 C30 26 60 22 96 34" w={2.6} c="#5d4334" /><Branch d="M50 24 C60 40 58 50 66 60" w={1.5} c="#5d4334" />
        <CherryBlossom x={30} y={22} r={10} /><CherryBlossom x={70} y={30} r={11} a={40} c="#f4cdd4" /><CherryBlossom x={66} y={60} r={8} a={-20} /><CherryBlossom x={100} y={36} r={7} a={20} />
        <Bud x={110} y={30} a={80} c="#e59aac" s={0.6} />
      </g>
    </>
  )
}

export function Summer({ h, W }: { h: number; W: number }) {
  const sheaf = (
    <g>
      <Wheat x={30} y={0} a={-16} L={128} /><Wheat x={36} y={0} a={-2} L={150} c="#d2ad55" /><Wheat x={42} y={0} a={14} L={120} /><Wheat x={48} y={0} a={32} L={100} c="#d2ad55" />
      <Lavender x={24} y={0} a={-30} L={96} /><Lavender x={50} y={0} a={46} L={84} c="#8d78c0" /><Lavender x={34} y={0} a={-9} L={106} c="#6f5aa8" /><Lavender x={56} y={0} a={62} L={66} />
      <Poppy x={18} y={-22} r={9} a={-20} /><Cornflower x={62} y={-16} r={7.5} a={30} />
      <path d="M22 -10 C30 -16 46 -16 54 -10 L52 -4 C44 -9 32 -9 24 -4Z" fill="#b5455e" opacity=".85" />
      <path d="M38 -8 l-8 14 M38 -8 l9 13" stroke="#b5455e" strokeWidth="2.2" strokeLinecap="round" opacity=".85" />
    </g>
  )
  return (
    <>
      <g transform={`translate(-14 ${h - 8})`}>{sheaf}</g>
      <g transform={`translate(${W + 14} ${h - 8}) scale(-1 1)`}>{sheaf}</g>
      <path d={`M${W - 150} 44 c20 -22 44 -18 46 -2 c2 14 -18 16 -18 2 c0 -18 36 -26 58 -14`} stroke="#8a7a52" strokeWidth=".8" fill="none" strokeDasharray="1.5 4" strokeLinecap="round" opacity=".7" />
      <Bee x={W - 58} y={28} a={-18} s={1.15} />
      <Lavender x={34} y={44} a={64} L={40} /><Lavender x={30} y={40} a={98} L={34} c="#8d78c0" /><Leaf x={30} y={42} a={30} L={14} w={3} c="#93a67a" />
    </>
  )
}

export function Autumn({ h, W }: { h: number; W: number }) {
  const cols = ['#c2622b', '#a8742c', '#b04a26', '#c99a34', '#8c5a2a', '#9c3d24']
  const fall: [number, number, number, number, number][] = [[28, 210, 30, 0, 15], [18, 350, 200, 1, 26], [36, 470, 110, 0, 12], [14, 600, 320, 1, 22], [W - 26, 260, 70, 0, 13], [W - 18, 410, 250, 1, 24], [W - 34, 120, 160, 0, 11]]
  return (
    <>
      <Branch d="M-6 30 C30 34 70 22 120 30 S190 44 230 34" w={2.6} c="#5a4030" />
      <MapleLeaf x={44} y={52} s={30} a={-24} c={cols[0]} /><OakLeaf x={70} y={22} L={60} a={18} c={cols[1]} /><MapleLeaf x={136} y={56} s={22} a={30} c={cols[3]} />
      <OakLeaf x={20} y={88} L={48} a={64} c={cols[4]} /><MapleLeaf x={196} y={38} s={17} a={-50} c={cols[2]} /><OakLeaf x={150} y={18} L={44} a={-8} c={cols[5]} />
      <Acorn x={112} y={40} a={20} /><Acorn x={122} y={46} a={-14} s={0.9} /><Acorn x={236} y={36} a={60} s={0.85} />
      {fall.filter(d => d[1] < h - 150).map(([x, y, a, k, s], i) => k ? <OakLeaf key={i} x={x} y={y} L={s * 1.6} a={a} c={cols[(i + 1) % 6]} /> : <MapleLeaf key={i} x={x} y={y} s={s} a={a} c={cols[i % 6]} />)}
      <g transform={`translate(${W} ${h}) rotate(180)`}>
        <MapleLeaf x={40} y={44} s={26} a={-200} c={cols[3]} /><OakLeaf x={64} y={18} L={52} a={14} c={cols[0]} /><OakLeaf x={18} y={80} L={40} a={70} c={cols[5]} /><MapleLeaf x={112} y={34} s={16} a={40} c={cols[4]} />
        <Acorn x={92} y={48} a={160} /><Acorn x={80} y={56} a={200} s={0.85} />
      </g>
    </>
  )
}

export function Winter({ h, W }: { h: number; W: number }) {
  const bough = (
    <g>
      <FirTwig x={-4} y={10} a={14} L={120} /><FirTwig x={-4} y={8} a={38} L={104} c="#335841" /><FirTwig x={-4} y={6} a={62} L={84} /><FirTwig x={10} y={4} a={-2} L={90} c="#47705a" />
      <FirTwig x={30} y={18} a={26} L={70} c="#47705a" />
      <PineCone x={44} y={34} a={-30} /><PineCone x={64} y={30} a={-58} s={0.85} />
      <Berries x={26} y={24} r={3.4} c="#b5261f" n={4} /><Berries x={92} y={34} r={2.8} c="#b5261f" n={3} a={40} />
    </g>
  )
  const flakes: [number, number, number][] = [[150, 30, 8], [226, 52, 5], [300, 26, 7], [374, 50, 5], [448, 28, 8], [28, 220, 6], [574, 240, 7], [20, 430, 5], [580, 500, 5], [34, 640, 7], [566, 700, 6], [300, 76, 4]]
  return (
    <>
      {bough}
      <g transform={`translate(${W} 0) scale(-1 1)`}>{bough}</g>
      {flakes.filter(d => d[1] < h - 40).map(([x, y, r], i) => <Snowflake key={i} x={x} y={y} r={r} a={i * 17} />)}
      <g transform={`translate(${W} ${h}) rotate(180)`}><FirTwig x={-4} y={8} a={20} L={80} /><FirTwig x={-4} y={6} a={52} L={64} c="#335841" /><Berries x={22} y={20} r={3} n={3} /></g>
      <g transform={`translate(0 ${h}) scale(1 -1)`}><FirTwig x={-4} y={8} a={20} L={80} c="#335841" /><FirTwig x={-4} y={6} a={52} L={64} /><Berries x={22} y={20} r={3} n={3} /></g>
    </>
  )
}

export function Christmas({ h, W, thumb }: { h: number; W: number; thumb?: boolean }) {
  const sprig = (k: string | number, x: number, y: number, a: number, s = 1) => (
    <g key={k} transform={tr(x, y, a, s)}>
      <Holly x={0} y={0} a={-150} L={30} w={9} /><Holly x={0} y={0} a={-30} L={32} w={9.5} c="#356848" /><Holly x={0} y={0} a={-90} L={24} w={8} c="#284f34" />
      <Berries x={-2} y={1} r={3.3} />
    </g>
  )
  const side: ReactNode[] = []
  const step = thumb ? 220 : 124
  for (let y = 150; y < h - 110; y += step) {
    side.push(sprig('l' + y, 20, y, 90, 0.62)); side.push(sprig('r' + y, W - 20, y + step / 2 > h - 110 ? y : y + step / 2, -90, 0.62))
  }
  return (
    <>
      <rect x="20" y="20" width={W - 40} height={h - 40} fill="none" stroke="#a3271f" strokeWidth="1.4" opacity=".8" />
      <rect x="24.5" y="24.5" width={W - 49} height={h - 49} fill="none" stroke="#b8923a" strokeWidth=".7" opacity=".9" />
      {side}
      {sprig('tl', 26, 26, 135, 1.1)}{sprig('tr', W - 26, 26, -135, 1.1)}{sprig('bl', 26, h - 26, 45, 1.1)}{sprig('br', W - 26, h - 26, -45, 1.1)}
      <g transform={`translate(${W / 2} 30)`}>
        <Holly x={-8} y={4} a={176} L={52} w={12} /><Holly x={8} y={4} a={4} L={52} w={12} c="#356848" />
        <Holly x={-6} y={8} a={150} L={38} w={10} c="#284f34" /><Holly x={6} y={8} a={30} L={38} w={10} />
        <Holly x={-52} y={3} a={184} L={34} w={9} c="#356848" /><Holly x={52} y={3} a={-4} L={34} w={9} />
        <Bow x={0} y={16} s={0.62} c="#b5261f" />
        <Berries x={-22} y={14} r={3.2} /><Berries x={18} y={12} r={3.2} a={40} />
      </g>
    </>
  )
}
