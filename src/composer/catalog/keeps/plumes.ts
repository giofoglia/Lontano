// Feathers.
import { M, clamp, lerp } from './engine'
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


const pigeon: Paint = p => {
  const grey: HSL = [215, 6, 62], dark: HSL = [220, 8, 34]
  feather(p, { x: 58, y: 136, deg: -10, len: 124, wid: 21, wid2: 12, bend: -0.09, shaft: [40, 10, 80], fluff: [210, 6, 78], splits: 7, down: 0.26,
    col: (t, u, side) => {
      const tipDark = clamp((t - 0.62) * 2.2), c = mix(grey, dark, tipDark * (0.55 + 0.45 * u))
      return side < 0 && u > 0.7 ? mix(c, [220, 10, 28], 0.35) : mix(c, [200, 4, 72], (1 - u) * 0.2)
    } })
}

const pheasant: Paint = p => {
  const sand: HSL = [34, 56, 58], rust: HSL = [24, 62, 40], bar: HSL = [24, 40, 14]
  feather(p, { x: 34, y: 137, deg: 15, len: 132, wid: 10, wid2: 9.5, bend: 0.12, shaft: [36, 40, 70], fluff: [34, 30, 70], splits: 9, down: 0.12, density: 3.8,
    profile: t => Math.min(1, t * 5) * (1 - Math.pow(t, 6) * 0.9),
    col: (t, u, side) => {
      // dark chevrons across both vanes, pointing to the tip
      const f = (t * 16 - u * 0.55 + (side < 0 ? 0.04 : 0)) % 1
      const base = mix(sand, rust, u * 0.6)
      return f < 0.2 ? mix(bar, base, f * 1.5) : f < 0.28 ? mix(base, [40, 60, 72], 0.3) : base
    } })
}

const peacock: Paint = p => {
  p.lift = 0.6
  const bronze: HSL = [62, 50, 38], green: HSL = [140, 50, 30], blue: HSL = [210, 80, 28], teal: HSL = [175, 60, 34], gold: HSL = [44, 60, 50]
  // the eye sits near the tip: rings in (t, across) space
  const eye = (t: number, x: number): HSL | null => {
    const dy = (t - 0.8) / 0.17, dx = x / 0.95, d = Math.hypot(dx, dy * 1.05)
    if (d < 0.34) return mix(blue, [222, 80, 16], d / 0.34 * 0.6)
    if (d < 0.5) return teal
    if (d < 0.64) return mix(gold, [36, 50, 40], (d - 0.5) / 0.14)
    if (d < 0.8) return green
    if (d < 0.88) return [30, 40, 30]
    return null
  }
  feather(p, { x: 46, y: 138, deg: 4, len: 128, wid: 22, wid2: 22, bend: 0.06, shaft: [44, 30, 70], splits: 0, down: 0.05, loose: 0.0, density: 2.4, sheen: M.silk,
    profile: t => t < 0.55 ? 0.4 + t * 0.4 : (0.62 + Math.sin(Math.PI * clamp((t - 0.55) / 0.45) * 0.8) * 0.4) * (1 - Math.pow(clamp((t - 0.55) / 0.45), 3)),
    col: (t, u, side) => eye(t, u * side * (t < 0.6 ? 0.8 : 1)) ?? mix(bronze, green, 0.5 + 0.5 * Math.sin(t * 40 + u * 3)) })
}

const owl: Paint = p => {
  const cream: HSL = [38, 40, 80], tawny: HSL = [32, 46, 54], bar: HSL = [26, 36, 26]
  feather(p, { x: 44, y: 136, deg: 6, len: 112, wid: 27, wid2: 18, bend: 0.1, shaft: [38, 26, 76], fluff: [36, 30, 86], splits: 3, down: 0.36, density: 3.0,
    col: (t, u, side) => {
      const f = (t * 7.5 + u * 0.18 + (side < 0 ? 0.1 : 0)) % 1, base = mix(tawny, cream, u * 0.5 + (side > 0 ? 0.2 : 0))
      // soft wavy bars, and the velvety fringe that makes the flight silent
      const b = f < 0.28 ? mix(bar, base, Math.abs(f - 0.14) / 0.14) : base
      return u > 0.88 ? mix(b, cream, 0.6) : b
    } })
}

const swan: Paint = p => {
  p.lift = 0.8
  const w: HSL = [44, 30, 95], shade: HSL = [40, 14, 82]
  feather(p, { x: 36, y: 137, deg: 10, len: 130, wid: 24, wid2: 15, bend: 0.14, shaft: [44, 30, 84], fluff: [40, 20, 96], splits: 5, down: 0.3, density: 3.2,
    col: (t, u, side) => mix(w, shade, (1 - u) * 0.35 + (side < 0 ? 0.08 : 0) + clamp((t - 0.85) * 2) * 0.2) })
  void lerp
}

export const PLUMES: Record<string, Paint> = { feather: pigeon, 'feather-jay': jay, 'feather-pheasant': pheasant, 'feather-peacock': peacock, 'feather-owl': owl, 'feather-swan': swan }
