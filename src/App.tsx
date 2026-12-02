import './app/strings'
import { useT } from './lib/i18n'
import { useStore, viewAs } from './lib/store'
import { useRoute } from './lib/router'
import { useNow } from './lib/clock'
import { Onboarding, Mailbox, LetterScreen, Write, Friends, Office, Crest } from './app/screens'

export default function App() {
  const t = useT(); const s = useStore(); const route = useRoute(); const n = useNow(30000)
  if (!s.meId) return <Onboarding />
  const me = s.users.find(u => u.id === s.meId)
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
      {s.ownerId && s.meId !== s.ownerId && (
        <div className="viewing">{t('app.viewingAs', { name: me?.name ?? '' })} <button onClick={() => { viewAs(s.ownerId!); location.hash = '#/' }}>{t('app.friends.backToMe')}</button></div>)}
      {r === 'letter' && arg ? <LetterScreen key={arg} id={arg} />
        : r === 'write' ? <Write key={arg ?? 'pick'} toId={arg} />
        : r === 'friends' ? <Friends />
        : r === 'office' ? <Office />
        : <Mailbox />}
    </div>)
}
