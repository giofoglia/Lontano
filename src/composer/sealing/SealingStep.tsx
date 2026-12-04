import { useEffect, useRef } from 'react'
import type { LetterDesign, User } from '../../types'
import { useT } from '../../lib/i18n'
import { EnvelopeArt } from '../envelopes'
import { SealingCeremony } from './SealingCeremony'

interface Props {
  design: LetterDesign
  sender: User
  recipient: User | null
  /** the writer pressed "Seal and post": the ceremony takes the stage */
  started: boolean
  onSealed: () => void
}

/**
 * Last step of the composer: first the closed but unsealed envelope, front and back; once the writer
 * presses "Seal and post" (the composer's own button), the sealing ceremony itself.
 */
export function SealingStep({ design, sender, recipient, started, onSealed }: Props) {
  const t = useT()
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!started) return
    const el = wrap.current
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top < 50 || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'start' })
  }, [started])
  if (!started) {
    return (
      <div className="seal3d-start">
        <div className="seal3d-summary">
          <div className="lc-env is-md"><EnvelopeArt design={design} from={sender} to={recipient} side="front" title={t('composer.envelope.front')} /></div>
          <div className="lc-env is-md"><EnvelopeArt design={design} from={sender} to={recipient} side="back" seal="none" title={t('composer.envelope.back')} /></div>
        </div>
      </div>
    )
  }
  return (
    <div className="seal3d-wrap" ref={wrap}>
      <SealingCeremony design={design} sender={sender} recipient={recipient} onSealed={onSealed} />
    </div>
  )
}
