// Code-drawn writing instruments for the pen tray. Each lies along a 120 x 20 box, point to the left.
import { useId } from 'react'
import type { JSX } from 'react'
import type { ToolId } from './engine'

function Pencil({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id + 'b'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4f8a5e" /><stop offset=".3" stopColor="#2f6a40" /><stop offset=".34" stopColor="#25573a" />
          <stop offset=".68" stopColor="#1f4c31" /><stop offset=".72" stopColor="#173b26" /><stop offset="1" stopColor="#10291a" />
        </linearGradient>
        <linearGradient id={id + 'f'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5e2a2" /><stop offset=".45" stopColor="#c99a3e" /><stop offset="1" stopColor="#7a5a1e" />
        </linearGradient>
        <linearGradient id={id + 'w'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2d2a8" /><stop offset="1" stopColor="#c89664" />
        </linearGradient>
      </defs>
      <path d="M8 8.6 L21 4.6 V15.4 L8 11.4 Z" fill={`url(#${id}w)`} />
      <path d="M2.2 10 L8.4 8.4 V11.6 Z" fill="#38383d" />
      <path d="M21 4.6 Q19.4 6.4 21 8.2 Q19.4 10 21 11.8 Q19.4 13.6 21 15.4 H98 V4.6 Z" fill={`url(#${id}b)`} />
      <text x="40" y="11.6" fontSize="3.6" fontFamily="Georgia, serif" letterSpacing=".4" fill="#e7c76c">LONTANO  2B</text>
      <rect x="98" y="4.3" width="9" height="11.4" fill={`url(#${id}f)`} />
      <path d="M100 4.3 V15.7 M102 4.3 V15.7 M104.6 4.3 V15.7" stroke="#6d4f17" strokeWidth=".5" opacity=".7" />
      <rect x="106.6" y="4.6" width="11" height="10.8" rx="2.2" fill="#e29a90" />
      <rect x="107" y="5.2" width="10" height="2.2" rx="1" fill="#f4c2ba" opacity=".7" />
    </>
  )
}

function DipPen({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f6f8" /><stop offset=".4" stopColor="#a9b0b8" /><stop offset=".6" stopColor="#6c737c" /><stop offset="1" stopColor="#c4c9cf" />
        </linearGradient>
        <linearGradient id={id + 'h'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b2643a" /><stop offset=".35" stopColor="#7a3418" /><stop offset="1" stopColor="#3d170a" />
        </linearGradient>
        <linearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e3a4" /><stop offset=".5" stopColor="#b98a32" /><stop offset="1" stopColor="#6e5016" />
        </linearGradient>
      </defs>
      <path d="M2 10 L13 7.4 Q19 6.1 24 6.5 V13.5 Q19 13.9 13 12.6 Z" fill={`url(#${id}s)`} stroke="#4b5158" strokeWidth=".35" />
      <path d="M2.4 10 H13" stroke="#30353b" strokeWidth=".5" />
      <circle cx="14" cy="10" r="1.1" fill="#30353b" />
      <path d="M17 8 Q20 7.4 23 7.6 M17 12 Q20 12.6 23 12.4" stroke="#5a6068" strokeWidth=".35" fill="none" />
      <rect x="24" y="5.4" width="9" height="9.2" fill={`url(#${id}g)`} />
      <path d="M26 5.4 V14.6 M31 5.4 V14.6" stroke="#6e5016" strokeWidth=".5" />
      <path d="M33 5.6 C40 3.6 48 3.8 55 5.8 V14.2 C48 16.2 40 16.4 33 14.4 Z" fill={`url(#${id}h)`} />
      <path d="M37 5 V15 M51 5.2 V14.8" stroke="#2a0f05" strokeWidth=".6" opacity=".6" />
      <rect x="55" y="5.4" width="2.4" height="9.2" fill={`url(#${id}g)`} />
      <path d="M57.4 6.2 L114 7.6 Q118 8 118 10 Q118 12 114 12.4 L57.4 13.8 Z" fill={`url(#${id}h)`} />
      <path d="M70 6.5 V13.5 M71.4 6.5 V13.5 M100 7.2 V12.8" stroke="#2a0f05" strokeWidth=".5" opacity=".55" />
      <path d="M36 6.2 C44 4.8 50 5 54 6 M59 7.2 L113 8.4" stroke="#fff" strokeWidth=".7" opacity=".35" fill="none" />
    </>
  )
}

function Quill({ id }: { id: string }) {
  // rachis y along the feather, and the half width of each vane
  const ry = (x: number) => 10 - Math.pow((x - 22) / 96, 1.6) * 5.6
  const up = (x: number) => { const t = (x - 34) / 84; return t <= 0 ? 0 : 8.4 * Math.pow(Math.sin(Math.PI * Math.min(1, t) ** 0.75), 0.8) * (t > 0.9 ? 1 - (t - 0.9) * 4 : 1) }
  const lo = (x: number) => up(x) * 0.42
  let top = 'M34 ' + ry(34), bot = ''
  for (let x = 36; x <= 118; x += 2) top += ` L${x} ${(ry(x) - up(x)).toFixed(2)}`
  for (let x = 118; x >= 36; x -= 2) bot += ` L${x} ${(ry(x) + lo(x)).toFixed(2)}`
  const barbs: string[] = []
  for (let x = 38; x < 116; x += 2.6) {
    const gap = (x > 62 && x < 66) || (x > 92 && x < 95)
    if (gap) continue
    barbs.push(`M${x} ${ry(x).toFixed(2)} L${(x + 5).toFixed(2)} ${(ry(x + 5) - up(x + 5) * 0.96).toFixed(2)}`)
    barbs.push(`M${x} ${ry(x).toFixed(2)} L${(x + 4).toFixed(2)} ${(ry(x + 4) + lo(x + 4) * 0.94).toFixed(2)}`)
  }
  return (
    <>
      <defs>
        <linearGradient id={id + 'v'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9ab92" /><stop offset=".5" stopColor="#f2ebdc" /><stop offset="1" stopColor="#d8ccb4" />
        </linearGradient>
        <linearGradient id={id + 'c'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2b2420" /><stop offset=".22" stopColor="#7d6a52" /><stop offset=".4" stopColor="#e9dcc0" /><stop offset="1" stopColor="#f3ead6" />
        </linearGradient>
      </defs>
      <path d={top + bot + ' Z'} fill={`url(#${id}v)`} stroke="#a99a80" strokeWidth=".3" />
      <path d={barbs.join(' ')} stroke="#a6977c" strokeWidth=".3" opacity=".8" />
      <path d="M62.5 5.6 L64.5 9.2 M92.5 3.1 L94 7.4" stroke="#f1e9d8" strokeWidth="1.3" />
      <path d="M2 10.4 L9 8.7 L24 8.5 V11.5 L9 11.3 Z" fill={`url(#${id}c)`} stroke="#8a7658" strokeWidth=".3" />
      <path d="M2.4 10.3 H8" stroke="#1d1814" strokeWidth=".4" />
      <path d={`M24 10 Q70 ${ry(70)} 118 ${ry(118)}`} stroke="#e8dcc3" strokeWidth="1.5" fill="none" />
      <path d={`M24 9.4 Q70 ${ry(70) - 0.6} 118 ${ry(118) - 0.6}`} stroke="#fff" strokeWidth=".4" opacity=".7" fill="none" />
    </>
  )
}

function Fountain({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id + 'g'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbeab0" /><stop offset=".45" stopColor="#d4a640" /><stop offset="1" stopColor="#7d5814" />
        </linearGradient>
        <linearGradient id={id + 'k'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a5a60" /><stop offset=".22" stopColor="#1b1b1f" /><stop offset=".8" stopColor="#09090b" /><stop offset="1" stopColor="#26262a" />
        </linearGradient>
      </defs>
      <path d="M2 10 L11 7.8 Q17 6.4 22 6.8 V13.2 Q17 13.6 11 12.2 Z" fill={`url(#${id}g)`} stroke="#6e4c10" strokeWidth=".3" />
      <path d="M2.4 10 H12" stroke="#5a3e0c" strokeWidth=".45" />
      <circle cx="12.6" cy="10" r=".9" fill="#5a3e0c" />
      <path d="M15 8.2 Q17.5 10 15 11.8 M18 7.8 Q21 10 18 12.2" stroke="#8a6418" strokeWidth=".35" fill="none" />
      <path d="M22 6.4 L34 5.4 V14.6 L22 13.6 Z" fill={`url(#${id}k)`} />
      <rect x="34" y="5.1" width="2" height="9.8" fill={`url(#${id}g)`} />
      <path d="M36 5.1 H91 V14.9 H36 Z" fill={`url(#${id}k)`} />
      <rect x="90" y="4.7" width="4.6" height="10.6" fill={`url(#${id}g)`} />
      <path d="M94.6 4.7 H113 Q118 4.7 118 10 Q118 15.3 113 15.3 H94.6 Z" fill={`url(#${id}k)`} />
      <path d="M97 3.6 H112.5 Q115 3.6 115 6" stroke={`url(#${id}g)`} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <circle cx="97.6" cy="4.6" r="1.2" fill={`url(#${id}g)`} />
      <rect x="116.8" y="7.6" width="1.6" height="4.8" rx=".8" fill={`url(#${id}g)`} />
      <path d="M37 6.6 H90 M96 6.4 H112" stroke="#fff" strokeWidth=".6" opacity=".3" />
    </>
  )
}

const ART: Record<ToolId, (p: { id: string }) => JSX.Element> = { pencil: Pencil, pen: DipPen, quill: Quill, fountain: Fountain }

/** A writing instrument lying point-left in a 120 x 20 box. */
export function PenArt({ tool, className }: { tool: ToolId; className?: string }) {
  const id = 'pa' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const A = ART[tool]
  return (
    <svg className={className} viewBox="-1 0 122 20" aria-hidden="true" focusable="false">
      <ellipse cx="62" cy="17.6" rx="54" ry="1.6" fill="#000" opacity=".28" className="pt-shadow" />
      <A id={id} />
    </svg>
  )
}
