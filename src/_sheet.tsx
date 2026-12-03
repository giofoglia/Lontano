// TEMPORARY contact sheet. Delete before finishing.
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './composer/strings'
import { STAMPS, Stamp, stampsBySeries } from './composer/stamps'
import { t } from './lib/i18n'

const q = new URLSearchParams(location.search)
const what = q.get('what') ?? 'stamps'
const size = +(q.get('size') ?? 150)
const only = q.get('only')?.split(',')
const flat = q.get('flat') === '1'
const bg = q.get('bg') ?? '#e9dfc8'

function Stamps() {
  return <>{stampsBySeries().map(g => {
    const list = g.stamps.filter(s => !only || only.includes(s.id) || only.includes(s.series))
    if (!list.length) return null
    return <section key={g.series}><h3 style={{ font: '14px monospace', margin: '8px 0 4px' }}>{g.series} ({list.length})</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end' }}>
        {list.map(s => <figure key={s.id} style={{ margin: 0 }}><Stamp id={s.id} width={size} flat={flat} /><figcaption style={{ font: '10px monospace' }}>{s.id} · {t(s.nameKey)}</figcaption></figure>)}
      </div></section>
  })}</>
}

const t0 = performance.now()
createRoot(document.getElementById('root')!).render(
  <div style={{ background: bg, padding: 16, minHeight: '100vh' }} id="sheet" data-n={STAMPS.length}>
    {what === 'stamps' && <Stamps />}
  </div>,
)
requestAnimationFrame(() => requestAnimationFrame(() => { document.title = 'ready ' + Math.round(performance.now() - t0) + 'ms' }))
