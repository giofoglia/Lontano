// Shared contracts for Lontano. Owned by the app shell; do not change without coordination.

export type Lang = 'en' | 'it'

export type TransportId =
  | 'foot' | 'horse' | 'coach' | 'train' | 'sail' | 'steamer' | 'pigeon' | 'airmail'

export interface Place {
  name: string
  country?: string
  lon: number
  lat: number
}

export interface User {
  id: string
  name: string
  place: Place
}

export interface Attachment {
  id: string
  kind: 'photo' | 'flower' | 'keepsake'
  /** photo: image data URL. flower/keepsake: catalog id from the composer module. */
  src: string
  caption?: string
}

/** Everything about how a letter looks. Produced by LetterComposer, rendered by LetterView/Envelope. */
export interface LetterDesign {
  paperId: string
  /** present when paperId === 'custom' */
  customPaper?: { color: string; pattern: 'plain' | 'lined' | 'grid' | 'dots' | 'laid'; edge: 'straight' | 'deckle' | 'scalloped' }
  inkColor: string
  fontId: string
  fontSize: number
  text: string
  /** transparent PNG data URL of the handwriting/drawing layer, same aspect as the page */
  drawing?: string
  attachments: Attachment[]
  envelope: {
    styleId: string
    color: string
    stampId: string
    sealColor: string
    sealEmblem: string
  }
}

export interface JourneyLeg {
  mode: TransportId
  from: Place
  to: Place
  /** [lon, lat] polyline along the leg */
  coords: [number, number][]
  distanceKm: number
  durationMs: number
}

export interface Journey {
  legs: JourneyLeg[]
  totalKm: number
  totalMs: number
}

export interface Letter {
  id: string
  fromId: string
  toId: string
  design: LetterDesign
  /** the transport the sender chose (legs may include others, e.g. a ship for a sea crossing) */
  transport: TransportId
  journey: Journey
  sentAt: number
  arrivesAt: number
  openedAt?: number
}
