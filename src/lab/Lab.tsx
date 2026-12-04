// The Lab: a sandbox for trying everything without accounts, friends or waiting.
// Nothing here touches the server. Tester tool, English only (the language toggle switches the app parts).
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Journey, Letter, LetterDesign, Place, TransportId, User } from '../types'
import { useNow, now } from '../lib/clock'
import { useLang, setLang, useT } from '../lib/i18n'
import { fmtDate, fmtDuration, fmtKm } from '../lib/format'
import { JourneyTracker, TransportPicker, PlacePicker, planJourney, TRANSPORTS } from '../journey'
import {
  LetterComposer, LetterView, Envelope, defaultDesign, PAPERS, INKS, FONTS, STAMPS, Stamp, ENVELOPE_STYLES,
  SEAL_EMBLEMS, WAX_COLORS, WaxSeal, KEEPSAKES, KeepsakeArt, MAX_ATTACHMENTS,
} from '../composer'
import { stampsBySeries } from '../composer/stamps'
import { SEAL_LETTERS, SEAL_TRIMS, isLetterEmblem, parseSealEmblem, sealEmblemsByGroup, sealLetter, waxSwatch, withSealEmblem, withSealLetter, withSealTrim } from '../composer/seals'
import type { SealTrim } from '../composer/seals'
import { keepsakesByGroup } from '../composer/keepsakes'
import { SealingReplay } from '../composer/sealing/SealingReplay'
import './lab.css'

const PLACES: Record<string, Place> = {
  Rome: { name: 'Rome', country: 'Italy', lon: 12.4964, lat: 41.9028 },
  Florence: { name: 'Florence', country: 'Italy', lon: 11.2558, lat: 43.7696 },
  Palermo: { name: 'Palermo', country: 'Italy', lon: 13.3615, lat: 38.1157 },
  Paris: { name: 'Paris', country: 'France', lon: 2.3522, lat: 48.8566 },
  London: { name: 'London', country: 'United Kingdom', lon: -0.1276, lat: 51.5072 },
  Lisbon: { name: 'Lisbon', country: 'Portugal', lon: -9.1393, lat: 38.7223 },
  'New York': { name: 'New York', country: 'United States', lon: -74.006, lat: 40.7128 },
  'Buenos Aires': { name: 'Buenos Aires', country: 'Argentina', lon: -58.3816, lat: -34.6037 },
  Bombay: { name: 'Mumbai', country: 'India', lon: 72.8777, lat: 19.076 },
  Kyoto: { name: 'Kyoto', country: 'Japan', lon: 135.7681, lat: 35.0116 },
  Sydney: { name: 'Sydney', country: 'Australia', lon: 151.2093, lat: -33.8688 },
}
const SAMPLE = `Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.`

const H = 3600000
const SPEEDS: [string, number][] = [['Paused', 0], ['Real time', 1], ['1 min / s', 60], ['1 hour / s', 3600], ['6 hours / s', 21600], ['1 day / s', 86400]]

type Tab = 'journey' | 'desk' | 'stationery'

export default function Lab() {
  const lang = useLang()
  const [tab, setTab] = useState<Tab>(() => (sessionStorage.getItem('lontano.lab.tab') as Tab) || 'journey')
  useEffect(() => { sessionStorage.setItem('lontano.lab.tab', tab) }, [tab])
  const [from, setFrom] = useState<Place>(PLACES.Rome)
  const [to, setTo] = useState<Place>(PLACES['New York'])
  const me = useMemo<User>(() => ({ id: 'lab-me', name: 'Giulia Bianchi', place: from }), [from])
  const friend = useMemo<User>(() => ({ id: 'lab-friend', name: 'Tomás Ferreira', place: to }), [to])
  const [design, setDesign] = useState<LetterDesign>(() => ({ ...defaultDesign({ id: 'lab-me', name: 'Giulia Bianchi', place: PLACES.Rome }), text: SAMPLE }))

  return (
    <div className="lab">
      <header className="lab-bar">
        <a className="lab-home" href="#/">← Lontano</a>
        <strong>The Lab</strong>
        <span className="lab-note">Sandbox. Nothing here is sent or saved to the post office.</span>
        <span className="langs">
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
          <button className={lang === 'it' ? 'on' : ''} onClick={() => setLang('it')}>IT</button>
        </span>
      </header>
      <div className="tabs lab-tabs" role="tablist">
        {([['journey', 'Journey simulator'], ['desk', 'Writing desk'], ['stationery', 'Stationery and animations']] as [Tab, string][]).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{label}</button>))}
      </div>
      {tab === 'journey' && <JourneyLab me={me} friend={friend} from={from} to={to} setFrom={setFrom} setTo={setTo} design={design} />}
      {tab === 'desk' && <LetterComposer key="lab-desk" sender={me} recipient={friend} initial={design}
        onDone={d => { setDesign(d); setTab('stationery'); window.scrollTo(0, 0) }} onCancel={() => setTab('stationery')} />}
      {tab === 'stationery' && <Stationery me={me} friend={friend} design={design} setDesign={setDesign} />}
    </div>
  )
}

/* ---------- Journey simulator ---------- */
function JourneyLab({ me, friend, from, to, setFrom, setTo, design }: {
  me: User; friend: User; from: Place; to: Place; setFrom: (p: Place) => void; setTo: (p: Place) => void; design: LetterDesign }) {
  const t = useT()
  const [transport, setTransport] = useState<TransportId | null>('steamer')
  const [journey, setJourney] = useState<Journey | null>(null)
  const [planned, setPlanned] = useState<{ from: User; to: User; transport: TransportId } | null>(null)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('')
  const [sentAt, setSentAt] = useState(() => now())
  const [speed, setSpeed] = useState(0)
  const [opened, setOpened] = useState(false); const [envKey, setEnvKey] = useState(0)
  const n = useNow(500)
  const frozen = useRef<number | null>(null)

  const total = journey?.totalMs ?? 1
  // keep "elapsed" steady while paused, and advance it by the chosen speed otherwise
  useEffect(() => {
    if (!journey) return
    if (speed === 1) { frozen.current = null; return }
    let last = now()
    if (speed === 0) frozen.current = now() - sentAt
    const id = setInterval(() => {
      const cur = now(); const dt = cur - last; last = cur
      setSentAt(s => {
        if (speed === 0) return cur - (frozen.current ?? 0)
        const next = s - dt * (speed - 1)
        return cur - next >= total ? cur - total - 1000 : next
      })
    }, 500)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speed, journey])

  const elapsed = Math.max(0, Math.min(total + 1000, n - sentAt))
  const setElapsed = (ms: number) => { const v = Math.max(0, Math.min(total + 1000, ms)); frozen.current = v; setSentAt(now() - v); if (v < total) setOpened(false) }
  const arrived = !!journey && elapsed >= total

  const plan = async () => {
    if (!transport) return
    setBusy(true); setErr(''); setOpened(false)
    try {
      const j = await planJourney(from, to, transport)
      setJourney(j); setPlanned({ from: me, to: friend, transport }); frozen.current = j.totalMs * 0.35; setSentAt(now() - j.totalMs * 0.35); setSpeed(0)
    } catch (e) { setErr(String((e as Error).message).startsWith('journey.') ? t((e as Error).message) : 'The route could not be plotted.'); setJourney(null) }
    finally { setBusy(false) }
  }
  const letter: Letter | null = journey && planned ? {
    id: 'lab-letter', fromId: planned.from.id, toId: planned.to.id, design, transport: planned.transport, journey, sentAt, arrivesAt: sentAt + journey.totalMs,
  } : null

  return (
    <main className="page wide lab-page">
      <section className="sheet">
        <h2>1. Choose a route</h2>
        <div className="lab-route">
          <div className="field"><span>From</span><PlacePicker value={from} onChange={setFrom} /></div>
          <div className="field"><span>To</span><PlacePicker value={to} onChange={setTo} /></div>
        </div>
        <p className="lab-chips"><span className="sub">Quick routes:</span>
          {([['Rome', 'Florence'], ['Rome', 'Palermo'], ['London', 'Paris'], ['Lisbon', 'New York'], ['Rome', 'Buenos Aires'], ['London', 'Bombay'], ['Paris', 'Kyoto'], ['London', 'Sydney']] as [string, string][]).map(([a, b]) => (
            <button key={a + b} className="chip" onClick={() => { setFrom(PLACES[a]); setTo(PLACES[b]) }}>{a} → {b}</button>))}</p>
        <TransportPicker from={from} to={to} value={transport} onChange={setTransport} />
        <div className="row-actions"><button className="btn primary" onClick={plan} disabled={!transport || busy}>{busy ? 'Plotting the route…' : 'Plot the route'}</button></div>
        {err && <p className="error" role="alert">{err}</p>}
      </section>

      {letter && planned && journey && <>
        <section className="sheet lab-time">
          <h2>2. Wind the clock</h2>
          <p className="sub">{planned.from.place.name} → {planned.to.place.name} · {fmtKm(journey.totalKm)} · {fmtDuration(journey.totalMs)} · {journey.legs.length} {journey.legs.length === 1 ? 'leg' : 'legs'} ({[...new Set(journey.legs.map(g => t(TRANSPORTS[g.mode].nameKey)))].join(', ')})</p>
          <input className="lab-scrub" type="range" min={0} max={1000} value={Math.round(Math.min(1, elapsed / total) * 1000)}
            onChange={e => setElapsed(+e.target.value / 1000 * total)} aria-label="Journey progress" />
          <p className="clock">{Math.min(100, elapsed / total * 100).toFixed(1)}% · elapsed {fmtDuration(Math.min(elapsed, total))} · {arrived ? 'arrived' : 'remaining ' + fmtDuration(total - elapsed)}</p>
          <div className="lab-chips">
            {SPEEDS.map(([label, v]) => <button key={label} className={'chip' + (speed === v ? ' on' : '')} onClick={() => setSpeed(v)}>{label}</button>)}
          </div>
          <div className="lab-chips">
            <button className="chip" onClick={() => setElapsed(0)}>Start</button>
            <button className="chip" onClick={() => setElapsed(elapsed - 24 * H)}>−1 day</button>
            <button className="chip" onClick={() => setElapsed(elapsed - H)}>−1 hour</button>
            <button className="chip" onClick={() => setElapsed(elapsed + H)}>+1 hour</button>
            <button className="chip" onClick={() => setElapsed(elapsed + 24 * H)}>+1 day</button>
            <button className="chip" onClick={() => setElapsed(total - 60000)}>1 min before arrival</button>
            <button className="chip" onClick={() => setElapsed(total + 1000)}>Arrive</button>
            {journey.legs.length > 1 && journey.legs.map((g, i) => {
              const start = journey.legs.slice(0, i).reduce((s, x) => s + x.durationMs, 0)
              return <button key={i} className="chip" onClick={() => setElapsed(start + g.durationMs * 0.5)}>Leg {i + 1}: {t(TRANSPORTS[g.mode].nameKey)}</button>
            })}
          </div>
        </section>

        <div className="tracker-wrap"><JourneyTracker letter={letter} from={planned.from} to={planned.to} viewerId={planned.from.id} /></div>

        <section className="sheet">
          <h2>3. Mailbox card and arrival</h2>
          <div className="lab-card">
            <div className="card-env"><Envelope design={design} from={planned.from} to={planned.to} sealed={!opened} size="sm" /></div>
            <div className="card-map"><JourneyTracker letter={letter} from={planned.from} to={planned.to} compact /></div>
            <p className="status">{arrived ? 'Arrived ' + fmtDate(letter.arrivesAt, true) : 'Arrives in ' + fmtDuration(total - elapsed)}</p>
          </div>
          {!arrived && <p className="sub">Wind the clock to the end to test breaking the seal.</p>}
          {arrived && !opened && <div className="arrival">
            <p className="arrival-lead">{t('app.letter.breakSeal')}</p>
            <Envelope key={envKey} design={design} from={planned.from} to={planned.to} side="back" sealed size="lg" onOpen={() => setOpened(true)}
              postmark={{ place: planned.from.place.name, date: letter.sentAt }} />
          </div>}
          {arrived && opened && <>
            <div className="row-actions"><button className="btn" onClick={() => { setOpened(false); setEnvKey(k => k + 1) }}>Seal it again</button></div>
            <LetterView design={design} />
          </>}
        </section>
      </>}
    </main>
  )
}

/* ---------- Stationery bench ---------- */
function Stationery({ me, friend, design, setDesign }: { me: User; friend: User; design: LetterDesign; setDesign: (d: LetterDesign) => void }) {
  const t = useT()
  const [openKey, setOpenKey] = useState(0); const [postKey, setPostKey] = useState(0)
  const [opened, setOpened] = useState(false)
  const env = design.envelope
  const set = (p: Partial<LetterDesign>) => setDesign({ ...design, ...p })
  const setEnv = (p: Partial<LetterDesign['envelope']>) => setDesign({ ...design, envelope: { ...env, ...p } })
  const labLetter = (parseSealEmblem(env.sealEmblem).letter ?? sealLetter('initial', me.name)).slice(0, 1)
  const hasKeepsake = (id: string) => design.attachments.some(a => a.src === id)
  const toggleKeepsake = (id: string, kind: 'flower' | 'keepsake') => set({
    attachments: hasKeepsake(id) ? design.attachments.filter(a => a.src !== id)
      : design.attachments.length >= MAX_ATTACHMENTS ? design.attachments : [...design.attachments, { id: 'lab-' + id, kind, src: id }],
  })
  const Chips = <T extends { id: string }>({ items, value, onPick, label }: { items: T[]; value: string; onPick: (x: T) => void; label: (x: T) => string }) => (
    <div className="lab-chips">{items.map(x => <button key={x.id} className={'chip' + (value === x.id ? ' on' : '')} onClick={() => onPick(x)}>{label(x)}</button>)}</div>)

  return (
    <main className="page wide lab-page">
      <p className="sub">Changes here apply to the lab letter, which is also the one used in the journey simulator and the writing desk. For photos, handwriting and custom paper, use the Writing desk tab.</p>
      <div className="lab-bench">
        <div className="lab-controls">
          <section className="sheet"><h2>Paper <span className="count">{PAPERS.length}</span></h2>
            {[...new Set(PAPERS.map(p => p.family))].map(fam => <div key={fam} className="lab-family"><h3 className="fine">{t('composer.paperfam.' + fam)}</h3>
              <Chips items={PAPERS.filter(p => p.family === fam)} value={design.paperId.split(':')[0]} onPick={p => set({ paperId: p.id === 'monogram' ? 'monogram:' + me.name.slice(0, 1) : p.id })} label={p => t(p.nameKey)} /></div>)}</section>
          <section className="sheet"><h2>Hand <span className="count">{FONTS.length}</span></h2>
            <div className="lab-chips">{FONTS.map(f => <button key={f.id} className={'chip font' + (design.fontId === f.id ? ' on' : '')} style={{ fontFamily: f.family }} onClick={() => set({ fontId: f.id })}>{f.name}</button>)}</div>
            <label className="lab-range">Size {design.fontSize}<input type="range" min={18} max={36} value={design.fontSize} onChange={e => set({ fontSize: +e.target.value })} /></label></section>
          <section className="sheet"><h2>Ink <span className="count">{INKS.length}</span></h2>
            <div className="lab-chips">{INKS.map(i => <button key={i.id} className={'chip' + (design.inkColor === i.color ? ' on' : '')} onClick={() => set({ inkColor: i.color })}><span className="swatch" style={{ background: i.color }} />{t(i.nameKey)}</button>)}
              <label className="chip"><input type="color" value={design.inkColor} onChange={e => set({ inkColor: e.target.value })} /> Custom</label></div></section>
          <section className="sheet"><h2>Envelope <span className="count">{ENVELOPE_STYLES.length}</span></h2>
            {[...new Set(ENVELOPE_STYLES.map(s => s.family))].map(fam => <div key={fam} className="lab-family"><h3 className="fine">{t('composer.paperfam.' + fam)}</h3>
              <div className="lab-chips">{ENVELOPE_STYLES.filter(s => s.family === fam).map(s => <button key={s.id} className={'chip' + (env.styleId === s.id ? ' on' : '')} onClick={() => setEnv({ styleId: s.id, color: s.color })}><span className="swatch" style={{ background: s.color }} />{t(s.nameKey)}</button>)}</div></div>)}
            <div className="lab-chips"><label className="chip"><input type="color" value={env.color} onChange={e => setEnv({ color: e.target.value })} /> Colour</label></div></section>
          <section className="sheet"><h2>Stamp <span className="count">{STAMPS.length}</span></h2>
            {stampsBySeries().map(g => <div key={g.series} className="lab-family"><h3 className="fine">{t(g.nameKey)} ({g.stamps.length})</h3>
              <div className="lab-grid">{g.stamps.map(s => <button key={s.id} className={'tile' + (env.stampId === s.id ? ' on' : '')} style={s.w > 64 ? { gridColumn: 'span 2' } : undefined} onClick={() => setEnv({ stampId: s.id })} title={t(s.nameKey)}><Stamp id={s.id} width={64} /><small>{t(s.nameKey)}</small></button>)}</div></div>)}</section>
          <section className="sheet"><h2>Wax seal <span className="count">{SEAL_EMBLEMS.length} × {WAX_COLORS.length}</span></h2>
            <div className="lab-chips">{WAX_COLORS.map(w => <button key={w.id} className={'chip' + (env.sealColor === w.color ? ' on' : '')} onClick={() => setEnv({ sealColor: w.color })}><span className="swatch" style={{ background: waxSwatch(w) }} />{t(w.nameKey)}</button>)}
              <label className="chip"><input type="color" value={env.sealColor} onChange={e => setEnv({ sealColor: e.target.value })} /> Custom</label></div>
            <div className="lab-chips">{([null, ...SEAL_TRIMS] as (SealTrim | null)[]).map(tr => <button key={tr ?? 'none'} className={'chip' + (parseSealEmblem(env.sealEmblem).trim === tr ? ' on' : '')} onClick={() => setEnv({ sealEmblem: withSealTrim(env.sealEmblem, tr) })}>{t('composer.seal.trim.' + (tr ?? 'none'))}</button>)}</div>
            {isLetterEmblem(parseSealEmblem(env.sealEmblem).emblem) && <div className="lab-chips" role="group" aria-label="Letter on the seal">
              <button className={'chip' + (parseSealEmblem(env.sealEmblem).letter === null ? ' on' : '')} onClick={() => setEnv({ sealEmblem: withSealLetter(env.sealEmblem, null) })}>Sender's initial</button>
              {SEAL_LETTERS.map(l => <button key={l} className={'chip' + (parseSealEmblem(env.sealEmblem).letter === l ? ' on' : '')} onClick={() => setEnv({ sealEmblem: withSealLetter(env.sealEmblem, l) })}>{l}</button>)}</div>}
            {sealEmblemsByGroup().map(g => <div key={g.group} className="lab-family"><h3 className="fine">{t(g.nameKey)} ({g.emblems.length})</h3>
              <div className="lab-grid">{g.emblems.map(s => <button key={s.id} className={'tile' + (parseSealEmblem(env.sealEmblem).emblem === s.id ? ' on' : '')} onClick={() => setEnv({ sealEmblem: withSealEmblem(env.sealEmblem, s.id) })} title={t(s.nameKey)}><WaxSeal color={env.sealColor} emblem={isLetterEmblem(s.id) ? withSealLetter(s.id, labLetter) : s.id} initial={me.name} uid={'lab-' + s.id} size={64} /><small>{t(s.nameKey)}</small></button>)}</div></div>)}</section>
          <section className="sheet"><h2>Keepsakes <span className="count">{KEEPSAKES.length}</span></h2>
            <p className="fine">Tap to slip up to {MAX_ATTACHMENTS} into the letter.</p>
            {keepsakesByGroup().map(g => <div key={g.group} className="lab-family"><h3 className="fine">{t(g.nameKey)} ({g.keepsakes.length})</h3>
              <div className="lab-grid ks-lab-grid">{g.keepsakes.map(k => <button key={k.id} className={'tile' + (hasKeepsake(k.id) ? ' on' : '')} onClick={() => toggleKeepsake(k.id, k.kind)} title={t(k.nameKey)}><KeepsakeArt id={k.id} width={68} /><small>{t(k.nameKey)}</small></button>)}</div></div>)}</section>
        </div>

        <div className="lab-preview">
          <section className="sheet"><h2>Envelope, front and back</h2>
            <div className="lab-envs">
              <Envelope design={design} from={me} to={friend} side="front" sealed size="md" postmark={{ place: me.place.name, date: now() }} />
              <Envelope design={design} from={me} to={friend} side="back" sealed size="md" />
            </div>
            <div className="lab-envs small"><div className="card-env"><Envelope design={design} from={me} to={friend} sealed size="sm" /></div><span className="sub">Mailbox thumbnail</span></div></section>
          <section className="sheet"><h2>Animations</h2>
            <div className="row-actions">
              <button className="btn" onClick={() => { setOpened(false); setOpenKey(k => k + 1) }}>Reset the seal</button>
              <button className="btn" onClick={() => setPostKey(k => k + 1)}>Replay "letter posted"</button>
            </div>
            <p className="sub">Press the wax seal to play the opening.{opened && ' Opened. Reset the seal to replay.'}</p>
            <div className="arrival"><Envelope key={openKey} design={design} from={me} to={friend} side="back" sealed size="lg" onOpen={() => setOpened(true)} /></div>
            {postKey > 0 && <div key={postKey} className="sent-env"><Envelope design={design} from={me} to={friend} sealed size="md" postmark={{ place: me.place.name, date: now() }} /></div>}
            <SealingReplay design={design} sender={me} recipient={friend} /></section>
          <section><h2>The letter</h2><LetterView design={design} /></section>
        </div>
      </div>
    </main>
  )
}
