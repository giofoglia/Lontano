// Keepsakes, part one: pressed flowers, leaves and feathers (painted in ./keeps/flora, leaves, plumes).
import { keep } from './keepKit'
import type { KeepsakeDef } from './keepKit'

export const KEEPS_1: KeepsakeDef[] = [
  ...['violet', 'pansy', 'forgetmenot', 'lavender', 'daisy', 'poppy', 'edelweiss', 'clover', 'rosepetals', 'buttercup'].map(id => keep(id, 'flowers')),
  ...['fern', 'ginkgo', 'maple', 'oak', 'olive', 'ivy'].map(id => keep(id, 'leaves')),
  ...['feather', 'feather-jay', 'feather-pheasant', 'feather-peacock', 'feather-owl', 'feather-swan'].map(id => keep(id, 'feathers')),
]

export { keep }
