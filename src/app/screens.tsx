import { useEffect, useMemo, useState } from 'react'
import type { Letter, LetterDesign, Place, TransportId, User } from '../types'
import { useT, useLang, setLang } from '../lib/i18n'
import { useNow, now, advance, resetClock, getOffset } from '../lib/clock'
import { useStore, createOwner, addFriend, addLetter, markOpened, viewAs, updateUser, resetAll, uid } from '../lib/store'
import { go } from '../lib/router'
import { fmtDate, fmtDuration, fmtKm } from '../lib/format'
import { JourneyTracker, TransportPicker, PlacePicker, planJourney, estimateJourney, TRANSPORTS } from '../journey'
import { LetterComposer, LetterView, Envelope, clearDraft } from '../composer'
import { seedLetters } from './seed'

const useUsers = () => {
  const s = useStore()
  const byId = useMemo(() => new Map(s.users.map(u => [u.id, u])), [s.users])
  return { ...s, byId, me: s.meId ? byId.get(s.meId) ?? null : null }
}

/* ---------- Onboarding ---------- */
export function Onboarding() {
  const t = useT(); const lang = useLang()
  const [name, setName] = useState(''); const [place, setPlace] = useState<Place | null>(null)
  const ok = name.trim().length > 0 && place
  return (
    <main className="onb">
      <div className="sheet onb-sheet">
        <div className="crest" aria-hidden="true"><Crest /></div>
        <h1 className="brand">Lontano</h1>
        <p className="tagline">{t('app.tagline')}</p>
        <hr className="rule" />
        <h2>{t('app.onb.title')}</h2>
        <p>{t('app.onb.lead')}</p>
        <form onSubmit={e => { e.preventDefault(); if (!ok) return; const me = createOwner({ name: name.trim(), place: place! }); seedLetters(me); go('') }}>
          <label className="field"><span>{t('app.onb.name')}</span>
            <input value={name} onChange={e => setName(e.target.value)} autoComplete="name" maxLength={60} /></label>
          <div className="field"><span>{t('app.onb.city')}</span>
            <PlacePicker value={place} onChange={setPlace} placeholder={t('app.onb.cityPh')} /></div>
          <button className="btn primary" disabled={!ok}>{t('app.onb.go')}</button>
        </form>
        <p className="fine">{t('app.onb.note')}</p>
        <div className="langs">
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
          <button className={lang === 'it' ? 'on' : ''} onClick={() => setLang('it')}>Italiano</button>
        </div>
      </div>
    </main>
  )
}

export function Crest() {
  return (
    <svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="32" cy="32" r="29" /><circle cx="32" cy="32" r="25" strokeDasharray="1.5 3" />
      <rect x="16" y="22" width="32" height="21" rx="1.5" /><path d="M16 23.5 32 35l16-11.5M16 42.5l11.5-10M48 42.5 36.5 32.5" />
      <circle cx="32" cy="36.5" r="3.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

/* ---------- Mailbox ---------- */
type Tab = 'arrived' | 'incoming' | 'sent'
export function Mailbox() {
  const t = useT(); const { letters, me, byId } = useUsers(); const n = useNow(30000)
  const [tab, setTab] = useState<Tab>(() => (sessionStorage.getItem('lontano.tab') as Tab) || 'arrived')
  useEffect(() => { sessionStorage.setItem('lontano.tab', tab) }, [tab])
  if (!me) return null
  const arrived = letters.filter(l => l.toId === me.id && l.arrivesAt <= n).sort((a, b) => b.arrivesAt - a.arrivesAt)
  const incoming = letters.filter(l => l.toId === me.id && l.arrivesAt > n).sort((a, b) => a.arrivesAt - b.arrivesAt)
  const sent = letters.filter(l => l.fromId === me.id).sort((a, b) => b.sentAt - a.sentAt)
  const lists = { arrived, incoming, sent }
  const unread = arrived.filter(l => !l.openedAt).length
  return (
    <main className="page">
      <header className="page-head"><h1>{t('app.box.of', { name: me.name })}</h1><p className="sub">{me.place.name}{me.place.country ? ', ' + me.place.country : ''}</p></header>
      <div className="tabs" role="tablist">
        {(['arrived', 'incoming', 'sent'] as Tab[]).map(k => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {t('app.box.' + k)} <span className="count">{lists[k].length}</span>{k === 'arrived' && unread > 0 && <span className="dot" aria-label={t('app.box.new')} />}
          </button>))}
      </div>
      {lists[tab].length === 0
        ? <div className="empty"><p>{t('app.box.empty' + tab[0].toUpperCase() + tab.slice(1))}</p><button className="btn primary" onClick={() => go('write')}>{t('app.write.who')}</button></div>
        : <ul className="cards">{lists[tab].map(l => <LetterCard key={l.id} letter={l} meId={me.id} from={byId.get(l.fromId)} to={byId.get(l.toId)} n={n} />)}</ul>}
    </main>
  )
}

function LetterCard({ letter: l, meId, from, to, n }: { letter: Letter; meId: string; from?: User; to?: User; n: number }) {
  const t = useT()
  if (!from || !to) return null
  const mine = l.fromId === meId; const arrived = l.arrivesAt <= n
  return (
    <li>
      <a className="card" href={'#/letter/' + l.id}>
        <div className="card-env"><Envelope design={l.design} from={from} to={to} sealed={!l.openedAt} size="sm" /></div>
        <div className="card-body">
          <h3>{mine ? t('app.box.to', { name: to.name }) : t('app.box.from', { name: from.name })}
            {!mine && arrived && !l.openedAt && <span className="badge">{t('app.box.new')}</span>}</h3>
          <p className="route">{from.place.name} → {to.place.name} · {fmtKm(l.journey.totalKm)}</p>
          <p className="status">{arrived
            ? (mine ? t('app.box.deliveredOn', { d: fmtDate(l.arrivesAt) }) + ' · ' + (l.openedAt ? t('app.box.read') : t('app.box.unread'))
                    : l.openedAt ? t('app.box.arrivedOn', { d: fmtDate(l.arrivesAt) }) : t('app.box.sealed'))
            : t('app.box.arrivesIn', { d: fmtDuration(l.arrivesAt - n) })}</p>
        </div>
        {!arrived && <div className="card-map"><JourneyTracker letter={l} from={from} to={to} compact /></div>}
      </a>
    </li>
  )
}

/* ---------- Letter detail ---------- */
export function LetterScreen({ id }: { id: string }) {
  const t = useT(); const { letters, me, byId } = useUsers(); const n = useNow(5000)
  const l = letters.find(x => x.id === id)
  const [showJourney, setShowJourney] = useState(false)
  if (!me) return null
  const from = l && byId.get(l.fromId), to = l && byId.get(l.toId)
  if (!l || !from || !to || (l.fromId !== me.id && l.toId !== me.id))
    return <main className="page"><p>{t('app.letter.missing')}</p><a className="btn" href="#/">{t('app.letter.back')}</a></main>
  const mine = l.fromId === me.id; const arrived = l.arrivesAt <= n
  const canRead = mine || !!l.openedAt
  const tracker = <div className="tracker-wrap"><JourneyTracker letter={l} from={from} to={to} /></div>
  return (
    <main className="page wide">
      <a className="backlink" href="#/">← {t('app.letter.back')}</a>
      <header className="page-head">
        <h1>{mine ? t('app.box.to', { name: to.name }) : t('app.box.from', { name: from.name })}</h1>
        <p className="sub">{t('app.letter.sentOn', { d: fmtDate(l.sentAt, true) })} · {from.place.name} → {to.place.name}</p>
      </header>
      {!arrived && <>
        <div className="notice"><div className="notice-env"><Envelope design={l.design} from={from} to={to} sealed size="sm" /></div>
          <div><strong>{t('app.letter.travelling')}</strong><br />{mine ? t('app.box.arrivesIn', { d: fmtDuration(l.arrivesAt - n) }) : t('app.letter.sealedNote')}</div></div>
        {tracker}
        {mine && <details className="copy"><summary>{t('app.letter.yourCopy')}</summary><LetterView design={l.design} /></details>}
      </>}
      {arrived && !mine && !l.openedAt && (
        <div className="arrival">
          <p className="arrival-lead">{t('app.letter.breakSeal')}</p>
          <Envelope design={l.design} from={from} to={to} side="back" sealed size="lg" onOpen={() => markOpened(l.id, now())}
            postmark={{ place: from.place.name, date: l.sentAt }} />
        </div>)}
      {arrived && canRead && <>
        {mine && <p className="notice slim">{l.openedAt ? t('app.letter.openedOn', { name: to.name, d: fmtDate(l.openedAt, true) }) : t('app.letter.notOpened', { name: to.name })}</p>}
        <div className="row-actions">
          <button className="btn" onClick={() => setShowJourney(v => !v)}>{showJourney ? t('app.letter.showLetter') : t('app.letter.showJourney')}</button>
          {!mine && <button className="btn primary" onClick={() => go('write/' + from.id)}>{t('app.letter.reply')}</button>}
        </div>
        {showJourney ? tracker : <LetterView design={l.design} />}
      </>}
    </main>
  )
}

/* ---------- Write ---------- */
export function Write({ toId }: { toId?: string }) {
  const t = useT(); const { users, me, byId } = useUsers()
  const to = toId ? byId.get(toId) ?? null : null
  const [design, setDesign] = useState<LetterDesign | null>(null)
  const [step, setStep] = useState<'compose' | 'carrier' | 'sent'>('compose')
  const [transport, setTransport] = useState<TransportId | null>(null)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(false)
  const [sent, setSent] = useState<Letter | null>(null)
  if (!me) return null

  if (!to || to.id === me.id) return (
    <main className="page">
      <header className="page-head"><h1>{t('app.write.who')}</h1></header>
      <ul className="people">{users.filter(u => u.id !== me.id).map(u => (
        <li key={u.id}><a className="person" href={'#/write/' + u.id}>
          <span className="initial" aria-hidden="true">{u.name[0]}</span>
          <span><strong>{u.name}</strong><br /><span className="sub">{u.place.name}{u.place.country ? ', ' + u.place.country : ''} · {t('app.write.far', { km: fmtKm(estimateJourney(me.place, u.place, 'pigeon').km) })}</span></span>
        </a></li>))}</ul>
    </main>)

  if (step === 'compose') return (
    <LetterComposer sender={me} recipient={to} initial={design ?? undefined}
      onDone={d => { setDesign(d); setStep('carrier'); window.scrollTo(0, 0) }} onCancel={() => go('')} />)

  if (step === 'sent' && sent) return (
    <main className="page"><div className="sheet sent">
      <div className="sent-env"><Envelope design={sent.design} from={me} to={to} sealed size="md" postmark={{ place: me.place.name, date: sent.sentAt }} /></div>
      <h1>{t('app.write.sentTitle')}</h1>
      <p>{t('app.write.sentLead', { name: to.name, km: fmtKm(sent.journey.totalKm), legs: [...new Set(sent.journey.legs.map(g => t(TRANSPORTS[g.mode].nameKey).toLowerCase()))].join(' + '), d: fmtDate(sent.arrivesAt, true) })}</p>
      <button className="btn primary" onClick={() => go('letter/' + sent.id)}>{t('app.write.track')}</button>
    </div></main>)

  const send = async () => {
    if (!transport || !design) return
    setBusy(true); setErr(false)
    try {
      const journey = await planJourney(me.place, to.place, transport)
      const sentAt = now()
      const letter: Letter = { id: uid(), fromId: me.id, toId: to.id, design, transport, journey, sentAt, arrivesAt: sentAt + journey.totalMs }
      addLetter(letter); clearDraft(me.id, to.id); setSent(letter); setStep('sent'); window.scrollTo(0, 0)
    } catch (e) { console.error(e); setErr(true) } finally { setBusy(false) }
  }
  return (
    <main className="page">
      <header className="page-head"><h1>{t('app.write.how')}</h1><p className="sub">{me.place.name} → {to.place.name}</p></header>
      <p>{t('app.write.howLead')}</p>
      <TransportPicker from={me.place} to={to.place} value={transport} onChange={setTransport} />
      {err && <p className="error" role="alert">{t('app.write.failed')}</p>}
      <div className="row-actions sticky">
        <button className="btn" onClick={() => setStep('compose')} disabled={busy}>← {t('app.write.edit')}</button>
        <button className="btn primary" onClick={send} disabled={!transport || busy}>{busy ? t('app.write.planning') : t('app.write.send')}</button>
      </div>
    </main>)
}

/* ---------- Address book ---------- */
export function Friends() {
  const t = useT(); const { users, me, ownerId } = useUsers()
  const [name, setName] = useState(''); const [place, setPlace] = useState<Place | null>(null)
  if (!me) return null
  return (
    <main className="page">
      <header className="page-head"><h1>{t('app.friends.title')}</h1></header>
      <p>{t('app.friends.lead')}</p>
      <ul className="people">{users.map(u => (
        <li key={u.id} className="person">
          <span className="initial" aria-hidden="true">{u.name[0]}</span>
          <span className="grow"><strong>{u.name}</strong>{u.id === ownerId && <em> ({t('app.friends.you')})</em>}{u.id === me.id && u.id !== ownerId && <em> ({t('app.friends.viewing')})</em>}<br />
            <span className="sub">{u.place.name}{u.place.country ? ', ' + u.place.country : ''}</span></span>
          {u.id !== me.id && <span className="person-actions">
            <button className="btn small" onClick={() => go('write/' + u.id)}>{t('app.friends.writeTo')}</button>
            <button className="btn small" onClick={() => { viewAs(u.id); go('') }}>{u.id === ownerId ? t('app.friends.backToMe') : t('app.friends.viewAs')}</button>
          </span>}
        </li>))}</ul>
      <form className="sheet add" onSubmit={e => { e.preventDefault(); if (!name.trim() || !place) return; addFriend({ name: name.trim(), place }); setName(''); setPlace(null) }}>
        <h2>{t('app.friends.add')}</h2>
        <label className="field"><span>{t('app.onb.name')}</span><input value={name} onChange={e => setName(e.target.value)} maxLength={60} /></label>
        <div className="field"><span>{t('app.onb.city')}</span><PlacePicker value={place} onChange={setPlace} placeholder={t('app.onb.cityPh')} /></div>
        <button className="btn primary" disabled={!name.trim() || !place}>{t('app.friends.addBtn')}</button>
      </form>
    </main>)
}

/* ---------- Post office (settings) ---------- */
export function Office() {
  const t = useT(); const lang = useLang(); const { me } = useUsers(); const n = useNow(1000)
  const [name, setName] = useState(me?.name ?? ''); const [place, setPlace] = useState<Place | null>(me?.place ?? null)
  if (!me) return null
  const H = 3600000
  return (
    <main className="page">
      <header className="page-head"><h1>{t('app.office.title')}</h1></header>
      <section className="sheet"><h2>{t('app.office.lang')}</h2>
        <div className="langs left">
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
          <button className={lang === 'it' ? 'on' : ''} onClick={() => setLang('it')}>Italiano</button>
        </div></section>
      <section className="sheet"><h2>{t('app.office.profile')}</h2>
        <form onSubmit={e => { e.preventDefault(); if (name.trim() && place) updateUser({ ...me, name: name.trim(), place }) }}>
          <label className="field"><span>{t('app.onb.name')}</span><input value={name} onChange={e => setName(e.target.value)} maxLength={60} /></label>
          <div className="field"><span>{t('app.onb.city')}</span><PlacePicker value={place} onChange={setPlace} placeholder={t('app.onb.cityPh')} /></div>
          <button className="btn" disabled={!name.trim() || !place}>{t('app.office.save')}</button>
        </form></section>
      <section className="sheet"><h2>{t('app.office.time')}</h2>
        <p>{t('app.office.timeLead')}</p>
        <p className="clock">{t('app.office.clock', { d: fmtDate(n, true) })} {getOffset() > 0 && <span className="sub">{t('app.office.ahead', { d: fmtDuration(getOffset()) })}</span>}</p>
        <div className="row-actions">
          <button className="btn small" onClick={() => advance(H)}>{t('app.office.h1')}</button>
          <button className="btn small" onClick={() => advance(6 * H)}>{t('app.office.h6')}</button>
          <button className="btn small" onClick={() => advance(24 * H)}>{t('app.office.d1')}</button>
          <button className="btn small" onClick={() => advance(168 * H)}>{t('app.office.w1')}</button>
          <button className="btn small" onClick={resetClock} disabled={getOffset() === 0}>{t('app.office.resetClock')}</button>
        </div></section>
      <section className="sheet"><p className="fine">{t('app.office.install')}</p>
        <button className="btn danger" onClick={() => { if (confirm(t('app.office.resetConfirm'))) resetAll() }}>{t('app.office.reset')}</button></section>
    </main>)
}
