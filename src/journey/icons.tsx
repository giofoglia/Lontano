// Engraving-style transport icons: the still pose of each courier sprite (see ./sprites), drawn facing right
// on a 4:3 canvas in currentColor. The animated versions live on the tracking map.
import type { CSSProperties } from 'react'
import type { TransportId } from '../types'
import { CourierSprite } from './sprites'

export interface IconProps { size?: number; className?: string; style?: CSSProperties; title?: string }

const icon = (mode: TransportId) => {
  const Icon = (p: IconProps) => <CourierSprite mode={mode} motion="still" {...p} />
  Icon.displayName = `TransportIcon(${mode})`
  return Icon
}

export const WalkerIcon = icon('foot')
export const HorseIcon = icon('horse')
export const CoachIcon = icon('coach')
export const LocomotiveIcon = icon('train')
export const SailIcon = icon('sail')
export const SteamerIcon = icon('steamer')
export const PigeonIcon = icon('pigeon')
export const BiplaneIcon = icon('airmail')
