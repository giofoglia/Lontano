// The last step's summary: a slip torn from the post office's counterfoil book (Italy, 1950s).
// Entries are typed in blue carbon; the office datestamp is struck once the wax has set.
import { useId, useState } from 'react'
import type { LetterDesign, User } from '../../types'
import { useT } from '../../lib/i18n'
import { fmtKm } from '../../lib/format'
import { haversineKm } from '../../journey/geo'
import { stampById } from '../stamps'
import { WAX_COLORS, parseSealEmblem } from '../seals'
import { hash } from '../geometry'
import './strings'
import './receipt.css'

interface Props {
  design: LetterDesign
  sender: User
  recipient: User | null
  /** "7 words", already translated */
  words: string
  /** what is enclosed, already translated, or null for nothing */
  enclosed: string | null
  /** the wax has set: the datestamp is struck */
  struck: boolean
}

const up = (s: string) => s.toLocaleUpperCase()

/** The office's circular datestamp, with the uneven ink of a rubber or steel stamp. */
function Datestamp({ place, struck }: { place: string; struck: boolean }) {
  const t = useT()
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  // the time of the strike: the stamp mounts when the wax has set
  const [now] = useState(() => new Date())
  if (!struck) return <span className="lr-pm is-empty" aria-hidden="true" />
  const h = now.getHours()
  const date = `${now.getDate()} ${now.getMonth() + 1} ${String(now.getFullYear()).slice(2)}`
  return (
    <svg className="lr-pm" viewBox="0 0 100 100" role="img" aria-label={t('composer.receipt.struck', { place })}>
      <defs>
        <filter id={id + 'f'}>
          <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="2.2" />
          <feComponentTransfer><feFuncA type="discrete" tableValues="0 1 1 1 .9 1" /></feComponentTransfer>
        </filter>
        <path id={id + 't'} d="M 14 50 A 36 36 0 0 1 86 50" />
        <path id={id + 'b'} d="M 12 50 A 38 38 0 0 0 88 50" />
      </defs>
      <g filter={`url(#${id}f)`} fill="currentColor" stroke="currentColor">
        <circle cx="50" cy="50" r="45" fill="none" strokeWidth="2.6" />
        <circle cx="50" cy="50" r="27" fill="none" strokeWidth="1.6" />
        <text fontSize="11" letterSpacing="1.5" stroke="none"><textPath href={`#${id}t`} startOffset="50%" textAnchor="middle">{up(place).slice(0, 16)}</textPath></text>
        <text fontSize="9.5" letterSpacing="1.5" stroke="none"><textPath href={`#${id}b`} startOffset="50%" textAnchor="middle" dominantBaseline="hanging">LONTANO</textPath></text>
        <text x="50" y="48" textAnchor="middle" fontSize="11" stroke="none">{date}</text>
        <text x="50" y="61" textAnchor="middle" fontSize="10" stroke="none">{h}-{(h + 1) % 24}</text>
      </g>
    </svg>
  )
}

export function Receipt({ design, sender, recipient, words, enclosed, struck }: Props) {
  const t = useT()
  const env = design.envelope
  const no = String(hash(sender.id + '>' + (recipient?.id ?? '')) % 10000).padStart(4, '0')
  const km = recipient ? fmtKm(haversineKm([sender.place.lon, sender.place.lat], [recipient.place.lon, recipient.place.lat])) : '…'
  const wax = WAX_COLORS.find(w => w.color.toLowerCase() === env.sealColor.toLowerCase())
  const seal = t('composer.seal.' + parseSealEmblem(env.sealEmblem).emblem) + ', ' + (wax ? t(wax.nameKey) : t('composer.wax.custom'))
  const to = recipient ? [recipient.name, recipient.place.name + (recipient.place.country ? ` (${recipient.place.country})` : '')] : ['…']
  const rows: [string, string[]][] = [
    ['to', to],
    ['from', [`${sender.name}, ${sender.place.name}`]],
    ['distance', [km]],
    ['contents', [words + '. ' + (enclosed ?? t('composer.receipt.noEnclosures'))]],
    ['stamp', [t(stampById(env.stampId).nameKey)]],
    ['seal', [seal]],
  ]
  return (
    <div className="lr-slip">
      <div className="lr-stub" aria-hidden="true">
        <em>{t('composer.receipt.stub')}</em>
        <b>N. {no}</b>
        <span>{recipient ? up(recipient.name + ' · ' + recipient.place.name) : ''}</span>
        <em>{t('composer.receipt.book')}</em>
      </div>
      <div className="lr-main">
        <h4>{t('composer.receipt.title')} <span>N. {no}</span></h4>
        <span className="lr-rubber">{up(t('composer.receipt.registered'))}</span>
        <dl>
          {rows.map(([k, v]) => <div key={k}><dt>{t('composer.receipt.' + k)}</dt><dd>{v.map((l, i) => <span key={i}>{up(l)}</span>)}</dd></div>)}
        </dl>
        <div className="lr-foot">
          <p>{t('composer.review.note')}</p>
          <Datestamp key={struck ? 1 : 0} place={sender.place.name} struck={struck} />
        </div>
      </div>
    </div>
  )
}
