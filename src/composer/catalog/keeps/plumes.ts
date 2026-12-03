// Feathers.
import { clamp } from './engine'
import { feather, mix } from './brushes'
import type { HSL } from './brushes'
import type { Paint } from './flora'

const jay: Paint = p => {
  const black: HSL = [220, 22, 10], blue: HSL = [207, 82, 50], pale: HSL = [198, 80, 80]
  feather(p, { x: 36, y: 132, deg: 12, len: 122, wid: 12, wid2: 9.5, bend: 0.1, shaft: [30, 8, 22], fluff: [220, 6, 46], splits: 6, down: 0.2,
    col: (t, u, side) => {
      if (side < 0) return mix([220, 14, 13], [215, 10, 20], u)
      // the barred outer web: black, then blue fading to almost white, again and again
      const f = (t * 15 + u * 0.5) % 1, body = f < 0.26 ? black : f < 0.62 ? mix(black, blue, clamp((f - 0.26) / 0.2)) : mix(blue, pale, (f - 0.62) / 0.38)
      return u > 0.86 ? mix(body, black, 0.5) : t > 0.9 ? mix(body, black, (t - 0.9) * 8) : body
    } })
}

export const PLUMES: Record<string, Paint> = { 'feather-jay': jay }
