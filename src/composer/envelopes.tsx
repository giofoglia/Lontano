import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import type { LetterDesign, User } from '../types'
import { useT } from '../lib/i18n'
import './strings'
import './composer.css'
import { fontById } from './fonts'
import { luminance, shade } from './geometry'
import { resolvePaper } from './papers'
import { StampArt } from './stamps'
import { WaxSealArt } from './seals'

export interface EnvelopeStyleDef {
  id: string
  nameKey: string
  /** default envelope colour (the user may override it) */
  color: string
  border?: 'airmail' | 'mourning'
  lining: { kind: 'plain' | 'diamonds' | 'sprigs' | 'stripes'; a: string; b: string }
}

export const ENVELOPE_STYLES: EnvelopeStyleDef[] = [
  { id: 'classic', nameKey: 'composer.env.classic', color: '#f2e8d0', lining: { kind: 'plain', a: '#e6d8b8', b: '#e6d8b8' } },
  { id: 'airmail', nameKey: 'composer.env.airmail', color: '#f3f0e6', border: 'airmail', lining: { kind: 'stripes', a: '#dfe7ee', b: '#cdd9e4' } },
  { id: 'kraft', nameKey: 'composer.env.kraft', color: '#c9a474', lining: { kind: 'plain', a: '#b78f5e', b: '#b78f5e' } },
  { id: 'paleblue', nameKey: 'composer.env.paleblue', color: '#cdd9e4', lining: { kind: 'plain', a: '#eef2f4', b: '#eef2f4' } },
  { id: 'mourning', nameKey: 'composer.env.mourning', color: '#efebe2', border: 'mourning', lining: { kind: 'plain', a: '#3a3633', b: '#3a3633' } },
  { id: 'lined', nameKey: 'composer.env.lined', color: '#efe4cc', lining: { kind: 'diamonds', a: '#27405e', b: '#c9a24a' } },
  { id: 'lined-rose', nameKey: 'composer.env.linedRose', color: '#f1ddd6', lining: { kind: 'sprigs', a: '#8f3d55', b: '#f3d3cf' } },
]

export function envelopeStyleById(id: string) {
  return ENVELOPE_STYLES.find(s => s.id === id) ?? ENVELOPE_STYLES[0]
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const EW = 320, EH = 210
const FLAP = 'M0,0 L320,0 L173,113 Q160,123 147,113 Z'
const FLAP_UP = 'M0,0 L320,0 L173,-113 Q160,-123 147,-113 Z'

type Who = { name: string; place: string; country?: string } | null
const who = (u: User | null | undefined): Who => u ? { name: u.name, place: u.place.name, country: u.place.country } : null

export interface EnvelopeArtProps {
  design: LetterDesign
  from: User | null
  to: User | null
  side: 'front' | 'back'
  flap?: 'open' | 'closed'
  letter?: 'hidden' | 'in' | 'out' | 'flat'
  seal?: 'none' | 'pressed' | 'cracked'
  cheap?: boolean
  /** extra room above the envelope in user units (for the open flap and the letter) */
  headroom?: number
  postmark?: { place: string; date: number }
  sealButton?: { label: string; onActivate: () => void }
  title?: string
}

function fit(text: string, max: number, widthPer: number, avail: number) {
  return Math.min(max, avail / Math.max(1, text.length * widthPer))
}

/** The envelope drawing itself. Internal building block of <Envelope> and of the sealing scene. */
export function EnvelopeArt({ design, from, to, side, flap = 'closed', letter = 'hidden', seal = 'none', cheap, headroom = 0, postmark, sealButton, title }: EnvelopeArtProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const env = design.envelope
  const style = envelopeStyleById(env.styleId)
  const color = env.color || style.color
  const dark = luminance(color) < 0.4
  const edge = shade(color, dark ? 0.25 : -0.22)
  const font = fontById(design.fontId)
  const ink = dark && luminance(design.inkColor) < 0.4 ? '#f1e8d6' : design.inkColor
  const paper = resolvePaper(design)
  const f = who(from), r = who(to)
  const textStyle = (size: number) => ({ fontFamily: font.family, fontSize: size * font.scale })

  const defs = (
    <defs>
      {!cheap && (
        <filter id={uid + 't'} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="3" />
          <feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .08  0 0 0 .55 -.16" />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
      )}
      {style.border === 'airmail' && (
        <pattern id={uid + 'a'} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="24" height="24" fill={color} /><rect width="6" height="24" fill="#b3312c" /><rect x="12" width="6" height="24" fill="#2b4a80" />
        </pattern>
      )}
      {style.lining.kind === 'diamonds' && (
        <pattern id={uid + 'l'} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="16" height="16" fill={style.lining.a} /><rect x="5" y="5" width="6" height="6" fill="none" stroke={style.lining.b} strokeWidth="1" /><circle cx="0" cy="0" r="1.2" fill={style.lining.b} /><circle cx="16" cy="16" r="1.2" fill={style.lining.b} /><circle cx="0" cy="16" r="1.2" fill={style.lining.b} /><circle cx="16" cy="0" r="1.2" fill={style.lining.b} />
        </pattern>
      )}
      {style.lining.kind === 'sprigs' && (
        <pattern id={uid + 'l'} width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill={style.lining.a} />
          <g fill={style.lining.b}><circle cx="5" cy="5" r="1.6" /><circle cx="3" cy="7.4" r="1.2" /><circle cx="7.4" cy="7" r="1.2" /><circle cx="15" cy="15" r="1.6" /><circle cx="13" cy="17.4" r="1.2" /><circle cx="17.4" cy="17" r="1.2" /></g>
          <path d="M5 8 v4 M15 18 v2 M15 0 v2" stroke={style.lining.b} strokeWidth=".7" />
        </pattern>
      )}
      {style.lining.kind === 'stripes' && (
        <pattern id={uid + 'l'} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="10" height="10" fill={style.lining.a} /><rect width="5" height="10" fill={style.lining.b} />
        </pattern>
      )}
    </defs>
  )
  const lining = style.lining.kind === 'plain' ? style.lining.a : `url(#${uid}l)`
  const border = style.border === 'airmail'
    ? <rect x="5" y="5" width={EW - 10} height={EH - 10} fill="none" stroke={`url(#${uid}a)`} strokeWidth="10" />
    : style.border === 'mourning'
      ? <rect x="4.5" y="4.5" width={EW - 9} height={EH - 9} fill="none" stroke="#1c1a19" strokeWidth="9" />
      : null
  const texture = cheap ? null : <rect width={EW} height={EH} rx="2.5" filter={`url(#${uid}t)`} opacity=".8" style={{ mixBlendMode: 'multiply' }} />
  const vb = `0 ${-headroom} ${EW} ${EH + headroom}`

  if (side === 'front') {
    const name = r?.name ?? ''
    const place = r ? r.place : ''
    const d = postmark ? new Date(postmark.date) : null
    return (
      <svg className="lc-env-svg" viewBox={vb} role="img" aria-label={title}>
        {defs}
        <rect x="1.5" y="3" width={EW - 1} height={EH} rx="3" fill="#1d120a" opacity={cheap ? 0.18 : 0.22} />
        <rect width={EW} height={EH} rx="2.5" fill={color} />
        {texture}
        {border}
        <rect x=".5" y=".5" width={EW - 1} height={EH - 1} rx="2.5" fill="none" stroke={edge} strokeWidth="1" opacity=".7" />
        {r ? (
          <g fill={ink} textAnchor="middle" style={{ mixBlendMode: dark ? 'normal' : 'multiply' }}>
            <text x="150" y="112" style={textStyle(fit(name, 27, 0.5 * font.scale, 210))}>{name}</text>
            <text x="160" y="143" style={textStyle(fit(place, 21, 0.5 * font.scale, 190))}>{place}</text>
            {r.country && <text x="172" y="169" style={textStyle(fit(r.country, 17, 0.5 * font.scale, 170))}>{r.country}</text>}
          </g>
        ) : (
          <g stroke={edge} strokeWidth="1" strokeDasharray="1 4" strokeLinecap="round"><path d="M70 112 H240 M90 140 H240 M110 166 H240" /></g>
        )}
        <g transform="translate(254 17) rotate(2.5 24 28) scale(.8)"><StampArt id={env.stampId} flat={cheap} /></g>
        {postmark && d && (
          <g transform="rotate(-9 236 48)" fill="none" stroke="#221c1a" opacity=".78" style={{ mixBlendMode: 'multiply' }}>
            <circle cx="236" cy="48" r="23" strokeWidth="1.5" />
            <circle cx="236" cy="48" r="15" strokeWidth=".8" />
            <path id={uid + 'p'} d="M218.5 48 A17.5 17.5 0 0 1 253.5 48" stroke="none" />
            <text fill="#221c1a" stroke="none" textAnchor="middle" style={{ fontFamily: "'Special Elite', 'Courier New', monospace", fontSize: fit(postmark.place, 6.4, 0.72, 50), letterSpacing: 0.6 }}>
              <textPath href={`#${uid}p`} startOffset="50%">{postmark.place.toUpperCase().slice(0, 18)}</textPath>
            </text>
            <g fill="#221c1a" stroke="none" textAnchor="middle" style={{ fontFamily: "'Special Elite', 'Courier New', monospace" }}>
              <text x="236" y="47.5" fontSize="6.6">{d.getDate()} {ROMAN[d.getMonth()]}</text>
              <text x="236" y="55.5" fontSize="6.2">{d.getFullYear()}</text>
              <text x="236" y="66.5" fontSize="5">✶</text>
            </g>
            {[36, 42, 48, 54, 60].map(y => <path key={y} d={`M260 ${y} q5 -3.4 10 0 t10 0 t10 0 t10 0 t10 0`} strokeWidth="1.2" />)}
          </g>
        )}
      </svg>
    )
  }

  // ----- back -----
  const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sealButton?.onActivate() } }
  const initial = f?.name.trim().slice(0, 1)
  const sealArt = <WaxSealArt color={env.sealColor} emblem={env.sealEmblem} initial={initial} uid={uid + 'x'} cheap={cheap} />
  return (
    <svg className="lc-env-svg lc-envb" viewBox={vb} data-flap={flap} data-letter={letter} data-seal={seal} role="img" aria-label={title}>
      {defs}
      <clipPath id={uid + 'c1'}><path d="M-80 -80 H2 L-7 -30 L6 -8 L-5 18 L3 80 H-80 Z" /></clipPath>
      <clipPath id={uid + 'c2'}><path d="M80 -80 H2 L-7 -30 L6 -8 L-5 18 L3 80 H80 Z" /></clipPath>
      <rect x="1.5" y="3" width={EW - 1} height={EH} rx="3" fill="#1d120a" opacity={cheap ? 0.18 : 0.22} />
      <rect width={EW} height={EH} rx="2.5" fill={lining} />
      <path d="M0 0 L160 104 L320 0 Z" fill="#000" opacity=".12" />
      <g className="lc-flap-in">
        <path d={FLAP_UP} fill={lining} />
        <path d={FLAP_UP} fill="none" stroke={color} strokeWidth="7" strokeLinejoin="round" />
        <path d={FLAP_UP} fill="none" stroke={edge} strokeWidth=".8" />
      </g>
      {letter !== 'hidden' && (
        <g className="lc-env-letter">
          <g className="lc-env-fold is-top" style={{ transformOrigin: '0px 62px' }}>
            <rect x="44" y="-18" width="232" height="80" fill={paper.color} stroke="rgba(60,40,20,.25)" strokeWidth=".6" />
            <g stroke={design.inkColor} strokeWidth="1.3" opacity=".5" strokeLinecap="round"><path d="M62 4 H150 M62 22 H256 M62 36 H250 M62 50 H258" /></g>
          </g>
          <g className="lc-env-fold is-bottom" style={{ transformOrigin: '0px 142px' }}>
            <rect x="44" y="142" width="232" height="80" fill={paper.color} stroke="rgba(60,40,20,.25)" strokeWidth=".6" />
            <g stroke={design.inkColor} strokeWidth="1.3" opacity=".5" strokeLinecap="round"><path d="M62 156 H252 M62 170 H258 M62 184 H200 M180 206 H250" /></g>
          </g>
          <rect x="44" y="62" width="232" height="80" fill={shade(paper.color, -0.03)} stroke="rgba(60,40,20,.3)" strokeWidth=".6" />
          <g stroke={design.inkColor} strokeWidth="1.3" opacity=".5" strokeLinecap="round"><path d="M62 78 H256 M62 92 H250 M62 106 H258 M62 120 H244 M62 134 H254" /></g>
        </g>
      )}
      <path d="M0 0 L160 104 L320 0 V210 H0 Z" fill={color} />
      {!cheap && <path d="M0 0 L160 104 L320 0 V210 H0 Z" filter={`url(#${uid}t)`} opacity=".8" style={{ mixBlendMode: 'multiply' }} />}
      <path d="M0 210 L136 90 M320 210 L184 90" stroke={edge} strokeWidth="1" opacity=".8" fill="none" />
      <path d="M0 210 L136 90 L160 104 L184 90 L320 210 Z" fill="#fff" opacity=".07" />
      <path d="M0 0 L160 104 L320 0" stroke={edge} strokeWidth=".8" fill="none" opacity=".6" />
      {border}
      <rect x=".5" y=".5" width={EW - 1} height={EH - 1} rx="2.5" fill="none" stroke={edge} strokeWidth="1" opacity=".7" />
      <g className="lc-flap-out">
        <path d={FLAP} fill="#1d120a" opacity=".2" transform="translate(0 2.6)" />
        <path d={FLAP} fill={shade(color, dark ? 0.05 : 0.035)} />
        {!cheap && <path d={FLAP} filter={`url(#${uid}t)`} opacity=".8" style={{ mixBlendMode: 'multiply' }} />}
        {style.border === 'mourning' && <path d="M4 3 L160 116 L316 3" fill="none" stroke="#1c1a19" strokeWidth="7" />}
        <path d={FLAP} fill="none" stroke={edge} strokeWidth=".9" />
        {f && (
          <g fill={ink} textAnchor="middle" style={{ mixBlendMode: dark ? 'normal' : 'multiply' }}>
            <text x="160" y="27" style={textStyle(fit(f.name, 15, 0.5 * font.scale, 170))}>{f.name}</text>
            <text x="160" y="45" style={textStyle(fit(f.place, 12.5, 0.5 * font.scale, 120))}>{f.place}</text>
          </g>
        )}
      </g>
      <g transform="translate(160 117) scale(.45)">
        {sealButton ? (
          <g className="lc-seal-btn" role="button" tabIndex={0} aria-label={sealButton.label} onClick={sealButton.onActivate} onKeyDown={key}>
            <circle className="lc-seal-pulse" r="52" fill="none" stroke={shade(env.sealColor, 0.3)} strokeWidth="3" />
            <circle className="lc-seal-focus" r="58" fill="none" stroke="#26384d" strokeWidth="5" />
            <g className="lc-seal-anim">{sealArt}</g>
            <circle r="72" fill="transparent" />
          </g>
        ) : (<>
          <g className="lc-seal-half is-left" clipPath={`url(#${uid}c1)`}><g className="lc-seal-anim">{sealArt}</g></g>
          <g className="lc-seal-half is-right" clipPath={`url(#${uid}c2)`}><g className="lc-seal-anim">{sealArt}</g></g>
          <path className="lc-seal-crack" d="M2 -46 L-7 -30 L6 -8 L-5 18 L3 46" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
        </>)}
      </g>
    </svg>
  )
}

export interface EnvelopeProps {
  design: LetterDesign
  from: User
  to: User
  /** defaults to 'back' when onOpen is given, otherwise 'front' */
  side?: 'front' | 'back'
  sealed: boolean
  /** when given (and sealed), the wax seal becomes a button: crack, open, then onOpen() */
  onOpen?: () => void
  size?: 'sm' | 'md' | 'lg'
  postmark?: { place: string; date: number }
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function Envelope({ design, from, to, side, sealed, onOpen, size = 'md', postmark }: EnvelopeProps) {
  const t = useT()
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0) // 0 sealed, 1 seal cracked, 2 flap open, 3 letter out
  const timers = useRef<number[]>([])
  const onOpenRef = useRef(onOpen)
  onOpenRef.current = onOpen
  useEffect(() => () => { timers.current.forEach(clearTimeout) }, [])
  const s = side ?? (onOpen ? 'back' : 'front')
  const interactive = sealed && !!onOpen && s === 'back'

  const open = () => {
    if (stage !== 0) return
    const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    if (reduced()) { setStage(3); later(250, () => onOpenRef.current?.()); return }
    setStage(1)
    later(520, () => setStage(2))
    later(1250, () => setStage(3))
    later(2150, () => onOpenRef.current?.())
  }

  const label = s === 'front'
    ? t('composer.env.aria.front', { name: to.name, place: to.place.name })
    : t('composer.env.aria.back', { name: from.name, place: from.place.name })
  return (
    <div className={`lc-env is-${size}` + (interactive ? ' is-openable' : '') + (stage > 0 ? ' is-opening' : '')}>
      <EnvelopeArt
        design={design} from={from} to={to} side={s} cheap={size === 'sm'} headroom={interactive ? 126 : 0} postmark={postmark} title={label}
        flap={!sealed || stage >= 2 ? (sealed ? 'open' : 'closed') : 'closed'}
        letter={interactive ? (stage >= 3 ? 'out' : 'in') : 'hidden'}
        seal={!sealed ? 'none' : stage >= 1 ? 'cracked' : 'pressed'}
        sealButton={interactive && stage === 0 ? { label: t('composer.env.breakSeal'), onActivate: open } : undefined}
      />
      {interactive && stage === 0 && <p className="lc-env-hint" aria-hidden="true">{t('composer.env.breakSealHint')}</p>}
    </div>
  )
}
