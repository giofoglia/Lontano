// Paper ephemera and small flat objects.
import type { ReactNode } from 'react'
import type { KeepsakeDef } from './keepKit'
import { T, crease, f1, foxing, inkStamp, paper, seeded, sheetPath } from './keepKit'
import { keep } from './keeps1'
import { HEAD } from './stamps3'

const INK = '#2f2620', RED = '#9a2a22', BLUE = '#2a4a7a'
const rule = (d: string, w = 0.4, c = INK, o = 0.8) => <path d={d} stroke={c} strokeWidth={w} fill="none" opacity={o} />
const tilt = (deg: number, node: ReactNode) => <g transform={`rotate(${deg} 50 70)`}>{node}</g>
const punch = (x: number, y: number, r = 2.4) => <g><circle cx={x} cy={y} r={r} fill="#241a12" opacity=".82" /><path d={`M${x - r} ${y} a${r} ${r} 0 0 1 ${r * 2} 0`} fill="none" stroke="#000" strokeOpacity=".5" strokeWidth=".5" /></g>
/** Lines of "printed text": grey rules of ragged length. */
function greek(seed: string, x: number, y: number, w: number, n: number, gap = 2.3, c = INK): ReactNode {
  const r = seeded(seed)
  return <g stroke={c} strokeWidth=".7" opacity=".55">{Array.from({ length: n }, (_, i) => <path key={i} d={`M${x} ${f1(y + i * gap)} h${f1(w * (i === n - 1 ? 0.4 + r() * 0.3 : 0.92 + r() * 0.08))}`} strokeDasharray={`${f1(2 + r() * 5)} .6 ${f1(1 + r() * 4)} .6 ${f1(3 + r() * 4)} .6`} />)}</g>
}

// ---------- paper ephemera ----------
const ticket = tilt(-7, (
  <g>
    {paper(5, 44, 90, 52, { fill: '#d6b684', seed: 'ticket', r: 1.5 })}
    <rect x="5.4" y="44.4" width="20" height="51.2" fill="#3f6a4a" opacity=".85" />
    {T('3', 15.4, 76, 22, { font: 'didone', fill: '#e8d8b0', weight: 800 })}{T('CLASSE', 15.4, 84, 3.6, { font: 'sans', fill: '#e8d8b0', ls: 0.6 })}
    {T('FERROVIE DI LONTANO', 60, 52, 4.4, { font: 'sans', fill: INK, fit: 62 })}
    {rule('M28 54.4 H92', 0.5)}
    {T('LONTANO CENTRALE', 60, 63.4, 6.4, { font: 'slab', fill: INK, fit: 60 })}
    {T('a', 60, 69.4, 4.4, { font: 'serif', italic: true })}
    {T('PORTO VECCHIO', 60, 77.6, 6.4, { font: 'slab', fill: INK, fit: 52 })}
    {rule('M28 81 H92', 0.3)}
    {T('Corsa semplice  ·  Passi 2,40', 60, 86, 3.6, { font: 'serif' })}
    {T('N° 04827', 60, 92.4, 5, { font: 'type', fill: RED })}
    <path d="M92 66 a3.4 3.4 0 0 0 0 6.8 h3 v-6.8 Z" fill="#241a12" opacity=".82" />
    {inkStamp(40, 72, 9, 'LONTANO C.LE', '14 APR', '#3a3a6a', -18)}
  </g>
))

const steamer = tilt(5, (
  <g>
    {paper(4, 38, 92, 64, { fill: '#cfdccf', seed: 'steamer', torn: 'l' })}
    <rect x="9" y="41.4" width="84" height="57.2" fill="none" stroke={BLUE} strokeWidth=".8" /><rect x="10.4" y="42.8" width="81.2" height="54.4" fill="none" stroke={BLUE} strokeWidth=".25" />
    {T('COMPAGNIA DI NAVIGAZIONE LONTANA', 51, 49.6, 4, { font: 'caps', fill: BLUE, weight: 700, fit: 74 })}
    <g fill={BLUE}><path d="M36 60 h30 l-3 4.4 h-24.6 Z M45 60 v-3 h12 v3 Z M49 57 v-4.6 h3 v4.6 Z" /><path d="M50.4 52 c2 -3 6 -2 10 -4 c-2 3 -6 3 -8.6 4.6 Z" opacity=".6" /></g>
    {rule('M30 66.4 q2.6 -1.6 5.2 0 t5.2 0 t5.2 0 t5.2 0 t5.2 0 t5.2 0 t5.2 0 t5.2 0', 0.4, BLUE)}
    {T('BIGLIETTO DI PASSAGGIO', 51, 73, 4.6, { font: 'didone', fill: INK, weight: 800, fit: 62 })}
    {T('Piroscafo', 14, 80.4, 3.6, { anchor: 'start', italic: true })}{rule('M30 81 H90', 0.25)}{T('Aurora', 58, 80.2, 6.4, { font: 'hand', fill: '#27305c' })}
    {T('Classe', 14, 87.4, 3.6, { anchor: 'start', italic: true })}{rule('M26 88 H52', 0.25)}{T('seconda', 39, 87.2, 6, { font: 'hand', fill: '#27305c' })}
    {T('Cabina', 56, 87.4, 3.6, { anchor: 'start', italic: true })}{rule('M68 88 H90', 0.25)}{T('27', 79, 87.2, 6, { font: 'hand', fill: '#27305c' })}
    {T('N° 1163', 88, 95, 4.4, { font: 'type', fill: RED, anchor: 'end' })}
    {rule('M8 40 V100', 0.4, INK, 0.5)}
  </g>
))

const theatre = (
  <g>
    {paper(24, 8, 52, 122, { fill: '#e6c4b6', seed: 'theatre', torn: 'b' })}
    <rect x="27" y="11" width="46" height="112" fill="none" stroke="#7a2a2a" strokeWidth=".7" strokeDasharray="1.4 .8" />
    {T('TEATRO', 50, 22, 7, { font: 'didone', fill: '#6a1c1c', weight: 800, ls: 1.4 })}
    {T("DELL'AURORA", 50, 30, 6, { font: 'didone', fill: '#6a1c1c', weight: 800, fit: 40 })}
    <path d="M32 34 H68 M42 36.4 H58" stroke="#6a1c1c" strokeWidth=".5" />
    <path d="M50 40 l2 4.4 l4.8 .5 l-3.6 3.2 l1 4.7 l-4.2 -2.4 l-4.2 2.4 l1 -4.7 l-3.6 -3.2 l4.8 -.5 Z" fill="#6a1c1c" />
    {T('Stagione di Primavera', 50, 60, 4.6, { italic: true, fill: INK })}
    {T('PLATEA', 50, 72, 9, { font: 'slab', fill: INK, fit: 38 })}
    {rule('M30 76 H70', 0.4)}
    {T('FILA', 39, 84, 3.6, { font: 'sans', ls: 0.8 })}{T('POSTO', 61, 84, 3.6, { font: 'sans', ls: 0.8 })}
    {T('G', 39, 98, 14, { font: 'didone', weight: 800 })}{T('14', 61, 98, 14, { font: 'didone', weight: 800 })}
    {rule('M50 80 V101', 0.3)}{rule('M30 104 H70', 0.4)}
    {T('Sera del 12 Marzo', 50, 111, 4.4, { italic: true })}{T('ore 9 pom.', 50, 117, 3.8, { italic: true })}
    {T('N° 0352', 50, 126, 4.4, { font: 'type', fill: RED })}
  </g>
)

const tram = (
  <g>
    {paper(31, 8, 38, 124, { fill: '#e6cf6c', seed: 'tram' })}
    {T('TRANVIE', 50, 17, 5.4, { font: 'sans', weight: 600, fit: 28 })}{T('DI LONTANO', 50, 23, 4, { font: 'sans', fit: 28 })}
    {rule('M33 26 H67', 0.6)}{rule('M50 28 V104', 0.4)}
    {['Stazione', 'Duomo', 'Portici', 'Mercato', 'Giardini', 'Ponte', 'Arsenale', 'Molo', 'Faro'].map((s, i) => <g key={s}>{T(String(i + 1), 35, 35 + i * 8, 4.4, { font: 'sans', weight: 600, anchor: 'start' })}{T(s, 48, 34.6 + i * 8, 3.2, { anchor: 'end', font: 'serif' })}{T(s, 52, 34.6 + (8 - i) * 8, 3.2, { anchor: 'start', font: 'serif' })}{T(String(9 - i), 65, 35 + (8 - i) * 8, 4.4, { font: 'sans', weight: 600, anchor: 'end' })}{rule(`M33 ${37 + i * 8} H67`, 0.2)}</g>)}
    {rule('M33 104 H67', 0.6)}
    {T('10', 44, 119, 15, { font: 'didone', weight: 800, fill: RED })}{T('cent.', 59, 119, 4.6, { italic: true, fill: RED })}
    {T('Ab 3841', 50, 128, 4.6, { font: 'type', fill: INK })}
    {punch(57, 58.4)}{punch(40, 82)}
    {crease(31, 70, 69, 71)}
  </g>
)

const luggageLabel = (
  <g>
    <defs><clipPath id="lk-lab"><ellipse cx="50" cy="70" rx="33" ry="45" /></clipPath></defs>
    <ellipse cx="50" cy="70" rx="43" ry="57" fill="#1f466e" /><ellipse cx="50" cy="70" rx="43" ry="57" fill="url(#lsPaperTex) none" />
    <ellipse cx="50" cy="70" rx="40.6" ry="54.6" fill="none" stroke="#e8d7a8" strokeWidth=".7" />
    <g clipPath="url(#lk-lab)">
      <rect x="10" y="20" width="80" height="100" fill="#e9c98a" />
      <circle cx="62" cy="58" r="11" fill="#d9772a" />
      <path d="M10 82 L26 58 L34 68 L48 44 L60 66 L70 56 L92 84 V92 H10 Z" fill="#5a7a96" /><path d="M48 44 L43 56 L48 53 L52 58 L55 55 Z M26 58 L23 66 L27 64 L30 66 Z" fill="#f4ecd8" />
      <path d="M10 86 Q50 80 92 86 V120 H10 Z" fill="#2f6a86" /><path d="M14 94 q6 -2 12 0 M40 98 q8 -2 16 0 M64 92 q7 -2 14 0 M24 106 q8 -2 16 0 M58 108 q7 -2 14 0" stroke="#e9f0e8" strokeWidth=".7" fill="none" opacity=".7" />
      <path d="M30 92 l10 -8 l1 6 Z M40 84 V94 M30 92 q8 3 16 0" fill="#f4ecd8" stroke="#f4ecd8" strokeWidth=".6" />
    </g>
    <ellipse cx="50" cy="70" rx="33" ry="45" fill="none" stroke="#e8d7a8" strokeWidth="1.2" />
    <path id="lk-lab-t" d="M12.4 70 A37.6 51 0 0 1 87.6 70" fill="none" /><path id="lk-lab-b" d="M9.6 70 A40.4 54 0 0 0 90.4 70" fill="none" />
    <text fill="#f1e2b4" textAnchor="middle" style={{ fontFamily: `'Cinzel', Georgia, serif`, fontSize: 6.4, fontWeight: 700, letterSpacing: 1.2 }}><textPath href="#lk-lab-t" startOffset="50%">GRAND HÔTEL DU LAC</textPath></text>
    <text fill="#f1e2b4" textAnchor="middle" style={{ fontFamily: `'Cinzel', Georgia, serif`, fontSize: 5.6, fontWeight: 700, letterSpacing: 2.4 }}><textPath href="#lk-lab-b" startOffset="50%">LONTANO</textPath></text>
    <path d="M22 36 l6 8 M74 100 l5 7" stroke="#f4ecd8" strokeOpacity=".5" strokeWidth="1.4" />
  </g>
)

const callingCard = tilt(-9, (
  <g>
    {paper(6, 46, 88, 50, { fill: '#f3ecda', seed: 'calling', age: 0.6 })}
    <path d="M94 46 v9 l-9 -9 Z" fill="#d8ccb0" stroke="#6a5030" strokeOpacity=".4" strokeWidth=".3" />
    <path d="M10 50 H84 M10 92 H90 M10 50 V92 M90 56 V92" stroke="#8a744a" strokeWidth=".3" fill="none" opacity=".7" />
    {T('Ada Verriani', 50, 72, 13, { font: 'script', fill: '#2a2018', fit: 62 })}
    <path d="M38 78 q12 4 24 0" stroke="#2a2018" strokeWidth=".4" fill="none" />
    {T('Via dei Glicini, 7', 14, 88.4, 3.8, { anchor: 'start', italic: true })}{T('LONTANO', 86, 88.4, 3.6, { anchor: 'end', font: 'caps', ls: 0.8 })}
    {T('p. r.', 14, 57, 4.4, { anchor: 'start', font: 'hand', fill: '#27305c' })}
  </g>
))

const spade = 'M0 -10 C6 -4 10 0 10 4.4 C10 8 7 10 4.4 10 C3 10 1.8 9.4 1 8.4 C1.4 11 2.4 13 4 14 H-4 C-2.4 13 -1.4 11 -1 8.4 C-1.8 9.4 -3 10 -4.4 10 C-7 10 -10 8 -10 4.4 C-10 0 -6 -4 0 -10 Z'
const playingCard = tilt(6, (
  <g>
    {paper(15, 14, 70, 112, { fill: '#f4efe2', seed: 'card', r: 5, age: 0.7 })}
    <rect x="19" y="18" width="62" height="104" rx="3" fill="none" stroke="#2a2420" strokeWidth=".3" />
    {T('A', 24, 30, 10, { font: 'didone', weight: 800, fill: '#1c1a18' })}<path d={spade} fill="#1c1a18" transform="translate(24 37) scale(.36)" />
    <g transform="rotate(180 50 70)">{T('A', 24, 30, 10, { font: 'didone', weight: 800, fill: '#1c1a18' })}<path d={spade} fill="#1c1a18" transform="translate(24 37) scale(.36)" /></g>
    <g transform="translate(50 68)">
      <path d={spade} fill="#1c1a18" transform="scale(2.5)" />
      <path d={spade} fill="none" stroke="#f4efe2" strokeWidth=".3" transform="scale(2.1) translate(0 .4)" />
      <path d="M0 -8 l2 4.6 l5 .5 l-3.8 3.3 l1.1 4.9 l-4.3 -2.6 l-4.3 2.6 l1.1 -4.9 l-3.8 -3.3 l5 -.5 Z" fill="#f4efe2" />
      <path d="M-22 40 q22 -8 44 0 M-18 44 q18 -6 36 0" stroke="#1c1a18" strokeWidth=".5" fill="none" />
      {T('LONTANO', 0, 51, 3.4, { font: 'caps', ls: 1.4, fill: '#1c1a18' })}
    </g>
    {crease(15, 96, 85, 90)}
  </g>
))

const map = (() => {
  const d = sheetPath(8, 22, 84, 98, 'trbl', 'map', 2.2)
  return (
    <g>
      <defs><clipPath id="lk-map"><path d={d} /></clipPath></defs>
      <path d={d} fill="#e9dfc2" />
      <g clipPath="url(#lk-map)">
        <path d="M0 0 H100 V140 H0 Z" fill="#cfe0d8" />
        <path d={Array.from({ length: 30 }, (_, i) => `M0 ${22 + i * 3.4} H100`).join('')} stroke="#7a9aa0" strokeWidth=".2" opacity=".6" />
        <path d="M0 20 H40 C46 30 40 40 48 48 C58 52 62 44 68 52 C72 62 60 68 62 78 C66 88 80 86 84 96 C86 108 76 114 78 124 H0 Z" fill="#e9dfc2" stroke="#5a4a30" strokeWidth=".6" />
        <path d="M0 20 H40 C46 30 40 40 48 48 C58 52 62 44 68 52 C72 62 60 68 62 78 C66 88 80 86 84 96 C86 108 76 114 78 124" fill="none" stroke="#5a8a94" strokeWidth="2.4" opacity=".35" />
        {[10, 15, 20].map(r => <ellipse key={r} cx="30" cy="62" rx={r} ry={r * 0.8} fill="none" stroke="#9a7a4a" strokeWidth=".3" opacity=".8" transform="rotate(-20 30 62)" />)}
        <path d="M27 60 l3 -5 l3 5 Z" fill="#5a4a30" />
        <path d="M8 100 C20 92 30 96 44 88 C52 84 56 76 62 78" stroke="#5a7a9a" strokeWidth=".7" fill="none" />
        <path d="M14 24 C18 40 12 52 20 70 C26 84 22 100 30 118" stroke="#8a2a22" strokeWidth=".6" strokeDasharray="2 1.2" fill="none" />
        <path d="M33 22 V124 M66 22 V124 M8 55 H92 M8 90 H92" stroke="#5a4a30" strokeWidth=".2" opacity=".5" />
        <rect x="46.4" y="46.6" width="3" height="3" fill="#8a2a22" /><circle cx="62" cy="78" r="1.3" fill="#2f2620" /><circle cx="20" cy="70" r="1" fill="#2f2620" />
        {T('PORTO VECCHIO', 36, 45, 3.2, { font: 'caps', fill: INK })}{T('Golfo di Lontano', 76, 66, 4.6, { italic: true, fill: '#3a6a7a', rot: 62 })}
        {T('M. Sereno', 30, 76, 3.4, { italic: true })}{T('Molo', 56, 82, 3, { italic: true })}{T('F. Chiaro', 22, 97, 3, { italic: true, fill: '#3a5a7a', rot: -24 })}
        <g transform="translate(78 108)"><path d="M0 -8 L1.6 -1.6 L8 0 L1.6 1.6 L0 8 L-1.6 1.6 L-8 0 L-1.6 -1.6 Z" fill="#5a4a30" /><circle r="5" fill="none" stroke="#5a4a30" strokeWidth=".3" />{T('N', 0, -9.4, 3.4, { font: 'caps', fill: '#5a4a30' })}</g>
        <path d={d} fill="url(#lsPaperTex) none" /><path d={d} fill="url(#lsAge) none" />
      </g>
      {crease(50, 20, 49, 122)}{crease(6, 72, 94, 70)}
      <path d={d} fill="none" stroke="#6a5030" strokeOpacity=".4" strokeWidth=".4" />
    </g>
  )
})()

const note = (x: number, y: number, up = true, flag = false, hollow = false) => (
  <g>
    <ellipse cx={x} cy={y} rx="1.9" ry="1.35" fill={hollow ? 'none' : INK} stroke={INK} strokeWidth=".5" transform={`rotate(-22 ${x} ${y})`} />
    <path d={up ? `M${x + 1.7} ${y - 0.4} v-9` : `M${x - 1.7} ${y + 0.4} v9`} stroke={INK} strokeWidth=".45" />
    {flag && <path d={up ? `M${x + 1.7} ${y - 9.4} c2.4 1 3.4 3 2.4 5.4` : `M${x - 1.7} ${y + 9.4} c2.4 -1 3.4 -3 2.4 -5.4`} stroke={INK} strokeWidth=".6" fill="none" />}
  </g>
)
const music = tilt(-5, (() => {
  const stave = (y: number) => <g>{[0, 1, 2, 3, 4].map(i => <g key={i}>{rule(`M12 ${y + i * 2.5} H92`, 0.25, INK, 0.75)}</g>)}{rule(`M12 ${y} V${y + 10}`, 0.5)}
    <path d={`M17 ${y + 9} c-3 -1 -3 -5 0 -6 c3 -1 4.6 3 2 4.4 c-1.6 .6 -2.6 -1 -1.6 -2 M18 ${y + 12.6} c-1.4 1 -3 .4 -2.6 -1 M18 ${y + 12.6} L16.6 ${y - 2.6} c0 -2 1.6 -3 2.4 -1 c.4 2 -1 4 -3 6`} stroke={INK} strokeWidth=".6" fill="none" /></g>
  return (
    <g>
      {paper(8, 28, 86, 86, { fill: '#ece2c6', seed: 'music', torn: 'rb' })}
      {T('Barcarola', 50, 39, 7, { font: 'didone', italic: true, fill: INK })}{T('Andantino', 13, 45, 3.4, { anchor: 'start', italic: true })}
      {stave(50)}{stave(76)}
      {note(27, 57.6)}{note(33, 55)}{note(39, 52.6, false)}{note(45, 55, true, true)}{note(49.6, 57.6)}{rule('M54 50 V60', 0.3)}{note(60, 53.8, false, false, true)}{note(70, 57.6)}{note(76, 60, true, true)}{note(81, 57.6)}{rule('M86 50 V60', 0.3)}
      {note(27, 86)}{note(33, 83.6)}{note(39, 81, false)}{rule('M45 76 V86', 0.3)}{note(51, 78.6, false, false, true)}{note(60, 81, false)}{note(66, 83.6)}{note(72, 86, true, true)}
      <path d="M27 63 q11 4 22.6 0 M60 91 q6 3 12 0" stroke={INK} strokeWidth=".4" fill="none" />
      {T('p', 24, 68.6, 5, { font: 'didone', italic: true, weight: 800 })}{T('dolce', 34, 68.6, 3.6, { italic: true })}
      {T('Lon - ta - no,   lon - ta - no  sul   ma - re', 54, 96.6, 3.4, { italic: true, fit: 66 })}
      {foxing('music', 10, 30, 80, 80, 6)}
    </g>
  )
})())

const clipping = tilt(4, (
  <g>
    {paper(20, 10, 60, 120, { fill: '#e2d9bd', seed: 'clip', torn: 'tb' })}
    {T('LONTANO, 14 Aprile', 50, 19, 3.2, { italic: true })}{rule('M24 21 H76', 0.5)}{rule('M24 22.2 H76', 0.2)}
    {T('LA POSTA', 50, 31, 8.6, { font: 'didone', weight: 800, fill: '#1c1a18', fit: 50 })}
    {T('DEL MARE', 50, 39.6, 8.6, { font: 'didone', weight: 800, fill: '#1c1a18', fit: 50 })}
    {T('Il piroscafo Aurora è giunto', 50, 46, 3.5, { italic: true, fit: 50 })}{T('in porto con tre giorni di ritardo', 50, 50, 3.5, { italic: true, fit: 50 })}
    {rule('M40 52.6 H60', 0.4)}
    {greek('clip1', 24, 57, 25, 14)}{greek('clip2', 51, 57, 25, 14)}
    <rect x="24" y="91" width="52" height="15" fill="#3a352c" opacity=".55" /><path d="M24 101 q10 -8 20 -2 t18 -3 t14 2 V106 H24 Z" fill="#1c1a18" opacity=".5" /><circle cx="62" cy="95.6" r="2.4" fill="#e2d9bd" opacity=".7" />
    {T('Il molo nuovo visto dal faro', 50, 110, 2.9, { italic: true })}
    {greek('clip3', 24, 114, 25, 6)}{greek('clip4', 51, 114, 25, 6)}
    {rule('M50 55 V88 M50 112 V128', 0.2)}
    {foxing('clip', 22, 12, 56, 116, 8)}
  </g>
))

const telegram = tilt(-4, (
  <g>
    {paper(3, 38, 94, 64, { fill: '#e4d6a6', seed: 'telegram' })}
    {T('TELEGRAMMA', 50, 47, 6.4, { font: 'sans', weight: 600, fill: BLUE, ls: 2.2 })}
    {rule('M6 49.4 H94', 0.6, BLUE)}{rule('M6 50.6 H94', 0.2, BLUE)}
    {T('Provenienza', 7, 55, 2.8, { anchor: 'start', fill: BLUE })}{T('Parole', 48, 55, 2.8, { anchor: 'start', fill: BLUE })}{T('Ore', 70, 55, 2.8, { anchor: 'start', fill: BLUE })}
    {rule('M6 57 H94 M46 50.6 V57 M68 50.6 V57', 0.25, BLUE)}
    {T('Porto Vecchio', 24, 55.4, 4, { font: 'hand', fill: '#27305c' })}{T('9', 62, 55.4, 4, { font: 'hand', fill: '#27305c' })}{T('17.40', 84, 55.4, 4, { font: 'hand', fill: '#27305c' })}
    {[['ARRIVO GIOVEDI CON AURORA STOP', 64, -1.2], ['ASPETTAMI AL MOLO STOP', 74, 0.8], ['TUA ADA', 84, -0.6]].map(([s, y, a], i) => (
      <g key={i} transform={`rotate(${a} 50 ${y})`}>
        <rect x="8.6" y={(y as number) - 4.4} width={(s as string).length * 2.5 + 6} height="6.6" fill="#3a2a14" opacity=".2" />
        <rect x="8" y={(y as number) - 5} width={(s as string).length * 2.5 + 6} height="6.6" fill="#f3ecd8" />
        {T(s as string, 11, y as number, 4.2, { font: 'type', anchor: 'start', fill: '#2a2420', fit: (s as string).length * 2.5 })}
      </g>
    ))}
    {inkStamp(78, 83, 10, 'UFFICIO TELEGRAFICO', '15 APR', '#2a4a7a', 12)}
    {crease(50, 38, 51, 102)}
  </g>
))

const recipe = tilt(3, (
  <g>
    {paper(9, 14, 82, 112, { fill: '#f1ead6', seed: 'recipe', r: 2 })}
    {rule('M9 32 H91', 0.6, RED, 0.7)}
    {Array.from({ length: 10 }, (_, i) => <g key={i}>{rule(`M9 ${42 + i * 8.4} H91`, 0.25, '#4a6a9a', 0.55)}</g>)}
    {T('Torta di mandorle', 50, 28, 9.4, { font: 'hand', fill: '#27305c', fit: 66 })}
    {['3 uova fresche', '200 g di mandorle', '150 g di zucchero', 'scorza di limone', 'un bicchierino di', 'rosolio', 'Forno dolce,', '40 minuti.'].map((s, i) => <g key={i}>{T(s, 14, 40.6 + i * 8.4, 6.4, { font: 'hand', anchor: 'start', fill: '#27305c', o: 0.9 })}</g>)}
    {T('(della nonna Ida)', 86, 118, 5.4, { font: 'hand', anchor: 'end', fill: '#27305c', o: 0.8 })}
    <ellipse cx="70" cy="82" rx="9" ry="7" fill="#b88a3a" opacity=".16" /><ellipse cx="70" cy="82" rx="9" ry="7" fill="none" stroke="#a8782a" strokeWidth=".5" opacity=".25" />
    <circle cx="26" cy="108" r="3" fill="#b88a3a" opacity=".14" />
  </g>
))

const bookmark = (
  <g>
    <path d="M50 12 C44 4 40 8 44 2 M50 12 C56 5 58 9 55 1 M50 12 C50 6 48 4 50 0" stroke="#b08a2c" strokeWidth=".9" fill="none" strokeLinecap="round" />
    {paper(35, 10, 30, 124, { fill: '#2f4f3c', seed: 'bookmark', r: 2, stroke: '#1a2a20' })}
    <rect x="37.6" y="12.6" width="24.8" height="118.8" rx="1" fill="none" stroke="#c9a23c" strokeWidth=".6" /><rect x="39" y="14" width="22" height="116" rx=".6" fill="none" stroke="#c9a23c" strokeWidth=".25" />
    <circle cx="50" cy="18" r="1.8" fill="#1a120c" opacity=".85" /><circle cx="50" cy="18" r="2.6" fill="none" stroke="#c9a23c" strokeWidth=".5" />
    <g fill="none" stroke="#c9a23c" strokeWidth=".5">
      <path d="M50 28 l3 5 l-3 5 l-3 -5 Z M50 116 l3 5 l-3 5 l-3 -5 Z" fill="#c9a23c" />
      <path d="M43 33 h4 M53 33 h4 M43 121 h4 M53 121 h4 M50 42 v4 M50 108 v4" />
      <path d="M50 52 c-6 4 -6 10 0 14 c6 -4 6 -10 0 -14 Z M50 96 c-6 -4 -6 -10 0 -14 c6 4 6 10 0 14 Z" />
    </g>
    {T('Chi legge, viaggia', 52.4, 74, 6.4, { font: 'didone', italic: true, fill: '#d9b85a', rot: -90, fit: 46 })}
    <path d="M36 60 L64 58" stroke="#fff" strokeOpacity=".12" strokeWidth=".6" />
  </g>
)

const postcard = (() => {
  const r = seeded('postcard')
  const d = `M8 20 H92 V98 ${Array.from({ length: 15 }, (_, i) => { const t = (i + 1) / 16; return `L${f1(92 - 84 * t + (r() - 0.5) * 3)} ${f1(98 - 46 * t + 14 * Math.sin(t * 9) + (r() - 0.5) * 3)}` }).join(' ')} L8 52 Z`
  return (
    <g>
      <defs><clipPath id="lk-pc"><path d={d} /></clipPath></defs>
      <path d={d} fill="#eadfbf" /><path d={d} fill="url(#lsPaperTex) none" /><path d={d} fill="url(#lsAge) none" />
      <g clipPath="url(#lk-pc)">
        {T('CARTOLINA POSTALE', 44, 31, 5.4, { font: 'caps', weight: 700, fill: '#4a3a2a', fit: 56 })}
        {T('Union Postale Lontaine  ·  Carte Postale', 44, 36, 2.8, { italic: true, fill: '#4a3a2a' })}
        <rect x="74" y="24" width="14" height="17" fill="none" stroke="#4a3a2a" strokeWidth=".4" strokeDasharray="1 .8" />{T('affran-', 81, 31.6, 2.6, { italic: true })}{T('care', 81, 35, 2.6, { italic: true })}
        {rule('M50 42 V100', 0.3, '#4a3a2a')}
        {rule('M54 54 H88 M54 63 H88 M54 72 H88 M54 81 H88', 0.3, '#4a3a2a')}
        {T('Sig.na Ada Verriani', 56, 52.6, 5.6, { font: 'hand', anchor: 'start', fill: '#27305c' })}{T('Via dei Glicini, 7', 58, 61.6, 5.6, { font: 'hand', anchor: 'start', fill: '#27305c' })}{T('Lontano', 66, 70.6, 6, { font: 'hand', anchor: 'start', fill: '#27305c' })}
        {T('Saluti dal lago!', 12, 50, 5.6, { font: 'hand', anchor: 'start', fill: '#27305c' })}{T('Il tempo è', 12, 58, 5.6, { font: 'hand', anchor: 'start', fill: '#27305c' })}{T('bello e', 12, 66, 5.6, { font: 'hand', anchor: 'start', fill: '#27305c' })}
        {inkStamp(70, 40, 9, 'LAGO SPECCHIO', '2 AGO', '#2a2420', 10)}
      </g>
      <path d={d} fill="none" stroke="#6a5030" strokeOpacity=".4" strokeWidth=".4" />
    </g>
  )
})()

// ---------- small flat objects ----------
const ribbon = (
  <g>
    <defs><linearGradient id="lk-rib" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8a2238" /><stop offset=".3" stopColor="#c04a62" /><stop offset=".55" stopColor="#a8324a" /><stop offset="1" stopColor="#7a1c30" /></linearGradient></defs>
    <path d="M30 8 L46 6 C54 30 30 44 40 66 C48 84 66 88 62 110 L66 132 L57 126 L48 134 C52 112 36 104 28 84 C18 60 42 40 30 8 Z" fill="url(#lk-rib)" />
    <path d="M40 66 C48 84 66 88 62 110 C56 96 40 88 34 74 Z" fill="#000" opacity=".2" />
    <path d="M33 9 C44 36 22 56 31 82 C38 100 54 110 51 130 M43 7.6 C51 32 28 46 37 68 C45 86 63 92 59 112" stroke="#fff" strokeOpacity=".22" strokeWidth=".6" fill="none" />
    <path d="M30 8 L46 6" stroke="#5a1424" strokeWidth=".6" />
    <path d={Array.from({ length: 30 }, (_, i) => `M${30 + i * 0.55} ${8 - i * 0.07} l.4 3`).join('')} stroke="#000" strokeOpacity=".12" strokeWidth=".2" />
  </g>
)

const thread = (() => {
  const r = seeded('thread')
  const strands = Array.from({ length: 16 }, (_, i) => {
    const o = (i - 8) * 0.9, w = r() * 3
    return `M${f1(40 + o)} ${f1(120 + w)} C${f1(10 + o * 1.4)} ${f1(86 + w)} ${f1(20 + o)} ${f1(26 - w)} ${f1(50 + o * 0.5)} ${f1(24 + r() * 3)} C${f1(82 + o)} ${f1(26 + w)} ${f1(92 - o)} ${f1(84 - w)} ${f1(62 - o)} ${f1(120 - w)}`
  })
  return (
    <g fill="none" strokeLinecap="round">
      {strands.map((d, i) => <path key={i} d={d} stroke={i % 3 === 0 ? '#3f5f9a' : i % 3 === 1 ? '#2f4a7c' : '#56749f'} strokeWidth="1.1" />)}
      <path d="M36 112 C44 108 58 108 66 112 M35 116 C44 112 58 112 67 116 M36 120 C44 116 58 116 66 120" stroke="#d9c9a0" strokeWidth="1.6" />
      <path d="M40 122 C36 130 40 134 44 136 M62 122 C66 130 60 134 56 137 M50 122 V136" stroke="#2f4a7c" strokeWidth=".9" />
    </g>
  )
})()

const lace = (() => {
  const row = (y: number, n: number, r: number) => Array.from({ length: n }, (_, i) => `M${f1(12 + (i + 0.5) * (76 / n) - r)} ${y} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`).join('')
  const d = `M12 30 H88 V96 ${Array.from({ length: 6 }, () => 'a6.33 10 0 0 1 -12.67 0').join(' ')} Z`
  return (
    <g>
      <path d={d} fill="#3a2a14" opacity=".16" transform="translate(.8 1)" />
      <path d={d} fill="#f6f1e2" opacity=".5" />
      <g fill="none" stroke="#f8f4e8" strokeLinecap="round">
        <path d={d} strokeWidth="1.6" />
        <path d="M12 36 H88 M12 44 H88" strokeWidth="1" />
        <path d={Array.from({ length: 19 }, (_, i) => `M${14 + i * 4} 36 l2 8 l2 -8`).join('')} strokeWidth=".6" />
        <path d={row(54, 6, 5)} strokeWidth="1.1" /><path d={row(54, 6, 2.2)} strokeWidth=".8" />
        <path d={Array.from({ length: 6 }, (_, i) => { const x = 12 + (i + 0.5) * 12.67; return `M${f1(x)} 49 v-5 M${f1(x)} 59 v6 M${f1(x - 5)} 54 h-1.4 M${f1(x)} 66 l-5 10 M${f1(x)} 66 l5 10 M${f1(x)} 66 v24 M${f1(x - 4)} 82 q4 6 8 0 M${f1(x - 5)} 90 q5 8 10 0` }).join('')} strokeWidth=".8" />
        <path d={row(71, 12, 1.5)} strokeWidth=".7" />
        <path d={Array.from({ length: 6 }, (_, i) => { const x = 12 + (i + 0.5) * 12.67; return `M${f1(x - 1.4)} 101 a1.4 1.4 0 1 0 2.8 0 a1.4 1.4 0 1 0 -2.8 0` }).join('')} strokeWidth=".8" />
      </g>
      <path d="M12 30 H88" stroke="#b8a888" strokeWidth=".5" opacity=".6" />
    </g>
  )
})()

const seahorse = (
  <g>
    <defs><linearGradient id="lk-sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9a25a" /><stop offset="1" stopColor="#9a7234" /></linearGradient></defs>
    <path d="M52 14 C60 12 66 18 66 26 C66 30 64 33 61 35 C68 42 72 54 70 66 C68 80 60 88 54 96 C50 102 50 110 55 113 C60 116 65 112 64 107 C63.4 104 60 103 58.6 105.6 C58 108 60 109 61 108 C60 112 54 111 54 106 C54 100 62 98 66 103 C70 109 66 119 56 119 C46 119 42 108 46 98 C50 88 56 80 56 68 C56 58 50 52 46 44 C43 38 44 32 47 28 L34 30 L33 26 L46 22 C46 18 48 15 52 14 Z" fill="url(#lk-sea)" stroke="#6a4a1c" strokeWidth=".6" strokeLinejoin="round" />
    <path d="M52 14 l-2 -5 l4 3 l1 -5 l2 5.4 l4 -2.4 l-1.6 4.6" fill="#b08a44" stroke="#6a4a1c" strokeWidth=".5" strokeLinejoin="round" />
    <path d="M70 52 l6 -1 l-5 4 l6 2 l-6 2 l4 4 l-6 -.6" fill="#b08a44" stroke="#6a4a1c" strokeWidth=".5" strokeLinejoin="round" />
    <circle cx="55" cy="23" r="2.4" fill="#f1e2b4" stroke="#6a4a1c" strokeWidth=".5" /><circle cx="55.4" cy="23" r="1" fill="#2a1c0c" />
    <path d="M50 40 q8 -2 14 2 M51 47 q9 -2 17 3 M54 54 q8 -1 15 4 M56 62 q7 0 14 3 M56 70 q6 1 12 3 M54 78 q6 2 11 4 M51 85 q5 3 9 5 M48 92 q4 3 8 4 M46 100 q4 2 7 2" stroke="#6a4a1c" strokeOpacity=".6" strokeWidth=".6" fill="none" />
    <path d="M58 38 C62 46 64 56 62 68" stroke="#f1e2b4" strokeOpacity=".4" strokeWidth="1.2" fill="none" />
  </g>
)

const shell = (
  <g>
    <defs><radialGradient id="lk-shell" cx="50%" cy="92%" r="95%"><stop offset="0" stopColor="#e9c6a8" /><stop offset=".5" stopColor="#f1ddc6" /><stop offset="1" stopColor="#d9a68c" /></radialGradient></defs>
    <path d="M50 112 L34 112 L30 104 C10 88 6 60 16 44 C24 30 38 24 50 24 C62 24 76 30 84 44 C94 60 90 88 70 104 L66 112 Z" fill="url(#lk-shell)" stroke="#8a5a3c" strokeWidth=".7" strokeLinejoin="round" />
    <path d={[-62, -48, -34, -20, -7, 7, 20, 34, 48, 62].map(a => { const r = (a * Math.PI) / 180; return `M50 106 Q${f1(50 + 30 * Math.sin(r * 0.8))} ${f1(106 - 34 * Math.cos(r * 0.6))} ${f1(50 + 44 * Math.sin(r))} ${f1(100 - 74 * Math.cos(r) + Math.abs(a) * 0.22)}` }).join('')} stroke="#a8684a" strokeOpacity=".6" strokeWidth=".8" fill="none" />
    <path d="M22 78 Q50 62 78 78 M17 62 Q50 44 83 62 M19 48 Q50 30 81 48" stroke="#c98a6a" strokeOpacity=".4" strokeWidth="2.2" fill="none" />
    <path d="M30 104 H70" stroke="#8a5a3c" strokeWidth=".6" />
    <path d="M30 40 Q40 30 54 28" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </g>
)

const coin = tilt(-6, (() => {
  const cx = 50, cy = 70
  return (
    <g>
      <defs><clipPath id="lk-coin"><circle cx={cx} cy={cy} r="31" /></clipPath></defs>
      {paper(10, 26, 80, 88, { fill: '#efe8d4', seed: 'coin', torn: 't' })}
      <g clipPath="url(#lk-coin)" stroke="#4a4a50" fill="none">
        <path d={Array.from({ length: 62 }, (_, i) => `M${10 + i * 1.5} ${26} l-26 88`).join('')} strokeWidth=".9" opacity=".3" />
        <path d={Array.from({ length: 40 }, (_, i) => `M${14 + i * 2.3} ${30} l-22 84`).join('')} strokeWidth=".6" opacity=".25" />
      </g>
      <g fill="none" stroke="#35353c" opacity=".7">
        <circle cx={cx} cy={cy} r="30.4" strokeWidth="1.5" /><circle cx={cx} cy={cy} r="23" strokeWidth=".6" />
        <circle cx={cx} cy={cy} r="28.4" strokeWidth=".8" strokeDasharray=".8 1.4" />
      </g>
      <g transform="translate(31.5 46) scale(.95)" opacity=".62"><path d={HEAD} fill="#3a3a42" /></g>
      <path id="lk-coin-t" d={`M${cx - 26} ${cy} A26 26 0 0 1 ${cx + 26} ${cy}`} fill="none" />
      <text fill="#35353c" opacity=".7" textAnchor="middle" style={{ fontFamily: `'Cinzel', Georgia, serif`, fontSize: 4.6, fontWeight: 700, letterSpacing: 1.6 }}><textPath href="#lk-coin-t" startOffset="50%">LONTANO · X PASSI</textPath></text>
      <path d="M24 46 l-8 -6 M78 98 l7 6 M22 96 l-6 4" stroke="#4a4a50" strokeWidth=".7" opacity=".3" />
      {T('trovata sul molo', 50, 109.6, 5, { font: 'hand', fill: '#3a3a42', o: 0.8 })}
    </g>
  )
})())

const wing = (
  <g transform="rotate(-18 50 70)">
    <defs>
      <linearGradient id="lk-wing" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#c9741e" /><stop offset=".6" stopColor="#dd9432" /><stop offset="1" stopColor="#b85a16" /></linearGradient>
      <clipPath id="lk-wing-c"><path d="M22 122 C14 90 18 50 34 26 C44 12 62 10 78 16 C88 22 90 34 84 46 C74 72 50 100 22 122 Z" /></clipPath>
    </defs>
    <path d="M22 122 C14 90 18 50 34 26 C44 12 62 10 78 16 C88 22 90 34 84 46 C74 72 50 100 22 122 Z" fill="url(#lk-wing)" />
    <g clipPath="url(#lk-wing-c)">
      <path d="M34 26 C44 12 62 10 78 16 C88 22 90 34 84 46 C80 56 74 66 66 76 C74 54 76 36 66 26 C56 20 44 22 34 30 Z" fill="#1c1410" />
      {[[70, 22, 1.8], [78, 28, 1.6], [81, 37, 1.5], [78, 47, 1.4], [73, 57, 1.3], [62, 18, 1.5], [52, 18, 1.4], [43, 21, 1.2]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#f4ecd8" />)}
      <path d="M22 122 C30 90 42 60 66 26 M22 122 C34 96 50 70 74 44 M22 122 C26 90 30 60 44 26 M22 122 C40 104 58 86 72 64 M22 122 C22 96 24 70 32 40 M40 62 C48 58 54 52 58 42 M34 84 C44 80 54 72 60 62" stroke="#1c1410" strokeWidth=".9" fill="none" />
      <path d="M22 122 C14 90 18 50 34 26" stroke="#1c1410" strokeWidth="3" fill="none" />
    </g>
    <path d="M22 122 C14 90 18 50 34 26 C44 12 62 10 78 16 C88 22 90 34 84 46 C74 72 50 100 22 122 Z" fill="none" stroke="#1c1410" strokeWidth=".8" />
    <path d="M30 60 C34 44 40 34 50 26" stroke="#fff" strokeOpacity=".2" strokeWidth="3" fill="none" />
  </g>
)

const key = (
  <g>
    <defs><linearGradient id="lk-key" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3a332c" /><stop offset=".45" stopColor="#6a6055" /><stop offset="1" stopColor="#2a2420" /></linearGradient></defs>
    <g transform="rotate(8 50 70)">
      <path fillRule="evenodd" fill="url(#lk-key)" stroke="#1c1814" strokeWidth=".5" d="M50 8 C62 8 70 16 70 26 C70 35 63 41 54 43 V48 H56.6 V52 H54 V106 H68 V112 H62 V116 H68 V122 H58 V118 H54 V128 H46 V52 H43.4 V48 H46 V43 C37 41 30 35 30 26 C30 16 38 8 50 8 Z M50 14 C42 14 36 19 36 26 C36 33 42 37 50 37 C58 37 64 33 64 26 C64 19 58 14 50 14 Z" />
      <path fill="url(#lk-key)" stroke="#1c1814" strokeWidth=".4" d="M50 17 c3 0 5 2 5 4.6 c2.6 0 4.6 2 4.6 4.4 c0 2.4 -2 4.4 -4.6 4.4 c0 2.6 -2 4.6 -5 4.6 c-3 0 -5 -2 -5 -4.6 c-2.6 0 -4.6 -2 -4.6 -4.4 c0 -2.4 2 -4.4 4.6 -4.4 c0 -2.6 2 -4.6 5 -4.6 Z" fillRule="evenodd" />
      <path d="M48 54 V126" stroke="#fff" strokeOpacity=".18" strokeWidth="1" />
      <path d="M34 20 C38 12 46 10 54 11" stroke="#fff" strokeOpacity=".22" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M52 60 l1 3 M49 80 l2 2 M51 96 l-1 3" stroke="#8a5a2c" strokeOpacity=".5" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  </g>
)

const teatag = (
  <g>
    <path d="M56 62 C70 40 30 30 44 12 C50 4 62 8 58 16" stroke="#e9e2cf" strokeWidth=".9" fill="none" strokeLinecap="round" />
    <path d="M56 62 C70 40 30 30 44 12 C50 4 62 8 58 16" stroke="#8a7a5a" strokeWidth=".3" fill="none" strokeDasharray="1 1.2" />
    <g transform="rotate(7 55 90)">
      {paper(32, 62, 46, 54, { fill: '#e9dcae', seed: 'teatag', r: 1.5 })}
      <rect x="35" y="65" width="40" height="48" fill="none" stroke="#7a2a22" strokeWidth=".6" /><rect x="36.4" y="66.4" width="37.2" height="45.2" fill="none" stroke="#7a2a22" strokeWidth=".2" />
      <path d="M53 62.6 h4 M53 64 h4" stroke="#8a8a8a" strokeWidth=".7" />
      {T('TÈ', 55, 79, 10, { font: 'didone', weight: 800, fill: '#7a2a22' })}{T('DELLE CINQUE', 55, 86, 4, { font: 'caps', weight: 700, fill: '#7a2a22', fit: 32 })}
      <path d="M46 94 h14 c0 6 -3 9 -7 9 c-4 0 -7 -3 -7 -9 Z M60 95.6 c4 0 4 5 -1 5.4 M44 104.6 h18" fill="none" stroke="#7a2a22" strokeWidth=".8" />
      <path d="M50 92 c-1 -2 1 -3 0 -5 M54 92 c-1 -2 1 -3 0 -5" stroke="#7a2a22" strokeWidth=".5" fill="none" />
      {T('Drogheria Bellandi', 55, 110, 3.2, { italic: true, fill: '#7a2a22' })}
    </g>
  </g>
)

const matchbook = tilt(-5, (
  <g>
    {paper(22, 14, 56, 112, { fill: '#8a1f24', seed: 'match', r: 1.5, stroke: '#3a0c10', age: 0.7 })}
    <rect x="25" y="17" width="50" height="84" fill="none" stroke="#e8c874" strokeWidth=".7" />
    {T('CAFFÈ', 50, 32, 9, { font: 'didone', weight: 800, fill: '#f1dca0', fit: 38 })}
    {T('DELLA POSTA', 50, 41, 5.6, { font: 'caps', weight: 700, fill: '#f1dca0', fit: 40 })}
    <path d="M30 45 H70" stroke="#e8c874" strokeWidth=".5" />
    <g fill="none" stroke="#f1dca0" strokeWidth="1.1"><path d="M38 62 h22 c0 10 -5 15 -11 15 c-6 0 -11 -5 -11 -15 Z M60 64.6 c7 0 7 9 -2 9.6 M34 80 h30" /><path d="M44 58 c-2 -3 2 -5 0 -9 M50 58 c-2 -3 2 -5 0 -9 M56 58 c-2 -3 2 -5 0 -9" strokeWidth=".8" /></g>
    {T('Piazza del Duomo', 50, 90, 4.4, { italic: true, fill: '#f1dca0' })}{T('LONTANO', 50, 97, 4.4, { font: 'caps', fill: '#f1dca0', ls: 1.6 })}
    <rect x="22" y="104" width="56" height="16" fill="#2a2420" /><path d={Array.from({ length: 60 }, (_, i) => `M${23 + (i * 37) % 54} ${105 + (i * 13) % 14} h.8`).join('')} stroke="#8a7a6a" strokeWidth=".6" />
    <path d="M30 110 l30 3 M40 116 l24 -5" stroke="#b8a48a" strokeOpacity=".5" strokeWidth=".5" />
    <path d="M47 121.6 h6 M47 123.2 h6" stroke="#b8b8b8" strokeWidth=".8" />
    {crease(22, 103, 78, 103)}
  </g>
))

const sketch = tilt(4, (
  <g>
    {paper(10, 22, 80, 96, { fill: '#ece6d6', seed: 'sketch', torn: 'l' })}
    {Array.from({ length: 9 }, (_, i) => <circle key={i} cx="14" cy={30 + i * 10} r="1.2" fill="#241a12" opacity=".5" />)}
    <g fill="none" stroke="#4a4a50" strokeLinecap="round" opacity=".8">
      <path d="M22 78 C36 76 60 77 86 75" strokeWidth=".7" />
      <path d="M22 70 L34 52 L42 62 L54 42 L66 60 L72 54 L86 70" strokeWidth=".8" /><path d="M54 42 L50 54 M34 52 L33 60 M54 42 L58 56 l-3 6" strokeWidth=".4" />
      <path d={Array.from({ length: 14 }, (_, i) => `M${56 + i * 1.6} ${48 + i * 1.3} l-3 ${10 - i * 0.3}`).join('')} strokeWidth=".35" />
      <path d="M40 92 h22 l-4 6 h-14 Z" strokeWidth=".8" fill="#4a4a50" fillOpacity=".25" /><path d="M50 92 V70 M50 72 L62 90 H50 M50 76 L42 90 H50" strokeWidth=".7" />
      <path d="M28 100 q5 -2 10 0 M44 104 q7 -2 14 0 M64 100 q6 -2 12 0 M34 108 q6 -2 12 0" strokeWidth=".5" />
      <path d="M70 34 q2 -3 4 0 q2 -3 4 0 M62 30 q1.6 -2.4 3.2 0 q1.6 -2.4 3.2 0" strokeWidth=".5" />
      <circle cx="30" cy="38" r="5" strokeWidth=".5" /><path d={Array.from({ length: 8 }, (_, i) => { const a = i * 0.785; return `M${f1(30 + 7 * Math.cos(a))} ${f1(38 + 7 * Math.sin(a))} L${f1(30 + 9.4 * Math.cos(a))} ${f1(38 + 9.4 * Math.sin(a))}` }).join('')} strokeWidth=".4" />
    </g>
    {T('dal molo, sera', 84, 113, 5, { font: 'hand', anchor: 'end', fill: '#4a4a50', o: 0.85 })}
  </g>
))

const silhouette = (
  <g>
    {paper(12, 10, 76, 120, { fill: '#ece2c8', seed: 'silh', r: 1 })}
    <ellipse cx="50" cy="66" rx="29" ry="39" fill="#f6f0dc" stroke="#3a2c20" strokeWidth=".6" /><ellipse cx="50" cy="66" rx="31.4" ry="41.4" fill="none" stroke="#3a2c20" strokeWidth=".25" />
    <g transform="translate(18 20) scale(1.6)"><path d={HEAD} fill="#16120e" /><path d="M25.4 7.6 C28 6 31 7 31.6 10 C32 12 30.6 13.6 29 13.4 C29.6 11.6 28.6 9 25.4 7.6 Z M11 37.8 C17 40.6 26 40.4 32 37.6 L34 42 H9 Z" fill="#16120e" /></g>
    {foxing('silh', 14, 12, 72, 116, 7)}
    {T('A. V.  ·  1894', 50, 119, 5.4, { font: 'hand', fill: '#3a2c20', o: 0.85 })}
  </g>
)

const tag = (
  <g>
    <path d="M50 30 C44 14 62 10 60 2 M50 30 C58 16 40 12 46 0" stroke="#b59a6a" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    <path d="M50 30 C44 14 62 10 60 2 M50 30 C58 16 40 12 46 0" stroke="#6a5030" strokeWidth=".3" fill="none" strokeDasharray="1 1.3" />
    <g transform="rotate(-5 50 78)">
      <path d="M32 24 H68 L80 38 V130 H20 V38 Z" fill="#d9bd8a" /><path d="M32 24 H68 L80 38 V130 H20 V38 Z" fill="url(#lsPaperTex) none" /><path d="M32 24 H68 L80 38 V130 H20 V38 Z" fill="url(#lsAge) none" />
      <path d="M32 24 H68 L80 38 V130 H20 V38 Z" fill="none" stroke="#6a5030" strokeOpacity=".5" strokeWidth=".4" />
      <circle cx="50" cy="34" r="5.4" fill="#b8936a" stroke="#8a6a44" strokeWidth=".4" /><circle cx="50" cy="34" r="2.2" fill="#241a12" opacity=".85" />
      {T('FERROVIE DI LONTANO', 50, 50, 4, { font: 'sans', weight: 600, fill: INK, fit: 52 })}{rule('M24 53 H76', 0.6)}
      {T('BAGAGLIO', 50, 63, 8, { font: 'slab', fill: INK, fit: 46 })}
      {T('Da', 25, 76, 3.4, { anchor: 'start', italic: true })}{rule('M32 77 H76', 0.25)}{T('Lontano C.le', 54, 76, 6, { font: 'hand', fill: '#27305c' })}
      {T('A', 25, 87, 3.4, { anchor: 'start', italic: true })}{rule('M30 88 H76', 0.25)}{T('Porto Vecchio', 53, 87, 6, { font: 'hand', fill: '#27305c' })}
      {T('Sig.', 25, 98, 3.4, { anchor: 'start', italic: true })}{rule('M32 99 H76', 0.25)}{T('A. Verriani', 54, 98, 6, { font: 'hand', fill: '#27305c' })}
      {T('N° 7316', 50, 122, 7, { font: 'type', fill: RED })}
      {inkStamp(62, 110, 9, 'DEPOSITO', '3 SET', '#3a3a6a', -16)}
      {crease(20, 104, 80, 102)}
    </g>
  </g>
)

export const KEEPS_2: KeepsakeDef[] = [
  keep('ticket', 'papers', ticket), keep('steamer', 'papers', steamer), keep('theatre', 'papers', theatre), keep('tram', 'papers', tram),
  keep('luggage-label', 'papers', luggageLabel), keep('calling-card', 'papers', callingCard), keep('playing-card', 'papers', playingCard),
  keep('map', 'papers', map), keep('music', 'papers', music), keep('clipping', 'papers', clipping), keep('telegram', 'papers', telegram),
  keep('recipe', 'papers', recipe), keep('bookmark', 'papers', bookmark), keep('postcard', 'papers', postcard),
  keep('ribbon', 'objects', ribbon), keep('thread', 'objects', thread), keep('lace', 'objects', lace), keep('seahorse', 'objects', seahorse),
  keep('shell', 'objects', shell), keep('coin', 'objects', coin), keep('wing', 'objects', wing), keep('key', 'objects', key),
  keep('teatag', 'objects', teatag), keep('matchbook', 'objects', matchbook), keep('sketch', 'objects', sketch),
  keep('silhouette', 'objects', silhouette), keep('tag', 'objects', tag),
]
