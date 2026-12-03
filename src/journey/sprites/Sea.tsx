// The sea around the ships: a moving waterline that cuts the hull, drifting wavelets, bow wave and wake.
import { useId, type ReactNode } from 'react'
import { INK, J, PAPER, cut, hair, useMotion } from './parts'

function wavePath(level: number, close: boolean): string {
  let d = close ? `M-60 -90H190V${level}` : `M190 ${level}`
  for (let x = 190; x > -60; x -= 16) d += 'q-4-2.200-8 0t-8 0'
  return close ? d + 'Z' : d
}

/** Everything inside floats: it is cut off at a waterline whose ripples run aft. */
export function Afloat({ level = 77, from = 10, to = 118, children }: { level?: number; from?: number; to?: number; children: ReactNode }) {
  const id = 'ljs' + useId().replace(/[^a-zA-Z0-9]/g, '')
  const m = useMotion()
  const run = m === 'moving' ? 'ljs-sea-run' : m === 'resting' ? 'ljs-sea-run ljs-sea-slow' : undefined
  return (
    <>
      <defs>
        <clipPath id={id}><path className={run} d={wavePath(level, true)} /></clipPath>
        <clipPath id={id + 'b'}><path d={`M${from} ${level - 6}H${to}V${level + 6}H${from}Z`} /></clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>{children}</g>
      <g clipPath={`url(#${id}b)`}>
        <path className={run} d={wavePath(level + 0.2, false)} fill="none" stroke={PAPER} strokeWidth="1.300" />
      </g>
    </>
  )
}

const WAVELET = 'M0 0q2.500-2.200 5 0t5 0'
/** Short crests that drift aft and fade: [x, y, delay 0..1, foam?] */
export function Wavelets({ spots, period = 3.4 }: { spots: [number, number, number, boolean?][]; period?: number }) {
  const m = useMotion()
  if (m === 'still') {
    return <g opacity=".5">{spots.filter((_, i) => i % 2 === 0).map(([x, y], i) => <path key={i} d={WAVELET} transform={`translate(${x - 8} ${y})`} {...hair} strokeWidth=".7" />)}</g>
  }
  const p = m === 'resting' ? period * 2.2 : period
  return (
    <g className="ljs-fx">
      {spots.map(([x, y, d, foam], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path className={'ljs-fxo ' + (m === 'resting' ? 'ljs-wavelet-lazy' : 'ljs-wavelet')} d={WAVELET} fill="none" stroke={foam ? PAPER : INK}
            strokeWidth={foam ? 1.1 : 0.7} strokeLinecap="round" style={{ animationDuration: `${p}s`, animationDelay: `${-d * p}s` }} />
        </g>
      ))}
    </g>
  )
}

/** The curl of white water at the stem. */
export function BowWave({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const m = useMotion()
  if (m === 'resting') return null
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <J x={0} y={0} k="bow-wave">
        <path d="M-9 2q.5-4.500 4.500-4.800 1.500-3.800 5.500-2.700 3.500-1 4.500 2.500 3 .5 2.500 5z" fill={PAPER} stroke={INK} strokeWidth=".7" strokeLinejoin="round" />
        <path d="M-4.500-2.800q1.500 1 1.500 2.800M1-5.500q2 1.200 2.200 3.500" {...hair} strokeWidth=".4" opacity=".55" />
      </J>
      {m === 'moving' && <>
        <circle className="ljs-fxo ljs-spray" cx="5" cy="-7" r=".8" fill={PAPER} stroke={INK} strokeWidth=".3" />
        <circle className="ljs-fxo ljs-spray" cx="8.500" cy="-5" r=".6" fill={PAPER} stroke={INK} strokeWidth=".3" style={{ animationDelay: '-.5s' }} />
      </>}
    </g>
  )
}

/** Foam left astern. */
export function Wake({ x, y, count = 4, long = false }: { x: number; y: number; count?: number; long?: boolean }) {
  const m = useMotion()
  if (m !== 'moving') return null
  const p = long ? 3 : 2.4
  return (
    <g className="ljs-fx">
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${x} ${y + (i % 2) * 2.4})`}>
          <g className={'ljs-fxo ' + (long ? 'ljs-wake-long' : 'ljs-wake')} style={{ animationDuration: `${p}s`, animationDelay: `${(-i / count) * p}s` }}>
            <path d="M0 0q-3-2.200-6 0t-6 0" {...cut} strokeWidth="1.300" />
            <path d="M0 1.300q-3-2.200-6 0t-6 0" {...hair} strokeWidth=".4" opacity=".7" />
          </g>
        </g>
      ))}
    </g>
  )
}
