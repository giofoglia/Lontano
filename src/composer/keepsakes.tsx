import type { ReactNode } from 'react'

export interface KeepsakeDef {
  id: string
  nameKey: string
  kind: 'flower' | 'keepsake'
  /** artwork in a 100 x 140 box */
  art: ReactNode
}

const fern = (() => {
  const out: ReactNode[] = []
  for (let i = 0; i < 13; i++) {
    const t = i / 12
    const y = 122 - t * 104
    const x = 50 + Math.sin(t * 1.5) * 9
    const len = 30 * (1 - t * 0.82) + 4
    const w = 5.2 * (1 - t * 0.6)
    const leaf = (dir: number) => (
      <path key={`${i}${dir}`} d={`M0 0 C ${len * 0.3} ${-w}, ${len * 0.8} ${-w * 0.9}, ${len} ${-1} C ${len * 0.75} ${w * 0.7}, ${len * 0.3} ${w * 0.8}, 0 0 Z`}
        fill={i % 2 ? '#6f8650' : '#7c9159'} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${dir} 1) rotate(${-24 - t * 16})`} />
    )
    out.push(leaf(1), leaf(-1))
  }
  return out
})()

const lavender = [[38, -7], [51, 2], [63, 9]].map(([x, tilt], s) => (
  <g key={s} transform={`rotate(${tilt} ${x} 132)`}>
    <path d={`M${x} 132 V40`} stroke="#7f8f6a" strokeWidth="1.3" />
    <path d={`M${x} 104 q-8 -3 -10 -12 M${x} 92 q8 -3 9 -11`} stroke="#7f8f6a" strokeWidth="1.1" fill="none" />
    {Array.from({ length: 9 }, (_, i) => {
      const y = 62 - i * 6.4, w = 4.4 - i * 0.22
      return <g key={i}>
        <ellipse cx={x - 3.2} cy={y} rx={w * 0.7} ry={w} fill={i % 2 ? '#8d7bb5' : '#7a68a6'} transform={`rotate(-28 ${x - 3.2} ${y})`} />
        <ellipse cx={x + 3.2} cy={y - 2.4} rx={w * 0.7} ry={w} fill={i % 2 ? '#7a68a6' : '#9685bd'} transform={`rotate(28 ${x + 3.2} ${y - 2.4})`} />
      </g>
    })}
    <ellipse cx={x} cy={5} rx="2.2" ry="3.6" fill="#8d7bb5" />
  </g>
))

const HEART_LEAF = 'M0 0 C -9 -8, -19 -16, -16 -27 C -13 -35, -3 -33, 0 -25 C 3 -33, 13 -35, 16 -27 C 19 -16, 9 -8, 0 0 Z'

export const KEEPSAKES: KeepsakeDef[] = [
  {
    id: 'violet', nameKey: 'composer.keep.violet', kind: 'flower', art: (<g>
      <path d="M52 132 C 50 100, 44 78, 50 52" stroke="#6f8457" strokeWidth="1.6" fill="none" />
      <path d="M50 110 C 30 112, 16 100, 16 84 C 30 80, 46 90, 50 110 Z" fill="#748b58" />
      <path d="M51 96 C 66 100, 82 92, 86 76 C 72 70, 56 78, 51 96 Z" fill="#809662" />
      <path d="M50 110 C 38 102, 26 92, 16 84 M51 96 C 62 90, 74 82, 86 76" stroke="#5c6f47" strokeWidth=".7" fill="none" />
      <g transform="translate(50 42)">
        <ellipse cx="-9" cy="-14" rx="10" ry="13" fill="#5b3f93" transform="rotate(-24 -9 -14)" />
        <ellipse cx="9" cy="-14" rx="10" ry="13" fill="#64459e" transform="rotate(24 9 -14)" />
        <ellipse cx="-14" cy="6" rx="10" ry="12" fill="#7a5bb3" transform="rotate(-66 -14 6)" />
        <ellipse cx="14" cy="6" rx="10" ry="12" fill="#7a5bb3" transform="rotate(66 14 6)" />
        <ellipse cx="0" cy="14" rx="10.5" ry="13" fill="#8667bd" />
        <path d="M0 4 V22 M-3 5 L-6 20 M3 5 L6 20" stroke="#3f2a6b" strokeWidth=".7" />
        <circle r="3.4" fill="#e3b93f" />
      </g>
    </g>),
  },
  { id: 'fern', nameKey: 'composer.keep.fern', kind: 'flower', art: (<g><path d="M50 136 C 50 100, 52 60, 60 16" stroke="#5f7446" strokeWidth="1.4" fill="none" />{fern}</g>) },
  { id: 'lavender', nameKey: 'composer.keep.lavender', kind: 'flower', art: (<g>{lavender}<path d="M40 118 q11 -6 22 0 q-11 5 -22 0z" fill="#b89a6a" /></g>) },
  {
    id: 'clover', nameKey: 'composer.keep.clover', kind: 'flower', art: (<g>
      <path d="M50 62 C 54 90, 60 110, 50 134" stroke="#5f7a45" strokeWidth="1.8" fill="none" />
      {[0, 90, 180, 270].map(a => <g key={a} transform={`translate(50 58) rotate(${a + 45})`}>
        <path d={HEART_LEAF} fill={a % 180 ? '#5f8a4a' : '#6b9654'} transform="translate(0 -3) scale(1.05)" />
        <path d="M0 -4 V-24" stroke="#4b6e3a" strokeWidth=".8" />
        <path d="M-9 -20 Q0 -15 9 -20" stroke="#a9c58e" strokeWidth="1.2" fill="none" opacity=".6" />
      </g>)}
    </g>),
  },
  {
    id: 'feather', nameKey: 'composer.keep.feather', kind: 'keepsake', art: (<g>
      <path d="M30 136 C 40 96, 52 50, 70 8" stroke="#5d4a37" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M38 108 C 14 84, 22 40, 70 8 C 86 40, 78 84, 44 104 Z" fill="#a9916f" />
      <path d="M38 108 C 14 84, 22 40, 70 8 C 52 50, 44 80, 38 108 Z" fill="#8f7757" />
      <g stroke="#5d4a37" strokeWidth=".6" opacity=".55" fill="none">
        {Array.from({ length: 11 }, (_, i) => { const t = i / 10; const x = 40 + t * 26, y = 100 - t * 82; return <path key={i} d={`M${x} ${y} l${-14 + t * 6} ${-9 + t * 3} M${x} ${y} l${15 - t * 7} ${-12 + t * 3}`} /> })}
      </g>
      <path d="M56 78 l10 -3 M48 96 l-9 0" stroke="#f0e6d2" strokeWidth="1.6" opacity=".7" />
    </g>),
  },
  {
    id: 'ticket', nameKey: 'composer.keep.ticket', kind: 'keepsake', art: (<g transform="rotate(-8 50 70)">
      <path d="M12 44 H88 V58 A6 6 0 0 0 88 70 V96 H12 V82 A6 6 0 0 0 12 70 Z" fill="#d9b784" stroke="#8a5a2b" strokeWidth="1" />
      <path d="M66 46 V94" stroke="#8a5a2b" strokeWidth="1" strokeDasharray="2 2.4" />
      <rect x="17" y="49" width="44" height="42" fill="none" stroke="#8a5a2b" strokeWidth=".6" />
      <g fill="#6e3f1c" style={{ fontFamily: "'IM Fell English SC', 'IM Fell English', serif" }} textAnchor="middle">
        <text x="39" y="62" fontSize="8.5" letterSpacing="1">TEATRO</text>
        <text x="39" y="73" fontSize="6" style={{ fontStyle: 'italic' }}>platea · fila G</text>
        <text x="39" y="85" fontSize="7.5" letterSpacing=".6">N° 0417</text>
        <text x="77" y="73" fontSize="6.5" transform="rotate(90 77 70)">0417</text>
      </g>
    </g>),
  },
  {
    id: 'ribbon', nameKey: 'composer.keep.ribbon', kind: 'keepsake', art: (<g>
      <path d="M46 62 C 30 86, 28 108, 20 130 L 32 124 L 40 134 C 44 110, 48 90, 52 66 Z" fill="#a5506a" />
      <path d="M54 62 C 66 86, 72 106, 82 126 L 70 124 L 64 136 C 58 112, 52 90, 48 66 Z" fill="#b45f79" />
      <path d="M50 56 C 30 30, 8 30, 8 50 C 8 68, 32 68, 50 56 Z" fill="#c26f88" />
      <path d="M50 56 C 70 30, 92 30, 92 50 C 92 68, 68 68, 50 56 Z" fill="#b45f79" />
      <path d="M50 56 C 34 44, 20 42, 14 50 M50 56 C 66 44, 80 42, 86 50" stroke="#8c3e57" strokeWidth="1" fill="none" />
      <rect x="43" y="48" width="14" height="16" rx="4" fill="#9a4560" />
      <path d="M46 50 v12 M54 50 v12" stroke="#c98aa0" strokeWidth=".8" opacity=".7" />
    </g>),
  },
  {
    id: 'daisy', nameKey: 'composer.keep.daisy', kind: 'flower', art: (<g>
      <path d="M50 46 C 46 80, 56 104, 50 136" stroke="#6f8457" strokeWidth="1.7" fill="none" />
      <path d="M50 100 C 36 98, 26 88, 24 76 C 36 76, 46 86, 50 100 Z M51 116 C 62 112, 70 104, 72 94 C 62 94, 54 104, 51 116Z" fill="#7c9360" />
      {Array.from({ length: 18 }, (_, i) => <ellipse key={i} cx="50" cy="19" rx="4.2" ry="16" fill={i % 2 ? '#f6f0e2' : '#ece3cf'} stroke="#cfc3a6" strokeWidth=".4" transform={`rotate(${i * 20} 50 40)`} />)}
      <circle cx="50" cy="40" r="8.4" fill="#d9a92e" />
      <circle cx="50" cy="40" r="8.4" fill="none" stroke="#b5851c" strokeWidth="1" strokeDasharray="1 1.6" />
      <circle cx="48" cy="38" r="2.6" fill="#e9c35a" />
    </g>),
  },
  {
    id: 'maple', nameKey: 'composer.keep.maple', kind: 'flower', art: (<g>
      <path d="M50 84 C 51 104, 48 120, 44 136" stroke="#7a4a22" strokeWidth="1.6" fill="none" />
      <path d="M50 12 L57 30 L70 22 L67 42 L88 40 L76 56 L92 66 L72 72 L76 88 L58 82 L50 92 L42 82 L24 88 L28 72 L8 66 L24 56 L12 40 L33 42 L30 22 L43 30 Z" fill="#b5542a" />
      <path d="M50 90 V18 M50 60 L80 44 M50 60 L20 44 M50 72 L78 68 M50 72 L22 68 M50 46 L66 28 M50 46 L34 28" stroke="#7d3618" strokeWidth=".8" fill="none" />
      <path d="M60 60 L88 40 L76 56 L92 66 L72 72 Z" fill="#c9762f" opacity=".5" />
    </g>),
  },
]

export function keepsakeById(id: string): KeepsakeDef | undefined {
  return KEEPSAKES.find(k => k.id === id)
}

export function KeepsakeArt({ id, width = 80, className }: { id: string; width?: number | string; className?: string }) {
  const k = keepsakeById(id)
  if (!k) return null
  return (
    <svg className={className} width={width} viewBox="0 0 100 140" aria-hidden="true" style={{ aspectRatio: '100 / 140', height: 'auto' }}>
      {k.art}
    </svg>
  )
}
