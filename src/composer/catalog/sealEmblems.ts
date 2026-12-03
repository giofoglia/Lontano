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
}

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

export const EMBLEMS: EmblemSpec[] = [
  { id: 'initial', group: 'initials', svg: '', letter: { family: `'IM Fell English', Georgia, 'Times New Roman', serif`, size: 31, y: 31, italic: true } },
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
]

export function emblemSpec(id: string): EmblemSpec {
  return EMBLEMS.find(e => e.id === id) ?? EMBLEMS[0]
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** First letter of a name, upper case, safe for markup. */
export function initialOf(initial?: string): string {
  const ch = Array.from((initial ?? '').trim())[0] ?? 'L'
  return esc(ch.toLocaleUpperCase())
}

/** Inner SVG markup (40 x 40 box, currentColor) of an emblem, including the letter for initials. */
export function emblemMarkup(id: string, initial?: string): string {
  const e = emblemSpec(id)
  if (!e.letter) return e.svg
  const l = e.letter, ch = initialOf(initial)
  const attrs = `text-anchor="middle" fill="currentColor" font-family="${l.family.replace(/"/g, `'`)}" font-size="${l.size}"${l.italic ? ' font-style="italic"' : ''}${l.weight ? ` font-weight="${l.weight}"` : ''}`
  const x = 20 + (l.dx ?? 0)
  const text = l.mirror
    ? `<text x="${x + 3.2}" y="${l.y}" ${attrs}>${ch}</text><text x="${x + 3.2}" y="${l.y}" ${attrs} transform="translate(40 0) scale(-1 1)">${ch}</text>`
    : `<text x="${x}" y="${l.y}" ${attrs}>${ch}</text>`
  return e.svg + text
}
