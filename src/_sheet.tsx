// TEMPORARY contact sheet. Delete before finishing.
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './composer/strings'
import { STAMPS, Stamp, stampsBySeries } from './composer/stamps'
import { t } from './lib/i18n'
import { KEEPSAKES, KeepsakeArt, keepsakesByGroup } from './composer/keepsakes'
import { SEAL_EMBLEMS, WAX_COLORS, WaxSeal, sealEmblemsByGroup, waxSwatch } from './composer/seals'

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

function Seals() {
  const col = q.get('color')
  return <>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{WAX_COLORS.map(w => <figure key={w.id} style={{ margin: 0, textAlign: 'center' }}><WaxSeal color={w.color} emblem={q.get('emblem') ?? 'initial'} initial="L" uid={'w' + w.id} size={size} cheap={flat} /><figcaption style={{ font: '10px monospace' }}><span style={{ display: 'inline-block', width: 22, height: 10, background: waxSwatch(w) }} /> {w.id}</figcaption></figure>)}
      <WaxSeal color="#3a7a8a" emblem="rose+ribbon" uid="cust" size={size} cheap={flat} /><WaxSeal color="#8c1f1f" emblem="anchor+twine" uid="cust2" size={size} cheap={flat} /></div>
    {sealEmblemsByGroup().map(g => <section key={g.group}><h3 style={{ font: '14px monospace', margin: '8px 0 4px' }}>{g.group} ({g.emblems.length}) of {SEAL_EMBLEMS.length}</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{g.emblems.map((e, i) => <figure key={e.id} style={{ margin: 0, textAlign: 'center' }}><WaxSeal color={col ? '#' + col : WAX_COLORS[(i * 5 + g.group.length) % WAX_COLORS.length].color} emblem={e.id} initial="Margherita" uid={'e' + e.id} size={size} cheap={flat} /><figcaption style={{ font: '10px monospace' }}>{e.id}</figcaption></figure>)}</div></section>)}
  </>
}

function Keeps() {
  return <>{keepsakesByGroup().map(g => <section key={g.group}><h3 style={{ font: '14px monospace', margin: '8px 0 4px' }}>{g.group} ({g.keepsakes.length}) of {KEEPSAKES.length}</h3>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, background: q.get('dark') ? '#3a2a1c' : undefined }}>{g.keepsakes.filter(k => !only || only.includes(k.id)).map(k => <figure key={k.id} style={{ margin: 0, textAlign: 'center' }}><div style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,.3)) drop-shadow(0 4px 5px rgba(0,0,0,.22))' }}><KeepsakeArt id={k.id} width={size} /></div><figcaption style={{ font: '10px monospace' }}>{k.id}</figcaption></figure>)}</div></section>)}</>
}

const t0 = performance.now()
createRoot(document.getElementById('root')!).render(
  <div style={{ background: bg, padding: 16, minHeight: '100vh' }} id="sheet" data-n={STAMPS.length}>
    {what === 'stamps' && <Stamps />}
    {what === 'seals' && <Seals />}
    {what === 'keeps' && <Keeps />}
  </div>,
)
requestAnimationFrame(() => requestAnimationFrame(() => { document.title = 'ready ' + Math.round(performance.now() - t0) + 'ms' }))
