// The sealing ceremony as a canonical timeline. `s` is "show time" in seconds: every visual in the
// 3D scene is a pure function of (s, wall clock, press depth), so the sequence can be paused at the
// interactive gates, run backwards a little (wax cooling, the seal lifting again), skipped, replayed
// or seeked without any simulation state.

export const DROPS = 5
export const DROP_FORM = 0.24
export const DROP_FALL = 0.26
/** Show time a landed drop needs to spread before the scene may stand still again. */
export const DROP_SETTLE = 0.22
/** One drop every so often; longer than form + fall + settle, so that drops never overlap. */
export const DROP_PERIOD = 0.74

const SLIP_A = 0.35, SLIP_B = 1.75
const FLAP_A = SLIP_B + 0.05, FLAP_B = FLAP_A + 1.1
const STICK_A = FLAP_B - 0.2
const HEAT_A = STICK_A + 1.15, HEAT_B = HEAT_A + 2.3
const DRIP_A = HEAT_B + 1.05, DRIP_B = DRIP_A + 0.05 + DROPS * DROP_PERIOD + 0.23
const HOVER_B = DRIP_B + 1.0, PLUNGE_B = HOVER_B + 0.22
const LIFT_B = PLUNGE_B + 1.08

export const TL = {
  slipA: SLIP_A, slipB: SLIP_B,       // gate 1 (a tap): the folded letter slides into the envelope
  flapA: FLAP_A, flapB: FLAP_B,       // gate 2 (a tap): the flap closes
  stickA: STICK_A,                    // the wax stick is picked up
  heatA: HEAT_A, heatB: HEAT_B,       // gate 3 (hold): the tip is held in the flame
  dripA: DRIP_A, dripB: DRIP_B,       // gate 4 (hold, or a tap per drop): the stick drips over the flap point
  stampA: DRIP_B - 0.1,               // the seal is picked up
  hoverB: HOVER_B,                    // gate 5 (press and hold): the seal hovers, waiting for the press
  plungeB: PLUNGE_B,                  // seal fully down (then held for as long as the user holds)
  liftB: LIFT_B,                      // seal lifted clear
  coolB: LIFT_B + 1.95,               // wax has gone from molten gloss to satin
  pullA: LIFT_B + 0.5, pullB: LIFT_B + 2.25, // the camera pulls back
  end: LIFT_B + 2.55,
} as const

export const dropStart = (i: number) => TL.dripA + 0.05 + i * DROP_PERIOD
export const dropImpact = (i: number) => dropStart(i) + DROP_FORM + DROP_FALL

/** How fast the tip cools again (show seconds per second) when the wax is taken out of the flame early. */
const COOL_RATE = 0.4
/** The seal comes down (and goes back up) at this fraction of show speed while the user presses. */
const PLUNGE_RATE = 0.5
const HOLD_FULL = 1.15  // holding this long gives the deepest impression
const HOLD_AUTO = 0.75  // autoplay only
const DWELL = 0.14      // the seal stays down this long after the release, then lifts
/** A press made this much show time before a gate opens still counts for it. */
const EARLY = 0.5
/** Seconds of waiting at a gate before the caption becomes a clearer nudge. */
const NUDGE_AFTER = 7

export type Phase = 'letter' | 'flap' | 'heat' | 'drip' | 'press' | 'cool' | 'done'
export type Gate = 'letter' | 'flap' | 'heat' | 'drip' | 'press' | null

const GATE_STARTS: [Exclude<Gate, null>, number][] = [['letter', TL.slipA], ['flap', TL.flapA], ['heat', TL.heatA], ['drip', TL.dripA], ['press', TL.hoverB]]

export interface Frame {
  /** show time, 0..TL.end */
  s: number
  /** free running clock for flicker and idle motion */
  wall: number
  /** depth of the impression, 0.5 (a brief press) .. 1 (a long firm press) */
  depth: number
  /** seconds the seal has been down so far */
  hold: number
}

export interface UiState {
  phase: Phase
  /** the gate that is waiting for the user right now (nothing moves until they act), if any */
  waiting: Gate
  /** the user is holding, and the hold is driving the current gate */
  held: boolean
  /** the gate has been waiting for a while: time for a clearer caption */
  nudge: boolean
  /** drops of wax that have landed so far */
  drops: number
  /** the last press on the seal was too short to leave an impression */
  short: boolean
  /** the seal is down and the impression is as deep as it gets */
  full: boolean
}

export interface DirectorCallbacks {
  onUi: (ui: UiState) => void
  onProgress: (p: number) => void
  onSealed: () => void
}

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)

/** A drop is forming, falling or still spreading at show time s. */
function inDrop(s: number) {
  for (let i = 0; i < DROPS; i++) {
    const a = dropStart(i)
    if (s > a + 0.004 && s < a + DROP_FORM + DROP_FALL + DROP_SETTLE) return true
  }
  return false
}
function dropsStarted(s: number) {
  let n = 0
  for (let i = 0; i < DROPS; i++) if (s > dropStart(i) + 0.004) n++
  return n
}
function dropsLanded(s: number) {
  let n = 0
  for (let i = 0; i < DROPS; i++) if (s >= dropImpact(i)) n++
  return n
}

const UI0: UiState = { phase: 'letter', waiting: null, held: false, nudge: false, drops: 0, short: false, full: false }
export const initialUi = (): UiState => ({ ...UI0 })

/**
 * Advances show time. In interactive mode (auto = false) it never acts for the user: show time stands
 * still at each of the five gates for as long as it takes, and only a press made for that gate moves
 * it on. With auto = true (replays, demos) the whole ceremony plays by itself.
 */
export class Director {
  s = 0
  wall = 0
  depth = 0.85
  hold = 0
  holding = false
  frozen = false
  done = false
  auto: boolean
  private gate: Gate = null
  /** the gate the current (or last) press was made for */
  private pressFor: Gate = null
  /** a tap that has not been used yet, and the gate it was made for */
  private tapFor: Gate = null
  private letterDone = false
  private flapDone = false
  /** drops asked for with single taps */
  private dropsWanted = 0
  private pressed = false
  private letGo = false
  private dwell = 0
  private released = false
  private short = false
  private waited = 0
  private ui: UiState = initialUi()
  private progress = -1
  private cb: DirectorCallbacks

  constructor(auto: boolean, cb: DirectorCallbacks) {
    this.auto = auto
    this.cb = cb
  }

  frame(): Frame { return { s: this.s, wall: this.wall, depth: this.depth, hold: this.hold } }

  /** The gate a press at show time s is meant for: the open one, or the next if it is about to open. */
  private gateFor(s: number): Gate {
    const open = this.gateAt(s)
    if (open) return open
    for (const [g, at] of GATE_STARTS) if (s < at) return at - s <= EARLY ? g : null
    return null
  }

  /** pointer or key went down (callers must not forward key repeats) */
  press() {
    if (this.holding || this.done || this.frozen) return
    this.holding = true
    const g = this.gateFor(this.s)
    this.pressFor = g
    this.tapFor = g
    this.waited = 0
    this.short = false
    if (g === 'drip') this.dropsWanted = Math.min(DROPS, Math.max(this.dropsWanted, dropsStarted(this.s)) + 1)
  }

  /** pointer or key went up (or the hold was lost: blur, cancelled touch) */
  release() {
    if (!this.holding) return
    this.holding = false
    // let go before the die touched down: it lifts again and nothing is pressed
    if (!this.auto && this.gate === 'press' && !this.pressed && this.pressFor === 'press' && this.s > TL.hoverB + 0.004) this.short = true
  }

  restart(auto = this.auto) {
    this.auto = auto
    this.s = 0; this.hold = 0; this.depth = 0.85
    this.gate = null; this.pressFor = null; this.tapFor = null
    this.letterDone = false; this.flapDone = false; this.dropsWanted = 0
    this.pressed = false; this.letGo = false; this.dwell = 0; this.released = false
    this.short = false; this.waited = 0
    this.frozen = false; this.done = false; this.holding = false
    this.emit()
  }

  /** Jump to a point of the show (debugging, skip). Leaves the clock frozen unless `run` is set. */
  seek(s: number, depth = 0.85, run = false) {
    this.s = Math.max(0, Math.min(TL.end, s))
    this.depth = depth
    this.letterDone = this.s > TL.slipA
    this.flapDone = this.s > TL.flapA
    this.dropsWanted = dropsStarted(this.s)
    this.pressed = this.s >= TL.plungeB
    this.released = this.s > TL.plungeB
    this.letGo = this.released
    this.dwell = 0
    this.hold = this.released ? HOLD_AUTO : 0
    this.short = false
    this.holding = false; this.pressFor = null; this.tapFor = null
    this.frozen = !run
    this.done = false
    this.emit()
  }

  /** Jump straight to the sealed result (the Skip button: an explicit choice of the user). */
  finish() {
    if (this.done) return
    this.seek(TL.end, this.pressed ? this.depth : 0.85, true)
    this.done = true
    this.emit()
    this.cb.onSealed()
  }

  private gateAt(s: number): Gate {
    if (!this.letterDone) return s >= TL.slipA ? 'letter' : null
    if (!this.flapDone) return s >= TL.flapA ? 'flap' : null
    if (s >= TL.heatA && s < TL.heatB) return 'heat'
    if (s >= TL.dripA && s < TL.dripB) return 'drip'
    if (s >= TL.hoverB && !this.released) return 'press'
    return null
  }

  /**
   * `dt` is the (capped) frame time that drives the show; `real` is the true time since the last frame,
   * used for what the user feels directly: how long the seal has been held and how long a gate has waited.
   */
  step(dt: number, real = dt) {
    real = Math.min(0.25, Math.max(dt, real))
    this.wall += dt
    if (this.frozen || this.done) return
    const s = this.s
    const auto = this.auto
    const gate = this.gateAt(s)
    if (gate !== this.gate) { this.gate = gate; this.waited = 0 }
    /** the user is holding, with a press that was made for this gate */
    const mine = !auto && gate !== null && this.holding && this.pressFor === gate
    let ns = s + dt
    let waiting: Gate = null

    if (gate === 'letter' || gate === 'flap') {
      if (auto || this.tapFor === gate) {
        this.tapFor = null
        if (gate === 'letter') this.letterDone = true; else this.flapDone = true
      } else { ns = s; waiting = gate }
    } else if (gate === 'heat') {
      if (!auto && !mine) {
        // out of the flame the tip slowly cools again
        ns = Math.max(TL.heatA, s - dt * COOL_RATE)
        waiting = 'heat'
      }
    } else if (gate === 'drip') {
      // a drop that has started always finishes; a new one only starts for a hold or a tap
      const more = dropsStarted(s) < DROPS
      const started = dropsStarted(s)
      if (!auto && more && !mine && started >= this.dropsWanted) {
        if (inDrop(s)) ns = Math.min(ns, dropStart(started)) // finish this drop, but do not start the next
        else { ns = s; waiting = 'drip' }
      }
    } else if (gate === 'press') {
      if (!this.pressed) {
        if (auto || mine) {
          ns = s + dt * (auto ? 1 : PLUNGE_RATE)
          if (ns >= TL.plungeB) { ns = TL.plungeB; this.pressed = true; this.hold = 0; this.depth = 0.5; this.letGo = false; this.dwell = 0 }
        } else {
          // not pressed (or let go too early): the seal goes back up and waits
          ns = Math.max(TL.hoverB, s - dt * PLUNGE_RATE)
          waiting = 'press'
        }
      } else {
        this.hold += real
        ns = s
        if (auto) {
          this.depth = 0.5 + 0.5 * clamp01(this.hold / HOLD_FULL)
          if (this.hold >= HOLD_AUTO) { this.released = true; ns = s + dt }
        } else if (mine && !this.letGo) {
          this.depth = 0.5 + 0.5 * clamp01(this.hold / HOLD_FULL)
        } else {
          this.letGo = true
          this.dwell += real
          if (this.dwell >= DWELL) { this.released = true; ns = s + dt }
        }
      }
    }
    // never run past a gate that has not been passed
    if (!this.letterDone && ns > TL.slipA) ns = TL.slipA
    if (this.letterDone && !this.flapDone && ns > TL.flapA) ns = TL.flapA
    if (!this.pressed && ns > TL.hoverB && s <= TL.hoverB && !(auto || mine)) ns = TL.hoverB
    if (!this.pressed && ns > TL.plungeB) ns = TL.plungeB
    if (this.pressed && !this.released && ns > TL.plungeB) ns = TL.plungeB
    this.s = ns
    if (waiting) this.waited += real; else this.waited = 0
    this.emit(waiting, mine)
    if (ns >= TL.end) {
      this.s = TL.end
      this.done = true
      this.emit()
      this.cb.onSealed()
    }
  }

  private emit(waiting: Gate = null, held = false) {
    const s = this.s
    const phase: Phase = this.done || s >= TL.end ? 'done'
      : s < TL.flapA ? 'letter'
      : s < TL.stickA + 0.5 ? 'flap'
      : s < TL.heatB ? 'heat'
      : s < TL.dripB ? 'drip'
      : !this.released ? 'press'
      : 'cool'
    const nudge = waiting !== null && this.waited >= NUDGE_AFTER
    const drops = dropsLanded(s)
    const short = phase === 'press' && this.short
    const full = phase === 'press' && this.pressed && !this.letGo && this.depth >= 0.999
    const u = this.ui
    if (phase !== u.phase || waiting !== u.waiting || held !== u.held || nudge !== u.nudge || drops !== u.drops || short !== u.short || full !== u.full) {
      this.ui = { phase, waiting, held, nudge, drops, short, full }
      this.cb.onUi(this.ui)
    }
    const p = phase === 'heat' ? clamp01((s - TL.heatA) / (TL.heatB - TL.heatA))
      : phase === 'drip' ? clamp01((s - dropStart(0)) / (dropImpact(DROPS - 1) - dropStart(0)))
      : phase === 'press' ? (this.pressed ? clamp01(0.12 + 0.88 * (this.depth - 0.5) * 2) : 0.12 * clamp01((s - TL.hoverB) / (TL.plungeB - TL.hoverB)))
      : phase === 'letter' || phase === 'flap' ? 0 : 1
    if (Math.abs(p - this.progress) > 0.004) { this.progress = p; this.cb.onProgress(p) }
  }
}
