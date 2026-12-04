import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import type { PointerEvent as RPointerEvent, Ref } from 'react'
import { PAGE_W, drawingScale } from './geometry'
import { REDIP, STRIDE, StrokeRenderer, reach, renderStroke } from './pens/engine'
import type { StrokeData, ToolId } from './pens/engine'

type EraseOp = { t: 'e'; w: number; pts: number[] }
type Op = { t: 'k'; d: StrokeData } | EraseOp | { t: 'c' }

export interface DrawingHandle { undo(): void; redo(): void; clear(): void }
export interface DrawingState { canUndo: boolean; canRedo: boolean; empty: boolean }

export interface DrawingCanvasProps {
  ref?: Ref<DrawingHandle>
  /** logical sheet height (the width is PAGE_W) */
  height: number
  active: boolean
  /** the instrument in hand: pencil, pen (steel dip pen), quill, fountain; or the eraser */
  tool: ToolId | 'eraser'
  color: string
  /** legacy nib width in logical px; used to pick a size when `size` is not given */
  nib?: number
  /** instrument size 0..2 (pencil grade HB/2B/4B, nib fine/medium/broad) */
  size?: number
  /** existing drawing layer (PNG data URL) to continue from */
  base?: string
  blend: 'multiply' | 'normal'
  label: string
  /** called (debounced) with the exported PNG, or undefined when the layer is empty, and the lowest inked y */
  onChange: (png: string | undefined, extent: number) => void
  onState: (s: DrawingState) => void
}

function eraseOp(ctx: CanvasRenderingContext2D, op: EraseOp, from = 0, done = true) {
  const p = op.pts, n = p.length / 2
  ctx.globalCompositeOperation = 'destination-out'
  ctx.globalAlpha = 1
  ctx.strokeStyle = ctx.fillStyle = '#000'
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = op.w
  if (n === 1) {
    if (done) { ctx.beginPath(); ctx.arc(p[0], p[1], op.w / 2, 0, Math.PI * 2); ctx.fill() }
  } else {
    ctx.beginPath()
    for (let i = Math.max(1, from); i < n; i++) {
      const ax = p[i * 2 - 2], ay = p[i * 2 - 1], bx = p[i * 2], by = p[i * 2 + 1]
      if (i === 1) { ctx.moveTo(ax, ay); ctx.lineTo((ax + bx) / 2, (ay + by) / 2) }
      else {
        const zx = p[i * 2 - 4], zy = p[i * 2 - 3]
        ctx.moveTo((zx + ax) / 2, (zy + ay) / 2); ctx.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2)
      }
    }
    if (done) { const i = n - 1; ctx.moveTo((p[i * 2 - 2] + p[i * 2]) / 2, (p[i * 2 - 1] + p[i * 2 + 1]) / 2); ctx.lineTo(p[i * 2], p[i * 2 + 1]) }
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'
}
function renderOp(ctx: CanvasRenderingContext2D, o: Op) {
  if (o.t === 'k') renderStroke(ctx, o.d)
  else if (o.t === 'e') eraseOp(ctx, o)
}

const tiltOf = (e: PointerEvent) => {
  const tx = e.tiltX || 0, ty = e.tiltY || 0
  if (!tx && !ty) return 0
  const a = Math.tan((tx * Math.PI) / 180), b = Math.tan((ty * Math.PI) / 180)
  return Math.min(1, Math.atan(Math.hypot(a, b)) / (Math.PI / 2))
}
const HAS_RAW = typeof window !== 'undefined' && 'onpointerrawupdate' in window
/** strokes kept live (replayed on undo) on top of the baked bitmap */
const BAKE_KEEP = 10
const BAKE_EVERY = 20

interface Live { id: number; t0: number; raw: boolean; erase?: EraseOp; ink?: StrokeRenderer }

/** Pointer-events drawing layer over the sheet: four writing instruments, eraser, undo/redo. */
export function DrawingCanvas({ ref, height, active, tool, color, nib, size, base, blend, label, onChange, onState }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ops = useRef<Op[]>([])
  const redoStack = useRef<Op[]>([])
  const baseImg = useRef<HTMLImageElement | null>(null)
  const current = useRef<Live | null>(null)
  const bake = useRef<{ c: HTMLCanvasElement; n: number; start: number } | null>(null)
  /** ink left in the dip pen or quill, carried from stroke to stroke until the next dip */
  const well = useRef<{ tool: string; level: number }>({ tool: '', level: 0 })
  const timer = useRef(0)
  const dirty = useRef(false)
  const cb = useRef({ onChange, onState })
  cb.current = { onChange, onState }
  const heightRef = useRef(height)
  heightRef.current = height
  const level = size ?? (nib == null ? 1 : nib <= 1.6 ? 0 : nib <= 3 ? 1 : 2)
  const props = useRef({ active, tool, color, level })
  props.current = { active, tool, color, level }

  const ctxOf = (c = canvasRef.current) => {
    if (!c) return null
    const ctx = c.getContext('2d')
    if (!ctx) return null
    const s = c.width / PAGE_W
    ctx.setTransform(s, 0, 0, s, 0, 0)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    return ctx
  }
  const startIndex = () => { for (let i = ops.current.length - 1; i >= 0; i--) if (ops.current[i].t === 'c') return i + 1; return 0 }
  const isEmpty = () => {
    const s = startIndex()
    const hasInk = ops.current.slice(s).some(o => o.t === 'k')
    return !hasInk && !(s === 0 && baseImg.current)
  }
  const extent = () => {
    const s = startIndex()
    let y = 0
    if (s === 0 && baseImg.current) y = (baseImg.current.naturalHeight / baseImg.current.naturalWidth) * PAGE_W - 3
    for (const o of ops.current.slice(s)) if (o.t === 'k') {
      const m = reach(o.d.tool, o.d.size) + 6, p = o.d.pts
      for (let i = 1; i < p.length; i += STRIDE) if (p[i] + m > y) y = p[i] + m
    }
    return y
  }
  const paintBase = (ctx: CanvasRenderingContext2D, s: number) => {
    const img = baseImg.current
    if (s === 0 && img) ctx.drawImage(img, 0, 0, PAGE_W, (img.naturalHeight / img.naturalWidth) * PAGE_W)
  }
  const wipe = (c: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.restore() }
  const bakeOk = (c: HTMLCanvasElement, s: number) => {
    const b = bake.current
    return b && b.c.width === c.width && b.c.height === c.height && b.start === s && b.n >= s && b.n <= ops.current.length ? b : null
  }
  const redraw = () => {
    const c = canvasRef.current, ctx = ctxOf()
    if (!c || !ctx) return
    wipe(c, ctx)
    const s = startIndex()
    const b = bakeOk(c, s)
    let from = s
    if (b) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(b.c, 0, 0); ctx.restore(); from = b.n }
    else { bake.current = null; paintBase(ctx, s) }
    for (let i = from; i < ops.current.length; i++) renderOp(ctx, ops.current[i])
    ctx.globalAlpha = 1
  }
  // keep older strokes as a bitmap so undo only replays the last few
  const rebake = () => {
    const c = canvasRef.current
    if (!c) return
    const s = startIndex(), n = ops.current.length
    let b = bakeOk(c, s)
    if (n - (b ? b.n : s) < BAKE_EVERY) return
    const target = n - BAKE_KEEP
    let from = b ? b.n : s
    if (!b) {
      const bc = bake.current?.c ?? document.createElement('canvas')
      bc.width = c.width; bc.height = c.height
      b = bake.current = { c: bc, n: s, start: s }
      const bctx = ctxOf(bc)
      if (!bctx) { bake.current = null; return }
      paintBase(bctx, s)
      from = s
    }
    const bctx = ctxOf(b.c)
    if (!bctx) return
    for (let i = from; i < target; i++) renderOp(bctx, ops.current[i])
    b.n = target
  }
  /** export the drawing; on unmount the canvas is passed in, since React has detached the ref by then */
  const flush = (el?: HTMLCanvasElement | null) => {
    clearTimeout(timer.current)
    if (!dirty.current) return
    const c = el ?? canvasRef.current
    if (!c) return
    dirty.current = false
    let png: string | undefined
    if (!isEmpty()) { try { png = c.toDataURL('image/png') } catch { png = undefined } }
    cb.current.onChange(png, extent())
    rebake()
  }
  const changed = (delay = 250) => {
    dirty.current = true
    clearTimeout(timer.current)
    timer.current = window.setTimeout(flush, delay)
    cb.current.onState({ canUndo: ops.current.length > 0, canRedo: redoStack.current.length > 0, empty: isEmpty() })
  }

  useImperativeHandle(ref, () => ({
    undo() { const o = ops.current.pop(); if (o) { redoStack.current.push(o); redraw(); changed() } },
    redo() { const o = redoStack.current.pop(); if (o) { ops.current.push(o); redraw(); changed() } },
    clear() { if (!isEmpty()) { ops.current.push({ t: 'c' }); redoStack.current = []; redraw(); changed() } },
  }))

  // size the backing store; re-export when the sheet grows so the PNG keeps the sheet's aspect
  const sized = useRef(0)
  useLayoutEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const s = drawingScale(height)
    c.width = Math.round(PAGE_W * s); c.height = Math.round(height * s)
    redraw()
    // a stroke in progress was painted bit by bit: paint it again, whole, on the new backing store
    const cur = current.current, ctx = ctxOf()
    if (cur && ctx) {
      if (cur.erase) eraseOp(ctx, cur.erase, 0, false)
      else if (cur.ink) { const r = new StrokeRenderer(cur.ink.d); r.consume(ctx); cur.ink = r }
    }
    if (sized.current && sized.current !== height && !isEmpty()) changed(400)
    sized.current = height
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height])

  // load the initial layer once
  useEffect(() => {
    if (!base) return
    let live = true
    const img = new Image()
    img.onload = () => {
      if (!live) return
      baseImg.current = img
      bake.current = null
      if (!current.current) redraw()
      cb.current.onState({ canUndo: ops.current.length > 0, canRedo: redoStack.current.length > 0, empty: isEmpty() })
      // always report how far the old drawing reaches, so the sheet never crops it
      cb.current.onChange(base, (img.naturalHeight / img.naturalWidth) * PAGE_W - 3)
    }
    img.src = base
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    const c = canvasRef.current
    return () => flush(c)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const point = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * PAGE_W, y: ((e.clientY - r.top) / r.height) * heightRef.current }
  }
  const addSamples = (cur: Live, native: PointerEvent) => {
    const list = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : []
    const evs = list.length ? list : [native]
    const ctx = ctxOf()
    if (cur.erase) {
      const p = cur.erase.pts, from = p.length / 2
      for (const ev of evs) {
        const { x, y } = point(ev)
        if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) >= 0.7) p.push(x, y)
      }
      if (ctx && p.length / 2 > from) eraseOp(ctx, cur.erase, from, false)
      return
    }
    const ink = cur.ink!
    const p = ink.d.pts
    for (const ev of evs) {
      const { x, y } = point(ev)
      const o = p.length - STRIDE
      if (Math.hypot(x - p[o], y - p[o + 1]) < 0.6) continue
      p.push(x, y, ink.d.real ? (ev.pressure > 0 ? ev.pressure : p[o + 2]) : 0.5, Math.max(p[o + 3] + 0.5, ev.timeStamp - cur.t0), tiltOf(ev))
    }
    if (ctx) ink.consume(ctx)
  }
  const down = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!active || current.current || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.preventDefault()
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ignore */ }
    const { x, y } = point(e)
    const { tool: tl, color: col, level: lv } = props.current
    const ctx = ctxOf()
    if (tl === 'eraser') {
      const op: EraseOp = { t: 'e', w: 13 + lv * 7, pts: [x, y] }
      current.current = { id: e.pointerId, t0: e.timeStamp, raw: false, erase: op }
      if (ctx) { eraseOp(ctx, op); }
      return
    }
    const real = e.pointerType === 'pen' && e.pressure > 0 && e.pressure !== 0.5
    let load = 1, dipped = false
    if (tl === 'pen' || tl === 'quill') {
      const w = well.current
      if (w.tool !== tl || w.level < REDIP[tl]) { dipped = true; load = 0.94 + Math.random() * 0.06 } else load = w.level
    }
    const d: StrokeData = { tool: tl, size: lv, color: col, seed: (Math.random() * 4294967296) >>> 0, load, dipped, real, pts: [x, y, real ? e.pressure : 0.5, 0, tiltOf(e.nativeEvent)] }
    const ink = new StrokeRenderer(d)
    current.current = { id: e.pointerId, t0: e.timeStamp, raw: false, ink }
    if (ctx) ink.consume(ctx)
  }
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    const cur = current.current
    if (!cur || cur.id !== e.pointerId) return
    e.preventDefault()
    // pointerrawupdate already delivered these samples, ahead of the frame
    if (!cur.raw) addSamples(cur, e.nativeEvent)
  }
  const up = (e: RPointerEvent<HTMLCanvasElement>) => {
    const cur = current.current
    if (!cur || cur.id !== e.pointerId) return
    current.current = null
    const ctx = ctxOf()
    if (cur.erase) {
      // replay the whole eraser stroke once so its end is closed exactly as a later redraw will
      if (ctx) eraseOp(ctx, cur.erase)
      ops.current.push(cur.erase)
    } else if (cur.ink) {
      if (ctx) cur.ink.end(ctx)
      const d = cur.ink.d
      if (d.tool === 'pen' || d.tool === 'quill') well.current = { tool: d.tool, level: cur.ink.level }
      ops.current.push({ t: 'k', d })
    }
    redoStack.current = []
    changed()
  }

  // unbuffered pointer samples where the browser offers them (lower latency than frame-aligned pointermove)
  useEffect(() => {
    const c = canvasRef.current
    if (!c || !HAS_RAW) return
    const onRaw = (ev: Event) => {
      const cur = current.current, e = ev as PointerEvent
      if (!cur || cur.id !== e.pointerId) return
      cur.raw = true
      addSamples(cur, e)
    }
    c.addEventListener('pointerrawupdate', onRaw)
    return () => c.removeEventListener('pointerrawupdate', onRaw)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={'lc-draw' + (active ? ' is-active' : '') + (active && tool === 'eraser' ? ' is-eraser' : '')}
      style={{ width: PAGE_W, height, mixBlendMode: blend, touchAction: active ? 'none' : 'auto', pointerEvents: active ? 'auto' : 'none' }}
      role="img" aria-label={label} data-tool={tool}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    />
  )
}
