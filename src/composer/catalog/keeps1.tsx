// Pressed flowers on herbarium mounts, loose leaves, and feathers.
import type { ReactNode } from 'react'
import type { KeepsakeDef } from './keepKit'
import { f1, leaf, mount, petal, petals, seeded, stem } from './keepKit'

const G = '#6f8650', G2 = '#7c9159', GD = '#566a3c'

// ---------- pressed flowers ----------
const violetFlower = (x: number, y: number, s: number, rot: number) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {petal(0, 0, 11, 5, -38, '#5a4790')}{petal(0, 0, 11, 5, 38, '#62509a')}
    {petal(0, 1, 10, 5, -112, '#6a58a4', { vein: '#2c1e58' })}{petal(0, 1, 10, 5, 112, '#6a58a4', { vein: '#2c1e58' })}
    {petal(0, 1, 11.5, 6, 180, '#7564ae', { vein: '#2c1e58' })}
    <path d="M0 1.4 l-2 4 h4 Z" fill="#efe2b0" opacity=".9" /><circle cx="0" cy="1" r="1.1" fill="#d29a2a" />
  </g>
)
const heart = (x: number, y: number, s: number, rot: number, fill: string) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 0 C-7 -3 -11 -10 -8 -15 C-5 -19 -1 -17 0 -13 C1 -17 5 -19 8 -15 C11 -10 7 -3 0 0 Z" fill={fill} />
    <path d="M0 0 V-13 M0 -4 L-5 -11 M0 -4 L5 -11 M0 -8 L-3.4 -13.6 M0 -8 L3.4 -13.6" stroke="#00000040" strokeWidth=".4" fill="none" />
  </g>
)

const violet = mount('violet', (
  <g>
    {stem('M48 112 C46 92 52 70 44 48 C42 42 37 40 34 44')}{stem('M50 112 C56 96 64 86 66 66 C67 60 64 57 61 60')}
    {stem('M48 112 C42 104 34 100 27 98', 1)}{stem('M50 112 C56 106 66 104 72 104', 1)}
    {heart(26, 98, 1.25, -75, G)}{heart(73, 104, 1.1, 80, G2)}{heart(46, 100, 0.9, -20, GD)}
    {violetFlower(34, 44, 1.15, -30)}{violetFlower(61, 61, 0.95, 28)}
    <path d="M47 114 q2 5 -1 9 M50 114 q1 6 4 8" stroke="#8a7a5a" strokeWidth=".5" fill="none" />
  </g>
), 'Viola odorata', { strips: [[49, 86, 12, -8], [62, 78, 9, 60]] })

const pansy = mount('pansy', (
  <g>
    {stem('M50 116 C48 100 54 86 50 70', 1.4)}{stem('M50 104 C58 100 64 94 68 86', 1)}
    {leaf(50, 108, 20, 5, 205, G)}{leaf(68, 87, 16, 4.4, -60, G2)}{leaf(50, 96, 15, 4, -24, GD)}
    <g transform="translate(50 52)">
      {petal(0, 0, 24, 13, -34, '#3f2a66', { op: 0.95 })}{petal(0, 0, 24, 13, 34, '#4a3274', { op: 0.95 })}
      {petal(0, 2, 20, 12, -104, '#d8b23c', { op: 0.95 })}{petal(0, 2, 20, 12, 104, '#dab640', { op: 0.95 })}
      {petal(0, 3, 22, 15, 180, '#e2c452', { op: 0.95 })}
      {[-104, 104, 180].map(a => <g key={a} transform={`translate(0 2) rotate(${a})`}><path d="M0 0 C-5 -4 -6 -10 -4 -13 L0 -8 L4 -13 C6 -10 5 -4 0 0 Z" fill="#33204f" opacity=".9" /><path d="M0 -3 V-15 M-1.6 -4 L-4.6 -15 M1.6 -4 L4.6 -15" stroke="#33204f" strokeWidth=".4" fill="none" /></g>)}
      <circle cx="0" cy="2" r="1.8" fill="#e8982a" /><path d="M-1.4 3 l1.4 3 l1.4 -3" fill="#f4ecd0" />
    </g>
  </g>
), 'Viola tricolor', { strips: [[50, 92, 11, 4]] })

const forget = mount('forgetmenot', (
  <g>
    {stem('M48 116 C46 96 52 80 46 58 C44 48 40 42 36 38', 1.1)}{stem('M47 76 C54 68 60 60 62 48', 0.9)}{stem('M46 62 C40 58 34 56 28 56', 0.8)}{stem('M49 92 C58 90 66 84 70 76', 0.8)}
    {leaf(48, 106, 22, 3.6, 198, G)}{leaf(48, 98, 20, 3.4, -18, G2)}{leaf(47, 84, 15, 3, 212, GD)}
    {[[36, 38, 1], [43, 33, 0.9], [30, 44, 0.85], [62, 48, 1], [66, 41, 0.8], [56, 43, 0.85], [28, 56, 0.9], [23, 62, 0.7], [70, 76, 0.9], [75, 70, 0.75], [39, 46, 0.7]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        {petals(0, 0, 5, 4.6, 2.9, i % 3 ? '#6f97c8' : '#86a9d2', { rot: i * 23, op: 0.92 })}
        <circle r="1.5" fill="#f1e6b8" /><circle r=".8" fill="#d6a12c" />
      </g>
    ))}
    {[[48, 30], [70, 36], [20, 66]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" fill="#c58aa6" opacity=".9" />)}
  </g>
), 'Myosotis alpestris', { strips: [[48, 100, 10, -6]] })

const lavender = mount('lavender', (
  <g>
    {[[36, -9], [50, 1], [63, 10]].map(([x, tilt], s) => (
      <g key={s} transform={`rotate(${tilt} ${x} 116)`}>
        {stem(`M${x} 116 V44`, 0.9, '#7f8f6a')}
        {Array.from({ length: 9 }, (_, i) => {
          const y = 66 - i * 5.4, w = 4.4 - i * 0.28
          return <g key={i}>
            <ellipse cx={x - w * 0.7} cy={y} rx={w * 0.62} ry="2.6" fill={i % 2 ? '#6c5a9c' : '#7b68ac'} transform={`rotate(-24 ${x - w * 0.7} ${y})`} />
            <ellipse cx={x + w * 0.7} cy={y - 1} rx={w * 0.62} ry="2.6" fill={i % 2 ? '#7462a4' : '#63528f'} transform={`rotate(24 ${x + w * 0.7} ${y - 1})`} />
            <ellipse cx={x} cy={y - 2.4} rx={w * 0.4} ry="2" fill="#8a79b8" />
          </g>
        })}
        {leaf(x, 100, 14, 1.3, 240, '#8a9a76')}{leaf(x, 92, 12, 1.2, -62, '#93a37e')}
      </g>
    ))}
    <path d="M40 112 C46 108 54 108 60 113" stroke="#b9a274" strokeWidth="1.3" fill="none" /><path d="M48 110 l-5 8 M52 110 l6 7" stroke="#b9a274" strokeWidth=".9" />
  </g>
), 'Lavandula vera')

const daisy = mount('daisy', (
  <g>
    {stem('M50 118 C48 100 54 84 50 60', 1.4)}
    {leaf(50, 110, 19, 4.4, 200, G)}{leaf(50, 104, 17, 4, -16, G2)}{leaf(50, 96, 12, 3.4, 215, GD)}
    <g transform="translate(50 46)">
      {petals(0, 0, 17, 21, 3.3, ['#f4efdf', '#ebe4cf'], { rot: 4, op: 0.96, notch: true })}
      {petals(0, 0, 13, 17, 3, '#f8f4e6', { rot: 14, op: 0.9, vein: '#b8ac8a' })}
      <circle r="6.4" fill="#d8a52c" /><circle r="6.4" fill="none" stroke="#9a6a14" strokeWidth=".5" strokeDasharray=".8 .9" /><circle r="3.6" fill="#c08a1c" /><circle r="3.6" fill="none" stroke="#8a5a10" strokeWidth=".4" strokeDasharray=".5 .7" />
    </g>
  </g>
), 'Bellis perennis', { strips: [[50, 84, 11, 6]] })

const poppy = mount('poppy', (
  <g>
    {stem('M52 118 C50 100 56 84 50 62', 1.3, '#6a7a4c')}{stem('M53 100 C62 94 70 84 72 70 C73 64 70 60 67 62', 1, '#6a7a4c')}
    <path d="M51.4 112 l-2 -.6 M52 104 l2 -.8 M52.6 94 l-2 -.6 M53 84 l2 -.6 M51.6 74 l-2 -.4" stroke="#6a7a4c" strokeWidth=".4" />
    <ellipse cx="66" cy="65" rx="3.4" ry="5.4" fill="#7f8c5a" transform="rotate(-24 66 65)" /><path d="M64.6 61 l3 6 M67.4 60.6 l-1.4 7" stroke="#566a3c" strokeWidth=".3" />
    {leaf(52, 108, 18, 4, 196, G)}{leaf(52, 98, 15, 3.6, -22, GD)}
    <g transform="translate(50 46)">
      {petal(0, 2, 25, 17, -64, '#b53a2a', { op: 0.86 })}{petal(0, 2, 25, 17, 64, '#bf4230', { op: 0.86 })}
      {petal(0, 2, 24, 18, 180, '#a8301f', { op: 0.86 })}{petal(0, 2, 26, 19, 0, '#c64a36', { op: 0.84 })}
      <path d="M0 0 C-6 -8 -8 -16 -6 -22 M0 0 C6 -8 8 -16 6 -22 M0 2 C-9 0 -16 -3 -21 -8 M0 2 C9 0 16 -3 21 -8 M0 4 C-3 12 -4 18 -3 24 M0 4 C3 12 4 18 3 24" stroke="#6a1810" strokeOpacity=".35" strokeWidth=".4" fill="none" />
      {petals(0, 2, 4, 7, 4.4, '#2a1a22', { rot: 45, op: 0.85 })}
      <circle cy="2" r="3" fill="#56603a" /><path d="M0 -1 V5 M-3 2 H3 M-2.1 -.1 L2.1 4.1 M-2.1 4.1 L2.1 -.1" stroke="#2a301c" strokeWidth=".4" />
    </g>
  </g>
), 'Papaver rhoeas', { strips: [[51, 86, 11, -4]] })

const edelweiss = mount('edelweiss', (
  <g>
    {stem('M50 116 C49 100 52 86 50 66', 1.6, '#8c9678')}
    {leaf(50, 110, 17, 2.6, 210, '#9aa487')}{leaf(50, 104, 16, 2.6, -28, '#a4ad90')}{leaf(50, 94, 13, 2.4, 222, '#8f9a7c')}{leaf(50, 88, 12, 2.2, -40, '#9aa487')}
    <g transform="translate(50 50)">
      {petals(0, 0, 9, 21, 4.6, ['#e9e4d2', '#ded8c2'], { rot: 10, op: 0.96, vein: '#a8a288' })}
      {petals(0, 0, 7, 13, 3.6, '#f2eede', { rot: 30, op: 0.95, vein: '#b4ae94' })}
      {[[0, 0, 4], [-5.4, -2.4, 2.6], [5, -3, 2.6], [-2.6, 5, 2.6], [4.2, 4.4, 2.4], [0, -6, 2.2]].map(([x, y, r], i) => <g key={i}><circle cx={x} cy={y} r={r} fill="#c9b458" /><circle cx={x} cy={y} r={r * 0.55} fill="#a8923a" /></g>)}
    </g>
  </g>
), 'Leontopodium alpinum', { note: 'm. 2100', strips: [[50, 80, 10, 5]] })

const clover = mount('clover', (
  <g>
    {stem('M50 70 C52 88 46 102 50 118', 1.3)}
    {[45, 135, 225, 315].map(a => (
      <g key={a} transform={`translate(50 68) rotate(${a})`}>
        <path d="M0 0 C-10 -4 -15 -14 -11 -21 C-7 -26 -1 -24 0 -19 C1 -24 7 -26 11 -21 C15 -14 10 -4 0 0 Z" fill={a % 180 === 45 ? '#64804a' : '#6f8c52'} />
        <path d="M-7.6 -12 Q0 -19 7.6 -12" fill="none" stroke="#cfdcae" strokeWidth="1.6" strokeOpacity=".55" />
        <path d="M0 0 V-18 M0 -6 L-6 -15 M0 -6 L6 -15" stroke="#3a4f28" strokeOpacity=".5" strokeWidth=".4" fill="none" />
      </g>
    ))}
    <circle cx="50" cy="68" r="1.4" fill="#4a5f34" />
  </g>
), 'Trifolium repens', { note: 'quattro foglie', strips: [[50, 100, 10, -6]] })

const rosepetals = mount('rosepetals', (
  <g>
    {([[32, 44, 15, 11, -20, '#b84a62'], [62, 38, 14, 10, 30, '#c25a70'], [46, 66, 16, 12, 100, '#a83a54'], [70, 70, 13, 10, -60, '#cc6a7e'], [30, 84, 14, 10, 200, '#b04058'], [56, 96, 15, 11, 160, '#bd5068']] as [number, number, number, number, number, string][]).map(([x, y, l, w, a, c], i) => (
      <g key={i}>{petal(x, y, l, w, a, c, { vein: '#6a1c30', op: 0.9, notch: i % 2 === 0 })}</g>
    ))}
  </g>
), 'Rosa gallica', { fill: '#f0e6cf' })

const buttercup = mount('buttercup', (
  <g>
    {stem('M50 118 C50 100 46 84 50 60', 1.1)}{stem('M49 92 C58 86 66 78 68 64', 0.9)}
    {[[50, 112, 200], [50, 112, 228], [50, 112, 172], [50, 104, -20], [50, 104, -48], [50, 104, 8]].map(([x, y, a], i) => leaf(x, y, i % 3 === 0 ? 16 : 12, 2.6, a, i % 2 ? G : G2, undefined, i))}
    {[[50, 52, 1.1], [68, 60, 0.75]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
        {petals(0, 0, 5, 13, 8.6, ['#e6c228', '#dcb61e'], { rot: i * 30, op: 0.95, vein: '#a8820c' })}
        <circle r="3.6" fill="#b89a1c" /><circle r="3.6" fill="none" stroke="#7a640c" strokeWidth=".6" strokeDasharray=".6 .8" /><circle r="1.6" fill="#8aa040" />
      </g>
    ))}
  </g>
), 'Ranunculus acris', { strips: [[50, 88, 9, 8]] })

// ---------- loose leaves ----------
const fern: ReactNode = (
  <g>
    <path d="M52 134 C50 100 54 60 62 10" stroke="#5a6e3c" strokeWidth="1.3" fill="none" />
    {Array.from({ length: 15 }, (_, i) => {
      const t = i / 14, y = 124 - t * 108, x = 51.6 + t * t * 9.6, len = 30 * (1 - t * 0.86) + 3
      const pinna = (dir: number) => (
        <g key={`${i}${dir}`} transform={`translate(${f1(x)} ${f1(y)}) scale(${dir} 1) rotate(${-22 - t * 22})`}>
          <path d={`M0 0 ${Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * len, b = ((j + 1) / 7) * len, w = 4.6 * (1 - j / 8) * (1 - t * 0.5); return `L${f1(a + 0.6)} ${f1(-w)} L${f1(b - 0.4)} ${f1(-w * 0.86)} L${f1(b)} -0.4` }).join(' ')} L${f1(len)} 0.4 ${Array.from({ length: 7 }, (_, j) => { const k = 6 - j, a = (k / 7) * len, b = ((k + 1) / 7) * len, w = 3.6 * (1 - k / 8) * (1 - t * 0.5); return `L${f1(b - 0.4)} ${f1(w * 0.86)} L${f1(a + 0.6)} ${f1(w)} L${f1(a)} 0.4` }).join(' ')} Z`} fill={i % 2 ? '#6f8650' : '#7a9058'} />
          <path d={`M0 0 H${f1(len)}`} stroke="#4a5c30" strokeWidth=".35" />
        </g>
      )
      return [pinna(1), pinna(-1)]
    })}
  </g>
)

const ginkgo: ReactNode = (
  <g>
    <defs><radialGradient id="lk-ginkgo" cx="50%" cy="100%" r="100%"><stop offset="0" stopColor="#b9a23a" /><stop offset=".6" stopColor="#d2b744" /><stop offset="1" stopColor="#c59a2e" /></radialGradient><clipPath id="lk-ginkgo-c"><path d="M51 86 C34 74 12 60 8 40 C8 30 14 22 22 20 C26 14 34 10 42 13 C45 11 48 14 49 22 C50 14 54 10 58 12 C66 9 74 14 78 20 C86 22 92 30 92 40 C88 60 68 74 51 86 Z" /></clipPath></defs>
    <path d="M51 84 C52 100 50 118 46 134" stroke="#9a8436" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M51 86 C34 74 12 60 8 40 C8 30 14 22 22 20 C26 14 34 10 42 13 C45 11 48 14 49 22 C50 14 54 10 58 12 C66 9 74 14 78 20 C86 22 92 30 92 40 C88 60 68 74 51 86 Z" fill="url(#lk-ginkgo)" />
    <path d={Array.from({ length: 23 }, (_, i) => { const a = (-168 + i * 7.1) * Math.PI / 180, r = i === 11 ? 62 : 58 + (i % 3) * 4; return `M51 86 L${f1(51 + r * Math.cos(a) * 0.74)} ${f1(86 + r * Math.sin(a))}` }).join('')} stroke="#8a7424" strokeOpacity=".5" strokeWidth=".35" fill="none" clipPath="url(#lk-ginkgo-c)" />
    <path d="M8 40 C8 30 14 22 22 20 C26 14 34 10 42 13 C45 11 48 14 49 22 C50 14 54 10 58 12 C66 9 74 14 78 20 C86 22 92 30 92 40" fill="none" stroke="#8a6a1c" strokeOpacity=".6" strokeWidth=".8" />
    <path d="M22 30 q3 4 1 8 M70 26 q4 3 4 8" stroke="#8a5a1c" strokeOpacity=".4" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </g>
)

const maple: ReactNode = (
  <g>
    <defs><linearGradient id="lk-maple" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9762f" /><stop offset=".5" stopColor="#b5542a" /><stop offset="1" stopColor="#8f3a22" /></linearGradient></defs>
    <path d="M50 86 C51 104 48 120 44 136" stroke="#7a4a22" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M50 10 L54 26 L58 22 L60 32 L70 22 L68 40 L74 38 L72 46 L90 40 L80 54 L84 57 L76 62 L93 68 L74 73 L77 78 L70 80 L74 90 L58 83 L50 92 L42 83 L26 90 L30 80 L23 78 L26 73 L7 68 L24 62 L16 57 L20 54 L10 40 L28 46 L26 38 L32 40 L30 22 L40 32 L42 22 L46 26 Z" fill="url(#lk-maple)" />
    <path d="M50 90 V16 M50 62 L84 44 M50 62 L16 44 M50 74 L86 68 M50 74 L14 68 M50 46 L67 26 M50 46 L33 26 M62 56 l4 -12 M38 56 l-4 -12 M64 71 l8 6 M36 71 l-8 6 M50 30 l5 -8 M50 30 l-5 -8" stroke="#6a2a14" strokeOpacity=".6" strokeWidth=".6" fill="none" strokeLinecap="round" />
    <circle cx="64" cy="50" r="2.4" fill="#5a2410" opacity=".35" /><circle cx="33" cy="64" r="1.6" fill="#5a2410" opacity=".35" /><circle cx="46" cy="34" r="1.2" fill="#5a2410" opacity=".3" />
  </g>
)

const oakD = (() => {
  const up: string[] = [], dn: string[] = [], n = 48
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = 21 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 0.6) * (0.68 + 0.32 * Math.cos(6.2832 * 5 * t + Math.PI)) * (0.7 + t * 0.5)
    up.push(`${f1(t * 104)} ${f1(-w)}`); dn.push(`${f1(t * 104)} ${f1(w * 0.94)}`)
  }
  return `M${up.join('L')}L${dn.reverse().join('L')}Z`
})()
const oak: ReactNode = (
  <g transform="translate(46 128) rotate(-86)">
    <defs><linearGradient id="lk-oak" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a6a34" /><stop offset=".5" stopColor="#9a7a3a" /><stop offset="1" stopColor="#7f8244" /></linearGradient></defs>
    <path d="M-10 0 H2" stroke="#6a4a22" strokeWidth="1.6" strokeLinecap="round" />
    <path d={oakD} fill="url(#lk-oak)" />
    <path d={`M0 0 H100 ${[14, 34, 54, 74, 92].map((x, i) => `M${x - 6} 0 L${x + 4} ${-12 - i * 1.4} M${x - 6} 0 L${x + 4} ${11 + i * 1.3}`).join(' ')}`} stroke="#5a3d1a" strokeOpacity=".55" strokeWidth=".6" fill="none" strokeLinecap="round" />
    <circle cx="40" cy="-8" r="1.6" fill="#4a2c10" opacity=".4" /><circle cx="70" cy="9" r="2.2" fill="#4a2c10" opacity=".3" />
  </g>
)

const olive: ReactNode = (
  <g>
    {stem('M40 134 C46 100 52 60 60 10', 1.3, '#7a7250')}
    {Array.from({ length: 9 }, (_, i) => {
      const t = i / 8, y = 122 - t * 104, x = 42 + t * 16.6, side = i % 2 ? 1 : -1
      return <g key={i}>{leaf(x, y, 25 - t * 8, 3.4, side > 0 ? -34 - t * 10 : 208 + t * 10, i % 3 === 0 ? '#9aa888' : '#7f9070', '#ffffff50')}</g>
    })}
    {leaf(60, 12, 14, 2.6, -80, '#8a9a78', '#ffffff50')}
    {[[57, 78, 14], [38, 98, -18]].map(([x, y, a], i) => <g key={i}><path d={`M${x} ${y - 5} l${a > 0 ? -5 : 6} -4`} stroke="#7a7250" strokeWidth=".7" /><ellipse cx={x} cy={y} rx="3.6" ry="5.2" fill="#3a3528" transform={`rotate(${a} ${x} ${y})`} /><ellipse cx={x - 1} cy={y - 1.6} rx="1" ry="2" fill="#fff" opacity=".2" transform={`rotate(${a} ${x} ${y})`} /></g>)}
  </g>
)

const ivy: ReactNode = (
  <g>
    <defs><radialGradient id="lk-ivy" cx="50%" cy="60%" r="70%"><stop offset="0" stopColor="#5a7446" /><stop offset="1" stopColor="#3f5a34" /></radialGradient></defs>
    <path d="M50 92 C52 106 50 122 54 136" stroke="#5a4a30" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    <path d="M50 14 C56 26 60 30 68 32 C74 28 84 28 92 36 C82 42 78 50 80 60 C84 68 82 78 76 86 C68 82 60 84 50 94 C40 84 32 82 24 86 C18 78 16 68 20 60 C22 50 18 42 8 36 C16 28 26 28 32 32 C40 30 44 26 50 14 Z" fill="url(#lk-ivy)" />
    <path d="M50 92 V20 M50 70 L84 38 M50 70 L16 38 M50 80 L74 80 M50 80 L26 80 M58 62 l14 -2 M42 62 l-14 -2 M50 44 l8 -8 M50 44 l-8 -8" stroke="#c8d4a8" strokeOpacity=".7" strokeWidth=".7" fill="none" strokeLinecap="round" />
  </g>
)

// ---------- feathers ----------
interface FeatherOpts { id: string; len: number; wid: number; base: string; tip?: string; shaft?: string; bars?: { color: string; n: number; w: number; o?: number }; eye?: boolean; bend?: number; edge?: string; fluff?: string }

function feather(o: FeatherOpts): ReactNode {
  const { id, len, wid, base, tip = base, shaft = '#e8dcc0', bars, eye, bend = 8, edge, fluff } = o
  const r = seeded(id)
  const y0 = 128, y1 = y0 - len
  // vane outline with a few splits, in a straight frame; the bend is applied by a skewing curve
  const side = (dir: number) => {
    const pts: string[] = []
    const n = 26
    for (let i = 0; i <= n; i++) {
      const t = i / n
      let w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)), 0.55) * (dir > 0 ? 1 : 0.78) * (1 - t * 0.12)
      if (i > 2 && i < n - 2 && r() < 0.16) w *= 0.62
      pts.push(`${f1(50 + dir * w + bend * Math.sin(t * 1.6))} ${f1(y0 - 14 - t * (len - 14))}`)
    }
    return pts
  }
  const L = side(-1), R = side(1)
  const outline = `M${L.join('L')}L${R.reverse().join('L')}Z`
  const cx = (t: number) => 50 + bend * Math.sin(t * 1.6)
  let barbs = ''
  for (let i = 0; i < 44; i++) { const t = i / 44, y = y0 - 14 - t * (len - 14), x = cx(t); barbs += `M${f1(x)} ${f1(y)}l${f1(-wid)} ${f1(-wid * 0.62)}M${f1(x)} ${f1(y)}l${f1(wid * 1.2)} ${f1(-wid * 0.62)}` }
  const clip = `lk-f-${id}`
  return (
    <g transform={`rotate(${-bend * 0.6} 50 128)`}>
      <defs>
        <linearGradient id={clip + 'g'} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={base} /><stop offset=".65" stopColor={base} /><stop offset="1" stopColor={tip} /></linearGradient>
        <clipPath id={clip}><path d={outline} /></clipPath>
      </defs>
      {fluff && <path d={Array.from({ length: 16 }, (_, i) => { const y = y0 - 4 - i * 0.9, s = i % 2 ? 1 : -1; return `M50 ${f1(y)} q${s * 6} ${-2 - r() * 3} ${s * (8 + r() * 6)} ${-6 - r() * 5}` }).join('')} stroke={fluff} strokeWidth=".7" fill="none" opacity=".8" strokeLinecap="round" />}
      <path d={outline} fill={`url(#${clip}g)`} />
      <g clipPath={`url(#${clip})`}>
        {bars && Array.from({ length: bars.n }, (_, i) => { const t = (i + 0.6) / bars.n, y = y0 - 14 - t * (len - 14), x = cx(t); return <path key={i} d={`M${f1(x - wid * 1.3)} ${f1(y - wid * 0.7)} L${f1(x)} ${f1(y)} L${f1(x + wid * 1.4)} ${f1(y - wid * 0.7)}`} stroke={bars.color} strokeWidth={bars.w} fill="none" opacity={bars.o ?? 0.85} /> })}
        {edge && <path d={outline} fill="none" stroke={edge} strokeWidth="5" opacity=".7" />}
        <path d={barbs} stroke="#000" strokeOpacity=".16" strokeWidth=".3" fill="none" />
        <path d={barbs} stroke="#fff" strokeOpacity=".12" strokeWidth=".3" fill="none" transform="translate(.5 .3)" />
        {eye && (() => { const t = 0.8, x = cx(t), y = y0 - 14 - t * (len - 14); return <g><ellipse cx={x} cy={y} rx={wid * 0.8} ry={wid * 0.98} fill="#b08a2a" /><ellipse cx={x} cy={y + 1} rx={wid * 0.62} ry={wid * 0.78} fill="#2f7a6a" /><ellipse cx={x} cy={y + 2} rx={wid * 0.44} ry={wid * 0.54} fill="#2a4a9a" /><path d={`M${x - wid * 0.3} ${y + 2.6} a${wid * 0.3} ${wid * 0.34} 0 1 1 ${wid * 0.6} 0 q${-wid * 0.3} ${-wid * 0.3} ${-wid * 0.6} 0 Z`} fill="#1c1c3a" /></g> })()}
      </g>
      <path d={`M50 ${y0} C50 ${y0 - len * 0.3} ${f1(cx(0.4))} ${f1(y0 - len * 0.5)} ${f1(cx(1))} ${y1 + 1}`} stroke={shaft} strokeWidth="1.1" fill="none" strokeLinecap="round" />
      <path d={`M50 ${y0} V${y0 - 12}`} stroke={shaft} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  )
}

const k = (id: string, group: KeepsakeDef['group'], art: ReactNode): KeepsakeDef => ({ id, nameKey: 'composer.keep.' + id, kind: group === 'flowers' || group === 'leaves' ? 'flower' : 'keepsake', group, art })

export const KEEPS_1: KeepsakeDef[] = [
  k('violet', 'flowers', violet), k('pansy', 'flowers', pansy), k('forgetmenot', 'flowers', forget), k('lavender', 'flowers', lavender),
  k('daisy', 'flowers', daisy), k('poppy', 'flowers', poppy), k('edelweiss', 'flowers', edelweiss), k('clover', 'flowers', clover),
  k('rosepetals', 'flowers', rosepetals), k('buttercup', 'flowers', buttercup),
  k('fern', 'leaves', fern), k('ginkgo', 'leaves', ginkgo), k('maple', 'leaves', maple), k('oak', 'leaves', oak), k('olive', 'leaves', olive), k('ivy', 'leaves', ivy),
  k('feather', 'feathers', feather({ id: 'feather', len: 112, wid: 13, base: '#8d8a84', tip: '#55524e', bars: { color: '#3f3c3a', n: 5, w: 2.4, o: 0.35 }, fluff: '#b9b4aa' })),
  k('feather-jay', 'feathers', feather({ id: 'jay', len: 92, wid: 11, base: '#4f86c4', tip: '#2a3a52', bars: { color: '#16223a', n: 15, w: 1.7 }, edge: '#1c2636', shaft: '#d8d8d8', bend: 5 })),
  k('feather-pheasant', 'feathers', feather({ id: 'pheasant', len: 118, wid: 9, base: '#b07a3c', tip: '#8a5426', bars: { color: '#3a2412', n: 17, w: 2.2 }, shaft: '#e2cfa4', bend: 11 })),
  k('feather-peacock', 'feathers', feather({ id: 'peacock', len: 116, wid: 14, base: '#5a7a4a', tip: '#3f8a66', eye: true, shaft: '#d9d2b0', bend: 4, bars: { color: '#8aa25a', n: 20, w: 0.7, o: 0.6 } })),
  k('feather-owl', 'feathers', feather({ id: 'owl', len: 96, wid: 15, base: '#c9b08a', tip: '#a8895e', bars: { color: '#5a4226', n: 7, w: 4, o: 0.7 }, fluff: '#e2d6c0', bend: 7 })),
  k('feather-swan', 'feathers', feather({ id: 'swan', len: 114, wid: 13, base: '#f4f0e4', tip: '#e2dccb', shaft: '#d0c6a8', fluff: '#f6f2e8', bend: 9 })),
]

export { k as keep }
