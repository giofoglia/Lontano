import { lazy, Suspense } from 'react'
import './app/strings'
import { useT } from './lib/i18n'
import { useStore } from './lib/store'
import { useRoute } from './lib/router'
import { useNow } from './lib/clock'
import { AuthScreen, Mailbox, LetterScreen, FriendBox, Write, Friends, Office, Stamp } from './app/screens'
import { IconMail, IconFriends, IconOffice, IconQuill } from './app/icons'

const Lab = lazy(() => import('./lab/Lab'))

export default function App() {
  const t = useT(); const s = useStore(); const route = useRoute(); const n = useNow(30000)
  // the tester's bench: for the postmaster, or anyone in development
  if (route[0] === 'lab' && (import.meta.env.DEV || (s.status === 'in' && s.isAdmin))) return <Suspense fallback={<div className="loading"><Stamp size={72} /></div>}><Lab /></Suspense>
  if (s.status === 'out') return <AuthScreen />
  const me = s.users.find(u => u.id === s.meId)
  if (s.status === 'loading' || !me) return <div className="loading" aria-live="polite"><Stamp size={72} /></div>
  const unread = s.letters.filter(l => l.toId === s.meId && l.arrivesAt <= n && !l.openedAt).length
  const [r, arg] = route
  const composing = r === 'write' && !!arg
  const nav = [['', 'mailbox', IconMail], ['friends', 'friends', IconFriends], ['office', 'office', IconOffice]] as const
  const current = r === 'letter' || r === 'box' ? '' : (r ?? '')
  const links = nav.map(([path, key, Icon]) => (
    <a key={key} href={'#/' + path} className={current === path ? 'on' : ''} aria-current={current === path ? 'page' : undefined}>
      <span className="nav-ic"><Icon />{key === 'mailbox' && unread > 0 && <span className="pill" aria-label={t('app.box.new')}>{unread}</span>}</span>
      <span>{t('app.nav.' + key)}</span>
    </a>))
  return (
    <div className={'shell' + (composing ? ' composing' : '')}>
      <aside className="side" aria-label={t('app.nav.aria')}>
        <a className="logo" href="#/"><Stamp size={30} /><span>Lontano</span></a>
        <nav className="side-nav">{links}
          <a className="side-write" href="#/write"><IconQuill />{t('app.nav.writeLong')}</a>
        </nav>
        <a className="side-me" href="#/office"><span className="avatar" aria-hidden="true">{me.name.trim().charAt(0).toUpperCase()}</span>
          <span className="side-me-txt"><strong>{me.name}</strong>{me.place.name}{me.place.country ? ', ' + me.place.country : ''}</span></a>
      </aside>
      <header className="topband">
        <a className="logo" href="#/"><Stamp size={30} /><span>Lontano</span></a>
        <a className="avatar" href="#/office" aria-label={t('app.nav.office')}>{me.name.trim().charAt(0).toUpperCase()}</a>
      </header>
      <div className="content">
        {r === 'letter' && arg ? <LetterScreen key={arg} id={arg} />
          : r === 'box' && arg ? <FriendBox key={arg} id={arg} />
          : r === 'write' ? <Write key={arg ?? 'pick'} toId={arg} />
          : r === 'friends' ? <Friends />
          : r === 'office' ? <Office />
          : <Mailbox />}
      </div>
      {r !== 'write' && r !== 'letter' && <a className="fab" href="#/write"><IconQuill />{t('app.nav.write')}</a>}
      <nav className="bottombar" aria-label={t('app.nav.aria')}>{links}</nav>
    </div>)
}
