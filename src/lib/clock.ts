// Virtual clock. Real time plus an offset, so the prototype can fast-forward journeys.
// Always use now() instead of Date.now() for anything related to letters.
import { useEffect, useState } from 'react'

const KEY = 'lontano.clockOffset'
let offset = Number(localStorage.getItem(KEY) || 0)
const subs = new Set<() => void>()

export const now = () => Date.now() + offset
export const getOffset = () => offset
export function advance(ms: number) { setOffset(offset + ms) }
export function resetClock() { setOffset(0) }
function setOffset(v: number) {
  offset = v
  localStorage.setItem(KEY, String(v))
  subs.forEach(f => f())
}
export function subscribeClock(f: () => void) { subs.add(f); return () => { subs.delete(f) } }

/** Re-renders every intervalMs (and when the clock is fast-forwarded). Returns virtual now. */
export function useNow(intervalMs = 1000) {
  const [t, setT] = useState(now())
  useEffect(() => {
    const tick = () => setT(now())
    const id = setInterval(tick, intervalMs)
    const un = subscribeClock(tick)
    return () => { clearInterval(id); un() }
  }, [intervalMs])
  return t
}
