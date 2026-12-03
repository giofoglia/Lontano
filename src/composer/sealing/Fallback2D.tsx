import { useEffect, useRef, useState } from 'react'
import type { LetterDesign, User } from '../../types'
import { useT } from '../../lib/i18n'
import { EnvelopeArt } from '../envelopes'

interface Props {
  design: LetterDesign
  sender: User
  recipient: User | null
  /** reduced motion: no staged animation, just the sealed envelope */
  still: boolean
  /** jump to the sealed envelope right away (skip, or the 3D scene was lost after sealing) */
  finished: boolean
  onDone: () => void
}

const STEPS: [number, number][] = [[1000, 1], [2000, 2], [3000, 3], [3900, 4], [5300, 5]]
const CAPTION = ['composer.seal3d.fold', 'composer.seal3d.fold', 'composer.seal3d.envelope', 'composer.seal3d.close', 'composer.seal3d.stamp', 'composer.seal3d.done']

/**
 * The flat sealing sequence, used when WebGL is not available or the visitor prefers reduced motion:
 * the envelope artwork folds, closes and takes its seal by candle glow, then calls onDone.
 */
export function Fallback2D({ design, sender, recipient, still, finished, onDone }: Props) {
  const t = useT()
  const [stage, setStage] = useState(still || finished ? 5 : 0)
  // the staged sequence needs room above the envelope for the open flap and the letter
  const [tall] = useState(!still && !finished)
  const done = useRef(onDone)
  done.current = onDone
  const fired = useRef(false)
  useEffect(() => {
    if (still || finished) { setStage(5); return }
    const ids = STEPS.map(([ms, s]) => window.setTimeout(() => setStage(s), ms))
    return () => ids.forEach(clearTimeout)
  }, [still, finished])
  useEffect(() => {
    if (stage !== 5 || fired.current) return
    const id = window.setTimeout(() => { fired.current = true; done.current() }, still ? 500 : 250)
    return () => clearTimeout(id)
  }, [stage, still])
  return (
    <div className="seal3d-flat" data-stage={stage}>
      <div className="seal3d-flat-glow" aria-hidden="true" />
      <div className="seal3d-flat-env">
        <EnvelopeArt design={design} from={sender} to={recipient} side="back" headroom={tall ? 236 : 0} title={stage === 5 ? t('composer.envelope.back') : undefined}
          flap={stage >= 3 ? 'closed' : 'open'} letter={!tall ? 'hidden' : stage === 0 ? 'flat' : stage === 1 ? 'out' : 'in'} seal={stage >= 4 ? 'pressed' : 'none'} />
      </div>
      <p className="seal3d-caption seal3d-flat-caption" aria-live="polite">{t(CAPTION[stage])}</p>
    </div>
  )
}
