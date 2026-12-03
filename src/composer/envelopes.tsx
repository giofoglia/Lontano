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
import './stationery.css'
import { useTex } from './paper/textures'
import {
  ENVELOPE_STYLES, ENVELOPE_FAMILIES, envelopeStyleById, flapOf, outlinePath, linerPaint, marbleKey, wearLayers,
  Marks, StringButton, StringTie, AddressBlock, SenderBlock,
} from './paper/envelopeKit'

export type { EnvelopeStyleDef, EnvFamily } from './paper/envelopeKit'
export { ENVELOPE_STYLES, ENVELOPE_FAMILIES, envelopeStyleById }

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
const EW = 320, EH = 210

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

  const geom = flapOf(style)
  const stock = style.stock ?? 'wove'
  const grainUrl = useTex(cheap ? null : 'grain:' + stock)
  const linerSeen = side === 'back' && (flap === 'open' || letter !== 'hidden')
  const marbleUrl = useTex(linerSeen ? marbleKey(style) : null)
  const liner = linerSeen ? linerPaint(style, uid, marbleUrl) : { defs: null, fill: style.lining.a }
  const wear = style.wear ?? 0
  const dog = wear >= 0.8 ? (side === 'front' ? 'bl' as const : 'br' as const) : null
  const outline = outlinePath(dog)
  const worn = wear > 0 && !cheap ? wearLayers(uid, wear, side, color) : null
  const gilt = style.trim === 'gilt'
  const body = `${geom.throat} ${dog === 'br' ? 'V192 L302 210' : 'V210'} H0 Z`

  const defs = (
    <defs>
      {grainUrl && (
        <pattern id={uid + 'g'} width="124" height="124" patternUnits="userSpaceOnUse">
          <image href={grainUrl} width="124" height="124" preserveAspectRatio="none" />
        </pattern>
      )}
      {!cheap && (
        <linearGradient id={uid + 'lt'} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={dark ? 0.1 : 0.22} /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#2a1a08" stopOpacity={dark ? 0.2 : 0.09} />
        </linearGradient>
      )}
      {!cheap && (
        <linearGradient id={uid + 'fl'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#2a1a08" stopOpacity=".07" />
        </linearGradient>
      )}
      {side === 'back' && (<>
        <linearGradient id={uid + 'fs'} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="26">
          <stop offset="0" stopColor="#1d120a" stopOpacity=".3" /><stop offset="1" stopColor="#1d120a" stopOpacity="0" />
        </linearGradient>
        <clipPath id={uid + 'fc'}><path d={geom.flap} /></clipPath>
        <clipPath id={uid + 'bc'}><path d={body} /></clipPath>
        <clipPath id={uid + 'th'}><path d={`${geom.throat} V-200 H0 Z`} /></clipPath>
      </>)}
      {gilt && (
        <linearGradient id={uid + 'au'} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a6a1f" /><stop offset=".3" stopColor="#f0d98a" /><stop offset=".55" stopColor="#b08a30" /><stop offset=".8" stopColor="#f6e6a6" /><stop offset="1" stopColor="#8a6a1f" />
        </linearGradient>
      )}
      {style.border === 'airmail' && (
        <pattern id={uid + 'a'} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="24" height="24" fill={color} /><rect width="6" height="24" fill="#b3312c" /><rect x="12" width="6" height="24" fill="#2b4a80" />
        </pattern>
      )}
      {liner.defs}
      {worn?.defs}
    </defs>
  )
  const lining = liner.fill
  const border = style.border === 'airmail'
    ? <rect x="5" y="5" width={EW - 10} height={EH - 10} fill="none" stroke={`url(#${uid}a)`} strokeWidth="10" opacity=".92" />
    : style.border === 'mourning'
      ? <rect x="4.5" y="4.5" width={EW - 9} height={EH - 9} fill="none" stroke="#1c1a19" strokeWidth="9" />
      : null
  const grainFill = grainUrl ? `url(#${uid}g)` : null
  const shadow = (<>
    <path d={outline} transform="translate(1.5 3)" fill="#1d120a" opacity={cheap ? 0.18 : 0.2} />
    {!cheap && <path d={outline} transform="translate(2.5 7)" fill="#1d120a" opacity=".08" />}
  </>)
  const vb = `0 ${-headroom} ${EW} ${EH + headroom}`

  if (side === 'front') {
    const name = r?.name ?? ''
    const place = r ? r.place : ''
    const d = postmark ? new Date(postmark.date) : null
    return (
      <svg className="lc-env-svg" viewBox={vb} role="img" aria-label={title}>
        {defs}
        {shadow}
        <path d={outline} fill={color} />
        {grainFill && <path d={outline} fill={grainFill} />}
        {!cheap && <path d={outline} fill={`url(#${uid}lt)`} />}
        {!cheap && (<>
          {/* the flap on the other side shows faintly through the paper */}
          <path d={geom.flap} fill="none" stroke={edge} strokeWidth="1.3" opacity=".1" transform="translate(0 .7)" />
          <path d={geom.flap} fill="none" stroke="#fff" strokeWidth=".9" opacity={dark ? 0.06 : 0.22} />
        </>)}
        {border}
        {gilt && <rect x="6.5" y="6.5" width={EW - 13} height={EH - 13} fill="none" stroke={`url(#${uid}au)`} strokeWidth="1.1" />}
        <Marks style={style} />
        <path d={outline} fill="none" stroke={edge} strokeWidth="1" opacity=".7" />
        {dog && (<>
          <path d="M0 192 L18 210 L20.500 189.500 Z" fill="#1d120a" opacity=".16" />
          <path d="M0 192 L18 210 L18 192 Z" fill={shade(color, dark ? 0.12 : -0.05)} stroke={edge} strokeWidth=".6" strokeLinejoin="round" />
        </>)}
        {r ? (
          <AddressBlock lines={[name, place, ...(r.country ? [r.country] : [])]} font={font} ink={ink} dark={dark} />
        ) : (
          <g stroke={edge} strokeWidth="1" strokeDasharray="1 4" strokeLinecap="round"><path d="M70 112 H240 M90 140 H240 M110 166 H240" /></g>
        )}
        {worn?.art}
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
      {shadow}
      {/* inside of the front panel */}
      <path d={outline} fill={lining} />
      <path d={`${geom.throat} Z`} fill="#000" opacity=".1" />
      <g className="lc-flap-in">
        <g transform="scale(1 -1)">
          <path d={geom.flap} fill={lining} />
          <g clipPath={`url(#${uid}fc)`}>
            <path d={geom.flap} fill="none" stroke={shade(color, dark ? 0.06 : -0.02)} strokeWidth="15" strokeLinejoin="round" />
            <path d={geom.flap} fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" opacity={dark ? 0.08 : 0.2} />
            {gilt && <path d={geom.flap} fill="none" stroke={`url(#${uid}au)`} strokeWidth="1" transform="translate(0 -8.500)" opacity=".9" />}
            <rect width={EW} height="26" fill={`url(#${uid}fs)`} />
          </g>
          <path d={geom.flap} fill="none" stroke={edge} strokeWidth=".8" />
          <path className="lc-flap-shade" d={geom.flap} fill="#1d120a" />
        </g>
      </g>
      {letter !== 'hidden' && (
        <g className="lc-env-letter">
          <rect x="45.500" y="64.500" width="232" height="80" fill="#1d120a" opacity=".2" />
          <g className="lc-env-fold is-top" style={{ transformOrigin: '0px 62px' }}>
            <rect x="44" y="-18" width="232" height="80" fill={paper.color} stroke="rgba(60,40,20,.25)" strokeWidth=".6" />
            <g stroke={design.inkColor} strokeWidth="1.3" opacity=".5" strokeLinecap="round"><path d="M62 4 H150 M62 22 H256 M62 36 H250 M62 50 H258" /></g>
          </g>
          <g className="lc-env-fold is-bottom" style={{ transformOrigin: '0px 142px' }}>
            <rect x="44" y="142" width="232" height="80" fill={paper.color} stroke="rgba(60,40,20,.25)" strokeWidth=".6" />
            <g stroke={design.inkColor} strokeWidth="1.3" opacity=".5" strokeLinecap="round"><path d="M62 156 H252 M62 170 H258 M62 184 H200 M180 206 H250" /></g>
          </g>
          <rect x="44" y="62" width="232" height="80" fill={shade(paper.color, -0.03)} stroke="rgba(60,40,20,.3)" strokeWidth=".6" />
          {/* the folded edges of the sheets behind */}
          <path d="M44.500 64.200 H275.500 M44.500 66.300 H275.500" stroke="rgba(60,40,20,.2)" strokeWidth=".5" />
          <rect x="44" y="62" width="232" height="9" fill="#fff" opacity=".25" />
          <g stroke={design.inkColor} strokeWidth="1.3" opacity=".5" strokeLinecap="round"><path d="M62 80 H256 M62 93 H250 M62 106 H258 M62 120 H244 M62 134 H254" /></g>
        </g>
      )}
      {/* shade thrown into the pocket by the back panels */}
      <g clipPath={`url(#${uid}th)`}>
        <path d={geom.throat} fill="none" stroke="#1d120a" strokeWidth="13" opacity=".1" />
        <path d={geom.throat} fill="none" stroke="#1d120a" strokeWidth="5" opacity=".14" />
      </g>
      <path d={body} fill={color} />
      {grainFill && <path d={body} fill={grainFill} />}
      {!cheap && <path d={body} fill={`url(#${uid}lt)`} />}
      <path d={geom.bottom} fill="#fff" opacity=".07" clipPath={`url(#${uid}bc)`} />
      <path d={geom.seams} stroke={edge} strokeWidth="1" opacity=".75" fill="none" />
      {!cheap && <path d={geom.seams} stroke="#fff" strokeWidth=".8" opacity={dark ? 0.1 : 0.4} fill="none" transform="translate(0 1.200)" />}
      <path d={geom.throat} stroke={edge} strokeWidth=".8" fill="none" opacity=".6" />
      {border && <g clipPath={`url(#${uid}bc)`}>{border}</g>}
      <path d={outline} fill="none" stroke={edge} strokeWidth="1" opacity=".7" />
      {style.closure === 'string' && <StringButton y={152} />}
      <g className="lc-flap-out">
        <path d={geom.flap} fill="#1d120a" opacity=".2" transform="translate(0 2.6)" />
        {!cheap && <path d={geom.flap} fill="#1d120a" opacity=".09" transform="translate(.5 5.500)" />}
        <path d={geom.flap} fill={shade(color, dark ? 0.05 : 0.035)} />
        {grainFill && <path d={geom.flap} fill={grainFill} />}
        {!cheap && <path d={geom.flap} fill={`url(#${uid}fl)`} />}
        <g clipPath={`url(#${uid}fc)`}>
          {style.border === 'mourning' && <path d={geom.flap} fill="none" stroke="#1c1a19" strokeWidth="15" />}
          {style.border === 'airmail' && <path d={geom.flap} fill="none" stroke={`url(#${uid}a)`} strokeWidth="13" opacity=".92" />}
          {gilt && <path d={geom.flap} fill="none" stroke={`url(#${uid}au)`} strokeWidth="1.1" transform="translate(0 -5.500)" />}
        </g>
        <path d={geom.flap} fill="none" stroke={edge} strokeWidth=".9" />
        {f && <SenderBlock name={f.name} place={f.place} font={font} ink={ink} dark={dark} y={style.border ? 34 : 27} />}
        {style.closure === 'string' && <StringButton y={84} />}
        <path className="lc-flap-shade" d={geom.flap} fill="#1d120a" />
      </g>
      {style.closure === 'string' && <g className="lc-env-string"><StringTie y1={84} y2={152} /></g>}
      {worn?.art}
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
        design={design} from={from} to={to} side={s} cheap={size === 'sm'} headroom={interactive ? Math.max(126, flapOf(envelopeStyleById(design.envelope.styleId)).tip + 8) : 0} postmark={postmark} title={label}
        flap={!sealed || stage >= 2 ? (sealed ? 'open' : 'closed') : 'closed'}
        letter={interactive ? (stage >= 3 ? 'out' : 'in') : 'hidden'}
        seal={!sealed ? 'none' : stage >= 1 ? 'cracked' : 'pressed'}
        sealButton={interactive && stage === 0 ? { label: t('composer.env.breakSeal'), onActivate: open } : undefined}
      />
      {interactive && stage === 0 && <p className="lc-env-hint" aria-hidden="true">{t('composer.env.breakSealHint')}</p>}
    </div>
  )
}
