// Reads the wax of a letter. `design.envelope.sealColor` is a hex colour; finishes other than plain
// wax are understood here so that the 3D scene can honour them (see waxFinish).

export interface WaxFinish {
  /** base colour, always a #rrggbb hex */
  color: string
  /** second colour of a marbled wax */
  color2?: string
  metallic: boolean
}

const HEX = /^#[0-9a-f]{6}$/i
const FALLBACK = '#8c1f1f'

export function waxFinish(sealColor: string): WaxFinish {
  const v = (sealColor || '').trim()
  if (HEX.test(v)) return { color: v, metallic: false }
  const first = v.match(/#[0-9a-f]{6}/i)
  return { color: first ? first[0] : FALLBACK, metallic: false }
}
