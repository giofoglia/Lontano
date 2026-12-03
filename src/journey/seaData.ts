// placeholder until scripts/build-sea.mjs has run
export interface SeaData {
  laneStepKm: number
  nodes: number[]
  edges: number[]
  shapes: number[][]
  harbours: Record<string, { node: number; dock: [number, number]; quay: [number, number]; path: number[] }>
}
export const SEA: SeaData = { laneStepKm: 40, nodes: [], edges: [], shapes: [], harbours: {} }
