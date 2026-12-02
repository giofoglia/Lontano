import type { ComponentType } from 'react'
import type { TransportId } from '../types'
import { CoachIcon, HorseIcon, LocomotiveIcon, PigeonIcon, BiplaneIcon, SailIcon, SteamerIcon, WalkerIcon, type IconProps } from './icons'
import './strings'

// ─────────────────────────────────────────────────────────────────────────────
// THE speed table. km per 24 h of effective mail progress. Edit here only.
// ─────────────────────────────────────────────────────────────────────────────
export const SPEED_KM_PER_DAY: Record<TransportId, number> = {
  foot: 40,      // a courier on foot
  horse: 75,     // routine relay post
  coach: 300,    // British mail coach, 1830s
  train: 1000,   // railway mail, 1870-1900
  sail: 190,     // Atlantic packet, 1820s (mean of both directions)
  steamer: 750,  // mail steamer, 1880-1910
  pigeon: 960,   // 80 km/h, a single daylight hop
  airmail: 3000, // 1920s-30s
}
/** Maximum range in km, where a transport has one. */
export const MAX_RANGE_KM: Partial<Record<TransportId, number>> = {
  pigeon: 1000,
}
// ─────────────────────────────────────────────────────────────────────────────

export interface TransportInfo {
  id: TransportId
  kmPerDay: number
  /** short era label, e.g. "1830s" (language-neutral) */
  era: string
  medium: 'land' | 'sea' | 'air'
  maxRangeKm?: number
  /** inline SVG silhouette, drawn facing right; uses currentColor */
  icon: ComponentType<IconProps>
  /** i18n key of the name, e.g. 'journey.transport.train' */
  nameKey: string
  /** i18n key of a one-line description */
  descKey: string
}

const def = (id: TransportId, era: string, medium: TransportInfo['medium'], icon: ComponentType<IconProps>): TransportInfo => ({
  id, era, medium, icon,
  kmPerDay: SPEED_KM_PER_DAY[id],
  maxRangeKm: MAX_RANGE_KM[id],
  nameKey: `journey.transport.${id}`,
  descKey: `journey.transport.${id}.desc`,
})

export const TRANSPORTS: Record<TransportId, TransportInfo> = {
  foot: def('foot', '1500s', 'land', WalkerIcon),
  horse: def('horse', '1700s', 'land', HorseIcon),
  coach: def('coach', '1830s', 'land', CoachIcon),
  train: def('train', '1880s', 'land', LocomotiveIcon),
  sail: def('sail', '1820s', 'sea', SailIcon),
  steamer: def('steamer', '1890s', 'sea', SteamerIcon),
  pigeon: def('pigeon', '1870s', 'air', PigeonIcon),
  airmail: def('airmail', '1920s', 'air', BiplaneIcon),
}

export const TRANSPORT_ORDER: TransportId[] = ['foot', 'horse', 'coach', 'train', 'sail', 'steamer', 'pigeon', 'airmail']
