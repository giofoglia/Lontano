// Animated engraving-style courier sprites. One drawing per transport, three states:
// 'still' (a frozen pose, used by the icons), 'moving' (the full cycle) and 'resting' (waiting pose).
import type { CSSProperties, ComponentType } from 'react'
import type { TransportId } from '../../types'
import { MotionCtx, type SpriteMotion } from './parts'
import { BiplaneArt } from './Biplane'
import { CoachArt } from './Coach'
import { HorseArt } from './Horse'
import { PigeonArt } from './Pigeon'
import { SailArt } from './Sail'
import { SteamerArt } from './Steamer'
import { TrainArt } from './Train'
import { WalkerArt } from './Walker'

export type { SpriteMotion } from './parts'

const ART: Record<TransportId, ComponentType> = {
  foot: WalkerArt,
  horse: HorseArt,
  coach: CoachArt,
  train: TrainArt,
  sail: SailArt,
  steamer: SteamerArt,
  pigeon: PigeonArt,
  airmail: BiplaneArt,
}

/** Canvas of every sprite, and the point of it that sits on the letter's true position (feet, wheels, waterline). */
export const SPRITE_W = 128
export const SPRITE_H = 96
export const SPRITE_ANCHOR: Record<TransportId, { x: number; y: number }> = {
  foot: { x: 64, y: 89 }, horse: { x: 64, y: 89 }, coach: { x: 64, y: 89 }, train: { x: 64, y: 89 },
  sail: { x: 64, y: 77 }, steamer: { x: 64, y: 77 },
  pigeon: { x: 64, y: 89 }, airmail: { x: 64, y: 89 },
}

export interface CourierSpriteProps {
  mode: TransportId
  motion?: SpriteMotion
  /** height in px; the width is 4/3 of it */
  size?: number
  className?: string
  style?: CSSProperties
  title?: string
}

export function CourierSprite({ mode, motion = 'still', size = 32, className, style, title }: CourierSpriteProps) {
  const Art = ART[mode]
  return (
    <svg viewBox={`0 0 ${SPRITE_W} ${SPRITE_H}`} width={(size * SPRITE_W) / SPRITE_H} height={size}
      className={`ljs ljs-${motion}${className ? ' ' + className : ''}`} style={style}
      fill="currentColor" stroke="none" role="img" aria-hidden={title ? undefined : true} aria-label={title}>
      <MotionCtx.Provider value={motion}><Art /></MotionCtx.Provider>
    </svg>
  )
}
