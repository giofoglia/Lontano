import { lazy, Suspense } from 'react'
import './app/strings'
import { useT } from './lib/i18n'
import { useStore } from './lib/store'
import { useRoute } from './lib/router'
import { useNow } from './lib/clock'
import { AuthScreen, Mailbox, LetterScreen, Write, Friends, Office, Crest } from './app/screens'

const Lab = lazy(() => import('./lab/Lab'))

export default function App() {
  const t = useT(); const s = useStore(); const route = useRoute(); const n = useNow(30000)
  if (route[0] === 'lab') return <Suspense fallback={<div className="loading"><Crest /></div>}><Lab /></Suspense>
  if (s.status === 'out') return <AuthScreen />
  if (s.status === 'loading' || !s.users.some(u => u.id === s.meId)) return <div className="loading" aria-live="polite"><Crest /></div>
  const unread = s.letters.filter(l => l.toId === s.meId && l.arrivesAt <= n && !l.openedAt).length
  const [r, arg] = route
  const composing = r === 'write' && !!arg
  const nav = [['', 'mailbox'], ['write', 'write'], ['friends', 'friends'], ['office', 'office']] as const
  return (
    <div className={'shell' + (composing ? ' composing' : '')}>
      <header className="topbar">
        <a className="logo" href="#/"><Crest /><span>Lontano</span></a>
        <nav aria-label="Main">{nav.map(([path, key]) => (
          <a key={key} href={'#/' + path} className={(r ?? '') === path ? 'on' : ''} aria-current={(r ?? '') === path ? 'page' : undefined}>
            {t('app.nav.' + key)}{key === 'mailbox' && unread > 0 && <span className="pill">{unread}</span>}</a>))}</nav>
      </header>
      {r === 'letter' && arg ? <LetterScreen key={arg} id={arg} />
        : r === 'write' ? <Write key={arg ?? 'pick'} toId={arg} />
        : r === 'friends' ? <Friends />
        : r === 'office' ? <Office />
        : <Mailbox />}
    </div>)
}
