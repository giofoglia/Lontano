import type { TransportId } from '../../types'
import type { Courier } from './kit'
import { makeHorseRider } from './horse'

export function buildCourier(mode: TransportId): Courier {
  switch (mode) {
    default: return makeHorseRider()
  }
}
