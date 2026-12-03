import { waxByColor } from '../seals'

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
  if (HEX.test(v)) {
    // the catalogue in seals.tsx knows which sticks are metallic or marbled (looked up by their hex)
    const def = waxByColor(v)
    return { color: v, color2: def?.finish === 'marbled' ? def.color2 : undefined, metallic: def?.finish === 'metallic' }
  }
  const first = v.match(/#[0-9a-f]{6}/i)
  return { color: first ? first[0] : FALLBACK, metallic: false }
}
