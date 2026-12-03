// TEMPORARY sprite sheet for development. Delete before finishing.
import { createRoot } from 'react-dom/client'
import '../../styles/tokens.css'
import '../journey.css'
import type { TransportId } from '../../types'
import { CourierSprite, type SpriteMotion } from './index'

const ALL: TransportId[] = ['foot', 'horse', 'coach', 'train', 'sail', 'steamer', 'pigeon', 'airmail']
const q = new URLSearchParams(location.search)
const only = q.get('only')?.split(',') as TransportId[] | undefined
const size = Number(q.get('size') ?? 216)
const list = only ?? ALL

function Cell({ mode, motion, flip, night, bg, sz = size }: { mode: TransportId; motion: SpriteMotion; flip?: boolean; night?: boolean; bg?: string; sz?: number }) {
  return (
    <div className="cell" id={`${mode}-${motion}${flip ? '-w' : ''}${night ? '-n' : ''}`}
      style={{ background: bg ?? '#ecdcb9', ['--ljs-accent' as string]: '#8c1f1f', ['--ljs-glow' as string]: night ? 1 : 0, ['--ljs-lamp' as string]: night ? '#ffd678' : undefined, ['--icon-paper' as string]: '#f6ecd4' }}>
      <div style={{ transform: flip ? 'scaleX(-1)' : undefined }}>
        <CourierSprite mode={mode} motion={motion} size={sz} />
      </div>
      {night && <div style={{ position: 'absolute', inset: 0, background: '#2a3a66', mixBlendMode: 'multiply', opacity: .2 }} />}
    </div>
  )
}

function Sheet() {
  return (
    <div style={{ padding: 20, background: '#f1e6cf', color: '#2a1c12', minHeight: '100vh' }}>
      <style>{`.row{display:flex;gap:16px;margin-bottom:16px;align-items:flex-end;flex-wrap:wrap}.cell{position:relative;padding:${Math.round(size * (Number(q.get("pad") ?? 0.14)))}px ${Math.round(size * (Number(q.get("pad") ?? 0.14)))}px ${Math.round(size * 0.08)}px;border:1px solid #bfa77c}.icons{display:flex;gap:10px;align-items:center;background:#f8f0de;padding:8px}`}</style>
      {list.map(m => (
        <div key={m}>
          <div className="row">
            <Cell mode={m} motion="moving" />
            <Cell mode={m} motion="moving" flip bg="#c9d3c8" />
            <Cell mode={m} motion="resting" night />
            <Cell mode={m} motion="still" />
          </div>
          <div className="row">
            <Cell mode={m} motion="moving" sz={72} />
            <Cell mode={m} motion="moving" sz={54} bg="#c9d3c8" />
            <Cell mode={m} motion="resting" sz={72} />
            <div className="icons">
              {[15, 20, 26, 34].map(s => <CourierSprite key={s} mode={m} size={s} />)}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<Sheet />)
