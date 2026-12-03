import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { LetterDesign, User } from '../../types'
import { SealingCeremony } from './SealingCeremony'

/** Lab tool (English only): replays the sealing ceremony on a large stage with the current lab letter. */
export function SealingReplay({ design, sender, recipient }: { design: LetterDesign; sender: User; recipient: User | null }) {
  const [open, setOpen] = useState(false)
  const [auto, setAuto] = useState(true)
  const [run, setRun] = useState(0)
  const [sealed, setSealed] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open])
  const play = () => { setSealed(false); setRun(r => r + 1); setOpen(true) }
  return (
    <>
      <div className="row-actions">
        <button type="button" className="btn primary" onClick={play}>Play the sealing ceremony</button>
        <label className="chip"><input type="checkbox" checked={!auto} onChange={e => setAuto(!e.target.checked)} /> Interactive (off: autoplay)</label>
      </div>
      <p className="fine">Candle, wax and seal in 3D, with the wax colour and emblem chosen on the left. The same ceremony plays at the last step of the Writing desk tab.</p>
      {open && createPortal(
        <div className="seal3d-lab" role="dialog" aria-modal="true" aria-label="The sealing ceremony">
          <div className="seal3d-lab-bar">
            <strong>The sealing ceremony</strong>
            <span>{sealed ? 'onSealed fired' : auto ? 'autoplay' : 'interactive'}</span>
            <label><input type="checkbox" checked={!auto} onChange={e => setAuto(!e.target.checked)} /> Interactive</label>
            <button type="button" className="seal3d-skip is-inline" onClick={play}>Restart</button>
            <button type="button" className="seal3d-skip is-inline" onClick={() => setOpen(false)}>Close</button>
          </div>
          <div className="seal3d-lab-stage">
            <SealingCeremony key={run} design={design} sender={sender} recipient={recipient} autoPlay={auto} onSealed={() => setSealed(true)} />
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
