// The candlelit room behind the composer: a three.js scene, created once per composer mount, paused
// while the tab is hidden or the sealing ceremony runs, disposed on unmount. The HTML sheet stays the
// real one: the scene measures it every frame and seats its camera so the 3D sheet lands under it.
import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useT } from '../../lib/i18n'
import { deskCanvases } from '../desk/textures'
import type { Rect, RoomScene } from './scene'
import './strings'
import './room.css'
import './hall.css'

const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

let webglOk: boolean | undefined
/**
 * Whether the 3D room should be tried: a hardware accelerated WebGL 2 context, and not a weak device
 * that also asks for reduced motion. localStorage 'lontano.room3d' = 'force' | 'off' overrides the
 * check (for testing on odd machines).
 */
export function canUseRoom(): boolean {
  if (typeof document === 'undefined') return false
  let pref: string | null = null
  try { pref = localStorage.getItem('lontano.room3d') } catch { /* private mode */ }
  if (pref === 'off') return false
  if (pref !== 'force' && reducedMotion()) {
    const nav = navigator as Navigator & { deviceMemory?: number }
    if ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4) return false
  }
  if (webglOk === undefined || pref === 'force') {
    try {
      const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: pref !== 'force' })
      webglOk = !!gl
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch { webglOk = false }
  }
  return webglOk
}

export interface RoomProps {
  /** the composer's root: the scene reads the sheet's place from it and writes the light into it */
  rootRef: RefObject<HTMLElement | null>
  lit: boolean
  onLit: (lit: boolean) => void
  paperColor: string
  envelopeColor: string
  waxColor: string
  /** the sealing ceremony has the stage: stop drawing */
  paused: boolean
  /** the camera has (nearly) arrived: the HTML composer may fade in */
  onSeated: () => void
  /** no 3D after all (failed to start, context lost): back to the CSS desk */
  onFail: () => void
}

// what in the composer is the user's, not the room's: a tap there is never a tap on the candle
const INTERACTIVE = 'button, a, input, textarea, select, label, summary, [role="toolbar"], .lc-panel, .lc-foot, .lc-stage, .lc-env, .lc-desk-atts'

export function Room({ rootRef, lit, onLit, paperColor, envelopeColor, waxColor, paused, onSeated, onFail }: RoomProps) {
  const t = useT()
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<RoomScene | null>(null)
  const [intro, setIntro] = useState(true)
  const live = useRef({ lit, onLit, paused, onSeated, onFail, paperColor, envelopeColor, waxColor })
  live.current = { lit, onLit, paused, onSeated, onFail, paperColor, envelopeColor, waxColor }
  const wakeRef = useRef<() => void>(() => {})

  useEffect(() => { sceneRef.current?.setLit(lit) }, [lit])
  useEffect(() => { sceneRef.current?.setPaperColor(paperColor) }, [paperColor])
  useEffect(() => { sceneRef.current?.setEnvelopeColor(envelopeColor) }, [envelopeColor])
  useEffect(() => { sceneRef.current?.setWaxColor(waxColor) }, [waxColor])
  useEffect(() => { if (!paused) wakeRef.current() }, [paused])

  useEffect(() => {
    const host = hostRef.current
    const view = host?.firstElementChild as HTMLElement | null
    const root = rootRef.current
    if (!host || !view || !root) return
    let cancelled = false
    let scene: RoomScene | null = null
    let canvas: HTMLCanvasElement | null = null
    let raf = 0, lastT = 0, frames = 0, cssAt = 0, seatedSaid = false, seatedAt = 0
    let last: Rect | null = null, skipped = 0
    let dpr = Math.min(2, window.devicePixelRatio || 1)
    let slow = 0, cpuMs = 0
    let lastW = 0, lastH = 0
    const still = reducedMotion()
    const lite = Math.min(window.innerWidth, window.innerHeight) < 600

    const seated = () => {
      if (seatedSaid) return
      seatedSaid = true
      seatedAt = performance.now()
      setIntro(false)
      live.current.onSeated()
    }

    // the HTML sheet (or, on the envelope steps, the pad where it lay), in canvas pixels
    let sheetW = 0, sheetH = 0
    const measure = (): Rect | null => {
      if (!canvas) return null
      const c = canvas.getBoundingClientRect()
      const sheet = root.querySelector('.lc-desk-sheet')
      if (sheet) {
        const r = sheet.getBoundingClientRect()
        if (r.width > 0) { sheetW = r.width; sheetH = Math.max(r.height, r.width * 1.2) }
        return { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height }
      }
      const pad = root.querySelector('.dk-pad')
      if (!pad || !sheetW) return null
      const r = pad.getBoundingClientRect()
      const w = Math.min(sheetW, r.width)
      return { x: r.left - c.left + (r.width - w) / 2, y: r.top - c.top, w, h: Math.min(sheetH, w * 1.4) }
    }

    const tick = (now: number) => {
      raf = 0
      if (!scene || cancelled) return
      const raw = lastT ? (now - lastT) / 1000 : 0
      lastT = now
      frames++
      const s = scene
      // once seated, the room only flickers and breathes: every other frame is plenty, unless the
      // sheet moved (the page scrolled): then the desk follows it on this very frame, without a glide
      const r = measure()
      const moved = !!r && !!last && (r.x !== last.x || r.y !== last.y)
      const resized = !!r && (!last || r.w !== last.w || r.h !== last.h)
      if (r) last = r
      skipped += raw
      if (s.phase !== 'live' || moved || resized || frames % 2 === 0) {
        if (r) s.setTarget(r, moved && !resized)
        const t0 = performance.now()
        const f = s.frame(Math.min(0.1, skipped))
        skipped = 0
        cpuMs += (performance.now() - t0 - cpuMs) * 0.1
        if (!seatedSaid && (s.phase === 'live' || s.progress > 0.88)) seated()
        if (seatedAt && now - seatedAt > 1100) { s.setPaperShown(false); seatedAt = 0 }
        // the candle on the HTML sheet: cheap CSS variables, at most 15 times a second
        if (now - cssAt > 66 && r) {
          cssAt = now
          const fl = s.flameAt()
          root.style.setProperty('--rm-flame', f.toFixed(3))
          root.style.setProperty('--rm-cx', Math.round(fl.x - r.x) + 'px')
          root.style.setProperty('--rm-cy', Math.round(fl.y - r.y) + 'px')
        }
      }
      if (raw > 0 && s.phase === 'live') {
        slow = raw > 0.04 ? slow + 1 : Math.max(0, slow - 2)
        if (slow > 24 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); s.setPixelRatio(dpr); slow = 0 }
      }
      schedule()
    }
    const schedule = () => { if (!raf && scene && !document.hidden && !cancelled && !live.current.paused) raf = requestAnimationFrame(tick) }
    const wake = () => { lastT = 0; schedule() }
    wakeRef.current = wake

    const resize = () => {
      const r = view.getBoundingClientRect()
      const w = Math.round(r.width), h = Math.round(r.height)
      if (scene && w > 1 && h > 1 && (w !== lastW || h !== lastH)) { lastW = w; lastH = h; scene.resize(w, h, dpr); scene.frame(0); wake() }   // draw at once: a resized canvas is blank until then
    }
    const ro = new ResizeObserver(resize)
    ro.observe(view)
    document.addEventListener('visibilitychange', wake)

    // a tap on the candle (anywhere the composer leaves the room showing) snuffs it or lights it again
    const onPointer = (e: PointerEvent) => {
      if (!scene || !canvas || live.current.paused || scene.phase !== 'live') return
      if (e.target instanceof Element && e.target.closest(INTERACTIVE)) return
      const c = canvas.getBoundingClientRect()
      if (scene.pickCandle(e.clientX - c.left, e.clientY - c.top)) live.current.onLit(!live.current.lit)
    }
    root.addEventListener('pointerdown', onPointer)

    const teardown = () => {
      cancelAnimationFrame(raf); raf = 0
      canvas?.removeEventListener('webglcontextlost', onLost)
      try { scene?.dispose() } catch { /* context already gone */ }
      scene = null
      sceneRef.current = null
      canvas?.remove()
      canvas = null
    }
    const fail = () => { teardown(); if (!cancelled) live.current.onFail() }
    // a lost context (memory pressure, the app in the background) gets one fresh start before the CSS desk takes over
    let retried = false
    const onLost = (e: Event) => {
      e.preventDefault()
      if (retried) { fail(); return }
      retried = true
      teardown()
      window.setTimeout(() => { if (!cancelled) boot() }, 500)
    }
    // never leave the writer in the dark: if the scene is slow to start, show the composer anyway
    const late = window.setTimeout(() => { seated() }, 6000)

    const boot = async () => {
      try {
        const mod = await import('./scene')
        if (cancelled) return
        const tex = deskCanvases()
        canvas = document.createElement('canvas')
        canvas.className = 'rm-canvas'
        canvas.setAttribute('aria-hidden', 'true')
        view.prepend(canvas)
        canvas.addEventListener('webglcontextlost', onLost)
        const r = view.getBoundingClientRect()
        lastW = Math.max(2, Math.round(r.width)); lastH = Math.max(2, Math.round(r.height))
        const l = live.current
        scene = mod.createRoomScene({
          canvas, width: lastW, height: lastH, dpr, lite, wood: tex.wood, hide: tex.leather,
          paperColor: l.paperColor, envelopeColor: l.envelopeColor, waxColor: l.waxColor, lit: l.lit,
        })
        sceneRef.current = scene
        const m = measure()
        if (m) scene.setTarget(m)
        if (still || seatedSaid) scene.intro(0, 0)
        else scene.intro(lite ? 1.3 : 1.9, lite ? 2.2 : 2.9)
        host.classList.add('is-on')
        wake()
      } catch (err) {
        if (import.meta.env.DEV) console.warn('[room] 3D room unavailable, using the CSS desk', err)
        fail()
      }
    }
    boot()

    if (import.meta.env.DEV) {
      (window as unknown as Record<string, unknown>).__room = {
        stats: () => ({ ...scene?.stats(), cpuMs, dpr, phase: scene?.phase, progress: scene?.progress }),
        skip: () => scene?.skip(),
        flame: () => { const c = canvas?.getBoundingClientRect(); const f = scene?.flameAt(); return c && f ? { x: c.left + f.x, y: c.top + f.y } : null },
        // deterministic stills for screenshots: hold the clock and step it by hand
        step: (dt: number) => { cancelAnimationFrame(raf); raf = 0; const m = measure(); if (m) scene?.setTarget(m); return scene?.frame(dt) },
        resume: wake,
      }
    }

    return () => {
      cancelled = true
      clearTimeout(late)
      ro.disconnect()
      document.removeEventListener('visibilitychange', wake)
      root.removeEventListener('pointerdown', onPointer)
      teardown()
      wakeRef.current = () => {}
      if (import.meta.env.DEV) delete (window as unknown as Record<string, unknown>).__room
    }
  }, [rootRef])

  const skip = () => { sceneRef.current?.skip() }

  return (
    <div className={'rm-host' + (paused ? ' is-paused' : '')} ref={hostRef}>
      <div className="rm-view">
        {intro && (
          <button type="button" className="rm-skip" onClick={skip} aria-label={t('composer.room.skip.label')}>
            <span className="rm-skip-hint">{t('composer.room.skip')}</span>
          </button>
        )}
      </div>
      {!intro && !paused && (
        <button type="button" className="lc-visually-hidden" aria-pressed={lit} onClick={() => onLit(!lit)}>
          {t(lit ? 'composer.desk.candle.snuff' : 'composer.desk.candle.light')}
        </button>
      )}
    </div>
  )
}
