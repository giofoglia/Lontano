// Where a letter really set out from and was bound for. The route remembers both, so a letter keeps the town it was
// posted in even if the sender wrote it on a trip, and its destination even if the friend has moved since.
import type { Journey, Place } from '../types'

export const originOf = (j: Journey): Place | undefined => j.legs[0]?.from
export const destinationOf = (j: Journey): Place | undefined => j.legs.at(-1)?.to

/** the two correspondents, each placed where this letter left from or was going to */
export function placed<U extends { place: Place }>(l: { journey: Journey }, from: U, to: U): [U, U] {
  const a = originOf(l.journey), b = destinationOf(l.journey)
  return [a ? { ...from, place: a } : from, b ? { ...to, place: b } : to]
}
