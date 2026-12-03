// The post office clock. Always use now() instead of Date.now() for anything related to letters,
// so the whole app agrees on one clock (corrected towards the server's time when known).
import { useEffect, useState } from 'react'

let skew = 0
const subs = new Set<() => void>()

export const now = () => Date.now() + skew
/** Align with the server clock (ms to add to the device clock). */
export function setSkew(ms: number) { if (Math.abs(ms - skew) > 1500) { skew = ms; subs.forEach(f => f()) } }
export function subscribeClock(f: () => void) { subs.add(f); return () => { subs.delete(f) } }

/** Re-renders every intervalMs. Returns the current time. */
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
