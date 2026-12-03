// Printed, embossed and painted artwork on the papers: letterheads, forms, borders, watermarks,
// and things showing through from the other side of a sheet. Everything is plain inline SVG.
import { useId } from 'react'
import type { ReactNode } from 'react'
import { PAGE_W, rng, shade } from '../geometry'
import type { PaperDef } from '../papers'
import { Bow, Christmas, FloralMeadow, FloralRose, FloralViolet, FloralWisteria, Heart, Autumn, Spring, Summer, Winter, Leaf, Rose } from './botanical'

const W = PAGE_W
const SC = "'IM Fell English SC', 'IM Fell English', Georgia, serif"
const FELL = "'IM Fell English', Georgia, serif"
const TYPE = "'Special Elite', 'Courier New', monospace"
const GARA = "'EB Garamond', Georgia, serif"
const SCRIPT = "'Pinyon Script', 'Snell Roundhand', cursive"
const f = (n: number) => Math.round(n * 10) / 10

interface Ctx { h: number; thumb: boolean; paper: PaperDef; uid: string }

function Svg({ h, children, blend = 'multiply', className }: { h: number; children: ReactNode; blend?: 'multiply' | 'normal'; className?: string }) {
  return (
    <svg className={'ps-deco' + (blend === 'normal' ? ' is-plain' : '') + (className ? ' ' + className : '')} width={W} height={h} viewBox={`0 0 ${W} ${h}`} aria-hidden="true">
      {children}
    </svg>
  )
}

// ---------- small emblems ----------
function PostHorn({ c, sw = 1.2 }: { c: string; sw?: number }) {
  return (
    <g fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <circle r="13" /><circle r="9.4" strokeWidth={sw * 0.6} />
      <path d="M-3 13 H18 C27 13 31 8 37 1 V29 C31 21 27 17 18 17 H-3" />
      <path d="M-10.5 7.5 L-29 15.5 M-31.5 12.5 l5 7.5" />
      <path d="M-7 -11 C-14 -30 14 -30 7 -11" strokeWidth={sw * 0.7} />
      <path d="M-3 -25 l-4 9 M3 -25 l4 9 M0 -26 v10" strokeWidth={sw * 0.6} />
    </g>
  )
}

const SWALLOW = 'M0 0 C5 -3 11 -3 16 -1 C22 -11 36 -17 52 -16 C42 -11 34 -5 29 3 C38 5 48 11 56 21 C45 16 33 13 23 12 C17 16 9 21 -6 30 C-1 22 2 14 2 8 C-3 7 -8 5 -13 5 C-9 2 -4 0 0 0Z'
function Swallow({ x, y, s = 1, a = 0, c, flip }: { x: number; y: number; s?: number; a?: number; c: string; flip?: boolean }) {
  return <path d={SWALLOW} fill={c} transform={`translate(${x} ${y}) rotate(${a}) scale(${flip ? -s : s} ${s})`} />
}

function Rule({ y, x0 = 54, x1 = W - 54, c, gem = true }: { y: number; x0?: number; x1?: number; c: string; gem?: boolean }) {
  const m = (x0 + x1) / 2
  return gem
    ? <g stroke={c} fill={c}><path d={`M${x0} ${y} H${m - 10} M${m + 10} ${y} H${x1}`} strokeWidth=".8" /><path d={`M${m - 5} ${y} l5 -3.4 l5 3.4 l-5 3.4Z`} stroke="none" /></g>
    : <path d={`M${x0} ${y} H${x1}`} stroke={c} strokeWidth=".8" />
}

// ---------- watermark ----------
export function Watermark({ kind, h }: { kind: 'posthorn' | 'bond'; h: number }) {
  const marks: ReactNode[] = []
  for (let y = 0; y + 300 < h + 420; y += 840) {
    const cy = y + 500
    if (cy > h - 90) break
    marks.push(kind === 'posthorn' ? (
      <g key={y} transform={`translate(${W / 2} ${cy})`}>
        <g transform="translate(-4 -34) scale(2.5)">
          <g opacity=".35"><PostHorn c="#fff" sw={2.6} /></g>
          <PostHorn c="#fff" sw={1.1} />
        </g>
        <text y="78" textAnchor="middle" fill="#fff" style={{ fontFamily: SC, fontSize: 30, letterSpacing: 16 }}>LONTANO</text>
        <path d="M-120 96 H120" stroke="#fff" strokeWidth="1.4" />
      </g>
    ) : (
      <g key={y} transform={`translate(${W / 2} ${cy})`}>
        <path d="M0 -66 L26 -40 L0 -14 L-26 -40Z M0 -56 L16 -40 L0 -24 L-16 -40Z" fill="none" stroke="#fff" strokeWidth="2" />
        <text y="26" textAnchor="middle" fill="#fff" style={{ fontFamily: SC, fontSize: 30, letterSpacing: 12 }}>LONTANO</text>
        <text y="58" textAnchor="middle" fill="#fff" style={{ fontFamily: SC, fontSize: 21, letterSpacing: 22 }}>BOND</text>
      </g>
    ))
  }
  return <svg className="ps-deco ps-watermark" width={W} height={h} viewBox={`0 0 ${W} ${h}`} aria-hidden="true">{marks}</svg>
}

// ---------- letterheads ----------
function Hotel({ h }: Ctx) {
  const c = '#34435a'
  return (
    <Svg h={h}>
      <g transform="translate(300 30)" fill="none" stroke={c} strokeWidth="1">
        <path d="M-34 30 V8 H34 V30 M-38 8 L0 -9 L38 8Z M-44 30 H44" />
        <path d="M-5 30 V18 a5 5 0 0 1 10 0 V30" />
        {[-25, -15, 15, 25].map(x => <path key={x} d={`M${x - 3} 22 V14 a3 3 0 0 1 6 0 V22Z`} strokeWidth=".8" />)}
        <path d="M0 -9 V-19 M0 -19 l10 3 l-10 3" />
        <path d="M-27 8 V4 h6 v4 M21 8 V4 h6 v4" strokeWidth=".8" />
        <path d="M-156 21 H-58 M58 21 H156 M-156 25 H-58 M58 25 H156" strokeWidth=".7" />
        <path d="M-162 23 l3 -3 l3 3 l-3 3Z M162 23 l-3 -3 l-3 3 l3 3Z" fill={c} stroke="none" />
      </g>
      <text x="300" y="89" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 23, letterSpacing: 3 }}>Albergo della Posta Lontana</text>
      <text x="300" y="109" textAnchor="middle" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 13 }}>camere con vista · telegrafo · diligenze ogni mattina</text>
      <Rule y={123} c={c} />
    </Svg>
  )
}

function HotelParis({ h }: Ctx) {
  const c = '#2f4668'
  return (
    <Svg h={h}>
      <g transform="translate(300 40)">
        <ellipse rx="32" ry="24" fill="none" stroke={c} strokeWidth="1" />
        <ellipse rx="28.5" ry="20.5" fill="none" stroke={c} strokeWidth=".5" />
        <Swallow x={-17} y={-3} s={0.62} c={c} a={-8} />
        {/* art nouveau whiplash lines */}
        <path d="M-36 0 C-70 -18 -96 14 -130 0 C-150 -8 -160 4 -150 10 C-144 13 -138 8 -142 4 M36 0 C70 -18 96 14 130 0 C150 -8 160 4 150 10 C144 13 138 8 142 4" fill="none" stroke={c} strokeWidth="1" strokeLinecap="round" />
        <path d="M-52 6 C-76 22 -100 -2 -120 10 M52 6 C76 22 100 -2 120 10" fill="none" stroke={c} strokeWidth=".6" strokeLinecap="round" />
      </g>
      <text x="300" y="88" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 11.5, letterSpacing: 7 }}>GRAND</text>
      <text x="300" y="122" textAnchor="middle" fill={c} style={{ fontFamily: SCRIPT, fontSize: 37 }}>Hôtel de l’Hirondelle Bleue</text>
      <text x="300" y="141" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 11, letterSpacing: 3.2 }}>QUAI DES LETTRES PERDUES · PARIS</text>
      <text x="54" y="141" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 10.5 }}>Ascenseur · Télégraphe</text>
      <text x={W - 54} y="141" textAnchor="end" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 10.5 }}>Paris, le . . . . . . . . . . . .</text>
      <path d={`M54 149 H${W - 54}`} stroke={c} strokeWidth=".7" />
    </Svg>
  )
}

function HotelVenice({ h }: Ctx) {
  const c = '#6a2c27'
  const arches = Array.from({ length: 9 }, (_, i) => `M${i * 14 - 63} 0 V-10 q3.5 -9 7 0 q3.5 -9 7 0`).join('') + 'M63 0 V-10'
  const comet = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -5 L1.4 -1.4 L5 0 L1.4 1.4 L0 5 L-1.4 1.4 L-5 0 L-1.4 -1.4Z" fill={c} />
      <path d="M-4 3 C-14 8 -22 16 -28 26 M-2 5 C-9 12 -13 20 -16 30 M-5 1 C-16 3 -26 8 -34 16" stroke={c} strokeWidth=".7" fill="none" strokeLinecap="round" />
    </g>
  )
  return (
    <Svg h={h}>
      <g transform="translate(300 62)">
        {comet(-16, -40, 0.8)}{comet(8, -48, 1)}{comet(30, -38, 0.7)}
        {/* gondola */}
        <path d="M-58 -6 C-30 6 28 6 56 -8 L62 -20 L59 -8 C30 12 -34 12 -62 -9Z" fill={c} />
        <path d="M-8 -2 V-9 h18 v7" fill="none" stroke={c} strokeWidth="1" />
        <path d="M34 -4 V-24 M34 -24 a2.4 2.4 0 1 0 0.1 0 M30 -16 L52 4" stroke={c} strokeWidth="1" fill="none" strokeLinecap="round" />
        <path d="M-96 10 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 M-70 17 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke={c} strokeWidth=".6" fill="none" />
      </g>
      <g transform="translate(120 74)" stroke={c} strokeWidth=".8" fill="none"><path d={arches} /><path d="M-66 0 H66 M-66 3 H66" /></g>
      <g transform="translate(480 74)" stroke={c} strokeWidth=".8" fill="none"><path d={arches} /><path d="M-66 0 H66 M-66 3 H66" /></g>
      <text x="300" y="104" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 13, letterSpacing: 8 }}>GRAND HOTEL</text>
      <text x="300" y="134" textAnchor="middle" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 29 }}>delle Tre Comete</text>
      <text x="300" y="152" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 10.5, letterSpacing: 3 }}>FONDAMENTA DEL CORRIERE · VENEZIA</text>
      <Rule y={160} c={c} gem={false} />
    </Svg>
  )
}

function HotelAlexandria({ h }: Ctx) {
  const c = '#2c4c3d'
  const palm = (x: number, flip: number) => (
    <g transform={`translate(${x} 78) scale(${flip} 1)`} fill="none" stroke={c} strokeLinecap="round">
      <path d="M0 0 C-3 -18 2 -36 -2 -52" strokeWidth="2.2" />
      <path d="M-3 -8 h5 M-3 -16 h6 M-2 -24 h6 M-2 -32 h5 M-3 -40 h5" strokeWidth=".6" />
      {[[-28, 6], [-24, -12], [-12, -22], [6, -24], [20, -16], [28, 2], [14, 12]].map(([dx, dy], i) => (
        <path key={i} d={`M-2 -52 Q${dx * 0.5} ${-52 + dy - 10} ${dx - 2} ${-52 + dy}`} strokeWidth="1.5" />
      ))}
      {[[-28, 6], [-24, -12], [28, 2], [20, -16]].map(([dx, dy], i) => (
        <path key={'l' + i} d={`M${dx * 0.5 - 2} ${-52 + dy * 0.5 - 6} l${dx * 0.12} 7 M${dx * 0.75 - 2} ${-52 + dy * 0.8 - 3} l${dx * 0.1} 7`} strokeWidth=".6" />
      ))}
    </g>
  )
  return (
    <Svg h={h}>
      {palm(238, 1)}{palm(362, -1)}
      <g transform="translate(300 46)">
        <path d="M6 -19 A19 19 0 1 0 6 19 A15 15 0 1 1 6 -19Z" fill={c} />
        <path d="M11 -6 L12.8 -1.6 L17.4 -1.4 L13.8 1.6 L15 6.2 L11 3.6 L7 6.2 L8.2 1.6 L4.6 -1.4 L9.2 -1.6Z" fill={c} />
      </g>
      <path d="M198 78 H402 M210 81.5 H390" stroke={c} strokeWidth=".8" />
      <text x="300" y="104" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 19, letterSpacing: 4.5 }}>THE PALM &amp; CRESCENT HOTEL</text>
      <text x="300" y="133" textAnchor="middle" fill={c} style={{ fontFamily: SCRIPT, fontSize: 28 }}>Alexandria</text>
      <text x="54" y="150" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 10.5 }}>On the Eastern Harbour</text>
      <text x={W - 54} y="150" textAnchor="end" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 10.5 }}>Telegrams: “Palmcres”</text>
      <path d={`M54 157 H${W - 54}`} stroke={c} strokeWidth=".7" />
    </Svg>
  )
}

function Steamship({ h }: Ctx) {
  const c = '#22385a'
  return (
    <Svg h={h}>
      <g transform="translate(300 70)">
        {/* hull */}
        <path d="M-96 -6 H84 L104 -14 L92 8 H-84 C-90 6 -94 0 -96 -6Z" fill={c} />
        <path d="M-80 -6 V-14 H60 V-6 M-66 -14 V-20 H34 V-14" fill="none" stroke={c} strokeWidth="1" />
        <path d="M-70 -10 h124 M-58 -17 h84" stroke={c} strokeWidth=".5" strokeDasharray="2 3" />
        {/* funnels */}
        <path d="M-34 -20 l2 -22 h12 l2 22Z M4 -20 l2 -22 h12 l2 22Z" fill={c} />
        <path d="M-32.6 -36 h13.2 M5.4 -36 h13.2" stroke="#f4efe2" strokeWidth="2.4" />
        {/* masts and rigging */}
        <path d="M-74 -14 V-52 M62 -14 V-48 M-74 -52 L-96 -6 M-74 -52 L-40 -20 M62 -48 L98 -12 M62 -48 L28 -20" stroke={c} strokeWidth=".7" fill="none" />
        <path d="M-74 -52 l12 3 l-12 3" fill={c} />
        {/* smoke */}
        <path d="M-26 -44 C-30 -54 -44 -50 -46 -58 C-50 -70 -70 -62 -76 -72 C-82 -80 -100 -76 -112 -84 M12 -44 C8 -52 -4 -50 -8 -58 C-12 -66 -28 -62 -34 -70" fill="none" stroke={c} strokeWidth="1" strokeLinecap="round" opacity=".8" />
        <path d="M-22 -46 C-30 -60 -52 -52 -60 -64 C-66 -72 -84 -70 -92 -76" fill="none" stroke={c} strokeWidth="2.6" strokeLinecap="round" opacity=".35" />
        {/* sea */}
        <path d="M-150 12 q7 -5 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 M-122 19 q7 -5 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0" stroke={c} strokeWidth=".7" fill="none" />
      </g>
      {/* house flag */}
      <g transform="translate(74 48)">
        <path d="M0 -18 V26" stroke={c} strokeWidth="1.2" />
        <path d="M1 -17 H40 L31 -6 L40 5 H1Z" fill="none" stroke={c} strokeWidth="1" />
        <text x="15" y="-1.5" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 13 }}>L</text>
      </g>
      <text x="300" y="112" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 17, letterSpacing: 4 }}>NAVIGAZIONE A VAPORE «LONTANO»</text>
      <text x="300" y="130" textAnchor="middle" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 12.5 }}>servizio postale celere per il Levante, le Indie e le Americhe</text>
      <text x="54" y="156" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 13 }}>A bordo del piroscafo</text>
      <path d="M176 157 H356" stroke={c} strokeWidth=".7" strokeDasharray="1 3" />
      <text x="368" y="156" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 13 }}>addì</text>
      <path d={`M396 157 H${W - 54}`} stroke={c} strokeWidth=".7" strokeDasharray="1 3" />
    </Svg>
  )
}

function Cafe({ h }: Ctx) {
  const c = '#5b3a22'
  return (
    <Svg h={h}>
      <rect x="16" y="16" width={W - 32} height={h - 32} fill="none" stroke={c} strokeWidth="1.6" opacity=".85" />
      <rect x="21" y="21" width={W - 42} height={h - 42} fill="none" stroke={c} strokeWidth=".6" opacity=".85" />
      {[[16, 16], [W - 16, 16], [16, h - 16], [W - 16, h - 16]].map(([x, y], i) => <path key={i} d={`M${x - 5} ${y} l5 -5 l5 5 l-5 5Z`} fill={c} />)}
      <g transform="translate(300 62)">
        {/* cup and saucer */}
        <path d="M-20 -10 H20 C20 6 12 14 0 14 C-12 14 -20 6 -20 -10Z" fill="none" stroke={c} strokeWidth="1.3" />
        <path d="M20 -6 C32 -8 32 6 17 6" fill="none" stroke={c} strokeWidth="1.3" />
        <path d="M-30 16 H30 C26 21 -26 21 -30 16Z" fill={c} />
        <path d="M-16 -6 C-15 4 -9 10 -1 11" stroke={c} strokeWidth=".6" fill="none" />
        <path d="M-8 -16 C-13 -24 -3 -28 -8 -37 M2 -16 C-3 -25 8 -29 3 -40 M11 -16 C7 -23 15 -27 11 -34" stroke={c} strokeWidth=".9" fill="none" strokeLinecap="round" />
      </g>
      <Swallow x={196} y={50} s={0.56} c={c} a={-6} />
      <Swallow x={404} y={50} s={0.56} c={c} a={6} flip />
      <text x="300" y="112" textAnchor="middle" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 30 }}>Gran Caffè delle Rondini</text>
      <text x="300" y="131" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 10.5, letterSpacing: 3 }}>CASA FONDATA NEL 1862 · CIOCCOLATA · SORBETTI · GIORNALI ESTERI</text>
      <path d={`M54 142 H${W - 54} M54 145 H${W - 54}`} stroke={c} strokeWidth=".6" />
    </Svg>
  )
}

function Telegram({ h }: Ctx) {
  const c = '#7b3a22'
  const type = { fontFamily: TYPE }
  return (
    <Svg h={h}>
      <rect x="22" y="20" width={W - 44} height={h - 40} fill="none" stroke={c} strokeWidth="1.2" />
      <rect x="22" y="20" width={W - 44} height="52" fill={c} opacity=".13" />
      <g transform="translate(62 46)"><circle r="19" fill="none" stroke={c} strokeWidth="1.2" /><g transform="translate(-1 -1) scale(.62)"><PostHorn c={c} sw={1.6} /></g></g>
      <text x="324" y="57" textAnchor="middle" fill={c} style={{ ...type, fontSize: 30, letterSpacing: 9 }}>TELEGRAMMA</text>
      <path d={`M22 72 H${W - 22} M22 76 H${W - 22} M22 118 H${W - 22}`} stroke={c} strokeWidth="1" />
      <g fill={c} style={{ ...type, fontSize: 11 }}>
        <text x="34" y="102">Ufficio di</text><text x="210" y="102">N.</text><text x="300" y="102">Parole</text><text x="410" y="102">Data</text><text x="492" y="102">Ore</text>
      </g>
      <path d="M100 104 H198 M228 104 H288 M346 104 H398 M442 104 H482 M518 104 H566" stroke={c} strokeWidth=".8" strokeDasharray="1 3" />
      <path d="M204 76 V118 M294 76 V118 M404 76 V118 M486 76 V118" stroke={c} strokeWidth=".7" />
    </Svg>
  )
}

function RailTelegraph({ h }: Ctx) {
  const c = '#4a3626'
  const type = { fontFamily: TYPE }
  const wing = (s: number) => (
    <g transform={`scale(${s} 1)`} fill="none" stroke={c} strokeWidth="1" strokeLinecap="round">
      <path d="M15 -4 C30 -16 52 -18 72 -12 C58 -10 48 -6 40 0 M17 0 C32 -8 50 -8 64 -3 C52 -2 44 2 38 6 M17 4 C28 0 42 2 52 6 C42 6 34 9 28 12" />
    </g>
  )
  return (
    <Svg h={h}>
      <rect x="20" y="22" width={W - 40} height={h - 42} fill="none" stroke={c} strokeWidth="1.5" />
      <rect x="24" y="26" width={W - 48} height={h - 50} fill="none" stroke={c} strokeWidth=".5" />
      <g transform="translate(300 56)">
        <circle r="15" fill="none" stroke={c} strokeWidth="1.6" /><circle r="11.5" fill="none" stroke={c} strokeWidth=".6" /><circle r="3" fill={c} />
        {[0, 45, 90, 135].map(a => <path key={a} d="M-11.5 0 H11.5" stroke={c} strokeWidth="1" transform={`rotate(${a})`} />)}
        {wing(1)}{wing(-1)}
      </g>
      <text x="300" y="94" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 19, letterSpacing: 6 }}>FERROVIE LONTANE</text>
      <text x="300" y="112" textAnchor="middle" fill={c} style={{ ...type, fontSize: 12.5, letterSpacing: 4 }}>TELEGRAFO FERROVIARIO · MODULO N. 14</text>
      <path d={`M24 122 H${W - 24} M24 125 H${W - 24} M24 164 H${W - 24}`} stroke={c} strokeWidth=".9" />
      <path d="M180 125 V164 M316 125 V164 M448 125 V164" stroke={c} strokeWidth=".7" />
      <g fill={c} style={{ ...type, fontSize: 10.5 }}>
        <text x="34" y="140">Stazione di</text><text x="190" y="140">Treno N.</text><text x="326" y="140">Ricevuto ore</text><text x="458" y="140">L’impiegato</text>
      </g>
      <path d="M34 156 H170 M190 156 H306 M326 156 H438 M458 156 H566" stroke={c} strokeWidth=".7" strokeDasharray="1 3" />
      <text x={W - 36} y="44" textAnchor="end" fill="#a3271f" opacity=".8" style={{ ...type, fontSize: 15, letterSpacing: 2 }}>№ 07413</text>
      <text x="36" y="44" fill={c} style={{ ...type, fontSize: 9.5, letterSpacing: 1 }}>URGENTE · PRECEDENZA</text>
    </Svg>
  )
}

function Postcard({ h }: Ctx) {
  const c = '#5a4630'
  return (
    <Svg h={h}>
      <text x="54" y="56" fill={c} style={{ fontFamily: SC, fontSize: 25, letterSpacing: 6 }}>CARTOLINA POSTALE</text>
      <text x="55" y="74" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 12 }}>Carte postale · Post card · Postkarte · Tarjeta postal</text>
      <text x="55" y="90" fill={c} style={{ fontFamily: SC, fontSize: 8.5, letterSpacing: 2.5 }}>UNIONE POSTALE UNIVERSALE</text>
      {/* stamp box */}
      <rect x={W - 124} y="30" width="70" height="84" fill="none" stroke={c} strokeWidth=".9" strokeDasharray="2.5 2.5" />
      <text x={W - 89} y="68" textAnchor="middle" fill={c} opacity=".8" style={{ fontFamily: SC, fontSize: 8, letterSpacing: 1 }}>AFFRANCARE</text>
      <text x={W - 89} y="80" textAnchor="middle" fill={c} opacity=".8" style={{ fontFamily: SC, fontSize: 8, letterSpacing: 1 }}>QUI</text>
      {/* address rules */}
      <path d={`M54 122 H${W - 150} M54 150 H${W - 150} M54 178 H${W - 54}`} stroke={c} strokeWidth=".8" />
      <text x="54" y="112" fill={c} opacity=".85" style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 11.5 }}>A</text>
      <path d={`M54 192 H${W - 54}`} stroke={c} strokeWidth="1.6" />
      <path d={`M54 195.5 H${W - 54}`} stroke={c} strokeWidth=".5" />
      <text x="54" y={h - 30} fill={c} opacity=".7" style={{ fontFamily: SC, fontSize: 7.5, letterSpacing: 2 }}>STAB. LITOGRAFICO LONTANO · SERIE 12, N. 4</text>
    </Svg>
  )
}

// ---------- frames and borders ----------
function Airmail({ h, thumb }: Ctx) {
  // chevrons all round, drawn as slanted lozenges that alternate red, gap, blue, gap
  const b = 12, len = 22, gap = 9, sk = 9
  let red = '', blue = ''
  let k = 0
  const lozenge = (x: number, y: number, horizontal: boolean, l: number) => horizontal
    ? `M${f(x + sk)} ${f(y)} h${f(l)} l${-sk} ${b} h${f(-l)}Z`
    : `M${f(x)} ${f(y + sk)} v${f(l)} l${b} ${-sk} v${f(-l)}Z`
  const run = (total: number, place: (d: number, l: number) => string) => {
    const n = Math.max(1, Math.round((total - gap) / (len + gap)))
    const l = (total - gap) / n - gap
    for (let i = 0; i < n; i++) { const s = place(gap + i * (l + gap), l); if (k++ % 2) blue += s; else red += s }
  }
  run(W - 2 * b, (d, l) => lozenge(b + d - sk / 2, 0, true, l))
  run(h - 2 * b, (d, l) => lozenge(W - b, b + d - sk / 2, false, l))
  run(W - 2 * b, (d, l) => lozenge(W - b - d - l - sk / 2, h - b, true, l))
  run(h - 2 * b, (d, l) => lozenge(0, h - b - d - l - sk / 2, false, l))
  const c = '#2b4a80'
  return (
    <Svg h={h}>
      <path d={red} fill="#b3312c" opacity=".9" /><path d={blue} fill="#2b4a80" opacity=".9" />
      {!thumb && (
        <g transform="translate(40 32)">
          <rect x="0" y="0" width="128" height="26" rx="2" fill="none" stroke={c} strokeWidth="1.1" />
          <path d="M8 13 C13 6 20 5 26 9 C20 10 17 12 15 16 C19 15 23 16 26 18 C19 20 13 18 8 13Z" fill={c} />
          <text x="34" y="12" fill={c} style={{ fontFamily: SC, fontSize: 9.5, letterSpacing: 2.2 }}>PAR AVION</text>
          <text x="34" y="21.5" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 8.5, letterSpacing: 0.6 }}>via aerea · by air mail</text>
        </g>
      )}
    </Svg>
  )
}

function Mourning({ h }: Ctx) {
  return (
    <Svg h={h}>
      <rect x="7" y="7" width={W - 14} height={h - 14} fill="none" stroke="#1b1918" strokeWidth="14" />
      <rect x="20.5" y="20.5" width={W - 41} height={h - 41} fill="none" stroke="#1b1918" strokeWidth=".7" opacity=".7" />
    </Svg>
  )
}

function GiltRule({ h, uid }: Ctx) {
  const g = `url(#${uid}gold)`
  const corner = (x: number, y: number, sx: number, sy: number) => (
    <path key={x + '_' + y} transform={`translate(${x} ${y}) scale(${sx} ${sy})`} d="M0 26 V8 C0 3 3 0 8 0 H26 M4 30 V10 C4 6 6 4 10 4 H30 M9 9 c5 0 8 3 8 8 c-4 0 -8 -3 -8 -8Z" fill="none" stroke={g} strokeWidth="1" />
  )
  return (
    <Svg h={h} blend="normal">
      <defs>
        <linearGradient id={uid + 'gold'} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b88a2c" /><stop offset=".3" stopColor="#e9cf86" /><stop offset=".5" stopColor="#a67c2e" /><stop offset=".7" stopColor="#f0dc9c" /><stop offset="1" stopColor="#9a7224" />
        </linearGradient>
      </defs>
      <rect x="22" y="22" width={W - 44} height={h - 44} fill="none" stroke={g} strokeWidth="1.1" />
      {corner(15, 15, 1, 1)}{corner(W - 15, 15, -1, 1)}{corner(15, h - 15, 1, -1)}{corner(W - 15, h - 15, -1, -1)}
    </Svg>
  )
}

/** Blind embossing: every shape is drawn twice, a highlight up-left and a shadow down-right. */
function Embossed({ children }: { children: ReactNode }) {
  return (
    <>
      <g transform="translate(.9 .9)" stroke="#5a4526" fill="none" opacity=".3">{children}</g>
      <g transform="translate(-.8 -.8)" stroke="#fff" fill="none" opacity=".95">{children}</g>
    </>
  )
}

function Emboss({ h, thumb }: Ctx) {
  const shell = (x: number, y: number, a: number) => (
    <g key={x + '_' + y} transform={`translate(${x} ${y}) rotate(${a})`}>
      <path d="M0 0 C-10 -4 -14 -14 -12 -22 M0 0 C-5 -8 -6 -18 -3 -26 M0 0 C5 -8 6 -18 3 -26 M0 0 C10 -4 14 -14 12 -22 M-12 -22 C-8 -28 8 -28 12 -22" strokeWidth="1.3" />
    </g>
  )
  const beads: string[] = []
  const stepB = thumb ? 40 : 13
  for (let x = 62; x <= W - 62; x += stepB) { beads.push(`M${x} 29 a2 2 0 1 0 0.1 0`); beads.push(`M${x} ${h - 33} a2 2 0 1 0 0.1 0`) }
  for (let y = 62; y <= h - 62; y += stepB) { beads.push(`M31 ${y} a2 2 0 1 0 0.1 0`); beads.push(`M${W - 31} ${y} a2 2 0 1 0 0.1 0`) }
  return (
    <Svg h={h} blend="normal">
      <Embossed>
        <rect x="22" y="22" width={W - 44} height={h - 44} rx="3" strokeWidth="1.6" />
        <rect x="40" y="40" width={W - 80} height={h - 80} rx="2" strokeWidth="1.1" />
        <path d={beads.join('')} strokeWidth="1.1" />
        {shell(40, 40, -45)}{shell(W - 40, 40, 45)}{shell(40, h - 40, -135)}{shell(W - 40, h - 40, 135)}
      </Embossed>
    </Svg>
  )
}

function Monogram({ h, paper }: Ctx) {
  const c = '#27405e'
  const ini = (paper.monogram || 'L').toUpperCase()
  const branch = (s: number) => {
    const leaves: ReactNode[] = []
    for (let i = 0; i < 9; i++) {
      const t = i / 8, a = (200 - t * 150) * (Math.PI / 180)
      const x = Math.cos(a) * 34, y = Math.sin(a) * 34 + 2
      const deg = (a * 180) / Math.PI - 90
      leaves.push(<path key={i} d="M0 0 C3 -3 9 -3 12 0 C9 3 3 3 0 0Z" fill={c} transform={`translate(${f(x)} ${f(y)}) rotate(${f(deg - 28)})`} />)
      leaves.push(<path key={'b' + i} d="M0 0 C3 -3 9 -3 12 0 C9 3 3 3 0 0Z" fill={c} transform={`translate(${f(x)} ${f(y)}) rotate(${f(deg + 34)}) scale(.8)`} />)
    }
    return <g transform={`scale(${s} 1)`}><path d="M-32 -10 A34 34 0 0 0 -4 36" fill="none" stroke={c} strokeWidth=".9" />{leaves}</g>
  }
  return (
    <Svg h={h}>
      <g transform="translate(300 70)">
        {branch(1)}{branch(-1)}
        <path d="M-5 38 l5 4 l5 -4 M-9 41 h18" stroke={c} strokeWidth=".9" fill="none" />
        <path d="M0 -44 L1.6 -39.6 L6 -39 L2.6 -36 L3.6 -31.6 L0 -34 L-3.6 -31.6 L-2.6 -36 L-6 -39 L-1.6 -39.6Z" fill={c} />
        <text y="15" textAnchor="middle" fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 44 }}>{ini}</text>
      </g>
      <Rule y={132} x0={200} x1={400} c={c} />
    </Svg>
  )
}

function Wedding({ h, uid, thumb }: Ctx) {
  const g = `url(#${uid}gold)`
  const pearls: string[] = []
  const stepP = thumb ? 36 : 12
  for (let x = 36; x <= W - 36; x += stepP) { pearls.push(`M${x} 23 a1.9 1.9 0 1 0 0.1 0`); pearls.push(`M${x} ${h - 27} a1.9 1.9 0 1 0 0.1 0`) }
  for (let y = 36; y <= h - 36; y += stepP) { pearls.push(`M25 ${y} a1.9 1.9 0 1 0 0.1 0`); pearls.push(`M${W - 25} ${y} a1.9 1.9 0 1 0 0.1 0`) }
  const blossom = (x: number, y: number, r: number, a: number) => (
    <g key={x + '_' + y} transform={`translate(${x} ${y}) rotate(${a})`}>
      {[0, 72, 144, 216, 288].map(k => <ellipse key={k} cx="0" cy={-r * 0.58} rx={r * 0.36} ry={r * 0.52} fill="#fffdf6" stroke="#b9ad8c" strokeWidth=".5" transform={`rotate(${k})`} />)}
      <circle r={r * 0.2} fill="#d9b24c" />
    </g>
  )
  const spray = (s: number) => (
    <g transform={`scale(${s} 1)`}>
      <path d="M26 6 C56 -6 86 2 118 -8" stroke="#8d9a78" strokeWidth="1" fill="none" />
      <Leaf x={44} y={0} a={-150} L={14} w={4} c="#8d9a78" /><Leaf x={60} y={-2} a={30} L={14} w={4} c="#9aa888" /><Leaf x={84} y={0} a={-140} L={12} w={3.5} c="#8d9a78" /><Leaf x={100} y={-5} a={34} L={12} w={3.5} c="#9aa888" /><Leaf x={118} y={-8} a={-10} L={11} w={3} c="#8d9a78" />
      {blossom(38, 4, 8, 10)}{blossom(72, -4, 7, 40)}{blossom(96, 2, 5.5, 20)}
    </g>
  )
  return (
    <Svg h={h} blend="normal">
      <defs>
        <linearGradient id={uid + 'gold'} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b88a2c" /><stop offset=".3" stopColor="#ead28c" /><stop offset=".5" stopColor="#a67c2e" /><stop offset=".7" stopColor="#f0dc9c" /><stop offset="1" stopColor="#9a7224" />
        </linearGradient>
      </defs>
      <Embossed>
        <rect x="16" y="16" width={W - 32} height={h - 32} rx="2" strokeWidth="1.3" />
        <path d={pearls.join('')} strokeWidth="1" />
      </Embossed>
      <rect x="34" y="34" width={W - 68} height={h - 68} fill="none" stroke={g} strokeWidth="1" />
      <rect x="37.5" y="37.5" width={W - 75} height={h - 75} fill="none" stroke={g} strokeWidth=".45" />
      <g transform="translate(300 74)">
        {spray(1)}{spray(-1)}
        <circle cx="-8" cy="0" r="14" fill="none" stroke={g} strokeWidth="2.4" />
        <circle cx="8" cy="0" r="14" fill="none" stroke={g} strokeWidth="2.4" />
        <path d="M-8 -14 A14 14 0 0 1 4.6 -6" fill="none" stroke="#f6e7b2" strokeWidth=".9" opacity=".9" />
        <path d="M-5 -18 l5 -6 l5 6 l-5 4Z" fill={g} />
      </g>
    </Svg>
  )
}

function Stork({ c }: { c: string }) {
  return (
    <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round">
      {/* body, neck, head */}
      <path d="M-22 4 C-14 -8 10 -10 24 -2 C34 4 46 4 60 -4 C52 -14 52 -22 62 -24 C68 -25 72 -21 72 -17" strokeWidth="1.6" />
      <path d="M-22 4 C-8 14 14 14 30 6 C40 4 50 2 60 -4" strokeWidth="1.6" />
      <path d="M72 -19 L96 -12 L72 -15" strokeWidth="1.3" fill={c} />
      <circle cx="66" cy="-20" r="1" fill={c} />
      {/* wings */}
      <path d="M-6 -6 C-14 -34 -2 -52 18 -62 C12 -46 16 -36 22 -30 C18 -44 26 -54 40 -58 C32 -44 34 -30 28 -6" strokeWidth="1.4" />
      <path d="M0 -20 C4 -30 8 -38 16 -46 M8 -12 C12 -24 18 -34 28 -42" strokeWidth=".7" />
      {/* tail and legs */}
      <path d="M-22 4 L-40 -2 M-22 4 L-42 6 M-22 4 L-38 12" strokeWidth="1.2" />
      <path d="M-6 10 C-24 18 -44 20 -66 20 M-2 11 C-22 22 -42 26 -64 27" strokeWidth="1" />
      {/* the bundle */}
      <path d="M94 -12 C92 0 90 8 88 14" strokeWidth=".8" />
      <path d="M72 18 C72 10 104 10 104 18 C106 34 96 44 88 44 C80 44 70 34 72 18Z" strokeWidth="1.4" />
      <path d="M80 14 L88 6 L96 14" strokeWidth="1.2" />
      <circle cx="88" cy="24" r="5.5" strokeWidth="1" /><path d="M85.5 24 h.5 M90.5 24 h.5 M86.5 27 q1.5 1.4 3 0" strokeWidth=".8" />
    </g>
  )
}

function Birth({ h, paper, thumb }: Ctx) {
  const pink = paper.id === 'birth-pink'
  const c = pink ? '#c27790' : '#5f88b4'
  const pale = pink ? '#e9b3c1' : '#a9c4de'
  const dots: string[] = []
  const stepD = thumb ? 30 : 10
  for (let x = 22; x <= W - 22; x += stepD) { dots.push(`M${x} 15 a1.3 1.3 0 1 0 0.1 0`); dots.push(`M${x} ${h - 17.6} a1.3 1.3 0 1 0 0.1 0`) }
  for (let y = 26; y <= h - 26; y += stepD) { dots.push(`M15 ${y} a1.3 1.3 0 1 0 0.1 0`); dots.push(`M${W - 17.6} ${y} a1.3 1.3 0 1 0 0.1 0`) }
  const star = (x: number, y: number, s: number, k: number) => pink
    ? <Heart key={k} x={x} y={y} s={s * 0.8} c={pale} a={(k * 37) % 40 - 20} o={0.9} />
    : <path key={k} transform={`translate(${x} ${y}) rotate(${(k * 31) % 72}) scale(${s / 5})`} d="M0 -5 L1.5 -1.6 L5 -1.4 L2.2 0.9 L3.1 4.4 L0 2.5 L-3.1 4.4 L-2.2 0.9 L-5 -1.4 L-1.5 -1.6Z" fill={pale} />
  const sky: [number, number, number][] = [[120, 50, 5], [168, 84, 3.5], [92, 96, 3], [210, 40, 3], [438, 44, 4], [486, 80, 5], [524, 46, 3], [404, 92, 3], [60, 60, 3.5], [548, 100, 3.5]]
  return (
    <Svg h={h}>
      <path d={dots.join('')} fill={c} opacity=".7" />
      <g transform="translate(286 76)"><Stork c={c} /></g>
      {sky.map(([x, y, s], k) => star(x, y, s, k))}
      <path d="M96 118 C180 132 420 132 504 118" fill="none" stroke={c} strokeWidth=".8" strokeDasharray="1 4" strokeLinecap="round" />
      {star(40, h - 44, 5, 3)}{star(62, h - 34, 3, 4)}{star(W - 40, h - 44, 5, 5)}{star(W - 62, h - 34, 3, 6)}
    </Svg>
  )
}

function LoveRibbon({ h, uid }: Ctx) {
  const c = '#b5455e'
  const y = 44, rh = 13
  // the ribbon is threaded through slits: visible stretches alternate with gaps
  const vis: [number, number][] = []
  for (let x = 30; x < W - 30; x += 60) vis.push([x, Math.min(W - 30, x + 38)])
  return (
    <Svg h={h} blend="normal">
      <defs>
        <linearGradient id={uid + 'rib'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(c, 0.2)} /><stop offset=".3" stopColor={shade(c, 0.42)} /><stop offset=".55" stopColor={c} /><stop offset="1" stopColor={shade(c, -0.3)} />
        </linearGradient>
      </defs>
      {vis.map(([a, b]) => Math.abs((a + b) / 2 - W / 2) < 40 ? null : (
        <g key={a}>
          <path d={`M${a - 1.5} ${y - 2} v${rh + 4} M${b + 1.5} ${y - 2} v${rh + 4}`} stroke="#6b3f3c" strokeWidth="1.1" opacity=".45" />
          <rect x={a} y={y} width={b - a} height={rh} fill={`url(#${uid}rib)`} />
          <path d={`M${a} ${y + rh + 0.8} H${b}`} stroke="#5a2b2b" strokeWidth="1.4" opacity=".2" />
        </g>
      ))}
      <Bow x={W / 2} y={y + rh / 2} s={1.05} c={c} />
      <g opacity=".9">
        <Heart x={42} y={h - 44} s={7} c="#cf6c80" a={-14} /><Heart x={60} y={h - 30} s={4} c="#dc93a1" a={10} /><Heart x={30} y={h - 26} s={3} c="#dc93a1" a={-20} />
        <Heart x={W - 42} y={h - 44} s={7} c="#cf6c80" a={14} /><Heart x={W - 60} y={h - 30} s={4} c="#dc93a1" a={-10} /><Heart x={W - 30} y={h - 26} s={3} c="#dc93a1" a={20} />
      </g>
      <g opacity=".8" style={{ mixBlendMode: 'multiply' }}>
        <Rose x={34} y={98} r={9} c="#d98a98" /><Leaf x={38} y={108} a={60} L={13} w={4} /><Leaf x={28} y={90} a={-120} L={12} w={3.5} />
        <Rose x={W - 34} y={98} r={9} c="#d98a98" a={40} /><Leaf x={W - 38} y={108} a={120} L={13} w={4} /><Leaf x={W - 28} y={90} a={-60} L={12} w={3.5} />
      </g>
    </Svg>
  )
}

// ---------- forms ----------
function Ledger({ h }: Ctx) {
  const c = '#7fa38d', r = '#c98383'
  return (
    <Svg h={h}>
      <path d={`M0 74 H${W} M0 77.5 H${W}`} stroke={r} strokeWidth="1" opacity=".85" />
      <text x="54" y="58" fill={c} style={{ fontFamily: SC, fontSize: 11, letterSpacing: 3 }}>GIORNALE</text>
      <text x={W - 150} y="58" fill={c} style={{ fontFamily: SC, fontSize: 11, letterSpacing: 2 }}>FOLIO N.</text>
      <path d={`M${W - 92} 59 H${W - 44}`} stroke={c} strokeWidth=".8" strokeDasharray="1 3" />
      <path d={`M${W - 96} 77 V${h} M${W - 92.5} 77 V${h}`} stroke={r} strokeWidth=".7" opacity=".5" />
    </Svg>
  )
}

function Accounting({ h }: Ctx) {
  const g = '#6f9a8a', r = '#c9706c', b = '#7d9fc4'
  const cols = [W - 196, W - 126, W - 56]
  return (
    <Svg h={h}>
      <path d={`M0 64 H${W}`} stroke={g} strokeWidth="1.3" />
      <path d={`M0 96 H${W} M0 99 H${W}`} stroke={g} strokeWidth=".8" />
      <path d={`M74 64 V${h} M77 64 V${h}`} stroke={r} strokeWidth=".9" opacity=".85" />
      {cols.map(x => <path key={x} d={`M${x} 64 V${h} M${x + 3} 64 V${h}`} stroke={r} strokeWidth=".8" opacity=".7" />)}
      {cols.map(x => <path key={'c' + x} d={`M${x + 50} 99 V${h}`} stroke={b} strokeWidth=".6" opacity=".55" />)}
      <g fill={g} style={{ fontFamily: SC, fontSize: 10.5, letterSpacing: 2 }}>
        <text x="26" y="85">DATA</text><text x="150" y="85">DESCRIZIONE</text>
        <text x={cols[0] + 35} y="85" textAnchor="middle">DARE</text><text x={cols[1] + 35} y="85" textAnchor="middle">AVERE</text><text x={cols[2] + 29} y="85" textAnchor="middle">SALDO</text>
      </g>
      <text x="26" y="50" fill={g} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 13 }}>Conto di</text>
      <path d="M84 51 H330" stroke={g} strokeWidth=".7" strokeDasharray="1 3" />
      <text x={W - 26} y="50" textAnchor="end" fill={g} style={{ fontFamily: SC, fontSize: 10, letterSpacing: 2 }}>MOD. 7 · PARTITA DOPPIA</text>
    </Svg>
  )
}

function Carbon({ h }: Ctx) {
  return (
    <Svg h={h}>
      <g transform="translate(492 62) rotate(-7)" opacity=".62">
        <rect x="-52" y="-17" width="104" height="34" rx="3" fill="none" stroke="#a02a2a" strokeWidth="2" />
        <rect x="-48" y="-13" width="96" height="26" rx="2" fill="none" stroke="#a02a2a" strokeWidth=".7" />
        <text y="8" textAnchor="middle" fill="#a02a2a" style={{ fontFamily: TYPE, fontSize: 22, letterSpacing: 6 }}>COPIA</text>
      </g>
      {/* two punched holes for the file, ringed by a faint dent */}
      {[h * 0.33, h * 0.67].map(y => (
        <g key={y} transform={`translate(22 ${f(y)})`}>
          <circle r="6.5" fill="#3a2a1a" opacity=".5" /><circle r="6.5" fill="none" stroke="#5a4a20" strokeWidth="1" opacity=".5" />
          <circle cx="-.8" cy="-.8" r="5.4" fill="#2a1c10" opacity=".55" />
        </g>
      ))}
    </Svg>
  )
}

function Music({ h }: Ctx) {
  const c = '#5f5646'
  return (
    <Svg h={h}>
      <text x="300" y="40" textAnchor="middle" fill={c} opacity=".75" style={{ fontFamily: SC, fontSize: 8.5, letterSpacing: 3 }}>CARTA DA MUSICA · 12 RIGHI · STAB. MUSICALE LONTANO</text>
    </Svg>
  )
}

function Inclusions({ h, thumb }: Ctx) {
  const r = rng(41)
  const n = Math.round(h / (thumb ? 40 : 11))
  const cols = ['#b08a52', '#8e9a6a', '#c79a9a', '#9a8b74', '#7f8fa8', '#c4a24a']
  const out: ReactNode[] = []
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * h, a = r() * 180, l = 4 + r() * 14
    const c = cols[Math.floor(r() * cols.length)]
    const kind = r()
    if (kind < 0.7) out.push(<path key={i} d={`M0 0 q${f(l / 2)} ${f(r() * 5 - 2.5)} ${f(l)} ${f(r() * 3 - 1.5)}`} stroke={c} strokeWidth={f(0.5 + r() * 0.8)} fill="none" opacity={f(0.3 + r() * 0.35)} strokeLinecap="round" transform={`translate(${f(x)} ${f(y)}) rotate(${f(a)})`} />)
    else if (kind < 0.9) out.push(<ellipse key={i} rx={f(2 + r() * 3.5)} ry={f(1.2 + r() * 1.6)} fill={c} opacity={f(0.22 + r() * 0.2)} transform={`translate(${f(x)} ${f(y)}) rotate(${f(a)})`} />)
    else out.push(<path key={i} d="M0 0 C2 -4 8 -4 11 0 C8 3 2 3 0 0Z" fill={['#c98f9c', '#8fa2c9', '#d6b25a'][Math.floor(r() * 3)]} opacity={f(0.3 + r() * 0.2)} transform={`translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${f(0.7 + r() * 0.8)})`} />)
  }
  return <Svg h={h}>{out}</Svg>
}

function Wallpaper({ h, uid }: Ctx) {
  const c = '#7f927a', c2 = '#b9805a'
  return (
    <Svg h={h}>
      <defs>
        <pattern id={uid + 'wp'} width="120" height="168" patternUnits="userSpaceOnUse">
          <g id={uid + 'dm'} fill={c}>
            {/* a damask palmette */}
            <path d="M60 10 C48 30 34 34 30 52 C27 66 40 78 52 72 C44 70 40 60 46 52 C52 46 58 52 60 62 C62 52 68 46 74 52 C80 60 76 70 68 72 C80 78 93 66 90 52 C86 34 72 30 60 10Z" />
            <path d="M60 70 C52 84 40 86 40 100 C40 112 52 116 60 108 C68 116 80 112 80 100 C80 86 68 84 60 70Z M60 82 C64 90 70 92 70 100 C70 104 64 106 60 100 C56 106 50 104 50 100 C50 92 56 90 60 82Z" fillRule="evenodd" />
            <path d="M60 112 C56 126 48 132 38 134 C48 138 56 146 60 160 C64 146 72 138 82 134 C72 132 64 126 60 112Z" />
            <path d="M30 96 C20 92 12 98 12 108 C12 116 20 120 26 116 C20 114 18 108 22 104 C26 102 30 104 30 110Z M90 96 C100 92 108 98 108 108 C108 116 100 120 94 116 C100 114 102 108 98 104 C94 102 90 104 90 110Z" />
          </g>
          <use href={`#${uid}dm`} x="-60" y="-84" /><use href={`#${uid}dm`} x="60" y="-84" /><use href={`#${uid}dm`} x="-60" y="84" /><use href={`#${uid}dm`} x="60" y="84" />
          <path d="M0 0 V168 M60 0 V168" stroke={c2} strokeWidth="1" strokeDasharray="1 7" opacity=".7" />
        </pattern>
      </defs>
      <rect width={W} height={h} fill={`url(#${uid}wp)`} opacity=".3" />
    </Svg>
  )
}

const DECOR: Record<string, (c: Ctx) => ReactNode> = {
  hotel: c => <Hotel {...c} />, 'hotel-paris': c => <HotelParis {...c} />, 'hotel-venice': c => <HotelVenice {...c} />, 'hotel-alexandria': c => <HotelAlexandria {...c} />,
  steamship: c => <Steamship {...c} />, cafe: c => <Cafe {...c} />, telegram: c => <Telegram {...c} />, 'rail-telegraph': c => <RailTelegraph {...c} />, postcard: c => <Postcard {...c} />,
  airmail: c => <Airmail {...c} />, mourning: c => <Mourning {...c} />, giltrule: c => <GiltRule {...c} />, emboss: c => <Emboss {...c} />, monogram: c => <Monogram {...c} />,
  wedding: c => <Wedding {...c} />, 'birth-pink': c => <Birth {...c} />, 'birth-blue': c => <Birth {...c} />, 'love-ribbon': c => <LoveRibbon {...c} />,
  ledger: c => <Ledger {...c} />, accounting: c => <Accounting {...c} />, carbon: c => <Carbon {...c} />, music: c => <Music {...c} />, inclusions: c => <Inclusions {...c} />, wallpaper: c => <Wallpaper {...c} />,
  'floral-rose': c => <Svg h={c.h}><FloralRose h={c.h} W={W} /></Svg>,
  'floral-violet': c => <Svg h={c.h}><FloralViolet h={c.h} W={W} /></Svg>,
  'floral-meadow': c => <Svg h={c.h} blend="normal"><FloralMeadow h={c.h} W={W} thumb={c.thumb} /></Svg>,
  'floral-wisteria': c => <Svg h={c.h}><FloralWisteria W={W} /></Svg>,
  spring: c => <Svg h={c.h}><Spring h={c.h} W={W} /></Svg>,
  summer: c => <Svg h={c.h}><Summer h={c.h} W={W} /></Svg>,
  autumn: c => <Svg h={c.h}><Autumn h={c.h} W={W} /></Svg>,
  winter: c => <Svg h={c.h}><Winter h={c.h} W={W} /></Svg>,
  christmas: c => <Svg h={c.h}><Christmas h={c.h} W={W} thumb={c.thumb} /></Svg>,
}

export function PaperDecor({ paper, h, thumb = false }: { paper: PaperDef; h: number; thumb?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const draw = paper.decoration ? DECOR[paper.decoration] : undefined
  return draw ? <>{draw({ h, thumb, paper, uid })}</> : null
}

// ---------- the other side showing through ----------
const BOOK = [
  'Quando la diligenza si fermò davanti alla locanda, il sole era già',
  'sceso dietro i tetti e la piazza odorava di pioggia e di pane caldo.',
  'Nessuno lo aspettava. Depose la valigia sul selciato, contò le poche',
  'monete che gli restavano e alzò gli occhi verso la finestra accesa.',
  'Dietro i vetri una donna scriveva, china sul foglio, e di tanto in',
  'tanto si fermava a guardare la fiamma della lampada, come chi cerca',
  'una parola che non vuole venire. Egli pensò a tutte le lettere che',
  'aveva lasciato senza risposta, ai mesi di mare, alle città di cui',
  'ricordava soltanto il nome dell’albergo e il colore dei francobolli.',
  'Il postiglione staccò i cavalli. Qualcuno, in fondo alla via, chiuse',
  'una persiana. Allora bussò, piano, due volte, e attese che il passo',
  'leggero scendesse le scale; e gli parve che in quell’attesa ci fosse',
  'già tutto ciò che era venuto a dire, e che le parole, ormai, fossero',
  'soltanto un modo gentile di far passare il tempo fino al mattino.',
  'Dalla cucina saliva un odore di castagne. La padrona, senza voltarsi,',
  'disse che la camera d’angolo era libera e che la posta partiva all’alba.',
]

function BookBack({ h }: { h: number }) {
  const lines: ReactNode[] = []
  const lh = 15.4
  let k = 0
  for (let y = 96; y < h - 70; y += lh, k++) {
    const para = k % 17 === 16
    if (para) continue
    const first = k % 17 === 0
    lines.push(<text key={k} x={first ? 104 : 90} y={f(y)} textLength={first ? 416 : 430} lengthAdjust="spacing">{BOOK[(k + Math.floor(k / 17) * 5) % BOOK.length]}</text>)
  }
  return (
    <g transform={`translate(${W} 0) scale(-1 1)`} fill="#4a3a26" style={{ fontFamily: GARA, fontSize: 11.6 }}>
      <text x="305" y="64" textAnchor="middle" style={{ fontFamily: SC, fontSize: 9.5, letterSpacing: 4 }}>LA LOCANDA DEL POSTIGLIONE</text>
      <text x="90" y="64" style={{ fontSize: 11 }}>148</text>
      {lines}
    </g>
  )
}

function wobbly(cx: number, cy: number, rad: number, seed: number, n = 40, rough = 0.2): string {
  const r = rng(seed)
  const amp = Array.from({ length: 5 }, () => [r() * rough, r() * Math.PI * 2])
  const pts: string[] = []
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    let k = 1
    amp.forEach(([m, ph], j) => { k += m * Math.sin(a * (j + 2) + ph) })
    pts.push(`${f(cx + Math.cos(a) * rad * k)},${f(cy + Math.sin(a) * rad * k * 0.8)}`)
  }
  return `M${pts.join('L')}Z`
}

function ChartBack({ h }: { h: number }) {
  const c = '#3a4a5c'
  const pages = Math.ceil(h / 840)
  const out: ReactNode[] = []
  for (let p = 0; p < pages; p++) {
    const y0 = p * 840
    const rose = { x: 190, y: y0 + 520 }
    const rays = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `M${rose.x} ${rose.y} L${f(rose.x + Math.cos(a) * 900)} ${f(rose.y + Math.sin(a) * 900)}` }).join('')
    const r = rng(p * 13 + 3)
    const sound = Array.from({ length: 34 }, (_, i) => <text key={i} x={f(40 + r() * 330)} y={f(y0 + 60 + r() * 740)} style={{ fontFamily: GARA, fontSize: 8.5 }}>{Math.floor(3 + r() * 46)}</text>)
    out.push(
      <g key={p}>
        <path d={rays} stroke={c} strokeWidth=".4" opacity=".7" />
        {/* a coast with islands */}
        <path d={wobbly(520, y0 + 250, 190, 5 + p, 70, 0.16)} fill={c} fillOpacity=".2" stroke={c} strokeWidth="1.2" />
        <path d={wobbly(520, y0 + 250, 202, 5 + p, 70, 0.16)} fill="none" stroke={c} strokeWidth=".4" strokeDasharray="1 2.5" />
        <path d={wobbly(470, y0 + 640, 110, 9 + p, 50, 0.22)} fill={c} fillOpacity=".2" stroke={c} strokeWidth="1.1" />
        <path d={wobbly(250, y0 + 180, 26, 12 + p, 24, 0.25)} fill={c} fillOpacity=".2" stroke={c} strokeWidth=".9" />
        <path d={wobbly(300, y0 + 230, 12, 14 + p, 16, 0.25)} fill={c} fillOpacity=".2" stroke={c} strokeWidth=".8" />
        <path d={wobbly(120, y0 + 720, 34, 15 + p, 26, 0.25)} fill={c} fillOpacity=".2" stroke={c} strokeWidth=".9" />
        {/* compass rose */}
        <g transform={`translate(${rose.x} ${rose.y})`}>
          <circle r="46" fill="none" stroke={c} strokeWidth=".8" /><circle r="40" fill="none" stroke={c} strokeWidth=".4" />
          {[0, 90, 180, 270].map(a => <path key={a} d="M0 -58 L7 0 L0 8 L-7 0Z" fill={c} fillOpacity=".5" stroke={c} strokeWidth=".6" transform={`rotate(${a})`} />)}
          {[45, 135, 225, 315].map(a => <path key={a} d="M0 -38 L5 0 L-5 0Z" fill="none" stroke={c} strokeWidth=".6" transform={`rotate(${a})`} />)}
          <text y="-64" textAnchor="middle" fill={c} style={{ fontFamily: SC, fontSize: 13 }}>N</text>
        </g>
        <g fill={c}>{sound}</g>
        <text x="130" y={y0 + 330} fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 19, letterSpacing: 9 }}>MARE LONTANO</text>
        <text x="455" y={y0 + 250} fill={c} style={{ fontFamily: SC, fontSize: 11, letterSpacing: 3 }}>C. delle Lettere</text>
        <text x="420" y={y0 + 645} fill={c} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 10.5 }}>I. del Postiglione</text>
      </g>,
    )
  }
  const ticks = Array.from({ length: Math.floor(h / 14) }, (_, i) => `M18 ${i * 14 + 20} h${i % 5 ? 5 : 10}`).join('')
  return (
    <g transform={`translate(${W} 0) scale(-1 1)`}>
      {out}
      <path d={`M18 16 V${h - 16} M28 16 V${h - 16} ${ticks}`} stroke={c} strokeWidth=".6" fill="none" />
    </g>
  )
}

function MapBack({ h }: { h: number }) {
  const brown = '#8a5a34', blue = '#4a6f9a', black = '#3a342c', red = '#a04a3a'
  const pages = Math.ceil(h / 840)
  const out: ReactNode[] = []
  for (let p = 0; p < pages; p++) {
    const y0 = p * 840
    const hills: [number, number, number, number][] = [[170, 210, 150, 3], [430, 520, 180, 7], [150, 660, 110, 11]]
    out.push(
      <g key={p}>
        {hills.map(([cx, cy, rad, seed]) => [1, 0.82, 0.64, 0.47, 0.31, 0.16].map((k, i) => (
          <path key={cx + '_' + i} d={wobbly(cx, y0 + cy, rad * k, seed + p * 3, 44, 0.14 + i * 0.01)} fill="none" stroke={brown} strokeWidth={i % 3 === 0 ? 0.9 : 0.5} />
        )))}
        {/* river, road, railway */}
        <path d={`M-10 ${y0 + 400} C120 ${y0 + 360} 200 ${y0 + 470} 300 ${y0 + 420} S470 ${y0 + 300} 620 ${y0 + 340}`} fill="none" stroke={blue} strokeWidth="2.4" strokeLinecap="round" />
        <path d={`M210 ${y0 + 436} C230 ${y0 + 520} 190 ${y0 + 560} 260 ${y0 + 640} S330 ${y0 + 760} 300 ${y0 + 850}`} fill="none" stroke={blue} strokeWidth="1.2" />
        <path d={`M-10 ${y0 + 110} C150 ${y0 + 60} 320 ${y0 + 160} 420 ${y0 + 110} S560 ${y0 + 40} 620 ${y0 + 90}`} fill="none" stroke={red} strokeWidth="2.6" />
        <path d={`M-10 ${y0 + 110} C150 ${y0 + 60} 320 ${y0 + 160} 420 ${y0 + 110} S560 ${y0 + 40} 620 ${y0 + 90}`} fill="none" stroke="#f3ecd8" strokeWidth="1" />
        <path d={`M330 ${y0 - 10} C350 ${y0 + 200} 300 ${y0 + 330} 360 ${y0 + 470} S520 ${y0 + 700} 480 ${y0 + 850}`} fill="none" stroke={black} strokeWidth="1.4" strokeDasharray="7 4" />
        {/* towns */}
        {[[322, 128, 'Borgo Lontano'], [300, 420, 'Ponte alla Posta'], [470, 700, 'S. Corriere'], [96, 300, 'Villa Ceralacca']].map(([x, y, name]) => (
          <g key={name as string} fill={black}>
            <circle cx={x as number} cy={y0 + (y as number)} r="3.4" fill="none" stroke={black} strokeWidth="1" /><circle cx={x as number} cy={y0 + (y as number)} r="1.2" />
            <text x={(x as number) + 8} y={y0 + (y as number) + 4} style={{ fontFamily: FELL, fontStyle: 'italic', fontSize: 12 }}>{name}</text>
          </g>
        ))}
        <text x="120" y={y0 + 214} fill={brown} style={{ fontFamily: GARA, fontSize: 9 }}>△ 1214</text>
        <text x="410" y={y0 + 524} fill={brown} style={{ fontFamily: GARA, fontSize: 9 }}>△ 1892</text>
      </g>,
    )
  }
  const grid = Array.from({ length: Math.ceil(h / 120) }, (_, i) => `M0 ${i * 120 + 60} H${W}`).join('') + [100, 220, 340, 460, 580].map(x => `M${x} 0 V${h}`).join('')
  return (
    <g transform={`translate(${W} 0) scale(-1 1)`}>
      <path d={grid} stroke={black} strokeWidth=".35" opacity=".6" />
      {out}
    </g>
  )
}

/** Something printed on the other side, seen faintly and mirrored through the sheet (drawn under the grain). */
export function PaperBack({ paper, h, thumb = false }: { paper: PaperDef; h: number; thumb?: boolean }) {
  const kind = paper.back
  const hh = thumb ? Math.min(h, 840) : h
  return (
    <svg className={'ps-deco ps-back is-' + kind} width={W} height={h} viewBox={`0 0 ${W} ${h}`} aria-hidden="true">
      {kind === 'book' ? <BookBack h={hh} /> : kind === 'chart' ? <ChartBack h={hh} /> : kind === 'map' ? <MapBack h={hh} /> : null}
      {kind === 'map' && !thumb && (
        // a map has been folded many times: a grid of soft creases with a little wear where they cross
        <g>
          {[W / 3, (2 * W) / 3].map(x => <g key={x}><path d={`M${x} 0 V${h}`} stroke="#3a2a14" strokeWidth="1" opacity=".35" /><path d={`M${x + 1.5} 0 V${h}`} stroke="#fff" strokeWidth="2" opacity=".8" /></g>)}
          {Array.from({ length: Math.floor(h / 210) }, (_, i) => (i + 1) * 210).filter(y => y < h - 40).map(y => (
            <g key={y}><path d={`M0 ${y} H${W}`} stroke="#3a2a14" strokeWidth="1" opacity=".35" /><path d={`M0 ${y + 1.5} H${W}`} stroke="#fff" strokeWidth="2" opacity=".8" /></g>
          ))}
        </g>
      )}
    </svg>
  )
}
