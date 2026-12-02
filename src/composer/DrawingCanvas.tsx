import { useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import type { PointerEvent as RPointerEvent, Ref } from 'react'
import { PAGE_W, drawingScale } from './geometry'

interface Pt { x: number; y: number; w: number }
type Op = { t: 's'; color: string; erase: boolean; pts: Pt[] } | { t: 'c' }

export interface DrawingHandle { undo(): void; redo(): void; clear(): void }
export interface DrawingState { canUndo: boolean; canRedo: boolean; empty: boolean }

export interface DrawingCanvasProps {
  ref?: Ref<DrawingHandle>
  /** logical sheet height (the width is PAGE_W) */
  height: number
  active: boolean
  tool: 'pen' | 'eraser'
  color: string
  nib: number
  /** existing drawing layer (PNG data URL) to continue from */
  base?: string
  blend: 'multiply' | 'normal'
  label: string
  /** called (debounced) with the exported PNG, or undefined when the layer is empty, and the lowest inked y */
  onChange: (png: string | undefined, extent: number) => void
  onState: (s: DrawingState) => void
}

const mid = (a: Pt, b: Pt) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

function strokeOp(ctx: CanvasRenderingContext2D, op: Extract<Op, { t: 's' }>, from = 0) {
  const p = op.pts
  ctx.globalCompositeOperation = op.erase ? 'destination-out' : 'source-over'
  ctx.strokeStyle = ctx.fillStyle = op.erase ? '#000' : op.color
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  if (p.length === 1) {
    if (from === 0) { ctx.beginPath(); ctx.arc(p[0].x, p[0].y, p[0].w * 0.55, 0, Math.PI * 2); ctx.fill() }
    return
  }
  for (let i = Math.max(1, from); i < p.length; i++) {
    ctx.beginPath()
    if (i === 1) {
      const m = mid(p[0], p[1])
      ctx.moveTo(p[0].x, p[0].y); ctx.lineTo(m.x, m.y)
      ctx.lineWidth = p[0].w
    } else {
      const m1 = mid(p[i - 2], p[i - 1]), m2 = mid(p[i - 1], p[i])
      ctx.moveTo(m1.x, m1.y); ctx.quadraticCurveTo(p[i - 1].x, p[i - 1].y, m2.x, m2.y)
      ctx.lineWidth = p[i - 1].w
    }
    ctx.stroke()
  }
}
function strokeTail(ctx: CanvasRenderingContext2D, op: Extract<Op, { t: 's' }>) {
  const p = op.pts
  if (p.length < 2) return
  const a = p[p.length - 2], b = p[p.length - 1], m = mid(a, b)
  ctx.globalCompositeOperation = op.erase ? 'destination-out' : 'source-over'
  ctx.strokeStyle = op.erase ? '#000' : op.color
  ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(b.x, b.y); ctx.lineWidth = (a.w + b.w) / 2 * 0.9; ctx.stroke()
}

/** Pointer-events drawing layer over the sheet: pressure/velocity sensitive pen, eraser, undo/redo. */
export function DrawingCanvas({ ref, height, active, tool, color, nib, base, blend, label, onChange, onState }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ops = useRef<Op[]>([])
  const redoStack = useRef<Op[]>([])
  const baseImg = useRef<HTMLImageElement | null>(null)
  const current = useRef<{ op: Extract<Op, { t: 's' }>; id: number; lastT: number; real: boolean } | null>(null)
  const timer = useRef(0)
  const dirty = useRef(false)
  const cb = useRef({ onChange, onState })
  cb.current = { onChange, onState }
  const heightRef = useRef(height)
  heightRef.current = height

  const ctxOf = () => {
    const c = canvasRef.current
    if (!c) return null
    const ctx = c.getContext('2d')
    if (!ctx) return null
    const s = c.width / PAGE_W
    ctx.setTransform(s, 0, 0, s, 0, 0)
    return ctx
  }
  const startIndex = () => { for (let i = ops.current.length - 1; i >= 0; i--) if (ops.current[i].t === 'c') return i + 1; return 0 }
  const isEmpty = () => {
    const s = startIndex()
    const hasInk = ops.current.slice(s).some(o => o.t === 's' && !o.erase)
    return !hasInk && !(s === 0 && baseImg.current)
  }
  const extent = () => {
    const s = startIndex()
    let y = 0
    if (s === 0 && baseImg.current) y = (baseImg.current.naturalHeight / baseImg.current.naturalWidth) * PAGE_W - 3
    for (const o of ops.current.slice(s)) if (o.t === 's' && !o.erase) for (const p of o.pts) if (p.y + p.w + 6 > y) y = p.y + p.w + 6
    return y
  }
  const redraw = () => {
    const c = canvasRef.current, ctx = ctxOf()
    if (!c || !ctx) return
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.restore()
    const s = startIndex()
    const img = baseImg.current
    if (s === 0 && img) { ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(img, 0, 0, PAGE_W, (img.naturalHeight / img.naturalWidth) * PAGE_W) }
    for (const o of ops.current.slice(s)) if (o.t === 's') { strokeOp(ctx, o); strokeTail(ctx, o) }
  }
  const flush = () => {
    clearTimeout(timer.current)
    if (!dirty.current) return
    dirty.current = false
    const c = canvasRef.current
    if (!c) return
    let png: string | undefined
    if (!isEmpty()) { try { png = c.toDataURL('image/png') } catch { png = undefined } }
    cb.current.onChange(png, extent())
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
    if (sized.current && sized.current !== height && !isEmpty()) changed(400)
    sized.current = height
  }, [height])

  // load the initial layer once
  useEffect(() => {
    if (!base) return
    let live = true
    const img = new Image()
    img.onload = () => {
      if (!live) return
      baseImg.current = img
      redraw()
      cb.current.onState({ canUndo: ops.current.length > 0, canRedo: redoStack.current.length > 0, empty: isEmpty() })
      const want = (img.naturalHeight / img.naturalWidth) * PAGE_W - 3
      if (want > heightRef.current) cb.current.onChange(base, want)
    }
    img.src = base
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => () => flush(), [])

  const point = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * PAGE_W, y: ((e.clientY - r.top) / r.height) * heightRef.current }
  }
  const down = (e: RPointerEvent<HTMLCanvasElement>) => {
    if (!active || current.current || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.preventDefault()
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ignore */ }
    const erase = tool === 'eraser'
    const real = e.pointerType === 'pen' && e.pressure > 0 && e.pressure !== 0.5
    const { x, y } = point(e)
    const w = erase ? nib * 5 + 6 : real ? nib * (0.3 + 1.5 * e.pressure) : nib * 0.9
    const op: Extract<Op, { t: 's' }> = { t: 's', color, erase, pts: [{ x, y, w }] }
    current.current = { op, id: e.pointerId, lastT: e.timeStamp, real }
    const ctx = ctxOf()
    if (ctx) strokeOp(ctx, op)
  }
  const move = (e: RPointerEvent<HTMLCanvasElement>) => {
    const cur = current.current
    if (!cur || cur.id !== e.pointerId) return
    e.preventDefault()
    const native = e.nativeEvent
    const list = typeof native.getCoalescedEvents === 'function' ? native.getCoalescedEvents() : []
    const evs = list.length ? list : [native]
    const ctx = ctxOf()
    for (const ev of evs) {
      const { x, y } = point(ev)
      const pts = cur.op.pts
      const last = pts[pts.length - 1]
      const d = Math.hypot(x - last.x, y - last.y)
      if (d < 0.7) continue
      let w: number
      if (cur.op.erase) w = last.w
      else if (cur.real && ev.pressure > 0) w = last.w + (nib * (0.3 + 1.5 * ev.pressure) - last.w) * 0.5
      else {
        // no pressure: a fountain pen thins as it moves faster
        const dt = Math.max(1, ev.timeStamp - cur.lastT)
        const v = d / dt
        const target = nib * Math.max(0.42, Math.min(1.3, 1.3 - v * 0.55))
        w = last.w + (target - last.w) * 0.28
      }
      cur.lastT = ev.timeStamp
      pts.push({ x, y, w })
      if (ctx) strokeOp(ctx, cur.op, pts.length - 1)
    }
  }
  const up = (e: RPointerEvent<HTMLCanvasElement>) => {
    const cur = current.current
    if (!cur || cur.id !== e.pointerId) return
    current.current = null
    const ctx = ctxOf()
    if (ctx) strokeTail(ctx, cur.op)
    ops.current.push(cur.op)
    redoStack.current = []
    changed()
  }

  return (
    <canvas
      ref={canvasRef}
      className={'lc-draw' + (active ? ' is-active' : '') + (active && tool === 'eraser' ? ' is-eraser' : '')}
      style={{ width: PAGE_W, height, mixBlendMode: blend, touchAction: active ? 'none' : 'auto', pointerEvents: active ? 'auto' : 'none' }}
      role="img" aria-label={label}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
    />
  )
}
