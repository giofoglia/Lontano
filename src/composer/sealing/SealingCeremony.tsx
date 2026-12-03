import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import type { LetterDesign, User } from '../../types'
import { useT } from '../../lib/i18n'
import './strings'
import './sealing.css'
import { DROPS, Director, initialUi } from './timeline'
import type { UiState } from './timeline'
import { Fallback2D } from './Fallback2D'
import type { SealingScene } from './scene'

export interface SealingCeremonyProps {
  design: LetterDesign
  sender: User
  recipient: User | null
  /** fired once the wax has set after the user pressed the seal (also after Skip, an explicit choice) */
  onSealed: () => void
  /** play the whole ceremony without waiting for the user (the Lab replay only; never in the composer) */
  autoPlay?: boolean
}

type Mode = 'loading' | '3d' | '2d'

const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

let webglOk: boolean | undefined
/**
 * True when a hardware accelerated WebGL 2 context can be had. Software rasterisers are sent to the
 * flat fallback, which looks better than a slide show. localStorage 'lontano.seal3d' = 'force' | 'off'
 * overrides the check (for testing on odd machines).
 */
function canUse3d(): boolean {
  let pref: string | null = null
  try { pref = localStorage.getItem('lontano.seal3d') } catch { /* private mode */ }
  if (pref === 'off') return false
  if (webglOk === undefined || pref === 'force') {
    try {
      const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: pref !== 'force' })
      webglOk = !!gl
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch { webglOk = false }
  }
  return webglOk
}

const RING = 2 * Math.PI * 19

/**
 * The sealing ceremony: a candle-lit desk in real-time 3D on which the letter is closed, the wax is
 * melted and dripped, and the seal is pressed. The writer does every gesture (tap, tap, hold, hold,
 * press and hold); nothing ever happens by itself: the scene waits, alive, for as long as it takes.
 * Falls back to a flat sequence (which also waits for its presses) without WebGL or when reduced
 * motion is preferred.
 */
export function SealingCeremony({ design, sender, recipient, onSealed, autoPlay = false }: SealingCeremonyProps) {
  const t = useT()
  const [mode, setMode] = useState<Mode>(() => (reducedMotion() || !canUse3d() ? '2d' : 'loading'))
  const [ui, setUi] = useState<UiState>(initialUi)
  const [sealed, setSealed] = useState(false)
  const [run, setRun] = useState(0)
  const [skipped, setSkipped] = useState(false)
  const hostRef = useRef<HTMLDivElement>(null)
  const actionRef = useRef<HTMLButtonElement>(null)
  const ringRef = useRef<SVGCircleElement>(null)
  const directorRef = useRef<Director | null>(null)
  const sealedCb = useRef(onSealed)
  sealedCb.current = onSealed
  const setup = useRef({ design, sender, autoPlay })
  const [still] = useState(reducedMotion)
  const start3d = useRef(mode !== '2d')

  const announceSealed = useCallback(() => { setSealed(true); sealedCb.current() }, [])

  useEffect(() => { if (directorRef.current) directorRef.current.auto = autoPlay }, [autoPlay])

  useEffect(() => {
    if (!start3d.current) return
    const host = hostRef.current
    if (!host) return
    const { design: d, sender: from, autoPlay: auto } = setup.current
    let cancelled = false
    let scene: SealingScene | null = null
    let raf = 0, lastT = 0, visible = true, lostTimer = 0
    let dpr = Math.min(2, window.devicePixelRatio || 1)
    let slow = 0, frames = 0, cpuMs = 0
    let canvas: HTMLCanvasElement | null = null
    let boots = 0

    const director = new Director(auto, {
      onUi: setUi,
      onProgress: p => { if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING * (1 - p)) },
      onSealed: announceSealed,
    })
    directorRef.current = director

    const tick = (now: number) => {
      raf = 0
      if (!scene || cancelled) return
      const raw = lastT ? (now - lastT) / 1000 : 0
      lastT = now
      director.step(Math.min(0.05, raw), raw)
      frames++
      // once sealed only the flame moves: half rate is plenty
      if (!director.done || frames % 2 === 0) {
        const t0 = performance.now()
        scene.render(director.frame())
        cpuMs += (performance.now() - t0 - cpuMs) * 0.1
      }
      // adaptive resolution: if frames keep coming late, render fewer pixels
      if (!director.frozen && raw > 0) {
        slow = raw > 0.03 ? slow + 1 : Math.max(0, slow - 2)
        if (slow > 24 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); scene.setPixelRatio(dpr); slow = 0 }
      }
      schedule()
    }
    const schedule = () => { if (!raf && scene && visible && !document.hidden && !cancelled) raf = requestAnimationFrame(tick) }
    const wake = () => { lastT = 0; schedule() }

    const io = new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible) wake() })
    io.observe(host)
    const ro = new ResizeObserver(() => {
      const r = host.getBoundingClientRect()
      if (scene && r.width > 0 && r.height > 0) scene.resize(Math.round(r.width), Math.round(r.height), dpr)
    })
    ro.observe(host)
    document.addEventListener('visibilitychange', wake)
    const giveUp = () => { if (!cancelled) setMode('2d') }
    const teardown = () => {
      cancelAnimationFrame(raf); raf = 0
      canvas?.removeEventListener('webglcontextlost', onLost)
      try {
        const left = scene?.dispose()
        if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__sealingDisposed = left
      } catch { /* context already gone */ }
      scene = null
      canvas?.remove()
      canvas = null
    }
    // A lost context takes every GPU object with it. Rather than patching the old scene up, start a
    // new one on a new canvas (the show is a pure function of the director's clock, so nothing is
    // lost); if that keeps failing, finish with the flat sequence.
    const onLost = (e: Event) => {
      e.preventDefault()
      scene?.lost()
      teardown()
      if (boots >= 3) { giveUp(); return }
      lostTimer = window.setTimeout(boot, 500)
    }
    const boot = async () => {
      boots++
      try {
        const [mod, emb] = await Promise.all([import('./scene'), import('./emblem')])
        const lite = Math.min(window.innerWidth, window.innerHeight) < 600
        const emblem = await emb.rasteriseEmblem(d.envelope.sealEmblem, from.name, lite ? 384 : 512)
        try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 800))]) } catch { /* no font loading API */ }
        if (cancelled) return
        // a fresh canvas every time: a context that was lost (or force-lost on unmount) cannot be reused
        canvas = document.createElement('canvas')
        canvas.className = 'seal3d-canvas'
        canvas.setAttribute('aria-hidden', 'true')
        host.prepend(canvas)
        canvas.addEventListener('webglcontextlost', onLost)
        const r = host.getBoundingClientRect()
        scene = mod.createSealingScene({
          canvas, design: d, senderName: from.name, senderPlace: from.place.name, emblem,
          width: Math.max(2, Math.round(r.width)), height: Math.max(2, Math.round(r.height)), dpr, lite,
        })
        scene.render(director.frame())
        setMode('3d')
        if (boots === 1) actionRef.current?.focus({ preventScroll: true })
        wake()
      } catch (err) {
        if (import.meta.env.DEV) console.warn('[sealing] 3D scene unavailable, using the flat sequence', err)
        teardown()
        giveUp()
      }
    }
    boot()

    if (import.meta.env.DEV) {
      // deterministic stills for screenshots: __sealing.seek(seconds, depth)
      (window as unknown as Record<string, unknown>).__sealing = {
        seek: (s: number, depth?: number) => { director.seek(s, depth); director.wall = s * 1.37; scene?.render(director.frame()); return !!scene },
        play: (auto2 = true) => director.restart(auto2),
        stats: () => ({ ...scene?.stats(), cpuMs, frames, s: director.s, done: director.done }),
        director,
      }
    }

    return () => {
      cancelled = true
      clearTimeout(lostTimer)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', wake)
      teardown()
      if (directorRef.current === director) directorRef.current = null
      if (import.meta.env.DEV) delete (window as unknown as Record<string, unknown>).__sealing
    }
  }, [announceSealed])

  // ---- input: one big forgiving target; pointer, touch and keyboard all "hold" the same thing
  const down = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    if (heldPointer.current !== null) return
    heldPointer.current = e.pointerId
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* synthetic pointer */ }
    if (heldKey.current === null) directorRef.current?.press()
  }
  const heldKey = useRef<string | null>(null)
  const heldPointer = useRef<number | null>(null)
  const up = (e: ReactPointerEvent<HTMLButtonElement>) => {
    // a second finger lifting must not end the hold of the first
    if (heldPointer.current !== null && e.pointerId !== heldPointer.current) return
    heldPointer.current = null
    if (heldKey.current === null) directorRef.current?.release()
  }
  const drop = () => { heldKey.current = null; heldPointer.current = null; directorRef.current?.release() }
  const keyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    // a held key repeats: only its first keydown is a press
    if (e.repeat || heldKey.current !== null) return
    heldKey.current = e.key
    directorRef.current?.press()
  }
  const keyUp = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (e.key !== heldKey.current) return
    heldKey.current = null
    if (heldPointer.current === null) directorRef.current?.release()
  }
  // a hold must never outlive the window losing focus (the key or pointer up would be missed)
  useEffect(() => {
    const lose = () => { heldKey.current = null; heldPointer.current = null; directorRef.current?.release() }
    window.addEventListener('blur', lose)
    return () => window.removeEventListener('blur', lose)
  }, [])

  const skip = () => {
    if (mode === '2d') { setSkipped(true); return }
    directorRef.current?.finish()
  }
  const replay = () => {
    if (mode === '2d') { setSkipped(false); setRun(r => r + 1); return }
    directorRef.current?.restart()
    actionRef.current?.focus({ preventScroll: true })
  }

  const phase = ui.phase
  const gated = phase === 'letter' || phase === 'flap' || phase === 'heat' || phase === 'drip' || phase === 'press'
  const interactive = mode === '3d' && !autoPlay && gated
  const waiting = interactive ? ui.waiting : null
  const dropCount = t('composer.seal3d.hint.drops', { n: ui.drops, of: DROPS })
  // what to do right now; empty while the scene is moving on its own between two gestures
  const hintOf = (g: typeof ui.waiting) => g === 'letter' || g === 'flap' ? t('composer.seal3d.hint.tap')
    : g === 'heat' ? t('composer.seal3d.hint.hold')
    : g === 'drip' ? `${t('composer.seal3d.hint.drip')} · ${dropCount}`
    : g === 'press' ? t(ui.short ? 'composer.seal3d.hint.short' : 'composer.seal3d.hint.press') : ''
  const hint = !interactive ? ''
    : waiting ? hintOf(waiting)
    : !ui.held ? ''
    : phase === 'heat' ? t('composer.seal3d.hint.keep')
    : phase === 'drip' ? `${t('composer.seal3d.hint.keep')} · ${dropCount}`
    : phase === 'press' ? t(ui.full ? 'composer.seal3d.hint.release' : 'composer.seal3d.hint.deeper') : ''
  const caption = mode === 'loading' ? t('composer.seal3d.loading')
    : waiting && ui.nudge ? t('composer.seal3d.nudge.' + waiting)
    : t('composer.seal3d.' + (autoPlay && gated ? 'auto.' : '') + phase)
  const showRing = mode === '3d' && gated && !autoPlay

  return (
    <div className="seal3d" ref={hostRef} data-mode={mode} data-phase={phase} data-waiting={waiting ? '' : undefined} data-held={interactive && ui.held ? '' : undefined}
      data-nudge={waiting && ui.nudge ? '' : undefined} data-hint={hint ? '' : undefined} data-sealed={sealed ? '' : undefined}
      role="group" aria-label={t('composer.seal3d.stage')} onContextMenu={sealed ? undefined : e => e.preventDefault()}>
      {mode !== '2d' && <div className="seal3d-vignette" aria-hidden="true" />}
      {mode === '2d' && <Fallback2D key={run} design={design} sender={sender} recipient={recipient} still={still} auto={autoPlay} finished={skipped || (sealed && run === 0 && start3d.current)} onDone={announceSealed} />}
      {mode !== '2d' && (
        <button type="button" ref={actionRef} className="seal3d-action"
          aria-label={interactive ? `${t('composer.seal3d.' + phase)}. ${hintOf(phase)}. ${t('composer.seal3d.hint.keys')}` : caption}
          onPointerDown={down} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onBlur={drop}
          onKeyDown={keyDown} onKeyUp={keyUp} onContextMenu={e => e.preventDefault()} onDragStart={e => e.preventDefault()} />
      )}
      {mode !== '2d' && (
        <div className="seal3d-hud">
          <svg className="seal3d-ring" viewBox="0 0 44 44" aria-hidden="true" data-on={showRing ? '' : undefined}>
            <circle cx="22" cy="22" r="19" className="seal3d-ring-track" />
            <circle cx="22" cy="22" r="19" className="seal3d-ring-fill" ref={ringRef} strokeDasharray={RING} strokeDashoffset={RING} transform="rotate(-90 22 22)" />
            <circle cx="22" cy="22" r="6.5" className="seal3d-ring-dot" />
          </svg>
          <div className="seal3d-words">
            <p className="seal3d-caption" aria-live="polite">{caption}</p>
            <p className="seal3d-hint">{hint}</p>
          </div>
        </div>
      )}
      {!sealed
        ? <button type="button" className="seal3d-skip" onClick={skip}>{t('composer.seal3d.skip')}</button>
        : !still && <button type="button" className="seal3d-skip" onClick={replay}>{t('composer.seal3d.replay')}</button>}
    </div>
  )
}

export default SealingCeremony
