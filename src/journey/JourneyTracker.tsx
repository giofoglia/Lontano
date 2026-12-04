import { lazy, Suspense } from 'react'
import type { Letter, User } from '../types'
import { CompactTracker } from './CompactTracker'
// MapLibre's stylesheet (10 KB) stays in front of ours so our map styles keep the last word
import 'maplibre-gl/dist/maplibre-gl.css'
import './journey.css'

export interface JourneyTrackerProps {
  letter: Letter
  from: User
  to: User
  /** small, static, non-interactive thumbnail (SVG, no map engine) */
  compact?: boolean
  /** who is looking: only the sender is given an estimate of arrival */
  viewerId?: string
}

// the live map pulls in MapLibre (about 1 MB), so it only loads when a journey is actually opened
const MapTracker = lazy(() => import('./MapTracker'))
/** start fetching the map early, e.g. when a letter is about to be shown */
export const preloadMap = () => { import('./MapTracker').catch(() => {}) }

export function JourneyTracker(props: JourneyTrackerProps) {
  if (props.compact) return <CompactTracker letter={props.letter} from={props.from} to={props.to} />
  return (
    <Suspense fallback={<div className="lj-root"><div className="lj-mapwrap" aria-busy="true" /></div>}>
      <MapTracker {...props} />
    </Suspense>
  )
}
