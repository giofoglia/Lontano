// Lontano store, backed by Supabase: accounts, one mailbox per member, letters sealed until arrival.
import { useSyncExternalStore } from 'react'
import { supabase } from './supabase'
import { now, setSkew } from './clock'
import type { Journey, Letter, LetterDesign, Place, TransportId, User } from '../types'

/** A letter as this device knows it. Until the contents are fetched, design is only the envelope. */
export type StoredLetter = Letter & { hasContent: boolean }
export interface Invite { token: string; email: string; createdAt: number; usedAt: number | null }

export interface State {
  status: 'loading' | 'out' | 'in'
  /** null while unknown; false when nobody has set up the post office yet */
  claimed: boolean | null
  meId: string | null
  isAdmin: boolean
  users: User[]
  letters: StoredLetter[]
  invites: Invite[]
}

let state: State = { status: 'loading', claimed: null, meId: null, isAdmin: false, users: [], letters: [], invites: [] }
const subs = new Set<() => void>()
function commit(patch: Partial<State>) { state = { ...state, ...patch }; subs.forEach(f => f()) }

export const getState = () => state
export function useStore() {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => state)
}

/* ---------- joining and signing in ---------- */
async function join(body: Record<string, unknown>): Promise<any> {
  const { data, error } = await supabase.functions.invoke('join', { body })
  if (error) {
    let code = 'server_error'
    try { code = (await (error as any).context.json()).error ?? code } catch { /* network */ }
    throw new Error(code)
  }
  return data
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
  if (error) throw new Error('bad_login')
}
/** Sign out on this device even when offline, and leave no private drafts behind on it. */
export async function signOut() {
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) console.error(error)
  try {
    const { keys, delMany } = await import('idb-keyval')
    const mine = (await keys()).filter(k => typeof k === 'string' && k.startsWith('lontano.draft.'))
    await delMany(mine)
    for (const k of Object.keys(localStorage)) if (k.startsWith('lontano.draft.') || k.startsWith('lontano.desk.progress.')) localStorage.removeItem(k)
  } catch { /* storage unavailable */ }
}

/** The very first member sets up the post office and becomes its postmaster. */
export async function bootstrap(email: string, password: string, name: string, place: Place) {
  await join({ action: 'bootstrap', email, password, name, place })
  await signIn(email, password)
}
export const checkInvite = (token: string): Promise<{ email: string; returning: boolean }> => join({ action: 'check', token })
export async function acceptInvite(token: string, password: string, name?: string, place?: Place) {
  const r = await join({ action: 'accept', token, password, name, place })
  await signIn(r.email, password)
}

/* ---------- loading ---------- */
const toUser = (r: any): User => ({ id: r.id, name: r.name, place: r.place })
const toLetter = (r: any): StoredLetter => ({
  id: r.id, fromId: r.from_id, toId: r.to_id, transport: r.transport, journey: r.journey, design: r.cover,
  sentAt: Date.parse(r.sent_at), arrivesAt: arrival(r.arrives_at), openedAt: r.opened_at ? Date.parse(r.opened_at) : undefined,
  hasContent: false,
})

/** A recipient is not told when a letter will arrive: the server leaves the time blank until it has. */
const arrival = (v: string | null): number => (v ? Date.parse(v) : Infinity)

let refreshing: Promise<void> | null = null
/** bumped by every local change, so a poll that started before it does not undo it */
let mutations = 0
/** Cheap poll: member list, plus letter ids and opened marks; full rows only for letters not seen before. */
export function refresh(): Promise<void> {
  if (state.status !== 'in') return Promise.resolve()
  refreshing ??= (async () => {
    const seq = mutations
    let again = false
    try {
      const [{ data: profiles }, { data: heads }] = await Promise.all([
        supabase.from('profiles').select('id, name, place, is_admin'),
        supabase.rpc('letter_heads'),
      ])
      if (!profiles || !heads) return
      const known = new Map(state.letters.map(l => [l.id, l]))
      const missing = (heads as any[]).filter(h => !known.has(h.id)).map(h => h.id)
      let fresh: StoredLetter[] = []
      if (missing.length) {
        const { data } = await supabase.rpc('my_letters', { p_ids: missing })
        fresh = (data ?? []).map(toLetter)
      }
      const head = new Map((heads as any[]).map(h => [h.id, { openedAt: h.opened_at ? Date.parse(h.opened_at) : undefined, arrivesAt: arrival(h.arrives_at) }]))
      const letters = [...fresh, ...state.letters.filter(l => head.has(l.id))].map(l => {
        const h = head.get(l.id)!
        const openedAt = l.openedAt ?? h.openedAt   // once opened, a letter stays opened
        return l.openedAt === openedAt && l.arrivesAt === h.arrivesAt ? l : { ...l, openedAt, arrivesAt: h.arrivesAt }
      })
      if (seq !== mutations) { again = true; return }
      const me = profiles.find(p => p.id === state.meId)
      commit({ users: profiles.map(toUser), letters, isAdmin: !!me?.is_admin })
      scheduleArrival()
    } finally { refreshing = null }
    if (again) await refresh()
  })()
  return refreshing
}

/** Fetch what is inside the envelope. Returns false while the server still keeps it sealed. */
const pending = new Map<string, Promise<boolean>>()
export function ensureContent(id: string): Promise<boolean> {
  const l = state.letters.find(x => x.id === id)
  if (!l) return Promise.resolve(false)
  if (l.hasContent) return Promise.resolve(true)
  let p = pending.get(id)
  if (!p) {
    p = (async () => {
      const { data } = await supabase.from('letter_contents').select('design').eq('letter_id', id).maybeSingle()
      if (!data) return false
      commit({ letters: state.letters.map(x => x.id === id ? { ...x, design: data.design as LetterDesign, hasContent: true } : x) })
      return true
    })().finally(() => pending.delete(id))
    pending.set(id, p)
  }
  return p
}

let arrivalTimer: ReturnType<typeof setTimeout> | undefined
function scheduleArrival() {
  clearTimeout(arrivalTimer)
  const t = now()
  const next = state.letters.filter(l => l.arrivesAt > t).reduce((m, l) => Math.min(m, l.arrivesAt), Infinity)
  if (next < Infinity) arrivalTimer = setTimeout(() => commit({}), Math.min(next - t + 500, 2 ** 31 - 1))
}

async function enter(userId: string) {
  if (state.meId === userId && state.status === 'in') return
  const { data: me, error } = await supabase.from('profiles').select('id').eq('id', userId).maybeSingle()
  // offline or a server hiccup: keep the session and try again, never sign the member out for it
  if (error) { setTimeout(() => enter(userId), 5000); return }
  if (!me) { await supabase.auth.signOut({ scope: 'local' }); return }   // an account without a mailbox is not a member
  commit({ status: 'in', meId: userId, letters: [], users: [], invites: [] })
  await refresh().catch(() => {})
  // the first load failed: the mailbox cannot be shown without the members, so keep trying
  if (!state.users.length) setTimeout(() => { if (state.meId === userId && !state.users.length) refresh().catch(() => {}) }, 5000)
}

export function initStore() {
  supabase.auth.onAuthStateChange((_e, session) => {
    // defer: Supabase forbids awaiting its own calls inside this callback
    setTimeout(() => {
      if (session?.user) enter(session.user.id)
      else {
        commit({ status: 'out', meId: null, isAdmin: false, users: [], letters: [], invites: [] })
        join({ action: 'status' }).then(r => commit({ claimed: !!r.claimed })).catch(() => commit({ claimed: true }))
      }
    }, 0)
  })
  setInterval(() => { if (!document.hidden) refresh() }, 60000)
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh() })
  window.addEventListener('focus', () => refresh())
}

/* ---------- actions ---------- */
export async function sendLetter(toId: string, transport: TransportId, journey: Journey, design: LetterDesign): Promise<StoredLetter> {
  const { data: id, error } = await supabase.rpc('send_letter', { p_to: toId, p_transport: transport, p_journey: journey, p_design: design })
  if (error) throw error
  mutations++
  // the letter is posted: from here on never throw, or a retry would post it twice
  let row: any
  for (let i = 0; i < 3 && !row; i++) {
    const { data: rows } = await supabase.rpc('my_letters', { p_ids: [id] })
    row = (rows as any[] | null)?.[0]
    if (!row) await new Promise(r => setTimeout(r, 800 * (i + 1)))
  }
  if (row) setSkew(Date.parse(row.sent_at) - Date.now())
  const t = now()
  const letter: StoredLetter = row ? { ...toLetter(row), design, hasContent: true }
    : { id: id as string, fromId: state.meId!, toId, transport, journey, design, sentAt: t, arrivesAt: t + journey.totalMs, hasContent: true }
  commit({ letters: [letter, ...state.letters.filter(l => l.id !== letter.id)] })
  scheduleArrival()
  return letter
}

export async function markOpened(id: string) {
  const { data, error } = await supabase.rpc('open_letter', { p_id: id })
  if (error) throw error
  const at = data ? Date.parse(data as string) : now()
  mutations++
  commit({ letters: state.letters.map(l => l.id === id ? { ...l, openedAt: at } : l) })
}

export async function updateProfile(name: string, place: Place) {
  if (!state.meId) return
  const { error } = await supabase.from('profiles').update({ name, place }).eq('id', state.meId)
  if (error) throw error
  mutations++
  commit({ users: state.users.map(u => u.id === state.meId ? { ...u, name, place } : u) })
}

export async function loadInvites() {
  const { data } = await supabase.from('invites').select('token, email, created_at, used_at').order('created_at', { ascending: false })
  commit({ invites: (data ?? []).map(r => ({ token: r.token, email: r.email, createdAt: Date.parse(r.created_at), usedAt: r.used_at ? Date.parse(r.used_at) : null })) })
}
export async function createInvite(email: string): Promise<string> {
  const { data, error } = await supabase.rpc('create_invite', { p_email: email })
  if (error) throw error
  await loadInvites()
  return data as string
}
export const inviteLink = (token: string) => `${location.origin}${location.pathname}?invite=${token}`
