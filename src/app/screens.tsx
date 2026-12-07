import { lazy, Suspense, useEffect, useId, useMemo, useState } from 'react'
import type { LetterDesign, Place, TransportId, User } from '../types'
import { useT, useLang, setLang } from '../lib/i18n'
import { useNow } from '../lib/clock'
import { useStore, signIn, signOut, bootstrap, checkInvite, acceptInvite, sendLetter, markOpened, ensureContent, updateProfile, createInvite, loadInvites, inviteLink } from '../lib/store'
import type { StoredLetter } from '../lib/store'
import { go } from '../lib/router'
import { fmtDate, fmtDateShort, fmtDay, fmtDuration, fmtKm } from '../lib/format'
import { JourneyTracker, TransportPicker, PlacePicker, planJourney, estimateJourney, isTransportAvailable, roughDuration, haversineKm, courierState, nominalArrival, TRANSPORTS } from '../journey'
import { placed, originOf } from '../lib/ends'
import { LetterComposer, LetterView, Envelope } from '../composer'
import { clearDraft } from '../composer/draft'
import { IconMail, IconQuill, IconSeal, IconOpen, IconSent, IconBack, IconFwd, IconMap, IconFlag, IconHome, PlainEnvelope } from './icons'

// three.js stays out of the first download: the rack arrives a moment after the page
const Rack = lazy(() => import('./rack/Rack'))

const useUsers = () => {
  const s = useStore()
  const byId = useMemo(() => new Map(s.users.map(u => [u.id, u])), [s.users])
  return { ...s, byId, me: s.meId ? byId.get(s.meId) ?? null : null }
}

/* ---------- Signing in, setting up, joining ---------- */
const inviteToken = () => new URLSearchParams(location.search).get('invite')
const dropInviteParam = () => history.replaceState(null, '', location.pathname + location.hash)

export function AuthScreen() {
  const t = useT(); const lang = useLang(); const { claimed } = useStore()
  const [token, setToken] = useState(inviteToken)
  const [invite, setInvite] = useState<{ email: string; returning: boolean } | null>(null)
  const [inviteBad, setInviteBad] = useState(false)
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('')
  const [name, setName] = useState(''); const [place, setPlace] = useState<Place | null>(null)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('')
  useEffect(() => {
    if (!token) return
    checkInvite(token).then(setInvite).catch(() => setInviteBad(true))
  }, [token])

  const mode: 'wait' | 'join' | 'setup' | 'login' =
    token && !inviteBad ? (invite ? 'join' : 'wait') : claimed === null ? 'wait' : claimed ? 'login' : 'setup'
  const needsProfile = mode === 'setup' || (mode === 'join' && !invite!.returning)
  const ok = password.length >= (mode === 'login' ? 1 : 8) && (mode === 'join' || /\S+@\S+\.\S+/.test(email)) && (!needsProfile || (name.trim() && place))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!ok || busy) return
    setBusy(true); setErr('')
    try {
      if (mode === 'login') await signIn(email, password)
      else if (mode === 'setup') await bootstrap(email, password, name.trim(), place!)
      else if (mode === 'join') { await acceptInvite(token!, password, name.trim() || undefined, place ?? undefined); dropInviteParam() }
      // stay on the address that was asked for (a letter's link survives signing in)
    } catch (x) {
      const code = (x as Error).message
      setErr(t(code === 'bad_login' ? 'app.auth.badLogin' : code === 'already_claimed' ? 'app.auth.alreadyClaimed' : code === 'invalid_invite' ? 'app.auth.badInvite' : 'app.auth.failed'))
      setBusy(false)
    }
  }
  return (
    <main className="door">
      <div className="door-brand">
        <Stamp />
        <h1 className="brand">Lontano</h1>
        <p className="tagline">{t('app.tagline')}</p>
        <CompassDeco />
      </div>
      <div className="door-side">
        <div className="window">
          {mode === 'wait' ? <p className="fine" aria-live="polite">{t('app.auth.wait')}</p> : <>
            <h2>{t(mode === 'login' ? 'app.auth.loginTitle' : mode === 'setup' ? 'app.auth.setupTitle' : invite!.returning ? 'app.auth.resetTitle' : 'app.onb.title')}</h2>
            {inviteBad && <p className="error" role="alert">{t('app.auth.badInvite')}</p>}
            <p className="window-lead">{t(mode === 'login' ? 'app.auth.loginLead' : mode === 'setup' ? 'app.auth.setupLead' : invite!.returning ? 'app.auth.resetLead' : 'app.onb.lead')}</p>
            <form onSubmit={submit}>
              {mode === 'join'
                ? <label className="field"><span>{t('app.auth.email')}</span><input value={invite!.email} readOnly autoComplete="username" /></label>
                : <label className="field"><span>{t('app.auth.email')}</span>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" inputMode="email" /></label>}
              {needsProfile && <>
                <label className="field"><span>{t('app.onb.name')}</span>
                  <input value={name} onChange={e => setName(e.target.value)} autoComplete="name" maxLength={60} /></label>
                <div className="field"><span>{t('app.onb.city')}</span>
                  <PlacePicker value={place} onChange={setPlace} placeholder={t('app.onb.cityPh')} /></div>
              </>}
              <label className="field"><span>{t(mode === 'login' ? 'app.auth.password' : 'app.auth.newPassword')}</span>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'login' ? undefined : 8} /></label>
              {err && <p className="error" role="alert">{err}</p>}
              <button className="btn primary wide" disabled={!ok || busy}><IconMail />{t(busy ? 'app.auth.busy' : mode === 'login' ? 'app.auth.loginGo' : 'app.onb.go')}</button>
            </form>
            {mode === 'login' && <p className="fine center">{t('app.auth.loginNote')}</p>}
            {inviteBad && <button className="btn small" onClick={() => { dropInviteParam(); setToken(null) }}>{t('app.auth.toLogin')}</button>}
          </>}
        </div>
        <div className="langs door-langs">
          <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button>
          <button className={lang === 'it' ? 'on' : ''} onClick={() => setLang('it')}>Italiano</button>
        </div>
      </div>
    </main>
  )
}

/** The stamp from the app icon, drawn with the app's own fonts. */
export function Stamp({ size = 84 }: { size?: number }) {
  const dots: string[] = []
  for (let x = 172; x <= 852; x += 40) dots.push(`M${x} 150m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0M${x} 874m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0`)
  for (let y = 190; y < 874; y += 40) dots.push(`M172 ${y}m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0M852 ${y}m-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0`)
  return (
    <svg className="stamp" viewBox="0 0 1024 1024" width={size} height={size} aria-hidden="true" focusable="false">
      <rect width="1024" height="1024" fill="var(--green)" />
      <rect x="172" y="150" width="680" height="724" fill="var(--paper-light)" />
      <path d={dots.join('')} fill="var(--green)" />
      <rect x="214" y="192" width="596" height="640" fill="none" stroke="var(--brass)" strokeWidth="6" />
      <rect x="228" y="206" width="568" height="612" fill="none" stroke="var(--brass)" strokeWidth="2" />
      <text x="512" y="300" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="52" letterSpacing="16" fill="var(--green)">LONTANO</text>
      <text x="512" y="660" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontSize="400" fontStyle="italic" fill="var(--green)">L</text>
      <text x="512" y="780" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="44" letterSpacing="10" fill="var(--wax)">SLOW POST</text>
    </svg>)
}

function CompassDeco() {
  const ticks = Array.from({ length: 32 }, () => `M0 -38V-35`)
  return (
    <svg className="door-compass" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false" fill="none" stroke="currentColor">
      <circle r="38" strokeWidth=".9" /><circle r="30" strokeWidth=".4" />
      {ticks.map((d, i) => <path key={i} d={d} strokeWidth=".5" transform={`rotate(${i * 11.25})`} />)}
      <path d="M0 0L-4 -4L0 -34ZM0 0L4 4L0 34ZM0 0L4 -4L34 0ZM0 0L-4 4L-34 0ZM0 0L4 -4L0 -34ZM0 0L-4 4L0 34ZM0 0L4 4L34 0ZM0 0L-4 -4L-34 0Z" fill="currentColor" stroke="none" />
    </svg>)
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
export function Mailbox() {
  const t = useT(); const { letters, users, me, byId } = useUsers(); const n = useNow(30000)
  const slots = useMemo(() => {
    if (!me) return []
    return users.filter(u => u.id !== me.id).sort((a, b) => a.name.localeCompare(b.name)).map(u => {
      const theirs = letters.filter(l => l.fromId === u.id && l.toId === me.id && l.arrivesAt <= n).sort((a, b) => b.arrivesAt - a.arrivesAt)
      return { user: u, letters: theirs, fresh: theirs.filter(l => !l.openedAt).length }
    })
  }, [users, letters, me, n])
  if (!me) return null
  const arrived = letters.filter(l => l.toId === me.id && l.arrivesAt <= n)
  const incoming = letters.filter(l => l.toId === me.id && l.arrivesAt > n)
  // what is coming to you is listed by when it was posted: its arrival is a secret until it is here
  const road = [...incoming.sort((a, b) => b.sentAt - a.sentAt), ...letters.filter(l => l.fromId === me.id && l.arrivesAt > n).sort((a, b) => nominalArrival(a) - nominalArrival(b))]
  const delivered = letters.filter(l => l.fromId === me.id && l.arrivesAt <= n).sort((a, b) => b.arrivesAt - a.arrivesAt)
  const unread = arrived.filter(l => !l.openedAt).length
  const parts = [
    unread === 1 ? t('app.box.waiting1') : unread > 1 ? t('app.box.waitingN', { n: String(unread) }) : '',
    incoming.length === 1 ? t('app.box.coming1') : incoming.length > 1 ? t('app.box.comingN', { n: String(incoming.length) }) : '',
  ].filter(Boolean)
  const summary = parts.length ? parts.join(', ') + '.' : t('app.box.quiet')
  const cards = (list: StoredLetter[]) => <ul className="cards">{list.map(l => <LetterCard key={l.id} letter={l} meId={me.id} from={byId.get(l.fromId)} to={byId.get(l.toId)} n={n} />)}</ul>
  return (
    <main className="box">
      <header className="counter">
        <div className="counter-in">
          <StampDeco />
          <h1>{t('app.box.title')}</h1>
          <p className="counter-sub">{summary}</p>
        </div>
      </header>
      <div className="box-body">
        <section className="rack"><Suspense fallback={<div className="rk" />}><Rack me={me} slots={slots} /></Suspense></section>
        {slots.length === 0 && <div className="empty"><p>{t('app.rack.noFriends')}</p><a className="btn" href="#/friends">{t('app.nav.friends')}</a></div>}
        {road.length > 0 && <section className="box-sec"><h2 className="box-h">{t('app.box.road')}</h2>{cards(road)}</section>}
        {delivered.length > 0 && <section className="box-sec"><h2 className="box-h">{t('app.box.delivered')}</h2>{cards(delivered)}</section>}
      </div>
    </main>
  )
}

/* ---------- One friend's pigeonhole: everything between you ---------- */
export function FriendBox({ id }: { id: string }) {
  const t = useT(); const { letters, me, byId } = useUsers(); const n = useNow(30000)
  const u = byId.get(id)
  if (!me) return null
  if (!u || u.id === me.id) return <main className="box"><div className="box-body"><div className="empty"><p>{t('app.fbox.missing')}</p><a className="btn" href="#/">{t('app.letter.back')}</a></div></div></main>
  // a letter still travelling to you is not shown here: who sent it stays a secret until it arrives
  const between = letters.filter(l => (l.fromId === u.id && l.toId === me.id && l.arrivesAt <= n) || (l.fromId === me.id && l.toId === u.id))
  const inHole = between.filter(l => l.fromId === u.id && l.arrivesAt <= n).sort((a, b) => b.arrivesAt - a.arrivesAt)
  const road = between.filter(l => l.arrivesAt > n).sort((a, b) => nominalArrival(a) - nominalArrival(b))
  const mine = between.filter(l => l.fromId === me.id && l.arrivesAt <= n).sort((a, b) => b.arrivesAt - a.arrivesAt)
  const km = haversineKm([me.place.lon, me.place.lat], [u.place.lon, u.place.lat])
  const cards = (list: StoredLetter[]) => <ul className="cards">{list.map(l => <LetterCard key={l.id} letter={l} meId={me.id} from={byId.get(l.fromId)} to={byId.get(l.toId)} n={n} />)}</ul>
  return (
    <main className="box">
      <header className="counter">
        <div className="counter-in">
          <a className="counter-back" href="#/"><IconBack />{t('app.letter.back')}</a>
          <h1>{u.name}</h1>
          <p className="counter-sub">{u.place.name}{u.place.country ? ', ' + u.place.country : ''} · {fmtKm(km)}. {correspondence(letters, me.id, u, n, t)}</p>
          <a className="btn primary" href={'#/write/' + u.id}><IconQuill />{t('app.fbox.write', { name: u.name.split(' ')[0] })}</a>
        </div>
      </header>
      <div className="box-body">
        {between.length === 0 && <div className="empty"><PlainEnvelope /><p>{t('app.fbox.empty')}</p></div>}
        {inHole.length > 0 && <section className="box-sec"><h2 className="box-h">{t('app.fbox.hole')}</h2>{cards(inHole)}</section>}
        {road.length > 0 && <section className="box-sec"><h2 className="box-h">{t('app.box.road')}</h2>{cards(road)}</section>}
        {mine.length > 0 && <section className="box-sec"><h2 className="box-h">{t('app.fbox.yours', { name: u.name.split(' ')[0] })}</h2>{cards(mine)}</section>}
      </div>
    </main>)
}

/** The post office's date stamp, struck with the town and the day: on the counter, today in your town. */
function StampDeco({ place, date }: { place?: string; date?: number }) {
  const lang = useLang(); const { me } = useUsers(); const id = useId()
  const town = (place ?? me?.place.name ?? '').toUpperCase()
  const day = new Intl.DateTimeFormat(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'short', year: '2-digit' }).format(date ?? Date.now()).replace('.', '').toUpperCase()
  const long = town.length > 13
  return (
    <svg className="counter-deco" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <defs>
        <path id={id + 't'} d="M 15 50 A 35 35 0 0 1 85 50" />
        <path id={id + 'b'} d="M 12 50 A 38 38 0 0 0 88 50" />
      </defs>
      <g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="46" strokeWidth="2" /><circle cx="50" cy="50" r="29" strokeWidth="1.2" />
        <path d="M 23 41 H 77 M 23 59 H 77" strokeWidth="1.2" /></g>
      <g fill="currentColor" fontFamily="IBM Plex Mono, monospace">
        <text fontSize={long ? 8 : 9.5} letterSpacing={long ? 0.6 : 1.6}><textPath href={'#' + id + 't'} startOffset="50%" textAnchor="middle" {...(town.length > 17 ? { textLength: 104, lengthAdjust: 'spacingAndGlyphs' } : {})}>{town}</textPath></text>
        <text fontSize="7.5" letterSpacing="2.4"><textPath href={'#' + id + 'b'} startOffset="50%" textAnchor="middle">LONTANO</textPath></text>
        <text x="50" y="54" textAnchor="middle" fontSize="10.5" letterSpacing=".6">{day}</text>
        <circle cx="12.5" cy="50" r="1.6" /><circle cx="87.5" cy="50" r="1.6" />
      </g>
    </svg>)
}

function LetterCard({ letter: l, meId, from, to, n }: { letter: StoredLetter; meId: string; from?: User; to?: User; n: number }) {
  const t = useT()
  if (!from || !to) return null
  ;[from, to] = placed(l, from, to)
  const mine = l.fromId === meId; const arrived = l.arrivesAt <= n
  // on its way to you: only the town it was posted in. Who wrote it, how it travels and when it comes stay a secret.
  if (!mine && !arrived) return (
    <li>
      <div className="card is-coming">
        <div className="card-env"><PlainEnvelope travelling /></div>
        <div className="card-body">
          <h3>{t('app.box.fromTown', { town: from.place.name })}</h3>
          <p className="route">{from.place.country ?? ''}</p>
          <p className="status"><IconSent /> {t('app.box.toYou')}</p>
        </div>
      </div>
    </li>)
  const opened = !!l.openedAt
  // a letter you have not opened yet stays a surprise: plain white envelope until the seal is broken
  const secret = !mine && !opened
  const Mark = arrived ? (opened || mine ? IconOpen : IconSeal) : null
  const Courier = TRANSPORTS[l.transport]?.icon
  const status = arrived
    ? mine ? t('app.box.deliveredOn', { d: fmtDateShort(l.arrivesAt) }) + ', ' + (opened ? t('app.box.read') : t('app.box.unread')).toLowerCase()
      : opened ? t('app.box.arrivedOn', { d: fmtDateShort(l.arrivesAt) }) + ', ' + t('app.box.read').toLowerCase()
      : t('app.box.arrivedShort', { d: fmtDateShort(l.arrivesAt) }) + ', ' + t('app.box.stillSealed')
    : mine ? t('app.box.expected', { d: fmtDateShort(nominalArrival(l)) }) : t('app.box.onWay')
  // how far the courier has come (it goes quiet in the last stretch, and only the post knows when it turns up)
  const cs = courierState(l, n)
  const modes = [...new Set(l.journey.legs.map(g => g.mode))].map(m => t(TRANSPORTS[m].nameKey).toLowerCase())
  return (
    <li>
      <a className={'card' + (arrived && !mine && !opened ? ' is-new' : '')} href={'#/letter/' + l.id}>
        <div className="card-env">{secret ? <PlainEnvelope travelling={!arrived} /> : <Envelope design={l.design} from={from} to={to} sealed={false} size="sm" />}</div>
        <div className="card-body">
          <h3>{mine ? t('app.box.to', { name: to.name }) : t('app.box.from', { name: from.name })}
            {!mine && arrived && !opened && <span className="badge">{t('app.box.new')}</span>}</h3>
          <p className="route">{from.place.name} · {to.place.name}, {fmtKm(l.journey.totalKm)}</p>
          <p className={'status' + (opened || (mine && arrived) ? ' is-done' : '')}>{Mark ? <Mark /> : Courier ? <Courier size={18} /> : <IconSent />} {status}</p>
        </div>
        {!arrived && <div className="card-journey">
          <div className="card-map"><JourneyTracker letter={l} from={from} to={to} compact /></div>
          <p className="leg"><span>{t('app.box.by', { t: modes.join(', ') })}</span><strong>{cs.hidden ? t('app.box.nearly') : Math.round(cs.fraction * 100) + '%'}</strong></p>
        </div>}
      </a>
    </li>
  )
}

/* ---------- Letter detail ---------- */
export function LetterScreen({ id }: { id: string }) {
  const t = useT(); const { letters, me, byId } = useUsers(); const n = useNow(5000)
  const l = letters.find(x => x.id === id)
  const [showJourney, setShowJourney] = useState(false)
  // opening failed (offline): show why and put the envelope back, sealed, to try again
  const [openFail, setOpenFail] = useState(0)
  const wantContent = !!l && !!me && !l.hasContent && (l.fromId === me.id || l.arrivesAt <= n)
  useEffect(() => { if (wantContent) ensureContent(id) }, [wantContent, id, n])
  // each correspondent where this letter left from and was going to (kept stable: the map listens to them)
  const fromU = l && byId.get(l.fromId), toU = l && byId.get(l.toId), route = l?.journey
  const ends = useMemo(() => (route && fromU && toU ? placed({ journey: route }, fromU, toU) : null), [route, fromU, toU])
  if (!me) return null
  const [from, to] = ends ?? [undefined, undefined]
  if (!l || !from || !to || (l.fromId !== me.id && l.toId !== me.id))
    return <main className="page"><p>{t('app.letter.missing')}</p><a className="btn" href="#/">{t('app.letter.back')}</a></main>
  const mine = l.fromId === me.id; const arrived = l.arrivesAt <= n
  if (!mine && !arrived) return (
    <main className="letter">
      <header className="lhd">
        <a className="lhd-back" href="#/" aria-label={t('app.letter.back')}><IconBack /></a>
        <div className="lhd-ttl"><h1>{t('app.box.fromTown', { town: from.place.name })}</h1><p>{t('app.box.toYou')}</p></div><span />
      </header>
      <div className="lbody"><div className="empty"><PlainEnvelope travelling /><p>{t('app.letter.secret')}</p></div></div>
    </main>)
  const canRead = (mine || !!l.openedAt) && l.hasContent
  const postmark = [
    t('app.letter.pm.posted', { d: fmtDateShort(l.sentAt), place: from.place.name }),
    arrived ? t('app.letter.pm.arrived', { d: fmtDateShort(l.arrivesAt) }) : mine ? t('app.letter.pm.expected', { d: fmtDateShort(nominalArrival(l)) }) : t('app.letter.pm.onWay'),
    l.openedAt ? t('app.letter.pm.opened', { d: fmtDateShort(l.openedAt) }) : '',
  ].filter(Boolean).join(' · ')
  const journey = <>
    <div className="mapcard"><div className="tracker-wrap"><JourneyTracker letter={l} from={from} to={to} viewerId={me.id} /></div></div>
    <Legs letter={l} from={from} to={to} n={n} mine={mine} />
  </>
  const reading = arrived && canRead
  return (
    <main className={'letter' + (reading && !showJourney ? ' is-reading' : '')}>
      <header className="lhd">
        <a className="lhd-back" href="#/" aria-label={t('app.letter.back')}><IconBack /></a>
        <div className="lhd-ttl"><h1>{mine ? t('app.box.to', { name: to.name }) : t('app.box.from', { name: from.name })}</h1><p>{postmark}</p></div>
        {reading
          ? <div className="lhd-acts">
              <button className="btn" onClick={() => setShowJourney(v => !v)}><IconMap />{showJourney ? t('app.letter.showLetter') : t('app.letter.journey')}</button>
              {!mine && <button className="btn primary" onClick={() => go('write/' + from.id)}><IconQuill />{t('app.letter.reply')}</button>}
            </div>
          : <span />}
      </header>
      {!arrived && <div className="lbody">
        {journey}
        {mine && l.hasContent && <details className="copy"><summary>{t('app.letter.yourCopy')}</summary><LetterView design={l.design} /></details>}
      </div>}
      {arrived && !mine && !l.openedAt && !l.hasContent && <p className="notice slim" aria-live="polite">{t('app.letter.arriving')}</p>}
      {arrived && !mine && !l.openedAt && l.hasContent && (
        <div className="stage">
          <p className="stage-lead">{t('app.letter.arrivedLead', { name: from.name })}</p>
          {openFail > 0 && <p className="notice slim" role="alert">{t('app.letter.openFailed')}</p>}
          <Envelope key={openFail} design={l.design} from={from} to={to} side="back" sealed size="lg" onOpen={() => { markOpened(l.id).catch(e => { console.error(e); setOpenFail(f => f + 1) }) }}
            postmark={{ place: from.place.name, date: l.sentAt }} />
        </div>)}
      {reading && (showJourney
        ? <div className="lbody">{journey}</div>
        : <div className="read">
            <div className="read-sheet">
              {mine && <p className="opened">{l.openedAt ? t('app.letter.openedOn', { name: to.name, d: fmtDate(l.openedAt, true) }) : t('app.letter.notOpened', { name: to.name })}</p>}
              <LetterView design={l.design} />
            </div>
            <aside className="read-aside">
              <div className="acard"><h4>{t('app.letter.envelope')}</h4><Envelope design={l.design} from={from} to={to} sealed={false} size="sm" /></div>
              <div className="acard"><h4>{t('app.letter.legs')} · {fmtKm(l.journey.totalKm)}</h4>
                <button type="button" className="card-map" onClick={() => setShowJourney(true)} aria-label={t('app.letter.showJourney')}><JourneyTracker letter={l} from={from} to={to} compact /></button>
                <dl><dt>{t('app.letter.by')}</dt><dd>{[...new Set(l.journey.legs.map(g => g.mode))].map(m => t(TRANSPORTS[m].nameKey).toLowerCase()).join(', ')}</dd>
                  <dt>{t('app.letter.posted')}</dt><dd>{fmtDateShort(l.sentAt)}, {from.place.name}</dd>
                  <dt>{t('app.letter.arrivedLbl')}</dt><dd>{fmtDateShort(l.arrivesAt)}, {to.place.name}</dd>
                  {l.openedAt && <><dt>{t('app.letter.openedLbl')}</dt><dd>{fmtDateShort(l.openedAt)}</dd></>}</dl>
              </div>
            </aside>
          </div>)}
    </main>
  )
}

/** The legs of a journey as a timeline: handed to the post, each carrier, the arrival. */
function Legs({ letter: l, from, to, n, mine }: { letter: StoredLetter; from: User; to: User; n: number; mine: boolean }) {
  const t = useT()
  const total = Math.max(1e-9, l.journey.totalKm)
  // by distance, as far as the courier can be seen: the last stretch stays under way until the letter is in
  const cs = courierState(l, n)
  const frac = cs.arrived ? 1 : Math.min(cs.fraction, 0.999999)
  let acc = 0
  const rows = l.journey.legs.map(g => {
    const start = acc / total; acc += g.distanceKm; const end = acc / total
    const state = frac >= end ? 'done' : frac >= start ? 'now' : 'next'
    const Icon = TRANSPORTS[g.mode].icon
    return { key: start + ':' + g.mode, state, icon: <Icon size={17} />, title: t(TRANSPORTS[g.mode].nameKey) + ' · ' + g.to.name, sub: t('app.letter.about', { km: fmtKm(g.distanceKm), d: fmtDuration(g.durationMs) }) }
  })
  const arrived = cs.arrived
  const label = (s: string) => s === 'done' ? t('app.letter.done') : s === 'now' ? t('app.letter.now') : t('app.letter.next')
  return (
    <section className="legs" aria-label={t('app.letter.legs')}>
      <h4>{t('app.letter.legs')} · {fmtKm(l.journey.totalKm)}</h4>
      <div className="leg is-done"><i><IconHome /></i><div><b>{from.place.name}</b><small>{t('app.letter.handed', { d: fmtDateShort(l.sentAt) })}</small></div><em>{t('app.letter.done')}</em></div>
      {rows.map(r => <div key={r.key} className={'leg is-' + r.state}><i>{r.icon}</i><div><b>{r.title}</b><small>{r.sub}</small></div><em>{label(r.state)}</em></div>)}
      <div className={'leg' + (arrived ? ' is-done' : '')}><i><IconFlag /></i><div><b>{to.place.name}</b><small>{arrived ? t('app.letter.arrivedLeg', { d: fmtDateShort(l.arrivesAt) }) : mine ? t('app.letter.around', { d: fmtDateShort(nominalArrival(l)) }) : t('app.letter.whenPost')}</small></div><em>{arrived ? t('app.letter.done') : ''}</em></div>
    </section>
  )
}

/* ---------- Write ---------- */
function Steps({ n }: { n: number }) {
  const t = useT()
  return <div className="steps" aria-label={t('app.write.step', { n: String(n) })}>{[1, 2, 3, 4].map(i => <i key={i} className={i <= n ? 'on' : ''} />)}</div>
}

/** One line about the correspondence with a friend: who wrote last, what is owed. */
function correspondence(letters: StoredLetter[], meId: string, u: User, n: number, t: ReturnType<typeof useT>) {
  // a letter still on its way to you does not count: it is not known who sent it yet
  const between = letters.filter(l => (l.fromId === meId && l.toId === u.id) || (l.fromId === u.id && l.toId === meId && l.arrivesAt <= n)).sort((a, b) => b.sentAt - a.sentAt)
  const last = between[0]
  if (!last) return t('app.write.ctx.none')
  if (last.fromId === u.id) return t('app.write.ctx.owe', { name: u.name })
  return last.arrivesAt > n ? t('app.write.ctx.yoursTravel') : t('app.write.ctx.yours', { d: fmtDateShort(last.sentAt) })
}

export function Write({ toId }: { toId?: string }) {
  const t = useT(); const { users, me, byId, letters } = useUsers(); const n = useNow(30000)
  const to = toId ? byId.get(toId) ?? null : null
  const [design, setDesign] = useState<LetterDesign | null>(null)
  const [step, setStep] = useState<'compose' | 'carrier' | 'sent'>('compose')
  const [transport, setTransport] = useState<TransportId | null>(null)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(false)
  const [sent, setSent] = useState<StoredLetter | null>(null)
  // where it is posted from: home unless the sender says otherwise (away on a trip, staying with family)
  const [origin, setOrigin] = useState<Place | null>(null)
  if (!me) return null
  const from = origin ?? me.place
  const sender = origin ? { ...me, place: origin } : me

  if (!to || to.id === me.id) return (
    <main className="letter">
      <header className="lhd">
        <a className="lhd-back" href="#/" aria-label={t('app.letter.back')}><IconBack /></a>
        <div className="lhd-ttl"><h1>{t('app.write.whoTitle')}</h1><p>{t('app.write.step', { n: '1' })}</p></div><span />
        <Steps n={1} />
      </header>
      <div className="lbody">
        <ul className="whom">{users.filter(u => u.id !== me.id).map(u => (
          <li key={u.id}><a className="whom-card" href={'#/write/' + u.id}>
            <span className="monogram" aria-hidden="true">{u.name.trim().charAt(0).toUpperCase()}</span>
            <span className="whom-txt"><b>{u.name}</b>
              <small>{u.place.name}{u.place.country ? ', ' + u.place.country : ''} · {fmtKm(estimateJourney(me.place, u.place, 'pigeon').km)}</small>
              <em>{correspondence(letters, me.id, u, n, t)}</em></span>
            <span className="whom-go" aria-hidden="true"><IconFwd /></span>
          </a></li>))}</ul>
        {users.length < 2 && <p className="fine">{t('app.friends.alone')}</p>}
      </div>
    </main>)

  if (step === 'compose') return (
    <LetterComposer sender={sender} recipient={to} initial={design ?? undefined}
      onDone={d => { setDesign(d); setStep('carrier'); window.scrollTo(0, 0) }} onCancel={() => go('')} />)

  if (step === 'sent' && sent) {
    const legs = [...new Set(sent.journey.legs.map(g => t(TRANSPORTS[g.mode].nameKey).toLowerCase()))].join(', ')
    return (
      <main className="letter">
        <header className="lhd"><span /><div className="lhd-ttl"><h1>{t('app.write.postedTitle')}</h1><p>{t('app.write.step', { n: '4' })}</p></div><span /><Steps n={4} /></header>
        <div className="posted">
          <StampDeco place={(originOf(sent.journey) ?? from).name} date={sent.sentAt} />
          <div className="posted-env"><Envelope design={sent.design} from={sender} to={to} sealed size="md" postmark={{ place: (originOf(sent.journey) ?? from).name, date: sent.sentAt }} /></div>
          <h2>{t('app.write.sentTitle')}</h2>
          <p>{t('app.write.sentLead2', { name: to.name, place: to.place.name, km: fmtKm(sent.journey.totalKm), legs })}</p>
          <div className="posted-when"><small>{t('app.write.expected')}</small><b>{t('app.write.around', { d: fmtDay(nominalArrival(sent)) })}</b><small>{t('app.write.note')}</small></div>
          <div className="posted-btns">
            <button className="btn primary" onClick={() => go('letter/' + sent.id)}><IconMap />{t('app.write.track')}</button>
            <a className="btn" href="#/">{t('app.write.toBox')}</a>
          </div>
        </div>
      </main>)
  }

  const send = async () => {
    if (!transport || !design) return
    setBusy(true); setErr(false)
    try {
      const journey = await planJourney(from, to.place, transport)
      const letter = await sendLetter(to.id, transport, journey, design)
      clearDraft(me.id, to.id).catch(() => {})   // only now is the draft safe to throw away
      setSent(letter); setStep('sent'); window.scrollTo(0, 0)
    } catch (e) { console.error(e); setErr(true) } finally { setBusy(false) }
  }
  const est = transport ? estimateJourney(from, to.place, transport) : null
  const home = from.lon === me.place.lon && from.lat === me.place.lat
  const pickOrigin = (p: Place) => {
    const away = p.lon !== me.place.lon || p.lat !== me.place.lat
    setOrigin(away ? p : null)
    // a carrier that cannot make this trip (only the postman's legs within one town) is let go
    if (transport && !isTransportAvailable(p, to.place, transport)) setTransport(null)
  }
  return (
    <main className="letter">
      <header className="lhd">
        <button className="lhd-back" onClick={() => setStep('compose')} disabled={busy} aria-label={t('app.write.edit')}><IconBack /></button>
        <div className="lhd-ttl"><h1>{t('app.write.how')}</h1><p>{from.name} · {to.place.name}, {fmtKm(estimateJourney(from, to.place, 'pigeon').km)}</p></div>
        <div className="lhd-acts">
          <button className="btn" onClick={() => setStep('compose')} disabled={busy}><IconBack />{t('app.write.edit')}</button>
          <button className="btn primary" onClick={send} disabled={!transport || busy}><IconSent />{busy ? t('app.write.planning') : est ? t('app.write.sendIn', { d: roughDuration(est.ms) }) : t('app.write.send')}</button>
        </div>
        <Steps n={3} />
      </header>
      <div className="lbody carrier">
        <section className="origin">
          <div className="field"><span>{t('app.write.from')}</span>
            <PlacePicker value={from} onChange={pickOrigin} placeholder={t('app.onb.cityPh')} /></div>
          <p className="origin-note">{home ? t('app.write.fromHome') : t('app.write.fromAway', { home: me.place.name })}
            {!home && <> <button type="button" className="linkish" onClick={() => pickOrigin(me.place)}>{t('app.write.fromBack', { home: me.place.name })}</button></>}</p>
        </section>
        <TransportPicker from={from} to={to.place} value={transport} onChange={setTransport} />
        {err && <p className="error" role="alert">{t('app.write.failed')}</p>}
      </div>
    </main>)
}

/* ---------- Address book ---------- */
export function Friends() {
  const t = useT(); const { users, me, isAdmin, invites, letters } = useUsers(); const n = useNow(30000)
  const [email, setEmail] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState(false)
  const [copied, setCopied] = useState('')
  useEffect(() => { if (isAdmin) loadInvites() }, [isAdmin])
  if (!me) return null
  const copy = async (token: string) => {
    try { await navigator.clipboard.writeText(inviteLink(token)); setCopied(token); setTimeout(() => setCopied(''), 2000) } catch { /* the link is selectable */ }
  }
  const open = invites.filter(i => !i.usedAt)
  const others = users.filter(u => u.id !== me.id)
  const towns = new Set(others.map(u => u.place.name)).size
  const summary = others.length === 0 ? t('app.friends.alone')
    : others.length === 1 ? t('app.friends.sum1', { town: others[0].place.name })
    : towns === 1 ? t('app.friends.sumSame', { n: String(others.length), town: others[0].place.name })
    : t('app.friends.sumN', { n: String(others.length), towns: String(towns) })
  const invite = isAdmin ? (
    <section className="sheet tele">
      <span className="tele-tag" aria-hidden="true">{t('app.friends.teleTag')}</span>
      <h2>{t('app.friends.invite')}</h2>
      <p className="sheet-lead">{t('app.friends.inviteLead')}</p>
      <form onSubmit={async e => {
        e.preventDefault(); if (busy) return; setBusy(true); setErr(false)
        try { await createInvite(email); setEmail('') } catch { setErr(true) } finally { setBusy(false) }
      }}>
        <label className="field"><span>{t('app.friends.inviteEmail')}</span>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} inputMode="email" autoComplete="off" /></label>
        {err && <p className="error" role="alert">{t('app.auth.failed')}</p>}
        <button className="btn primary wide" disabled={busy || !/\S+@\S+\.\S+/.test(email)}><IconSent />{t('app.friends.inviteBtn')}</button>
      </form>
      {open.length > 0 && <div className="inv">
        <span className="k">{t('app.friends.pending')}</span>
        <ul className="invites">{open.map(i => (
          <li key={i.token}>
            <span className="inv-txt"><b>{i.email}</b>
              <input readOnly value={inviteLink(i.token)} onFocus={e => e.target.select()} aria-label={t('app.friends.link')} />
              <small>{fmtDateShort(i.createdAt)}</small></span>
            <button className="btn small" onClick={() => copy(i.token)}>{t(copied === i.token ? 'app.friends.copied' : 'app.friends.copy')}</button>
          </li>))}</ul>
      </div>}
    </section>
  ) : <p className="fine center">{t('app.friends.askPostmaster')}</p>
  return (
    <main className="box">
      <header className="counter">
        <div className="counter-in">
          <StampDeco />
          <h1>{t('app.friends.title')}</h1>
          <p className="counter-sub">{summary}</p>
        </div>
      </header>
      <div className="box-body split">
        <div className="split-main">
          <p className="me-line"><span className="monogram sm" aria-hidden="true">{me.name[0]}</span>
            <span><b>{me.name}</b> ({t('app.friends.you')}) · {me.place.name}{me.place.country ? ', ' + me.place.country : ''}</span></p>
          <ul className="whom">{others.map(u => {
            const km = haversineKm([me.place.lon, me.place.lat], [u.place.lon, u.place.lat])
            return (
              <li key={u.id} className="whom-card">
                <span className="monogram" aria-hidden="true">{u.name[0]}</span>
                <span className="whom-txt"><b>{u.name}</b>
                  <small>{u.place.name}{u.place.country ? ', ' + u.place.country : ''} · {fmtKm(km)}</small>
                  <em>{correspondence(letters, me.id, u, n, t)}</em></span>
                <button className="whom-write" onClick={() => go('write/' + u.id)} aria-label={t('app.friends.writeTo') + ' ' + u.name}><IconQuill /></button>
              </li>)
          })}</ul>
        </div>
        <div className="split-aside">{invite}</div>
      </div>
    </main>)
}

/* ---------- Post office (settings) ---------- */
export function Office() {
  const t = useT(); const lang = useLang(); const { me, isAdmin } = useUsers()
  const [name, setName] = useState(me?.name ?? ''); const [place, setPlace] = useState<Place | null>(me?.place ?? null)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false); const [saveErr, setSaveErr] = useState(false)
  if (!me) return null
  const details = (
    <section className="sheet">
      <span className="k">{t('app.office.profile')}</span>
      <div className="idcard">
        <span className="monogram lg" aria-hidden="true">{me.name[0]}</span>
        <span className="idcard-txt"><b>{me.name}</b><small>{me.place.name}{me.place.country ? ', ' + me.place.country : ''}</small>
          <small>{t(isAdmin ? 'app.office.rolePostmaster' : 'app.office.roleFriend')}</small></span>
        <svg className="idcard-pm" viewBox="0 0 92 92" aria-hidden="true"><circle cx="46" cy="46" r="40" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="46" cy="46" r="30" fill="none" stroke="currentColor" strokeWidth="1" />
          <text x="46" y="50" textAnchor="middle" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="currentColor" letterSpacing="1">{me.place.name.toUpperCase().slice(0, 12)}</text></svg>
      </div>
      <form onSubmit={async e => {
        e.preventDefault(); if (!name.trim() || !place || saving) return
        setSaving(true); setSaveErr(false)
        try { await updateProfile(name.trim(), place); setSaved(true); setTimeout(() => setSaved(false), 2000) }
        catch (x) { console.error(x); setSaveErr(true) } finally { setSaving(false) }
      }}>
        <label className="field"><span>{t('app.onb.name')}</span><input value={name} onChange={e => setName(e.target.value)} maxLength={60} /></label>
        <div className="field"><span>{t('app.onb.city')}</span><PlacePicker value={place} onChange={setPlace} placeholder={t('app.onb.cityPh')} /></div>
        <p className="sheet-lead">{t('app.office.moveNote')}</p>
        {saveErr && <p className="error" role="alert">{t('app.auth.failed')}</p>}
        <button className="btn" disabled={!name.trim() || !place || saving}>{t(saved ? 'app.office.saved' : 'app.office.save')}</button>
      </form>
    </section>)
  const language = (
    <section className="sheet">
      <span className="k">{t('app.office.lang')}</span>
      <div className="langs stamps">
        <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}><b>En</b>English</button>
        <button className={lang === 'it' ? 'on' : ''} onClick={() => setLang('it')} aria-pressed={lang === 'it'}><b>It</b>Italiano</button>
      </div>
    </section>)
  const lab = isAdmin && (
    <section className="sheet lab">
      <span><span className="k">{t('app.office.lab')}</span><p className="sheet-lead">{t('app.office.labLead')}</p></span>
      <a className="btn small" href="#/lab">{t('app.office.labGo')}</a>
    </section>)
  const account = (
    <section className="sheet foot">
      <p className="sheet-lead">{t('app.office.install')}</p>
      <button className="btn" onClick={() => { signOut().finally(() => go('')) }}>{t('app.office.signOut')}</button>
    </section>)
  return (
    <main className="box">
      <header className="counter">
        <div className="counter-in">
          <StampDeco />
          <h1>{t('app.office.title')}</h1>
          <p className="counter-sub">{t('app.office.sub')}</p>
        </div>
      </header>
      <div className="box-body split even">
        <div className="split-main office-m">{language}{details}</div>
        <div className="split-aside office-a">{lab}{account}</div>
      </div>
    </main>)
}
