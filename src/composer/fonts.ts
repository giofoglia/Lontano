export interface FontDef {
  id: string
  /** proper name of the typeface, shown as is */
  name: string
  family: string
  kind: 'script' | 'hand' | 'typewriter' | 'serif'
  kindKey: string
  /** optical size correction so that all hands look about the same size at a given fontSize */
  scale: number
}

const f = (id: string, name: string, kind: FontDef['kind'], scale: number, fallback: string): FontDef =>
  ({ id, name, family: `'${name}', ${fallback}`, kind, kindKey: 'composer.fontkind.' + kind, scale })

export const FONTS: FontDef[] = [
  f('pinyon', 'Pinyon Script', 'script', 1.12, 'cursive'),
  f('delafield', 'Mrs Saint Delafield', 'script', 1.5, 'cursive'),
  f('belle', 'La Belle Aurore', 'script', 1.0, 'cursive'),
  f('dancing', 'Dancing Script', 'script', 1.05, 'cursive'),
  f('homemade', 'Homemade Apple', 'hand', 0.78, 'cursive'),
  f('cedarville', 'Cedarville Cursive', 'hand', 0.95, 'cursive'),
  f('reenie', 'Reenie Beanie', 'hand', 1.3, 'cursive'),
  f('caveat', 'Caveat', 'hand', 1.15, 'cursive'),
  f('patrick', 'Patrick Hand', 'hand', 1.0, 'cursive'),
  f('meddon', 'Meddon', 'hand', 0.66, 'cursive'),
  f('muellerhoff', 'Herr Von Muellerhoff', 'hand', 1.45, 'cursive'),
  f('haviland', 'Mr De Haviland', 'hand', 1.4, 'cursive'),
  f('nothing', 'Nothing You Could Do', 'hand', 0.95, 'cursive'),
  f('zeyada', 'Zeyada', 'hand', 1.1, 'cursive'),
  f('elite', 'Special Elite', 'typewriter', 0.8, 'monospace'),
  f('courier', 'Courier Prime', 'typewriter', 0.8, 'monospace'),
  f('cutive', 'Cutive Mono', 'typewriter', 0.8, 'monospace'),
  f('anonymous', 'Anonymous Pro', 'typewriter', 0.82, 'monospace'),
  f('cousine', 'Cousine', 'typewriter', 0.76, 'monospace'),
  f('lekton', 'Lekton', 'typewriter', 0.88, 'monospace'),
  f('xanh', 'Xanh Mono', 'typewriter', 0.84, 'monospace'),
  f('fell', 'IM Fell English', 'serif', 0.92, 'serif'),
  f('garamond', 'EB Garamond', 'serif', 0.92, 'serif'),
]

export function fontById(id: string): FontDef {
  return FONTS.find(x => x.id === id) ?? FONTS[0]
}

const ratioCache = new Map<string, number>()

/** (ascent - descent) / font-size for a family: where the baseline sits inside a line box. */
export function baselineRatio(family: string): number | undefined {
  return ratioCache.get(family)
}

export async function measureBaselineRatio(family: string): Promise<number> {
  const hit = ratioCache.get(family)
  if (hit !== undefined) return hit
  try { await document.fonts.load(`40px ${family}`, 'Hàxg') } catch { /* ignore */ }
  let r = 0.55
  try {
    const ctx = document.createElement('canvas').getContext('2d')!
    ctx.font = `100px ${family}`
    const m = ctx.measureText('Hxg')
    if (m.fontBoundingBoxAscent) r = (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 100
  } catch { /* ignore */ }
  ratioCache.set(family, r)
  return r
}
