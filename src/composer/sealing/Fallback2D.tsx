import { useEffect, useRef, useState } from 'react'
import type { LetterDesign, User } from '../../types'
import { useT } from '../../lib/i18n'
import { EnvelopeArt } from '../envelopes'

interface Props {
  design: LetterDesign
  sender: User
  recipient: User | null
  /** reduced motion: no staged animation, just the closed envelope waiting for its seal */
  still: boolean
  /** play by itself, without waiting for any press (the Lab replay only) */
  auto?: boolean
  /** jump to the sealed envelope right away (skip, or the 3D scene was lost after sealing) */
  finished: boolean
  onDone: () => void
}

const AUTO_STEPS: [number, number][] = [[1000, 1], [2000, 2], [3000, 3], [3900, 4], [5300, 5]]
// stages: 0 letter lying flat, 1 folded, 2 in the envelope, 3 flap closed, 4 seal coming down, 5 sealed
const CAPTION = ['composer.seal3d.letter', 'composer.seal3d.fold', 'composer.seal3d.flap', 'composer.seal3d.press', 'composer.seal3d.stamp', 'composer.seal3d.done']
const AUTO_CAPTION = ['composer.seal3d.fold', 'composer.seal3d.fold', 'composer.seal3d.envelope', 'composer.seal3d.close', 'composer.seal3d.stamp', 'composer.seal3d.done']
const ACTION: Record<number, string> = { 0: 'composer.seal3d.flat.letter', 2: 'composer.seal3d.flat.flap', 3: 'composer.seal3d.flat.press' }

/**
 * The flat sealing sequence, used when WebGL is not available or the visitor prefers reduced motion.
 * Like the 3D ceremony it never acts for the writer: the letter goes in, the flap closes and the seal
 * is pressed only when the matching button is pressed (with reduced motion there is just the last
 * one, "Press the seal"). onDone fires after that press, or after Skip.
 */
export function Fallback2D({ design, sender, recipient, still, auto = false, finished, onDone }: Props) {
  const t = useT()
  const [stage, setStage] = useState(finished ? 5 : still ? 3 : 0)
  // the staged sequence needs room above the envelope for the open flap and the letter
  const [tall] = useState(!still && !finished)
  const done = useRef(onDone)
  done.current = onDone
  const fired = useRef(false)
  const timers = useRef<number[]>([])
  const later = (ms: number, s: number) => { timers.current.push(window.setTimeout(() => setStage(s), ms)) }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    if (finished) { timers.current.forEach(clearTimeout); setStage(5); return }
    if (!auto) return
    if (still) { const id = window.setTimeout(() => setStage(5), 400); return () => clearTimeout(id) }
    const ids = AUTO_STEPS.map(([ms, s]) => window.setTimeout(() => setStage(s), ms))
    return () => ids.forEach(clearTimeout)
  }, [still, finished, auto])
  useEffect(() => {
    if (stage !== 5 || fired.current) return
    const id = window.setTimeout(() => { fired.current = true; done.current() }, 250)
    return () => clearTimeout(id)
  }, [stage])

  const actKey = !auto && !finished ? ACTION[stage] : undefined
  const act = () => {
    if (!actKey) return
    if (stage === 0) { setStage(1); later(900, 2) }
    else if (stage === 2) setStage(3)
    else if (stage === 3) { if (still) setStage(5); else { setStage(4); later(1400, 5) } }
  }
  const busy = !auto && !finished && (stage === 1 || stage === 4)
  return (
    <div className="seal3d-flat" data-stage={stage}>
      <div className="seal3d-flat-glow" aria-hidden="true" />
      <div className="seal3d-flat-env">
        <EnvelopeArt design={design} from={sender} to={recipient} side="back" headroom={tall ? 236 : 0} title={stage === 5 ? t('composer.envelope.back') : undefined}
          flap={stage >= 3 ? 'closed' : 'open'} letter={!tall ? 'hidden' : stage === 0 ? 'flat' : stage === 1 ? 'out' : 'in'} seal={stage >= 4 ? 'pressed' : 'none'} />
      </div>
      <p className="seal3d-caption seal3d-flat-caption" aria-live="polite">{t((auto ? AUTO_CAPTION : CAPTION)[stage])}</p>
      <div className="seal3d-flat-act">
        {(actKey || busy) && (
          <button type="button" className="seal3d-flat-btn" data-action={stage} aria-disabled={busy || undefined} style={busy ? { opacity: 0.35, pointerEvents: 'none', animation: 'none' } : undefined} onClick={act}>
            {t(actKey ?? 'composer.seal3d.flat.press')}
          </button>
        )}
      </div>
    </div>
  )
}
