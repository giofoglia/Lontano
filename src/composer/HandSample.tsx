// A line of writing that always fits its box: the real ink of the glyphs (swashes included) is measured,
// then the text is sized and placed so nothing reaches past the edges.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const PAD = 3
let ctx: CanvasRenderingContext2D | null = null

interface Fit { size: number; x: number; y: number }

function measure(family: string, text: string, w: number, h: number, maxSize: number): Fit | null {
  ctx ??= document.createElement('canvas').getContext('2d')
  if (!ctx || w <= 0) return null
  ctx.font = `100px ${family}`
  const m = ctx.measureText(text)
  const left = m.actualBoundingBoxLeft, right = m.actualBoundingBoxRight
  const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent
  const inkW = left + right, inkH = asc + desc
  if (!(inkW > 0 && inkH > 0)) return null
  const k = Math.min(maxSize / 100, (w - 2 * PAD) / inkW, (h - 2 * PAD) / inkH)
  return { size: 100 * k, x: PAD + left * k, y: (h - inkH * k) / 2 + asc * k }
}

export function HandSample({ family, text, maxSize, height }: { family: string; text: string; maxSize: number; height: number }) {
  const box = useRef<HTMLSpanElement>(null)
  const [w, setW] = useState(0)
  const [ready, setReady] = useState(0)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    setW(el.clientWidth)
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => setW(el.clientWidth)) : null
    ro?.observe(el)
    return () => ro?.disconnect()
  }, [])
  useEffect(() => {
    let live = true
    document.fonts?.load(`40px ${family}`, text).then(() => { if (live) setReady(r => r + 1) }, () => {})
    return () => { live = false }
  }, [family, text])
  const fit = ready >= 0 ? measure(family, text, w, height, maxSize) : null
  return (
    <span ref={box} className="lc-handsample" style={{ height }} aria-hidden="true">
      {fit && (
        <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`}>
          <text x={fit.x} y={fit.y} style={{ fontFamily: family, fontSize: fit.size }} fill="currentColor">{text}</text>
        </svg>
      )}
    </span>
  )
}
