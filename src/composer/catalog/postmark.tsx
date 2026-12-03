// The cancellation struck over the stamp: a circular datestamp with the town and date, and a killer
// (wavy machine lines, a barred oval, roller bars or a mute grid) that ties the stamp to the cover.
import { hash, rng } from '../geometry'
import { stampSize } from '../stamps'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const TYPE = `'Special Elite', 'Courier New', monospace`
const SANS = `'Oswald', 'Arial Narrow', Arial, sans-serif`

export interface PostmarkProps {
  place: string
  date: number
  stampId: string
  /** unique id prefix for the text paths */
  uid: string
  /** no ink texture (thumbnails) */
  cheap?: boolean
}

/** Drawn in envelope coordinates: the stamp sits with its top right corner at (302, 17), scaled by .8. */
export function Postmark({ place, date, stampId, uid, cheap }: PostmarkProps) {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return null
  const seed = hash(place + '|' + date + '|' + stampId)
  const r = rng(seed)
  const variant = seed % 4
  const { w, h } = stampSize(stampId)
  const left = 302 - w * 0.8, bottom = 17 + h * 0.8
  const R = variant === 3 ? 19 : 22
  const cx = Math.max(96, left - R * 0.42 + (r() - 0.5) * 6), cy = Math.min(bottom - 4, 17 + h * 0.8 * 0.56) + (r() - 0.5) * 6
  const rot = -13 + r() * 19
  const ink = variant === 2 ? '#2a2440' : '#221c1a'
  const town = (place || 'Lontano').toUpperCase().slice(0, 20)
  const townSize = Math.min(6.4, (R * 2.5) / Math.max(6, town.length * 0.68))
  const kx = cx + R + 3, kw = 302 - kx + 8
  const arc = (rad: number, up: boolean) => up ? `M${cx - rad} ${cy} A${rad} ${rad} 0 0 1 ${cx + rad} ${cy}` : `M${cx - rad} ${cy} A${rad} ${rad} 0 0 0 ${cx + rad} ${cy}`
  const dateLine = `${d.getDate()} ${ROMAN[d.getMonth()]}`
  const year = String(d.getFullYear())
  const hour = `${(d.getHours() % 12) || 12}${d.getHours() < 12 ? 'M' : 'S'}`

  let killer
  if (variant === 0) {
    killer = [-12, -6, 0, 6, 12].map(o => <path key={o} d={`M${kx} ${cy + o} ${Array.from({ length: Math.ceil(kw / 10) }, () => 'q2.5 -3.4 5 0 t5 0').join(' ')}`} strokeWidth="1.25" />)
  } else if (variant === 1) {
    const ox = kx + 17, n = 9
    killer = (
      <g>
        {Array.from({ length: n }, (_, i) => {
          const y = cy - 20 + (i * 40) / (n - 1), half = 17 * Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / 21.5, 2)))
          const gap = Math.abs(y - cy) < 6.5 ? 7 : 0
          return gap
            ? <path key={i} d={`M${ox - half} ${y} H${ox - gap} M${ox + gap} ${y} H${ox + half}`} strokeWidth="2.5" />
            : <path key={i} d={`M${ox - half} ${y} H${ox + half}`} strokeWidth="2.5" />
        })}
        <text x={ox} y={cy + 3.6} fill={ink} stroke="none" textAnchor="middle" style={{ fontFamily: SANS, fontSize: 10, fontWeight: 600 }}>{(seed >>> 4) % 89 + 10}</text>
      </g>
    )
  } else if (variant === 2) {
    killer = [-13.5, -8.1, -2.7, 2.7, 8.1, 13.5].map(o => <path key={o} d={`M${kx - 2} ${cy + o} H${kx + kw}`} strokeWidth={Math.abs(o) > 10 ? 1.9 : 1.2} />)
  } else {
    const ox = kx + 15
    killer = <g>{Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => {
      const x = ox - 13.75 + i * 5.5, y = cy - 13.75 + j * 5.5
      return Math.abs(i - 2.5) + Math.abs(j - 2.5) < 4.2 ? <path key={`${i}${j}`} d={`M${x} ${y - 2} l2 2 l-2 2 l-2 -2 Z`} fill={ink} stroke="none" /> : null
    }))}</g>
  }

  return (
    <g transform={`rotate(${rot.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})`} opacity={cheap ? 0.7 : 0.86} style={{ mixBlendMode: 'multiply' }}>
      <g fill="none" stroke={ink} strokeLinecap="round" mask={cheap ? undefined : 'url(#lsStrike)'}>
        <circle cx={cx} cy={cy} r={R} strokeWidth={variant === 3 ? 1.2 : 1.5} strokeDasharray={variant === 3 ? '2.2 1.1' : undefined} />
        {variant !== 1 && <circle cx={cx} cy={cy} r={R - (variant === 2 ? 7.4 : 7)} strokeWidth=".8" />}
        {variant === 2 && (
          <g>
            <path d={`M${cx - R + 1} ${cy - 4.6} H${cx + R - 1} M${cx - R + 1} ${cy + 4.4} H${cx + R - 1}`} strokeWidth=".9" />
            <path d={Array.from({ length: 7 }, (_, i) => `M${cx - 9 + i * 3} ${cy + 6.6} v6.4`).join('')} strokeWidth=".8" />
          </g>
        )}
        <path id={uid + 'p'} d={arc(R - 5.4, true)} stroke="none" />
        <path id={uid + 'q'} d={arc(R - 1.6, false)} stroke="none" />
        <text fill={ink} stroke="none" textAnchor="middle" style={{ fontFamily: variant === 1 ? SANS : TYPE, fontSize: townSize, letterSpacing: 0.5, fontWeight: variant === 1 ? 600 : 400 }}>
          <textPath href={`#${uid}p`} startOffset="50%">{town}</textPath>
        </text>
        {variant !== 2 && (
          <text fill={ink} stroke="none" textAnchor="middle" style={{ fontFamily: variant === 1 ? SANS : TYPE, fontSize: 4.6, letterSpacing: 1.2 }}>
            <textPath href={`#${uid}q`} startOffset="50%">{variant === 0 ? '✶ POSTE ✶' : variant === 1 ? 'ARRIVI E PARTENZE' : '✶  ✶  ✶'}</textPath>
          </text>
        )}
        <g fill={ink} stroke="none" textAnchor="middle" style={{ fontFamily: variant === 1 ? SANS : TYPE }}>
          {variant === 2 ? (
            <text x={cx} y={cy + 2.2} fontSize="6.2">{dateLine} {year.slice(2)} · {hour}</text>
          ) : (<>
            <text x={cx} y={cy - 0.6} fontSize="6.6">{dateLine}</text>
            <text x={cx} y={cy + 6.6} fontSize="6">{year}</text>
            {variant === 1 && <text x={cx} y={cy - 7.6} fontSize="4.4">{hour}</text>}
          </>)}
        </g>
        {killer}
      </g>
    </g>
  )
}
