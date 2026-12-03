// The sealing ceremony as a canonical timeline. `s` is "show time" in seconds: every visual in the
// 3D scene is a pure function of (s, wall clock, press depth), so the sequence can be paused at the
// interactive gates, skipped, replayed or seeked without any simulation state.

export const TL = {
  slipA: 0.35, slipB: 1.75,   // the folded letter slides into the envelope
  flapA: 1.65, flapB: 2.75,   // the flap closes
  stickA: 2.55,               // the wax stick is picked up
  heatA: 3.7, heatB: 6.0,     // gate 1: the tip is held in the flame
  dripA: 7.05, dripB: 9.95,   // gate 2: the stick drips over the flap point
  stampA: 9.85,               // the seal is picked up
  hoverB: 10.95,              // gate 3: the seal hovers, waiting for the press
  plungeB: 11.17,             // seal fully down (then held for a variable time)
  liftB: 12.25,               // seal lifted clear
  coolB: 14.2,                // wax has gone from molten gloss to satin
  pullA: 12.75, pullB: 14.5,  // the camera pulls back
  end: 14.8,
} as const

export const DROPS = 5
export const DROP_FORM = 0.24
export const DROP_FALL = 0.26
export const DROP_PERIOD = (TL.dripB - TL.dripA - 0.28) / DROPS
export const dropStart = (i: number) => TL.dripA + 0.05 + i * DROP_PERIOD
export const dropImpact = (i: number) => dropStart(i) + DROP_FORM + DROP_FALL

/** Seconds of doing nothing at a gate before the ceremony carries on by itself. */
const IDLE_HOLD = 3.2
const IDLE_PRESS = 4
const HOLD_MIN = 0.32   // a tap still leaves the seal down this long
const HOLD_FULL = 1.15  // holding this long gives the deepest impression
const HOLD_MAX = 1.6
const HOLD_AUTO = 0.75

export type Phase = 'envelope' | 'heat' | 'drip' | 'press' | 'cool' | 'done'
export type Gate = 'heat' | 'drip' | 'press' | null

export interface Frame {
  /** show time, 0..TL.end */
  s: number
  /** free running clock for flicker and idle motion */
  wall: number
  /** depth of the impression, 0.5 (a tap) .. 1 (a long firm press) */
  depth: number
  /** seconds the seal has been held down so far */
  hold: number
}

export interface UiState {
  phase: Phase
  /** the gate that is waiting for the user right now, if any */
  waiting: Gate
}

export interface DirectorCallbacks {
  onUi: (ui: UiState) => void
  onProgress: (p: number) => void
  onSealed: () => void
}

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)

function midDrop(s: number) {
  for (let i = 0; i < DROPS; i++) {
    const a = dropStart(i)
    if (s > a + 0.02 && s < a + DROP_FORM + DROP_FALL + 0.06) return true
  }
  return false
}

/** Advances show time, holding it at the three interactive gates until the user (or the idle timer) acts. */
export class Director {
  s = 0
  wall = 0
  depth = 0.85
  hold = 0
  holding = false
  frozen = false
  done = false
  private idle = 0
  private autoGate = false
  private gate: Gate = null
  private pressQueued = false
  private pressed = false
  private released = false
  private ui: UiState = { phase: 'envelope', waiting: null }
  private progress = -1
  auto: boolean
  private cb: DirectorCallbacks

  constructor(auto: boolean, cb: DirectorCallbacks) {
    this.auto = auto
    this.cb = cb
  }

  frame(): Frame { return { s: this.s, wall: this.wall, depth: this.depth, hold: this.hold } }

  /** pointer or key went down */
  press() {
    this.holding = true
    this.idle = 0
    if (this.s >= TL.dripB && !this.pressed) this.pressQueued = true
  }
  release() { this.holding = false }

  restart(auto = this.auto) {
    this.auto = auto
    this.s = 0; this.hold = 0; this.depth = 0.85
    this.idle = 0; this.autoGate = false; this.gate = null
    this.pressQueued = false; this.pressed = false; this.released = false
    this.frozen = false; this.done = false; this.holding = false
    this.emit()
  }

  /** Jump to a point of the show (debugging, skip). Leaves the clock frozen unless `run` is set. */
  seek(s: number, depth = 0.85, run = false) {
    this.s = Math.max(0, Math.min(TL.end, s))
    this.depth = depth
    this.pressed = this.s > TL.hoverB
    this.released = this.s > TL.plungeB
    this.hold = this.released ? HOLD_AUTO : 0
    this.frozen = !run
    this.done = false
    this.emit()
  }

  /** Jump straight to the sealed result. */
  finish() {
    if (this.done) return
    this.seek(TL.end, this.pressed ? this.depth : 0.85, true)
    this.done = true
    this.emit()
    this.cb.onSealed()
  }

  private gateAt(s: number): Gate {
    if (s >= TL.heatA && s < TL.heatB) return 'heat'
    if (s >= TL.dripA && s < TL.dripB) return 'drip'
    if (s >= TL.hoverB && !this.released) return 'press'
    return null
  }

  private driven(dt: number) {
    if (this.auto || this.autoGate) return true
    if (this.holding) { this.idle = 0; return true }
    this.idle += dt
    if (this.idle >= IDLE_HOLD) this.autoGate = true
    return this.autoGate
  }

  step(dt: number) {
    this.wall += dt
    if (this.frozen || this.done) return
    const s = this.s
    const gate = this.gateAt(s)
    if (gate !== this.gate) { this.gate = gate; this.idle = 0; this.autoGate = false }
    let adv = dt
    let waiting: Gate = null
    if (gate === 'heat') {
      if (!this.driven(dt)) { adv = 0; waiting = 'heat' }
    } else if (gate === 'drip') {
      if (!this.driven(dt) && !midDrop(s)) { adv = 0; waiting = 'drip' }
    } else if (gate === 'press') {
      if (!this.pressed) {
        if (this.auto || this.autoGate || this.pressQueued) {
          this.pressed = true; this.hold = 0; this.depth = 0.5
        } else {
          this.idle += dt
          if (this.idle >= IDLE_PRESS) this.autoGate = true
          adv = 0; waiting = 'press'
        }
      } else if (s >= TL.plungeB) {
        this.hold += dt
        this.depth = 0.5 + 0.5 * clamp01(this.hold / HOLD_FULL)
        const byItself = this.auto || this.autoGate
        if ((byItself && this.hold >= HOLD_AUTO) || (!byItself && !this.holding && this.hold >= HOLD_MIN) || this.hold >= HOLD_MAX) this.released = true
        else adv = 0
      }
    }
    let ns = s + adv
    if (!this.pressed && ns > TL.hoverB) ns = TL.hoverB
    if (this.pressed && !this.released && ns > TL.plungeB) ns = TL.plungeB
    this.s = ns
    this.emit(waiting)
    if (ns >= TL.end) {
      this.s = TL.end
      this.done = true
      this.emit()
      this.cb.onSealed()
    }
  }

  private emit(waiting: Gate = null) {
    const s = this.s
    const phase: Phase = this.done || s >= TL.end ? 'done'
      : s < TL.stickA + 0.5 ? 'envelope'
      : s < TL.heatB ? 'heat'
      : s < TL.dripB ? 'drip'
      : !this.released ? 'press'
      : 'cool'
    if (phase !== this.ui.phase || waiting !== this.ui.waiting) {
      this.ui = { phase, waiting }
      this.cb.onUi(this.ui)
    }
    const p = phase === 'heat' ? clamp01((s - TL.heatA) / (TL.heatB - TL.heatA))
      : phase === 'drip' ? clamp01((s - TL.dripA) / (TL.dripB - TL.dripA))
      : phase === 'press' ? (this.pressed ? clamp01(0.08 + this.hold / HOLD_FULL) : 0)
      : phase === 'envelope' ? 0 : 1
    if (Math.abs(p - this.progress) > 0.004) { this.progress = p; this.cb.onProgress(p) }
  }
}
