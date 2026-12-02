// Local prototype store: everything lives in this browser (IndexedDB). No backend yet.
import { useSyncExternalStore } from 'react'
import { get, set, del } from 'idb-keyval'
import type { Letter, User } from '../types'

export interface State {
  users: User[]
  /** whose mailbox we are looking at */
  meId: string | null
  /** the person who set up this device (so "view as" can be undone) */
  ownerId: string | null
  letters: Letter[]
}

const KEY = 'lontano.state.v1'
let state: State = { users: [], meId: null, ownerId: null, letters: [] }
const subs = new Set<() => void>()

export const FRIENDS: User[] = [
  { id: 'f-amelie', name: 'Amélie Laurent', place: { name: 'Lyon', country: 'France', lon: 4.8357, lat: 45.764 } },
  { id: 'f-tomas', name: 'Tomás Ferreira', place: { name: 'Lisbon', country: 'Portugal', lon: -9.1393, lat: 38.7223 } },
  { id: 'f-ingrid', name: 'Ingrid Solberg', place: { name: 'Bergen', country: 'Norway', lon: 5.3221, lat: 60.3913 } },
  { id: 'f-kenji', name: 'Kenji Mori', place: { name: 'Kyoto', country: 'Japan', lon: 135.7681, lat: 35.0116 } },
  { id: 'f-lucia', name: 'Lucía Ortega', place: { name: 'Buenos Aires', country: 'Argentina', lon: -58.3816, lat: -34.6037 } },
  { id: 'f-sam', name: 'Sam Whitaker', place: { name: 'Boston', country: 'United States', lon: -71.0589, lat: 42.3601 } },
]

function commit(next: State) {
  state = next
  subs.forEach(f => f())
  set(KEY, next).catch(e => console.error('save failed', e))
}

export async function loadStore() {
  try {
    const s = await get<State>(KEY)
    if (s) state = s
  } catch (e) { console.error('load failed', e) }
  subs.forEach(f => f())
}

export const getState = () => state
export function useStore() {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => state)
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export function createOwner(u: Omit<User, 'id'>) {
  const me: User = { ...u, id: 'u-' + uid() }
  commit({ ...state, users: [me, ...FRIENDS], meId: me.id, ownerId: me.id })
  return me
}
export function updateUser(u: User) { commit({ ...state, users: state.users.map(x => x.id === u.id ? u : x) }) }
export function addFriend(u: Omit<User, 'id'>) {
  const f: User = { ...u, id: 'f-' + uid() }
  commit({ ...state, users: [...state.users, f] })
  return f
}
export function viewAs(id: string) { commit({ ...state, meId: id }) }
export function addLetter(l: Letter) { commit({ ...state, letters: [l, ...state.letters] }) }
export function markOpened(id: string, at: number) {
  commit({ ...state, letters: state.letters.map(l => l.id === id ? { ...l, openedAt: at } : l) })
}
export async function resetAll() {
  await del(KEY)
  localStorage.clear()
  location.hash = ''
  location.reload()
}
export const userById = (id: string) => state.users.find(u => u.id === id)
