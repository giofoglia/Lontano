// Wax seal emblems as plain SVG markup (40 x 40 box, drawn with currentColor).
// Kept as strings so the same artwork feeds the React seal, the picker and the
// standalone relief texture returned by sealEmblemSvg().

export type SealGroup = 'initials' | 'heraldic' | 'nature' | 'celestial' | 'symbols' | 'ornaments'

export interface LetterSpec {
  family: string
  size: number
  /** baseline y in the 40 x 40 box */
  y: number
  italic?: boolean
  weight?: number
  /** draw the letter twice, the second copy mirrored (a reversed cipher monogram) */
  mirror?: boolean
  /** optical x offset */
  dx?: number
  /** extra weight (stroke width) for faces whose hairlines would not survive in wax */
  stroke?: number
  /** which measured face the letter is set in (see METRICS) */
  face: Face
  /** the area the letter may fill, in the 40 x 40 box: centre, width, height; A to Z are scaled and centred into it */
  box: [number, number, number, number]
}

type Face = 'fell' | 'cinzel' | 'pinyon' | 'fraktur'
/**
 * Ink bounds of the capitals A to Z in the four seal faces, in hundredths of an em and relative to a
 * centred text anchor on the baseline: left, right, ascent, descent. Measured once from the web fonts
 * (IM Fell English italic, Cinzel 700, Pinyon Script, UnifrakturMaguntia), so that every letter can be
 * centred on its ink and sized to fit its seal without any DOM. A script Q is twice as wide as an I.
 */
const METRICS: Record<Face, number[][]> = (() => {
  const raw: Record<Face, string> = {
    fell: '45 38 69 2,29 30 70 0,19 34 71 1,34 36 69 1,34 36 69 2,27 41 70 1,25 36 72 1,46 52 69 3,22 27 68 3,27 33 72 26,36 58 69 27,34 29 68 2,49 57 69 2,37 51 69 1,23 28 66 1,28 33 67 0,33 94 74 37,33 60 69 26,25 30 73 1,29 51 76 1,41 51 71 1,25 51 72 1,36 62 67 -1,38 44 70 2,22 43 65 2,40 70 66 34',
    cinzel: '39 39 73 0,30 31 70 0,35 35 72 2,37 38 70 0,28 29 72 0,26 25 72 0,38 40 72 2,39 39 70 0,15 16 70 0,19 16 70 21,34 40 70 0,27 30 70 0,49 49 72 2,41 41 72 2,40 40 72 2,29 30 70 0,40 92 72 29,33 42 70 0,25 25 72 2,32 33 72 0,38 38 70 2,39 40 70 2,53 51 72 2,39 40 70 0,39 39 70 0,29 31 72 0',
    pinyon: '40 64 69 1,40 61 71 1,17 53 72 13,40 59 68 1,25 50 69 14,31 79 77 1,26 48 71 1,43 76 69 1,34 67 68 1,56 65 69 37,42 86 71 1,38 65 69 2,47 78 73 1,36 103 74 1,26 47 69 1,31 56 69 1,35 52 69 15,42 49 69 1,26 63 69 1,28 86 75 1,26 52 69 1,25 64 75 3,42 105 71 3,43 71 71 1,30 61 71 12,38 49 69 3',
    fraktur: '39 39 72 3,45 42 73 2,32 33 73 2,39 38 74 4,33 34 73 2,37 36 74 13,37 36 72 3,36 35 78 14,33 33 74 13,34 34 74 26,40 39 72 3,28 27 71 2,53 54 71 6,42 43 71 3,36 35 72 3,44 43 71 17,38 38 72 7,45 44 73 2,36 36 72 2,35 36 72 1,35 33 70 7,42 43 73 3,52 52 72 2,35 34 73 2,41 41 74 16,32 32 74 14',
  }
  const out = {} as Record<Face, number[][]>
  for (const k of Object.keys(raw) as Face[]) out[k] = raw[k].split(',').map(g => g.split(' ').map(v => Number(v) / 100))
  return out
})()

export interface EmblemSpec {
  id: string
  group: SealGroup
  /** static artwork; for initials this is the ornament drawn around the letter */
  svg: string
  letter?: LetterSpec
}

const S = `fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"`
const F = `fill="currentColor"`

const starPts = (cx: number, cy: number, R: number, r: number, n = 5, rot = -90) => {
  const pts: string[] = []
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R, a = (Math.PI / n) * i + (rot * Math.PI) / 180
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

const n2 = (v: number) => v.toFixed(2)
const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)]
/** A pointed leaf from (x, y) along `deg`. */
const leafD = (x: number, y: number, len: number, wid: number, deg: number) =>
  `<path d="M0 0 C${n2(len * 0.3)} ${n2(-wid)} ${n2(len * 0.75)} ${n2(-wid * 0.8)} ${len} 0 C${n2(len * 0.75)} ${n2(wid * 0.8)} ${n2(len * 0.3)} ${n2(wid)} 0 0 Z" transform="translate(${n2(x)} ${n2(y)}) rotate(${n2(deg)})"/>`

/** Laurel ring: two sprays of leaves climbing from the bottom, open at the top. */
function laurelRing(r: number, leaf = 5.2): string {
  let out = ''
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const a = 90 + side * (16 + i * 21)
      const [x, y] = polar(20, 20, r, a)
      out += leafD(x, y, leaf, leaf * 0.36, a + side * -62) + leafD(x, y, leaf * 0.9, leaf * 0.34, a + side * -128)
    }
  }
  return `<g ${F}>${out}<circle cx="20" cy="${n2(20 + r)}" r="1.5"/></g><path ${S} stroke-width="1" d="M${n2(polar(20, 20, r, 108)[0])} ${n2(polar(20, 20, r, 108)[1])} A${r} ${r} 0 1 1 ${n2(polar(20, 20, r, 252)[0])} ${n2(polar(20, 20, r, 252)[1])} M${n2(polar(20, 20, r, 72)[0])} ${n2(polar(20, 20, r, 72)[1])} A${r} ${r} 0 1 0 ${n2(polar(20, 20, r, -72)[0])} ${n2(polar(20, 20, r, -72)[1])}"/>`
}

function lobed(len: number, wid: number, lobes: number): string {
  const up: string[] = [], dn: string[] = []
  const n = lobes * 8
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const w = wid * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 0.7) * (0.7 + 0.3 * Math.cos(6.2832 * lobes * t + Math.PI))
    up.push(`${n2(t * len)} ${n2(-w)}`); dn.push(`${n2(t * len)} ${n2(w)}`)
  }
  return `M${up.join('L')}L${dn.reverse().join('L')}Z`
}

const ring = (n: number, r: number, make: (x: number, y: number, deg: number, i: number) => string, rot = -90) =>
  Array.from({ length: n }, (_, i) => { const a = rot + (i * 360) / n; const [x, y] = polar(20, 20, r, a); return make(x, y, a, i) }).join('')

const wavyRing = (R: number, amp: number, lobes: number) => {
  let d = ''
  for (let i = 0; i <= lobes * 10; i++) { const a = (i / (lobes * 10)) * 6.2832; const r = R + amp * Math.sin(lobes * a); d += (i ? 'L' : 'M') + n2(20 + r * Math.cos(a)) + ' ' + n2(20 + r * Math.sin(a)) }
  return d + 'Z'
}

const SERIF = `'IM Fell English', Georgia, 'Times New Roman', serif`

export const EMBLEMS: EmblemSpec[] = [
  // ---------- initials ----------
  { id: 'initial', group: 'initials', svg: '', letter: { family: SERIF, size: 31, y: 31, italic: true, face: 'fell', box: [20, 20, 27, 25] } },
  { id: 'initial-roman', group: 'initials', svg: `<circle ${S} stroke-width="1.1" cx="20" cy="20" r="17.6"/><g ${F}>${ring(4, 15.2, (x, y) => `<circle cx="${n2(x)}" cy="${n2(y)}" r=".9"/>`, -45)}</g>`, letter: { family: `'Cinzel', 'Trajan Pro', Georgia, serif`, size: 23, y: 28.2, weight: 700, face: 'cinzel', box: [20, 20, 22, 17.5] } },
  { id: 'initial-script', group: 'initials', svg: `<path ${S} stroke-width="1" d="M9 35 C14 36.6 26 36.6 31 35 M13 37.4 C17 38.4 23 38.4 27 37.4"/>`, letter: { family: `'Pinyon Script', 'Snell Roundhand', 'Apple Chancery', cursive`, size: 34, y: 30, face: 'pinyon', box: [20, 18.6, 31, 26], stroke: 0.55 } },
  { id: 'initial-black', group: 'initials', svg: '', letter: { family: `'UnifrakturMaguntia', 'Old English Text MT', 'IM Fell English', serif`, size: 31, y: 31, face: 'fraktur', box: [20, 20, 27, 26] } },
  { id: 'monogram', group: 'initials', svg: `<g ${F}><path d="M20 3.4 l1.5 2.4 l-1.5 2.4 l-1.5 -2.4 Z"/><circle cx="14.6" cy="6" r=".9"/><circle cx="25.4" cy="6" r=".9"/></g>`, letter: { family: SERIF, size: 27, y: 32, italic: true, mirror: true, face: 'fell', box: [20, 22, 31, 23] } },
  { id: 'initial-wreath', group: 'initials', svg: laurelRing(15.4, 4.6), letter: { family: `'Cinzel', 'Trajan Pro', Georgia, serif`, size: 17, y: 26, weight: 700, face: 'cinzel', box: [20, 20, 16.5, 13.5] } },

  // ---------- heraldic and nautical ----------
  {
    id: 'fleur', group: 'heraldic', svg: `<g ${F}>
      <path d="M20 4 C24.5 10 25.5 16 22.4 22.5 H17.6 C14.5 16 15.5 10 20 4 Z"/>
      <path d="M17 23 C15.5 18 12 14.5 8 15.5 C5.5 18.5 7 22.5 10.5 23.5 C8.8 23.6 7.8 24.8 8 26.4 C11.5 27 15.5 26 17 23 Z"/>
      <path d="M17 23 C15.5 18 12 14.5 8 15.5 C5.5 18.5 7 22.5 10.5 23.5 C8.8 23.6 7.8 24.8 8 26.4 C11.5 27 15.5 26 17 23 Z" transform="translate(40 0) scale(-1 1)"/>
      <rect x="12.5" y="23.6" width="15" height="3.2" rx="1.2"/>
      <path d="M20 27.6 C22.4 31 22.4 34 20 37 C17.6 34 17.6 31 20 27.6 Z M17.4 27.8 C15.6 30.6 13.4 31.6 11 31.4 C12 33.8 16.4 33.6 18 29.6 Z M22.6 27.8 C24.4 30.6 26.6 31.6 29 31.4 C28 33.8 23.6 33.6 22 29.6 Z"/>
    </g>`,
  },
  {
    id: 'anchor', group: 'heraldic', svg: `<g ${S} stroke-width="2.4">
      <circle cx="20" cy="7.6" r="2.7" stroke-width="1.8"/>
      <path d="M20 10.6 V33 M13.4 15.4 H26.6 M8 23.6 C8.6 30.6 14 34 20 34 C26 34 31.4 30.6 32 23.6"/>
      <path d="M5.4 26.4 L8 20.4 L11.8 25.2 Z M34.6 26.4 L32 20.4 L28.2 25.2 Z" fill="currentColor" stroke-width=".6"/>
    </g>`,
  },
  { id: 'heart', group: 'symbols', svg: `<path ${F} d="M20 34 C8 25 4.6 18 7.6 12.4 C10.6 7.2 17.4 7.8 20 13.4 C22.6 7.8 29.4 7.2 32.4 12.4 C35.4 18 32 25 20 34 Z"/>` },
  { id: 'star', group: 'celestial', svg: `<polygon ${F} points="${starPts(20, 20.6, 15, 6.2)}"/>` },
  {
    id: 'rose', group: 'nature', svg: `<g ${S} stroke-width="1.7">
      ${[0, 72, 144, 216, 288].map(a => `<path d="M13.2 12.6 A7.4 7.4 0 0 1 26.8 12.6" transform="rotate(${a} 20 18.6)"/>`).join('')}
      <path d="M20 18.6 m-1.2 .4 a1.8 1.8 0 1 1 2.8 1.2 a3.6 3.6 0 1 1 -5 -3.4 a5.4 5.4 0 0 1 8.6 .2" stroke-width="1.5"/>
      <path d="M20 29.6 V36 M20 34 C16.6 34.6 14 33 12.6 30.4 C16 29.8 18.6 31 20 34 Z M20 34 C23.4 34.6 26 33 27.4 30.4 C24 29.8 21.4 31 20 34 Z" fill="currentColor" stroke-width="1"/>
    </g>`,
  },
  {
    id: 'bee', group: 'nature', svg: `<g ${S} stroke-width="1.5">
        <ellipse cx="10.6" cy="16" rx="7.4" ry="3.8" transform="rotate(24 10.6 16)"/>
        <ellipse cx="29.4" cy="16" rx="7.4" ry="3.8" transform="rotate(-24 29.4 16)"/>
        <path d="M18.6 7 C17.6 4.6 16 3.6 14.4 3.8 M21.4 7 C22.4 4.6 24 3.6 25.6 3.8" stroke-width="1.1"/>
      </g>
      <g ${F}>
        <circle cx="20" cy="9.6" r="3.1"/>
        <ellipse cx="20" cy="15.4" rx="4.4" ry="3"/>
        <path d="M15 20 H25 C25.6 21.2 25.8 22.4 25.7 23.4 H14.3 C14.2 22.4 14.4 21.2 15 20 Z M14.6 25.2 H25.4 C25 26.6 24.4 27.8 23.6 28.8 H16.4 C15.6 27.8 15 26.6 14.6 25.2 Z M17.6 30.6 H22.4 L20 35.6 Z"/>
      </g>`,
  },
  {
    id: 'key', group: 'symbols', svg: `<g ${S} stroke-width="2.5">
      <circle cx="20" cy="10" r="5.2"/>
      <path d="M20 15.4 V35 M20 27.4 H26.4 M20 32.6 H25"/>
      <circle cx="20" cy="10" r="1" fill="currentColor" stroke-width="1"/>
    </g>`,
  },
  {
    id: 'crown', group: 'heraldic', svg: `<g ${F}>
      <path d="M8.4 27.6 L6 13.6 L13.6 20.4 L20 9.6 L26.4 20.4 L34 13.6 L31.6 27.6 Z"/>
      <rect x="8.4" y="29.2" width="23.2" height="3.6" rx="1"/>
      <circle cx="6" cy="11.8" r="1.9"/><circle cx="20" cy="7.4" r="2.1"/><circle cx="34" cy="11.8" r="1.9"/>
    </g>`,
  },
  {
    id: 'tree', group: 'nature', svg: `<g ${F}>
      <circle cx="20" cy="13" r="8.4"/><circle cx="12.4" cy="18.6" r="5.8"/><circle cx="27.6" cy="18.6" r="5.8"/><circle cx="20" cy="20" r="5"/>
      <path d="M18.2 23 H21.8 L22.8 33 H27.6 V35.4 H12.4 V33 H17.2 Z"/>
    </g>`,
  },
  {
    id: 'moon', group: 'celestial', svg: `<g ${F}>
      <path d="M24 5.4 A14.6 14.6 0 1 0 34.6 27 A11.6 11.6 0 0 1 24 5.4 Z"/>
      <polygon points="${starPts(29.6, 13.2, 4.4, 1.8)}"/>
    </g>`,
  },

  {
    id: 'ship', group: 'heraldic', svg: `<g ${F}>
      <path d="M5.6 26 H34.4 L30.4 32.4 H9.6 Z"/>
      <path d="M20.8 6 C27.6 9.6 29 16 27.6 23.4 H20.8 Z M17.6 8.6 C12 12 10.6 17.6 11.6 23.4 H17.6 Z"/>
      <path d="M19.2 3 L24.6 4.6 L19.2 6.2 Z"/>
    </g><path ${S} stroke-width="1.5" d="M19.2 3.4 V26 M4.6 36 q3.85 -2.6 7.7 0 t7.7 0 t7.7 0 t7.7 0"/>`,
  },
  {
    id: 'compass', group: 'heraldic', svg: `<circle ${S} stroke-width="1.4" cx="20" cy="20" r="16.4"/>
      <g ${F}><polygon points="${starPts(20, 20, 9.6, 2.8, 4, -45)}"/><polygon points="${starPts(20, 20, 15.4, 3.4, 4, -90)}"/></g>`,
  },
  {
    id: 'lighthouse', group: 'heraldic', svg: `<g ${F}>
      <path d="M16.4 15.4 H23.6 L26 33 H14 Z M14.6 12.8 H25.4 V14.8 H14.6 Z M16.6 8 H23.4 V12 H16.6 Z M15.4 7.6 L20 3 L24.6 7.6 Z M7.4 37 C9.6 33.6 30.4 33.6 32.6 37 Z"/>
    </g><path ${S} stroke-width="1.5" d="M13 8.6 L5.6 6 M13 11 L5.6 12.6 M27 8.6 L34.4 6 M27 11 L34.4 12.6"/>`,
  },
  {
    id: 'shield', group: 'heraldic', svg: `<path ${S} stroke-width="2.2" d="M7.6 6.6 H32.4 V18.6 C32.4 27.6 26.6 33.4 20 36.4 C13.4 33.4 7.6 27.6 7.6 18.6 Z"/>
      <g ${F}><path d="M10.8 18.4 L20 11 L29.2 18.4 V22.6 L20 15.4 L10.8 22.6 Z"/><polygon points="${starPts(20, 26.4, 4.4, 1.8)}"/></g>`,
  },
  {
    id: 'helm', group: 'heraldic', svg: `<g ${S}><circle cx="20" cy="20" r="10" stroke-width="2.6"/>
      <path stroke-width="2" d="${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const p = polar(20, 20, 3, a), q = polar(20, 20, 17, a); return `M${n2(p[0])} ${n2(p[1])}L${n2(q[0])} ${n2(q[1])}` }).join('')}"/></g>
      <circle ${F} cx="20" cy="20" r="3.4"/>`,
  },
  { id: 'tower', group: 'heraldic', svg: `<path ${F} fill-rule="evenodd" d="M12.4 35 V15 H10 V6.6 H14.4 V10 H17.8 V6.6 H22.2 V10 H25.6 V6.6 H30 V15 H27.6 V35 Z M17.4 35 V27.6 a2.6 2.6 0 0 1 5.2 0 V35 Z M18.8 17 h2.4 v4.6 h-2.4 Z"/>` },

  // ---------- nature ----------
  {
    id: 'oak', group: 'nature', svg: `<g transform="translate(9 33) rotate(-52)"><path ${F} d="${lobed(26, 7.6, 4)}"/><path ${S} stroke-width="1.6" d="M-4 0 H0"/></g>
      <g ${F}><path d="M28 27 C27.6 30.6 29 33.6 31.4 35 C33.8 33.6 35.2 30.6 34.8 27 Z M27 26.2 C27 23.4 35.8 23.4 35.8 26.2 Z"/></g>`,
  },
  {
    id: 'fern', group: 'nature', svg: `<path ${S} stroke-width="1.3" d="M20 37 C20 28 20.6 16 22 4"/><g ${F}>${Array.from({ length: 9 }, (_, i) => {
      const t = i / 9, y = 33 - t * 27, x = 20 + t * 1.8, len = 10.5 * (1 - t * 0.82)
      return leafD(x, y, len, len * 0.2, -28 - t * 20) + leafD(x, y, len, len * 0.2, 208 + t * 20)
    }).join('')}</g>`,
  },
  { id: 'swallow', group: 'nature', svg: `<path ${F} d="M36 13.4 L32.6 12 C30 10.6 27 11.2 24.8 13 C19 9.6 13 6.4 5.6 4.6 C10.4 9.6 14 14 16.4 18.4 L2.6 20 L10.6 23 L3.6 29 L17 24.6 C17.2 28.8 15.8 32.8 13 36.6 C19.8 33 25 27.8 27.6 21.6 C30.6 19.8 32.6 17.6 33.2 15 Z"/>` },
  {
    id: 'stag', group: 'nature', svg: `<g ${F}><path d="M16 21 C16.4 18.4 23.6 18.4 24 21 L23 30 C22.6 33 21.4 35.4 20 35.4 C18.6 35.4 17.4 33 17 30 Z M15.8 21.4 L9.4 18.6 L14.8 24 Z M24.2 21.4 L30.6 18.6 L25.2 24 Z"/></g>
      <path ${S} stroke-width="1.7" d="M17.6 18.6 C13.6 15.6 12.4 11 13 4.6 M13.4 12.4 L8.6 9.6 M12.8 8.4 L8.4 4.4 M15.4 16.4 L10.4 15.6 M22.4 18.6 C26.4 15.6 27.6 11 27 4.6 M26.6 12.4 L31.4 9.6 M27.2 8.4 L31.6 4.4 M24.6 16.4 L29.6 15.6"/>`,
  },
  {
    id: 'olive', group: 'nature', svg: `<path ${S} stroke-width="1.3" d="M6 34 C14 28 24 18 33 5"/><g ${F}>${Array.from({ length: 6 }, (_, i) => {
      const t = i / 6, x = 8.6 + t * 22, y = 31.6 - t * 23.4
      return leafD(x, y, 8.6 - t * 2, 1.9, i % 2 ? -100 : 4)
    }).join('')}${leafD(32.4, 5.8, 5, 1.4, -62)}<ellipse cx="14.6" cy="20.4" rx="2.3" ry="3" transform="rotate(20 14.6 20.4)"/><ellipse cx="27" cy="23" rx="2.3" ry="3" transform="rotate(-30 27 23)"/></g>
      <path ${S} stroke-width=".9" d="M15.4 23.4 L16.6 26 M25.4 21 L23 19.6"/>`,
  },
  {
    id: 'wheat', group: 'nature', svg: `<path ${S} stroke-width="1.3" d="M20 37 V10 M20 37 C15 33 12 28 11 22 M20 37 C25 33 28 28 29 22"/><g ${F}>${Array.from({ length: 5 }, (_, i) => {
      const y = 25.6 - i * 4.4
      return leafD(20, y, 6.4, 2.1, -128) + leafD(20, y, 6.4, 2.1, -52)
    }).join('')}${leafD(20, 8.6, 6, 1.8, -90)}</g>
      <path ${S} stroke-width=".8" d="M16 20.6 L13 14 M24 20.6 L27 14 M16 16.2 L13.6 10 M24 16.2 L26.4 10 M16 11.8 L14.6 6 M24 11.8 L25.4 6"/>`,
  },
  {
    id: 'shell', group: 'nature', svg: `<path ${S} stroke-width="1.8" d="M20 33 L5.6 17 C8 4.6 32 4.6 34.4 17 Z"/>
      <path ${S} stroke-width="1.3" d="M20 32 L10.6 11 M20 32 L15.4 8.4 M20 32 V7.6 M20 32 L24.6 8.4 M20 32 L29.4 11"/><path ${F} d="M13.6 32.4 H26.4 V35.6 H13.6 Z"/>`,
  },
  {
    id: 'butterfly', group: 'nature', svg: `<g ${F}>${[0, 1].map(m => `<g${m ? ' transform="translate(40 0) scale(-1 1)"' : ''}><path d="M18.6 18.6 C15 8 7.6 4.6 3.6 7.6 C2.4 14 8 19.6 18.6 20.4 Z M18.6 21.6 C12 21.4 6.6 25 7.6 30.4 C9.6 35 16 34 18.6 26 Z"/></g>`).join('')}
      <ellipse cx="20" cy="21" rx="1.5" ry="8.4"/></g><path ${S} stroke-width=".9" d="M19.6 13 C18.6 9.6 17 7.4 14.6 6 M20.4 13 C21.4 9.6 23 7.4 25.4 6"/>`,
  },

  // ---------- celestial ----------
  { id: 'sun', group: 'celestial', svg: `<g ${F}><circle cx="20" cy="20" r="7.4"/>${ring(12, 0, (_x, _y, a, i) => `<path d="M20 ${i % 2 ? 6.6 : 3} L22 10.6 H18 Z" transform="rotate(${a + 90} 20 20)"/>`)}</g>` },
  { id: 'comet', group: 'celestial', svg: `<polygon ${F} points="${starPts(28, 12, 7.4, 3)}"/><path ${S} stroke-width="1.9" d="M22.6 16.6 C16 20 10 26.6 5.4 35"/><path ${S} stroke-width="1.4" d="M21 12.6 C14 14.6 8 19 3.6 25.6 M26 19.6 C21 23.6 17 29 14 36"/>` },
  { id: 'saturn', group: 'celestial', svg: `<circle ${F} cx="20" cy="20" r="8.6"/><ellipse ${S} stroke-width="1.8" cx="20" cy="20" rx="17" ry="5" transform="rotate(-22 20 20)"/><g ${F}><circle cx="7" cy="8" r="1"/><circle cx="33" cy="31" r="1"/><circle cx="31" cy="7" r=".8"/></g>` },
  { id: 'northstar', group: 'celestial', svg: `<g ${F}><polygon points="${starPts(20, 20, 9.4, 2.6, 4, -45)}"/><polygon points="${starPts(20, 20, 17.6, 3.2, 4, -90)}"/></g>` },

  // ---------- symbols ----------
  {
    id: 'hourglass', group: 'symbols', svg: `<g ${F}><path d="M9.6 4.6 H30.4 V7.8 H9.6 Z M9.6 32.2 H30.4 V35.4 H9.6 Z M15.6 11.6 H24.4 C23 15.6 21.4 17 20 18.2 C18.6 17 17 15.6 15.6 11.6 Z M14 31.6 C14.6 27.6 17.6 24.6 20 24 C22.4 24.6 25.4 27.6 26 31.6 Z"/></g>
      <path ${S} stroke-width="1.7" d="M12.4 8 C12.4 15 18.2 17 18.2 20 C18.2 23 12.4 25 12.4 32 M27.6 8 C27.6 15 21.8 17 21.8 20 C21.8 23 27.6 25 27.6 32"/>`,
  },
  { id: 'quill', group: 'symbols', svg: `<path ${F} d="M33.6 3.6 C22 4.6 12.6 12.6 10.6 25.6 L14.4 22.6 L14 26.4 C22 23.6 30 15.6 33.6 3.6 Z"/><path ${S} stroke-width="1.4" d="M27 10.6 C19 17 12 26 6.6 36.4"/><path ${S} stroke-width="1" d="M5 37.4 C9 36 13 36.4 17 37.6"/>` },
  {
    id: 'posthorn', group: 'symbols', svg: `<g ${S}><circle cx="17.6" cy="21" r="7" stroke-width="3"/><path stroke-width="2.4" d="M4.6 14 H18"/><path stroke-width="1.1" d="M13.6 27 C9 31 13 35.4 17.6 31.6 C22.2 35.4 26.2 31 21.6 27"/></g>
      <g ${F}><path d="M17.6 12.4 C24 12.4 29.6 11 33.6 6 C36 10.6 36 17 34 21.6 C30 17.6 24.6 15.8 17.6 15.6 Z M2.6 12 h2.6 v4 h-2.6 Z M11.6 32 l-1.4 4.6 h2.8 Z M23.6 32 l-1.4 4.6 h2.8 Z"/></g>`,
  },
  {
    id: 'hands', group: 'symbols', svg: `<g ${F}><path d="M1.6 14.6 H8 V27.6 H1.6 Z M32 14.6 H38.4 V27.6 H32 Z"/></g>
      <path ${S} stroke-width="1.6" d="M8 16.4 C12.6 14.6 16.6 15 19.6 17.4 L25 16.4 L32 17 M8 26.4 C12 28.6 15.4 30 18.6 29.6 C22 30.6 27 29 32 26.4 M19.6 17.4 L15 21.4 C16 23.4 18.4 23.6 20.4 21.6 L23.6 22 C26 22.6 28.4 24 29.6 26 M18.6 29.6 L16 27 M21.4 28.6 L18.8 26 M24.2 27.6 L21.6 25 M27 26.4 L24.4 23.8"/>`,
  },
  { id: 'eye', group: 'symbols', svg: `<path ${S} stroke-width="2" d="M3.6 21.6 C10 12.6 30 12.6 36.4 21.6 C30 30.6 10 30.6 3.6 21.6 Z"/><circle ${S} stroke-width="2.2" cx="20" cy="21.6" r="5.4"/><circle ${F} cx="20" cy="21.6" r="2"/><path ${S} stroke-width="1.3" d="M20 9.6 V5 M12.4 11.4 L10.6 7.4 M27.6 11.4 L29.4 7.4 M5.6 15 L3 11.6 M34.4 15 L37 11.6"/>` },
  { id: 'knot', group: 'symbols', svg: `<g ${S} stroke-width="2.3"><path d="M20 20 C26 9.6 36.4 12 36.4 20 C36.4 28 26 30.4 20 20 C14 9.6 3.6 12 3.6 20 C3.6 28 14 30.4 20 20 Z"/><path d="M20 20 C9.6 14 12 3.6 20 3.6 C28 3.6 30.4 14 20 20 C9.6 26 12 36.4 20 36.4 C28 36.4 30.4 26 20 20 Z"/></g>` },
  {
    id: 'lantern', group: 'symbols', svg: `<g ${F}><path d="M12.4 13 L20 7.4 L27.6 13 Z M11 31.6 H29 V35 H11 Z M20 17.6 C23.4 21.6 23.8 24.6 20 28 C16.2 24.6 16.6 21.6 20 17.6 Z"/></g>
      <g ${S}><circle cx="20" cy="5" r="2" stroke-width="1.3"/><path stroke-width="1.8" d="M13.6 13.6 H26.4 L28 31 H12 Z"/></g>`,
  },
  { id: 'letter', group: 'symbols', svg: `<path ${S} stroke-width="2" d="M4.6 9.6 H35.4 V30.4 H4.6 Z M4.6 9.6 L20 22 L35.4 9.6"/><path ${S} stroke-width="1.3" d="M4.6 30.4 L15 18.4 M35.4 30.4 L25 18.4"/><circle ${F} cx="20" cy="23.6" r="3"/>` },
  { id: 'bell', group: 'symbols', svg: `<g ${F}><path d="M20 7 C13 7 12 14 12 21 C12 26 10 28.4 7.4 30.6 H32.6 C30 28.4 28 26 28 21 C28 14 27 7 20 7 Z"/><circle cx="20" cy="34" r="2.6"/></g><circle ${S} stroke-width="1.4" cx="20" cy="5" r="2"/>` },
  { id: 'dove', group: 'symbols', svg: `<path ${F} d="M34.6 14 L31 13 C29 11.6 26.4 12 25 13.6 C24 8.6 20 5 14.6 4 C16.6 8 17 12 16.4 15.6 C12 13.6 8 13.4 4 14.6 C8 17.6 11 20.6 12.6 24.6 L5 31 L15 28.6 C19 30 24 28.6 27 24.6 C29.6 22 30.6 19 30.6 16 Z"/><path ${S} stroke-width="1.1" d="M32 16.6 C34 19 35 22 34.6 25.4 M34.6 25.4 l-2.4 -1 M34.6 25.4 l1.6 -2"/>` },

  // ---------- borders and ornaments ----------
  { id: 'beaded', group: 'ornaments', svg: `<g ${F}>${ring(20, 16.6, (x, y) => `<circle cx="${n2(x)}" cy="${n2(y)}" r="1.5"/>`)}${ring(6, 5.4, (_x, _y, a) => leafD(20, 20, 9.4, 2.6, a))}</g><circle ${S} stroke-width="1" cx="20" cy="20" r="12.6"/>` },
  { id: 'rope', group: 'ornaments', svg: `<g ${F}>${ring(26, 16, (x, y, a) => `<ellipse cx="${n2(x)}" cy="${n2(y)}" rx="2.3" ry="1.1" transform="rotate(${n2(a + 50)} ${n2(x)} ${n2(y)})"/>`)}<polygon points="${starPts(20, 20, 9.6, 4)}"/></g>` },
  { id: 'laurel', group: 'ornaments', svg: laurelRing(14.6, 5.4) + `<polygon ${F} points="${starPts(20, 19.6, 5.4, 2.2)}"/>` },
  { id: 'quatrefoil', group: 'ornaments', svg: `<g ${S} stroke-width="1.9"><path d="M20 4.4 a7.8 7.8 0 0 1 7.8 7.8 a7.8 7.8 0 0 1 0 15.6 a7.8 7.8 0 0 1 -15.6 0 a7.8 7.8 0 0 1 0 -15.6 a7.8 7.8 0 0 1 7.8 -7.8 Z"/></g><g ${F}><polygon points="${starPts(20, 20, 7.6, 2.4, 4, -90)}"/><circle cx="20" cy="9" r="1.2"/><circle cx="31" cy="20" r="1.2"/><circle cx="20" cy="31" r="1.2"/><circle cx="9" cy="20" r="1.2"/></g>` },
  { id: 'rosette', group: 'ornaments', svg: `<path ${S} stroke-width="1.1" d="${wavyRing(15.4, 1.6, 12)}"/><path ${S} stroke-width="1" d="${wavyRing(11.4, 1.2, 12)}"/><g ${F}>${ring(8, 0, (_x, _y, a) => leafD(20, 20, 8.6, 2.2, a))}</g>` },
]

export function emblemSpec(id: string): EmblemSpec {
  return EMBLEMS.find(e => e.id === id) ?? EMBLEMS[0]
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** True for the emblems that are drawn from a letter (the six initial styles). */
export function isLetterEmblem(id: string): boolean {
  return !!EMBLEMS.find(e => e.id === id)?.letter
}

/** The capitals a seal can be cut with. */
export const SEAL_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

/** First letter of a name, upper case, safe for markup. */
export function initialOf(initial?: string): string {
  const ch = Array.from((initial ?? '').trim())[0] ?? 'L'
  return esc(ch.toLocaleUpperCase())
}

/** Up to two letters of a name or letter pair, upper case and unescaped ("gb" gives ['G', 'B']). */
function lettersOf(initial?: string): string[] {
  const all = Array.from((initial ?? '').trim().toLocaleUpperCase())
  // a pair only when it is exactly two capitals (a chosen monogram); otherwise the first letter of the name
  if (all.length === 2 && all.every(c => SEAL_LETTERS.includes(c))) return all
  return [all[0] ?? 'L']
}

interface Placed { ch: string; size: number; x: number; y: number }
/** Size and anchor that centre the ink of `ch` on (cx, cy) and keep it inside w x h; null for anything but A to Z. */
function place(l: LetterSpec, ch: string, cx: number, cy: number, w: number, h: number, max = l.size): Placed | null {
  const m = METRICS[l.face][ch.length === 1 ? ch.charCodeAt(0) - 65 : -1]
  if (!m) return null
  const [left, right, asc, desc] = m
  const size = Math.min(max, w / (left + right), h / (asc + desc))
  return { ch, size, x: cx + ((left - right) / 2) * size, y: cy + ((asc - desc) / 2) * size }
}

/** Inner SVG markup (40 x 40 box, currentColor) of an emblem, including the letter for initials. */
export function emblemMarkup(id: string, initial?: string): string {
  const e = emblemSpec(id)
  if (!e.letter) return e.svg
  const l = e.letter
  const attrs = `text-anchor="middle" fill="currentColor" font-family="${l.family.replace(/"/g, `'`)}"${l.italic ? ' font-style="italic"' : ''}${l.weight ? ` font-weight="${l.weight}"` : ''}${l.stroke ? ` stroke="currentColor" stroke-width="${l.stroke}" stroke-linejoin="round"` : ''}`
  const text = (p: Placed, extra = '') => `<text x="${n2(p.x)}" y="${n2(p.y)}" font-size="${n2(p.size)}" ${attrs}${extra}>${esc(p.ch)}</text>`
  const flip = ' transform="translate(40 0) scale(-1 1)"'
  const [cx, cy, w, h] = l.box
  const letters = lettersOf(initial)
  if (l.mirror && letters.length === 2) {
    // a monogram of two letters: side by side, overlapping a little like an engraved cipher
    const half = w * 0.56
    const a = place(l, letters[0], cx - w * 0.23, cy, half, h, l.size * 0.92), b = place(l, letters[1], cx + w * 0.23, cy, half, h, l.size * 0.92)
    if (a && b) { const size = Math.min(a.size, b.size); return e.svg + text(place(l, letters[0], cx - w * 0.23, cy, half, h, size)!) + text(place(l, letters[1], cx + w * 0.23, cy, half, h, size)!) }
  }
  const ch = letters[0]
  if (l.mirror) {
    // the letter and its mirror image, their stems crossing in the middle
    const p = place(l, ch, cx + 3.2, cy, w - 6.4, h) ?? { ch, size: l.size, x: 20 + (l.dx ?? 0) + 3.2, y: l.y }
    return e.svg + text(p) + text(p, flip)
  }
  return e.svg + text(place(l, ch, cx, cy, w, h) ?? { ch, size: l.size, x: 20 + (l.dx ?? 0), y: l.y })
}
