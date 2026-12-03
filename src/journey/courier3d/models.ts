import type { TransportId } from '../../types'
import type { Courier } from './kit'
import { makeHorseRider } from './horse'
import { makeWalker } from './foot'
import { makeCoach } from './coach'
import { makeTrain } from './train'
import { makeBiplane, makePigeon } from './flyers'

/** The 3D figure of each courier that has one (ships keep their engraved sprites, see HAS_3D). */
export function buildCourier(mode: TransportId): Courier {
  switch (mode) {
    case 'foot': return makeWalker()
    case 'coach': return makeCoach()
    case 'train': return makeTrain()
    case 'pigeon': return makePigeon()
    case 'airmail': return makeBiplane()
    default: return makeHorseRider()
  }
}
